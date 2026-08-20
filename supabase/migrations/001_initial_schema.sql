-- ====================================================================
-- JMD METALS V1 PRODUCTION DATABASE SCHEMA WITH ROW LEVEL SECURITY (RLS)
-- Target Engine: PostgreSQL / Supabase
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE onboarding_status_enum AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'RESTRICTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE account_status_enum AS ENUM ('NOT_CONNECTED', 'PENDING', 'ACTIVE', 'SUSPENDED', 'CLOSED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE kyc_status_enum AS ENUM ('NOT_STARTED', 'PENDING', 'VERIFIED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_side_enum AS ENUM ('BUY', 'SELL');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_type_enum AS ENUM ('MARKET', 'LIMIT');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status_enum AS ENUM (
        'CREATED', 'SUBMITTED', 'OPEN', 'PARTIALLY_FILLED', 'FILLED',
        'CANCEL_PENDING', 'CANCELLED', 'REJECTED', 'FAILED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE trading_mode_enum AS ENUM ('PAPER', 'LIVE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ====================================================================
-- 3. PROFILES TABLE (Linked to auth.users)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    date_of_birth DATE,
    country TEXT DEFAULT 'India',
    address TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    onboarding_status onboarding_status_enum DEFAULT 'NOT_STARTED',
    account_status account_status_enum DEFAULT 'PENDING',
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'compliance')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_profile UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ====================================================================
-- 4. USER SETTINGS TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.user_settings (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    currency TEXT DEFAULT 'INR',
    theme TEXT DEFAULT 'light',
    email_notifications BOOLEAN DEFAULT TRUE,
    price_alert_notifications BOOLEAN DEFAULT TRUE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    default_order_type order_type_enum DEFAULT 'MARKET',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_settings UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON public.user_settings(user_id);

-- ====================================================================
-- 5. KYC SESSIONS TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.kyc_sessions (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL DEFAULT 'MOCK_DEV',
    provider_reference TEXT NOT NULL,
    id_type TEXT NOT NULL CHECK (id_type IN ('PAN', 'AADHAAR', 'PASSPORT', 'DRIVING_LICENSE')),
    id_number_masked TEXT NOT NULL,
    status kyc_status_enum DEFAULT 'NOT_STARTED',
    rejection_reason TEXT,
    submitted_at TIMESTAMPTZ,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kyc_sessions_user_id ON public.kyc_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_sessions_provider_ref ON public.kyc_sessions(provider_reference);

-- ====================================================================
-- 6. TRADING ACCOUNTS TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.trading_accounts (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL, -- 'PAPER' or 'LIVE_BROKER'
    provider_account_id TEXT,
    status account_status_enum DEFAULT 'NOT_CONNECTED',
    currency TEXT DEFAULT 'INR',
    live_trading_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_provider UNIQUE (user_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_trading_accounts_user_id ON public.trading_accounts(user_id);

-- ====================================================================
-- 7. ORDERS TABLE (With Idempotency & Audit Trails)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    internal_order_id TEXT NOT NULL UNIQUE,
    idempotency_key TEXT NOT NULL UNIQUE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    trading_account_id UUID REFERENCES public.trading_accounts(id),
    provider TEXT NOT NULL,
    provider_order_id TEXT,
    trading_mode trading_mode_enum DEFAULT 'PAPER',
    instrument_id TEXT NOT NULL,
    symbol TEXT NOT NULL,
    instrument_name TEXT NOT NULL,
    side order_side_enum NOT NULL,
    order_type order_type_enum NOT NULL,
    quantity NUMERIC(18, 4) NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    limit_price NUMERIC(18, 4),
    execution_price NUMERIC(18, 4),
    filled_quantity NUMERIC(18, 4) DEFAULT 0,
    gross_value NUMERIC(18, 4),
    gst_amount NUMERIC(18, 4),
    exchange_charges NUMERIC(18, 4),
    total_value NUMERIC(18, 4),
    status order_status_enum DEFAULT 'CREATED',
    rejection_reason TEXT,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_idempotency_key ON public.orders(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_instrument ON public.orders(instrument_id);

-- ====================================================================
-- 8. ORDER EVENTS AUDIT LOG TABLE (Immutable event sourcing)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.order_events (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- e.g. 'CREATED', 'SUBMITTED', 'ACKNOWLEDGED', 'FILLED', 'REJECTED', 'CANCELLED'
    from_status order_status_enum,
    to_status order_status_enum NOT NULL,
    payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_events_order_id ON public.order_events(order_id);
CREATE INDEX IF NOT EXISTS idx_order_events_user_id ON public.order_events(user_id);

-- ====================================================================
-- 9. TRADES TABLE (Executions)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.trades (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider_trade_id TEXT,
    instrument_id TEXT NOT NULL,
    symbol TEXT NOT NULL,
    side order_side_enum NOT NULL,
    quantity NUMERIC(18, 4) NOT NULL,
    price NUMERIC(18, 4) NOT NULL,
    total_amount NUMERIC(18, 4) NOT NULL,
    fees NUMERIC(18, 4) DEFAULT 0,
    executed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_order_id ON public.trades(order_id);

-- ====================================================================
-- 10. POSITIONS TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.positions (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    trading_mode trading_mode_enum DEFAULT 'PAPER',
    instrument_id TEXT NOT NULL,
    symbol TEXT NOT NULL,
    metal_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    quantity NUMERIC(18, 4) NOT NULL DEFAULT 0,
    avg_entry_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
    total_cost NUMERIC(18, 4) NOT NULL DEFAULT 0,
    current_price NUMERIC(18, 4),
    current_value NUMERIC(18, 4),
    unrealized_pnl NUMERIC(18, 4),
    realized_pnl NUMERIC(18, 4) DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_position UNIQUE (user_id, trading_mode, instrument_id)
);

CREATE INDEX IF NOT EXISTS idx_positions_user_id ON public.positions(user_id);

-- ====================================================================
-- 11. TRANSACTIONS TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    trading_mode trading_mode_enum DEFAULT 'PAPER',
    type TEXT NOT NULL, -- 'BUY', 'SELL', 'CONVERT_PHYSICAL', 'DEPOSIT', 'WITHDRAW'
    reference_id TEXT NOT NULL,
    metal_id TEXT,
    metal_name TEXT,
    symbol TEXT,
    quantity NUMERIC(18, 4),
    unit TEXT,
    price_per_unit NUMERIC(18, 4),
    amount NUMERIC(18, 4) NOT NULL,
    realized_pnl NUMERIC(18, 4),
    status TEXT DEFAULT 'COMPLETED',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);

-- ====================================================================
-- 12. WATCHLIST & ITEMS TABLES
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.watchlists (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Default Watchlist',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_default_watchlist UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS public.watchlist_items (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    watchlist_id UUID NOT NULL REFERENCES public.watchlists(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    instrument_id TEXT NOT NULL,
    symbol TEXT NOT NULL,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_watchlist_item UNIQUE (watchlist_id, instrument_id)
);

CREATE INDEX IF NOT EXISTS idx_watchlist_items_user_id ON public.watchlist_items(user_id);

-- ====================================================================
-- 13. ALERTS TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.alerts (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    metal_id TEXT NOT NULL,
    metal_name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    target_price NUMERIC(18, 4) NOT NULL,
    condition TEXT NOT NULL CHECK (condition IN ('ABOVE', 'BELOW')),
    active BOOLEAN DEFAULT TRUE,
    triggered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON public.alerts(user_id);

-- ====================================================================
-- 14. ONBOARDING AUDIT TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.onboarding_steps (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    step_number INT NOT NULL CHECK (step_number BETWEEN 1 AND 5),
    step_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'COMPLETED',
    metadata JSONB,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_step UNIQUE (user_id, step_number)
);

CREATE INDEX IF NOT EXISTS idx_onboarding_steps_user ON public.onboarding_steps(user_id);

-- ====================================================================
-- 15. ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trading_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_steps ENABLE ROW LEVEL SECURITY;

-- PROFILES Policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id);

-- USER SETTINGS Policies
CREATE POLICY "Users can view their own settings"
    ON public.user_settings FOR ALL
    USING (auth.uid() = user_id);

-- KYC SESSIONS Policies
CREATE POLICY "Users can view their own kyc sessions"
    ON public.kyc_sessions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create kyc session"
    ON public.kyc_sessions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- TRADING ACCOUNTS Policies
CREATE POLICY "Users can view their own trading accounts"
    ON public.trading_accounts FOR ALL
    USING (auth.uid() = user_id);

-- ORDERS Policies (Users can only see and insert their own orders; no direct delete/update of executed orders)
CREATE POLICY "Users can view their own orders"
    ON public.orders FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can place orders"
    ON public.orders FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ORDER EVENTS Policies (Audit logs viewable only by owner)
CREATE POLICY "Users can view their own order events"
    ON public.order_events FOR SELECT
    USING (auth.uid() = user_id);

-- TRADES Policies
CREATE POLICY "Users can view their own trades"
    ON public.trades FOR SELECT
    USING (auth.uid() = user_id);

-- POSITIONS Policies
CREATE POLICY "Users can view their own positions"
    ON public.positions FOR ALL
    USING (auth.uid() = user_id);

-- TRANSACTIONS Policies
CREATE POLICY "Users can view their own transactions"
    ON public.transactions FOR ALL
    USING (auth.uid() = user_id);

-- WATCHLISTS Policies
CREATE POLICY "Users can view their own watchlists"
    ON public.watchlists FOR ALL
    USING (auth.uid() = user_id);

CREATE POLICY "Users can manage watchlist items"
    ON public.watchlist_items FOR ALL
    USING (auth.uid() = user_id);

-- ALERTS Policies
CREATE POLICY "Users can manage their alerts"
    ON public.alerts FOR ALL
    USING (auth.uid() = user_id);

-- ONBOARDING STEPS Policies
CREATE POLICY "Users can view their onboarding steps"
    ON public.onboarding_steps FOR ALL
    USING (auth.uid() = user_id);

-- ====================================================================
-- 17. COMPANY INVENTORY & ADJUSTMENTS TABLES
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.company_inventory (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    metal_id TEXT NOT NULL UNIQUE,
    symbol TEXT NOT NULL,
    metal_name TEXT NOT NULL,
    total_tonnes NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (total_tonnes >= 0),
    vault_allocated_tonnes NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (vault_allocated_tonnes >= 0),
    available_tonnes NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (available_tonnes >= 0),
    reserved_tonnes NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (reserved_tonnes >= 0),
    warehouse_location TEXT NOT NULL DEFAULT 'Bhiwandi Central Vault, Mumbai',
    purity TEXT NOT NULL DEFAULT '99.99%',
    unit TEXT NOT NULL DEFAULT 'tonnes',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_company_inventory_metal ON public.company_inventory(metal_id);

CREATE TABLE IF NOT EXISTS public.inventory_adjustments (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    inventory_id UUID NOT NULL REFERENCES public.company_inventory(id) ON DELETE CASCADE,
    metal_id TEXT NOT NULL,
    adjustment_type TEXT NOT NULL CHECK (adjustment_type IN ('INFLOW', 'OUTFLOW', 'RESERVE', 'RELEASE_RESERVE', 'AUDIT_CORRECTION')),
    tonnes NUMERIC(14, 4) NOT NULL,
    reason TEXT NOT NULL,
    performed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventory_adj_metal ON public.inventory_adjustments(metal_id);
CREATE INDEX IF NOT EXISTS idx_inventory_adj_created ON public.inventory_adjustments(created_at DESC);

-- ====================================================================
-- 18. MARKET SESSIONS & TIMELINE CONFIGURATION
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.market_sessions_config (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    market_code TEXT NOT NULL UNIQUE CHECK (market_code IN ('MCX', 'LME', 'COMEX', 'JMD_SPOT')),
    session_name TEXT NOT NULL,
    open_time_ist TEXT NOT NULL, -- Format 'HH:MM', e.g., '09:00'
    close_time_ist TEXT NOT NULL, -- Format 'HH:MM', e.g., '23:30'
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    holiday_schedule JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- 19. MARKET NEWS & TIMELINE REPOSITORY
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.market_news (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    title TEXT NOT NULL,
    source TEXT NOT NULL,
    summary TEXT NOT NULL,
    full_body TEXT,
    url TEXT,
    category TEXT NOT NULL DEFAULT 'Markets',
    sentiment TEXT NOT NULL CHECK (sentiment IN ('BULLISH', 'BEARISH', 'NEUTRAL')) DEFAULT 'NEUTRAL',
    related_metals TEXT[] DEFAULT ARRAY[]::TEXT[],
    author TEXT DEFAULT 'JMD Metals Desk',
    published_at TIMESTAMPTZ DEFAULT NOW(),
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_market_news_published ON public.market_news(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_news_category ON public.market_news(category);

-- ====================================================================
-- 20. JMD CORPORATE & PLATFORM ANNOUNCEMENTS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.jmd_announcements (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')) DEFAULT 'MEDIUM',
    is_pinned BOOLEAN DEFAULT FALSE,
    author_id UUID REFERENCES auth.users(id),
    author_name TEXT DEFAULT 'JMD Operations Desk',
    published_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jmd_announcements_pinned ON public.jmd_announcements(is_pinned, published_at DESC);

-- ====================================================================
-- 21. ADMINISTRATIVE AUDIT TRAIL
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    admin_user_id UUID REFERENCES auth.users(id),
    admin_email TEXT NOT NULL,
    action TEXT NOT NULL,
    target_resource TEXT NOT NULL,
    target_id TEXT,
    previous_state JSONB,
    new_state JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created ON public.admin_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_action ON public.admin_audit_log(action);

-- ====================================================================
-- 22. ROW LEVEL SECURITY (RLS) FOR NEW TABLES
-- ====================================================================
ALTER TABLE public.company_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_sessions_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jmd_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- company_inventory: All authenticated users can read inventory; Admins can manage
CREATE POLICY "Anyone can view company_inventory"
    ON public.company_inventory FOR SELECT
    USING (TRUE);

CREATE POLICY "Admins can manage company_inventory"
    ON public.company_inventory FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

-- inventory_adjustments: Authenticated can view history; Admins can insert
CREATE POLICY "Anyone can view inventory_adjustments"
    ON public.inventory_adjustments FOR SELECT
    USING (TRUE);

CREATE POLICY "Admins can insert inventory_adjustments"
    ON public.inventory_adjustments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

-- market_sessions_config: Public/authenticated can view; Admins can manage
CREATE POLICY "Anyone can view market_sessions_config"
    ON public.market_sessions_config FOR SELECT
    USING (TRUE);

CREATE POLICY "Admins can manage market_sessions_config"
    ON public.market_sessions_config FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

-- market_news: Public/authenticated can view; Admins can manage
CREATE POLICY "Anyone can view market_news"
    ON public.market_news FOR SELECT
    USING (TRUE);

CREATE POLICY "Admins can manage market_news"
    ON public.market_news FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

-- jmd_announcements: Public/authenticated can view; Admins can manage
CREATE POLICY "Anyone can view jmd_announcements"
    ON public.jmd_announcements FOR SELECT
    USING (TRUE);

CREATE POLICY "Admins can manage jmd_announcements"
    ON public.jmd_announcements FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

-- admin_audit_log: Only admins can view and insert audit logs
CREATE POLICY "Admins can view admin_audit_log"
    ON public.admin_audit_log FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

CREATE POLICY "Admins can insert admin_audit_log"
    ON public.admin_audit_log FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.user_id = auth.uid() AND profiles.role IN ('admin', 'compliance')
        )
    );

-- ====================================================================
-- 23. TRIGGER TO AUTO-CREATE PROFILE AND SETTINGS ON USER SIGNUP
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name, email, onboarding_status, account_status)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'JMD Trader'),
        NEW.email,
        'NOT_STARTED',
        'PENDING'
    )
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_settings (user_id, currency, theme)
    VALUES (NEW.id, 'INR', 'light')
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.watchlists (user_id, name)
    VALUES (NEW.id, 'Default Watchlist')
    ON CONFLICT (user_id, name) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();



