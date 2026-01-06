import React from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import RobotSection from './components/RobotSection'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import './App.css'

function App() {
  const robotData = [
    {
      id: 'industrial',
      title: 'Industrial Robots',
      description: 'Revolutionizing manufacturing with precision, speed, and reliability. Industrial robots are the backbone of modern production lines, handling everything from assembly to quality control.',
      icon: '🏭',
      features: [
        {
          title: 'Assembly Lines',
          text: 'Automated assembly processes that increase efficiency by up to 300% while maintaining consistent quality standards.'
        },
        {
          title: 'Welding & Cutting',
          text: 'Precision welding and cutting operations with sub-millimeter accuracy, reducing waste and improving safety.'
        },
        {
          title: 'Material Handling',
          text: 'Heavy lifting and material transport systems that operate 24/7 without fatigue, optimizing warehouse operations.'
        }
      ]
    },
    {
      id: 'service',
      title: 'Service Robots',
      description: 'Enhancing daily life through intelligent assistance. Service robots are transforming hospitality, retail, and personal care industries with their ability to interact and assist humans.',
      icon: '🤝',
      features: [
        {
          title: 'Hospitality',
          text: 'Hotel concierge robots, room service automation, and customer interaction systems that provide 24/7 assistance.'
        },
        {
          title: 'Retail & Shopping',
          text: 'In-store assistants, inventory management robots, and automated checkout systems that enhance customer experience.'
        },
        {
          title: 'Personal Assistance',
          text: 'Home cleaning robots, companion robots for elderly care, and smart home integration systems for daily tasks.'
        }
      ]
    },
    {
      id: 'medical',
      title: 'Medical Robots',
      description: 'Advancing healthcare through precision and innovation. Medical robots assist surgeons, support rehabilitation, and enable remote patient care with unprecedented accuracy.',
      icon: '⚕️',
      features: [
        {
          title: 'Surgical Assistance',
          text: 'Robotic surgery systems that enable minimally invasive procedures with enhanced precision and faster recovery times.'
        },
        {
          title: 'Rehabilitation',
          text: 'Therapy robots that assist in physical rehabilitation, helping patients recover mobility and strength more effectively.'
        },
        {
          title: 'Pharmacy Automation',
          text: 'Automated medication dispensing systems that reduce errors and improve efficiency in hospital pharmacies.'
        }
      ]
    },
    {
      id: 'autonomous',
      title: 'Autonomous Robots',
      description: 'Self-navigating machines that operate independently in complex environments. From delivery drones to self-driving vehicles, autonomous robots are reshaping transportation and logistics.',
      icon: '🚗',
      features: [
        {
          title: 'Self-Driving Vehicles',
          text: 'Autonomous cars, trucks, and delivery vehicles that use AI and sensors to navigate roads safely and efficiently.'
        },
        {
          title: 'Delivery Drones',
          text: 'Aerial delivery systems that can transport packages quickly over short distances, revolutionizing last-mile logistics.'
        },
        {
          title: 'Exploration Robots',
          text: 'Robots designed for space exploration, deep-sea research, and hazardous environment investigation where human presence is limited.'
        }
      ]
    },
    {
      id: 'humanoid',
      title: 'Humanoid Robots',
      description: 'Robots designed to resemble and interact with humans. These advanced machines are pushing the boundaries of AI, robotics, and human-robot collaboration.',
      icon: '👤',
      features: [
        {
          title: 'Social Interaction',
          text: 'Robots capable of understanding human emotions, gestures, and speech, enabling natural communication and interaction.'
        },
        {
          title: 'Research & Development',
          text: 'Advanced humanoid platforms used in AI research, human behavior studies, and testing human-robot collaboration scenarios.'
        },
        {
          title: 'Entertainment & Education',
          text: 'Engaging robots used in theme parks, museums, and educational settings to provide interactive learning experiences.'
        }
      ]
    },
    {
      id: 'military',
      title: 'Military Robots',
      description: 'Defense and security applications of robotics technology. These systems protect personnel, enhance surveillance, and support critical military operations.',
      icon: '🛡️',
      features: [
        {
          title: 'Unmanned Systems',
          text: 'Drones and unmanned vehicles for reconnaissance, surveillance, and tactical operations that reduce risk to personnel.'
        },
        {
          title: 'Bomb Disposal',
          text: 'Specialized robots designed to safely handle and dispose of explosive devices, protecting human bomb disposal experts.'
        },
        {
          title: 'Logistics Support',
          text: 'Autonomous supply chain robots that transport equipment and supplies in challenging terrain and combat zones.'
        }
      ]
    }
  ]

  return (
    <div className="App">
      <Navbar />
      <Hero />
      {robotData.map((robot) => (
        <RobotSection
          key={robot.id}
          id={robot.id}
          title={robot.title}
          description={robot.description}
          features={robot.features}
          icon={robot.icon}
        />
      ))}
      <Footer />
      <ScrollToTop />
    </div>
  )
}

export default App

