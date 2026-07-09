import db from './configs/db.js';

const createPaymentsTable = `
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT,
  user_id INT,
  pg_id INT,
  owner_id INT,
  amount DECIMAL(10,2),
  tx_ref VARCHAR(100),
  screenshot LONGTEXT,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (pg_id) REFERENCES pgs(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE
);
`;

const addUpiIdColumn = `
ALTER TABLE owners ADD COLUMN upi_id VARCHAR(100);
`;

const addRoomTypeColumn = `
ALTER TABLE pgs ADD COLUMN room_type ENUM('Single', 'Double', 'Triple', 'Quad') DEFAULT 'Single';
`;

const createPGImagesTable = `
CREATE TABLE IF NOT EXISTS pg_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pg_id INT,
  image LONGTEXT,
  is_360 BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (pg_id) REFERENCES pgs(id) ON DELETE CASCADE
);
`;

console.log("Initializing database...");

db.query(createPaymentsTable, (err) => {
    if (err) {
        console.error("Error creating payments table:", err);
    } else {
        console.log("✅ Payments table checked/created.");
    }

    // Add upi_id to owners
    db.query("SELECT upi_id FROM owners LIMIT 1", (err) => {
        if (err) {
            db.query(addUpiIdColumn, (err) => {
                if (err) console.error("Error adding upi_id:", err.message);
                else console.log("✅ upi_id column added.");
                checkRoomType();
            });
        } else {
            console.log("✅ upi_id column already exists.");
            checkRoomType();
        }
    });
});

function checkRoomType() {
    db.query("SELECT room_type FROM pgs LIMIT 1", (err) => {
        if (err) {
            db.query(addRoomTypeColumn, (err) => {
                if (err) console.error("Error adding room_type:", err.message);
                else console.log("✅ room_type column added.");
                checkPGImagesTable();
            });
        } else {
            console.log("✅ room_type column already exists.");
            checkPGImagesTable();
        }
    });
}

function checkPGImagesTable() {
    db.query(createPGImagesTable, (err) => {
        if (err) console.error("Error creating pg_images table:", err);
        else {
            console.log("✅ pg_images table checked/created.");
            // Check for is_360 column
            db.query("SHOW COLUMNS FROM pg_images LIKE 'is_360'", (err, result) => {
                if (err) console.error("Error checking is_360 column:", err);
                else if (result.length === 0) {
                    db.query("ALTER TABLE pg_images ADD COLUMN is_360 BOOLEAN DEFAULT FALSE", (err) => {
                        if (err) console.error("Error adding is_360 column:", err);
                        else console.log("✅ is_360 column added.");
                        process.exit();
                    });
                } else {
                    console.log("✅ is_360 column already exists.");
                    process.exit();
                }
            });
        }
    });
}
