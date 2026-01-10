import React, { useState, useEffect } from 'react'
import { projectTypes, contentTypes, difficultyLevels, techStackOptions } from '../data/dummyData'
import './UploadProjectModal.css'

const UploadProjectModal = ({ onClose, onSubmit }) => {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    title: '',
    description: '',
    shortDescription: '',
    projectType: 'all',
    contentType: 'all',
    tags: [],
    // Step 2: Content
    videoUrl: '',
    images: [],
    demoLink: '',
    blogContent: '',
    // Step 3: Technical
    hardware: [],
    software: [],
    techStack: [],
    difficulty: 'all',
    isOpenSource: false,
    license: 'MIT',
    // Step 4: Additional
    problemStatement: '',
    useCase: '',
    setupInstructions: '',
    githubLink: ''
  })

  const [currentTag, setCurrentTag] = useState('')
  const [currentHardware, setCurrentHardware] = useState('')
  const [currentSoftware, setCurrentSoftware] = useState('')

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleAddTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }))
      setCurrentTag('')
    }
  }

  const handleRemoveTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  const handleAddHardware = () => {
    if (currentHardware.trim() && !formData.hardware.includes(currentHardware.trim())) {
      setFormData(prev => ({
        ...prev,
        hardware: [...prev.hardware, currentHardware.trim()]
      }))
      setCurrentHardware('')
    }
  }

  const handleRemoveHardware = (item) => {
    setFormData(prev => ({
      ...prev,
      hardware: prev.hardware.filter(h => h !== item)
    }))
  }

  const handleAddSoftware = () => {
    if (currentSoftware.trim() && !formData.software.includes(currentSoftware.trim())) {
      setFormData(prev => ({
        ...prev,
        software: [...prev.software, currentSoftware.trim()]
      }))
      setCurrentSoftware('')
    }
  }

  const handleRemoveSoftware = (item) => {
    setFormData(prev => ({
      ...prev,
      software: prev.software.filter(s => s !== item)
    }))
  }

  const handleTechStackToggle = (tech) => {
    setFormData(prev => ({
      ...prev,
      techStack: prev.techStack.includes(tech)
        ? prev.techStack.filter(t => t !== tech)
        : [...prev.techStack, tech]
    }))
  }

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1)
    }
  }

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleSubmit = async () => {
    // Create project object
    const newProject = {
      id: Date.now(),
      ...formData,
      creator: {
        id: 999,
        name: 'You',
        username: 'you',
        avatar: '👤'
      },
      likes: 0,
      views: 0,
      comments: 0,
      createdAt: new Date().toISOString().split('T')[0],
      isBookmarked: false,
      isEditorPick: false
    }
    
    if (onSubmit) {
      await onSubmit(newProject)
    }
    onClose()
  }

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.title.trim() && formData.description.trim() && formData.projectType !== 'all' && formData.contentType !== 'all'
      case 2:
        return true // Content is optional
      case 3:
        return formData.difficulty !== 'all'
      case 4:
        return true // Additional info is optional
      default:
        return false
    }
  }

  useEffect(() => {
    if (formData) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [formData])

  return (
    <div className="upload-modal-overlay" onClick={onClose}>
      <div className="upload-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="upload-modal-close" onClick={onClose}>×</button>
        
        <div className="upload-header">
          <h2>Upload Project</h2>
          <div className="step-indicator">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className={`step-dot ${s === step ? 'active' : s < step ? 'completed' : ''}`}>
                {s < step ? '✓' : s}
              </div>
            ))}
          </div>
        </div>

        <div className="upload-body">
          {step === 1 && (
            <div className="upload-step">
              <h3>Step 1: Basic Information</h3>
              <div className="form-group">
                <label>Project Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter project title"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Short Description *</label>
                <input
                  type="text"
                  value={formData.shortDescription}
                  onChange={(e) => handleInputChange('shortDescription', e.target.value)}
                  placeholder="Brief description (2 lines max)"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Full Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Detailed project description"
                  className="form-textarea"
                  rows="5"
                />
              </div>
              <div className="form-group">
                <label>Project Type *</label>
                <select
                  value={formData.projectType}
                  onChange={(e) => handleInputChange('projectType', e.target.value)}
                  className="form-select"
                >
                  {projectTypes.filter(t => t.value !== 'all').map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Content Type *</label>
                <select
                  value={formData.contentType}
                  onChange={(e) => handleInputChange('contentType', e.target.value)}
                  className="form-select"
                >
                  {contentTypes.filter(t => t.value !== 'all').map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Tags</label>
                <div className="tags-input-group">
                  <input
                    type="text"
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Add tag and press Enter"
                    className="form-input"
                  />
                  <button type="button" onClick={handleAddTag} className="add-btn">Add</button>
                </div>
                <div className="tags-list">
                  {formData.tags.map((tag, index) => (
                    <span key={index} className="tag-item">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)}>×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="upload-step">
              <h3>Step 2: Content Upload</h3>
              <div className="form-group">
                <label>Video URL (YouTube/Vimeo)</label>
                <input
                  type="url"
                  value={formData.videoUrl}
                  onChange={(e) => handleInputChange('videoUrl', e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Demo Link</label>
                <input
                  type="url"
                  value={formData.demoLink}
                  onChange={(e) => handleInputChange('demoLink', e.target.value)}
                  placeholder="https://your-demo.com"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Blog Content (Markdown supported)</label>
                <textarea
                  value={formData.blogContent}
                  onChange={(e) => handleInputChange('blogContent', e.target.value)}
                  placeholder="Write your blog content here..."
                  className="form-textarea"
                  rows="10"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="upload-step">
              <h3>Step 3: Technical Information</h3>
              <div className="form-group">
                <label>Difficulty Level *</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => handleInputChange('difficulty', e.target.value)}
                  className="form-select"
                >
                  {difficultyLevels.filter(l => l.value !== 'all').map(level => (
                    <option key={level.value} value={level.value}>{level.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Hardware Used</label>
                <div className="list-input-group">
                  <input
                    type="text"
                    value={currentHardware}
                    onChange={(e) => setCurrentHardware(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddHardware())}
                    placeholder="Add hardware item"
                    className="form-input"
                  />
                  <button type="button" onClick={handleAddHardware} className="add-btn">Add</button>
                </div>
                <div className="items-list">
                  {formData.hardware.map((item, index) => (
                    <span key={index} className="item-tag">
                      {item}
                      <button onClick={() => handleRemoveHardware(item)}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Software Stack</label>
                <div className="list-input-group">
                  <input
                    type="text"
                    value={currentSoftware}
                    onChange={(e) => setCurrentSoftware(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSoftware())}
                    placeholder="Add software item"
                    className="form-input"
                  />
                  <button type="button" onClick={handleAddSoftware} className="add-btn">Add</button>
                </div>
                <div className="items-list">
                  {formData.software.map((item, index) => (
                    <span key={index} className="item-tag">
                      {item}
                      <button onClick={() => handleRemoveSoftware(item)}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Tech Stack</label>
                <div className="tech-stack-grid">
                  {techStackOptions.filter(t => t.value !== 'all').map(tech => (
                    <button
                      key={tech.value}
                      type="button"
                      className={`tech-chip ${formData.techStack.includes(tech.value) ? 'selected' : ''}`}
                      onClick={() => handleTechStackToggle(tech.value)}
                    >
                      {tech.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.isOpenSource}
                    onChange={(e) => handleInputChange('isOpenSource', e.target.checked)}
                  />
                  Open Source Project
                </label>
              </div>
              {formData.isOpenSource && (
                <div className="form-group">
                  <label>License</label>
                  <select
                    value={formData.license}
                    onChange={(e) => handleInputChange('license', e.target.value)}
                    className="form-select"
                  >
                    <option value="MIT">MIT</option>
                    <option value="GPL-3.0">GPL-3.0</option>
                    <option value="Apache-2.0">Apache-2.0</option>
                    <option value="BSD-3-Clause">BSD-3-Clause</option>
                    <option value="CC-BY-4.0">CC-BY-4.0</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="upload-step">
              <h3>Step 4: Additional Information</h3>
              <div className="form-group">
                <label>Problem Statement</label>
                <textarea
                  value={formData.problemStatement}
                  onChange={(e) => handleInputChange('problemStatement', e.target.value)}
                  placeholder="What problem does your project solve?"
                  className="form-textarea"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Use Case</label>
                <textarea
                  value={formData.useCase}
                  onChange={(e) => handleInputChange('useCase', e.target.value)}
                  placeholder="Where can this project be used?"
                  className="form-textarea"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Setup Instructions</label>
                <textarea
                  value={formData.setupInstructions}
                  onChange={(e) => handleInputChange('setupInstructions', e.target.value)}
                  placeholder="Step-by-step setup instructions"
                  className="form-textarea"
                  rows="6"
                />
              </div>
              <div className="form-group">
                <label>GitHub Repository URL</label>
                <input
                  type="url"
                  value={formData.githubLink}
                  onChange={(e) => handleInputChange('githubLink', e.target.value)}
                  placeholder="https://github.com/username/repo"
                  className="form-input"
                />
              </div>
              <div className="preview-section">
                <h4>Preview</h4>
                <div className="preview-card">
                  <h5>{formData.title || 'Project Title'}</h5>
                  <p>{formData.shortDescription || 'Short description'}</p>
                  <div className="preview-tags">
                    {formData.tags.map((tag, index) => (
                      <span key={index} className="preview-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="upload-footer">
          <button className="btn-secondary" onClick={handlePrevious} disabled={step === 1}>
            Previous
          </button>
          {step < 4 ? (
            <button className="btn-primary" onClick={handleNext} disabled={!isStepValid()}>
              Next
            </button>
          ) : (
            <button className="btn-primary" onClick={handleSubmit} disabled={!isStepValid()}>
              Submit Project
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default UploadProjectModal

