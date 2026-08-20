-- ====================================================================
-- 002_rbac_persistence.sql
-- Adds granular admin roles, aligns RLS with the new role model, adds
-- atomic RPCs for paper trading, and seeds the persisted admin tables
-- that previously lived only in an in-memory Map on the server.
-- Safe to re-run (idempotent).
-- ====================================================================

-- ------------------------------------------------------------------
-- 1. Expand profiles.role to support granular admin roles
-- ------------------------------------------------------------------
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
    CHECK (role IN ('user', 'admin', 'compliance', 'SUPER_ADMIN', 'INVENTORY_MANAGER', 'NEWS_EDITOR', 'SUPPORT'));

-- Helper: true if the given auth user id holds one of the supplied roles.
CREATE OR REPLACE FUNCTION public.has_role(uid UUID, roles TEXT[])
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = uid AND profiles.role = ANY(roles)
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ------------------------------------------------------------------
-- 2. Re-create RLS policies for the admin-managed tables to recognize
--    the new granular roles, on top of legacy admin/compliance.
--    SUPER_ADMIN: full access to all admin tables.
--    INVENTORY_MANAGER: company_inventory + inventory_adjustments.
--    NEWS_EDITOR: market_news + jmd_announcements.
--    SUPPORT: read-only (no write policy granted).
-- ------------------------------------------------------------------

-- company_inventory
DROP POLICY IF EXISTS "Admins can manage company_inventory" ON public.company_inventory;
CREATE POLICY "Admins can manage company_inventory"
    ON public.company_inventory FOR ALL
    USING (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN','INVENTORY_MANAGER']));

-- inventory_adjustments
DROP POLICY IF EXISTS "Admins can insert inventory_adjustments" ON public.inventory_adjustments;
CREATE POLICY "Admins can insert inventory_adjustments"
    ON public.inventory_adjustments FOR INSERT
    WITH CHECK (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN','INVENTORY_MANAGER']));

-- market_sessions_config (SUPER_ADMIN only, in addition to legacy admin/compliance)
DROP POLICY IF EXISTS "Admins can manage market_sessions_config" ON public.market_sessions_config;
CREATE POLICY "Admins can manage market_sessions_config"
    ON public.market_sessions_config FOR ALL
    USING (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN']));

-- market_news
DROP POLICY IF EXISTS "Admins can manage market_news" ON public.market_news;
CREATE POLICY "Admins can manage market_news"
    ON public.market_news FOR ALL
    USING (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN','NEWS_EDITOR']));

-- jmd_announcements
DROP POLICY IF EXISTS "Admins can manage jmd_announcements" ON public.jmd_announcements;
CREATE POLICY "Admins can manage jmd_announcements"
    ON public.jmd_announcements FOR ALL
    USING (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN','NEWS_EDITOR']));

-- admin_audit_log: any admin-tier role may view; only the server (service role,
-- gated by requireAdmin/requirePermission) inserts. No update/delete policy
-- exists for any role, so audit history cannot be altered even by SUPER_ADMIN.
DROP POLICY IF EXISTS "Admins can view admin_audit_log" ON public.admin_audit_log;
CREATE POLICY "Admins can view admin_audit_log"
    ON public.admin_audit_log FOR SELECT
    USING (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN','INVENTORY_MANAGER','NEWS_EDITOR','SUPPORT']));

DROP POLICY IF EXISTS "Admins can insert admin_audit_log" ON public.admin_audit_log;
CREATE POLICY "Admins can insert admin_audit_log"
    ON public.admin_audit_log FOR INSERT
    WITH CHECK (public.has_role(auth.uid(), ARRAY['admin','compliance','SUPER_ADMIN','INVENTORY_MANAGER','NEWS_EDITOR','SUPPORT']));

-- ------------------------------------------------------------------
-- 3. Paper trading account balance column (if not already present)
-- ------------------------------------------------------------------
ALTER TABLE public.trading_accounts ADD COLUMN IF NOT EXISTS paper_balance NUMERIC(18,2) NOT NULL DEFAULT 5000000.00;

-- Ensure every user has a PAPER trading_accounts row lazily via this helper.
CREATE OR REPLACE FUNCTION public.ensure_paper_account(p_user_id UUID)
RETURNS public.trading_accounts AS $$
DECLARE
    v_account public.trading_accounts;
BEGIN
    SELECT * INTO v_account FROM public.trading_accounts
        WHERE user_id = p_user_id AND provider = 'PAPER' FOR UPDATE;
    IF NOT FOUND THEN
        INSERT INTO public.trading_accounts (user_id, provider, status, currency)
        VALUES (p_user_id, 'PAPER', 'ACTIVE', 'INR')
        RETURNING * INTO v_account;
    END IF;
    RETURN v_account;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------
-- 4. Atomic RPC for paper BUY/SELL (MARKET orders) so order + trade +
--    position + balance updates commit or roll back together, and
--    idempotency is enforced at the database level.
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.execute_paper_market_order(
    p_user_id UUID,
    p_internal_order_id TEXT,
    p_idempotency_key TEXT,
    p_instrument_id TEXT,
    p_symbol TEXT,
    p_instrument_name TEXT,
    p_side order_side_enum,
    p_quantity NUMERIC,
    p_unit TEXT,
    p_price NUMERIC,
    p_gst NUMERIC,
    p_exchange_fees NUMERIC
)
RETURNS JSONB AS $$
DECLARE
    v_account public.trading_accounts;
    v_position RECORD;
    v_order_id UUID;
    v_gross NUMERIC;
    v_total NUMERIC;
    v_new_qty NUMERIC;
    v_new_avg_price NUMERIC;
    v_existing RECORD;
BEGIN
    SELECT id, internal_order_id, status INTO v_existing FROM public.orders
        WHERE user_id = p_user_id AND idempotency_key = p_idempotency_key;
    IF FOUND THEN
        RETURN jsonb_build_object('order_id', v_existing.id, 'internal_order_id', v_existing.internal_order_id, 'idempotent_replay', true);
    END IF;

    v_account := public.ensure_paper_account(p_user_id);

    v_gross := p_quantity * p_price;
    v_total := v_gross + p_gst + p_exchange_fees;

    SELECT * INTO v_position FROM public.positions
        WHERE user_id = p_user_id AND trading_mode = 'PAPER' AND instrument_id = p_instrument_id FOR UPDATE;

    IF p_side = 'BUY' THEN
        IF v_account.paper_balance < v_total THEN
            RAISE EXCEPTION 'INSUFFICIENT_BALANCE';
        END IF;

        UPDATE public.trading_accounts SET paper_balance = paper_balance - v_total, updated_at = NOW()
            WHERE id = v_account.id;

        IF v_position.id IS NOT NULL THEN
            v_new_qty := v_position.quantity + p_quantity;
            v_new_avg_price := ((v_position.quantity * v_position.avg_entry_price) + v_gross) / NULLIF(v_new_qty, 0);
            UPDATE public.positions
                SET quantity = v_new_qty, avg_entry_price = v_new_avg_price,
                    total_cost = total_cost + v_gross, updated_at = NOW()
                WHERE id = v_position.id;
        ELSE
            INSERT INTO public.positions (user_id, trading_mode, instrument_id, symbol, metal_name, unit, quantity, avg_entry_price, total_cost)
            VALUES (p_user_id, 'PAPER', p_instrument_id, p_symbol, p_instrument_name, p_unit, p_quantity, p_price, v_gross);
        END IF;

    ELSIF p_side = 'SELL' THEN
        IF v_position.id IS NULL OR v_position.quantity < p_quantity THEN
            RAISE EXCEPTION 'INSUFFICIENT_HOLDINGS';
        END IF;

        UPDATE public.trading_accounts SET paper_balance = paper_balance + v_gross - p_gst - p_exchange_fees, updated_at = NOW()
            WHERE id = v_account.id;

        v_new_qty := v_position.quantity - p_quantity;
        IF v_new_qty <= 0 THEN
            DELETE FROM public.positions WHERE id = v_position.id;
        ELSE
            UPDATE public.positions
                SET quantity = v_new_qty,
                    realized_pnl = COALESCE(realized_pnl, 0) + ((p_price - v_position.avg_entry_price) * p_quantity),
                    updated_at = NOW()
                WHERE id = v_position.id;
        END IF;
    ELSE
        RAISE EXCEPTION 'INVALID_SIDE';
    END IF;

    INSERT INTO public.orders (
        internal_order_id, idempotency_key, user_id, trading_account_id, provider, provider_order_id,
        trading_mode, instrument_id, symbol, instrument_name, side, order_type, quantity, unit,
        execution_price, filled_quantity, gross_value, gst_amount, exchange_charges, total_value, status
    ) VALUES (
        p_internal_order_id, p_idempotency_key, p_user_id, v_account.id, 'JMD Paper Trading Engine', 'PAPER-FILL-' || p_internal_order_id,
        'PAPER', p_instrument_id, p_symbol, p_instrument_name, p_side, 'MARKET', p_quantity, p_unit,
        p_price, p_quantity, v_gross, p_gst, p_exchange_fees, v_total, 'FILLED'
    ) RETURNING id INTO v_order_id;

    INSERT INTO public.trades (order_id, user_id, instrument_id, symbol, side, quantity, price, total_amount, fees)
    VALUES (v_order_id, p_user_id, p_instrument_id, p_symbol, p_side, p_quantity, p_price, v_gross, p_gst + p_exchange_fees);

    RETURN jsonb_build_object('order_id', v_order_id, 'internal_order_id', p_internal_order_id, 'idempotent_replay', false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------
-- 5. Seed data for tables that previously only existed as an
--    in-memory Map with hardcoded bootstrap values. ON CONFLICT DO
--    NOTHING keeps this safe to re-run and non-destructive of any
--    real admin edits already made.
-- ------------------------------------------------------------------
INSERT INTO public.company_inventory (metal_id, symbol, metal_name, total_tonnes, vault_allocated_tonnes, available_tonnes, reserved_tonnes, warehouse_location, purity, unit)
VALUES
    ('copper',   'CU', 'Copper Cathode Grade A',        12450.0, 8200.0, 8200.0, 4250.0, 'Bhiwandi Central Vault, Mumbai',            '99.99%',  'tonnes'),
    ('aluminum', 'AL', 'Aluminium Ingot 99.7%',          8720.0, 5400.0, 5400.0, 3320.0, 'Taloja Industrial Vault, Navi Mumbai',      '99.70%',  'tonnes'),
    ('zinc',     'ZN', 'Special High Grade Zinc',        4100.0, 2900.0, 2900.0, 1200.0, 'Udaipur Smelter Depository, Rajasthan',     '99.995%', 'tonnes'),
    ('lead',     'PB', 'Refined Lead Ingot',              2850.0, 2100.0, 2100.0,  750.0, 'Chennai Port Logistics Park',               '99.97%',  'tonnes'),
    ('tin',      'SN', 'Refined Tin Ingot',                980.0,  720.0,  720.0,  260.0, 'JNPT Customs Bonded Vault',                 '99.85%',  'tonnes'),
    ('gold',     'AU', 'Gold 24K 999 Fine Bullion',           2.5,    1.8,    1.8,    0.7, 'Zaveri Bazaar High-Security Vault, Mumbai', '99.99%',  'tonnes'),
    ('silver',   'AG', 'Silver 999 Fine Bullion',            85.0,   60.0,   60.0,   25.0, 'Ahmedabad Bullion Clearing Vault',          '99.90%',  'tonnes'),
    ('platinum', 'PT', 'Platinum 995 Fine Ingot',             1.2,    0.9,    0.9,    0.3, 'Bandra-Kurla Complex Bullion Depository',   '99.95%',  'tonnes')
ON CONFLICT (metal_id) DO NOTHING;

INSERT INTO public.market_sessions_config (market_code, session_name, open_time_ist, close_time_ist, timezone, is_active, holiday_schedule)
VALUES
    ('MCX',      'Multi Commodity Exchange of India (Base & Precious Metals)', '09:00', '23:30', 'Asia/Kolkata', TRUE, '["2026-01-26","2026-03-25","2026-04-14","2026-08-15","2026-10-02"]'::jsonb),
    ('LME',      'London Metal Exchange (Global Benchmark Ring & Select)',      '13:30', '22:30', 'Asia/Kolkata', TRUE, '["2026-01-01","2026-04-03","2026-04-06","2026-05-04","2026-12-25"]'::jsonb),
    ('COMEX',    'Commodity Exchange Inc. (CME Group New York)',                '03:30', '02:30', 'Asia/Kolkata', TRUE, '["2026-01-01","2026-07-04","2026-11-26","2026-12-25"]'::jsonb),
    ('JMD_SPOT', 'JMD Metals Physical Vault & Spot OTC Matching Engine',        '08:30', '20:30', 'Asia/Kolkata', TRUE, '["2026-01-26","2026-08-15","2026-10-02"]'::jsonb)
ON CONFLICT (market_code) DO NOTHING;
