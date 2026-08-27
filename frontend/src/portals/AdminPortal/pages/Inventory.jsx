import React, { useEffect, useState } from 'react';
import api from '../../../api';

function EditModal({ inv, onClose, onSave }) {
  const [units, setUnits] = useState(inv.units_available);
  const [reserved, setReserved] = useState(inv.units_reserved);
  const [loading, setLoading] = useState(false);
  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try { await api.put(`/admin/inventory/${encodeURIComponent(inv.blood_group)}`, { units_available: units, units_reserved: reserved }); onSave(); }
    catch (err) { alert(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };
  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{ width:340 }}>
        <h2>Edit — <span style={{ color:'var(--red-light)' }}>{inv.blood_group}</span></h2>
        <form onSubmit={submit}>
          <div className="form-group"><label>Units Available</label><input type="number" value={units} onChange={e=>setUnits(e.target.value)} min="0" required /></div>
          <div className="form-group"><label>Units Reserved</label><input type="number" value={reserved} onChange={e=>setReserved(e.target.value)} min="0" /></div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Update'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [editing, setEditing] = useState(null);
  const load = () => api.get('/admin/inventory').then(r => setInventory(r.data));
  useEffect(() => { load(); }, []);
  const total = inventory.reduce((s,i) => s + i.units_available, 0);
  const low   = inventory.filter(i => i.units_available < 10);

  return (
    <div>
      <div className="page-header">
        <div><h1>Blood Inventory</h1><p>{total} total units across all groups</p></div>
      </div>
      {low.length > 0 && (
        <div className="alert alert-error" style={{ marginBottom:20 }}>
          ⚠️ Low stock: {low.map(i => `${i.blood_group} (${i.units_available})`).join(', ')}
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
        {inventory.map(inv => {
          const level = inv.units_available < 10 ? 'low' : inv.units_available < 20 ? 'mid' : 'ok';
          const color = level==='low' ? 'var(--red-light)' : level==='mid' ? 'var(--amber)' : 'var(--green)';
          return (
            <div key={inv.blood_group} className="card" style={{ textAlign:'center', cursor:'pointer', borderColor: level==='low' ? 'rgba(192,57,43,0.4)':'var(--border)', position:'relative', overflow:'hidden' }} onClick={() => setEditing(inv)}>
              <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:color }} />
              <div style={{ fontSize:24, fontWeight:800, fontFamily:'var(--font-display)' }}>{inv.blood_group}</div>
              <div style={{ fontSize:38, fontWeight:800, fontFamily:'var(--font-display)', color, lineHeight:1.1 }}>{inv.units_available}</div>
              <div style={{ fontSize:10, color:'var(--text-dim)', textTransform:'uppercase' }}>units</div>
              {inv.units_reserved > 0 && <div style={{ fontSize:11, color:'var(--amber)', marginTop:4 }}>{inv.units_reserved} reserved</div>}
              {level==='low' && <div style={{ fontSize:9, color:'var(--red-light)', fontWeight:700, marginTop:6 }}>⚠ LOW STOCK</div>}
            </div>
          );
        })}
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border)' }}><h3 style={{ fontSize:14 }}>Detailed Stock</h3></div>
        <table>
          <thead><tr><th>Blood Group</th><th>Available</th><th>Reserved</th><th>Net</th><th>Status</th><th>Last Updated</th><th></th></tr></thead>
          <tbody>
            {inventory.map(inv => {
              const net = inv.units_available - inv.units_reserved;
              const level = inv.units_available < 10 ? 'low' : inv.units_available < 20 ? 'mid' : 'ok';
              return (
                <tr key={inv.blood_group}>
                  <td><span className="blood-tag">{inv.blood_group}</span></td>
                  <td style={{ fontWeight:600 }}>{inv.units_available}</td>
                  <td style={{ color:'var(--amber)' }}>{inv.units_reserved}</td>
                  <td style={{ fontWeight:600, color: net<5 ? 'var(--red-light)' : 'var(--green)' }}>{net}</td>
                  <td><span className={`badge ${level==='low'?'badge-critical':level==='mid'?'badge-urgent':'badge-fulfilled'}`}>{level==='low'?'Low':level==='mid'?'Medium':'Good'}</span></td>
                  <td style={{ color:'var(--text-muted)' }}>{new Date(inv.last_updated).toLocaleString('en-IN')}</td>
                  <td><button className="btn-ghost" onClick={() => setEditing(inv)}>Edit</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {editing && <EditModal inv={editing} onClose={() => setEditing(null)} onSave={() => { setEditing(null); load(); }} />}
    </div>
  );
}
