import express from 'express';
import Emergency from '../models/Emergency.js';
import TrafficSignal from '../models/TrafficSignal.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';
import { io } from '../server.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const emergencies = await Emergency.find({ status: 'active' });
    res.json(emergencies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/activate', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { vehicleId, vehicleType, currentLocation, destination, route } = req.body;
    
    const emergency = new Emergency({
      vehicleId,
      vehicleType,
      currentLocation,
      destination,
      route,
      estimatedArrival: new Date(Date.now() + 15 * 60 * 1000)
    });
    
    await emergency.save();

    // Clear traffic signals along route
    for (const point of route) {
      await TrafficSignal.findOneAndUpdate(
        { signalId: point.signalId },
        { status: 'green', mode: 'emergency' }
      );
    }

    io.emit('emergency-activated', emergency);
    res.status(201).json(emergency);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/complete', authMiddleware, adminOnly, async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      { status: 'completed', endTime: new Date() },
      { new: true }
    );
    
    io.emit('emergency-completed', emergency);
    res.json(emergency);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
