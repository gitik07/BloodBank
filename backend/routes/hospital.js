const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireHospital } = require('../middleware/auth');

// ── Dashboard ────────────────────────────────────
router.get('/dashboard', requireHospital, async (req, res) => {
  try {
    const id = req.user.id;
    const [[{ total_requests }]]   = await db.query('SELECT COUNT(*) as total_requests FROM requests WHERE hospital_id=?', [id]);
    const [[{ pending_requests }]] = await db.query('SELECT COUNT(*) as pending_requests FROM requests WHERE hospital_id=? AND status="pending"', [id]);
    const [[{ fulfilled_requests }]]= await db.query('SELECT COUNT(*) as fulfilled_requests FROM requests WHERE hospital_id=? AND status="fulfilled"', [id]);
    const [[{ rejected_requests }]] = await db.query('SELECT COUNT(*) as rejected_requests FROM requests WHERE hospital_id=? AND status="rejected"', [id]);
    const [recent] = await db.query(
      'SELECT * FROM requests WHERE hospital_id=? ORDER BY created_at DESC LIMIT 5', [id]
    );
    const [unread_notifications] = await db.query(
      'SELECT * FROM notifications WHERE recipient_type="hospital" AND recipient_id=? AND is_read=0 ORDER BY created_at DESC', [id]
    );
    res.json({ total_requests, pending_requests, fulfilled_requests, rejected_requests, recent_requests: recent, unread_notifications });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Submit Request ───────────────────────────────
router.post('/requests', requireHospital, async (req, res) => {
  const { patient_name, blood_group, units_required, urgency, request_date, notes } = req.body;
  if (!patient_name || !blood_group || !units_required || !request_date)
    return res.status(400).json({ error: 'All fields required' });
  try {
    const [r] = await db.query(
      'INSERT INTO requests (hospital_id,patient_name,blood_group,units_required,urgency,request_date,notes) VALUES (?,?,?,?,?,?,?)',
      [req.user.id, patient_name, blood_group, units_required, urgency||'normal', request_date, notes||null]
    );
    res.status(201).json({ id: r.insertId, message: 'Blood request submitted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── My Requests ──────────────────────────────────
router.get('/requests', requireHospital, async (req, res) => {
  const { status, blood_group } = req.query;
  let q = 'SELECT * FROM requests WHERE hospital_id=?';
  const p = [req.user.id];
  if (status)      { q += ' AND status=?';      p.push(status); }
  if (blood_group) { q += ' AND blood_group=?'; p.push(blood_group); }
  q += ' ORDER BY FIELD(urgency,"critical","urgent","normal"), created_at DESC';
  const [rows] = await db.query(q, p);
  res.json(rows);
});

// ── Cancel own request ───────────────────────────
router.put('/requests/:id/cancel', requireHospital, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM requests WHERE id=? AND hospital_id=?', [req.params.id, req.user.id]);
  if (!rows.length) return res.status(404).json({ error: 'Request not found' });
  if (rows[0].status !== 'pending') return res.status(400).json({ error: 'Only pending requests can be cancelled' });
  await db.query('UPDATE requests SET status="cancelled" WHERE id=?', [req.params.id]);
  res.json({ message: 'Request cancelled' });
});

// ── Notifications ────────────────────────────────
router.get('/notifications', requireHospital, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM notifications WHERE recipient_type="hospital" AND recipient_id=? ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

router.put('/notifications/:id/read', requireHospital, async (req, res) => {
  await db.query('UPDATE notifications SET is_read=1 WHERE id=? AND recipient_id=?', [req.params.id, req.user.id]);
  res.json({ message: 'Marked as read' });
});

router.put('/notifications/read-all', requireHospital, async (req, res) => {
  await db.query('UPDATE notifications SET is_read=1 WHERE recipient_type="hospital" AND recipient_id=?', [req.user.id]);
  res.json({ message: 'All marked as read' });
});

// ── Profile ──────────────────────────────────────
router.get('/profile', requireHospital, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id,name,email,phone,address,license_number,city,state,is_approved,created_at FROM hospitals WHERE id=?',
    [req.user.id]
  );
  res.json(rows[0]);
});

router.put('/profile', requireHospital, async (req, res) => {
  const { name, phone, address, city, state } = req.body;
  await db.query('UPDATE hospitals SET name=?,phone=?,address=?,city=?,state=? WHERE id=?',
    [name, phone, address, city, state, req.user.id]);
  res.json({ message: 'Profile updated' });
});

module.exports = router;
