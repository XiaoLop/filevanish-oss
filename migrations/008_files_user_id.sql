-- ALTER TABLE files ADD COLUMN user_id TEXT;
CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id);
