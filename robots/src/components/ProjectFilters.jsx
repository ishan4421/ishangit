import React, { useState } from 'react'
import { projectTypes, contentTypes, difficultyLevels, techStackOptions, sortOptions } from '../data/dummyData'
import './ProjectFilters.css'

const ProjectFilters = ({ filters, onFilterChange, onSortChange }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleFilterChange = (filterType, value) => {
    onFilterChange(filterType, value)
  }

  const clearFilters = () => {
    onFilterChange('projectType', 'all')
    onFilterChange('contentType', 'all')
    onFilterChange('difficulty', 'all')
    onFilterChange('techStack', 'all')
    onSortChange('recent')
  }

  const activeFiltersCount = [
    filters.projectType !== 'all',
    filters.contentType !== 'all',
    filters.difficulty !== 'all',
    filters.techStack !== 'all'
  ].filter(Boolean).length

  return (
    <div className="project-filters">
      <div className="filters-header">
        <h2 className="filters-title">Filters & Sort</h2>
        <button 
          className="toggle-filters"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? 'Collapse' : 'Expand'} Filters
          {activeFiltersCount > 0 && (
            <span className="active-badge">{activeFiltersCount}</span>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="filters-content">
          <div className="filter-group">
            <label className="filter-label">Project Type</label>
            <div className="filter-options">
              {projectTypes.map((type) => (
                <button
                  key={type.value}
                  className={`filter-chip ${filters.projectType === type.value ? 'active' : ''}`}
                  onClick={() => handleFilterChange('projectType', type.value)}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Content Type</label>
            <div className="filter-options">
              {contentTypes.map((type) => (
                <button
                  key={type.value}
                  className={`filter-chip ${filters.contentType === type.value ? 'active' : ''}`}
                  onClick={() => handleFilterChange('contentType', type.value)}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Difficulty Level</label>
            <div className="filter-options">
              {difficultyLevels.map((level) => (
                <button
                  key={level.value}
                  className={`filter-chip ${filters.difficulty === level.value ? 'active' : ''}`}
                  onClick={() => handleFilterChange('difficulty', level.value)}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Tech Stack</label>
            <div className="filter-options">
              {techStackOptions.map((tech) => (
                <button
                  key={tech.value}
                  className={`filter-chip ${filters.techStack === tech.value ? 'active' : ''}`}
                  onClick={() => handleFilterChange('techStack', tech.value)}
                >
                  {tech.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Sort By</label>
            <select 
              className="sort-select"
              value={filters.sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {activeFiltersCount > 0 && (
            <button className="clear-filters" onClick={clearFilters}>
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default ProjectFilters

