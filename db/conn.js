const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/order-stock-db';

        console.log(`Attempting to connect to MongoDB at ${uri}...`);
        await mongoose.connect(uri);
        console.log('MongoDB connection successful');

    } catch (error) {
        console.log('Could not connect to provided MongoDB URI. Falling back to in-memory MongoDB for demo/testing...');
        console.log(`Reason: ${error.message}`);

        try {
            const mongod = await MongoMemoryServer.create();
            const uri = mongod.getUri();
            await mongoose.connect(uri);
            console.log(`Fallback: In-memory MongoDB started and connected at ${uri}`);
            console.log('NOTE: Data will be lost when the server stops. Set a valid MONGO_URI in .env for persistence.');
        } catch (fallbackError) {
            console.error('Critical: Could not start fallback MongoDB:', fallbackError.message);
            process.exit(1);
        }
    }
};

module.exports = connectDB;
