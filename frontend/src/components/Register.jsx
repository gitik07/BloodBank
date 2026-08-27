import React, { useState } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import api from '../api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

function HospitalRegister({ navigate }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', address:'', license_number:'', city:'', state:'' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      await api.post('/auth/hospital/register', form);
      setSuccess(true);
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };
  if (success) return (
    <div style={{ textAlign: 'center', padding: 40 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
      <h2 style={{ marginBottom: 10 }}>Registration Submitted</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Your hospital account is pending admin approval. You'll be able to login once approved.</p>
      <Link to="/login" style={{ color: 'var(--red-light)', fontWeight: 600 }}>← Back to Login</Link>
    </div>
  );
  return (
    <form onSubmit={submit}>
      <h2 style={{ fontSize: 18, marginBottom: 20 }}>Hospital Registration</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="form-grid">
        <div className="full"><label>Hospital Name</label><input name="name" value={form.name} onChange={handle} required /></div>
        <div><label>Email</label><input name="email" type="email" value={form.email} onChange={handle} required /></div>
        <div><label>Password</label><input name="password" type="password" value={form.password} onChange={handle} required /></div>
        <div><label>Phone</label><input name="phone" value={form.phone} onChange={handle} required /></div>
        <div><label>License Number</label><input name="license_number" value={form.license_number} onChange={handle} required /></div>
        <div><label>City</label><input name="city" value={form.city} onChange={handle} /></div>
        <div><label>State</label><input name="state" value={form.state} onChange={handle} /></div>
        <div className="full"><label>Address</label><textarea name="address" value={form.address} onChange={handle} rows={2} required /></div>
      </div>
      <button type="submit" className="btn-primary" style={{ width:'100%', padding:12, marginTop:16 }} disabled={loading}>
        {loading ? 'Submitting…' : 'Submit Registration'}
      </button>
    </form>
  );
}

function DonorRegister({ navigate }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', blood_group:'A+', age:'', gender:'Male', address:'', weight:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      await api.post('/auth/donor/register', form);
      navigate('/login');
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };
  return (
    <form onSubmit={submit}>
      <h2 style={{ fontSize: 18, marginBottom: 20 }}>Donor Registration</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="form-grid">
        <div className="full"><label>Full Name</label><input name="name" value={form.name} onChange={handle} required /></div>
        <div><label>Email</label><input name="email" type="email" value={form.email} onChange={handle} required /></div>
        <div><label>Password</label><input name="password" type="password" value={form.password} onChange={handle} required /></div>
        <div><label>Phone</label><input name="phone" value={form.phone} onChange={handle} required /></div>
        <div><label>Blood Group</label>
          <select name="blood_group" value={form.blood_group} onChange={handle}>
            {BLOOD_GROUPS.map(g => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div><label>Age</label><input name="age" type="number" value={form.age} onChange={handle} min="18" max="65" required /></div>
        <div><label>Gender</label>
          <select name="gender" value={form.gender} onChange={handle}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div><label>Weight (kg)</label><input name="weight" type="number" value={form.weight} onChange={handle} min="50" /></div>
        <div className="full"><label>Address</label><textarea name="address" value={form.address} onChange={handle} rows={2} /></div>
      </div>
      <button type="submit" className="btn-primary" style={{ width:'100%', padding:12, marginTop:16 }} disabled={loading}>
        {loading ? 'Registering…' : 'Register as Donor'}
      </button>
    </form>
  );
}

export default function Register() {
  const { type } = useParams();
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ width: 540 }}>
        <div className="card" style={{ padding: 32 }}>
          {type === 'hospital' ? <HospitalRegister navigate={navigate} /> : <DonorRegister navigate={navigate} />}
          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--red-light)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
