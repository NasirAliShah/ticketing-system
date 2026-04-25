'use client';

import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { LogOut, User, Settings } from 'lucide-react';
import { Session } from 'next-auth';

interface DashboardHeaderProps {
  user?: Session['user'];
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container flex items-center justify-between py-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">🎫</span>
          <h1 className="text-xl font-bold text-gray-900">Ticketing System</h1>
        </Link>

        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-700 hover:text-gray-900 font-medium">
              Dashboard
            </Link>
            <Link href="/tickets" className="text-gray-700 hover:text-gray-900 font-medium">
              Tickets
            </Link>
            {user?.role === 'admin' && (
              <Link href="/admin" className="text-gray-700 hover:text-gray-900 font-medium">
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{(user as any)?.role}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/auth/login' })}
              className="p-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
