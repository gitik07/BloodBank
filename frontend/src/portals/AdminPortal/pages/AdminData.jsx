import React, { useEffect, useState } from 'react';
import api from '../../../api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

// ── Donors ────────────────────────────────────────
export function AdminDonors() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [bg, setBg] = useState('');
  const load = () => api.get('/admin/donors').then(r => setList(r.data));
  useEffect(() => { load(); }, []);
  const filtered = list.filter(d =>
    (!bg || d.blood_group === bg) &&
    (!search || d.name.toLowerCase().includes(search.toLowerCase()) || d.phone.includes(search))
  );
  return (
    <div>
      <div className="page-header"><div><h1>All Donors</h1><p>{list.length} registered donors</p></div></div>
      <div className="filters">
        <input placeholder="Search name or phone…" value={search} onChange={e=>setSearch(e.target.value)} />
        <select value={bg} onChange={e=>setBg(e.target.value)}>
          <option value="">All Groups</option>
          {BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {filtered.length===0 ? <div className="empty-state"><div className="icon">👤</div><p>No donors found</p></div> : (
          <table>
            <thead><tr><th>Name</th><th>Blood Group</th><th>Age</th><th>Gender</th><th>Phone</th><th>Last Donation</th><th>Eligible</th><th>Registered</th></tr></thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight:500 }}>{d.name}</td>
                  <td><span className="blood-tag">{d.blood_group}</span></td>
                  <td>{d.age}</td>
                  <td style={{ color:'var(--text-muted)' }}>{d.gender}</td>
                  <td>{d.phone}</td>
                  <td style={{ color:'var(--text-muted)' }}>{d.last_donation_date ? new Date(d.last_donation_date).toLocaleDateString('en-IN') : '—'}</td>
                  <td><span className={`badge ${d.is_eligible?'badge-fulfilled':'badge-cancelled'}`}>{d.is_eligible?'Yes':'No'}</span></td>
                  <td><span className={`badge ${d.is_registered?'badge-pending':'badge-cancelled'}`}>{d.is_registered?'Portal':'Walk-in'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Donations ────────────────────────────────────
export function AdminDonations() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get('/admin/donations').then(r => setList(r.data)); }, []);
  return (
    <div>
      <div className="page-header"><div><h1>All Donations</h1><p>{list.length} total records</p></div></div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">💉</div><p>No donations yet</p></div> : (
          <table>
            <thead><tr><th>Donor</th><th>Phone</th><th>Blood Group</th><th>Units</th><th>Date</th><th>Recorded By</th><th>Status</th></tr></thead>
            <tbody>
              {list.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight:500 }}>{d.donor_name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{d.donor_phone}</td>
                  <td><span className="blood-tag">{d.blood_group}</span></td>
                  <td>{d.units}</td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(d.donation_date).toLocaleDateString('en-IN')}</td>
                  <td style={{ color:'var(--text-muted)' }}>{d.recorded_by_name||'—'}</td>
                  <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Requests ─────────────────────────────────────
export function AdminRequests() {
  const [list, setList] = useState([]);
  const [status, setStatus] = useState('');
  const [bg, setBg] = useState('');
  const load = () => api.get('/admin/requests', { params:{ status, blood_group:bg } }).then(r => setList(r.data));
  useEffect(() => { load(); }, [status, bg]);
  return (
    <div>
      <div className="page-header"><div><h1>All Blood Requests</h1><p>{list.filter(r=>r.status==='pending').length} pending</p></div></div>
      <div className="filters">
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending','fulfilled','cancelled','rejected'].map(s=><option key={s} value={s} style={{ textTransform:'capitalize' }}>{s}</option>)}
        </select>
        <select value={bg} onChange={e=>setBg(e.target.value)}>
          <option value="">All Groups</option>
          {BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">📋</div><p>No requests</p></div> : (
          <table>
            <thead><tr><th>Patient</th><th>Hospital</th><th>City</th><th>Blood Group</th><th>Units</th><th>Urgency</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {list.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight:500 }}>{r.patient_name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{r.hospital_name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{r.hospital_city||'—'}</td>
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
