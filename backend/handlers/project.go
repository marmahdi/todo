///backend/handlers/project.go
package handlers

import (
	"context"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"todo-backend/database"
	"todo-backend/models"
)

type createProjectRequest struct {
	Name  string `json:"name"  binding:"required"`
	Color string `json:"color"`
}

// GET /api/projects
func GetProjects(c *gin.Context) {
	userID := c.GetInt("user_id")

	rows, err := database.DB.Query(
		context.Background(),
		`SELECT p.id, p.user_id, p.name, p.color, p.created_at,
		        COUNT(t.id) AS task_count
		 FROM projects p
		 LEFT JOIN tasks t ON t.project_id = p.id
		 WHERE p.user_id = $1
		 GROUP BY p.id
		 ORDER BY p.created_at DESC`,
		userID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch projects"})
		return
	}
	defer rows.Close()

	projects := []models.Project{}
	for rows.Next() {
		var p models.Project
		if err := rows.Scan(&p.ID, &p.UserID, &p.Name, &p.Color, &p.CreatedAt, &p.TaskCount); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to read projects"})
			return
		}
		projects = append(projects, p)
	}

	c.JSON(http.StatusOK, projects)
}

// POST /api/projects
func CreateProject(c *gin.Context) {
	userID := c.GetInt("user_id")

	var req createProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Color == "" {
		req.Color = "#6366f1" 
	}

	var p models.Project
	err := database.DB.QueryRow(
		context.Background(),
		`INSERT INTO projects (user_id, name, color) VALUES ($1, $2, $3)
		 RETURNING id, user_id, name, color, created_at`,
		userID, req.Name, req.Color,
	).Scan(&p.ID, &p.UserID, &p.Name, &p.Color, &p.CreatedAt)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create project"})
		return
	}

	c.JSON(http.StatusCreated, p)
}

// DELETE /api/projects/:id
func DeleteProject(c *gin.Context) {
	userID := c.GetInt("user_id")

	projectID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project id"})
		return
	}

	result, err := database.DB.Exec(
		context.Background(),
		`DELETE FROM projects WHERE id = $1 AND user_id = $2`,
		projectID, userID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete project"})
		return
	}

	if result.RowsAffected() == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "project not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "project deleted"})
}
