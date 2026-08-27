import React, { useEffect, useState } from 'react';
import api from '../../../api';

const EMPTY = { name:'', email:'', password:'', phone:'', role:'staff' };

function StaffModal({ staff, onClose, onSave }) {
  const [form, setForm] = useState(staff || EMPTY);
  const [loading, setLoading] = useState(false);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try {
      if (staff?.id) await api.put(`/admin/staff/${staff.id}`, form);
      else await api.post('/admin/staff', form);
      onSave();
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };
  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{staff?.id ? 'Edit Staff' : 'Add Staff Member'}</h2>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="full"><label>Name</label><input name="name" value={form.name} onChange={handle} required /></div>
            {!staff?.id && <div className="full"><label>Email</label><input name="email" type="email" value={form.email} onChange={handle} required /></div>}
            {!staff?.id && <div className="full"><label>Password</label><input name="password" type="password" value={form.password} onChange={handle} required /></div>}
            <div><label>Phone</label><input name="phone" value={form.phone||''} onChange={handle} /></div>
            <div><label>Role</label>
              <select name="role" value={form.role} onChange={handle}>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {staff?.id && <div><label>Active</label>
              <select name="is_active" value={form.is_active} onChange={handle}>
                <option value={1}>Active</option><option value={0}>Inactive</option>
              </select>
            </div>}
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Staff() {
  const [list, setList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => api.get('/admin/staff').then(r => setList(r.data));
  useEffect(() => { load(); }, []);

  const del = async id => {
    if (!window.confirm('Delete this staff member?')) return;
    await api.delete(`/admin/staff/${id}`); load();
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Staff Management</h1><p>{list.length} staff members</p></div>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>+ Add Staff</button>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map(s => (
              <tr key={s.id}>
                <td style={{ fontWeight:500 }}>{s.name}</td>
                <td style={{ color:'var(--text-muted)' }}>{s.email}</td>
                <td><span className={`badge ${s.role==='admin' ? 'badge-critical' : 'badge-pending'}`}>{s.role}</span></td>
                <td style={{ color:'var(--text-muted)' }}>{s.phone||'—'}</td>
                <td><span className={`badge ${s.is_active ? 'badge-fulfilled' : 'badge-cancelled'}`}>{s.is_active ? 'Active' : 'Inactive'}</span></td>
                <td style={{ color:'var(--text-muted)' }}>{new Date(s.created_at).toLocaleDateString('en-IN')}</td>
                <td>
                  <button className="btn-ghost" onClick={() => { setEditing(s); setShowModal(true); }}>Edit</button>
                  <button className="btn-ghost" onClick={() => del(s.id)} style={{ color:'var(--red-light)' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && <StaffModal staff={editing} onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); load(); }} />}
    </div>
  );
}
