///backend/models/project.go
package models

import "time"

type Project struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	Name      string    `json:"name"`
	Color     string    `json:"color"`
	CreatedAt time.Time `json:"created_at"`

	TaskCount int64 `json:"task_count,omitempty"`
}
