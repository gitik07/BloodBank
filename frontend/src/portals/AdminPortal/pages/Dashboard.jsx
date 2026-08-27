import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../../../api';

const BG_COLORS = {'A+':'#C0392B','A-':'#922B21','B+':'#E74C3C','B-':'#7B241C','AB+':'#F39C12','AB-':'#B7770D','O+':'#2980B9','O-':'#1A5276'};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then(r => setData(r.data)); }, []);
  if (!data) return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Loading…</div>;

  const chartData = data.inventory.map(i => ({ name: i.blood_group, units: i.units_available }));

  return (
    <div>
      <div className="page-header">
        <div><h1>Admin Dashboard</h1><p>{new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p></div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Donors',       value: data.total_donors,       accent: 'var(--red)',    sub: 'Registered' },
          { label: 'Hospitals',          value: data.total_hospitals,    accent: 'var(--purple)', sub: `${data.pending_hospitals} pending approval` },
          { label: 'Total Donations',    value: data.total_donations,    accent: 'var(--blue)',   sub: 'All time' },
          { label: 'Pending Requests',   value: data.pending_requests,   accent: 'var(--amber)',  sub: `${data.critical_requests} critical` },
          { label: 'Units in Stock',     value: data.total_units,        accent: 'var(--green)',  sub: 'All blood groups' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="accent-bar" style={{ position:'absolute', top:0, left:0, right:0, height:3, background: s.accent }} />
            <div className="value" style={{ color: s.accent }}>{s.value}</div>
            <div className="label">{s.label}</div>
            <div className="sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {data.pending_hospitals > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          ⚠️ <strong>{data.pending_hospitals} hospital(s)</strong> are waiting for approval. Go to <strong>Hospitals</strong> to review.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 20 }}>
        {/* Chart */}
        <div className="card">
          <h3 style={{ fontSize: 14, marginBottom: 18 }}>Blood Stock by Group</h3>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={chartData} margin={{ left: -20 }}>
              <XAxis dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:6, color:'var(--text)' }} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="units" radius={[4,4,0,0]}>{chartData.map(e => <Cell key={e.name} fill={BG_COLORS[e.name]||'var(--red)'} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Inventory grid */}
        <div className="card">
          <h3 style={{ fontSize: 14, marginBottom: 14 }}>Quick Inventory</h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
            {data.inventory.map(inv => {
              const level = inv.units_available < 10 ? 'low' : inv.units_available < 20 ? 'mid' : 'ok';
              const color = level==='low' ? 'var(--red-light)' : level==='mid' ? 'var(--amber)' : 'var(--green)';
              return (
                <div key={inv.blood_group} style={{ background:'var(--surface2)', borderRadius:6, padding:'10px 6px', textAlign:'center', border: level==='low' ? '1px solid rgba(192,57,43,0.35)' : '1px solid var(--border)' }}>
                  <div style={{ fontWeight:800, fontFamily:'var(--font-display)', fontSize:14 }}>{inv.blood_group}</div>
                  <div style={{ fontSize:24, fontWeight:800, fontFamily:'var(--font-display)', color, lineHeight:1.1 }}>{inv.units_available}</div>
                  <div style={{ fontSize:9, color:'var(--text-dim)', textTransform:'uppercase' }}>units</div>
                  {level==='low' && <div style={{ fontSize:8, color:'var(--red-light)', fontWeight:700, marginTop:2 }}>LOW</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent requests */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border)' }}><h3 style={{ fontSize:14 }}>Recent Blood Requests</h3></div>
        <table>
          <thead><tr><th>Patient</th><th>Hospital</th><th>Blood Group</th><th>Units</th><th>Urgency</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {data.recent_requests.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight:500 }}>{r.patient_name}</td>
                <td style={{ color:'var(--text-muted)' }}>{r.hospital_name}</td>
                <td><span className="blood-tag">{r.blood_group}</span></td>
                <td>{r.units_required}</td>
                <td><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></td>
                <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                <td style={{ color:'var(--text-muted)' }}>{new Date(r.request_date).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
