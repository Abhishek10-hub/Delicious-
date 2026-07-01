const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect('mongodb://127.0.0.1:27017/deliciousDB')
    .then(() => console.log("Server Connected Successfully"))
    .catch(err => console.log("Error in Server", err));

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: { type: String, default: 'User' },
    joined: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);

const FoodSchema = new mongoose.Schema({
    name: String,
    price: Number,
    category: String,
    image: String
});
const Food = mongoose.model('Food', FoodSchema);

const OrderSchema = new mongoose.Schema({
    customer: { name: String, email: String },
    items: Array,
    total: Number,
    status: { type: String, default: 'Pending' },
    date: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', OrderSchema);

const MessageSchema = new mongoose.Schema({
    name: String,
    email: String,
    message: String,
    date: { type: Date, default: Date.now }
});
const Message = mongoose.model('Message', MessageSchema);

app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ msg: 'Email exists' });
        const role = email.includes('admin') ? 'Admin' : 'User';
        const newUser = new User({ name, email, password, role });
        await newUser.save();
        res.json({ msg: 'Signup Success' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || user.password !== password) return res.status(400).json({ msg: 'Invalid Credentials' });
        res.json({ msg: 'Login Success', user });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/admin/users', async (req, res) => {
    const users = await User.find().sort({ joined: -1 });
    res.json(users);
});
app.get('/api/admin/orders', async (req, res) => {
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
});

// Get orders for a specific user by email
app.get('/api/user/orders/:email', async (req, res) => {
    try {
        const orders = await Order.find({ 'customer.email': req.params.email }).sort({ date: -1 });
        res.json(orders);
    } catch (err) { res.status(500).json({ error: err.message }); }
});
app.get('/api/admin/all-food', async (req, res) => {
    const food = await Food.find();
    res.json(food);
});
app.get('/api/admin/messages', async (req, res) => {
    const msgs = await Message.find().sort({ date: -1 });
    res.json(msgs);
});

app.post('/api/admin/add-food', async (req, res) => {
    const newFood = new Food(req.body);
    await newFood.save();
    res.json(newFood);
});

app.post('/api/place-order', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.json({ msg: "Order Placed", id: newOrder._id });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/contact', async (req, res) => {
    const newMsg = new Message(req.body);
    await newMsg.save();
    res.json({ msg: 'Sent' });
});

app.delete('/api/admin/delete-food/:id', async (req, res) => {
    await Food.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
});


app.delete('/api/admin/delete-order/:id', async (req, res) => {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
});

app.delete('/api/admin/delete-user/:id', async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
});


app.delete('/api/admin/delete-message/:id', async (req, res) => {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
});

app.put('/api/admin/order-status/:id', async (req, res) => {
    const { status } = req.body;
    await Order.findByIdAndUpdate(req.params.id, { status });
    res.json({ msg: "Status Updated" });
});

app.listen(PORT, () => {
    console.log(`Delicious Food Server running at http://localhost:${PORT}`);
});