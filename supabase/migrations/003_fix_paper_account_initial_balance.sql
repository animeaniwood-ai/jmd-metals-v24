-- ====================================================================
-- 003_fix_paper_account_initial_balance.sql
--
-- SAFE PAPER ACCOUNT INITIALIZATION FIX
--
-- Changes the intended initial PAPER balance from ₹50,00,000
-- to ₹10,00,000 for new/untouched PAPER accounts.
--
-- IMPORTANT:
-- - Does NOT replace the existing trading RPC.
-- - Does NOT modify live trading.
-- - Does NOT reset active users who have already traded.
-- - Does NOT touch frontend/localStorage yet.
-- ====================================================================


-- --------------------------------------------------------------------
-- 1. Correct the column default for NEW PAPER accounts.
-- --------------------------------------------------------------------

ALTER TABLE public.trading_accounts
    ALTER COLUMN paper_balance SET DEFAULT 1000000.00;


-- --------------------------------------------------------------------
-- 2. Protect the balance from becoming negative.
-- --------------------------------------------------------------------

ALTER TABLE public.trading_accounts
    DROP CONSTRAINT IF EXISTS trading_accounts_paper_balance_nonnegative;

ALTER TABLE public.trading_accounts
    ADD CONSTRAINT trading_accounts_paper_balance_nonnegative
    CHECK (paper_balance >= 0);


-- --------------------------------------------------------------------
-- 3. Safely normalize ONLY untouched accounts created with the
--    incorrect ₹50,00,000 bootstrap value.
--
-- An account is considered untouched when it has:
--
--   no orders
--   no trades
--   no positions
--   no transactions
--
-- Therefore we do NOT alter the balance of anyone who has already
-- interacted with the paper trading engine.
-- --------------------------------------------------------------------

UPDATE public.trading_accounts AS ta
SET
    paper_balance = 1000000.00,
    updated_at = NOW()
WHERE ta.provider = 'PAPER'
  AND ta.paper_balance = 5000000.00

  AND NOT EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.trading_account_id = ta.id
  )

  AND NOT EXISTS (
      SELECT 1
      FROM public.trades t
      WHERE t.user_id = ta.user_id
  )

  AND NOT EXISTS (
      SELECT 1
      FROM public.positions p
      WHERE p.user_id = ta.user_id
        AND p.trading_mode = 'PAPER'
  )

  AND NOT EXISTS (
      SELECT 1
      FROM public.transactions tx
      WHERE tx.user_id = ta.user_id
        AND tx.trading_mode = 'PAPER'
  );


-- --------------------------------------------------------------------
-- 4. Replace ensure_paper_account().
--
-- New PAPER accounts explicitly receive ₹10,00,000.
-- We do not rely on the column default alone.
-- --------------------------------------------------------------------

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


-- --------------------------------------------------------------------
-- 5. Explicitly prevent PAPER accounts from being enabled for
-- live trading through this table.
-- --------------------------------------------------------------------

ALTER TABLE public.trading_accounts
    DROP CONSTRAINT IF EXISTS trading_accounts_paper_live_disabled;

ALTER TABLE public.trading_accounts
    ADD CONSTRAINT trading_accounts_paper_live_disabled
    CHECK (
        provider <> 'PAPER'
        OR live_trading_enabled = FALSE
    );