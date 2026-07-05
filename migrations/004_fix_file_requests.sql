-- Fix file_requests table schema
ALTER TABLE file_requests ADD COLUMN password_hash TEXT;
ALTER TABLE file_requests ADD COLUMN title TEXT;
ALTER TABLE file_requests ADD COLUMN requester_name TEXT;
-- ALTER TABLE file_requests ADD COLUMN delete_token_hash TEXT;
