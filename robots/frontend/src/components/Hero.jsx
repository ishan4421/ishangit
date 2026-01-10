import React from 'react'
import './Hero.css'

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-background">
        <div className="hero-overlay"></div>
      </div>
      <div className="hero-content">
        <div className="hero-text">
          <h1 className="hero-title">
            The Future of
            <span className="gradient-text"> Robotics</span>
          </h1>
          <p className="hero-subtitle">
            Exploring the cutting-edge world of automation, AI, and intelligent machines
            that are transforming industries and reshaping our future.
          </p>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">10M+</div>
              <div className="stat-label">Robots Worldwide</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">$200B+</div>
              <div className="stat-label">Market Value</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Industries</div>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="robot-icon">🤖</div>
        </div>
      </div>
    </section>
  )
}

export default Hero

