const mongoose = require('mongoose');
const MongoUser = require('../models/User');
const MongoRoom = require('../models/Room');
const { LocalUser, LocalRoom, seedLocalAccounts, DATA_FILE } = require('./localModels');

let useLocalFallback = false;

const isLocalUri = (uri) =>
  uri.includes('127.0.0.1') || uri.includes('localhost');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview_codepad';
  const local = isLocalUri(uri);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: local ? 2000 : 8000,
    });
    useLocalFallback = false;
    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    if (!local || process.env.NODE_ENV === 'production') {
      console.error(`❌ MongoDB connection failed: ${error.message}`);
      console.error('💡 Tip: Check MONGODB_URI in backend/.env or make sure MongoDB is running.');
      process.exit(1);
    }

    useLocalFallback = true;
    console.warn('⚠️  Local MongoDB service not detected on 127.0.0.1:27017.');
    console.log(`💾 Using local JSON dev database: ${DATA_FILE}`);
    console.log('💡 Install MongoDB or set a MongoDB Atlas URI in backend/.env anytime to switch back.');
    await seedLocalAccounts();
  }
};

const getModels = () =>
  useLocalFallback
    ? { User: LocalUser, Room: LocalRoom, isLocalFallback: true }
    : { User: MongoUser, Room: MongoRoom, isLocalFallback: false };

module.exports = connectDB;
module.exports.getModels = getModels;
