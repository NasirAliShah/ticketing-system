import { UserRole } from './models/User';
import { Types } from 'mongoose';

export interface PermissionContext {
  userId: string;
  userRole: UserRole;
  ticketCreatedBy?: string;
  ticketAssignedTo?: string;
}

export class PermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermissionError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

// Permission matrix
const permissions: Record<UserRole, Set<string>> = {
  admin: new Set([
    'create_ticket',
    'read_own_ticket',
    'read_all_tickets',
    'update_own_ticket',
    'update_any_ticket',
    'delete_ticket',
    'assign_ticket',
    'manage_users',
    'view_analytics',
  ]),
  agent: new Set([
    'create_ticket',
    'read_own_ticket',
    'read_all_tickets',
    'update_own_ticket',
    'update_assigned_ticket',
    'assign_ticket',
    'view_analytics',
  ]),
  user: new Set([
    'create_ticket',
    'read_own_ticket',
    'update_own_ticket',
  ]),
};

export function hasPermission(role: UserRole, action: string): boolean {
  return permissions[role]?.has(action) ?? false;
}

export function canCreateTicket(context: PermissionContext): boolean {
  return hasPermission(context.userRole, 'create_ticket');
}

export function canReadTicket(context: PermissionContext): boolean {
  if (!context.ticketCreatedBy) {
    return hasPermission(context.userRole, 'read_all_tickets');
  }

  // Admin and agents can read all
  if (context.userRole === 'admin' || context.userRole === 'agent') {
    return hasPermission(context.userRole, 'read_all_tickets');
  }

  // Users can only read their own
  return context.userId === context.ticketCreatedBy;
}

export function canUpdateTicket(context: PermissionContext): boolean {
  // Admin can update any ticket
  if (context.userRole === 'admin') {
    return hasPermission(context.userRole, 'update_any_ticket');
  }

  // Agent can update assigned tickets
  if (context.userRole === 'agent') {
    return (
      hasPermission(context.userRole, 'update_assigned_ticket') &&
      context.userId === context.ticketAssignedTo
    );
  }

  // User can update own tickets
  if (context.userRole === 'user') {
    return context.userId === context.ticketCreatedBy;
  }

  return false;
}

export function canDeleteTicket(context: PermissionContext): boolean {
  return context.userRole === 'admin' && hasPermission(context.userRole, 'delete_ticket');
}

export function canAssignTicket(context: PermissionContext): boolean {
  return hasPermission(context.userRole, 'assign_ticket');
}

export function canManageUsers(context: PermissionContext): boolean {
  return context.userRole === 'admin' && hasPermission(context.userRole, 'manage_users');
}

export function canViewAnalytics(context: PermissionContext): boolean {
  return hasPermission(context.userRole, 'view_analytics');
}
