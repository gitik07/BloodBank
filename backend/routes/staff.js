const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireStaff } = require('../middleware/auth');

// ── Dashboard ────────────────────────────────────
router.get('/dashboard', requireStaff, async (req, res) => {
  try {
    const [[{ total_donors }]]     = await db.query('SELECT COUNT(*) as total_donors FROM donors');
    const [[{ total_donations }]]  = await db.query('SELECT COUNT(*) as total_donations FROM donations');
    const [[{ pending_requests }]] = await db.query('SELECT COUNT(*) as pending_requests FROM requests WHERE status="pending"');
    const [[{ total_units }]]      = await db.query('SELECT SUM(units_available) as total_units FROM blood_inventory');
    const [[{ critical_requests }]]= await db.query('SELECT COUNT(*) as critical_requests FROM requests WHERE status="pending" AND urgency="critical"');
    const [inventory]              = await db.query('SELECT * FROM blood_inventory ORDER BY blood_group');
    const [pending]                = await db.query(
      `SELECT r.*, h.name as hospital_name FROM requests r
       JOIN hospitals h ON r.hospital_id=h.id
       WHERE r.status='pending'
       ORDER BY FIELD(r.urgency,'critical','urgent','normal') LIMIT 8`
    );
    res.json({ total_donors, total_donations, pending_requests, total_units: total_units||0, critical_requests, inventory, pending_requests_list: pending });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Donors CRUD ──────────────────────────────────
router.get('/donors', requireStaff, async (req, res) => {
  const { blood_group, search } = req.query;
  let q = 'SELECT * FROM donors WHERE 1=1';
  const p = [];
  if (blood_group) { q += ' AND blood_group=?'; p.push(blood_group); }
  if (search)      { q += ' AND (name LIKE ? OR phone LIKE ?)'; p.push(`%${search}%`,`%${search}%`); }
  q += ' ORDER BY created_at DESC';
  const [rows] = await db.query(q, p);
  res.json(rows);
});

router.post('/donors', requireStaff, async (req, res) => {
  const { name, blood_group, age, gender, phone, email, address, weight } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO donors (name,blood_group,age,gender,phone,email,address,weight) VALUES (?,?,?,?,?,?,?,?)',
      [name, blood_group, age, gender, phone, email||null, address||null, weight||null]
    );
    res.status(201).json({ id: r.insertId, message: 'Donor added' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/donors/:id', requireStaff, async (req, res) => {
  const { name, blood_group, age, gender, phone, email, address, weight, is_eligible } = req.body;
  await db.query(
    'UPDATE donors SET name=?,blood_group=?,age=?,gender=?,phone=?,email=?,address=?,weight=?,is_eligible=? WHERE id=?',
    [name, blood_group, age, gender, phone, email, address, weight, is_eligible, req.params.id]
  );
  res.json({ message: 'Donor updated' });
});

router.delete('/donors/:id', requireStaff, async (req, res) => {
  await db.query('DELETE FROM donors WHERE id=?', [req.params.id]);
  res.json({ message: 'Donor deleted' });
});

// ── Donations ────────────────────────────────────
router.get('/donations', requireStaff, async (req, res) => {
  const [rows] = await db.query(
    `SELECT d.*, dn.name as donor_name, dn.phone as donor_phone
     FROM donations d JOIN donors dn ON d.donor_id=dn.id
     ORDER BY d.created_at DESC`
  );
  res.json(rows);
});

router.post('/donations', requireStaff, async (req, res) => {
  const { donor_id, blood_group, units, donation_date, notes } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query(
      'INSERT INTO donations (donor_id,blood_group,units,donation_date,notes,recorded_by) VALUES (?,?,?,?,?,?)',
      [donor_id, blood_group, units||1, donation_date, notes||null, req.user.id]
    );
    await conn.query('UPDATE blood_inventory SET units_available=units_available+? WHERE blood_group=?', [units||1, blood_group]);
    await conn.query('UPDATE donors SET last_donation_date=? WHERE id=?', [donation_date, donor_id]);
    await conn.commit();
    res.status(201).json({ id: r.insertId, message: 'Donation recorded, inventory updated' });
  } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
  finally { conn.release(); }
});

router.delete('/donations/:id', requireStaff, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM donations WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM donations WHERE id=?', [req.params.id]);
    await conn.query('UPDATE blood_inventory SET units_available=GREATEST(0,units_available-?) WHERE blood_group=?', [rows[0].units, rows[0].blood_group]);
    await conn.commit();
    res.json({ message: 'Donation deleted, inventory adjusted' });
  } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
  finally { conn.release(); }
});

// ── Requests (staff view & fulfill) ─────────────
router.get('/requests', requireStaff, async (req, res) => {
  const { status, blood_group } = req.query;
  let q = `SELECT r.*, h.name as hospital_name, h.city as hospital_city FROM requests r JOIN hospitals h ON r.hospital_id=h.id WHERE 1=1`;
  const p = [];
  if (status)      { q += ' AND r.status=?'; p.push(status); }
  if (blood_group) { q += ' AND r.blood_group=?'; p.push(blood_group); }
  q += ' ORDER BY FIELD(r.urgency,"critical","urgent","normal"), r.created_at DESC';
  const [rows] = await db.query(q, p);
  res.json(rows);
});

router.put('/requests/:id/fulfill', requireStaff, async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM requests WHERE id=?', [req.params.id]);
    if (!rows.length) { await conn.rollback(); return res.status(404).json({ error: 'Request not found' }); }
    const request = rows[0];
    if (request.status !== 'pending') { await conn.rollback(); return res.status(400).json({ error: 'Request is not pending' }); }
    const [inv] = await conn.query('SELECT * FROM blood_inventory WHERE blood_group=?', [request.blood_group]);
    if (!inv.length || inv[0].units_available < request.units_required) {
      await conn.rollback();
      return res.status(400).json({ error: `Insufficient stock. Available: ${inv[0]?.units_available || 0} units` });
    }
    const today = new Date().toISOString().split('T')[0];
    await conn.query('UPDATE blood_inventory SET units_available=units_available-? WHERE blood_group=?', [request.units_required, request.blood_group]);
    await conn.query('UPDATE requests SET status="fulfilled",fulfilled_date=?,fulfilled_by=? WHERE id=?', [today, req.user.id, req.params.id]);
    await conn.query('INSERT INTO transfusions (request_id,blood_group,units_provided,transfusion_date) VALUES (?,?,?,?)', [req.params.id, request.blood_group, request.units_required, today]);
    await conn.query('INSERT INTO notifications (recipient_type,recipient_id,title,message) VALUES ("hospital",?,?,?)',
      [request.hospital_id, 'Request Fulfilled', `Your request for ${request.units_required} units of ${request.blood_group} for patient ${request.patient_name} has been fulfilled.`]);
    await conn.commit();
    res.json({ message: 'Request fulfilled, inventory updated' });
  } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
  finally { conn.release(); }
});

router.put('/requests/:id/reject', requireStaff, async (req, res) => {
  const { rejection_reason } = req.body;
  const [rows] = await db.query('SELECT * FROM requests WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  await db.query('UPDATE requests SET status="rejected",rejection_reason=? WHERE id=?', [rejection_reason||null, req.params.id]);
  await db.query('INSERT INTO notifications (recipient_type,recipient_id,title,message) VALUES ("hospital",?,?,?)',
    [rows[0].hospital_id, 'Request Rejected', `Your blood request has been rejected. Reason: ${rejection_reason||'Not specified'}`]);
  res.json({ message: 'Request rejected' });
});

// ── Inventory (read only for staff) ─────────────
router.get('/inventory', requireStaff, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM blood_inventory ORDER BY blood_group');
  res.json(rows);
});

module.exports = router;
