#!/bin/bash

echo "🚀 Setting up Ticketing System..."

# Create .env.local file
cat > .env.local << 'EOF'
MONGODB_URI=mongodb://localhost:27017/ticketing-system
NEXTAUTH_SECRET=your-super-secret-key-change-in-production-12345
NEXTAUTH_URL=http://localhost:3000
EOF

echo "✅ .env.local created"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Make sure MongoDB is running: mongod"
echo "2. Seed demo users: npm run seed"
echo "3. Start dev server: npm run dev"
echo "4. Visit http://localhost:3000"
echo ""
echo "Demo credentials:"
echo "  Admin: admin@example.com / password123"
echo "  Agent: agent@example.com / password123"
echo "  User: user@example.com / password123"
