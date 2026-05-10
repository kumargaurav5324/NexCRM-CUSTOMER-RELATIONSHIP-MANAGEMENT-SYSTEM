import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, Trash2, Phone, Mail, Building2, Globe, MapPin } from 'lucide-react';
import { format } from 'date-fns';

const NOTE_TYPES = ['note', 'call', 'email', 'meeting', 'task'];
const NOTE_ICONS = { call: '📞', email: '📧', meeting: '🤝', note: '📝', task: '✅' };

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [notes, setNotes] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteForm, setNoteForm] = useState({ text: '', type: 'note' });
  const [addingNote, setAddingNote] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);

  useEffect(() => {
    Promise.all([
      axios.get(`/customers/${id}`),
      axios.get(`/notes/customer/${id}`),
      axios.get('/leads', { params: { customer: id } })
    ]).then(([cRes, nRes, lRes]) => {
      setCustomer(cRes.data.data);
      setNotes(nRes.data.data);
      setLeads(lRes.data.data);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load customer'); setLoading(false); });
  }, [id]);

  const addNote = async (e) => {
    e.preventDefault();
    if (!noteForm.text.trim()) return;
    setAddingNote(true);
    try {
      const res = await axios.post('/notes', { ...noteForm, customer: id });
      setNotes([res.data.data, ...notes]);
      setNoteForm({ text: '', type: 'note' });
      setShowNoteForm(false);
      toast.success('Note added!');
    } catch { toast.error('Failed to add note'); }
    finally { setAddingNote(false); }
  };

  const deleteNote = async (noteId) => {
    try {
      await axios.delete(`/notes/${noteId}`);
      setNotes(notes.filter(n => n._id !== noteId));
      toast.success('Note deleted');
    } catch { toast.error('Failed to delete note'); }
  };

  const getBadgeClass = (status) => `badge badge-${status.toLowerCase().replace(' ', '-')}`;

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>;
  if (!customer) return <div><p>Customer not found.</p><Link to="/customers" className="btn btn-secondary">Back</Link></div>;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button className="btn btn-icon btn-secondary" onClick={() => navigate('/customers')}><ArrowLeft size={18} /></button>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px' }}>{customer.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{customer.company || 'No company'}</p>
        </div>
        <span className={`badge badge-${customer.status}`}>{customer.status}</span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Info + Leads */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Contact Info */}
          <div className="card">
            <div className="card-header"><h3 className="card-title">Contact Info</h3></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { icon: Mail, label: customer.email, href: `mailto:${customer.email}` },
                customer.phone && { icon: Phone, label: customer.phone, href: `tel:${customer.phone}` },
                customer.company && { icon: Building2, label: customer.company },
                customer.website && { icon: Globe, label: customer.website, href: customer.website },
                customer.address && { icon: MapPin, label: customer.address },
              ].filter(Boolean).map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <item.icon size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  {item.href
                    ? <a href={item.href} style={{ color: 'var(--accent)', textDecoration: 'none', fontSize: '14px' }} target="_blank" rel="noreferrer">{item.label}</a>
                    : <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  }
                </div>
              ))}
              {customer.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                  {customer.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
                </div>
              )}
            </div>
          </div>

          {/* Leads */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Leads ({leads.length})</h3>
              <Link to="/leads" className="btn btn-secondary btn-sm"><Plus size={14} /> Add Lead</Link>
            </div>
            {leads.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No leads for this customer yet.</p>
            ) : leads.map(lead => (
              <div key={lead._id} style={{ padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', marginBottom: '8px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{lead.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {lead.value > 0 && `₹${lead.value.toLocaleString()} · `}
                      {lead.source}
                    </div>
                  </div>
                  <span className={getBadgeClass(lead.status)}>{lead.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Notes */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Activity & Notes ({notes.length})</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setShowNoteForm(!showNoteForm)}>
              <Plus size={14} /> Add
            </button>
          </div>

          {showNoteForm && (
            <form onSubmit={addNote} style={{ marginBottom: '20px', padding: '16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-control" value={noteForm.type} onChange={e => setNoteForm({ ...noteForm, type: e.target.value })}>
                  {NOTE_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Note</label>
                <textarea className="form-control" placeholder="What happened? E.g. Called on Monday, discussed pricing..." value={noteForm.text} onChange={e => setNoteForm({ ...noteForm, text: e.target.value })} required />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowNoteForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={addingNote}>{addingNote ? 'Adding...' : 'Add Note'}</button>
              </div>
            </form>
          )}

          {notes.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <div className="empty-state-icon">📝</div>
              <h3>No notes yet</h3>
              <p>Track all your interactions with this customer</p>
            </div>
          ) : notes.map(note => (
            <div key={note._id} className="note-item">
              <div className={`note-type-icon note-type-${note.type}`}>{NOTE_ICONS[note.type]}</div>
              <div style={{ flex: 1 }}>
                <div className="note-text">{note.text}</div>
                <div className="note-meta">
                  {note.createdBy?.name} · {format(new Date(note.createdAt), 'MMM d, yyyy · h:mm a')}
                </div>
              </div>
              <button className="btn btn-icon btn-danger btn-sm" onClick={() => deleteNote(note._id)}><Trash2 size={12} /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
