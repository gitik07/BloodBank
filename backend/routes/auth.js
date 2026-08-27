const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const sign = (payload) => jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });

// ── Admin / Staff Login ──────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    if (!await bcrypt.compare(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
    const token = sign({ id: user.id, name: user.name, email: user.email, role: user.role });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Hospital Register ────────────────────────────
router.post('/hospital/register', async (req, res) => {
  const { name, email, password, phone, address, license_number, city, state } = req.body;
  if (!name || !email || !password || !phone || !address || !license_number)
    return res.status(400).json({ error: 'All fields required' });
  try {
    const hashed = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO hospitals (name,email,password,phone,address,license_number,city,state) VALUES (?,?,?,?,?,?,?,?)',
      [name, email, hashed, phone, address, license_number, city, state]
    );
    res.status(201).json({ message: 'Registration submitted. Await admin approval.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email or license already registered' });
    res.status(500).json({ error: err.message });
  }
});

// ── Hospital Login ───────────────────────────────
router.post('/hospital/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM hospitals WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const hospital = rows[0];
    if (!await bcrypt.compare(password, hospital.password)) return res.status(401).json({ error: 'Invalid credentials' });
    if (!hospital.is_active) return res.status(403).json({ error: 'Your registration has been rejected. Please contact the blood bank.' });
    if (!hospital.is_approved) return res.status(403).json({ error: 'Your account is pending admin approval' });
    const token = sign({ id: hospital.id, name: hospital.name, email: hospital.email, role: 'hospital' });
    res.json({ token, user: { id: hospital.id, name: hospital.name, email: hospital.email, role: 'hospital' } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Donor Register ───────────────────────────────
router.post('/donor/register', async (req, res) => {
  const { name, email, password, phone, blood_group, age, gender, address, weight } = req.body;
  if (!name || !email || !password || !phone || !blood_group || !age || !gender)
    return res.status(400).json({ error: 'All fields required' });
  if (age < 18 || age > 65)
    return res.status(400).json({ error: 'Age must be between 18 and 65' });
  if (weight && weight < 50)
    return res.status(400).json({ error: 'Weight must be at least 50kg' });
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO donors (name,email,password,phone,blood_group,age,gender,address,weight,is_registered) VALUES (?,?,?,?,?,?,?,?,?,1)',
      [name, email, hashed, phone, blood_group, age, gender, address, weight]
    );
    res.status(201).json({ id: result.insertId, message: 'Donor registered successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already registered' });
    res.status(500).json({ error: err.message });
  }
});

// ── Donor Login ──────────────────────────────────
router.post('/donor/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM donors WHERE email = ? AND is_registered = 1', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const donor = rows[0];
    if (!await bcrypt.compare(password, donor.password)) return res.status(401).json({ error: 'Invalid credentials' });
    const token = sign({ id: donor.id, name: donor.name, email: donor.email, role: 'donor', blood_group: donor.blood_group });
    res.json({ token, user: { id: donor.id, name: donor.name, email: donor.email, role: 'donor', blood_group: donor.blood_group } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;