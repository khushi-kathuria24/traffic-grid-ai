import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ParkingCircle, MapPin, IndianRupee, Clock } from 'lucide-react';

export default function ParkingBooking({ user }) {
  const [spots, setSpots] = useState([]);
  const [selectedZone, setSelectedZone] = useState('all');
  const [bookingData, setBookingData] = useState({
    spotId: '',
    vehicleNumber: user.vehicleNumber || '',
    duration: 1
  });

  useEffect(() => {
    fetchAvailableSpots();
  }, [selectedZone]);

  const fetchAvailableSpots = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = { status: 'available' };
      if (selectedZone !== 'all') params.zone = selectedZone;
      
      const { data } = await axios.get('/api/parking/spots', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setSpots(data);
    } catch (error) {
      console.error('Error fetching spots:', error);
    }
  };

  const handleBooking = async (spotId) => {
    let reserved = false;
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/parking/book',
        { ...bookingData, spotId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      reserved = true;

      const paymentOrder = await axios.post(
        '/api/payments/orders',
        { transactionType: 'parking', referenceId: spotId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (paymentOrder.data.provider === 'mock') {
        toast.success('Parking booked and payment completed.');
      } else {
        toast.success('Parking reserved. Complete payment using created order.');
      }

      fetchAvailableSpots();
    } catch (error) {
      if (reserved) {
        try {
          const token = localStorage.getItem('token');
          await axios.post(`/api/parking/release/${spotId}`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (releaseError) {
          // Keep original booking error as primary user feedback.
        }
      }
      toast.error(error.response?.data?.message || 'Booking failed');
    }
  };

  const zones = ['all', ...new Set(spots.map(s => s.zone))];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Book Parking</h2>
        <p className="text-gray-600">Find and reserve parking spots near you</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Vehicle Number</label>
            <input
              type="text"
              className="w-full px-4 py-2 border rounded-lg"
              value={bookingData.vehicleNumber}
              onChange={(e) => setBookingData({ ...bookingData, vehicleNumber: e.target.value })}
              placeholder="Enter vehicle number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Duration (hours)</label>
            <input
              type="number"
              min="1"
              max="24"
              className="w-full px-4 py-2 border rounded-lg"
              value={bookingData.duration}
              onChange={(e) => setBookingData({ ...bookingData, duration: parseInt(e.target.value) })}
            />
          </div>
        </div>

        <div className="flex space-x-2 mb-6">
          {zones.map((zone) => (
            <button
              key={zone}
              onClick={() => setSelectedZone(zone)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedZone === zone
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {zone === 'all' ? 'All Zones' : zone}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {spots.map((spot) => (
          <div key={spot.spotId} className="bg-white rounded-lg shadow-lg p-6 border-2 border-green-200 hover:border-green-400 transition">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold">{spot.spotId}</h3>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  {spot.location.name}
                </p>
              </div>
              <ParkingCircle className="w-8 h-8 text-green-500" />
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Zone:</span>
                <span className="font-semibold">{spot.zone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Type:</span>
                <span className="font-semibold">{spot.type}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Price:</span>
                <span className="font-semibold text-green-600 flex items-center">
                  <IndianRupee className="w-4 h-4" />
                  {spot.pricePerHour}/hr
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total:</span>
                <span className="font-bold text-lg text-blue-600">
                  ₹{spot.pricePerHour * bookingData.duration}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleBooking(spot.spotId)}
              disabled={!bookingData.vehicleNumber}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              Book Now
            </button>
          </div>
        ))}
      </div>

      {spots.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <ParkingCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No available parking spots in this zone</p>
        </div>
      )}
    </div>
  );
}
