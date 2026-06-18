///backend/main.go
package main

import (
	"fmt"
	"log"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"todo-backend/database"
	"todo-backend/handlers"
	"todo-backend/middleware"
)

func main() {
	if err := godotenv.Load("../.env"); err != nil {
		log.Println("No .env file found")
	}

	if err := database.Connect(); err != nil {
		log.Fatalf("database connection failed: %v", err)
	}
	fmt.Println("Connected to database")

	r := gin.Default() //Gin is HTTP web framework is primarily used to build REST APIs

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://frontend"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	public := r.Group("/api")
	{
		public.POST("/register", handlers.Register)
		public.POST("/login", handlers.Login)
	}

	protected := r.Group("/api").Use(middleware.RequireAuth)
	{
		protected.GET("/tasks", handlers.GetTasks)
		protected.GET("/tasks/upcoming", handlers.GetUpcomingTasks)
		protected.GET("/tasks/stats", handlers.GetTaskStats)
		protected.POST("/tasks", handlers.CreateTask)
		protected.PUT("/tasks/:id", handlers.UpdateTask)
		protected.DELETE("/tasks/:id", handlers.DeleteTask)

		protected.GET("/projects", handlers.GetProjects)
		protected.POST("/projects", handlers.CreateProject)
		protected.DELETE("/projects/:id", handlers.DeleteProject)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	fmt.Printf("Server running on :%s\n", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}
