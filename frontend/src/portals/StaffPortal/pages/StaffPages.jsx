import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../../../api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const BG_COLORS = {'A+':'#C0392B','A-':'#922B21','B+':'#E74C3C','B-':'#7B241C','AB+':'#F39C12','AB-':'#B7770D','O+':'#2980B9','O-':'#1A5276'};

// ── Dashboard ─────────────────────────────────────
export function StaffDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/staff/dashboard').then(r => setData(r.data)); }, []);
  if (!data) return <div style={{ color:'var(--text-muted)', padding:40 }}>Loading…</div>;
  const chartData = data.inventory.map(i => ({ name: i.blood_group, units: i.units_available }));
  return (
    <div>
      <div className="page-header"><div><h1>Staff Dashboard</h1><p>Blood bank operations overview</p></div></div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
        {[
          { label:'Total Donors',     value:data.total_donors,     accent:'var(--red)',   sub:'Registered' },
          { label:'Total Donations',  value:data.total_donations,  accent:'var(--blue)',  sub:'All time' },
          { label:'Pending Requests', value:data.pending_requests, accent:'var(--amber)', sub:`${data.critical_requests} critical` },
          { label:'Units in Stock',   value:data.total_units,      accent:'var(--green)', sub:'All groups' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:s.accent }} />
            <div className="value" style={{ color:s.accent }}>{s.value}</div>
            <div className="label">{s.label}</div>
            <div className="sub">{s.sub}</div>
          </div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18, marginBottom:20 }}>
        <div className="card">
          <h3 style={{ fontSize:14, marginBottom:16 }}>Blood Stock</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ left:-20 }}>
              <XAxis dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:6 }} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="units" radius={[4,4,0,0]}>{chartData.map(e=><Cell key={e.name} fill={BG_COLORS[e.name]||'var(--red)'} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ fontSize:14, marginBottom:14 }}>Pending Requests</h3>
          {data.pending_requests_list.length===0 ? <div style={{ color:'var(--text-muted)', fontSize:13, paddingTop:20, textAlign:'center' }}>No pending requests</div> : (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {data.pending_requests_list.slice(0,5).map(r => (
                <div key={r.id} style={{ background:'var(--surface2)', borderRadius:6, padding:'10px 12px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:13 }}>{r.patient_name}</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)' }}>{r.hospital_name}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <span className="blood-tag">{r.blood_group}</span>
                    <div style={{ marginTop:4 }}><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Donors ────────────────────────────────────────
export function StaffDonors() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [bg, setBg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => api.get('/staff/donors', { params:{ search, blood_group:bg } }).then(r => setList(r.data));
  useEffect(() => { load(); }, [search, bg]);

  const del = async id => { if (!window.confirm('Delete donor?')) return; await api.delete(`/staff/donors/${id}`); load(); };

  const EMPTY = { name:'', blood_group:'A+', age:'', gender:'Male', phone:'', email:'', address:'', weight:'' };

  function DonorModal({ donor, onClose, onSave }) {
    const [form, setForm] = useState(donor || EMPTY);
    const [loading, setLoading] = useState(false);
    const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    const submit = async e => {
      e.preventDefault(); setLoading(true);
      try {
        if (donor?.id) await api.put(`/staff/donors/${donor.id}`, { ...form, is_eligible: form.is_eligible ?? 1 });
        else await api.post('/staff/donors', form);
        onSave();
      } catch (err) { alert(err.response?.data?.error || 'Error'); }
      finally { setLoading(false); }
    };
    return (
      <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
        <div className="modal">
          <h2>{donor?.id ? 'Edit Donor' : 'Add Donor'}</h2>
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="full"><label>Name</label><input name="name" value={form.name} onChange={handle} required /></div>
              <div><label>Blood Group</label><select name="blood_group" value={form.blood_group} onChange={handle}>{BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}</select></div>
              <div><label>Age</label><input name="age" type="number" value={form.age} onChange={handle} min="18" max="65" required /></div>
              <div><label>Gender</label><select name="gender" value={form.gender} onChange={handle}><option>Male</option><option>Female</option><option>Other</option></select></div>
              <div><label>Phone</label><input name="phone" value={form.phone} onChange={handle} required /></div>
              <div><label>Email</label><input name="email" type="email" value={form.email||''} onChange={handle} /></div>
              <div><label>Weight (kg)</label><input name="weight" type="number" value={form.weight||''} onChange={handle} /></div>
              {donor?.id && <div><label>Eligible</label><select name="is_eligible" value={form.is_eligible??1} onChange={handle}><option value={1}>Yes</option><option value={0}>No</option></select></div>}
              <div className="full"><label>Address</label><textarea name="address" value={form.address||''} onChange={handle} rows={2} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={loading}>{loading?'Saving…':'Save Donor'}</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div><h1>Donors</h1><p>{list.length} donors</p></div>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>+ Add Donor</button>
      </div>
      <div className="filters">
        <input placeholder="Search name or phone…" value={search} onChange={e=>setSearch(e.target.value)} />
        <select value={bg} onChange={e=>setBg(e.target.value)}><option value="">All Groups</option>{BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}</select>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">👤</div><p>No donors found</p></div> : (
          <table>
            <thead><tr><th>Name</th><th>Blood Group</th><th>Age</th><th>Phone</th><th>Last Donation</th><th>Eligible</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight:500 }}>{d.name}</td>
                  <td><span className="blood-tag">{d.blood_group}</span></td>
                  <td>{d.age}</td>
                  <td>{d.phone}</td>
                  <td style={{ color:'var(--text-muted)' }}>{d.last_donation_date ? new Date(d.last_donation_date).toLocaleDateString('en-IN') : '—'}</td>
                  <td><span className={`badge ${d.is_eligible?'badge-fulfilled':'badge-cancelled'}`}>{d.is_eligible?'Yes':'No'}</span></td>
                  <td>
                    <button className="btn-ghost" onClick={() => { setEditing(d); setShowModal(true); }}>Edit</button>
                    <button className="btn-ghost" onClick={() => del(d.id)} style={{ color:'var(--red-light)' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && <DonorModal donor={editing} onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); load(); }} />}
    </div>
  );
}

// ── Donations ─────────────────────────────────────
export function StaffDonations() {
  const [list, setList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const load = () => api.get('/staff/donations').then(r => setList(r.data));
  useEffect(() => { load(); }, []);
  const del = async id => { if (!window.confirm('Delete donation? Inventory will be adjusted.')) return; await api.delete(`/staff/donations/${id}`); load(); };

  function DonationModal({ onClose, onSave }) {
    const [donors, setDonors] = useState([]);
    const [form, setForm] = useState({ donor_id:'', blood_group:'A+', units:1, donation_date: new Date().toISOString().split('T')[0], notes:'' });
    const [loading, setLoading] = useState(false);
    useEffect(() => { api.get('/staff/donors').then(r => setDonors(r.data)); }, []);
    const handle = e => {
      const { name, value } = e.target;
      setForm(f => {
        const updated = { ...f, [name]: value };
        if (name==='donor_id' && value) { const d = donors.find(d=>d.id===parseInt(value)); if(d) updated.blood_group = d.blood_group; }
        return updated;
      });
    };
    const submit = async e => {
      e.preventDefault(); setLoading(true);
      try { await api.post('/staff/donations', form); onSave(); }
      catch (err) { alert(err.response?.data?.error || 'Error'); }
      finally { setLoading(false); }
    };
    return (
      <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
        <div className="modal">
          <h2>Record Donation</h2>
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="full"><label>Donor</label>
                <select name="donor_id" value={form.donor_id} onChange={handle} required>
                  <option value="">Select donor…</option>
                  {donors.map(d=><option key={d.id} value={d.id}>{d.name} ({d.blood_group}) — {d.phone}</option>)}
                </select>
              </div>
              <div><label>Blood Group</label><select name="blood_group" value={form.blood_group} onChange={handle}>{BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}</select></div>
              <div><label>Units</label><input name="units" type="number" value={form.units} onChange={handle} min="1" max="5" required /></div>
              <div><label>Donation Date</label><input name="donation_date" type="date" value={form.donation_date} onChange={handle} required /></div>
              <div className="full"><label>Notes</label><textarea name="notes" value={form.notes} onChange={handle} rows={2} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={loading}>{loading?'Saving…':'Record Donation'}</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div><h1>Donations</h1><p>{list.length} records</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Record Donation</button>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">💉</div><p>No donations yet</p></div> : (
          <table>
            <thead><tr><th>Donor</th><th>Phone</th><th>Blood Group</th><th>Units</th><th>Date</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight:500 }}>{d.donor_name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{d.donor_phone}</td>
                  <td><span className="blood-tag">{d.blood_group}</span></td>
                  <td>{d.units}</td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(d.donation_date).toLocaleDateString('en-IN')}</td>
                  <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                  <td><button className="btn-ghost" onClick={() => del(d.id)} style={{ color:'var(--red-light)' }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && <DonationModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); load(); }} />}
    </div>
  );
}

// ── Requests ──────────────────────────────────────
export function StaffRequests() {
  const [list, setList] = useState([]);
  const [status, setStatus] = useState('');
  const [bg, setBg] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const load = () => api.get('/staff/requests', { params:{ status, blood_group:bg } }).then(r => setList(r.data));
  useEffect(() => { load(); }, [status, bg]);

  const fulfill = async id => {
    if (!window.confirm('Fulfill this request? Units will be deducted from inventory.')) return;
    try { await api.put(`/staff/requests/${id}/fulfill`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Error fulfilling'); }
  };
  const reject = async () => {
    await api.put(`/staff/requests/${rejectModal}/reject`, { rejection_reason: rejectReason });
    setRejectModal(null); setRejectReason(''); load();
  };

  return (
    <div>
      <div className="page-header"><div><h1>Blood Requests</h1><p>{list.filter(r=>r.status==='pending').length} pending</p></div></div>
      <div className="filters">
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending','fulfilled','rejected','cancelled'].map(s=><option key={s} value={s} style={{ textTransform:'capitalize' }}>{s}</option>)}
        </select>
        <select value={bg} onChange={e=>setBg(e.target.value)}><option value="">All Groups</option>{BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}</select>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">📋</div><p>No requests</p></div> : (
          <table>
            <thead><tr><th>Patient</th><th>Hospital</th><th>Blood Group</th><th>Units</th><th>Urgency</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight:500 }}>{r.patient_name}</td>
                  <td style={{ color:'var(--text-muted)' }}>{r.hospital_name}</td>
                  <td><span className="blood-tag">{r.blood_group}</span></td>
                  <td>{r.units_required}</td>
                  <td><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(r.request_date).toLocaleDateString('en-IN')}</td>
                  <td style={{ display:'flex', gap:4 }}>
                    {r.status==='pending' && <>
                      <button className="btn-green" onClick={() => fulfill(r.id)} style={{ fontSize:11, padding:'5px 10px' }}>✓ Fulfill</button>
                      <button className="btn-amber" onClick={() => setRejectModal(r.id)} style={{ fontSize:11, padding:'5px 10px' }}>✕ Reject</button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {rejectModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setRejectModal(null)}>
          <div className="modal" style={{ width:380 }}>
            <h2>Reject Request</h2>
            <div className="form-group"><label>Reason for Rejection</label><textarea value={rejectReason} onChange={e=>setRejectReason(e.target.value)} rows={3} placeholder="Enter reason…" /></div>
            <div className="form-actions">
              <button className="btn-secondary" onClick={() => setRejectModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={reject}>Confirm Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Inventory (read-only for staff) ──────────────
export function StaffInventory() {
  const [inventory, setInventory] = useState([]);
  useEffect(() => { api.get('/staff/inventory').then(r => setInventory(r.data)); }, []);
  const total = inventory.reduce((s,i) => s + i.units_available, 0);
  const low = inventory.filter(i => i.units_available < 10);
  return (
    <div>
      <div className="page-header"><div><h1>Blood Inventory</h1><p>{total} total units</p></div></div>
      {low.length>0 && <div className="alert alert-error">⚠️ Low stock: {low.map(i=>`${i.blood_group} (${i.units_available})`).join(', ')}</div>}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {inventory.map(inv => {
          const level = inv.units_available < 10 ? 'low' : inv.units_available < 20 ? 'mid' : 'ok';
          const color = level==='low' ? 'var(--red-light)' : level==='mid' ? 'var(--amber)' : 'var(--green)';
          return (
            <div key={inv.blood_group} className="card" style={{ textAlign:'center', position:'relative', overflow:'hidden', borderColor: level==='low'?'rgba(192,57,43,0.4)':'var(--border)' }}>
              <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:color }} />
              <div style={{ fontSize:22, fontWeight:800, fontFamily:'var(--font-display)' }}>{inv.blood_group}</div>
              <div style={{ fontSize:36, fontWeight:800, fontFamily:'var(--font-display)', color, lineHeight:1.1 }}>{inv.units_available}</div>
              <div style={{ fontSize:10, color:'var(--text-dim)', textTransform:'uppercase' }}>units available</div>
              {level==='low' && <div style={{ fontSize:9, color:'var(--red-light)', fontWeight:700, marginTop:6 }}>⚠ LOW STOCK</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
