const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB connection by using Mongoose from Line recommneded by Copilot
// const connectDB = async () => {
//     try {
//         await mongoose.connect(process.env.MONGODB_URI, {
//             useNewUrlParser: true,
//             useUnifiedTopology: true,
//         });
//         console.log('MongoDB connected successfully');
//     } catch (err) {
//         console.error('MongoDB connection error:', err);
//         process.exit(1);
//     }
// };

// module.exports = connectDB;

// Youtube video Course from Net Ninja Course
const connectDB = async () => {
    try {
        mongoose.set('strictQuery', false);
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB connected successfully to: ${conn.connection.host}`);
    } catch (err) {
        console.error('MongoDB connection error:', err);
        // process.exit(1);
    }
}

module.exports = connectDB;