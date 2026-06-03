"use client";
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  return (
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Setup Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Setup</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Configure your system settings including suppliers, items, customers, and more.</p>
            <button
              onClick={() => router.push('/setup/supplier')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Manage Setup →
            </button>
          </div>
        </div>

        {/* Transaction Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Transactions</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Manage sales, purchases, and returns in one place.</p>
            <button
              onClick={() => router.push('/transaction/sale')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View Transactions →
            </button>
          </div>
        </div>

        {/* Accounts Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Accounts</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Handle cash and bank transactions with ease.</p>
            <button
              onClick={() => router.push('/accounts/cash-payment')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Manage Accounts →
            </button>
          </div>
        </div>

        {/* Reports Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Reports</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Access detailed reports and analytics.</p>
            <button
              onClick={() => router.push('/reports/item-ledger')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View Reports →
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => router.push('/transaction/sale')}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
            >
              New Sale
            </button>
            <button
              onClick={() => router.push('/transaction/purchase')}
              className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm"
            >
              New Purchase
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
