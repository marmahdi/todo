package database

import (
	"context"
	"fmt"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
)

// DB is the shared connection pool used by all handlers.
// A pool (pgxpool) is used instead of a single connection (pgx.Conn)
// because multiple requests can come in at the same time — each one
// borrows a connection from the pool and returns it when done.
var DB *pgxpool.Pool

// Connect reads the DATABASE_URL from the environment and opens the pool.
// Call this once at startup in main.go.
func Connect() error {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return fmt.Errorf("DATABASE_URL environment variable is not set")
	}

	pool, err := pgxpool.New(context.Background(), url)
	if err != nil {
		return fmt.Errorf("failed to create connection pool: %w", err)
	}

	// Verify the connection is actually reachable
	if err := pool.Ping(context.Background()); err != nil {
		return fmt.Errorf("failed to ping database: %w", err)
	}

	DB = pool
	return nil
}