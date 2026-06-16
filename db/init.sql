-- ============================================================
-- Todo App Schema
-- Runs automatically on first container startup
-- ============================================================

-- Users table
-- Stores credentials only — no plain-text passwords ever stored
CREATE TABLE IF NOT EXISTS users (
    id         SERIAL PRIMARY KEY,
    email      TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,           -- bcrypt hash, never plain text
    created_at TIMESTAMP DEFAULT NOW()
);

-- Todos table
-- Every todo is owned by a user (enforced by foreign key)
CREATE TABLE IF NOT EXISTS todos (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    description TEXT,
    completed   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

-- Index so lookups by user_id are fast
-- Without this, fetching a user's todos scans the entire table
CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos(user_id);

-- Auto-update updated_at whenever a todo row changes
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER todos_updated_at
    BEFORE UPDATE ON todos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();