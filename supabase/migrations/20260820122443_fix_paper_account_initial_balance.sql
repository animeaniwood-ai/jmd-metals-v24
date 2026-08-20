-- ====================================================================
-- SAFE PAPER ACCOUNT INITIAL BALANCE FIX
--
-- Changes new/untouched PAPER accounts from ₹50,00,000
-- to ₹10,00,000.
--
-- Does NOT modify LIVE trading.
-- Does NOT reset users who have already traded.
-- Does NOT replace the paper trading execution RPC.
-- ====================================================================


-- --------------------------------------------------------------------
-- 1. New PAPER accounts default to ₹10,00,000.
-- --------------------------------------------------------------------

ALTER TABLE public.trading_accounts
    ALTER COLUMN paper_balance SET DEFAULT 1000000.00;


-- --------------------------------------------------------------------
-- 2. PAPER balance can never become negative.
-- --------------------------------------------------------------------

ALTER TABLE public.trading_accounts
    DROP CONSTRAINT IF EXISTS trading_accounts_paper_balance_nonnegative;

ALTER TABLE public.trading_accounts
    ADD CONSTRAINT trading_accounts_paper_balance_nonnegative
    CHECK (paper_balance >= 0);


-- --------------------------------------------------------------------
-- 3. Correct ONLY untouched PAPER accounts that still have the old
--    ₹50,00,000 bootstrap balance.
--
-- An account is untouched when it has:
--   - no orders
--   - no trades
--   - no paper positions
--   - no paper transactions
--
-- Existing active/traded users are therefore left alone.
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
-- 4. Ensure newly-created PAPER accounts receive ₹10,00,000.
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
-- 5. PAPER accounts must never be enabled for LIVE trading.
-- --------------------------------------------------------------------

ALTER TABLE public.trading_accounts
    DROP CONSTRAINT IF EXISTS trading_accounts_paper_live_disabled;

ALTER TABLE public.trading_accounts
    ADD CONSTRAINT trading_accounts_paper_live_disabled
    CHECK (
        provider <> 'PAPER'
        OR live_trading_enabled = FALSE
    );