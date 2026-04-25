import { getTickets } from '@/app/actions/ticketActions';
import { TicketCard } from './TicketCard';

interface TicketFeedProps {
  userId: string;
}

export async function TicketFeed({ userId }: TicketFeedProps) {
  let tickets: any[] = [];
  
  try {
    tickets = await getTickets(userId);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    tickets = [];
  }

  if (tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No tickets yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} />
      ))}
    </div>
  );
}
