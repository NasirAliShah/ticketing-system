'use server';

import { connectDB } from '@/lib/db';
import { Ticket, TicketCategory, TicketPriority, TicketStatus } from '@/lib/models/Ticket';
import { User } from '@/lib/models/User';
import { revalidatePath, revalidateTag } from 'next/cache';
import {
  canCreateTicket,
  canReadTicket,
  canUpdateTicket,
  canDeleteTicket,
  canAssignTicket,
  PermissionError,
  AuthenticationError,
} from '@/lib/permissions';
import { Types } from 'mongoose';

export interface CreateTicketInput {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  category?: TicketCategory;
  priority?: TicketPriority;
  status?: TicketStatus;
  assignedTo?: string;
}

interface UserSession {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'agent' | 'user';
}

// Helper to get current user (in real app, use NextAuth.js)
async function getCurrentUser(): Promise<UserSession | null> {
  // TODO: Implement with NextAuth.js
  // For now, return null (will be implemented with auth)
  return null;
}

export async function createTicket(input: CreateTicketInput, userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!canCreateTicket({ userId, userRole: user.role })) {
      throw new PermissionError('You do not have permission to create tickets');
    }

    const ticket = await Ticket.create({
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: 'Open',
      createdBy: new Types.ObjectId(userId),
    });

    revalidatePath('/dashboard');
    revalidateTag('tickets');
    revalidateTag(`user-tickets-${userId}`);

    return {
      success: true,
      data: formatTicket(ticket),
    };
  } catch (error) {
    console.error('Error creating ticket:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create ticket',
    };
  }
}

export async function updateTicket(ticketId: string, input: UpdateTicketInput, userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return { success: false, error: 'Ticket not found' };
    }

    const canUpdate = canUpdateTicket({
      userId,
      userRole: user.role,
      ticketCreatedBy: ticket.createdBy.toString(),
      ticketAssignedTo: ticket.assignedTo?.toString(),
    });

    if (!canUpdate) {
      throw new PermissionError('You do not have permission to update this ticket');
    }

    // Only admins can assign tickets
    if (input.assignedTo && !canAssignTicket({ userId, userRole: user.role })) {
      throw new PermissionError('You do not have permission to assign tickets');
    }

    const updateData: Record<string, any> = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.category !== undefined) updateData.category = input.category;
    if (input.priority !== undefined) updateData.priority = input.priority;
    if (input.status !== undefined) {
      updateData.status = input.status;
      if (input.status === 'Resolved') {
        updateData.resolvedAt = new Date();
      }
      if (input.status === 'Closed') {
        updateData.closedAt = new Date();
      }
    }
    if (input.assignedTo !== undefined) {
      updateData.assignedTo = input.assignedTo ? new Types.ObjectId(input.assignedTo) : null;
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(ticketId, updateData, { new: true });

    revalidatePath('/dashboard');
    revalidateTag('tickets');
    revalidateTag(`user-tickets-${userId}`);
    revalidatePath(`/tickets/${ticketId}`);

    return {
      success: true,
      data: formatTicket(updatedTicket!),
    };
  } catch (error) {
    console.error('Error updating ticket:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update ticket',
    };
  }
}

export async function deleteTicket(ticketId: string, userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return { success: false, error: 'Ticket not found' };
    }

    if (!canDeleteTicket({ userId, userRole: user.role })) {
      throw new PermissionError('Only admins can delete tickets');
    }

    await Ticket.findByIdAndDelete(ticketId);

    revalidatePath('/dashboard');
    revalidateTag('tickets');
    revalidateTag(`user-tickets-${userId}`);

    return { success: true };
  } catch (error) {
    console.error('Error deleting ticket:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete ticket',
    };
  }
}

export async function getTickets(userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    let query: any = {};

    // Filter based on role
    if (user.role === 'user') {
      // Users see only their own tickets
      query.createdBy = new Types.ObjectId(userId);
    } else if (user.role === 'agent') {
      // Agents see all tickets
      // No filter needed
    } else if (user.role === 'admin') {
      // Admins see all tickets
      // No filter needed
    }

    const tickets = await Ticket.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    return tickets.map(formatTicket);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to fetch tickets');
  }
}

export async function getTicketById(ticketId: string, userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    const ticket = await Ticket.findById(ticketId)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!ticket) {
      return null;
    }

    const canRead = canReadTicket({
      userId,
      userRole: user.role,
      ticketCreatedBy: ticket.createdBy._id.toString(),
    });

    if (!canRead) {
      throw new PermissionError('You do not have permission to view this ticket');
    }

    return formatTicket(ticket);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to fetch ticket');
  }
}

export async function assignTicket(ticketId: string, agentId: string, userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!canAssignTicket({ userId, userRole: user.role })) {
      throw new PermissionError('You do not have permission to assign tickets');
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return { success: false, error: 'Ticket not found' };
    }

    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return { success: false, error: 'Invalid agent' };
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(
      ticketId,
      { assignedTo: new Types.ObjectId(agentId) },
      { new: true }
    ).populate('createdBy', 'name email').populate('assignedTo', 'name email');

    revalidatePath('/dashboard');
    revalidateTag('tickets');
    revalidatePath(`/tickets/${ticketId}`);

    return {
      success: true,
      data: formatTicket(updatedTicket!),
    };
  } catch (error) {
    console.error('Error assigning ticket:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to assign ticket',
    };
  }
}

// Helper function to format ticket response
function formatTicket(ticket: any) {
  return {
    id: ticket._id.toString(),
    title: ticket.title,
    description: ticket.description,
    category: ticket.category,
    priority: ticket.priority,
    status: ticket.status,
    createdBy: ticket.createdBy ? {
      id: ticket.createdBy._id?.toString() || ticket.createdBy.toString(),
      name: ticket.createdBy.name,
      email: ticket.createdBy.email,
    } : null,
    assignedTo: ticket.assignedTo ? {
      id: ticket.assignedTo._id?.toString() || ticket.assignedTo.toString(),
      name: ticket.assignedTo.name,
      email: ticket.assignedTo.email,
    } : null,
    tags: ticket.tags || [],
    attachments: ticket.attachments || [],
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    resolvedAt: ticket.resolvedAt,
    closedAt: ticket.closedAt,
  };
}
