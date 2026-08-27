import React, { useEffect, useState } from 'react';
import api from '../../../api';

// ── Dashboard ─────────────────────────────────────
export function DonorDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/donor/dashboard').then(r => setData(r.data)); }, []);
  if (!data) return <div style={{ color:'var(--text-muted)', padding:40 }}>Loading…</div>;
  const { donor, eligible, days_until_eligible } = data;
  return (
    <div>
      <div className="page-header"><div><h1>Welcome, {donor.name}</h1><p>Your donation overview</p></div></div>
      {/* Eligibility banner */}
      <div className={`alert ${eligible ? 'alert-success' : 'alert-warning'}`} style={{ marginBottom:24, display:'flex', alignItems:'center', gap:12 }}>
        <span style={{ fontSize:24 }}>{eligible ? '✅' : '⏳'}</span>
        <div>
          <strong>{eligible ? 'You are eligible to donate!' : 'Not eligible to donate yet'}</strong>
          {!eligible && <div style={{ fontSize:13, marginTop:2 }}>You need to wait {days_until_eligible} more days (90-day rule between donations)</div>}
        </div>
      </div>
      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:24 }}>
        {[
          { label:'Total Donations',  value:data.total_donations, accent:'var(--green)',  sub:'All time' },
          { label:'Units Donated',    value:data.total_units,     accent:'var(--red)',    sub:'Total contribution' },
          { label:'Blood Group',      value:donor.blood_group,    accent:'var(--blue)',   sub:'Your type' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:s.accent }} />
            <div className="value" style={{ color:s.accent }}>{s.value}</div>
            <div className="label">{s.label}</div>
            <div className="sub">{s.sub}</div>
          </div>
        ))}
      </div>
      {/* Profile summary */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        <div className="card">
          <h3 style={{ fontSize:14, marginBottom:16 }}>Your Profile</h3>
          {[['Blood Group', donor.blood_group], ['Age', donor.age], ['Gender', donor.gender], ['Phone', donor.phone], ['Last Donation', donor.last_donation_date ? new Date(donor.last_donation_date).toLocaleDateString('en-IN') : 'Never']].map(([label, val]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border)', fontSize:13 }}>
              <span style={{ color:'var(--text-muted)' }}>{label}</span>
              <span style={{ fontWeight:500 }}>{val}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ fontSize:14, marginBottom:16 }}>Recent Donations</h3>
          {data.recent_donations.length===0 ? <div style={{ color:'var(--text-muted)', fontSize:13, paddingTop:20, textAlign:'center' }}>No donations yet</div> : (
            data.recent_donations.map(d => (
              <div key={d.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500 }}>{new Date(d.donation_date).toLocaleDateString('en-IN')}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>{d.units} unit(s)</div>
                </div>
                <span className="blood-tag">{d.blood_group}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── My Donations ──────────────────────────────────
export function DonorDonations() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get('/donor/donations').then(r => setList(r.data)); }, []);
  return (
    <div>
      <div className="page-header"><div><h1>My Donations</h1><p>{list.length} total donations</p></div></div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {list.length===0 ? <div className="empty-state"><div className="icon">💉</div><p>No donations recorded yet</p></div> : (
          <table>
            <thead><tr><th>Date</th><th>Blood Group</th><th>Units</th><th>Status</th><th>Notes</th></tr></thead>
            <tbody>
              {list.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight:500 }}>{new Date(d.donation_date).toLocaleDateString('en-IN')}</td>
                  <td><span className="blood-tag">{d.blood_group}</span></td>
                  <td>{d.units}</td>
                  <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                  <td style={{ color:'var(--text-muted)', fontSize:12 }}>{d.notes||'—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Profile ───────────────────────────────────────
export function DonorProfile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  useEffect(() => { api.get('/donor/profile').then(r => { setProfile(r.data); setForm(r.data); }); }, []);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try { await api.put('/donor/profile', form); setProfile(f => ({ ...f, ...form })); setEditing(false); setSuccess(true); setTimeout(() => setSuccess(false), 3000); }
    catch (err) { alert(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };
  if (!profile) return <div style={{ color:'var(--text-muted)', padding:40 }}>Loading…</div>;
  return (
    <div>
      <div className="page-header">
        <div><h1>My Profile</h1><p>Your donor information</p></div>
        {!editing && <button className="btn-secondary" onClick={() => setEditing(true)}>Edit Profile</button>}
      </div>
      {success && <div className="alert alert-success" style={{ marginBottom:16 }}>✅ Profile updated successfully</div>}
      <div className="card" style={{ maxWidth:520 }}>
        {!editing ? (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[
              ['Name', profile.name], ['Email', profile.email], ['Phone', profile.phone],
              ['Blood Group', profile.blood_group], ['Age', profile.age], ['Gender', profile.gender],
              ['Weight', profile.weight ? `${profile.weight} kg` : '—'], ['Address', profile.address||'—'],
              ['Member Since', new Date(profile.created_at).toLocaleDateString('en-IN')],
            ].map(([label, val]) => (
              <div key={label} style={{ display:'flex', gap:20, paddingBottom:12, borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:120, fontSize:12, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', paddingTop:2 }}>{label}</div>
                <div style={{ flex:1, fontWeight:500 }}>{val}</div>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="full"><label>Name</label><input name="name" value={form.name||''} onChange={handle} required /></div>
              <div><label>Phone</label><input name="phone" value={form.phone||''} onChange={handle} required /></div>
              <div><label>Weight (kg)</label><input name="weight" type="number" value={form.weight||''} onChange={handle} /></div>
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
