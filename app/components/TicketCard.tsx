import { ITicket } from '@/lib/models/Ticket';
import { AlertCircle, CheckCircle, Zap } from 'lucide-react';
import Link from 'next/link';

interface TicketCardProps {
  ticket: {
    id: string;
    title: string;
    description: string;
    category: string;
    priority: string;
    status: string;
    createdAt: Date;
  };
}

export function TicketCard({ ticket }: TicketCardProps) {
  const priorityColors: Record<string, string> = {
    High: 'badge-danger',
    Med: 'badge-warning',
    Low: 'badge-info',
  };

  const statusIcon = ticket.status === 'Resolved' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />;
  const statusColor = ticket.status === 'Resolved' ? 'badge-success' : 'badge-warning';

  const categoryIcons: Record<string, React.ReactNode> = {
    Hardware: <Zap className="w-4 h-4" />,
    Software: <AlertCircle className="w-4 h-4" />,
    Access: <CheckCircle className="w-4 h-4" />,
  };

  return (
    <Link href={`/tickets/${ticket.id}`}>
      <div className="card p-6 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
              {ticket.title}
            </h3>
            <p className="text-gray-600 text-sm line-clamp-2">
              {ticket.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`badge ${priorityColors[ticket.priority as keyof typeof priorityColors]}`}>
            {ticket.priority} Priority
          </span>
          <span className={`badge ${statusColor} flex items-center gap-1`}>
            {statusIcon}
            {ticket.status}
          </span>
          <span className="badge bg-purple-100 text-purple-800 flex items-center gap-1">
            {categoryIcons[ticket.category as keyof typeof categoryIcons]}
            {ticket.category}
          </span>
        </div>

        <div className="text-xs text-gray-500">
          Created {new Date(ticket.createdAt).toLocaleDateString()}
        </div>
      </div>
    </Link>
  );
}
