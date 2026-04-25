'use client';

import { updateTicket } from '@/app/actions/ticketActions';
import { useState } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface StatusToggleProps {
  ticketId: string;
  currentStatus: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  userId: string;
}

export function StatusToggle({ ticketId, currentStatus, userId }: StatusToggleProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      const newStatus = currentStatus === 'Open' ? 'In Progress' : currentStatus === 'In Progress' ? 'Resolved' : 'Closed';
      await updateTicket(ticketId, { status: newStatus }, userId);
    } finally {
      setIsLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    'Open': 'bg-yellow-500 hover:bg-yellow-600',
    'In Progress': 'bg-blue-500 hover:bg-blue-600',
    'Resolved': 'bg-green-500 hover:bg-green-600',
    'Closed': 'bg-gray-500 hover:bg-gray-600',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    'Open': <AlertCircle className="w-5 h-5" />,
    'In Progress': <AlertCircle className="w-5 h-5" />,
    'Resolved': <CheckCircle className="w-5 h-5" />,
    'Closed': <CheckCircle className="w-5 h-5" />,
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`btn flex items-center gap-2 text-white ${statusColors[currentStatus]} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {statusIcons[currentStatus]}
      {currentStatus}
    </button>
  );
}
