///backend/models/task.go
package models

import "time"

type Task struct {
	ID          int        `json:"id"`
	UserID      int        `json:"user_id"`
	ProjectID   *int       `json:"project_id"` // pointer — null means "no project"
	Title       string     `json:"title"`
	Description string     `json:"description"`
	Priority    string     `json:"priority"` // low | medium | high
	Status      string     `json:"status"`   // not_started | in_progress | completed
	Deadline    *time.Time `json:"deadline"` // pointer — tasks can have no deadline
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}
