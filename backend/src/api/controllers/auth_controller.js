import pool from '../../config/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

export const register = async (req, res, next) => {
  const { username, email, password, adminSecret } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // Check if user already exists
    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Assign role
    let role = 'student';
    if (adminSecret && adminSecret === process.env.ADMIN_SIGNUP_SECRET) {
      role = 'admin';
    }

    // Create new user
    const newUser = await pool.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING user_id, username, email, role',
      [username, email, password_hash, role]
    );

    const user = newUser.rows[0];
    
    // Respond with user info and token
    res.status(201).json({
      ...user,
      token: generateToken(user.user_id, user.role),
    });

  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  // ... (code to find user and match password is the same)
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // MODIFIED: Set cookie instead of sending token in JSON
    const token = generateToken(user.user_id, user.role);
    res.cookie('token', token, {
        httpOnly: true, // Makes the cookie inaccessible to client-side JS
        secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
        sameSite: 'strict', // Helps prevent CSRF attacks
        maxAge: 60 * 60 * 1000, // 1 hour, should match token expiry
    });

    // Send back user data without the token
    res.status(200).json({
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
    });

  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
    // This command tells the browser to clear the 'token' cookie
    res.clearCookie('token');
    res.status(200).json({ message: 'Logged out successfully' });
};