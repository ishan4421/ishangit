package database

import (
	"database/sql"
	"log"
	"time"

	"github.com/lib/pq"
)

// MigrateAndSeed creates tables and seeds initial data if empty.
func MigrateAndSeed(db *sql.DB) error {
	if err := createTables(db); err != nil {
		return err
	}
	if err := seedCreators(db); err != nil {
		return err
	}
	if err := seedProjects(db); err != nil {
		return err
	}
	return nil
}

func createTables(db *sql.DB) error {
	creatorSQL := `
CREATE TABLE IF NOT EXISTS creators (
	id SERIAL PRIMARY KEY,
	name TEXT NOT NULL,
	username TEXT NOT NULL UNIQUE,
	avatar TEXT,
	bio TEXT,
	skills TEXT[],
	interests TEXT[],
	github TEXT,
	linkedin TEXT,
	twitter TEXT,
	badges TEXT[],
	projects_count INT DEFAULT 0,
	followers INT DEFAULT 0,
	following INT DEFAULT 0,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`

	projectSQL := `
CREATE TABLE IF NOT EXISTS projects (
	id SERIAL PRIMARY KEY,
	creator_id INT REFERENCES creators(id) ON DELETE SET NULL,
	title TEXT NOT NULL,
	description TEXT NOT NULL,
	short_description TEXT NOT NULL,
	project_type TEXT NOT NULL,
	content_type TEXT NOT NULL,
	difficulty TEXT NOT NULL,
	tech_stack TEXT[],
	tags TEXT[],
	likes INT DEFAULT 0,
	views INT DEFAULT 0,
	comments_count INT DEFAULT 0,
	created_at DATE NOT NULL DEFAULT CURRENT_DATE,
	is_bookmarked BOOLEAN DEFAULT false,
	is_editor_pick BOOLEAN DEFAULT false,
	problem_statement TEXT,
	use_case TEXT,
	github_link TEXT,
	license TEXT,
	demo_link TEXT,
	video_url TEXT
);`

	_, err := db.Exec(creatorSQL)
	if err != nil {
		return err
	}
	_, err = db.Exec(projectSQL)
	return err
}

type creatorSeed struct {
	Name          string
	Username      string
	Avatar        string
	Bio           string
	Skills        []string
	Interests     []string
	Github        string
	LinkedIn      string
	Twitter       string
	Badges        []string
	ProjectsCount int
	Followers     int
	Following     int
}

var creatorsSeedData = []creatorSeed{
	{
		Name:          "Alex Chen",
		Username:      "alex_robotics",
		Avatar:        "👨‍💻",
		Bio:           "Robotics engineer passionate about autonomous systems and AI. Building the future, one robot at a time.",
		Skills:        []string{"ROS", "Python", "Computer Vision", "SLAM"},
		Interests:     []string{"Autonomous Navigation", "AI/ML", "Embedded Systems"},
		Github:        "https://github.com/alex_robotics",
		LinkedIn:      "https://linkedin.com/in/alexchen",
		Twitter:       "@alex_robotics",
		Badges:        []string{"Top Creator", "Verified", "Mentor"},
		ProjectsCount: 8,
		Followers:     1250,
		Following:     340,
	},
	{
		Name:          "Sarah Martinez",
		Username:      "sarah_bot",
		Avatar:        "👩‍🔬",
		Bio:           "PhD in Robotics. Researching human-robot interaction and developing assistive technologies.",
		Skills:        []string{"ROS2", "C++", "Machine Learning", "Human-Robot Interaction"},
		Interests:     []string{"Humanoid Robots", "Assistive Tech", "Research"},
		Github:        "https://github.com/sarah_bot",
		LinkedIn:      "https://linkedin.com/in/sarahmartinez",
		Twitter:       "@sarah_bot",
		Badges:        []string{"Top Creator", "Verified", "Researcher"},
		ProjectsCount: 12,
		Followers:     2100,
		Following:     180,
	},
	{
		Name:          "Mike Johnson",
		Username:      "mike_drone",
		Avatar:        "👨‍🚀",
		Bio:           "Drone enthusiast and embedded systems developer. Love building autonomous flying robots.",
		Skills:        []string{"Arduino", "C++", "Embedded Systems", "Flight Control"},
		Interests:     []string{"Drones", "IoT", "Embedded Systems"},
		Github:        "https://github.com/mike_drone",
		LinkedIn:      "https://linkedin.com/in/mikejohnson",
		Twitter:       "@mike_drone",
		Badges:        []string{"Top Creator"},
		ProjectsCount: 6,
		Followers:     890,
		Following:     220,
	},
	{
		Name:          "Emma Wilson",
		Username:      "emma_ai",
		Avatar:        "👩‍💼",
		Bio:           "AI researcher and robotics hobbyist. Creating educational content for beginners.",
		Skills:        []string{"Python", "TensorFlow", "OpenCV", "Raspberry Pi"},
		Interests:     []string{"AI/ML", "Education", "Computer Vision"},
		Github:        "https://github.com/emma_ai",
		LinkedIn:      "https://linkedin.com/in/emmawilson",
		Twitter:       "@emma_ai",
		Badges:        []string{"Mentor", "Educator"},
		ProjectsCount: 15,
		Followers:     3400,
		Following:     450,
	},
	{
		Name:          "David Kim",
		Username:      "david_arm",
		Avatar:        "👨‍🔧",
		Bio:           "Industrial robotics specialist. Building robotic arms for manufacturing applications.",
		Skills:        []string{"ROS", "Python", "Industrial Automation", "PLC"},
		Interests:     []string{"Industrial Robots", "Automation", "Manufacturing"},
		Github:        "https://github.com/david_arm",
		LinkedIn:      "https://linkedin.com/in/davidkim",
		Twitter:       "@david_arm",
		Badges:        []string{"Top Creator", "Verified"},
		ProjectsCount: 9,
		Followers:     1560,
		Following:     280,
	},
}

func seedCreators(db *sql.DB) error {
	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM creators;").Scan(&count); err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	stmt, err := db.Prepare(`
INSERT INTO creators (name, username, avatar, bio, skills, interests, github, linkedin, twitter, badges, projects_count, followers, following)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
ON CONFLICT (username) DO NOTHING;
`)
	if err != nil {
		return err
	}
	defer stmt.Close()

	for _, c := range creatorsSeedData {
		if _, err := stmt.Exec(
			c.Name, c.Username, c.Avatar, c.Bio,
			pq.Array(c.Skills), pq.Array(c.Interests),
			c.Github, c.LinkedIn, c.Twitter,
			pq.Array(c.Badges), c.ProjectsCount, c.Followers, c.Following,
		); err != nil {
			return err
		}
	}
	log.Printf("seeded %d creators", len(creatorsSeedData))
	return nil
}

type projectSeed struct {
	Title            string
	CreatorUsername  string
	Description      string
	ShortDescription string
	ProjectType      string
	ContentType      string
	Difficulty       string
	TechStack        []string
	Tags             []string
	Likes            int
	Views            int
	CommentsCount    int
	CreatedAt        string
	IsEditorPick     bool
	DemoLink         string
	ProblemStatement string
	UseCase          string
	GithubLink       string
	License          string
	VideoURL         *string
}

var projectsSeedData = []projectSeed{
	{
		Title:            "Autonomous Delivery Robot",
		CreatorUsername:  "alex_robotics",
		Description:      "A fully autonomous delivery robot using ROS and SLAM for navigation. Capable of obstacle avoidance and path planning in indoor environments.",
		ShortDescription: "Autonomous delivery robot with SLAM navigation and obstacle avoidance.",
		ProjectType:      "Rover",
		ContentType:      "Video",
		Difficulty:       "Advanced",
		TechStack:        []string{"ROS", "Python", "OpenCV", "SLAM"},
		Tags:             []string{"Autonomous", "ROS", "SLAM", "Navigation"},
		Likes:            342,
		Views:            2840,
		CommentsCount:    28,
		CreatedAt:        "2024-01-15",
		IsEditorPick:     true,
		DemoLink:         "https://demo.example.com/robot1",
		ProblemStatement: "Need for contactless delivery solutions in indoor environments.",
		UseCase:          "Hospitals, offices, warehouses for automated package delivery.",
		GithubLink:       "https://github.com/alex_robotics/delivery-robot",
		License:          "MIT",
	},
	{
		Title:            "Humanoid Robot Hand Control",
		CreatorUsername:  "sarah_bot",
		Description:      "Advanced humanoid robot hand with 5-finger dexterity and force feedback. Uses machine learning for gesture recognition and object manipulation.",
		ShortDescription: "5-finger humanoid hand with ML-based gesture recognition.",
		ProjectType:      "Humanoid",
		ContentType:      "Blog",
		Difficulty:       "Advanced",
		TechStack:        []string{"ROS2", "Python", "TensorFlow", "Arduino"},
		Tags:             []string{"Humanoid", "AI/ML", "ROS2", "Robotics"},
		Likes:            521,
		Views:            4520,
		CommentsCount:    45,
		CreatedAt:        "2024-01-10",
		IsEditorPick:     true,
		DemoLink:         "https://demo.example.com/hand",
		ProblemStatement: "Creating dexterous manipulation capabilities for humanoid robots.",
		UseCase:          "Research, assistive robotics, industrial automation.",
		GithubLink:       "https://github.com/sarah_bot/humanoid-hand",
		License:          "GPL-3.0",
	},
	{
		Title:            "Autonomous Drone Swarm",
		CreatorUsername:  "mike_drone",
		Description:      "Coordinated drone swarm system for search and rescue operations. Multiple drones work together using distributed algorithms.",
		ShortDescription: "Coordinated drone swarm for search and rescue missions.",
		ProjectType:      "Drone",
		ContentType:      "Live Demo",
		Difficulty:       "Intermediate",
		TechStack:        []string{"Arduino", "C++", "Radio Communication", "Flight Control"},
		Tags:             []string{"Drone", "Swarm", "Autonomous", "IoT"},
		Likes:            287,
		Views:            1920,
		CommentsCount:    19,
		CreatedAt:        "2024-01-20",
		IsEditorPick:     false,
		DemoLink:         "https://demo.example.com/swarm",
		ProblemStatement: "Need for coordinated multi-drone systems in emergency situations.",
		UseCase:          "Search and rescue, surveillance, environmental monitoring.",
		GithubLink:       "https://github.com/mike_drone/swarm",
		License:          "MIT",
	},
	{
		Title:            "AI-Powered Object Detection Robot",
		CreatorUsername:  "emma_ai",
		Description:      "Beginner-friendly robot that uses AI to detect and classify objects. Great learning project for computer vision.",
		ShortDescription: "AI robot for object detection and classification - perfect for beginners.",
		ProjectType:      "Rover",
		ContentType:      "Tutorial",
		Difficulty:       "Beginner",
		TechStack:        []string{"Raspberry Pi", "Python", "TensorFlow", "OpenCV"},
		Tags:             []string{"AI/ML", "Computer Vision", "Beginner", "Education"},
		Likes:            892,
		Views:            6780,
		CommentsCount:    67,
		CreatedAt:        "2024-01-05",
		IsEditorPick:     true,
		DemoLink:         "https://demo.example.com/ai-robot",
		ProblemStatement: "Making AI and robotics accessible to beginners.",
		UseCase:          "Education, hobby projects, learning computer vision.",
		GithubLink:       "https://github.com/emma_ai/ai-robot",
		License:          "MIT",
		VideoURL:         stringPtr("https://www.youtube.com/embed/dQw4w9WgXcQ"),
	},
	{
		Title:            "6-DOF Robotic Arm",
		CreatorUsername:  "david_arm",
		Description:      "Precision 6-degree-of-freedom robotic arm for pick and place operations. Includes inverse kinematics solver.",
		ShortDescription: "6-DOF robotic arm with inverse kinematics for precise manipulation.",
		ProjectType:      "Arm",
		ContentType:      "Video",
		Difficulty:       "Advanced",
		TechStack:        []string{"ROS", "Python", "C++", "Arduino"},
		Tags:             []string{"Robotic Arm", "Industrial", "ROS", "Automation"},
		Likes:            445,
		Views:            3210,
		CommentsCount:    32,
		CreatedAt:        "2024-01-12",
		IsEditorPick:     false,
		DemoLink:         "https://demo.example.com/arm",
		ProblemStatement: "Affordable robotic arm solution for small-scale automation.",
		UseCase:          "Manufacturing, research, education, hobby projects.",
		GithubLink:       "https://github.com/david_arm/6dof-arm",
		License:          "GPL-3.0",
		VideoURL:         stringPtr("https://www.youtube.com/embed/dQw4w9WgXcQ"),
	},
	{
		Title:            "ROS Navigation Stack Tutorial",
		CreatorUsername:  "alex_robotics",
		Description:      "Comprehensive tutorial on setting up ROS navigation stack for mobile robots. Includes code examples and best practices.",
		ShortDescription: "Complete guide to ROS navigation stack implementation.",
		ProjectType:      "Rover",
		ContentType:      "Tutorial",
		Difficulty:       "Intermediate",
		TechStack:        []string{"ROS", "Python", "C++"},
		Tags:             []string{"ROS", "Navigation", "Tutorial", "Education"},
		Likes:            623,
		Views:            5420,
		CommentsCount:    51,
		CreatedAt:        "2024-01-08",
		IsEditorPick:     true,
		DemoLink:         "",
		ProblemStatement: "Learning ROS navigation can be challenging for beginners.",
		UseCase:          "Education, learning ROS, mobile robot development.",
		GithubLink:       "https://github.com/alex_robotics/nav-tutorial",
		License:          "MIT",
	},
	{
		Title:            "IoT Smart Home Robot",
		CreatorUsername:  "mike_drone",
		Description:      "IoT-enabled robot that integrates with smart home systems. Can control lights, temperature, and security.",
		ShortDescription: "Smart home integration robot with IoT capabilities.",
		ProjectType:      "IoT",
		ContentType:      "Blog",
		Difficulty:       "Intermediate",
		TechStack:        []string{"Raspberry Pi", "Python", "MQTT", "Home Assistant"},
		Tags:             []string{"IoT", "Smart Home", "Automation", "Raspberry Pi"},
		Likes:            334,
		Views:            2450,
		CommentsCount:    24,
		CreatedAt:        "2024-01-18",
		IsEditorPick:     false,
		DemoLink:         "https://demo.example.com/iot-robot",
		ProblemStatement: "Need for unified smart home control interface.",
		UseCase:          "Home automation, IoT integration, convenience.",
		GithubLink:       "https://github.com/mike_drone/iot-robot",
		License:          "MIT",
	},
	{
		Title:            "Computer Vision for Robotics",
		CreatorUsername:  "emma_ai",
		Description:      "Educational series on computer vision techniques for robotics. Covers object detection, tracking, and recognition.",
		ShortDescription: "Learn computer vision techniques for robotics applications.",
		ProjectType:      "AI / ML",
		ContentType:      "Tutorial",
		Difficulty:       "Beginner",
		TechStack:        []string{"Python", "OpenCV", "TensorFlow"},
		Tags:             []string{"Computer Vision", "AI/ML", "Education", "OpenCV"},
		Likes:            756,
		Views:            5890,
		CommentsCount:    58,
		CreatedAt:        "2024-01-03",
		IsEditorPick:     true,
		DemoLink:         "",
		ProblemStatement: "Computer vision is essential but complex for robotics beginners.",
		UseCase:          "Education, learning CV, robot perception.",
		GithubLink:       "https://github.com/emma_ai/cv-robotics",
		License:          "MIT",
		VideoURL:         stringPtr("https://www.youtube.com/embed/dQw4w9WgXcQ"),
	},
}

func seedProjects(db *sql.DB) error {
	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM projects;").Scan(&count); err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	creatorIDs := map[string]int{}
	rows, err := db.Query("SELECT id, username FROM creators;")
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var id int
		var username string
		if err := rows.Scan(&id, &username); err != nil {
			return err
		}
		creatorIDs[username] = id
	}

	stmt, err := db.Prepare(`
INSERT INTO projects (
	title, creator_id, description, short_description, project_type, content_type, difficulty,
	tech_stack, tags, likes, views, comments_count, created_at, is_editor_pick,
	problem_statement, use_case, github_link, license, demo_link, video_url
) VALUES (
	$1,$2,$3,$4,$5,$6,$7,
	$8,$9,$10,$11,$12,$13,$14,
	$15,$16,$17,$18,$19,$20
);
`)
	if err != nil {
		return err
	}
	defer stmt.Close()

	for _, p := range projectsSeedData {
		creatorID := creatorIDs[p.CreatorUsername]
		createdAt, _ := time.Parse("2006-01-02", p.CreatedAt)
		if _, err := stmt.Exec(
			p.Title, creatorID, p.Description, p.ShortDescription, p.ProjectType, p.ContentType, p.Difficulty,
			pq.Array(p.TechStack), pq.Array(p.Tags), p.Likes, p.Views, p.CommentsCount, createdAt, p.IsEditorPick,
			p.ProblemStatement, p.UseCase, p.GithubLink, p.License, p.DemoLink, p.VideoURL,
		); err != nil {
			return err
		}
	}
	log.Printf("seeded %d projects", len(projectsSeedData))
	return nil
}

func stringPtr(s string) *string { return &s }

