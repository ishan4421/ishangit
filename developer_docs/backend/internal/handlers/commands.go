package handlers

import (
	"database/sql"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

type Server struct {
	DB *sql.DB
}

func (s *Server) RegisterRoutes(r *gin.Engine) {
	r.GET("/commands", s.getCommands)
	r.POST("/commands", s.createCommand)
}

type commandResponse struct {
	ID          int    `json:"id"`
	Command     string `json:"command"`
	Description string `json:"description"`
	Category    string `json:"category,omitempty"`
	CreatedAt   string `json:"createdAt"`
}

func (s *Server) getCommands(c *gin.Context) {
	rows, err := s.DB.Query(`
		SELECT id, command, description, category, created_at
		FROM developer_commands
		ORDER BY created_at DESC;
	`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch commands"})
		return
	}
	defer rows.Close()

	var results []commandResponse

	for rows.Next() {
		var cmd commandResponse
		var created time.Time

		if err := rows.Scan(
			&cmd.ID,
			&cmd.Command,
			&cmd.Description,
			&cmd.Category,
			&created,
		); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to parse data"})
			return
		}

		cmd.CreatedAt = created.Format(time.RFC3339)
		results = append(results, cmd)
	}

	c.JSON(http.StatusOK, gin.H{
		"data": results,
		"count": len(results),
	})
}

type createCommandRequest struct {
	Command     string `json:"command" binding:"required"`
	Description string `json:"description" binding:"required"`
	Category    string `json:"category"`
}

func (s *Server) createCommand(c *gin.Context) {
	var req createCommandRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid payload"})
		return
	}

	var id int
	var created time.Time

	err := s.DB.QueryRow(`
		INSERT INTO developer_commands (command, description, category)
		VALUES ($1, $2, $3)
		RETURNING id, created_at;
	`, req.Command, req.Description, req.Category).Scan(&id, &created)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to insert command"})
		return
	}

	c.JSON(http.StatusCreated, commandResponse{
		ID:          id,
		Command:     req.Command,
		Description: req.Description,
		Category:    req.Category,
		CreatedAt:   created.Format(time.RFC3339),
	})
}
