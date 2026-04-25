import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CreateTicketForm } from '@/app/components/CreateTicketForm';
import { TicketFeed } from '@/app/components/TicketFeed';
import { Suspense } from 'react';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 mt-1">View and manage your support tickets</p>
        </div>
        <CreateTicketForm userId={userId} />
      </div>

      <Suspense fallback={<TicketFeedSkeleton />}>
        <TicketFeed userId={userId} />
      </Suspense>
    </div>
  );
}

function TicketFeedSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card p-6 animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4 w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded mb-4 w-full"></div>
          <div className="h-4 bg-gray-200 rounded mb-4 w-5/6"></div>
          <div className="flex gap-2">
            <div className="h-6 bg-gray-200 rounded w-20"></div>
            <div className="h-6 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
