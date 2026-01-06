import React from 'react'
import './CreatorCornerHero.css'

const CreatorCornerHero = ({ onUploadClick }) => {

  const handleExploreClick = () => {
    const projectsSection = document.getElementById('projects-feed')
    if (projectsSection) {
      projectsSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="creator-corner-hero">
      <div className="hero-background-overlay"></div>
      <div className="hero-content">
        <div className="hero-text">
          <h1 className="hero-title">
            Creators <span className="gradient-text">Corner</span>
          </h1>
          <p className="hero-tagline">
            Showcase your robotics projects, demos, and innovations.
          </p>
          <div className="hero-cta">
            <button 
              className="cta-button primary"
              onClick={onUploadClick}
            >
              Upload Project
            </button>
            <button 
              className="cta-button secondary"
              onClick={handleExploreClick}
            >
              Explore Projects
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">1,200+</div>
              <div className="stat-label">Projects</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Creators</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">30+</div>
              <div className="stat-label">Countries</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CreatorCornerHero

