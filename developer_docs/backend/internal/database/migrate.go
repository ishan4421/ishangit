package database

import "database/sql"

func Migrate(db *sql.DB) error {
	query := `
	CREATE TABLE IF NOT EXISTS developer_commands (
		id SERIAL PRIMARY KEY,
		command TEXT NOT NULL,
		description TEXT NOT NULL,
		category TEXT,
		created_at TIMESTAMP DEFAULT NOW()
	);
	`
	_, err := db.Exec(query)
	return err
}
