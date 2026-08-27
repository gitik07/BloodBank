import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const ROLES = [
  { id: 'admin',    label: 'Admin',    icon: '👨‍💼', endpoint: '/auth/login',          redirect: '/admin' },
  { id: 'staff',    label: 'Staff',    icon: '👨‍⚕️', endpoint: '/auth/login',          redirect: '/staff' },
  { id: 'hospital', label: 'Hospital', icon: '🏥', endpoint: '/auth/hospital/login', redirect: '/hospital' },
  { id: 'donor',    label: 'Donor',    icon: '♥',  endpoint: '/auth/donor/login',    redirect: '/donor' },
];

export default function Login() {
  const [role, setRole]   = useState('admin');
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const selected = ROLES.find(r => r.id === role);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const { data } = await api.post(selected.endpoint, form);
      login(data.token, data.user);
      navigate(selected.redirect);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg,#8B0000,#C0392B,#E74C3C)' }} />

      <div style={{ width: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, background: 'var(--red)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 14px' }}>🩸</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800 }}>BloodBank</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>Management System v2</p>
        </div>

        {/* Role selector */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 20 }}>
          {ROLES.map(r => (
            <button key={r.id} onClick={() => setRole(r.id)} style={{
              padding: '10px 4px', borderRadius: 8, border: `1px solid ${role === r.id ? 'var(--red)' : 'var(--border2)'}`,
              background: role === r.id ? 'rgba(192,57,43,0.15)' : 'var(--surface2)',
              color: role === r.id ? 'var(--red-light)' : 'var(--text-muted)',
              fontSize: 11, fontFamily: 'var(--font-display)', fontWeight: 700,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            }}>
              <span style={{ fontSize: 18 }}>{r.icon}</span>
              {r.label}
            </button>
          ))}
        </div>

        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 17, marginBottom: 20 }}>Sign in as {selected.label}</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder={`${role}@example.com`} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', padding: 12, marginTop: 6 }} disabled={loading}>
              {loading ? 'Signing in…' : `Sign In as ${selected.label} →`}
            </button>
          </form>

          {(role === 'hospital' || role === 'donor') && (
            <p style={{ marginTop: 16, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
              Don't have an account?{' '}
              <Link to={`/register/${role}`} style={{ color: 'var(--red-light)', textDecoration: 'none', fontWeight: 600 }}>
                Register as {role === 'hospital' ? 'Hospital' : 'Donor'} →
              </Link>
            </p>
          )}
          {(role === 'admin' || role === 'staff') && (
            <p style={{ marginTop: 16, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
              Admin &amp; Staff accounts are created by the system administrator.
            </p>
          )}
        </div>

        {/* Demo credentials */}
        <div style={{ marginTop: 16, padding: 14, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-dim)', display: 'block', marginBottom: 6 }}>Demo Credentials</strong>
          <div>Admin: admin@bloodbank.com / admin123</div>
          <div>Staff: staff@bloodbank.com / staff123</div>
          <div>Hospital: hospital@citygeneral.com / hospital123</div>
          <div>Donor: rajesh@email.com / donor123</div>
        </div>
      </div>
    </div>
  );
}