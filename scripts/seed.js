const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ticketing-system';

// User Schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'agent', 'user'],
    default: 'user',
  },
  department: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

async function seed() {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('🗑️  Clearing existing users...');
    await User.deleteMany({});

    console.log('👥 Creating demo users...');
    const users = await User.create([
      {
        email: 'admin@example.com',
        password: 'password123',
        name: 'Admin User',
        role: 'admin',
        isActive: true,
      },
      {
        email: 'agent@example.com',
        password: 'password123',
        name: 'Support Agent',
        role: 'agent',
        department: 'Support',
        isActive: true,
      },
      {
        email: 'user@example.com',
        password: 'password123',
        name: 'Regular User',
        role: 'user',
        isActive: true,
      },
    ]);

    console.log('\n✅ Seed completed successfully!\n');
    console.log('📝 Created users:');
    users.forEach((user) => {
      console.log(`  • ${user.email} (${user.role})`);
    });

    console.log('\n🔑 Demo Credentials:');
    console.log('  Admin:  admin@example.com / password123');
    console.log('  Agent:  agent@example.com / password123');
    console.log('  User:   user@example.com / password123');

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
