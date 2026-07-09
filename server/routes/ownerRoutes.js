import express from "express";
import db from "../configs/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();

// Owner registration
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, upi_id } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO owners (name, email, password, phone, upi_id) VALUES (?, ?, ?, ?, ?)";

    db.query(sql, [name, email, hash, phone, upi_id], (err) => {
      if (err) {
        console.error("❌ Owner registration error:", err);
        return res.status(500).json({ error: err });
      }
      res.json({ message: "Owner registered successfully!" });
    });
  } catch (error) {
    console.error("❌ Owner registration error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Owner login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const sql = "SELECT * FROM owners WHERE email = ?";

    db.query(sql, [email], async (err, result) => {
      if (err) {
        console.error("❌ Owner login error:", err);
        return res.status(500).json({ error: "Internal server error" });
      }

      if (result.length === 0) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const owner = result[0];
      const isMatch = await bcrypt.compare(password, owner.password);

      if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Remove password from response
      const { password: _, ...ownerWithoutPassword } = owner;

      const token = jwt.sign({ id: owner.id, type: 'owner' }, process.env.JWT_SECRET || "secret", {
        expiresIn: "30d",
      });

      res.json({
        message: "Login successful!",
        owner: ownerWithoutPassword,
        token
      });
    });
  } catch (error) {
    console.error("❌ Owner login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Add PG
router.post("/pg", (req, res) => {
  const { owner_id, name, location, price, description, room_type, images } = req.body;
  const sql =
    "INSERT INTO pgs (owner_id, name, location, price, description, room_type) VALUES (?, ?, ?, ?, ?, ?)";

  db.query(sql, [owner_id, name, location, price, description, room_type || 'Single'], (err, result) => {
    if (err) return res.status(500).json({ error: err });

    const pgId = result.insertId;

    if (images && images.length > 0) {
      const imageSql = "INSERT INTO pg_images (pg_id, image, is_360) VALUES ?";
      // images is now expected to be an array of objects { image, is_360 } or strings (for backward compatibility)
      const imageValues = images.map(img => {
        if (typeof img === 'object' && img.image) {
          return [pgId, img.image, img.is_360 || false];
        }
        return [pgId, img, false];
      });

      db.query(imageSql, [imageValues], (imgErr) => {
        if (imgErr) {
          console.error("Error saving images:", imgErr);
          // Don't fail the whole request, just log it
        }
        res.json({ message: "PG added successfully!" });
      });
    } else {
      res.json({ message: "PG added successfully!" });
    }
  });
});

// View all PGs with occupancy and images
router.get("/pgs", (req, res) => {
  const sql = `
    SELECT p.*, o.name as owner_name, o.phone as owner_phone,
           (SELECT COUNT(*) FROM bookings b 
            JOIN payments pay ON b.id = pay.booking_id 
            WHERE b.pg_id = p.id AND pay.status = 'verified') as current_occupancy
    FROM pgs p 
    JOIN owners o ON p.owner_id = o.id
  `;

  db.query(sql, (err, pgs) => {
    if (err) {
      console.error("❌ Fetch PGs error:", err);
      return res.status(500).json({ error: err });
    }

    if (pgs.length === 0) return res.json([]);

    // Fetch images for all PGs
    const pgIds = pgs.map(p => p.id);
    const imagesSql = `SELECT * FROM pg_images WHERE pg_id IN (?)`;

    db.query(imagesSql, [pgIds], (imgErr, images) => {
      if (imgErr) {
        console.error("❌ Fetch images error:", imgErr);
        // Return PGs without images if error
        return res.json(pgs);
      }

      // Map images to PGs
      const pgsWithImages = pgs.map(pg => {
        const pgImages = images.filter(img => img.pg_id === pg.id).map(img => ({
          image: img.image,
          is_360: img.is_360
        }));
        // Keep backward compatibility for frontend that expects just strings if needed, 
        // but for now we'll send objects or handle it in frontend.
        // Actually, let's send just strings for 'images' property to avoid breaking existing code 
        // and add a new property 'images_data' or just update 'images' to be objects?
        // The existing frontend expects 'images' to be an array of strings (URLs).
        // If I change it to objects, I might break PGList and other components.
        // Let's keep 'images' as strings and add 'images_data' which contains full info.
        const imageUrls = pgImages.map(img => img.image);
        return { ...pg, images: imageUrls, images_data: pgImages };
      });

      res.json(pgsWithImages);
    });
  });
});

// Get PGs by owner ID with images
router.get("/:ownerId/pgs", (req, res) => {
  const { ownerId } = req.params;
  const sql = "SELECT * FROM pgs WHERE owner_id = ?";

  db.query(sql, [ownerId], (err, pgs) => {
    if (err) {
      console.error("❌ Fetch owner PGs error:", err);
      return res.status(500).json({ error: err });
    }

    if (pgs.length === 0) return res.json([]);

    const pgIds = pgs.map(p => p.id);
    const imagesSql = `SELECT * FROM pg_images WHERE pg_id IN (?)`;

    db.query(imagesSql, [pgIds], (imgErr, images) => {
      if (imgErr) {
        console.error("❌ Fetch images error:", imgErr);
        return res.json(pgs);
      }

      const pgsWithImages = pgs.map(pg => {
        const pgImages = images.filter(img => img.pg_id === pg.id);
        return {
          ...pg,
          images: pgImages.map(i => i.image),
          image_ids: pgImages.map(i => ({ id: i.id, image: i.image, is_360: i.is_360 })),
          images_data: pgImages.map(i => ({ image: i.image, is_360: i.is_360 }))
        };
      });

      res.json(pgsWithImages);
    });
  });
});

// Update PG
router.put("/pg/:pgId", (req, res) => {
  try {
    const { pgId } = req.params;
    const { name, location, price, description, room_type, new_images, deleted_image_ids } = req.body;
    const sql = "UPDATE pgs SET name = ?, location = ?, price = ?, description = ?, room_type = ? WHERE id = ?";

    db.query(sql, [name, location, price, description, room_type, pgId], (err, result) => {
      if (err) {
        console.error("❌ Update PG error:", err);
        return res.status(500).json({ error: err });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "PG not found" });
      }

      // Handle Image Updates
      const handleImages = async () => {
        try {
          // 1. Delete removed images
          if (deleted_image_ids && deleted_image_ids.length > 0) {
            await new Promise((resolve, reject) => {
              db.query("DELETE FROM pg_images WHERE id IN (?)", [deleted_image_ids], (delErr) => {
                if (delErr) reject(delErr);
                else resolve();
              });
            });
          }

          // 2. Add new images
          if (new_images && new_images.length > 0) {
            const imageValues = new_images.map(img => {
              if (typeof img === 'object' && img.image) {
                return [pgId, img.image, img.is_360 || false];
              }
              return [pgId, img, false];
            });
            await new Promise((resolve, reject) => {
              db.query("INSERT INTO pg_images (pg_id, image, is_360) VALUES ?", [imageValues], (insErr) => {
                if (insErr) reject(insErr);
                else resolve();
              });
            });
          }

          res.json({ message: "PG updated successfully!" });
        } catch (imgError) {
          console.error("❌ Update PG Images error:", imgError);
          // Even if images fail, PG details might have updated. 
          // But ideally we should rollback. For now, just report success with warning log.
          res.json({ message: "PG updated, but some image updates failed." });
        }
      };

      handleImages();
    });
  } catch (error) {
    console.error("❌ Update PG error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete PG
router.delete("/pg/:pgId", (req, res) => {
  try {
    const { pgId } = req.params;
    const sql = "DELETE FROM pgs WHERE id = ?";

    db.query(sql, [pgId], (err, result) => {
      if (err) {
        console.error("❌ Delete PG error:", err);
        return res.status(500).json({ error: err });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "PG not found" });
      }

      res.json({ message: "PG deleted successfully!" });
    });
  } catch (error) {
    console.error("❌ Delete PG error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all owners
router.get("/", (req, res) => {
  db.query("SELECT id, name, email, phone FROM owners", (err, result) => {
    if (err) {
      console.error("❌ Fetch owners error:", err);
      return res.status(500).json({ error: err });
    }
    res.json(result);
  });
});

export default router;
