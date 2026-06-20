import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getBlogs, createBlog } from '../api/client';
import './Blogs.css';

export default function Blogs() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { isLoggedIn } = useAuth();
  const [form, setForm] = useState({ title: '', summary: '', body: '', cover_image_url: '' });

  useEffect(() => {
    getBlogs()
      .then(setList)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    createBlog(form)
      .then((newBlog) => {
        setList((prev) => [newBlog, ...prev]);
        setForm({ title: '', summary: '', body: '', cover_image_url: '' });
        setShowForm(false);
      })
      .catch((e) => setError(e.message))
      .finally(() => setSubmitting(false));
  };

  if (loading) return <div className="page-loading">Loading blogs…</div>;
  if (error) return <div className="page-error">Error: {error}</div>;

  return (
    <div className="blogs-page">
      <div className="page-header">
        <h1>Blogs</h1>
        <p className="muted">Latest robotics articles, sorted newest first.</p>
        {isLoggedIn && (
          <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Upload a blog post'}
          </button>
        )}
      </div>

      {showForm && (
        <form className="blog-form card" onSubmit={handleSubmit}>
          <h3>New blog post</h3>
          <label>Title</label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
            placeholder="Post title"
          />
          <label>Summary (optional)</label>
          <textarea
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            placeholder="Short summary"
            rows={2}
          />
          <label>Body</label>
          <textarea
            value={form.body}
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            required
            placeholder="Full content"
            rows={8}
          />
          <label>Cover image URL (optional)</label>
          <input
            value={form.cover_image_url}
            onChange={(e) => setForm((f) => ({ ...f, cover_image_url: e.target.value }))}
            placeholder="https://..."
          />
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save to DB'}
          </button>
        </form>
      )}

      <div className="blog-list">
        {list.length === 0 ? (
          <p className="muted">No blogs yet. Be the first to post!</p>
        ) : (
          list.map((blog) => (
            <article key={blog.id} className="blog-card card">
              {blog.cover_image_url && (
                <img src={blog.cover_image_url} alt="" className="blog-cover" />
              )}
              <div className="blog-card-body">
                <h2>{blog.title}</h2>
                {blog.summary && <p className="blog-summary">{blog.summary}</p>}
                <p className="blog-meta">
                  {blog.author_detail?.username || 'Anonymous'} · {new Date(blog.created_at).toLocaleDateString()}
                </p>
                <p className="blog-body-preview">{blog.body.slice(0, 200)}…</p>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
