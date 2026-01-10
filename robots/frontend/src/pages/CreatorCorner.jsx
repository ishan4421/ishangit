import React, { useEffect, useState } from 'react'
import CreatorCornerHero from '../components/CreatorCornerHero'
import ProjectFilters from '../components/ProjectFilters'
import ProjectFeed from '../components/ProjectFeed'
import ProjectDetailModal from '../components/ProjectDetailModal'
import UploadProjectModal from '../components/UploadProjectModal'
import CreatorProfile from '../components/CreatorProfile'
import { projects as fallbackProjects } from '../data/dummyData'
import { apiGet, apiPost } from '../api/client'
import './CreatorCorner.css'

const CreatorCorner = () => {
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [selectedCreator, setSelectedCreator] = useState(null)
  const [projects, setProjects] = useState(fallbackProjects)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    projectType: 'all',
    contentType: 'all',
    difficulty: 'all',
    techStack: 'all',
    sortBy: 'recent'
  })

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await apiGet('/creator-posts', filters)
        setProjects(response.data || [])
      } catch (err) {
        console.error('Failed to fetch projects', err)
        setError('Failed to load projects. Showing demo data.')
        setProjects(fallbackProjects)
      } finally {
        setLoading(false)
      }
    }
    fetchProjects()
  }, [filters])

  const handleUploadClick = () => {
    setShowUploadModal(true)
  }

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value }))
  }

  const handleSortChange = (sortBy) => {
    setFilters(prev => ({ ...prev, sortBy }))
  }

  const handleViewProject = (project) => {
    setSelectedProject(project)
  }

  const handleProjectSubmit = (newProject) => {
    const payload = {
      title: newProject.title,
      description: newProject.description,
      shortDescription: newProject.shortDescription,
      projectType: newProject.projectType,
      contentType: newProject.contentType,
      difficulty: newProject.difficulty,
      techStack: newProject.techStack,
      tags: newProject.tags,
      problemStatement: newProject.problemStatement,
      useCase: newProject.useCase,
      githubLink: newProject.githubLink,
      license: newProject.license,
      demoLink: newProject.demoLink,
      videoUrl: newProject.videoUrl,
      creatorName: 'You',
      creatorUsername: 'you'
    }

    return apiPost('/creator-posts', payload)
      .then((created) => {
        setProjects(prev => [created, ...prev])
      })
      .catch((err) => {
        console.error('Upload failed', err)
        alert('Failed to submit project. Please try again.')
      })
  }

  // Safety check for projects
  if (loading) {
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

  if (!projects || projects.length === 0) {
    return (
      <div className="creator-corner">
        <CreatorCornerHero onUploadClick={handleUploadClick} />
        <div className="creator-corner-content">
          <div className="content-container">
            <p style={{ color: '#e2e8f0', textAlign: 'center', padding: '2rem' }}>
              No projects found.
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
          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}
          <ProjectFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onSortChange={handleSortChange}
          />
          <div id="projects-feed">
            <ProjectFeed
              projects={projects}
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

