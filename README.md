# High-Performance Ticketing System

A modern, production-ready ticketing system built with **Next.js 14+**, **MongoDB**, **Tailwind CSS**, and **Lucide React**. This project demonstrates advanced Next.js internals including Server Components, Streaming, Suspense, Server Actions, Cache Invalidation, and Dynamic Metadata generation.

## 🚀 Features

### Core Architecture
- **Server Components**: All data fetching happens in Server Components for optimal performance
- **Client Boundary**: Minimal Client Components (Status Toggle, Create Form) to demonstrate `'use client'` boundary
- **Streaming & Suspense**: Dashboard uses `<Suspense>` boundaries with skeleton loading states
- **Server Actions**: Create and update tickets with automatic cache invalidation
- **Dynamic Metadata**: SEO-optimized ticket detail pages with `generateMetadata`
- **Error Handling**: Graceful error boundaries with `error.tsx`
- **Loading States**: Streaming UI with `loading.tsx` skeleton screens

### Database
- **MongoDB/Mongoose**: Fully typed Mongoose models with validation
- **Serverless-Ready**: Connection pooling with caching for serverless environments
- **Schema Validation**: Strict TypeScript interfaces with Mongoose validation

### UI/UX
- **Tailwind CSS**: Modern, responsive design with utility-first styling
- **Lucide React**: Beautiful, lightweight SVG icons
- **Responsive Grid**: Mobile-first responsive layout
- **Status Indicators**: Visual feedback for ticket status and priority
- **Modal Forms**: Smooth modal-based ticket creation

## 📁 Project Structure

```
ticketing-system/
├── app/
│   ├── actions/
│   │   └── ticketActions.ts          # Server Actions for CRUD operations
│   ├── components/
│   │   ├── CreateTicketForm.tsx      # Client Component: Ticket creation modal
│   │   ├── StatusToggle.tsx          # Client Component: Status toggle button
│   │   ├── TicketCard.tsx            # Server Component: Ticket card display
│   │   └── TicketFeed.tsx            # Server Component: Ticket list with Suspense
│   ├── tickets/
│   │   └── [id]/
│   │       └── page.tsx              # Dynamic ticket detail page with metadata
│   ├── error.tsx                     # Error boundary component
│   ├── layout.tsx                    # Root layout with header/footer
│   ├── loading.tsx                   # Streaming skeleton loader
│   ├── not-found.tsx                 # 404 page
│   ├── page.tsx                      # Dashboard with Suspense
│   └── globals.css                   # Global Tailwind styles
├── lib/
│   ├── db.ts                         # MongoDB connection with serverless caching
│   └── models/
│       └── Ticket.ts                 # Mongoose Ticket model with schema
├── package.json                      # Dependencies and scripts
├── tsconfig.json                     # TypeScript strict configuration
├── tailwind.config.ts                # Tailwind CSS configuration
├── postcss.config.js                 # PostCSS configuration
├── next.config.js                    # Next.js configuration
├── .env.example                      # Environment variables template
└── README.md                         # This file
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14+ (App Router) |
| **Runtime** | Node.js |
| **Database** | MongoDB + Mongoose |
| **Styling** | Tailwind CSS 3.4+ |
| **Icons** | Lucide React |
| **Language** | TypeScript 5.3+ |
| **Package Manager** | npm |

## 📋 Database Schema

### Ticket Model

```typescript
interface ITicket {
  _id: ObjectId;
  title: string;              // Max 100 characters
  description: string;        // Max 1000 characters
  category: 'Hardware' | 'Software' | 'Access';
  priority: 'Low' | 'Med' | 'High';
  status: 'Open' | 'Resolved';
  createdAt: Date;
  updatedAt: Date;
}
```

## 🔑 Key Next.js 14+ Concepts Demonstrated

### 1. Server vs. Client Boundary
- **Server Components** (default): `TicketFeed`, `TicketCard`, `page.tsx`
- **Client Components**: `CreateTicketForm`, `StatusToggle` (marked with `'use client'`)
- Demonstrates optimal data fetching in Server Components

### 2. Streaming & Suspense
```typescript
<Suspense fallback={<TicketFeedSkeleton />}>
  <TicketFeed />
</Suspense>
```
- Dashboard streams UI while database query is pending
- Skeleton loader provides visual feedback
- `loading.tsx` provides automatic streaming for the entire page

### 3. Server Actions & Cache Invalidation
```typescript
'use server';

export async function createTicket(input: CreateTicketInput) {
  // ... create ticket
  revalidatePath('/');           // Revalidate dashboard
  revalidateTag('tickets');      // Revalidate by tag
}
```
- Server Actions handle form submissions securely
- `revalidatePath()` and `revalidateTag()` update Next.js Data Cache
- No page refresh needed—cache is automatically invalidated

### 4. Dynamic Metadata
```typescript
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const ticket = await getTicketById(params.id);
  return {
    title: `${ticket.title} - Ticketing System`,
    description: ticket.description,
    openGraph: { ... }
  };
}
```
- SEO-optimized per-page metadata
- Fetches data server-side for accurate titles/descriptions

### 5. Error Handling
- `error.tsx`: Catches and displays errors gracefully
- `not-found.tsx`: Handles 404 scenarios
- Database connection errors are caught and displayed

### 6. Database Connection Caching
```typescript
// lib/db.ts
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}
```
- Reuses MongoDB connection across serverless function invocations
- Prevents connection pool exhaustion
- Critical for serverless environments (Vercel, AWS Lambda)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MongoDB instance (local or Atlas)

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
```bash
cp .env.example .env.local
# Edit .env.local with your MongoDB URI
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open in browser**:
```
http://localhost:3000
```

## 📝 Usage

### Create a Ticket
1. Click "New Ticket" button on dashboard
2. Fill in title, description, category, and priority
3. Submit form
4. Dashboard automatically refreshes via cache invalidation

### View Ticket Details
1. Click on any ticket card
2. View full details with metadata
3. Toggle status between "Open" and "Resolved"

### Update Ticket Status
1. Navigate to ticket detail page
2. Click status button to toggle between Open/Resolved
3. Page automatically updates via Server Action

## 🔄 Data Flow

```
User Action (Create/Update)
    ↓
Client Component (CreateTicketForm/StatusToggle)
    ↓
Server Action (createTicket/updateTicketStatus)
    ↓
MongoDB (Mongoose Model)
    ↓
Cache Invalidation (revalidatePath/revalidateTag)
    ↓
Server Component Re-render
    ↓
Updated UI
```

## 📊 Performance Optimizations

1. **Server-Side Rendering**: All data fetching in Server Components
2. **Streaming**: Suspense boundaries enable progressive UI rendering
3. **Connection Pooling**: MongoDB connection reuse in serverless
4. **Image Optimization**: Lucide icons are lightweight SVGs
5. **CSS Optimization**: Tailwind purges unused styles
6. **Cache Invalidation**: Precise cache updates without full page refresh

## 🧪 Testing

To test the application:

1. **Create tickets**: Use the form to create multiple tickets
2. **Filter by status**: Navigate to detail pages
3. **Toggle status**: Update ticket status and verify cache invalidation
4. **Error handling**: Disconnect MongoDB to test error boundary
5. **Metadata**: Check page source for SEO tags on detail pages

## 🔐 Security Features

- **Server Actions**: Form submissions handled securely server-side
- **Type Safety**: Strict TypeScript interfaces prevent runtime errors
- **Validation**: Mongoose schema validation on all inputs
- **Error Boundaries**: Sensitive errors hidden from users

## 📚 Learning Resources

- [Next.js 14 Documentation](https://nextjs.org/docs)
- [Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [Suspense & Streaming](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming)
- [MongoDB Mongoose](https://mongoosejs.com/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)

## 🚢 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Add `MONGODB_URI` environment variable
4. Deploy

### Self-Hosted
1. Build: `npm run build`
2. Start: `npm start`
3. Ensure MongoDB is accessible
4. Configure `MONGODB_URI` environment variable

## 📄 License

MIT
