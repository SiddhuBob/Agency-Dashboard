// controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const jwtSecret = process.env.JWT_SECRET || 'default_secret';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1d';

exports.login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

  User.findByEmail(email, (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error', err });
    if (!results.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = results[0]; // includes password
    bcrypt.compare(password, user.password, (err, same) => {
      if (err) return res.status(500).json({ message: 'Error checking password', err });
      if (!same) return res.status(401).json({ message: 'Invalid credentials' });

      const payload = {
        id: user.id,
        email: user.email,
        type: user.type
      };

      const token = jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });

      // don't send password back
      delete user.password;
      res.json({ message: 'Login successful', token, user: { id: user.id, email: user.email, name: user.name, type: user.type } });
    });
  });
};
