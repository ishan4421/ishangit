# Robotics Future — Database Schema Diagram

Use this diagram to explain the data model to investors and technical stakeholders. It shows how all tables in the **`robotics_future`** PostgreSQL schema relate to each other.

## Entity-Relationship Diagram (Mermaid)

Render this in any Mermaid-supported viewer (e.g. GitHub, VS Code with Mermaid extension, or [Mermaid Live Editor](https://mermaid.live)).  
**Tip:** In Mermaid Live Editor, paste only the lines *between* the opening and closing code fences (from `erDiagram` through the last `}`), not the markdown fences or the word `mermaid`.

```mermaid
erDiagram
    users ||--o{ blogs : authors
    users ||--o{ events : creates
    users ||--o{ event_join_requests : submits
    users ||--o{ projects : authors
    events ||--o{ event_join_requests : has
    project_categories ||--o{ project_categories : parent_children
    project_categories ||--o{ projects : categorizes
    projects ||--o{ project_keywords : has
    users {
        bigint id PK
        varchar username UK
        varchar email UK
        varchar password
        varchar full_name
        text bio
        varchar linkedin_url
        datetime created_at
        datetime updated_at
    }
    blogs {
        bigint id PK
        bigint author_id FK
        varchar title
        varchar slug UK
        text summary
        text body
        varchar cover_image_url
        boolean is_published
        datetime created_at
        datetime updated_at
    }
    events {
        bigint id PK
        bigint created_by_id FK
        varchar title
        text description
        varchar event_type
        datetime start_at
        datetime end_at
        varchar location_or_link
        boolean is_online
        datetime created_at
        datetime updated_at
    }
    event_join_requests {
        bigint id PK
        bigint event_id FK
        bigint user_id FK
        text message
        varchar status
        datetime created_at
    }
    project_categories {
        bigint id PK
        bigint parent_id FK
        varchar name
        varchar slug UK
        text description
        int sort_order
        datetime created_at
    }
    projects {
        bigint id PK
        bigint author_id FK
        bigint category_id FK
        varchar title
        text description
        varchar cover_image_url
        varchar project_url
        boolean is_public
        datetime created_at
        datetime updated_at
    }
    project_keywords {
        bigint id PK
        bigint project_id FK
        varchar keyword
    }
```

## Schema location

- **Schema name:** `robotics_future`
- **Full table names:** `robotics_future.users`, `robotics_future.blogs`, `robotics_future.events`, `robotics_future.event_join_requests`, `robotics_future.project_categories`, `robotics_future.projects`, `robotics_future.project_keywords`
- **Note:** In the diagram, `sort_order` represents the actual DB column `order` (renamed in the diagram to avoid Mermaid reserved words).

## Relationship summary

| Parent | Child | Cardinality | Description |
|--------|--------|-------------|-------------|
| users | blogs | 1 : N | User authors many blogs |
| users | events | 1 : N | User creates many events |
| users | event_join_requests | 1 : N | User submits many join requests |
| users | projects | 1 : N | User authors many projects |
| events | event_join_requests | 1 : N | Event has many join requests |
| project_categories | project_categories | 1 : N (self) | Category tree (parent → children) |
| project_categories | projects | 1 : N | Category has many projects |
| projects | project_keywords | 1 : N | Project has many keywords (tags) |
