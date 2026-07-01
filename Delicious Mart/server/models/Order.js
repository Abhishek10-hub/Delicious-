const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    customerName: String,
    userEmail: String,
    items: Array,
    totalAmount: Number,
    address: String,
    paymentMethod: String,
    status: { type: String, default: 'Placed' },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);