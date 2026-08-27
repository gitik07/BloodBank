const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

// ── Dashboard ────────────────────────────────────
router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const [[{ total_donors }]]     = await db.query('SELECT COUNT(*) as total_donors FROM donors');
    const [[{ total_hospitals }]]  = await db.query('SELECT COUNT(*) as total_hospitals FROM hospitals WHERE is_approved=1');
    const [[{ pending_hospitals }]]= await db.query('SELECT COUNT(*) as pending_hospitals FROM hospitals WHERE is_approved=0');
    const [[{ total_donations }]]  = await db.query('SELECT COUNT(*) as total_donations FROM donations');
    const [[{ pending_requests }]] = await db.query('SELECT COUNT(*) as pending_requests FROM requests WHERE status="pending"');
    const [[{ total_units }]]      = await db.query('SELECT SUM(units_available) as total_units FROM blood_inventory');
    const [[{ critical_requests }]]= await db.query('SELECT COUNT(*) as critical_requests FROM requests WHERE status="pending" AND urgency="critical"');
    const [inventory]              = await db.query('SELECT * FROM blood_inventory ORDER BY blood_group');
    const [recent_requests]        = await db.query(
      `SELECT r.*, h.name as hospital_name FROM requests r
       JOIN hospitals h ON r.hospital_id = h.id
       ORDER BY FIELD(r.urgency,'critical','urgent','normal'), r.created_at DESC LIMIT 8`
    );
    res.json({ total_donors, total_hospitals, pending_hospitals, total_donations, pending_requests, total_units: total_units||0, critical_requests, inventory, recent_requests });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Staff Management ─────────────────────────────
router.get('/staff', requireAdmin, async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,role,phone,is_active,created_at FROM users ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/staff', requireAdmin, async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  if (!name || !email || !password || !phone)
    return res.status(400).json({ error: 'Name, email, password and phone are required' });
  if (!['admin', 'staff'].includes(role))
    return res.status(400).json({ error: 'Role must be admin or staff' });
  try {
    const hashed = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (name,email,password,phone,role) VALUES (?,?,?,?,?)', [name, email, hashed, phone, role||'staff']);
    res.status(201).json({ message: 'Staff created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

router.put('/staff/:id', requireAdmin, async (req, res) => {
  const { name, phone, role, is_active } = req.body;
  await db.query('UPDATE users SET name=?,phone=?,role=?,is_active=? WHERE id=?', [name, phone, role, is_active, req.params.id]);
  res.json({ message: 'Staff updated' });
});

router.delete('/staff/:id', requireAdmin, async (req, res) => {
  await db.query('DELETE FROM users WHERE id=? AND role != "admin"', [req.params.id]);
  res.json({ message: 'Staff deleted' });
});

// ── Hospital Management ──────────────────────────
router.get('/hospitals', requireAdmin, async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,phone,address,license_number,city,state,is_approved,is_active,created_at FROM hospitals ORDER BY created_at DESC');
  res.json(rows);
});

router.put('/hospitals/:id/approve', requireAdmin, async (req, res) => {
  await db.query('UPDATE hospitals SET is_approved=1 WHERE id=?', [req.params.id]);
  await db.query(
    'INSERT INTO notifications (recipient_type,recipient_id,title,message) VALUES ("hospital",?,?,?)',
    [req.params.id, 'Account Approved', 'Your hospital account has been approved. You can now submit blood requests.']
  );
  res.json({ message: 'Hospital approved' });
});

router.put('/hospitals/:id/reject', requireAdmin, async (req, res) => {
  await db.query('UPDATE hospitals SET is_approved=0, is_active=0 WHERE id=?', [req.params.id]);
  await db.query(
    'INSERT INTO notifications (recipient_type,recipient_id,title,message) VALUES ("hospital",?,?,?)',
    [req.params.id, 'Account Rejected', 'Your hospital registration has been rejected. Please contact the blood bank for more information.']
  );
  res.json({ message: 'Hospital rejected' });
});

router.delete('/hospitals/:id', requireAdmin, async (req, res) => {
  await db.query('DELETE FROM hospitals WHERE id=?', [req.params.id]);
  res.json({ message: 'Hospital deleted' });
});

// ── All Requests (admin view) ────────────────────
router.get('/requests', requireAdmin, async (req, res) => {
  const { status, blood_group } = req.query;
  let query = `SELECT r.*, h.name as hospital_name, h.city as hospital_city FROM requests r JOIN hospitals h ON r.hospital_id=h.id WHERE 1=1`;
  const params = [];
  if (status)      { query += ' AND r.status=?';      params.push(status); }
  if (blood_group) { query += ' AND r.blood_group=?'; params.push(blood_group); }
  query += ' ORDER BY FIELD(r.urgency,"critical","urgent","normal"), r.created_at DESC';
  const [rows] = await db.query(query, params);
  res.json(rows);
});

// ── Inventory ────────────────────────────────────
router.get('/inventory', requireAdmin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM blood_inventory ORDER BY blood_group');
  res.json(rows);
});

router.put('/inventory/:blood_group', requireAdmin, async (req, res) => {
  const { units_available, units_reserved } = req.body;
  await db.query('UPDATE blood_inventory SET units_available=?,units_reserved=? WHERE blood_group=?',
    [units_available, units_reserved||0, req.params.blood_group]);
  res.json({ message: 'Inventory updated' });
});

// ── All Donors ───────────────────────────────────
router.get('/donors', requireAdmin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM donors ORDER BY created_at DESC');
  res.json(rows);
});

// ── All Donations ────────────────────────────────
router.get('/donations', requireAdmin, async (req, res) => {
  const [rows] = await db.query(
    `SELECT d.*, dn.name as donor_name, dn.phone as donor_phone, u.name as recorded_by_name
     FROM donations d JOIN donors dn ON d.donor_id=dn.id
     LEFT JOIN users u ON d.recorded_by=u.id
     ORDER BY d.created_at DESC`
  );
  res.json(rows);
});

module.exports = router;