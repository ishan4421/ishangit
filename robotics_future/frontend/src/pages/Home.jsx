import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import './Home.css';

export default function Home() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const canvasRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Particle canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 80;

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 1;
        this.opacity = Math.random() * 0.5 + 0.2;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
          this.reset();
        }
      }

      draw() {
        ctx.fillStyle = `rgba(56, 189, 248, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle, i) => {
        particle.update();
        particle.draw();

        // Draw connections
        particles.slice(i + 1).forEach(otherParticle => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 120) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.15 * (1 - distance / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.stroke();
          }
        });
      });

      requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const parallaxOffset = scrollY * 0.5;

  return (
    <div className="home">
      {/* Particle Canvas Background */}
      <canvas ref={canvasRef} className="particle-canvas" />

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="gradient-orb orb-1" style={{ transform: `translate(${mousePos.x * 0.02}px, ${mousePos.y * 0.02}px)` }} />
          <div className="gradient-orb orb-2" style={{ transform: `translate(${-mousePos.x * 0.015}px, ${-mousePos.y * 0.015}px)` }} />
          <div className="gradient-orb orb-3" />
          <div className="noise-overlay" />
        </div>

        <div className="hero-content" style={{ transform: `translateY(${parallaxOffset}px)` }}>
          <div className="hero-badge">
            <span className="badge-dot"></span>
            <span>Next-Gen Robotics Platform</span>
          </div>
          
          <h1 className="hero-title">
            <span className="title-line">
              <span className="word" data-word="Build">Build</span>
              <span className="word accent" data-word="Tomorrow's">Tomorrow's</span>
            </span>
            <span className="title-line">
              <span className="word gradient-text" data-word="Robots">Robots</span>
              <span className="word" data-word="Today">Today</span>
            </span>
          </h1>

          <p className="hero-subtitle">
            The open-source ecosystem connecting robotics engineers, innovators, and visionaries.
            <br />
            Share projects. Learn from experts. Build the future.
          </p>

          <div className="hero-cta">
            <Link to="/projects" className="btn btn-primary">
              <span className="btn-text">Explore Projects</span>
              <span className="btn-icon">→</span>
            </Link>
            <Link to="/events" className="btn btn-secondary">
              <span className="btn-text">Join Community</span>
              <span className="btn-shine"></span>
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat">
              <div className="stat-number">2.4K+</div>
              <div className="stat-label">Active Projects</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <div className="stat-number">850+</div>
              <div className="stat-label">Engineers</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <div className="stat-number">120+</div>
              <div className="stat-label">Events/Year</div>
            </div>
          </div>
        </div>

        {/* Advanced 3D Robot Visualization */}
        <div className="robot-container">
          <div className="robot-3d">
            {/* Robot Head */}
            <div className="robot-part robot-head">
              <div className="head-top">
                <div className="antenna-array">
                  <div className="antenna"></div>
                  <div className="antenna antenna-2"></div>
                  <div className="antenna antenna-3"></div>
                </div>
              </div>
              <div className="head-face">
                <div className="eye-container">
                  <div className="eye eye-left">
                    <div className="pupil"></div>
                    <div className="eye-glow"></div>
                  </div>
                  <div className="eye eye-right">
                    <div className="pupil"></div>
                    <div className="eye-glow"></div>
                  </div>
                </div>
                <div className="sensor-strip">
                  <div className="sensor-dot"></div>
                  <div className="sensor-dot"></div>
                  <div className="sensor-dot"></div>
                  <div className="sensor-dot"></div>
                  <div className="sensor-dot"></div>
                </div>
                <div className="mouth-panel">
                  <div className="audio-wave">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Robot Neck */}
            <div className="robot-part robot-neck">
              <div className="neck-segment"></div>
              <div className="neck-segment"></div>
            </div>

            {/* Robot Body */}
            <div className="robot-part robot-body">
              <div className="body-chassis">
                <div className="core-display">
                  <div className="display-screen">
                    <div className="screen-grid">
                      <div className="grid-line"></div>
                      <div className="grid-line"></div>
                      <div className="grid-line"></div>
                    </div>
                    <div className="screen-pulse"></div>
                  </div>
                </div>
                <div className="body-vents">
                  <div className="vent"></div>
                  <div className="vent"></div>
                  <div className="vent"></div>
                </div>
                <div className="status-lights">
                  <div className="status-light active"></div>
                  <div className="status-light active pulse-slow"></div>
                  <div className="status-light"></div>
                </div>
              </div>
            </div>

            {/* Robot Arms */}
            <div className="robot-arms">
              <div className="arm arm-left">
                <div className="arm-segment shoulder"></div>
                <div className="arm-segment elbow"></div>
                <div className="arm-segment wrist">
                  <div className="hand">
                    <div className="finger"></div>
                    <div className="finger"></div>
                    <div className="finger"></div>
                  </div>
                </div>
              </div>
              <div className="arm arm-right">
                <div className="arm-segment shoulder"></div>
                <div className="arm-segment elbow"></div>
                <div className="arm-segment wrist">
                  <div className="hand">
                    <div className="finger"></div>
                    <div className="finger"></div>
                    <div className="finger"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Robot Base */}
            <div className="robot-part robot-base">
              <div className="base-platform">
                <div className="wheel wheel-left"></div>
                <div className="wheel wheel-right"></div>
              </div>
            </div>
          </div>

          {/* Floating Elements */}
          <div className="floating-icons">
            <div className="float-icon" style={{ '--delay': '0s', '--duration': '3s' }}>⚙️</div>
            <div className="float-icon" style={{ '--delay': '0.5s', '--duration': '3.5s' }}>🔧</div>
            <div className="float-icon" style={{ '--delay': '1s', '--duration': '4s' }}>⚡</div>
            <div className="float-icon" style={{ '--delay': '1.5s', '--duration': '3.2s' }}>🤖</div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">Explore The Ecosystem</h2>
          <p className="section-subtitle">Everything you need to accelerate your robotics journey</p>
        </div>

        <div className="features-grid">
          <Link to="/projects" className="feature-card card-projects">
            <div className="card-icon-wrapper">
              <div className="card-icon">🚀</div>
              <div className="icon-bg"></div>
            </div>
            <h3 className="card-title">Projects Gallery</h3>
            <p className="card-description">
              Explore thousands of open-source robotics projects. From autonomous drones to industrial arms.
            </p>
            <div className="card-stats">
              <span className="card-stat">2.4K+ projects</span>
              <span className="card-stat-dot">•</span>
              <span className="card-stat">Updated daily</span>
            </div>
            <div className="card-arrow">→</div>
            <div className="card-glow"></div>
          </Link>

          <Link to="/blogs" className="feature-card card-blogs">
            <div className="card-icon-wrapper">
              <div className="card-icon">📝</div>
              <div className="icon-bg"></div>
            </div>
            <h3 className="card-title">Technical Blog</h3>
            <p className="card-description">
              Deep-dive tutorials, case studies, and insights from leading robotics engineers worldwide.
            </p>
            <div className="card-stats">
              <span className="card-stat">500+ articles</span>
              <span className="card-stat-dot">•</span>
              <span className="card-stat">Expert authors</span>
            </div>
            <div className="card-arrow">→</div>
            <div className="card-glow"></div>
          </Link>

          <Link to="/events" className="feature-card card-events">
            <div className="card-icon-wrapper">
              <div className="card-icon">🎯</div>
              <div className="icon-bg"></div>
            </div>
            <h3 className="card-title">Events & Workshops</h3>
            <p className="card-description">
              Join hackathons, webinars, and workshops. Network with innovators and learn cutting-edge techniques.
            </p>
            <div className="card-stats">
              <span className="card-stat">120+ events/year</span>
              <span className="card-stat-dot">•</span>
              <span className="card-stat">Global reach</span>
            </div>
            <div className="card-arrow">→</div>
            <div className="card-glow"></div>
          </Link>

          <Link to="/hire" className="feature-card card-hire">
            <div className="card-icon-wrapper">
              <div className="card-icon">💼</div>
              <div className="icon-bg"></div>
            </div>
            <h3 className="card-title">Hire Talent</h3>
            <p className="card-description">
              Connect with skilled robotics engineers. Build your team with experts in ROS, AI, computer vision & more.
            </p>
            <div className="card-stats">
              <span className="card-stat">850+ engineers</span>
              <span className="card-stat-dot">•</span>
              <span className="card-stat">Verified skills</span>
            </div>
            <div className="card-arrow">→</div>
            <div className="card-glow"></div>
          </Link>
        </div>
      </section>

      {/* Tech Stack Showcase */}
      <section className="tech-stack-section">
        <div className="tech-content">
          <h2 className="tech-title">Powered By Modern Tech</h2>
          <div className="tech-grid">
            <div className="tech-item">
              <div className="tech-logo">ROS</div>
              <span className="tech-name">Robot Operating System</span>
            </div>
            <div className="tech-item">
              <div className="tech-logo">AI</div>
              <span className="tech-name">Machine Learning</span>
            </div>
            <div className="tech-item">
              <div className="tech-logo">CV</div>
              <span className="tech-name">Computer Vision</span>
            </div>
            <div className="tech-item">
              <div className="tech-logo">IoT</div>
              <span className="tech-name">Internet of Things</span>
            </div>
            <div className="tech-item">
              <div className="tech-logo">3D</div>
              <span className="tech-name">3D Printing</span>
            </div>
            <div className="tech-item">
              <div className="tech-logo">⚡</div>
              <span className="tech-name">Real-time Control</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Start Building?</h2>
          <p className="cta-subtitle">Join thousands of robotics engineers shaping the future</p>
          <div className="cta-buttons">
            <Link to="/signup" className="btn btn-primary btn-large">
              <span className="btn-text">Get Started Free</span>
              <span className="btn-icon">→</span>
            </Link>
            <Link to="/about" className="btn btn-ghost">
              <span className="btn-text">Learn More</span>
            </Link>
          </div>
        </div>
        <div className="cta-decoration">
          <div className="deco-circle"></div>
          <div className="deco-circle"></div>
          <div className="deco-circle"></div>
        </div>
      </section>
    </div>
  );
}
