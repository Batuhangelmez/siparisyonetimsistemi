const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a product name']
    },
    description: {
        type: String,
        required: [true, 'Please provide a product description']
    },
    price: {
        type: Number,
        required: [true, 'Please provide a product price']
    },
    stock: {
        type: Number,
        required: [true, 'Please provide a stock quantity'],
        default: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
