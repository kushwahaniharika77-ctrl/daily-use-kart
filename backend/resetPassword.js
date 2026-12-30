
import "dotenv/config";
import bcrypt from "bcrypt";
import db from "./src/config/db.js";

const resetPassword = async () => {
  try {
    const email = "ganesh@gmail.com";
    const newPassword = "Ganesh@123";

    const [users] = await db.query(
      "SELECT id FROM users WHERE email = ? AND role = 'admin'",
      [email]
    );

    if (users.length === 0) {
      console.log("Admin user nahi mila.");
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      "UPDATE users SET password = ? WHERE email = ?",
      [hashedPassword, email]
    );

    console.log("Ganesh Admin password successfully reset.");

    const [rows] = await db.query(
      "SELECT password FROM users WHERE email = ?",
      [email]
    );

    const isValid = await bcrypt.compare(
      newPassword,
      rows[0].password
    );

    console.log("Password Match:", isValid);

  } catch (error) {
    console.error("Password reset failed:", error.message);
  } finally {
    await db.end();
  }
};

resetPassword();
