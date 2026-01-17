const Product = require('../db/productModel');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500);
        next(error);
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }
        res.status(200).json(product);
    } catch (error) {
        if (error.kind === 'ObjectId') {
            res.status(404);
            next(new Error('Product not found'));
        } else {
            res.status(500);
            next(error);
        }
    }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Admin) - simplified to Public for this demo
const createProduct = async (req, res, next) => {
    try {
        if (!req.body.name || !req.body.price) {
            res.status(400);
            throw new Error('Please include name and price');
        }

        const product = await Product.create({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            stock: req.body.stock
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(400);
        next(error);
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin)
const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json(updatedProduct);
    } catch (error) {
        res.status(400);
        next(error);
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin)
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        await product.deleteOne();

        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(400);
        next(error);
    }
};

module.exports = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
};
