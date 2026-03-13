import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { MapPin, Activity, Clock, Video, Zap, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

const socket = io('http://localhost:5000');

export default function TrafficMonitoring() {
  const [signals, setSignals] = useState([]);
  const [selectedSignal, setSelectedSignal] = useState(null);

  useEffect(() => {
    fetchSignals();

    socket.on('traffic-update', (updatedSignals) => {
      setSignals(updatedSignals);
    });

    return () => socket.off('traffic-update');
  }, []);

  const fetchSignals = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('/api/traffic/signals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSignals(data);
    } catch (error) {
      console.error('Error fetching signals:', error);
    }
  };

  const getCongestionColor = (level) => {
    switch (level) {
      case 'low': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', badge: 'bg-emerald-500' };
      case 'medium': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', badge: 'bg-amber-500' };
      case 'high': return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', badge: 'bg-rose-500' };
      default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', badge: 'bg-gray-500' };
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'green': return 'bg-emerald-500';
      case 'yellow': return 'bg-amber-500';
      case 'red': return 'bg-rose-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusGlow = (status) => {
    switch (status) {
      case 'green': return 'shadow-emerald-500/50';
      case 'yellow': return 'shadow-amber-500/50';
      case 'red': return 'shadow-rose-500/50';
      default: return 'shadow-gray-500/50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2 flex items-center">
                <Video className="w-8 h-8 mr-3 animate-pulse" />
                Live Traffic Monitoring
              </h2>
              <p className="text-blue-100">AI-powered real-time traffic signal optimization with computer vision</p>
            </div>
            <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-lg px-4 py-2 rounded-xl">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="font-semibold">LIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Total Signals</p>
              <p className="text-4xl font-bold mt-2">{signals.length}</p>
            </div>
            <Activity className="w-12 h-12 text-emerald-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Low Congestion</p>
              <p className="text-4xl font-bold mt-2">{signals.filter(s => s.congestionLevel === 'low').length}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm font-medium">Medium Congestion</p>
              <p className="text-4xl font-bold mt-2">{signals.filter(s => s.congestionLevel === 'medium').length}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-amber-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-rose-100 text-sm font-medium">High Congestion</p>
              <p className="text-4xl font-bold mt-2">{signals.filter(s => s.congestionLevel === 'high').length}</p>
            </div>
            <AlertCircle className="w-12 h-12 text-rose-200" />
          </div>
        </div>
      </div>

      {/* Traffic Signals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {signals.map((signal) => {
          const congestionColors = getCongestionColor(signal.congestionLevel);
          return (
            <div 
              key={signal.signalId} 
              className={`bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 overflow-hidden border-2 ${congestionColors.border} cursor-pointer`}
              onClick={() => setSelectedSignal(signal)}
            >
              {/* Camera Feed Simulation */}
              <div className="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
                {/* Simulated Camera Grid */}
                <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-10">
                  {[...Array(16)].map((_, i) => (
                    <div key={i} className="border border-gray-600"></div>
                  ))}
                </div>
                
                {/* Live Indicator */}
                <div className="absolute top-3 left-3 flex items-center space-x-2 bg-red-600 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="text-white text-xs font-bold">LIVE FEED</span>
                </div>

                {/* Signal Status Light */}
                <div className="absolute top-3 right-3">
                  <div className={`w-16 h-16 ${getStatusColor(signal.status)} rounded-full shadow-2xl ${getStatusGlow(signal.status)} animate-pulse flex items-center justify-center`}>
                    <Clock className="w-8 h-8 text-white" />
                  </div>
                </div>

                {/* Vehicle Detection Boxes (Simulated) */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-2">
                    {[...Array(Math.min(signal.vehicleCount, 9))].map((_, i) => (
                      <div key={i} className="w-8 h-6 border-2 border-green-400 rounded animate-pulse"></div>
                    ))}
                  </div>
                </div>

                {/* Camera Info */}
                <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-lg">
                  <p className="text-white text-xs font-mono">CAM-{signal.signalId}</p>
                </div>

                {/* AI Detection Badge */}
                <div className="absolute bottom-3 right-3 bg-blue-600 px-3 py-1 rounded-lg flex items-center space-x-1">
                  <Zap className="w-3 h-3 text-white" />
                  <span className="text-white text-xs font-bold">AI DETECT</span>
                </div>
              </div>

              {/* Signal Information */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-1">{signal.signalId}</h3>
                    <p className="text-sm text-gray-600 flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {signal.location.name}
                    </p>
                  </div>
                  <div className={`px-4 py-2 rounded-xl ${congestionColors.bg} ${congestionColors.text} font-bold text-sm border-2 ${congestionColors.border}`}>
                    {signal.congestionLevel.toUpperCase()}
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100">
                    <p className="text-xs text-gray-600 mb-1">Signal Status</p>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 ${getStatusColor(signal.status)} rounded-full`}></div>
                      <span className="font-bold text-gray-800 uppercase text-sm">{signal.status}</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-3 border border-purple-100">
                    <p className="text-xs text-gray-600 mb-1">Timer</p>
                    <p className="font-bold text-2xl text-gray-800">{signal.currentTimer}s</p>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-100">
                    <p className="text-xs text-gray-600 mb-1">Vehicles</p>
                    <p className="font-bold text-2xl text-gray-800">{signal.vehicleCount}</p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 border border-amber-100">
                    <p className="text-xs text-gray-600 mb-1">Mode</p>
                    <p className="font-bold text-sm text-gray-800 uppercase">{signal.mode}</p>
                  </div>
                </div>

                {/* Connected Signals */}
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500 mb-2 font-semibold">Connected Signals:</p>
                  <div className="flex flex-wrap gap-2">
                    {signal.connectedSignals.map((connectedId) => (
                      <span key={connectedId} className="px-3 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 rounded-full text-xs font-semibold border border-blue-200">
                        {connectedId}
                      </span>
                    ))}
                  </div>
                </div>

                {/* AI Analysis */}
                <div className="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200">
                  <p className="text-xs font-semibold text-indigo-700 mb-1">🤖 AI Analysis</p>
                  <p className="text-xs text-gray-600">
                    {signal.congestionLevel === 'high' 
                      ? '⚠️ Heavy traffic detected. Extended green time to 60s.'
                      : signal.congestionLevel === 'medium'
                      ? '⚡ Moderate traffic. Adjusted timing to 45s.'
                      : '✅ Normal flow. Standard 30s timing.'}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {signals.length === 0 && (
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <Activity className="w-20 h-20 text-gray-300 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600 text-lg">Initializing traffic monitoring system...</p>
          <p className="text-gray-400 text-sm mt-2">Connecting to AI cameras and sensors</p>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
