import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '', full_name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { auth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    auth.signup(form)
      .then(() => navigate('/'))
      .catch((e) => setError(typeof e.message === 'string' ? e.message : JSON.stringify(e.message)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h1>Sign up</h1>
        <form onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}
          <label>Username</label>
          <input value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} required autoComplete="username" />
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required autoComplete="email" />
          <label>Full name (optional)</label>
          <input value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} autoComplete="name" />
          <label>Password</label>
          <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required minLength={8} autoComplete="new-password" />
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating account…' : 'Sign up'}</button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
