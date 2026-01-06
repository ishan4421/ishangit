import React from 'react'
import './Navbar.css'

const Navbar = () => {
  const robotTypes = [
    'Industrial',
    'Service',
    'Medical',
    'Autonomous',
    'Humanoid',
    'Military'
  ]

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId.toLowerCase())
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <span className="logo-icon">🤖</span>
          <span className="logo-text">RoboTech</span>
        </div>
        <ul className="nav-menu">
          {robotTypes.map((type) => (
            <li key={type} className="nav-item">
              <button
                onClick={() => scrollToSection(type)}
                className="nav-link"
              >
                {type}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar

