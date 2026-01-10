package handlers

import (
	"database/sql"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/lib/pq"
)

// Server bundles dependencies for handlers.
type Server struct {
	DB *sql.DB
}

// RegisterRoutes attaches project routes.
func (s *Server) RegisterRoutes(r *gin.Engine) {
	r.GET("/creator-posts", s.listProjects)
	r.POST("/creator-posts", s.createProject)
}

type projectResponse struct {
	ID               int           `json:"id"`
	Title            string        `json:"title"`
	Description      string        `json:"description"`
	ShortDescription string        `json:"shortDescription"`
	ProjectType      string        `json:"projectType"`
	ContentType      string        `json:"contentType"`
	Difficulty       string        `json:"difficulty"`
	TechStack        []string      `json:"techStack"`
	Tags             []string      `json:"tags"`
	Likes            int           `json:"likes"`
	Views            int           `json:"views"`
	CommentsCount    int           `json:"comments"`
	CreatedAt        string        `json:"createdAt"`
	IsBookmarked     bool          `json:"isBookmarked"`
	IsEditorPick     bool          `json:"isEditorPick"`
	ProblemStatement string        `json:"problemStatement"`
	UseCase          string        `json:"useCase"`
	GithubLink       string        `json:"githubLink"`
	License          string        `json:"license"`
	DemoLink         string        `json:"demoLink"`
	VideoURL         *string       `json:"videoUrl,omitempty"`
	Creator          creatorSubset `json:"creator"`
}

type creatorSubset struct {
	ID       int    `json:"id"`
	Name     string `json:"name"`
	Username string `json:"username"`
	Avatar   string `json:"avatar"`
}

func (s *Server) listProjects(c *gin.Context) {
	projectType := c.DefaultQuery("projectType", "all")
	contentType := c.DefaultQuery("contentType", "all")
	difficulty := c.DefaultQuery("difficulty", "all")
	techStack := c.DefaultQuery("techStack", "all")
	sortBy := c.DefaultQuery("sortBy", "recent")

	orderBy := "p.created_at DESC"
	switch sortBy {
	case "popular":
		orderBy = "p.likes DESC"
	case "trending":
		orderBy = "(p.views)::float / GREATEST(EXTRACT(EPOCH FROM (NOW() - p.created_at)) / 86400, 1) DESC"
	case "editors-pick":
		orderBy = "p.is_editor_pick DESC, p.created_at DESC"
	}

	query := `
SELECT 
	p.id, p.title, p.description, p.short_description, p.project_type, p.content_type, p.difficulty,
	p.tech_stack, p.tags, p.likes, p.views, p.comments_count, p.created_at, p.is_bookmarked, p.is_editor_pick,
	p.problem_statement, p.use_case, p.github_link, p.license, p.demo_link, p.video_url,
	c.id, c.name, c.username, c.avatar
FROM projects p
LEFT JOIN creators c ON p.creator_id = c.id
WHERE ($1 = 'all' OR p.project_type = $1)
  AND ($2 = 'all' OR p.content_type = $2)
  AND ($3 = 'all' OR p.difficulty = $3)
  AND ($4 = 'all' OR $4 = ANY(p.tech_stack))
ORDER BY ` + orderBy + `;
`

	rows, err := s.DB.Query(query, projectType, contentType, difficulty, techStack)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch projects"})
		return
	}
	defer rows.Close()

	var results []projectResponse
	for rows.Next() {
		var (
			p projectResponse
			ts pq.StringArray
			tg pq.StringArray
			created time.Time
		)
		if err := rows.Scan(
			&p.ID, &p.Title, &p.Description, &p.ShortDescription, &p.ProjectType, &p.ContentType, &p.Difficulty,
			&ts, &tg, &p.Likes, &p.Views, &p.CommentsCount, &created, &p.IsBookmarked, &p.IsEditorPick,
			&p.ProblemStatement, &p.UseCase, &p.GithubLink, &p.License, &p.DemoLink, &p.VideoURL,
			&p.Creator.ID, &p.Creator.Name, &p.Creator.Username, &p.Creator.Avatar,
		); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to parse projects"})
			return
		}
		p.TechStack = []string(ts)
		p.Tags = []string(tg)
		p.CreatedAt = created.Format("2006-01-02")
		results = append(results, p)
	}

	c.JSON(http.StatusOK, gin.H{
		"data": results,
		"meta": gin.H{
			"count": len(results),
		},
	})
}

type createProjectRequest struct {
	Title            string   `json:"title" binding:"required"`
	Description      string   `json:"description" binding:"required"`
	ShortDescription string   `json:"shortDescription" binding:"required"`
	ProjectType      string   `json:"projectType" binding:"required"`
	ContentType      string   `json:"contentType" binding:"required"`
	Difficulty       string   `json:"difficulty" binding:"required"`
	TechStack        []string `json:"techStack"`
	Tags             []string `json:"tags"`
	ProblemStatement string   `json:"problemStatement"`
	UseCase          string   `json:"useCase"`
	GithubLink       string   `json:"githubLink"`
	License          string   `json:"license"`
	DemoLink         string   `json:"demoLink"`
	VideoURL         *string  `json:"videoUrl"`
	CreatorName      string   `json:"creatorName"`
	CreatorUsername  string   `json:"creatorUsername"`
}

func (s *Server) createProject(c *gin.Context) {
	var req createProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid payload"})
		return
	}

	username := strings.TrimSpace(req.CreatorUsername)
	if username == "" {
		username = "community_creator"
	}
	name := strings.TrimSpace(req.CreatorName)
	if name == "" {
		name = "Community Creator"
	}

	creatorID, err := s.ensureCreator(username, name)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to upsert creator"})
		return
	}

	stmt := `
INSERT INTO projects (
	title, creator_id, description, short_description, project_type, content_type, difficulty,
	tech_stack, tags, problem_statement, use_case, github_link, license, demo_link, video_url
) VALUES (
	$1,$2,$3,$4,$5,$6,$7,
	$8,$9,$10,$11,$12,$13,$14,$15
) RETURNING id, created_at, is_editor_pick;
`

	var (
		newID         int
		createdAtTime time.Time
		isEditorPick  bool
	)

	if err := s.DB.QueryRow(
		stmt,
		req.Title, creatorID, req.Description, req.ShortDescription, req.ProjectType, req.ContentType, req.Difficulty,
		pq.Array(req.TechStack), pq.Array(req.Tags), req.ProblemStatement, req.UseCase, req.GithubLink, req.License, req.DemoLink, req.VideoURL,
	).Scan(&newID, &createdAtTime, &isEditorPick); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create project"})
		return
	}

	resp := projectResponse{
		ID:               newID,
		Title:            req.Title,
		Description:      req.Description,
		ShortDescription: req.ShortDescription,
		ProjectType:      req.ProjectType,
		ContentType:      req.ContentType,
		Difficulty:       req.Difficulty,
		TechStack:        req.TechStack,
		Tags:             req.Tags,
		Likes:            0,
		Views:            0,
		CommentsCount:    0,
		CreatedAt:        createdAtTime.Format("2006-01-02"),
		IsBookmarked:     false,
		IsEditorPick:     isEditorPick,
		ProblemStatement: req.ProblemStatement,
		UseCase:          req.UseCase,
		GithubLink:       req.GithubLink,
		License:          req.License,
		DemoLink:         req.DemoLink,
		VideoURL:         req.VideoURL,
		Creator: creatorSubset{
			ID:       creatorID,
			Name:     name,
			Username: username,
			Avatar:   "👤",
		},
	}

	c.JSON(http.StatusCreated, resp)
}

func (s *Server) ensureCreator(username, name string) (int, error) {
	var id int
	err := s.DB.QueryRow("SELECT id FROM creators WHERE username=$1;", username).Scan(&id)
	if err == nil {
		return id, nil
	}
	if err != sql.ErrNoRows {
		return 0, err
	}

	err = s.DB.QueryRow(`
INSERT INTO creators (name, username, avatar, bio)
VALUES ($1,$2,$3,$4)
ON CONFLICT (username) DO UPDATE SET name=EXCLUDED.name
RETURNING id;
`, name, username, "👤", "Community contributor").Scan(&id)
	return id, err
}

