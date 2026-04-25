'use client';

import { updateTicket, deleteTicket } from '@/app/actions/ticketActions';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Edit2, Trash2, Loader } from 'lucide-react';

interface TicketActionsProps {
  ticketId: string;
  userId: string;
  userRole: string;
  createdById: string;
  currentStatus: string;
  currentTitle: string;
  currentDescription: string;
  currentCategory: string;
  currentPriority: string;
}

export function TicketActions({
  ticketId,
  userId,
  userRole,
  createdById,
  currentStatus,
  currentTitle,
  currentDescription,
  currentCategory,
  currentPriority,
}: TicketActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    title: currentTitle,
    description: currentDescription,
    category: currentCategory,
    priority: currentPriority,
  });

  const canEdit = userRole === 'admin' || createdById === userId;
  const canDelete = userRole === 'admin';

  const handleStatusChange = async () => {
    setIsLoading(true);
    try {
      const statusFlow = {
        'Open': 'In Progress',
        'In Progress': 'Resolved',
        'Resolved': 'Closed',
        'Closed': 'Open',
      };

      const newStatus = statusFlow[currentStatus as keyof typeof statusFlow] || 'Open';

      const result = await updateTicket(
        ticketId,
        { status: newStatus as any },
        userId
      );

      if (result.success) {
        router.refresh();
      } else {
        alert(result.error || 'Failed to update status');
      }
    } catch (err) {
      alert('Error updating status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async () => {
    setIsLoading(true);
    try {
      const result = await updateTicket(
        ticketId,
        {
          title: editData.title,
          description: editData.description,
          category: editData.category as any,
          priority: editData.priority as any,
        },
        userId
      );

      if (result.success) {
        setShowEditModal(false);
        router.refresh();
      } else {
        alert(result.error || 'Failed to update ticket');
      }
    } catch (err) {
      alert('Error updating ticket');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    try {
      const result = await deleteTicket(ticketId, userId);

      if (result.success) {
        router.push('/dashboard');
      } else {
        alert(result.error || 'Failed to delete ticket');
      }
    } catch (err) {
      alert('Error deleting ticket');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        {/* Update Status Button */}
        <button
          onClick={handleStatusChange}
          disabled={isLoading}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          {isLoading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Updating...
            </>
          ) : (
            <>
              Update Status
            </>
          )}
        </button>

        {/* Edit Button */}
        {canEdit && (
          <button
            onClick={() => setShowEditModal(true)}
            disabled={isLoading}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        )}

        {/* Delete Button */}
        {canDelete && (
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Ticket</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={editData.category}
                  onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Hardware">Hardware</option>
                  <option value="Software">Software</option>
                  <option value="Access">Access</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={editData.priority}
                  onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Med">Med</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={handleEdit}
                  disabled={isLoading}
                  className="flex-1 btn-primary"
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  disabled={isLoading}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
