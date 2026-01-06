import React, { useEffect, useState } from 'react'
import { projects } from '../data/dummyData'
import './CreatorProfile.css'

const CreatorProfile = ({ creator, onClose }) => {
  const creatorProjects = projects.filter(p => p.creator.id === creator.id)
  const [isFollowing, setIsFollowing] = useState(false)

  const handleFollow = () => {
    setIsFollowing(!isFollowing)
    // In a real app, this would update the database
    console.log(`${isFollowing ? 'Unfollowed' : 'Following'} ${creator.name}`)
  }

  useEffect(() => {
    if (creator) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [creator])

  if (!creator) return null

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="profile-modal-close" onClick={onClose}>×</button>
        
        <div className="profile-header">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">{creator.avatar}</div>
            <div className="profile-info">
              <h1 className="profile-name">{creator.name}</h1>
              <p className="profile-username">@{creator.username}</p>
              <div className="profile-badges">
                {creator.badges.map((badge, index) => (
                  <span key={index} className="profile-badge">{badge}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="profile-actions-section">
            <div className="profile-stats">
              <div className="stat-box">
                <div className="stat-value">{creator.projectsCount}</div>
                <div className="stat-label">Projects</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{creator.followers + (isFollowing ? 1 : 0)}</div>
                <div className="stat-label">Followers</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{creator.following}</div>
                <div className="stat-label">Following</div>
              </div>
            </div>
            <button 
              className={`follow-btn ${isFollowing ? 'following' : ''}`}
              onClick={handleFollow}
            >
              {isFollowing ? '✓ Following' : '+ Follow'}
            </button>
          </div>
        </div>

        <div className="profile-body">
          <div className="profile-section">
            <h2>About</h2>
            <p className="profile-bio">{creator.bio}</p>
          </div>

          <div className="profile-section">
            <h2>Skills</h2>
            <div className="skills-list">
              {creator.skills.map((skill, index) => (
                <span key={index} className="skill-tag">{skill}</span>
              ))}
            </div>
          </div>

          <div className="profile-section">
            <h2>Interests</h2>
            <div className="interests-list">
              {creator.interests.map((interest, index) => (
                <span key={index} className="interest-tag">{interest}</span>
              ))}
            </div>
          </div>

          <div className="profile-section">
            <h2>Social Links</h2>
            <div className="social-links">
              {creator.social.github && (
                <a href={creator.social.github} target="_blank" rel="noopener noreferrer" className="social-link">
                  🔗 GitHub
                </a>
              )}
              {creator.social.linkedin && (
                <a href={creator.social.linkedin} target="_blank" rel="noopener noreferrer" className="social-link">
                  🔗 LinkedIn
                </a>
              )}
              {creator.social.twitter && (
                <a href={`https://twitter.com/${creator.social.twitter.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="social-link">
                  🔗 Twitter
                </a>
              )}
            </div>
          </div>

          <div className="profile-section">
            <h2>Projects ({creatorProjects.length})</h2>
            {creatorProjects.length === 0 ? (
              <p className="no-projects">No projects yet.</p>
            ) : (
              <div className="projects-grid">
                {creatorProjects.map((project) => (
                  <div key={project.id} className="project-mini-card">
                    <div className="mini-card-thumbnail">{project.thumbnail}</div>
                    <div className="mini-card-content">
                      <h3 className="mini-card-title">{project.title}</h3>
                      <div className="mini-card-meta">
                        <span>👍 {project.likes}</span>
                        <span>👁 {project.views}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreatorProfile

