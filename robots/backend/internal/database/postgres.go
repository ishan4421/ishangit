package database

import (
	"database/sql"
	"fmt"
	"os"

	_ "github.com/lib/pq"
)

// Config holds database connection settings.
type Config struct {
	Host     string
	Port     string
	User     string
	Password string
	Name     string
	Schema   string
}

// LoadConfig reads settings from environment with sensible defaults.
func LoadConfig() Config {
	return Config{
		Host:     getenv("DB_HOST", "localhost"),
		Port:     getenv("DB_PORT", "5432"),
		User:     getenv("DB_USER", "postgres"),
		Password: getenv("DB_PASSWORD", "postgres"),
		Name:     getenv("DB_NAME", "postgres"),
		Schema:   getenv("DB_SCHEMA", "robots"),
	}
}

// ConnectPostgres opens and verifies a PostgreSQL connection.
func ConnectPostgres() (*sql.DB, error) {
	cfg := LoadConfig()
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable search_path=%s",
		cfg.Host, cfg.Port, cfg.User, cfg.Password, cfg.Name, cfg.Schema,
	)

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, err
	}

	// Ensure schema exists and connection works.
	if err := ensureSchema(db, cfg.Schema); err != nil {
		return nil, err
	}

	return db, db.Ping()
}

func ensureSchema(db *sql.DB, schema string) error {
	_, err := db.Exec(fmt.Sprintf("CREATE SCHEMA IF NOT EXISTS %s;", schema))
	return err
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

