import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ParkingCircle, MapPin, IndianRupee, Camera, AlertTriangle, Shield, CheckCircle } from 'lucide-react';

export default function ParkingManagement() {
  const [spots, setSpots] = useState([]);
  const [filter, setFilter] = useState('all');
  const [violations, setViolations] = useState([
    { id: 1, vehicle: 'MH-01-AB-1234', zone: 'Zone A', type: 'No Parking Zone', time: '2 mins ago' },
    { id: 2, vehicle: 'DL-02-CD-5678', zone: 'Zone B', type: 'Illegal Parking', time: '5 mins ago' }
  ]);
  const [sendingAlert, setSendingAlert] = useState(null);

  useEffect(() => {
    fetchSpots();
  }, [filter]);

  const fetchSpots = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await axios.get('/api/parking/spots', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setSpots(data);
    } catch (error) {
      console.error('Error fetching spots:', error);
    }
  };

  const handleSendAlert = async (violation) => {
    setSendingAlert(violation.id);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/parking/send-alert', {
        vehicleNumber: violation.vehicle,
        violationType: violation.type,
        zone: violation.zone,
        message: `Violation detected: ${violation.type} at ${violation.zone}. Please move your vehicle immediately or face a fine.`
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success(`Alert sent to ${violation.vehicle}!`);
      
      // Remove violation from list after alert is sent
      setViolations(violations.filter(v => v.id !== violation.id));
    } catch (error) {
      toast.error('Failed to send alert. Please try again.');
      console.error('Error sending alert:', error);
    } finally {
      setSendingAlert(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-300', badge: 'bg-emerald-500' };
      case 'occupied': return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-300', badge: 'bg-rose-500' };
      case 'reserved': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-300', badge: 'bg-amber-500' };
      default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-300', badge: 'bg-gray-500' };
    }
  };

  const stats = {
    total: spots.length,
    available: spots.filter(s => s.status === 'available').length,
    occupied: spots.filter(s => s.status === 'occupied').length,
    reserved: spots.filter(s => s.status === 'reserved').length,
    occupancyRate: spots.length > 0 ? Math.round((spots.filter(s => s.status !== 'available').length / spots.length) * 100) : 0
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold mb-2 flex items-center">
                <Camera className="w-8 h-8 mr-3 animate-pulse" />
                Smart Parking Management
              </h2>
              <p className="text-green-100">AI-powered parking monitoring with violation detection</p>
            </div>
            <div className="text-right">
              <p className="text-green-100 text-sm">Occupancy Rate</p>
              <p className="text-4xl font-bold">{stats.occupancyRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Spots</p>
              <p className="text-4xl font-bold mt-2">{stats.total}</p>
            </div>
            <ParkingCircle className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Available</p>
              <p className="text-4xl font-bold mt-2">{stats.available}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-emerald-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-rose-100 text-sm font-medium">Occupied</p>
              <p className="text-4xl font-bold mt-2">{stats.occupied}</p>
            </div>
            <Shield className="w-12 h-12 text-rose-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm font-medium">Reserved</p>
              <p className="text-4xl font-bold mt-2">{stats.reserved}</p>
            </div>
            <AlertTriangle className="w-12 h-12 text-amber-200" />
          </div>
        </div>
      </div>

      {/* Parking Violations Alert */}
      {violations.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-red-700 flex items-center">
              <AlertTriangle className="w-6 h-6 mr-2 animate-pulse" />
              Live Parking Violations Detected
            </h3>
            <span className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold">
              {violations.length} Active
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {violations.map((violation) => (
              <div key={violation.id} className="bg-white rounded-xl p-4 border-2 border-red-200 shadow-md hover:shadow-lg transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-gray-800 text-lg">{violation.vehicle}</p>
                    <p className="text-sm text-gray-600 flex items-center mt-1">
                      <MapPin className="w-3 h-3 mr-1" />
                      {violation.zone}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                    {violation.type}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">{violation.time}</p>
                  <button 
                    onClick={() => handleSendAlert(violation)}
                    disabled={sendingAlert === violation.id}
                    className="px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg text-xs font-semibold hover:from-orange-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sendingAlert === violation.id ? 'Sending...' : 'Send Alert'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Buttons */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'available', 'occupied', 'reserved'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                filter === status
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Parking Spots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {spots.map((spot) => {
          const statusColors = getStatusColor(spot.status);
          return (
            <div key={spot.spotId} className={`bg-white rounded-xl p-5 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 border-2 ${statusColors.border}`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{spot.spotId}</h3>
                  <p className="text-xs text-gray-500 flex items-center mt-1">
                    <MapPin className="w-3 h-3 mr-1" />
                    {spot.zone}
                  </p>
                </div>
                <div className={`w-12 h-12 ${statusColors.badge} rounded-xl flex items-center justify-center shadow-lg`}>
                  <ParkingCircle className="w-6 h-6 text-white" />
                </div>
              </div>

              <div className="space-y-2">
                <div className={`px-3 py-2 ${statusColors.bg} rounded-lg border ${statusColors.border}`}>
                  <p className="text-xs text-gray-600">Status</p>
                  <p className={`font-bold text-sm ${statusColors.text} uppercase`}>{spot.status}</p>
                </div>

                <div className="flex justify-between items-center px-3 py-2 bg-gray-50 rounded-lg">
                  <span className="text-xs text-gray-600">Type</span>
                  <span className="font-semibold text-sm text-gray-800 capitalize">{spot.type}</span>
                </div>

                <div className="flex justify-between items-center px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                  <span className="text-xs text-gray-600">Price</span>
                  <span className="font-bold text-green-700 flex items-center">
                    <IndianRupee className="w-3 h-3" />
                    {spot.pricePerHour}/hr
                  </span>
                </div>

                {spot.currentBooking && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Current Booking</p>
                    <p className="text-sm font-semibold text-gray-800">{spot.currentBooking.vehicleNumber}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
