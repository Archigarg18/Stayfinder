import express from "express";
import db from "../configs/db.js";
import QRCode from "qrcode";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

/* ---------------------------------------------
   1) Generate UPI QR
----------------------------------------------*/
router.post("/upi/qr", async (req, res) => {
  try {
    const { listingId, amount } = req.body;
    if (!listingId)
      return res.status(400).json({ error: "listingId required" });

    const sql = `
      SELECT p.id AS pg_id, p.owner_id, o.upi_id, o.name AS owner_name, o.phone AS owner_phone
      FROM pgs p
      JOIN owners o ON p.owner_id = o.id
      WHERE p.id = ?
      LIMIT 1
    `;

    db.query(sql, [listingId], async (err, rows) => {
      if (err) return res.status(500).json({ error: err });
      if (!rows.length)
        return res.status(404).json({ error: "Listing not found" });

      const row = rows[0];

      if (!row.upi_id)
        return res.status(400).json({ error: "Owner has not set UPI ID" });

      const upiUri = `upi://pay?pa=${row.upi_id}&pn=${encodeURIComponent(
        row.owner_name
      )}&am=${amount}&cu=INR`;

      const qrDataURL = await QRCode.toDataURL(upiUri);

      res.json({
        qr: qrDataURL,
        upiUri,
        ownerName: row.owner_name,
        ownerPhone: row.owner_phone,
      });
    });
  } catch (e) {
    res.status(500).json({ error: "QR generation failed" });
  }
});

/* ---------------------------------------------
   2) Confirm payment (upload screenshot + tx)
----------------------------------------------*/
router.post("/upi/confirm", authMiddleware, (req, res) => {
  try {
    const userId = req.user.id;
    const { listingId, amount, txRef, screenshot } = req.body;

    if (!listingId || !screenshot)
      return res
        .status(400)
        .json({ error: "listingId & screenshot required" });

    // STEP 1 — Create booking
    const bookingSql = `
      INSERT INTO bookings (user_id, pg_id, booking_date)
      VALUES (?, ?, CURDATE())
    `;
    db.query(bookingSql, [userId, listingId], (err, bookingRes) => {
      if (err) {
        console.error("❌ Booking Insert Error:", err);
        return res.status(500).json({ error: "Booking failed: " + err.message });
      }

      const bookingId = bookingRes.insertId;

      // find owner
      db.query(
        "SELECT owner_id FROM pgs WHERE id = ? LIMIT 1",
        [listingId],
        (err2, rows2) => {
          if (err2) return res.status(500).json({ error: err2 });
          if (!rows2.length)
            return res.status(404).json({ error: "Listing not found" });
          const ownerId = rows2[0].owner_id;

          // STEP 2 — Insert payment row
          const paySql = `
            INSERT INTO payments 
            (booking_id, user_id, pg_id, owner_id, amount, tx_ref, screenshot, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
          `;
          db.query(
            paySql,
            [
              bookingId,
              userId,
              listingId,
              ownerId,
              amount || 0,
              txRef || null,
              screenshot,
            ],
            (err3) => {
              if (err3) {
                console.error("❌ Payment Insert Error:", err3);
                return res.status(500).json({ error: "Payment save failed: " + err3.message });
              }

              res.json({
                message: "Payment submitted. Booking created.",
                bookingId,
              });
            }
          );
        }
      );
    });
  } catch (e) {
    console.error("❌ Payment Confirm Error:", e);
    res.status(500).json({ error: "Internal error: " + e.message });
  }
});

/* ---------------------------------------------
   3) Owner — List all payments
----------------------------------------------*/
router.get("/owner/:ownerId", authMiddleware, (req, res) => {
  const ownerId = req.params.ownerId;

  const sql = `
    SELECT p.*, u.name AS user_name, u.email AS user_email,
           pg.name AS pg_name
    FROM payments p
    JOIN users u ON u.id = p.user_id
    JOIN pgs pg ON pg.id = p.pg_id
    WHERE p.owner_id = ?
    ORDER BY p.created_at DESC
  `;

  db.query(sql, [ownerId], (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    return res.json(rows);
  });
});

/* ---------------------------------------------
   4) Owner Update Payment Status
----------------------------------------------*/
router.put("/:paymentId/status", authMiddleware, (req, res) => {
  const { paymentId } = req.params;
  const { status } = req.body;

  if (!["verified", "rejected"].includes(status))
    return res.status(400).json({ error: "Invalid status" });

  db.query(
    "UPDATE payments SET status=? WHERE id=?",
    [status, paymentId],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Status updated" });
    }
  );
});

export default router;
