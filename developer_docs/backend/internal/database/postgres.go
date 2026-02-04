package database

import (
	"database/sql"
	"fmt"
	"os"

	_ "github.com/lib/pq"
)

// Config holds PostgreSQL connection configuration
type Config struct {
	Host     string
	Port     string
	User     string
	Password string
	DBName   string
	Schema   string
}

// LoadConfig reads database configuration from environment variables
func LoadConfig() Config {
	return Config{
		Host:     getEnv("DB_HOST", "localhost"),
		Port:     getEnv("DB_PORT", "5432"),
		User:     getEnv("DB_USER", "postgres"),
		Password: getEnv("DB_PASSWORD", "postgres"),
		DBName:   getEnv("DB_NAME", "postgres"),
		Schema:   getEnv("DB_SCHEMA", "developer_docs"),
	}
}

// ConnectPostgres connects to PostgreSQL and ensures schema exists
func ConnectPostgres() (*sql.DB, error) {
	cfg := LoadConfig()

	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable search_path=%s",
		cfg.Host,
		cfg.Port,
		cfg.User,
		cfg.Password,
		cfg.DBName,
		cfg.Schema,
	)

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, err
	}

	if err := db.Ping(); err != nil {
		return nil, err
	}

	if err := ensureSchema(db, cfg.Schema); err != nil {
		return nil, err
	}

	return db, nil
}

// ensureSchema creates the schema if it does not exist
func ensureSchema(db *sql.DB, schema string) error {
	_, err := db.Exec(fmt.Sprintf(
		`CREATE SCHEMA IF NOT EXISTS %s;`,
		schema,
	))
	return err
}

// getEnv returns environment variable value or fallback
func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
