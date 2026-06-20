import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProjectCategories, getProjects, createProject } from '../api/client';
import './Projects.css';

export default function Projects() {
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ category: '', category_slug: '', keyword: '', search: '' });
  const [showCreate, setShowCreate] = useState(false);
  const { isLoggedIn } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    cover_image_url: '',
    project_url: '',
    keywords: [],
  });
  const [keywordInput, setKeywordInput] = useState('');

  const loadCategories = () => {
    getProjectCategories().then(setCategories).catch(() => setCategories([]));
  };

  const loadProjects = () => {
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.category_slug) params.category_slug = filters.category_slug;
    if (filters.keyword) params.keyword = filters.keyword;
    if (filters.search) params.search = filters.search;
    getProjects(params).then(setProjects).catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    setLoading(true);
    loadProjects();
    setLoading(false);
  }, [filters]);

  const addKeyword = () => {
    const k = keywordInput.trim();
    if (k && !form.keywords.includes(k)) setForm((f) => ({ ...f, keywords: [...f.keywords, k] }));
    setKeywordInput('');
  };

  const removeKeyword = (k) => {
    setForm((f) => ({ ...f, keywords: f.keywords.filter((x) => x !== k) }));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      category: form.category || null,
    };
    createProject(payload)
      .then(() => {
        setForm({ title: '', description: '', category: '', cover_image_url: '', project_url: '', keywords: [] });
        setShowCreate(false);
        loadProjects();
      })
      .catch((e) => setError(e.message));
  };

  const flattenCategories = (items, level = 0) => {
    let out = [];
    for (const c of items) {
      out.push({ ...c, level });
      if (c.children?.length) out = out.concat(flattenCategories(c.children, level + 1));
    }
    return out;
  };

  const flatCats = flattenCategories(categories);

  return (
    <div className="projects-page">
      <div className="page-header">
        <h1>Projects</h1>
        <p className="muted">Robotics projects by category. Filter and upload with keywords.</p>
        {isLoggedIn && (
          <button type="button" className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Cancel' : 'Create project'}
          </button>
        )}
      </div>

      {showCreate && (
        <form className="project-form card" onSubmit={handleCreate}>
          <h3>Upload project</h3>
          <label>Title</label>
          <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required placeholder="Project title" />
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} required rows={5} />
          <label>Category</label>
          <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
            <option value="">—</option>
            {flatCats.map((c) => (
              <option key={c.id} value={c.id}>{'—'.repeat(c.level)} {c.name}</option>
            ))}
          </select>
          <label>Project URL (optional)</label>
          <input value={form.project_url} onChange={(e) => setForm((f) => ({ ...f, project_url: e.target.value }))} placeholder="https://..." />
          <label>Keywords (like YouTube tags)</label>
          <div className="keyword-row">
            <input
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
              placeholder="Add keyword"
            />
            <button type="button" className="btn btn-secondary" onClick={addKeyword}>Add</button>
          </div>
          {form.keywords.length > 0 && (
            <div className="keyword-tags">
              {form.keywords.map((k) => (
                <span key={k} className="tag">
                  {k}
                  <button type="button" className="tag-remove" onClick={() => removeKeyword(k)}>×</button>
                </span>
              ))}
            </div>
          )}
          <button type="submit" className="btn btn-primary">Save project</button>
        </form>
      )}

      <div className="filters card">
        <h3>Filters</h3>
        <div className="filter-row">
          <label>Category</label>
          <select
            value={filters.category || ''}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, category_slug: '' }))}
          >
            <option value="">All</option>
            {flatCats.map((c) => (
              <option key={c.id} value={c.id}>{'—'.repeat(c.level)} {c.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-row">
          <label>Keyword</label>
          <input
            value={filters.keyword}
            onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))}
            placeholder="Filter by keyword"
          />
        </div>
        <div className="filter-row">
          <label>Search</label>
          <input
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Search title/description"
          />
        </div>
      </div>

      {error && <div className="page-error">Error: {error}</div>}

      <div className="project-list">
        {loading ? (
          <p className="muted">Loading…</p>
        ) : projects.length === 0 ? (
          <p className="muted">No projects match the filters.</p>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="project-card card">
              {p.cover_image_url && <img src={p.cover_image_url} alt="" className="project-cover" />}
              <div className="project-card-body">
                <h3>{p.title}</h3>
                {p.category_detail && <span className="category-badge">{p.category_detail.name}</span>}
                <p className="project-desc">{p.description.slice(0, 200)}…</p>
                {p.keywords?.length > 0 && (
                  <div className="project-keywords">
                    {p.keywords.map((kw) => (
                      <span key={kw.id} className="tag">{kw.keyword}</span>
                    ))}
                  </div>
                )}
                <p className="project-meta">{p.author_detail?.username} · {new Date(p.created_at).toLocaleDateString()}</p>
                {p.project_url && (
                  <a href={p.project_url} target="_blank" rel="noopener noreferrer">View project →</a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
