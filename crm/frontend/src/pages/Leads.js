import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

const STATUSES = ['New', 'Contacted', 'Interested', 'Proposal', 'Closed Won', 'Closed Lost'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const SOURCES = ['Website', 'Referral', 'Social Media', 'Email', 'Cold Call', 'Other'];
const EMPTY_FORM = { title: '', customer: '', status: 'New', value: '', priority: 'Medium', source: 'Other', description: '', followUpDate: '' };

const getBadge = (status) => `badge badge-${status.toLowerCase().replace(' ', '-')}`;

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await axios.get('/leads', { params });
      setLeads(res.data.data);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load leads'); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => {
    axios.get('/customers', { params: { limit: 200 } }).then(res => setCustomers(res.data.data));
  }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setModal('add'); };
  const openEdit = (l) => {
    setForm({
      title: l.title, customer: l.customer?._id || '', status: l.status,
      value: l.value || '', priority: l.priority, source: l.source,
      description: l.description || '',
      followUpDate: l.followUpDate ? format(new Date(l.followUpDate), 'yyyy-MM-dd') : ''
    });
    setEditId(l._id); setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.customer) return toast.error('Please select a customer');
    setSaving(true);
    try {
      const payload = { ...form, value: Number(form.value) || 0 };
      if (editId) {
        await axios.put(`/leads/${editId}`, payload);
        toast.success('Lead updated!');
      } else {
        await axios.post('/leads', payload);
        toast.success('Lead created!');
      }
      setModal(null);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    try { await axios.delete(`/leads/${id}`); toast.success('Lead deleted'); fetchLeads(); }
    catch { toast.error('Delete failed'); }
  };

  const totalValue = leads.reduce((sum, l) => sum + (l.value || 0), 0);
  const wonValue = leads.filter(l => l.status === 'Closed Won').reduce((sum, l) => sum + (l.value || 0), 0);

  return (
    <div>
      {/* Quick stats */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total Leads', value: total, color: 'var(--accent)' },
          { label: 'Pipeline Value', value: `₹${(totalValue / 1000).toFixed(0)}K`, color: 'var(--purple)' },
          { label: 'Won Value', value: `₹${(wonValue / 1000).toFixed(0)}K`, color: 'var(--success)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px 20px', flex: 1, minWidth: '140px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: s.color, marginTop: '2px' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: '200px' }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input placeholder="Search leads..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-control" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Lead</button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Lead</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Value</th>
                <th>Priority</th>
                <th>Follow-up</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan="7">
                  <div className="empty-state">
                    <div className="empty-state-icon">🎯</div>
                    <h3>No leads yet</h3>
                    <p>Create your first lead to start tracking your sales pipeline</p>
                  </div>
                </td></tr>
              ) : leads.map(lead => (
                <tr key={lead._id}>
                  <td>
                    <div className="td-main">{lead.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{lead.source}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{lead.customer?.name || '—'}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{lead.customer?.company}</div>
                  </td>
                  <td><span className={getBadge(lead.status)}>{lead.status}</span></td>
                  <td>
                    {lead.value > 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                        <DollarSign size={13} /> ₹{lead.value.toLocaleString()}
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td><span className={`badge badge-${lead.priority?.toLowerCase()}`}>{lead.priority}</span></td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {lead.followUpDate ? format(new Date(lead.followUpDate), 'MMM d, yyyy') : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-icon btn-secondary btn-sm" onClick={() => openEdit(lead)}><Edit2 size={14} /></button>
                      <button className="btn btn-icon btn-danger btn-sm" onClick={() => handleDelete(lead._id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">{modal === 'add' ? 'New Lead' : 'Edit Lead'}</h3>
              <button className="btn btn-icon btn-secondary btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Lead Title *</label>
                  <input className="form-control" placeholder="e.g. Enterprise Software License" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Customer *</label>
                    <select className="form-control" value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} required>
                      <option value="">Select customer...</option>
                      {customers.map(c => <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Deal Value (₹)</label>
                    <input type="number" className="form-control" placeholder="50000" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-control" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                      {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Source</label>
                    <select className="form-control" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                      {SOURCES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Follow-up Date</label>
                    <input type="date" className="form-control" value={form.followUpDate} onChange={e => setForm({ ...form, followUpDate: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" placeholder="Additional notes about this lead..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : modal === 'add' ? 'Create Lead' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
