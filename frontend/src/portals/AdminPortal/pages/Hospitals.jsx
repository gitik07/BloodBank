import React, { useEffect, useState } from 'react';
import api from '../../../api';

export default function Hospitals() {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('all');

  const load = () => api.get('/admin/hospitals').then(r => setList(r.data));
  useEffect(() => { load(); }, []);

  const approve = async id => { await api.put(`/admin/hospitals/${id}/approve`); load(); };
  const reject  = async id => { if (!window.confirm('Reject this hospital?')) return; await api.put(`/admin/hospitals/${id}/reject`); load(); };
  const del     = async id => { if (!window.confirm('Delete hospital?')) return; await api.delete(`/admin/hospitals/${id}`); load(); };

  const filtered = filter === 'all' ? list : filter === 'pending' ? list.filter(h => !h.is_approved && h.is_active) : list.filter(h => h.is_approved);

  const pending = list.filter(h => !h.is_approved && h.is_active).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hospital Management</h1>
          <p>{list.length} hospitals registered{pending > 0 ? ` — ${pending} pending approval` : ''}</p>
        </div>
      </div>

      {pending > 0 && <div className="alert alert-warning">⚠️ {pending} hospital(s) awaiting approval</div>}

      <div className="filters">
        {['all','pending','approved'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={filter===f ? 'btn-primary' : 'btn-secondary'}
            style={{ padding:'8px 16px', fontSize:12, textTransform:'capitalize' }}>{f}</button>
        ))}
      </div>

      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="icon">🏥</div><p>No hospitals found</p></div>
        ) : (
          <table>
            <thead><tr><th>Hospital Name</th><th>Email</th><th>License</th><th>City</th><th>Phone</th><th>Status</th><th>Registered</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(h => (
                <tr key={h.id}>
                  <td style={{ fontWeight:500 }}>{h.name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{h.email}</td>
                  <td style={{ color:'var(--text-muted)', fontSize:12 }}>{h.license_number}</td>
                  <td style={{ color:'var(--text-muted)' }}>{h.city||'—'}</td>
                  <td>{h.phone}</td>
                  <td>
                    {h.is_approved
                      ? <span className="badge badge-approved">Approved</span>
                      : h.is_active
                        ? <span className="badge badge-pending">Pending</span>
                        : <span className="badge badge-cancelled">Rejected</span>}
                  </td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(h.created_at).toLocaleDateString('en-IN')}</td>
                  <td style={{ display:'flex', gap:4 }}>
                    {!h.is_approved && h.is_active && <>
                      <button className="btn-green" onClick={() => approve(h.id)} style={{ fontSize:11, padding:'5px 10px' }}>✓ Approve</button>
                      <button className="btn-amber" onClick={() => reject(h.id)}  style={{ fontSize:11, padding:'5px 10px' }}>✕ Reject</button>
                    </>}
                    <button className="btn-ghost" onClick={() => del(h.id)} style={{ color:'var(--text-dim)' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
