-- Blood Bank Management System v2 - Full Role-Based Schema
CREATE DATABASE IF NOT EXISTS blood_bank;
USE blood_bank;

-- ─────────────────────────────────────────
-- USERS (admin & staff)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','staff') DEFAULT 'staff',
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- HOSPITALS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS hospitals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  license_number VARCHAR(100) UNIQUE NOT NULL,
  city VARCHAR(100),
  state VARCHAR(100),
  is_approved BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- DONORS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  phone VARCHAR(20) NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  age INT NOT NULL,
  gender ENUM('Male','Female','Other') NOT NULL,
  address TEXT,
  weight DECIMAL(5,2),
  last_donation_date DATE,
  is_eligible BOOLEAN DEFAULT TRUE,
  is_registered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- BLOOD INVENTORY
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blood_inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL UNIQUE,
  units_available INT DEFAULT 0,
  units_reserved INT DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- DONATIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  donor_id INT NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units INT DEFAULT 1,
  donation_date DATE NOT NULL,
  recorded_by INT,
  status ENUM('pending','completed','rejected') DEFAULT 'completed',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────
-- BLOOD REQUESTS (from hospitals)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL,
  patient_name VARCHAR(100) NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_required INT NOT NULL,
  urgency ENUM('critical','urgent','normal') DEFAULT 'normal',
  status ENUM('pending','approved','fulfilled','cancelled','rejected') DEFAULT 'pending',
  request_date DATE NOT NULL,
  fulfilled_date DATE,
  notes TEXT,
  rejection_reason TEXT,
  fulfilled_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE,
  FOREIGN KEY (fulfilled_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────
-- TRANSFUSIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transfusions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_provided INT NOT NULL,
  transfusion_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recipient_type ENUM('hospital','donor','staff','admin') NOT NULL,
  recipient_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- SEED DATA
-- ─────────────────────────────────────────

-- Blood inventory
INSERT INTO blood_inventory (blood_group, units_available) VALUES
  ('A+',45),('A-',12),('B+',38),('B-',8),
  ('AB+',20),('AB-',5),('O+',60),('O-',15)
ON DUPLICATE KEY UPDATE units_available = units_available;

-- Admin user (password: admin123) - hash generated properly via bcryptjs
-- Run: node -e "const b=require('bcryptjs');b.hash('admin123',10).then(h=>console.log(h))"
-- Then replace the hash below
INSERT INTO users (name, email, password, role, phone) VALUES
  ('Admin User','admin@bloodbank.com','REPLACE_WITH_HASH','admin','9000000001'),
  ('Staff User','staff@bloodbank.com','REPLACE_WITH_HASH','staff','9000000002')
ON DUPLICATE KEY UPDATE name = name;

-- Sample hospital (password: hospital123)
INSERT INTO hospitals (name, email, password, phone, address, license_number, city, state, is_approved) VALUES
  ('City General Hospital','hospital@citygeneral.com','REPLACE_WITH_HASH','9000000003','123 Main Street, Kolhapur','LIC-CG-001','Kolhapur','Maharashtra',TRUE),
  ('Apollo Hospital','hospital@apollo.com','REPLACE_WITH_HASH','9000000004','456 Health Avenue, Pune','LIC-AP-002','Pune','Maharashtra',FALSE)
ON DUPLICATE KEY UPDATE name = name;

-- Sample donors
INSERT INTO donors (name, email, phone, blood_group, age, gender, last_donation_date, is_eligible, is_registered) VALUES
  ('Rajesh Kumar','rajesh@email.com','9876543210','A+',34,'Male','2026-03-10',TRUE,FALSE),
  ('Priya Sharma','priya@email.com','9876543211','B+',28,'Female','2026-02-15',TRUE,FALSE),
  ('Amit Patel','amit@email.com','9876543212','O+',42,'Male','2026-01-20',TRUE,FALSE),
  ('Sunita Rao','sunita@email.com','9876543213','AB+',30,'Female','2026-04-05',TRUE,FALSE),
  ('Vikram Singh','vikram@email.com','9876543214','O-',25,'Male','2026-03-25',TRUE,FALSE)
ON DUPLICATE KEY UPDATE name = name;
