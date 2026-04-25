import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { UserManagement } from '@/app/components/admin/UserManagement';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  const userRole = (session?.user as any)?.role;

  if (!session || userRole !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Admin Panel</h2>
        <p className="text-gray-600 mt-1">Manage users, roles, and system settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="card p-6">
          <p className="text-sm text-gray-600 mb-1">Total Users</p>
          <p className="text-3xl font-bold text-gray-900">-</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600 mb-1">Admins</p>
          <p className="text-3xl font-bold text-gray-900">-</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600 mb-1">Agents</p>
          <p className="text-3xl font-bold text-gray-900">-</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600 mb-1">Regular Users</p>
          <p className="text-3xl font-bold text-gray-900">-</p>
        </div>
      </div>

      <UserManagement adminId={(session?.user as any)?.id} />
    </div>
  );
}
