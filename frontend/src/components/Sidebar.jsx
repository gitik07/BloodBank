import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = {
  admin: [
    { to: '/admin',            label: 'Dashboard',  icon: '▦' },
    { to: '/admin/staff',      label: 'Staff',      icon: '👤' },
    { to: '/admin/hospitals',  label: 'Hospitals',  icon: '🏥' },
    { to: '/admin/donors',     label: 'Donors',     icon: '♥' },
    { to: '/admin/donations',  label: 'Donations',  icon: '💉' },
    { to: '/admin/requests',   label: 'Requests',   icon: '📋' },
    { to: '/admin/inventory',  label: 'Inventory',  icon: '◫' },
  ],
  staff: [
    { to: '/staff',            label: 'Dashboard',  icon: '▦' },
    { to: '/staff/donors',     label: 'Donors',     icon: '♥' },
    { to: '/staff/donations',  label: 'Donations',  icon: '💉' },
    { to: '/staff/requests',   label: 'Requests',   icon: '📋' },
    { to: '/staff/inventory',  label: 'Inventory',  icon: '◫' },
  ],
  hospital: [
    { to: '/hospital',              label: 'Dashboard',     icon: '▦' },
    { to: '/hospital/requests',     label: 'My Requests',   icon: '📋' },
    { to: '/hospital/new-request',  label: 'New Request',   icon: '➕' },
    { to: '/hospital/notifications',label: 'Notifications', icon: '🔔' },
    { to: '/hospital/profile',      label: 'Profile',       icon: '⚙' },
  ],
  donor: [
    { to: '/donor',           label: 'Dashboard',  icon: '▦' },
    { to: '/donor/donations', label: 'My Donations', icon: '💉' },
    { to: '/donor/profile',   label: 'Profile',    icon: '⚙' },
  ],
};

const ACCENT = { admin: 'var(--red)', staff: 'var(--blue)', hospital: 'var(--purple)', donor: 'var(--green)' };
const ROLE_LABEL = { admin: 'Administrator', staff: 'Staff Member', hospital: 'Hospital', donor: 'Donor' };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role;
  const items = NAV[role] || [];
  const accent = ACCENT[role] || 'var(--red)';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: '20px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, background: accent, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🩸</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--text)' }}>BloodBank</div>
            <div style={{ fontSize: 10, color: accent, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>{ROLE_LABEL[role]}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
        {items.map(({ to, label, icon }) => (
          <NavLink key={to} to={to} end={to === `/${role}`}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 9,
              padding: '9px 11px', borderRadius: 6, marginBottom: 2,
              textDecoration: 'none', fontFamily: 'var(--font-display)',
              fontWeight: 600, fontSize: 13,
              color: isActive ? '#fff' : 'var(--text-muted)',
              background: isActive ? accent : 'transparent',
            })}
          >
            <span style={{ fontSize: 14 }}>{icon}</span>{label}
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
        <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 10 }}>{user?.email}</div>
        <button className="btn-ghost" onClick={handleLogout} style={{ padding: '5px 0', fontSize: 12, color: 'var(--text-dim)' }}>Sign out →</button>
      </div>
    </aside>
  );
}
