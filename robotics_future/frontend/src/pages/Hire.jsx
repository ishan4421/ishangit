import { useState, useEffect } from 'react';
import { getHireInfo } from '../api/client';
import './Hire.css';

export default function Hire() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHireInfo()
      .then(setInfo)
      .catch(() => setInfo({ message: 'Hire Robotics Engineer', description: 'Connect with robotics engineers for your projects.' }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <div className="hire-page">
      <div className="page-header">
        <h1>Hire Robotics Engineer</h1>
        <p className="muted">{info?.description || 'Connect with robotics engineers for your team.'}</p>
      </div>
      <div className="hire-card card">
        <p>This is the hub for hiring robotics talent. Use the navigation to explore projects and events; contact information can be added here or via a contact form.</p>
        <p className="muted">More features (e.g. job postings, applications) can be added later.</p>
      </div>
    </div>
  );
}
