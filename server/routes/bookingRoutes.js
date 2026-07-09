import express from "express";
import db from "../configs/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", (req, res) => {
  const { user_id, pg_id } = req.body;

  // Check capacity first
  const checkSql = `
    SELECT p.room_type, 
           (SELECT COUNT(*) FROM bookings b 
            JOIN payments pay ON b.id = pay.booking_id 
            WHERE b.pg_id = p.id AND pay.status = 'verified') as current_occupancy 
    FROM pgs p 
    WHERE p.id = ? 
  `;

  db.query(checkSql, [pg_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    if (!rows.length) return res.status(404).json({ error: "PG not found" });

    const { room_type, current_occupancy } = rows[0];
    const capacities = { 'Single': 1, 'Double': 2, 'Triple': 3, 'Quad': 4 };
    const maxCapacity = capacities[room_type] || 1;

    if (current_occupancy >= maxCapacity) {
      return res.status(400).json({ error: "Room is fully booked!" });
    }

    // Proceed with booking
    const sql = "INSERT INTO bookings (user_id, pg_id, booking_date) VALUES (?, ?, CURDATE())";
    db.query(sql, [user_id, pg_id], (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Booking successful!" });
    });
  });
});

router.get("/", authMiddleware, (req, res) => {
  const userId = req.user.id;
  const userType = req.userType;

  if (userType === 'owner') {
    console.log(`🔍 Fetching bookings for Owner ID: ${userId}`);
    const sql = `
      SELECT b.id, u.name AS user_name, u.email as user_email, u.phone as user_phone,
             p.name AS pg_name, p.location, b.booking_date, 
             pay.id as payment_id, pay.status as payment_status, pay.amount, pay.tx_ref, pay.screenshot
      FROM bookings b
      JOIN pgs p ON b.pg_id = p.id
      JOIN users u ON b.user_id = u.id
      LEFT JOIN payments pay ON pay.booking_id = b.id
      WHERE p.owner_id = ?
      ORDER BY b.booking_date DESC
    `;
    db.query(sql, [userId], (err, result) => {
      if (err) {
        console.error("❌ Fetch owner bookings error:", err);
        return res.status(500).json({ error: err });
      }
      res.json(result);
    });
  } else {
    console.log(`🔍 Fetching bookings for User ID: ${userId}`);
    const sql = `
      SELECT b.id, u.name AS user_name, p.name AS pg_name, p.location, b.booking_date, pay.status
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN pgs p ON b.pg_id = p.id
      LEFT JOIN payments pay ON pay.booking_id = b.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `;
    db.query(sql, [userId], (err, result) => {
      if (err) {
        console.error("❌ Fetch bookings error:", err);
        return res.status(500).json({ error: err });
      }
      res.json(result);
    });
  }
});

// Get bookings for a specific PG
router.get("/pg/:pgId", (req, res) => {
  const { pgId } = req.params;
  const sql = `
    SELECT b.id, u.name AS user_name, u.email AS user_email, u.phone AS user_phone, 
           p.name AS pg_name, p.location, b.booking_date, 
           pay.id as payment_id, pay.status as payment_status, pay.amount, pay.tx_ref, pay.screenshot
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN pgs p ON b.pg_id = p.id
    LEFT JOIN payments pay ON pay.booking_id = b.id
    WHERE b.pg_id = ?
    ORDER BY b.booking_date DESC
  `;
  db.query(sql, [pgId], (err, result) => {
    if (err) {
      console.error("❌ Fetch PG bookings error:", err);
      return res.status(500).json({ error: err });
    }
    res.json(result);
  });
});

export default router;
