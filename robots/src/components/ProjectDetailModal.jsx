import React, { useState, useEffect } from 'react'
import { comments } from '../data/dummyData'
import './ProjectDetailModal.css'

const ProjectDetailModal = ({ project, onClose, onLike, onComment, onCreatorClick }) => {
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(project?.likes || 0)
  const [projectComments, setProjectComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (project) {
      setProjectComments(comments.filter(c => c.projectId === project.id))
      setLikeCount(project.likes)
    }
  }, [project])

  useEffect(() => {
    if (project) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [project])

  if (!project) return null

  const handleLike = () => {
    const newLiked = !isLiked
    setIsLiked(newLiked)
    setLikeCount(prev => newLiked ? prev + 1 : prev - 1)
    if (onLike) onLike(project.id, newLiked)
  }

  const handleCommentSubmit = (e) => {
    e.preventDefault()
    if (newComment.trim()) {
      const comment = {
        id: Date.now(),
        projectId: project.id,
        author: { name: 'You', avatar: '👤' },
        content: newComment,
        createdAt: new Date().toISOString().split('T')[0],
        likes: 0
      }
      setProjectComments([...projectComments, comment])
      setNewComment('')
      if (onComment) onComment(project.id, comment)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        
        <div className="modal-header">
          <div className="modal-title-section">
            <h1 className="modal-title">{project.title}</h1>
            <div className="modal-meta">
              <span 
                className="creator-link"
                onClick={() => onCreatorClick && onCreatorClick(project.creator)}
                style={{ cursor: 'pointer' }}
              >
                <span className="creator-avatar">{project.creator.avatar}</span>
                {project.creator.name}
              </span>
              <span className="meta-divider">•</span>
              <span>{new Date(project.createdAt).toLocaleDateString()}</span>
              {project.isEditorPick && (
                <>
                  <span className="meta-divider">•</span>
                  <span className="editor-badge-small">⭐ Editor's Pick</span>
                </>
              )}
            </div>
          </div>
          <div className="modal-actions">
            <button className={`action-btn like-btn ${isLiked ? 'liked' : ''}`} onClick={handleLike}>
              👍 {likeCount}
            </button>
            <button className="action-btn">🔖 Save</button>
            <button className="action-btn">🔗 Share</button>
          </div>
        </div>

        <div className="modal-tabs">
          <button 
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab ${activeTab === 'technical' ? 'active' : ''}`}
            onClick={() => setActiveTab('technical')}
          >
            Technical
          </button>
          <button 
            className={`tab ${activeTab === 'documentation' ? 'active' : ''}`}
            onClick={() => setActiveTab('documentation')}
          >
            Documentation
          </button>
          <button 
            className={`tab ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => setActiveTab('comments')}
          >
            Comments ({projectComments.length})
          </button>
        </div>

        <div className="modal-body">
          {activeTab === 'overview' && (
            <div className="tab-content">
              <div className="media-section">
                {project.videoUrl && (
                  <div className="video-container">
                    <iframe
                      src={project.videoUrl}
                      title={project.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                )}
                <div className="image-gallery">
                  {project.images.map((img, index) => (
                    <div key={index} className="gallery-item">{img}</div>
                  ))}
                </div>
                {project.demoLink && (
                  <a href={project.demoLink} target="_blank" rel="noopener noreferrer" className="demo-link">
                    🎮 Try Live Demo
                  </a>
                )}
              </div>
              
              <div className="description-section">
                <h2>Description</h2>
                <p>{project.description}</p>
              </div>

              <div className="problem-section">
                <h2>Problem Statement</h2>
                <p>{project.problemStatement}</p>
              </div>

              <div className="usecase-section">
                <h2>Use Case</h2>
                <p>{project.useCase}</p>
              </div>

              <div className="tags-section">
                <h2>Tags</h2>
                <div className="tags-list">
                  {project.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="creator-info-section">
                <h2>About the Creator</h2>
                <div className="creator-card">
                  <div className="creator-header">
                    <span className="creator-avatar-large">{project.creator.avatar}</span>
                    <div>
                      <h3>{project.creator.name}</h3>
                      <p className="creator-username">@{project.creator.username}</p>
                    </div>
                  </div>
                  <p className="creator-bio">{project.creator.bio}</p>
                  <div className="creator-badges">
                    {project.creator.badges.map((badge, index) => (
                      <span key={index} className="badge">{badge}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'technical' && (
            <div className="tab-content">
              <div className="hardware-section">
                <h2>Hardware Used</h2>
                <ul className="tech-list">
                  {project.hardware.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="software-section">
                <h2>Software Stack</h2>
                <ul className="tech-list">
                  {project.software.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="tech-stack-section">
                <h2>Tech Stack</h2>
                <div className="tags-list">
                  {project.techStack.map((tech, index) => (
                    <span key={index} className="tag tech-tag">{tech}</span>
                  ))}
                </div>
              </div>

              <div className="difficulty-section">
                <h2>Difficulty Level</h2>
                <span className={`difficulty-badge-large ${project.difficulty.toLowerCase()}`}>
                  {project.difficulty}
                </span>
              </div>

              {project.githubLink && (
                <div className="github-section">
                  <h2>Source Code</h2>
                  <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="github-link">
                    🔗 View on GitHub
                  </a>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documentation' && (
            <div className="tab-content">
              <div className="setup-section">
                <h2>Setup Instructions</h2>
                <pre className="setup-code">{project.setupInstructions}</pre>
              </div>

              {project.githubLink && (
                <div className="repo-section">
                  <h2>Repository</h2>
                  <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="repo-link">
                    {project.githubLink}
                  </a>
                </div>
              )}

              <div className="license-section">
                <h2>License</h2>
                <p className="license-text">{project.license}</p>
                <p className="open-source-badge">
                  {project.isOpenSource ? '✅ Open Source' : '❌ Not Open Source'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="tab-content">
              <div className="comment-form-section">
                <form onSubmit={handleCommentSubmit} className="comment-form">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="comment-input"
                    rows="3"
                  />
                  <button type="submit" className="comment-submit">Post Comment</button>
                </form>
              </div>

              <div className="comments-list">
                {projectComments.length === 0 ? (
                  <p className="no-comments">No comments yet. Be the first to comment!</p>
                ) : (
                  projectComments.map((comment) => (
                    <div key={comment.id} className="comment-item">
                      <div className="comment-header">
                        <span className="comment-avatar">{comment.author.avatar}</span>
                        <div>
                          <span className="comment-author">{comment.author.name}</span>
                          <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <p className="comment-content">{comment.content}</p>
                      <div className="comment-actions">
                        <button className="comment-like">👍 {comment.likes}</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectDetailModal

