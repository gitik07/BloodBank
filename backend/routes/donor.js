const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireDonor } = require('../middleware/auth');

// ── Dashboard ────────────────────────────────────
router.get('/dashboard', requireDonor, async (req, res) => {
  try {
    const id = req.user.id;
    const [[donor]] = await db.query('SELECT * FROM donors WHERE id=?', [id]);
    const [[{ total_donations }]] = await db.query('SELECT COUNT(*) as total_donations FROM donations WHERE donor_id=?', [id]);
    const [[{ total_units }]] = await db.query('SELECT SUM(units) as total_units FROM donations WHERE donor_id=?', [id]);
    const [recent] = await db.query('SELECT * FROM donations WHERE donor_id=? ORDER BY created_at DESC LIMIT 5', [id]);

    // Eligibility: must be 90 days since last donation
    let eligible = donor.is_eligible;
    let days_since = null;
    let days_until_eligible = null;
    if (donor.last_donation_date) {
      const last = new Date(donor.last_donation_date);
      const now  = new Date();
      days_since = Math.floor((now - last) / (1000 * 60 * 60 * 24));
      if (days_since < 90) {
        eligible = false;
        days_until_eligible = 90 - days_since;
      }
    }

    res.json({ donor, total_donations, total_units: total_units||0, recent_donations: recent, eligible, days_since, days_until_eligible });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── My Donations ─────────────────────────────────
router.get('/donations', requireDonor, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM donations WHERE donor_id=? ORDER BY donation_date DESC',
    [req.user.id]
  );
  res.json(rows);
});

// ── Profile ──────────────────────────────────────
router.get('/profile', requireDonor, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id,name,email,phone,blood_group,age,gender,address,weight,last_donation_date,is_eligible,created_at FROM donors WHERE id=?',
    [req.user.id]
  );
  res.json(rows[0]);
});

router.put('/profile', requireDonor, async (req, res) => {
  const { name, phone, address, weight } = req.body;
  await db.query('UPDATE donors SET name=?,phone=?,address=?,weight=? WHERE id=?',
    [name, phone, address, weight, req.user.id]);
  res.json({ message: 'Profile updated' });
});

module.exports = router;
