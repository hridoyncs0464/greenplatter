const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// DB Connection
mongoose.connect('mongodb://localhost:27017/greenplatter', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Models
const User = require('./models/User');
const Dish = require('./models/Dish');
const Category = require('./models/Category');
const Order = require('./models/Order');
const Reservation = require('./models/Reservation');

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, phone, role: 'user' });
    await user.save();
    const token = jwt.sign({ userId: user._id }, 'secret');
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user._id }, 'secret');
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Dish Routes
app.get('/api/dishes', async (req, res) => {
  try {
    const dishes = await Dish.find().populate('category');
    res.json(dishes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/dishes/:id', async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id).populate('category');
    res.json(dish);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Category Routes
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Order Routes
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().populate('user').populate('items.dish');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/orders/my', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, 'secret');
    const orders = await Order.find({ user: decoded.userId }).populate('items.dish');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, 'secret');
    const order = new Order({
      user: decoded.userId,
      items: req.body.items,
      totalAmount: req.body.totalAmount,
    });
    await order.save();
    await order.populate('items.dish');
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reservation Routes
app.get('/api/reservations', async (req, res) => {
  try {
    const reservations = await Reservation.find().populate('user');
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/reservations/my', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, 'secret');
    const reservations = await Reservation.find({ user: decoded.userId });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/reservations', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, 'secret');
    const reservation = new Reservation({
      user: decoded.userId,
      name: req.body.name,
      phone: req.body.phone,
      guests: req.body.guests,
      date: req.body.date,
    });
    await reservation.save();
    res.status(201).json(reservation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});