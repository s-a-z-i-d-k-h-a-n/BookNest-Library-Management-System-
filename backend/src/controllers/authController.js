const bcrypt = require("bcryptjs");
const pool = require("../src/config/db".replace("../src/", "../"));
const generateToken = require("../utils/generateToken");

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { full_name, username, email, password, phone, address } = req.body;

    if (!full_name || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, username, email, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email.trim(), username.trim()]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already registered.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Default role_id = 1 ('member')
    const [result] = await pool.query(
      `INSERT INTO users (full_name, username, email, password_hash, phone, address, role_id, status)
       VALUES (?, ?, ?, ?, ?, ?, 1, 'active')`,
      [
        full_name.trim(),
        username.trim(),
        email.trim().toLowerCase(),
        passwordHash,
        phone ? phone.trim() : null,
        address ? address.trim() : null,
      ]
    );

    const newUser = {
      id: result.insertId,
      full_name: full_name.trim(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
      role_name: "member",
      status: "active",
    };

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role_name,
        status: newUser.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body; // accepts email or username

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/username and password are required.",
      });
    }

    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.username, u.email, u.password_hash, u.phone, u.address, u.status, r.role_name
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ? OR u.username = ?
       LIMIT 1`,
      [identifier.trim(), identifier.trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    const user = rows[0];

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is suspended. Please contact an administrator.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role_name,
        status: user.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.username, u.email, u.phone, u.address, u.status, u.created_at, r.role_name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    res.json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { full_name, phone, address } = req.body;

    if (!full_name) {
      return res.status(400).json({
        success: false,
        message: "Full name is required.",
      });
    }

    await pool.query(
      "UPDATE users SET full_name = ?, phone = ?, address = ? WHERE id = ?",
      [
        full_name.trim(),
        phone ? phone.trim() : null,
        address ? address.trim() : null,
        req.user.id,
      ]
    );

    res.json({ success: true, message: "Profile updated successfully." });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, updateProfile };