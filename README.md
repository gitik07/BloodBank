# 🩸 Blood Bank Management System v2

Full-stack application with **4 role-based portals** — Admin, Staff, Hospital, Donor.

---

## 🚀 Setup (One-Time)

### Step 1 — Database
```bash
mysql -u root -p < schema.sql
```

### Step 2 — Backend
```bash
cd backend
cp .env.example .env
# Open .env and set your MySQL password
npm install
node seed.js        # ← generates correct password hashes
```

### Step 3 — Frontend
```bash
cd frontend
npm install
```

---

## ▶️ Run (Every Time) — 2 terminals in VS Code

**Terminal 1:**
```bash
cd backend
npm start
```

**Terminal 2:**
```bash
cd frontend
npm start
```

Open: **http://localhost:3000**

---

## 🔐 Login Credentials

| Role     | Email                          | Password     | Notes                    |
|----------|-------------------------------|--------------|--------------------------|
| Admin    | admin@bloodbank.com           | admin123     | Full access              |
| Staff    | staff@bloodbank.com           | staff123     | Operations access        |
| Hospital | hospital@citygeneral.com      | hospital123  | Approved hospital        |
| Hospital | hospital@apollo.com           | hospital123  | Pending approval         |
| Donor    | rajesh@email.com              | donor123     | Registered donor         |

---

## 👥 User Roles & Access

| Feature              | Admin | Staff | Hospital | Donor |
|----------------------|-------|-------|----------|-------|
| Full Dashboard       | ✅    | ✅    | ❌       | ❌    |
| Manage Staff         | ✅    | ❌    | ❌       | ❌    |
| Approve Hospitals    | ✅    | ❌    | ❌       | ❌    |
| View All Donors      | ✅    | ✅    | ❌       | ❌    |
| Record Donations     | ✅    | ✅    | ❌       | ❌    |
| Fulfill Requests     | ✅    | ✅    | ❌       | ❌    |
| Manage Inventory     | ✅    | view  | ❌       | ❌    |
| Submit Blood Request | ❌    | ❌    | ✅       | ❌    |
| Track Own Requests   | ❌    | ❌    | ✅       | ❌    |
| View Own Donations   | ❌    | ❌    | ❌       | ✅    |
| Check Eligibility    | ❌    | ❌    | ❌       | ✅    |

---

## 🌐 API Endpoints

| Base Path        | Who Uses It     |
|------------------|-----------------|
| /api/auth/*      | All (login/register) |
| /api/admin/*     | Admin only      |
| /api/staff/*     | Admin + Staff   |
| /api/hospital/*  | Hospital only   |
| /api/donor/*     | Donor only      |
