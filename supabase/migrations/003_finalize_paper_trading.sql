-- ================================================================
-- JMD METALS V1
-- 003_finalize_paper_trading.sql
--
-- Finalizes the persistent PAPER trading ledger.
-- Depends on 002_rbac_persistence.sql.
--
-- IMPORTANT:
-- This migration does NOT enable live trading.
-- ================================================================

-- ---------------------------------------------------------------
-- 1. PAPER ACCOUNT BALANCE
-- ---------------------------------------------------------------

ALTER TABLE public.trading_accounts
    ALTER COLUMN paper_balance SET DEFAULT 1000000.00;

-- Existing accounts created by migration 002 may have received
-- the old 5,000,000 default. Only normalize untouched accounts
-- that still have the old bootstrap value.
UPDATE public.trading_accounts
SET
    paper_balance = 1000000.00,
    updated_at = NOW()
WHERE provider = 'PAPER'
  AND paper_balance = 5000000.00;

-- ---------------------------------------------------------------
-- 2. ENSURE PAPER ACCOUNT
-- ---------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.ensure_paper_account(
    p_user_id UUID
)
RETURNS public.trading_accounts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_account public.trading_accounts;
BEGIN

    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'INVALID_USER';
    END IF;

    SELECT *
    INTO v_account
    FROM public.trading_accounts
    WHERE user_id = p_user_id
      AND provider = 'PAPER'
    FOR UPDATE;

    IF NOT FOUND THEN

        INSERT INTO public.trading_accounts (
            user_id,
            provider,
            status,
            currency,
            paper_balance,
            live_trading_enabled
        )
        VALUES (
            p_user_id,
            'PAPER',
            'ACTIVE',
            'INR',
            1000000.00,
            FALSE
        )
        RETURNING *
        INTO v_account;

    END IF;

    RETURN v_account;
END;
$$;


-- ---------------------------------------------------------------
-- 3. ATOMIC PAPER MARKET ORDER
-- ---------------------------------------------------------------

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
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_account public.trading_accounts;
    v_position public.positions;

    v_existing_order public.orders;
    v_order_id UUID;

    v_gross NUMERIC(18,4);
    v_total NUMERIC(18,4);
    v_net_proceeds NUMERIC(18,4);

    v_new_qty NUMERIC(18,4);
    v_new_avg_price NUMERIC(18,4);

    v_cost_basis NUMERIC(18,4);
    v_realized_pnl NUMERIC(18,4);

BEGIN

    -- ------------------------------------------------------------
    -- Basic validation
    -- ------------------------------------------------------------

    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'INVALID_USER';
    END IF;

    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE EXCEPTION 'INVALID_QUANTITY';
    END IF;

    IF p_price IS NULL OR p_price <= 0 THEN
        RAISE EXCEPTION 'INVALID_PRICE';
    END IF;

    IF p_gst IS NULL OR p_gst < 0 THEN
        RAISE EXCEPTION 'INVALID_GST';
    END IF;

    IF p_exchange_fees IS NULL OR p_exchange_fees < 0 THEN
        RAISE EXCEPTION 'INVALID_FEES';
    END IF;


    -- ------------------------------------------------------------
    -- Lock the user's PAPER account.
    --
    -- This serializes balance-changing paper trades for the user.
    -- ------------------------------------------------------------

    v_account := public.ensure_paper_account(p_user_id);


    -- ------------------------------------------------------------
    -- Idempotency check AFTER account lock.
    -- ------------------------------------------------------------

    SELECT *
    INTO v_existing_order
    FROM public.orders
    WHERE user_id = p_user_id
      AND idempotency_key = p_idempotency_key
    FOR UPDATE;

    IF FOUND THEN

        RETURN jsonb_build_object(
            'order_id', v_existing_order.id,
            'internal_order_id', v_existing_order.internal_order_id,
            'idempotent_replay', TRUE
        );

    END IF;


    -- ------------------------------------------------------------
    -- Calculate execution values
    -- ------------------------------------------------------------

    v_gross := ROUND(
        p_quantity * p_price,
        4
    );

    v_total := ROUND(
        v_gross + p_gst + p_exchange_fees,
        4
    );


    -- ------------------------------------------------------------
    -- Load/lock existing PAPER position
    -- ------------------------------------------------------------

    SELECT *
    INTO v_position
    FROM public.positions
    WHERE user_id = p_user_id
      AND trading_mode = 'PAPER'
      AND instrument_id = p_instrument_id
    FOR UPDATE;


    -- ============================================================
    -- BUY
    -- ============================================================

    IF p_side = 'BUY' THEN

        IF v_account.paper_balance < v_total THEN
            RAISE EXCEPTION 'INSUFFICIENT_BALANCE';
        END IF;


        -- Deduct cash
        UPDATE public.trading_accounts
        SET
            paper_balance = paper_balance - v_total,
            updated_at = NOW()
        WHERE id = v_account.id;


        -- Update/create position
        IF v_position.id IS NULL THEN

            INSERT INTO public.positions (
                user_id,
                trading_mode,
                instrument_id,
                symbol,
                metal_name,
                unit,
                quantity,
                avg_entry_price,
                total_cost,
                current_price,
                current_value,
                unrealized_pnl,
                realized_pnl,
                updated_at
            )
            VALUES (
                p_user_id,
                'PAPER',
                p_instrument_id,
                p_symbol,
                p_instrument_name,
                p_unit,
                p_quantity,
                p_price,
                v_gross,
                p_price,
                v_gross,
                0,
                0,
                NOW()
            );

        ELSE

            v_new_qty := v_position.quantity + p_quantity;

            v_new_avg_price := (
                (v_position.quantity * v_position.avg_entry_price)
                + v_gross
            ) / NULLIF(v_new_qty, 0);

            UPDATE public.positions
            SET
                quantity = v_new_qty,
                avg_entry_price = ROUND(v_new_avg_price, 4),
                total_cost = v_position.total_cost + v_gross,
                current_price = p_price,
                current_value = v_new_qty * p_price,
                unrealized_pnl =
                    (v_new_qty * p_price)
                    - (v_position.total_cost + v_gross),
                updated_at = NOW()
            WHERE id = v_position.id;

        END IF;


        -- --------------------------------------------------------
        -- Create order
        -- --------------------------------------------------------

        INSERT INTO public.orders (
            internal_order_id,
            idempotency_key,
            user_id,
            trading_account_id,
            provider,
            provider_order_id,
            trading_mode,
            instrument_id,
            symbol,
            instrument_name,
            side,
            order_type,
            quantity,
            unit,
            execution_price,
            filled_quantity,
            gross_value,
            gst_amount,
            exchange_charges,
            total_value,
            status
        )
        VALUES (
            p_internal_order_id,
            p_idempotency_key,
            p_user_id,
            v_account.id,
            'JMD Paper Trading Engine',
            'PAPER-FILL-' || p_internal_order_id,
            'PAPER',
            p_instrument_id,
            p_symbol,
            p_instrument_name,
            'BUY',
            'MARKET',
            p_quantity,
            p_unit,
            p_price,
            p_quantity,
            v_gross,
            p_gst,
            p_exchange_fees,
            v_total,
            'FILLED'
        )
        RETURNING id INTO v_order_id;


        -- --------------------------------------------------------
        -- Trade
        -- --------------------------------------------------------

        INSERT INTO public.trades (
            order_id,
            user_id,
            instrument_id,
            symbol,
            side,
            quantity,
            price,
            total_amount,
            fees
        )
        VALUES (
            v_order_id,
            p_user_id,
            p_instrument_id,
            p_symbol,
            'BUY',
            p_quantity,
            p_price,
            v_gross,
            p_gst + p_exchange_fees
        );


        -- --------------------------------------------------------
        -- Order event
        -- --------------------------------------------------------

        INSERT INTO public.order_events (
            order_id,
            user_id,
            event_type,
            from_status,
            to_status,
            payload
        )
        VALUES (
            v_order_id,
            p_user_id,
            'FILLED',
            'CREATED',
            'FILLED',
            jsonb_build_object(
                'trading_mode', 'PAPER',
                'quantity', p_quantity,
                'price', p_price,
                'gross_value', v_gross
            )
        );


        -- --------------------------------------------------------
        -- Financial transaction
        -- --------------------------------------------------------

        INSERT INTO public.transactions (
            user_id,
            trading_mode,
            type,
            reference_id,
            metal_id,
            metal_name,
            symbol,
            quantity,
            unit,
            price_per_unit,
            amount,
            realized_pnl,
            status
        )
        VALUES (
            p_user_id,
            'PAPER',
            'BUY',
            p_internal_order_id,
            p_instrument_id,
            p_instrument_name,
            p_symbol,
            p_quantity,
            p_unit,
            p_price,
            v_total,
            0,
            'COMPLETED'
        );


    -- ============================================================
    -- SELL
    -- ============================================================

    ELSIF p_side = 'SELL' THEN

        IF v_position.id IS NULL
           OR v_position.quantity < p_quantity THEN

            RAISE EXCEPTION 'INSUFFICIENT_HOLDINGS';

        END IF;


        v_net_proceeds := ROUND(
            v_gross - p_gst - p_exchange_fees,
            4
        );


        -- Cost basis of the quantity being sold
        v_cost_basis := ROUND(
            (p_quantity / NULLIF(v_position.quantity, 0))
            * v_position.total_cost,
            4
        );


        v_realized_pnl := ROUND(
            v_net_proceeds - v_cost_basis,
            4
        );


        -- Credit cash
        UPDATE public.trading_accounts
        SET
            paper_balance = paper_balance + v_net_proceeds,
            updated_at = NOW()
        WHERE id = v_account.id;


        v_new_qty := v_position.quantity - p_quantity;


        IF v_new_qty <= 0.0001 THEN

            -- Preserve realized P&L in transaction history.
            DELETE FROM public.positions
            WHERE id = v_position.id;

        ELSE

            UPDATE public.positions
            SET
                quantity = v_new_qty,
                total_cost = GREATEST(
                    0,
                    v_position.total_cost - v_cost_basis
                ),
                current_price = p_price,
                current_value = v_new_qty * p_price,
                unrealized_pnl =
                    (v_new_qty * p_price)
                    - GREATEST(
                        0,
                        v_position.total_cost - v_cost_basis
                    ),
                realized_pnl =
                    COALESCE(v_position.realized_pnl, 0)
                    + v_realized_pnl,
                updated_at = NOW()
            WHERE id = v_position.id;

        END IF;


        -- --------------------------------------------------------
        -- Create order
        -- --------------------------------------------------------

        INSERT INTO public.orders (
            internal_order_id,
            idempotency_key,
            user_id,
            trading_account_id,
            provider,
            provider_order_id,
            trading_mode,
            instrument_id,
            symbol,
            instrument_name,
            side,
            order_type,
            quantity,
            unit,
            execution_price,
            filled_quantity,
            gross_value,
            gst_amount,
            exchange_charges,
            total_value,
            status
        )
        VALUES (
            p_internal_order_id,
            p_idempotency_key,
            p_user_id,
            v_account.id,
            'JMD Paper Trading Engine',
            'PAPER-FILL-' || p_internal_order_id,
            'PAPER',
            p_instrument_id,
            p_symbol,
            p_instrument_name,
            'SELL',
            'MARKET',
            p_quantity,
            p_unit,
            p_price,
            p_quantity,
            v_gross,
            p_gst,
            p_exchange_fees,
            v_net_proceeds,
            'FILLED'
        )
        RETURNING id INTO v_order_id;


        -- --------------------------------------------------------
        -- Trade
        -- --------------------------------------------------------

        INSERT INTO public.trades (
            order_id,
            user_id,
            instrument_id,
            symbol,
            side,
            quantity,
            price,
            total_amount,
            fees
        )
        VALUES (
            v_order_id,
            p_user_id,
            p_instrument_id,
            p_symbol,
            'SELL',
            p_quantity,
            p_price,
            v_gross,
            p_gst + p_exchange_fees
        );


        -- --------------------------------------------------------
        -- Order event
        -- --------------------------------------------------------

        INSERT INTO public.order_events (
            order_id,
            user_id,
            event_type,
            from_status,
            to_status,
            payload
        )
        VALUES (
            v_order_id,
            p_user_id,
            'FILLED',
            'CREATED',
            'FILLED',
            jsonb_build_object(
                'trading_mode', 'PAPER',
                'quantity', p_quantity,
                'price', p_price,
                'gross_value', v_gross,
                'realized_pnl', v_realized_pnl
            )
        );


        -- --------------------------------------------------------
        -- Financial transaction
        -- --------------------------------------------------------

        INSERT INTO public.transactions (
            user_id,
            trading_mode,
            type,
            reference_id,
            metal_id,
            metal_name,
            symbol,
            quantity,
            unit,
            price_per_unit,
            amount,
            realized_pnl,
            status
        )
        VALUES (
            p_user_id,
            'PAPER',
            'SELL',
            p_internal_order_id,
            p_instrument_id,
            p_instrument_name,
            p_symbol,
            p_quantity,
            p_unit,
            p_price,
            v_net_proceeds,
            v_realized_pnl,
            'COMPLETED'
        );


    ELSE

        RAISE EXCEPTION 'INVALID_SIDE';

    END IF;


    -- ------------------------------------------------------------
    -- Return current account state too.
    -- ------------------------------------------------------------

    SELECT paper_balance
    INTO v_account.paper_balance
    FROM public.trading_accounts
    WHERE id = v_account.id;


    RETURN jsonb_build_object(
        'order_id', v_order_id,
        'internal_order_id', p_internal_order_id,
        'idempotent_replay', FALSE,
        'paper_balance', v_account.paper_balance
    );

END;
$$;


-- ---------------------------------------------------------------
-- 4. Prevent direct client execution of the financial RPC.
--
-- The application server calls this through its server-side
-- Supabase service-role client after authenticating the user.
-- ---------------------------------------------------------------

REVOKE EXECUTE
ON FUNCTION public.execute_paper_market_order(
    UUID,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    order_side_enum,
    NUMERIC,
    TEXT,
    NUMERIC,
    NUMERIC,
    NUMERIC
)
FROM PUBLIC;

REVOKE EXECUTE
ON FUNCTION public.execute_paper_market_order(
    UUID,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    order_side_enum,
    NUMERIC,
    TEXT,
    NUMERIC,
    NUMERIC,
    NUMERIC
)
FROM anon;

REVOKE EXECUTE
ON FUNCTION public.execute_paper_market_order(
    UUID,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    order_side_enum,
    NUMERIC,
    TEXT,
    NUMERIC,
    NUMERIC,
    NUMERIC
)
FROM authenticated;

-- Service role continues to be able to execute it.


-- ---------------------------------------------------------------
-- 5. Prevent direct client manipulation of paper balances.
-- ---------------------------------------------------------------

REVOKE UPDATE (
    paper_balance
)
ON public.trading_accounts
FROM anon;

REVOKE UPDATE (
    paper_balance
)
ON public.trading_accounts
FROM authenticated;


-- ---------------------------------------------------------------
-- 6. Ensure paper accounts cannot become live through this path.
-- ---------------------------------------------------------------

ALTER TABLE public.trading_accounts
    DROP CONSTRAINT IF EXISTS trading_accounts_paper_live_check;

ALTER TABLE public.trading_accounts
    ADD CONSTRAINT trading_accounts_paper_live_check
    CHECK (
        provider <> 'PAPER'
        OR live_trading_enabled = FALSE
    );