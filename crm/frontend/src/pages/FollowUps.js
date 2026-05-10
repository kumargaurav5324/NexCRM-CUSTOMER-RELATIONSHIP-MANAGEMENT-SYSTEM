import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Check, Trash2, Clock, AlertCircle } from 'lucide-react';
import { format, isPast, isToday, isTomorrow } from 'date-fns';

const EMPTY_FORM = { title: '', customer: '', description: '', dueDate: '', priority: 'Medium' };

const getDueDateLabel = (date) => {
  const d = new Date(date);
  if (isToday(d)) return { label: 'Today', color: 'var(--warning)' };
  if (isTomorrow(d)) return { label: 'Tomorrow', color: 'var(--accent)' };
  if (isPast(d)) return { label: 'Overdue', color: 'var(--danger)' };
  return { label: format(d, 'MMM d, yyyy'), color: 'var(--text-muted)' };
};

export default function FollowUps() {
  const [followups, setFollowups] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCompleted, setShowCompleted] = useState(false);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/followups', { params: { completed: showCompleted } });
      setFollowups(res.data.data);
    } catch { toast.error('Failed to load follow-ups'); }
    finally { setLoading(false); }
  }, [showCompleted]);

  useEffect(() => { fetchFollowUps(); }, [fetchFollowUps]);
  useEffect(() => {
    axios.get('/customers', { params: { limit: 200 } }).then(res => setCustomers(res.data.data));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.customer) return toast.error('Please select a customer');
    setSaving(true);
    try {
      await axios.post('/followups', form);
      toast.success('Follow-up added!');
      setModal(false);
      setForm(EMPTY_FORM);
      fetchFollowUps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const markComplete = async (id) => {
    try {
      await axios.put(`/followups/${id}/complete`);
      toast.success('Marked as complete ✅');
      fetchFollowUps();
    } catch { toast.error('Failed to update'); }
  };

  const deleteFollowUp = async (id) => {
    if (!window.confirm('Delete this follow-up?')) return;
    try {
      await axios.delete(`/followups/${id}`);
      toast.success('Deleted');
      fetchFollowUps();
    } catch { toast.error('Delete failed'); }
  };

  const overdue = followups.filter(f => !f.completed && isPast(new Date(f.dueDate)) && !isToday(new Date(f.dueDate)));
  const upcoming = followups.filter(f => !f.completed && (!isPast(new Date(f.dueDate)) || isToday(new Date(f.dueDate))));
  const completed = followups.filter(f => f.completed);

  const renderFollowUps = (list, label) => (
    list.length > 0 && (
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '10px' }}>{label}</div>
        {list.map(f => {
          const due = getDueDateLabel(f.dueDate);
          return (
            <div key={f._id} className={`followup-item ${isPast(new Date(f.dueDate)) && !f.completed && !isToday(new Date(f.dueDate)) ? 'overdue' : ''} ${f.completed ? 'completed' : ''}`}>
              {!f.completed && isPast(new Date(f.dueDate)) && !isToday(new Date(f.dueDate)) ? (
                <AlertCircle size={16} style={{ color: 'var(--danger)', flexShrink: 0 }} />
              ) : (
                <Clock size={16} style={{ color: due.color, flexShrink: 0 }} />
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '14px', color: f.completed ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: f.completed ? 'line-through' : 'none' }}>
                  {f.title}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {f.customer?.name} {f.customer?.company ? `· ${f.customer.company}` : ''}
                </div>
                {f.description && <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{f.description}</div>}
              </div>

              <span style={{ fontSize: '12px', color: due.color, fontWeight: 600, whiteSpace: 'nowrap' }}>{due.label}</span>
              <span className={`badge badge-${f.priority?.toLowerCase()}`}>{f.priority}</span>

              <div style={{ display: 'flex', gap: '6px' }}>
                {!f.completed && (
                  <button className="btn btn-success btn-icon btn-sm" onClick={() => markComplete(f._id)} title="Mark complete">
                    <Check size={14} />
                  </button>
                )}
                <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteFollowUp(f._id)} title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    )
  );

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {overdue.length > 0 && <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{overdue.length} overdue · </span>}
            {upcoming.length} upcoming
          </span>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <input type="checkbox" checked={showCompleted} onChange={e => setShowCompleted(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
          Show completed
        </label>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Add Follow-up</button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
      ) : followups.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🔔</div>
            <h3>No follow-ups</h3>
            <p>Add reminders to stay on top of your customer relationships</p>
          </div>
        </div>
      ) : (
        <div className="card">
          {renderFollowUps(overdue, '🔴 Overdue')}
          {renderFollowUps(upcoming, '🟡 Upcoming')}
          {renderFollowUps(completed, '✅ Completed')}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Add Follow-up</h3>
              <button className="btn btn-icon btn-secondary btn-sm" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-control" placeholder="e.g. Call back about pricing" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Customer *</label>
                  <select className="form-control" value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} required>
                    <option value="">Select customer...</option>
                    {customers.map(c => <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Due Date *</label>
                    <input type="date" className="form-control" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-control" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                      <option>Low</option><option>Medium</option><option>High</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" placeholder="What do you need to do?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Add Follow-up'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
