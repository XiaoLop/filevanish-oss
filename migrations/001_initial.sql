-- Users table (optional accounts)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  password_hash TEXT,
  created_at INTEGER NOT NULL
);

-- Files table
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  r2_key TEXT NOT NULL,
  r2_bucket TEXT NOT NULL,
  filename TEXT NOT NULL,
  content_type TEXT,
  size_bytes INTEGER NOT NULL,
  encryption_mode TEXT NOT NULL,
  password_hash TEXT,
  encrypted_key TEXT,
  iv TEXT NOT NULL,
  salt TEXT,                     -- Salt for password/passphrase key derivation
  key_iv TEXT,                   -- IV used for encrypting the file key
  encrypted_blob_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER,
  max_downloads INTEGER,
  downloads INTEGER NOT NULL DEFAULT 0,
  burn_after_reading INTEGER DEFAULT 0,
  retrieval_step INTEGER DEFAULT 0,
  user_id TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- File requests (reverse upload links)
CREATE TABLE IF NOT EXISTS file_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  slug TEXT UNIQUE,
  max_size_bytes INTEGER,
  allowed_types TEXT,
  expires_at INTEGER,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Request uploads
CREATE TABLE IF NOT EXISTS request_uploads (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL,
  file_id TEXT NOT NULL,
  uploaded_by TEXT,
  uploaded_at INTEGER NOT NULL,
  FOREIGN KEY (request_id) REFERENCES file_requests(id),
  FOREIGN KEY (file_id) REFERENCES files(id)
);

-- Download events (no IP logging)
CREATE TABLE IF NOT EXISTS downloads (
  id TEXT PRIMARY KEY,
  file_id TEXT NOT NULL,
  downloaded_at INTEGER NOT NULL,
  FOREIGN KEY (file_id) REFERENCES files(id)
);

-- Sessions for auth
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_files_slug ON files(slug);
CREATE INDEX IF NOT EXISTS idx_files_user ON files(user_id);
CREATE INDEX IF NOT EXISTS idx_files_expires ON files(expires_at);
CREATE INDEX IF NOT EXISTS idx_downloads_file ON downloads(file_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);