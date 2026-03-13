import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AlertTriangle, CreditCard, MapPin, Clock } from 'lucide-react';

export default function MyFines() {
  const [fines, setFines] = useState([]);

  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('/api/fines', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFines(data);
    } catch (error) {
      console.error('Error fetching fines:', error);
    }
  };

  const handlePayFine = async (fineId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('/api/payments/orders', {
        transactionType: 'fine',
        referenceId: fineId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (data.provider === 'mock') {
        toast.success('Fine paid successfully!');
      } else {
        toast.success('Payment order created. Complete provider payment to settle fine.');
      }

      fetchFines();
    } catch (error) {
      toast.error('Payment failed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'paid': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const pendingFines = fines.filter(f => f.status === 'pending');
  const paidFines = fines.filter(f => f.status === 'paid');
  const totalPending = pendingFines.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-2">My Fines</h2>
        <p className="text-gray-600">View and pay your parking violations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-yellow-50 rounded-lg shadow p-6">
          <p className="text-yellow-600 text-sm">Pending Fines</p>
          <p className="text-3xl font-bold text-yellow-700">{pendingFines.length}</p>
        </div>
        <div className="bg-red-50 rounded-lg shadow p-6">
          <p className="text-red-600 text-sm">Total Amount Due</p>
          <p className="text-3xl font-bold text-red-700">₹{totalPending}</p>
        </div>
        <div className="bg-green-50 rounded-lg shadow p-6">
          <p className="text-green-600 text-sm">Paid Fines</p>
          <p className="text-3xl font-bold text-green-700">{paidFines.length}</p>
        </div>
      </div>

      {pendingFines.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4 text-red-600">Pending Fines - Action Required</h3>
          <div className="space-y-4">
            {pendingFines.map((fine) => (
              <div key={fine._id} className="border-2 border-red-200 rounded-lg p-6 bg-red-50">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <AlertTriangle className="w-8 h-8 text-red-500 mr-3" />
                    <div>
                      <h4 className="text-lg font-bold">{fine.fineId}</h4>
                      <p className="text-sm text-gray-600">{fine.violationType.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-red-600">₹{fine.amount}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-gray-400 mr-2 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Location</p>
                      <p className="font-medium">{fine.location?.name || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <Clock className="w-5 h-5 text-gray-400 mr-2 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Issued On</p>
                      <p className="font-medium">{new Date(fine.issuedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <p className="text-sm text-gray-600">Vehicle: <span className="font-semibold">{fine.vehicleNumber}</span></p>
                    {fine.warningIssued && (
                      <p className="text-xs text-orange-600 mt-1">⚠️ Warning issued - Pay within 5 minutes to avoid penalty</p>
                    )}
                  </div>
                  <button
                    onClick={() => handlePayFine(fine._id)}
                    className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {paidFines.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4 text-green-600">Payment History</h3>
          <div className="space-y-3">
            {paidFines.map((fine) => (
              <div key={fine._id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{fine.fineId}</p>
                    <p className="text-sm text-gray-600">{fine.violationType.replace('_', ' ')}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Paid on {new Date(fine.paidAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">₹{fine.amount}</p>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                      Paid
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {fines.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No fines found</p>
          <p className="text-sm text-green-600 mt-2">You're a responsible driver! 🎉</p>
        </div>
      )}
    </div>
  );
}
