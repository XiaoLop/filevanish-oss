-- Add delete_token_hash to file_requests table
ALTER TABLE file_requests ADD COLUMN delete_token_hash TEXT;
