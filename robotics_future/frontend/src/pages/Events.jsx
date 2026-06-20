import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getEvents,
  createEvent,
  joinEvent,
  getMyEvents,
  getEventJoinRequests,
  respondJoinRequest,
} from '../api/client';
import './Events.css';

export default function Events() {
  const [upcoming, setUpcoming] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const [showCreate, setShowCreate] = useState(false);
  const [joinMsg, setJoinMsg] = useState({});
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [joinRequests, setJoinRequests] = useState([]);
  const { isLoggedIn } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    event_type: 'webinar',
    start_at: '',
    end_at: '',
    location_or_link: '',
    is_online: true,
  });

  const load = () => {
    getEvents().then(setUpcoming).catch((e) => setError(e.message));
    if (isLoggedIn) {
      getMyEvents().then(setMyEvents).catch(() => {});
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
    setLoading(false);
  }, [isLoggedIn]);

  const handleCreate = (e) => {
    e.preventDefault();
    createEvent(form)
      .then(() => {
        setForm({ title: '', description: '', event_type: 'webinar', start_at: '', end_at: '', location_or_link: '', is_online: true });
        setShowCreate(false);
        load();
      })
      .catch((e) => setError(e.message));
  };

  const handleJoin = (eventId) => {
    const message = joinMsg[eventId] || '';
    joinEvent(eventId, message)
      .then(() => {
        setJoinMsg((m) => ({ ...m, [eventId]: '' }));
        load();
      })
      .catch((e) => setError(e.message));
  };

  const openJoinRequests = (eventId) => {
    setSelectedEventId(eventId);
    getEventJoinRequests(eventId).then(setJoinRequests).catch(() => setJoinRequests([]));
  };

  const handleRespond = (requestId, status) => {
    respondJoinRequest(requestId, status).then(() => {
      if (selectedEventId) getEventJoinRequests(selectedEventId).then(setJoinRequests);
      load();
    });
  };

  if (loading) return <div className="page-loading">Loading events…</div>;
  if (error) return <div className="page-error">Error: {error}</div>;

  const list = tab === 'upcoming' ? upcoming : myEvents;

  return (
    <div className="events-page">
      <div className="page-header">
        <h1>Events</h1>
        <p className="muted">Seminars, webinars, workshops. Join or create.</p>
        <div className="tabs">
          <button type="button" className={tab === 'upcoming' ? 'active' : ''} onClick={() => setTab('upcoming')}>
            Upcoming
          </button>
          {isLoggedIn && (
            <button type="button" className={tab === 'my' ? 'active' : ''} onClick={() => setTab('my')}>
              My events
            </button>
          )}
        </div>
        {isLoggedIn && (
          <button type="button" className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Cancel' : 'Create event'}
          </button>
        )}
      </div>

      {showCreate && (
        <form className="event-form card" onSubmit={handleCreate}>
          <h3>Schedule event</h3>
          <label>Title</label>
          <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
          <label>Type</label>
          <select value={form.event_type} onChange={(e) => setForm((f) => ({ ...f, event_type: e.target.value }))}>
            <option value="seminar">Seminar</option>
            <option value="webinar">Webinar</option>
            <option value="workshop">Workshop</option>
            <option value="conference">Conference</option>
          </select>
          <label>Start</label>
          <input type="datetime-local" value={form.start_at} onChange={(e) => setForm((f) => ({ ...f, start_at: e.target.value }))} required />
          <label>End (optional)</label>
          <input type="datetime-local" value={form.end_at} onChange={(e) => setForm((f) => ({ ...f, end_at: e.target.value }))} />
          <label>Location / Link</label>
          <input value={form.location_or_link} onChange={(e) => setForm((f) => ({ ...f, location_or_link: e.target.value }))} placeholder="URL or venue" />
          <button type="submit" className="btn btn-primary">Create</button>
        </form>
      )}

      {selectedEventId && (
        <div className="modal-overlay" onClick={() => setSelectedEventId(null)}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h3>Join requests</h3>
            {joinRequests.length === 0 ? (
              <p className="muted">No requests yet.</p>
            ) : (
              <ul className="join-requests-list">
                {joinRequests.map((r) => (
                  <li key={r.id}>
                    <strong>{r.user_detail?.username}</strong> — {r.message || '(no message)'}
                    <span className="status">{r.status}</span>
                    {r.status === 'pending' && (
                      <>
                        <button type="button" className="btn-sm approve" onClick={() => handleRespond(r.id, 'approved')}>Approve</button>
                        <button type="button" className="btn-sm reject" onClick={() => handleRespond(r.id, 'rejected')}>Reject</button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <button type="button" className="btn" onClick={() => setSelectedEventId(null)}>Close</button>
          </div>
        </div>
      )}

      <div className="event-list">
        {list.length === 0 ? (
          <p className="muted">No events.</p>
        ) : (
          list.map((ev) => (
            <div key={ev.id} className="event-card card">
              <h3>{ev.title}</h3>
              <p className="event-meta">{ev.event_type} · {new Date(ev.start_at).toLocaleString()}</p>
              {ev.location_or_link && <p className="muted">{ev.location_or_link}</p>}
              {ev.description && <p>{ev.description.slice(0, 150)}…</p>}
              {tab === 'my' && (
                <p>
                  <strong>{ev.join_requests_count ?? 0}</strong> join request(s)
                  <button type="button" className="btn-link" onClick={() => openJoinRequests(ev.id)}>View</button>
                </p>
              )}
              {tab === 'upcoming' && isLoggedIn && (
                <div className="join-row">
                  <input
                    placeholder="Message (optional)"
                    value={joinMsg[ev.id] || ''}
                    onChange={(e) => setJoinMsg((m) => ({ ...m, [ev.id]: e.target.value }))}
                  />
                  <button type="button" className="btn btn-primary" onClick={() => handleJoin(ev.id)}>Request to join</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
