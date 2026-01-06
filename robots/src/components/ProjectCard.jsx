import React, { useState } from 'react'
import './ProjectCard.css'

const ProjectCard = ({ project, onViewClick, onBookmarkClick, onCreatorClick }) => {
  const [isBookmarked, setIsBookmarked] = useState(project.isBookmarked)

  const handleBookmark = (e) => {
    e.stopPropagation()
    setIsBookmarked(!isBookmarked)
    if (onBookmarkClick) {
      onBookmarkClick(project.id, !isBookmarked)
    }
  }

  const handleView = () => {
    if (onViewClick) {
      onViewClick(project)
    }
  }

  const handleCreatorClick = (e) => {
    e.stopPropagation()
    if (onCreatorClick) {
      onCreatorClick(project.creator)
    }
  }

  return (
    <div className="project-card" onClick={handleView}>
      <div className="card-header">
        <div className="card-thumbnail">{project.thumbnail}</div>
        {project.isEditorPick && (
          <span className="editor-badge">⭐ Editor's Pick</span>
        )}
        <button
          className={`bookmark-btn ${isBookmarked ? 'bookmarked' : ''}`}
          onClick={handleBookmark}
          aria-label="Bookmark"
        >
          {isBookmarked ? '🔖' : '📑'}
        </button>
      </div>
      
      <div className="card-content">
        <h3 className="card-title">{project.title}</h3>
        <div className="card-creator" onClick={handleCreatorClick}>
          <span className="creator-avatar">{project.creator.avatar}</span>
          <span className="creator-name">{project.creator.name}</span>
        </div>
        <p className="card-description">{project.shortDescription}</p>
        
        <div className="card-tags">
          {project.tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="tag">{tag}</span>
          ))}
        </div>

        <div className="card-meta">
          <div className="meta-item">
            <span className="meta-icon">👍</span>
            <span className="meta-value">{project.likes}</span>
          </div>
          <div className="meta-item">
            <span className="meta-icon">👁</span>
            <span className="meta-value">{project.views}</span>
          </div>
          <div className="meta-item">
            <span className="meta-icon">💬</span>
            <span className="meta-value">{project.comments}</span>
          </div>
          <div className="meta-item difficulty">
            <span className={`difficulty-badge ${project.difficulty.toLowerCase()}`}>
              {project.difficulty}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectCard

