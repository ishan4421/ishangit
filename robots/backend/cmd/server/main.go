package main

import (
	"log"
	"net/http"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"robots-backend/internal/database"
	"robots-backend/internal/handlers"
)

func main() {
	db, err := database.ConnectPostgres()
	if err != nil {
		log.Fatalf("database connection failed: %v", err)
	}
	log.Println("connected to PostgreSQL")
	defer db.Close()

	if err := database.MigrateAndSeed(db); err != nil {
		log.Fatalf("database migration failed: %v", err)
	}
	log.Println("database migrated and seeded")

	router := gin.Default()
	router.Use(cors.Default())

	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	h := &handlers.Server{DB: db}
	h.RegisterRoutes(router)

	if err := router.Run(":8080"); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}

