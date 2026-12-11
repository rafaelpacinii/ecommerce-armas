ALTER TABLE pagamento
    ADD COLUMN IF NOT EXISTS stripe_checkout_url VARCHAR(2048) NULL;