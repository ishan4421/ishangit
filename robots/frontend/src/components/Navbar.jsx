import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './Navbar.css'

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const robotTypes = [
    'Industrial',
    'Service',
    'Medical',
    'Autonomous',
    'Humanoid',
    'Military'
  ]

  const scrollToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/')
      setTimeout(() => {
        const element = document.getElementById(sectionId.toLowerCase())
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    } else {
      const element = document.getElementById(sectionId.toLowerCase())
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }
    setIsMenuOpen(false)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={closeMenu}>
          <span className="logo-icon">🤖</span>
          <span className="logo-text">RoboTech</span>
        </Link>
        
        <button 
          className={`hamburger ${isMenuOpen ? 'active' : ''}`}
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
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
          <li className="nav-item">
            <Link 
              to="/creator-corner" 
              className="nav-link creator-corner-link"
              onClick={closeMenu}
            >
              Creator Corner
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default Navbar

