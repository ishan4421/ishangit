import React, { useState, useEffect, useRef, useCallback } from 'react'
import ProjectCard from './ProjectCard'
import './ProjectFeed.css'

const ProjectFeed = ({ projects, onViewProject, onCreatorClick }) => {
  const [displayedProjects, setDisplayedProjects] = useState([])
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const observerRef = useRef(null)
  const itemsPerPage = 6

  useEffect(() => {
    setDisplayedProjects(projects.slice(0, itemsPerPage))
    setPage(1)
  }, [projects])

  const lastProjectElementRef = useCallback((node) => {
    if (isLoading) return
    if (observerRef.current) observerRef.current.disconnect()
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && displayedProjects.length < projects.length) {
        loadMoreProjects()
      }
    })
    if (node) observerRef.current.observe(node)
  }, [isLoading, displayedProjects.length, projects.length])

  const loadMoreProjects = () => {
    setIsLoading(true)
    setTimeout(() => {
      const nextPage = page + 1
      const startIndex = 0
      const endIndex = nextPage * itemsPerPage
      setDisplayedProjects(projects.slice(startIndex, endIndex))
      setPage(nextPage)
      setIsLoading(false)
    }, 300)
  }

  const handleBookmark = (projectId, isBookmarked) => {
    // Handle bookmark logic here
    console.log(`Project ${projectId} ${isBookmarked ? 'bookmarked' : 'unbookmarked'}`)
  }

  if (projects.length === 0) {
    return (
      <div className="no-projects">
        <p>No projects found matching your filters.</p>
      </div>
    )
  }

  return (
    <div className="project-feed">
      <div className="feed-grid">
        {displayedProjects.map((project, index) => (
          <div
            key={project.id}
            ref={index === displayedProjects.length - 1 ? lastProjectElementRef : null}
          >
            <ProjectCard
              project={project}
              onViewClick={onViewProject}
              onBookmarkClick={handleBookmark}
              onCreatorClick={onCreatorClick}
            />
          </div>
        ))}
      </div>
      {isLoading && (
        <div className="loading-more">
          <div className="spinner"></div>
          <p>Loading more projects...</p>
        </div>
      )}
      {displayedProjects.length >= projects.length && projects.length > itemsPerPage && (
        <div className="end-message">
          <p>You've reached the end! 🎉</p>
        </div>
      )}
    </div>
  )
}

export default ProjectFeed

