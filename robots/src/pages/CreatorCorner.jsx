import React, { useState, useMemo } from 'react'
import CreatorCornerHero from '../components/CreatorCornerHero'
import ProjectFilters from '../components/ProjectFilters'
import ProjectFeed from '../components/ProjectFeed'
import ProjectDetailModal from '../components/ProjectDetailModal'
import UploadProjectModal from '../components/UploadProjectModal'
import CreatorProfile from '../components/CreatorProfile'
import { projects } from '../data/dummyData'
import './CreatorCorner.css'

const CreatorCorner = () => {
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [selectedCreator, setSelectedCreator] = useState(null)
  const [filters, setFilters] = useState({
    projectType: 'all',
    contentType: 'all',
    difficulty: 'all',
    techStack: 'all',
    sortBy: 'recent'
  })

  const handleUploadClick = () => {
    setShowUploadModal(true)
  }

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value }))
  }

  const handleSortChange = (sortBy) => {
    setFilters(prev => ({ ...prev, sortBy }))
  }

  const filteredAndSortedProjects = useMemo(() => {
    if (!projects || projects.length === 0) {
      return []
    }
    let filtered = [...projects]

    // Apply filters
    if (filters.projectType !== 'all') {
      filtered = filtered.filter(p => p.projectType === filters.projectType)
    }
    if (filters.contentType !== 'all') {
      filtered = filtered.filter(p => p.contentType === filters.contentType)
    }
    if (filters.difficulty !== 'all') {
      filtered = filtered.filter(p => p.difficulty === filters.difficulty)
    }
    if (filters.techStack !== 'all') {
      filtered = filtered.filter(p => p.techStack.includes(filters.techStack))
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.likes - a.likes)
        break
      case 'trending':
        filtered.sort((a, b) => (b.views / (Date.now() - new Date(b.createdAt).getTime())) - (a.views / (Date.now() - new Date(a.createdAt).getTime())))
        break
      case 'editors-pick':
        filtered.sort((a, b) => (b.isEditorPick ? 1 : 0) - (a.isEditorPick ? 1 : 0))
        break
      case 'recent':
      default:
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }

    return filtered
  }, [filters])

  const handleViewProject = (project) => {
    setSelectedProject(project)
  }

  const handleProjectSubmit = (newProject) => {
    // In a real app, this would add the project to the database
    console.log('New project submitted:', newProject)
    // For now, we'll just show an alert
    alert('Project submitted successfully! (This is a demo - project not actually added)')
  }

  // Safety check for projects
  if (!projects || projects.length === 0) {
    return (
      <div className="creator-corner">
        <CreatorCornerHero onUploadClick={handleUploadClick} />
        <div className="creator-corner-content">
          <div className="content-container">
            <p style={{ color: '#e2e8f0', textAlign: 'center', padding: '2rem' }}>
              Loading projects...
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="creator-corner">
      <CreatorCornerHero onUploadClick={handleUploadClick} />
      <div className="creator-corner-content">
        <div className="content-container">
          <ProjectFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onSortChange={handleSortChange}
          />
          <div id="projects-feed">
            <ProjectFeed
              projects={filteredAndSortedProjects}
              onViewProject={handleViewProject}
              onCreatorClick={setSelectedCreator}
            />
          </div>
        </div>
      </div>
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onLike={(projectId, isLiked) => console.log(`Project ${projectId} ${isLiked ? 'liked' : 'unliked'}`)}
          onComment={(projectId, comment) => console.log(`Comment added to project ${projectId}`)}
          onCreatorClick={setSelectedCreator}
        />
      )}
      {selectedCreator && (
        <CreatorProfile
          creator={selectedCreator}
          onClose={() => setSelectedCreator(null)}
        />
      )}
      {showUploadModal && (
        <UploadProjectModal
          onClose={() => setShowUploadModal(false)}
          onSubmit={handleProjectSubmit}
        />
      )}
    </div>
  )
}

export default CreatorCorner

