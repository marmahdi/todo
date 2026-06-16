package main

import (
	"fmt"
	"log"
	"os"

	"github.com/gin-gonic/gin"

	"todo-backend/database"
	"todo-backend/handlers"
	"todo-backend/middleware"
)

func main() {
	// ── Connect to database ───────────────────────────────────────────────────
	if err := database.Connect(); err != nil {
		log.Fatalf("database connection failed: %v", err)
	}
	fmt.Println("✓ Connected to database")

	// ── Router ────────────────────────────────────────────────────────────────
	r := gin.Default()

	// Public routes — no token needed
	public := r.Group("/api")
	{
		public.POST("/register", handlers.Register)
		public.POST("/login", handlers.Login)
	}

	// Protected routes — RequireAuth middleware validates JWT before each handler
	protected := r.Group("/api").Use(middleware.RequireAuth)
	{
		// Todo routes will be added here in the next step
		_ = protected // prevents "declared and not used" error until todos are added
	}

	// ── Start server ──────────────────────────────────────────────────────────
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("✓ Server running on port %s\n", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}