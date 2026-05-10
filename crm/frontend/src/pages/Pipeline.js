import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { DollarSign, Building2 } from 'lucide-react';

const COLUMNS = [
  { key: 'New', color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
  { key: 'Contacted', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  { key: 'Interested', color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)' },
  { key: 'Proposal', color: '#06b6d4', bg: 'rgba(6,182,212,0.08)' },
  { key: 'Closed Won', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
  { key: 'Closed Lost', color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
];

export default function Pipeline() {
  const [board, setBoard] = useState({});
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  useEffect(() => {
    axios.get('/leads/kanban').then(res => {
      setBoard(res.data.data);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load pipeline'); setLoading(false); });
  }, []);

  const handleDragStart = (e, lead, fromStatus) => {
    setDragging({ lead, fromStatus });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(status);
  };

  const handleDrop = async (e, toStatus) => {
    e.preventDefault();
    setDragOver(null);
    if (!dragging || dragging.fromStatus === toStatus) { setDragging(null); return; }

    const { lead, fromStatus } = dragging;
    setDragging(null);

    // Optimistic update
    setBoard(prev => {
      const updated = { ...prev };
      updated[fromStatus] = updated[fromStatus].filter(l => l._id !== lead._id);
      updated[toStatus] = [{ ...lead, status: toStatus }, ...(updated[toStatus] || [])];
      return updated;
    });

    try {
      await axios.put(`/leads/${lead._id}`, { status: toStatus });
      toast.success(`Moved to "${toStatus}"`);
    } catch {
      toast.error('Failed to update status');
      // Revert
      setBoard(prev => {
        const updated = { ...prev };
        updated[toStatus] = updated[toStatus].filter(l => l._id !== lead._id);
        updated[fromStatus] = [lead, ...(updated[fromStatus] || [])];
        return updated;
      });
    }
  };

  const getColValue = (status) =>
    (board[status] || []).reduce((sum, l) => sum + (l.value || 0), 0);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
        Drag and drop cards between columns to update lead status.
      </div>

      <div className="pipeline-board">
        {COLUMNS.map(col => (
          <div
            key={col.key}
            className="pipeline-col"
            style={{ borderTopColor: col.color, borderTopWidth: 2 }}
            onDragOver={e => handleDragOver(e, col.key)}
            onDrop={e => handleDrop(e, col.key)}
          >
            <div className="pipeline-col-header" style={{ background: dragOver === col.key ? col.bg : 'transparent', transition: 'background 0.15s' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="pipeline-col-title" style={{ color: col.color }}>{col.key}</span>
                {getColValue(col.key) > 0 && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    ₹{(getColValue(col.key) / 1000).toFixed(0)}K
                  </span>
                )}
              </div>
              <span className="pipeline-col-count">{(board[col.key] || []).length}</span>
            </div>

            <div
              className="pipeline-cards"
              style={{ background: dragOver === col.key ? col.bg : 'transparent', transition: 'background 0.15s' }}
            >
              {(board[col.key] || []).length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '12px', border: '2px dashed var(--border)', borderRadius: 'var(--radius-sm)' }}>
                  Drop here
                </div>
              )}
              {(board[col.key] || []).map(lead => (
                <div
                  key={lead._id}
                  className="pipeline-card"
                  draggable
                  onDragStart={e => handleDragStart(e, lead, col.key)}
                  style={{ opacity: dragging?.lead._id === lead._id ? 0.5 : 1, cursor: 'grab' }}
                >
                  <div className="pipeline-card-title">{lead.title}</div>
                  {lead.customer && (
                    <div className="pipeline-card-customer" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Building2 size={11} />
                      {lead.customer.name}
                      {lead.customer.company && ` · ${lead.customer.company}`}
                    </div>
                  )}
                  <div className="pipeline-card-footer">
                    {lead.value > 0 ? (
                      <div className="pipeline-card-value" style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '13px' }}>
                        <DollarSign size={12} />₹{lead.value.toLocaleString()}
                      </div>
                    ) : <span />}
                    <span className={`badge badge-${(lead.priority || 'medium').toLowerCase()}`} style={{ fontSize: '10px', padding: '1px 6px' }}>
                      {lead.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
