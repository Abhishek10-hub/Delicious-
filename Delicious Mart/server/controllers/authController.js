const User = require('../models/User');

// Register
exports.register = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        const user = await User.create({ name, email, password, phone });
        res.json(user);
    } catch (err) { res.status(400).json({ error: "User already exists" }); }
};

// Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email, password }); // Simple check
        if (user) res.json(user);
        else res.status(400).json({ error: "Invalid Credentials" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// Get All Users (Admin)
exports.getAllUsers = async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
};