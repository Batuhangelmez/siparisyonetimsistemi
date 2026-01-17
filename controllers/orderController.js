const Order = require('../db/orderModel');
const Product = require('../db/productModel');
const User = require('../db/userModel');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private (Admin)
const getOrders = async (req, res, next) => {
    try {
        const orders = await Order.find().populate('user', 'name email').populate('product', 'name price');
        res.status(200).json(orders);
    } catch (error) {
        res.status(500);
        next(error);
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email').populate('product', 'name price');
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }
        res.status(200).json(order);
    } catch (error) {
        if (error.kind === 'ObjectId') {
            res.status(404);
            next(new Error('Order not found'));
        } else {
            res.status(500);
            next(error);
        }
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
    try {
        const { userId, productId, quantity } = req.body;

        if (!userId || !productId || !quantity) {
            res.status(400);
            throw new Error('Please include userId, productId, and quantity');
        }

        const product = await Product.findById(productId);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        // BUSINESS RULE 1: Stok yetersizse sipariş oluşturulamaz
        if (product.stock < quantity) {
            res.status(400);
            throw new Error(`Insufficient stock. Available: ${product.stock}`);
        }

        const user = await User.findById(userId);
        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const totalPrice = product.price * quantity;

        const order = await Order.create({
            user: userId,
            product: productId,
            quantity: quantity,
            totalPrice: totalPrice
        });

        // Decrease stock (Optional logic but good for consistency)
        product.stock -= quantity;
        await product.save();

        res.status(201).json(order);
    } catch (error) {
        res.status(400);
        next(error);
    }
};

// @desc    Update order (e.g. status)
// @route   PUT /api/orders/:id
// @access  Private
const updateOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        const updatedOrder = await Order.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json(updatedOrder);
    } catch (error) {
        res.status(400);
        next(error);
    }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private
const deleteOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        // BUSINESS RULE 2: Teslim edilmiş (completed) sipariş silinemez
        if (order.status === 'completed') {
            res.status(400); // or 403 Forbidden
            throw new Error('Cannot delete a completed order');
        }

        await order.deleteOne();

        res.status(200).json({ id: req.params.id, message: 'Order removed' });
    } catch (error) {
        res.status(400); // Catch validation errors or manual throws
        next(error);
    }
};

module.exports = {
    getOrders,
    getOrder,
    createOrder,
    updateOrder,
    deleteOrder
};
