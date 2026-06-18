// /backend/handlers/task.go
package handlers

import (
	"context"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"

	"todo-backend/database"
	"todo-backend/models"
)

type createTaskRequest struct {
	Title       string     `json:"title" binding:"required"`
	Description string     `json:"description"`
	Priority    string     `json:"priority"` // low | medium | high
	Status      string     `json:"status"`   // not_started | in_progress | completed
	Deadline    *time.Time `json:"deadline"`
	ProjectID   *int       `json:"project_id"`
}

type updateTaskRequest struct {
	Title       *string    `json:"title"`
	Description *string    `json:"description"`
	Priority    *string    `json:"priority"`
	Status      *string    `json:"status"`
	Deadline    *time.Time `json:"deadline"`
	ProjectID   *int       `json:"project_id"`
}

const taskColumns = `id, user_id, project_id, title, description, priority, status, deadline, created_at, updated_at`

func scanTask(row pgx.Row) (models.Task, error) {
	var t models.Task
	err := row.Scan(
		&t.ID, &t.UserID, &t.ProjectID, &t.Title, &t.Description,
		&t.Priority, &t.Status, &t.Deadline, &t.CreatedAt, &t.UpdatedAt,
	)
	return t, err
}

// GET /api/tasks
func GetTasks(c *gin.Context) {
	userID := c.GetInt("user_id")

	var rows pgx.Rows
	var err error

	if projectIDStr := c.Query("project_id"); projectIDStr != "" {
		projectID, convErr := strconv.Atoi(projectIDStr)
		if convErr != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project_id"})
			return
		}
		rows, err = database.DB.Query(
			context.Background(),
			`SELECT `+taskColumns+` FROM tasks
			 WHERE user_id = $1 AND project_id = $2
			 ORDER BY deadline ASC NULLS LAST, created_at DESC`,
			userID, projectID,
		)
	} else {
		rows, err = database.DB.Query(
			context.Background(),
			`SELECT `+taskColumns+` FROM tasks
			 WHERE user_id = $1
			 ORDER BY deadline ASC NULLS LAST, created_at DESC`,
			userID,
		)
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch tasks"})
		return
	}
	defer rows.Close()

	tasks := []models.Task{}
	for rows.Next() {
		t, err := scanTask(rows)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to read tasks"})
			return
		}
		tasks = append(tasks, t)
	}

	c.JSON(http.StatusOK, tasks)
	fmt.Println("USER ID FROM CONTEXT:", userID)
}

// GET /api/tasks/upcoming
// Tasks with a deadline in the next 7 days, soonest first, not yet completed.
func GetUpcomingTasks(c *gin.Context) {
	userID := c.GetInt("user_id")

	rows, err := database.DB.Query(
		context.Background(),
		`SELECT `+taskColumns+` FROM tasks
		 WHERE user_id = $1
		   AND status != 'completed'
		   AND deadline IS NOT NULL
		   AND deadline::date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'
		 ORDER BY deadline ASC`,
		userID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch upcoming tasks"})
		return
	}
	defer rows.Close()

	tasks := []models.Task{}
	for rows.Next() {
		t, err := scanTask(rows)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to read tasks"})
			return
		}
		tasks = append(tasks, t)
	}

	c.JSON(http.StatusOK, tasks)
}

// GET /api/tasks/stats
// Powers the 3 dashboard stat cards.
func GetTaskStats(c *gin.Context) {
	userID := c.GetInt("user_id")

	var total, completed, inProgress int64
	err := database.DB.QueryRow(
		context.Background(),
		`SELECT
		   COUNT(*),
		   COUNT(*) FILTER (WHERE status = 'completed'),
		   COUNT(*) FILTER (WHERE status = 'in_progress')
		 FROM tasks WHERE user_id = $1`,
		userID,
	).Scan(&total, &completed, &inProgress)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch stats"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"total":       int(total),
		"completed":   int(completed),
		"in_progress": int(inProgress),
	})
}

// POST /api/tasks
func CreateTask(c *gin.Context) {
	userID := c.GetInt("user_id")

	var req createTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Priority == "" {
		req.Priority = "medium"
	}
	if req.Status == "" {
		req.Status = "not_started"
	}

	row := database.DB.QueryRow(
		context.Background(),
		`INSERT INTO tasks (user_id, project_id, title, description, priority, status, deadline)
		 VALUES ($1, $2, $3, $4, $5, $6, $7)
		 RETURNING `+taskColumns,
		userID, req.ProjectID, req.Title, req.Description, req.Priority, req.Status, req.Deadline,
	)

	t, err := scanTask(row)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create task"})
		return
	}

	c.JSON(http.StatusCreated, t)
}

// PUT /api/tasks/:id
func UpdateTask(c *gin.Context) {
	userID := c.GetInt("user_id")

	taskID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid task id"})
		return
	}

	var req updateTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	existing, err := scanTask(database.DB.QueryRow(
		context.Background(),
		`SELECT `+taskColumns+` FROM tasks WHERE id = $1 AND user_id = $2`,
		taskID, userID,
	))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "task not found"})
		return
	}

	if req.Title != nil {
		existing.Title = *req.Title
	}
	if req.Description != nil {
		existing.Description = *req.Description
	}
	if req.Priority != nil {
		existing.Priority = *req.Priority
	}
	if req.Status != nil {
		existing.Status = *req.Status
	}
	if req.Deadline != nil {
		existing.Deadline = req.Deadline
	}
	if req.ProjectID != nil {
		existing.ProjectID = req.ProjectID
	}

	updated, err := scanTask(database.DB.QueryRow(
		context.Background(),
		`UPDATE tasks
		 SET title = $1, description = $2, priority = $3, status = $4, deadline = $5, project_id = $6
		 WHERE id = $7 AND user_id = $8
		 RETURNING `+taskColumns,
		existing.Title, existing.Description, existing.Priority, existing.Status,
		existing.Deadline, existing.ProjectID, taskID, userID,
	))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update task"})
		return
	}

	c.JSON(http.StatusOK, updated)
}

// DELETE /api/tasks/:id
func DeleteTask(c *gin.Context) {
	userID := c.GetInt("user_id")

	taskID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid task id"})
		return
	}

	result, err := database.DB.Exec(
		context.Background(),
		`DELETE FROM tasks WHERE id = $1 AND user_id = $2`,
		taskID, userID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete task"})
		return
	}

	if result.RowsAffected() == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "task not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "task deleted"})
}
