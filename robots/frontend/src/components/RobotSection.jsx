import React, { useEffect, useRef, useState } from 'react'
import './RobotSection.css'

const RobotSection = ({ id, title, description, features, icon }) => {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current)
      }
    }
  }, [])

  return (
    <section id={id} className={`robot-section ${isVisible ? 'visible' : ''}`} ref={sectionRef}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-icon">{icon}</div>
          <h2 className="section-title">{title}</h2>
        </div>
        <p className="section-description">{description}</p>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">✓</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-text">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default RobotSection

