import React from 'react'
import './Footer.css'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-icon">🤖</span>
              <span className="logo-text">RoboTech</span>
            </div>
            <p className="footer-tagline">
              Shaping the future of automation and intelligent machines
            </p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h3 className="footer-heading">Explore</h3>
              <ul className="footer-list">
                <li><a href="#industrial">Industrial Robots</a></li>
                <li><a href="#service">Service Robots</a></li>
                <li><a href="#medical">Medical Robots</a></li>
              </ul>
            </div>
            <div className="footer-column">
              <h3 className="footer-heading">Learn More</h3>
              <ul className="footer-list">
                <li><a href="#autonomous">Autonomous</a></li>
                <li><a href="#humanoid">Humanoid</a></li>
                <li><a href="#military">Military</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 RoboTech. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer

