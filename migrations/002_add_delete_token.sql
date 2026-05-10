-- Add delete_token_hash to files table
ALTER TABLE files ADD COLUMN delete_token_hash TEXT;
