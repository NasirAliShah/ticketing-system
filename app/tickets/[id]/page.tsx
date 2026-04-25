import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Ticket } from '@/lib/models/Ticket';
import { TicketActions } from '@/app/components/TicketActions';
import { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    await connectDB();
    const ticket = await Ticket.findById(params.id);

    if (!ticket) {
      return {
        title: 'Ticket Not Found',
        description: 'The requested ticket could not be found.',
      };
    }

    return {
      title: `${ticket.title} - Ticketing System`,
      description: ticket.description,
      openGraph: {
        title: ticket.title,
        description: ticket.description,
        type: 'article',
      },
    };
  } catch (error) {
    return {
      title: 'Ticket Not Found',
      description: 'The requested ticket could not be found.',
    };
  }
}

export default async function TicketDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  if (!session) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h1>
        <Link href="/auth/login" className="text-blue-600 hover:text-blue-800">
          Go to Login
        </Link>
      </div>
    );
  }

  try {
    await connectDB();
    const ticket = await Ticket.findById(params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!ticket) {
      return (
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Ticket Not Found</h1>
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
            Back to Dashboard
          </Link>
        </div>
      );
    }

    // Check permission: user can only see own tickets, agents/admins can see all
    const canView =
      userRole === 'admin' ||
      userRole === 'agent' ||
      ticket.createdBy._id.toString() === userId;

    if (!canView) {
      return (
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">You don't have permission to view this ticket</p>
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
            Back to Dashboard
          </Link>
        </div>
      );
    }

    const priorityColors: Record<string, string> = {
      High: 'bg-red-100 text-red-800',
      Med: 'bg-yellow-100 text-yellow-800',
      Low: 'bg-blue-100 text-blue-800',
    };

    const statusColors: Record<string, string> = {
      'Open': 'bg-yellow-100 text-yellow-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Resolved': 'bg-green-100 text-green-800',
      'Closed': 'bg-gray-100 text-gray-800',
    };

    return (
      <div>
        <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="card p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{ticket.title}</h1>
              <p className="text-gray-600">Ticket ID: {ticket._id.toString()}</p>
            </div>
            <TicketActions
              ticketId={ticket._id.toString()}
              userId={userId}
              userRole={userRole}
              createdById={ticket.createdBy._id.toString()}
              currentStatus={ticket.status}
              currentTitle={ticket.title}
              currentDescription={ticket.description}
              currentCategory={ticket.category}
              currentPriority={ticket.priority}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Status</p>
              <span className={`badge ${statusColors[ticket.status as keyof typeof statusColors]}`}>{ticket.status}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Priority</p>
              <span className={`badge ${priorityColors[ticket.priority as keyof typeof priorityColors]}`}>
                {ticket.priority}
              </span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Category</p>
              <span className="badge bg-purple-100 text-purple-800">{ticket.category}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Created</p>
              <p className="font-semibold text-gray-900">{new Date(ticket.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="border-t pt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
          </div>

          <div className="border-t mt-8 pt-8">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Created By</h3>
                <p className="text-gray-900">{ticket.createdBy?.name || 'Unknown'}</p>
                <p className="text-sm text-gray-600">{ticket.createdBy?.email}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Assigned To</h3>
                <p className="text-gray-900">{ticket.assignedTo?.name || 'Unassigned'}</p>
                {ticket.assignedTo && <p className="text-sm text-gray-600">{ticket.assignedTo.email}</p>}
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-8">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Created At</h3>
                <p className="text-gray-900">{new Date(ticket.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Last Updated</h3>
                <p className="text-gray-900">{new Date(ticket.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading ticket:', error);
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Ticket</h1>
        <p className="text-gray-600 mb-4">An error occurred while loading the ticket</p>
        <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
          Back to Dashboard
        </Link>
      </div>
    );
  }
}
