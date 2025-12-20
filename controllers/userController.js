// controllers/userController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
const jwtSecret = process.env.JWT_SECRET || 'your_jwt_secret';

// --------------------- CREATE USER / REGISTER ---------------------
exports.createUser = async (req, res) => {
  try {
    const { type, name, email, phone, password } = req.body;

    if (!type || !name || !email || !password) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    // Generate full image URL
    let image = null;
    if (req.file) {
      image = `/uploads/users/${req.file.filename}`;
    }

    // Check email exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Save user to DB
    const userData = { type, name, email, phone, password: hashedPassword, image };
    const result = await User.create(userData);

    const newUserId = result.insertId;

    // JWT Token
    const token = jwt.sign({ id: newUserId, type }, jwtSecret, { expiresIn: '1d' });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: newUserId,
        type,
        name,
        email,
        phone,
        image
      },
      token
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};



// --------------------- GET ALL USERS ---------------------
// controllers/userController.js
exports.getUsers = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = req.query.search || "";
  const type = req.query.type || "";

  console.log("Received:", { page, limit, search, type });

  const users = await User.findAll({ page, limit, search, type });
  const total = await User.countAll({ search, type });

  res.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    data: users
  });
};



// --------------------- GET USER BY ID ---------------------
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// --------------------- UPDATE USER ---------------------
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, name, email, phone, password } = req.body;

    // Build data object dynamically
    const data = {};

    if (type) data.type = type;
    if (name) data.name = name;
    if (email) data.email = email;
    if (phone) data.phone = phone;

    if (password) {
      data.password = await bcrypt.hash(password, saltRounds);
    }

    // If file uploaded, set image path
    if (req.file) {
      data.image = `/uploads/users/${req.file.filename}`;
    }

    await User.update(id, data);

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// --------------------- DELETE USER ---------------------
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.delete(id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// --------------------- LOGIN USER ---------------------
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findByEmail(email);
    if (!user)
      return res.status(401).json({ message: 'Invalid credentials' });

    // Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: 'Invalid credentials' });

    // Create JWT
    const token = jwt.sign(
      { id: user.id, type: user.type },
      jwtSecret,
      // { expiresIn: '1d' }
    );

    // Return cleaned user (no password)
    const safeUser = {
      id: user.id,
      type: user.type,
      name: user.name,
      email: user.email,
      phone: user.phone
    };

    res.json({
      message: 'Login successful',
      user: safeUser,
      token
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

