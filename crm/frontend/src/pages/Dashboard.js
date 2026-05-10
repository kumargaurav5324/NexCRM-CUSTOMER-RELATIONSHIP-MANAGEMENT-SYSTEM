import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Users, Target, TrendingUp, DollarSign, Bell, FileText, Clock } from 'lucide-react';
import { format, isPast } from 'date-fns';

const STATUS_COLORS = {
  'New': '#3b82f6',
  'Contacted': '#f59e0b',
  'Interested': '#8b5cf6',
  'Proposal': '#06b6d4',
  'Closed Won': '#10b981',
  'Closed Lost': '#ef4444'
};

const NOTE_ICONS = { call: '📞', email: '📧', meeting: '🤝', note: '📝', task: '✅' };

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/dashboard').then(res => {
      setData(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader-fullscreen" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  if (!data) return <p>Could not load dashboard.</p>;

  const pieData = data.leadsByStatus.map(s => ({ name: s._id, value: s.count, color: STATUS_COLORS[s._id] || '#64748b' }));
  const winRate = data.totalLeads > 0 ? ((data.leadsByStatus.find(s => s._id === 'Closed Won')?.count || 0) / data.totalLeads * 100).toFixed(0) : 0;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '4px' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Here's what's happening with your business today.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue"><Users size={20} /></div>
          <div className="stat-value">{data.totalCustomers}</div>
          <div className="stat-label">Total Customers</div>
          <div className="stat-change">+{data.newCustomersThisMonth} this month</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple"><Target size={20} /></div>
          <div className="stat-value">{data.totalLeads}</div>
          <div className="stat-label">Active Leads</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><DollarSign size={20} /></div>
          <div className="stat-value">₹{(data.wonLeadValue / 1000).toFixed(0)}K</div>
          <div className="stat-label">Revenue Won</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon orange"><TrendingUp size={20} /></div>
          <div className="stat-value">{winRate}%</div>
          <div className="stat-label">Win Rate</div>
        </div>
      </div>

      {/* Charts + Activity */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Leads by Status Pie */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Leads by Status</h3>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '12px', color: 'var(--text-secondary)' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-state-icon">📊</div>
              <p>No leads yet. Add your first lead!</p>
            </div>
          )}
        </div>

        {/* Recent Notes */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Activity</h3>
            <FileText size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
          {data.recentNotes.length > 0 ? data.recentNotes.map(note => (
            <div key={note._id} className="note-item">
              <div className={`note-type-icon note-type-${note.type}`}>{NOTE_ICONS[note.type]}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="note-text" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{note.text}</div>
                <div className="note-meta">
                  {note.customer?.name} · {note.createdBy?.name} · {format(new Date(note.createdAt), 'MMM d')}
                </div>
              </div>
            </div>
          )) : (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <p style={{ color: 'var(--text-muted)' }}>No activity yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Follow-ups */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Upcoming Follow-ups</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {data.overdueFollowUps > 0 && (
              <span style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', fontSize: '12px', padding: '2px 8px', borderRadius: '20px', border: '1px solid rgba(239,68,68,0.2)' }}>
                {data.overdueFollowUps} overdue
              </span>
            )}
            <Bell size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>
        {data.upcomingFollowUps.length > 0 ? data.upcomingFollowUps.map(f => (
          <div key={f._id} className={`followup-item ${isPast(new Date(f.dueDate)) ? 'overdue' : ''}`}>
            <Clock size={16} style={{ color: isPast(new Date(f.dueDate)) ? 'var(--danger)' : 'var(--warning)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{f.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{f.customer?.name}</div>
            </div>
            <div style={{ fontSize: '12px', color: isPast(new Date(f.dueDate)) ? 'var(--danger)' : 'var(--text-muted)', fontWeight: 500 }}>
              {format(new Date(f.dueDate), 'MMM d, yyyy')}
            </div>
            <span className={`badge badge-${f.priority?.toLowerCase()}`}>{f.priority}</span>
          </div>
        )) : (
          <div className="empty-state" style={{ padding: '30px 20px' }}>
            <p style={{ color: 'var(--text-muted)' }}>No upcoming follow-ups in the next 7 days 🎉</p>
          </div>
        )}
      </div>
    </div>
  );
}
