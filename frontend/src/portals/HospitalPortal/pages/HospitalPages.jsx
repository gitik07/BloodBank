import React, { useEffect, useState } from 'react';
import api from '../../../api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

// ── Dashboard ─────────────────────────────────────
export function HospitalDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/hospital/dashboard').then(r => setData(r.data)); }, []);
  if (!data) return <div style={{ color:'var(--text-muted)', padding:40 }}>Loading…</div>;
  return (
    <div>
      <div className="page-header"><div><h1>Hospital Dashboard</h1><p>Your blood request overview</p></div></div>
      {data.unread_notifications.length>0 && (
        <div className="alert alert-info" style={{ marginBottom:20 }}>
          🔔 You have {data.unread_notifications.length} unread notification(s)
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
        {[
          { label:'Total Requests',     value:data.total_requests,     accent:'var(--blue)' },
          { label:'Pending',            value:data.pending_requests,   accent:'var(--amber)' },
          { label:'Fulfilled',          value:data.fulfilled_requests, accent:'var(--green)' },
          { label:'Rejected',           value:data.rejected_requests,  accent:'var(--red)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:s.accent }} />
            <div className="value" style={{ color:s.accent }}>{s.value}</div>
            <div className="label">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border)' }}><h3 style={{ fontSize:14 }}>Recent Requests</h3></div>
        {data.recent_requests.length===0 ? <div className="empty-state"><div className="icon">📋</div><p>No requests yet. Submit your first blood request!</p></div> : (
          <table>
            <thead><tr><th>Patient</th><th>Blood Group</th><th>Units</th><th>Urgency</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {data.recent_requests.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight:500 }}>{r.patient_name}</td>
                  <td><span className="blood-tag">{r.blood_group}</span></td>
                  <td>{r.units_required}</td>
                  <td><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(r.request_date).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── New Request ───────────────────────────────────
export function NewRequest() {
  const [form, setForm] = useState({ patient_name:'', blood_group:'A+', units_required:1, urgency:'normal', request_date: new Date().toISOString().split('T')[0], notes:'' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('');
    try { await api.post('/hospital/requests', form); setSuccess(true); setForm({ patient_name:'', blood_group:'A+', units_required:1, urgency:'normal', request_date: new Date().toISOString().split('T')[0], notes:'' }); }
    catch (err) { setError(err.response?.data?.error || 'Error submitting request'); }
    finally { setLoading(false); }
  };
  return (
    <div>
      <div className="page-header"><div><h1>New Blood Request</h1><p>Submit a new blood request for your patient</p></div></div>
      {success && <div className="alert alert-success" style={{ marginBottom:20 }}>✅ Request submitted successfully! The blood bank team will review and process it.</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card" style={{ maxWidth:560 }}>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="full"><label>Patient Name</label><input name="patient_name" value={form.patient_name} onChange={handle} required /></div>
            <div><label>Blood Group Required</label>
              <select name="blood_group" value={form.blood_group} onChange={handle}>
                {BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}
              </select>
            </div>
            <div><label>Units Required</label><input name="units_required" type="number" value={form.units_required} onChange={handle} min="1" required /></div>
            <div><label>Urgency Level</label>
              <select name="urgency" value={form.urgency} onChange={handle}>
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div><label>Request Date</label><input name="request_date" type="date" value={form.request_date} onChange={handle} required /></div>
            <div className="full"><label>Notes / Additional Info</label><textarea name="notes" value={form.notes} onChange={handle} rows={3} placeholder="Any additional medical information…" /></div>
          </div>
          <div style={{ marginTop:20 }}>
            <button type="submit" className="btn-primary" style={{ padding:'12px 32px' }} disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Blood Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── My Requests ───────────────────────────────────
export function HospitalRequests() {
  const [list, setList] = useState([]);
  const [status, setStatus] = useState('');
  const load = () => api.get('/hospital/requests', { params:{ status } }).then(r => setList(r.data));
  useEffect(() => { load(); }, [status]);
  const cancel = async id => {
    if (!window.confirm('Cancel this request?')) return;
    try { await api.put(`/hospital/requests/${id}/cancel`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Error'); }
  };
  return (
    <div>
      <div className="page-header"><div><h1>My Requests</h1><p>Track all your blood requests</p></div></div>
      <div className="filters">
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending','fulfilled','rejected','cancelled'].map(s=><option key={s} value={s} style={{ textTransform:'capitalize' }}>{s}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">📋</div><p>No requests found</p></div> : (
          <table>
            <thead><tr><th>Patient</th><th>Blood Group</th><th>Units</th><th>Urgency</th><th>Status</th><th>Request Date</th><th>Fulfilled</th><th>Rejection Reason</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight:500 }}>{r.patient_name}</td>
                  <td><span className="blood-tag">{r.blood_group}</span></td>
                  <td>{r.units_required}</td>
                  <td><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(r.request_date).toLocaleDateString('en-IN')}</td>
                  <td style={{ color:'var(--text-muted)' }}>{r.fulfilled_date ? new Date(r.fulfilled_date).toLocaleDateString('en-IN') : '—'}</td>
                  <td style={{ color:'var(--text-muted)', fontSize:12 }}>{r.rejection_reason||'—'}</td>
                  <td>
                    {r.status==='pending' && <button className="btn-ghost" onClick={() => cancel(r.id)} style={{ color:'var(--amber)' }}>Cancel</button>}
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

// ── Notifications ─────────────────────────────────
export function HospitalNotifications() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get('/hospital/notifications').then(r => setList(r.data)); }, []);
  const markRead = async id => {
    await api.put(`/hospital/notifications/${id}/read`);
    setList(l => l.map(n => n.id===id ? { ...n, is_read:1 } : n));
  };
  const markAll = async () => {
    await api.put('/hospital/notifications/read-all');
    setList(l => l.map(n => ({ ...n, is_read:1 })));
  };
  const unread = list.filter(n => !n.is_read).length;
  return (
    <div>
      <div className="page-header">
        <div><h1>Notifications</h1><p>{unread} unread</p></div>
        {unread>0 && <button className="btn-secondary" onClick={markAll}>Mark all as read</button>}
      </div>
      {list.length===0 ? <div className="empty-state"><div className="icon">🔔</div><p>No notifications yet</p></div> : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {list.map(n => (
            <div key={n.id} className="card" style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, opacity: n.is_read ? 0.6 : 1, borderColor: !n.is_read ? 'rgba(41,128,185,0.4)' : 'var(--border)' }}>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, fontSize:14, marginBottom:4, display:'flex', alignItems:'center', gap:8 }}>
                  {!n.is_read && <span style={{ width:7, height:7, borderRadius:'50%', background:'var(--blue)', display:'inline-block' }} />}
                  {n.title}
                </div>
                <div style={{ color:'var(--text-muted)', fontSize:13 }}>{n.message}</div>
                <div style={{ fontSize:11, color:'var(--text-dim)', marginTop:6 }}>{new Date(n.created_at).toLocaleString('en-IN')}</div>
              </div>
              {!n.is_read && <button className="btn-ghost" onClick={() => markRead(n.id)} style={{ fontSize:11, whiteSpace:'nowrap' }}>Mark read</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Profile ───────────────────────────────────────
export function HospitalProfile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  useEffect(() => { api.get('/hospital/profile').then(r => { setProfile(r.data); setForm(r.data); }); }, []);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try { await api.put('/hospital/profile', form); setProfile(form); setEditing(false); }
    catch (err) { alert(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };
  if (!profile) return <div style={{ color:'var(--text-muted)', padding:40 }}>Loading…</div>;
  return (
    <div>
      <div className="page-header">
        <div><h1>Hospital Profile</h1><p>Your account information</p></div>
        {!editing && <button className="btn-secondary" onClick={() => setEditing(true)}>Edit Profile</button>}
      </div>
      <div className="card" style={{ maxWidth:560 }}>
        {!editing ? (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {[
              ['Hospital Name', profile.name],
              ['Email', profile.email],
              ['Phone', profile.phone],
              ['License Number', profile.license_number],
              ['City', profile.city||'—'],
              ['State', profile.state||'—'],
              ['Address', profile.address],
              ['Status', profile.is_approved ? '✅ Approved' : '⏳ Pending Approval'],
              ['Member Since', new Date(profile.created_at).toLocaleDateString('en-IN')],
            ].map(([label, val]) => (
              <div key={label} style={{ display:'flex', gap:20, paddingBottom:12, borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:140, fontSize:12, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', paddingTop:2 }}>{label}</div>
                <div style={{ flex:1, fontWeight:500 }}>{val}</div>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="full"><label>Hospital Name</label><input name="name" value={form.name||''} onChange={handle} required /></div>
              <div><label>Phone</label><input name="phone" value={form.phone||''} onChange={handle} required /></div>
              <div><label>City</label><input name="city" value={form.city||''} onChange={handle} /></div>
              <div><label>State</label><input name="state" value={form.state||''} onChange={handle} /></div>
              <div className="full"><label>Address</label><textarea name="address" value={form.address||''} onChange={handle} rows={2} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={loading}>{loading?'Saving…':'Save Changes'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
