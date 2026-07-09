import jwt from "jsonwebtoken";
import db from "../configs/db.js";

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");

      // Determine table based on token type (if available) or try both
      // We added 'type' to token payload in routes
      const table = decoded.type === 'owner' ? 'owners' : 'users';

      const sql = `SELECT * FROM ${table} WHERE id = ?`;

      db.query(sql, [decoded.id], (err, result) => {
        if (err || result.length === 0) {
          return res.status(401).json({ message: "Not authorized, user not found" });
        }

        const user = result[0];
        const { password, ...userWithoutPassword } = user;
        req.user = userWithoutPassword;
        req.userType = decoded.type; // Attach type for convenience
        next();
      });

    } catch (error) {
      console.error("AUTH ERROR:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

export default protect;
