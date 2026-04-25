import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';

async function seed() {
  try {
    await connectDB();

    // Clear existing users
    await User.deleteMany({});

    // Create demo users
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

    console.log('✅ Seed completed successfully!');
    console.log('Created users:');
    users.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
