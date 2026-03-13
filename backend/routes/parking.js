import express from 'express';
import ParkingSpot from '../models/ParkingSpot.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/spots', authMiddleware, async (req, res) => {
  try {
    const { zone, status } = req.query;
    const filter = {};
    if (zone) filter.zone = zone;
    if (status) filter.status = status;
    
    const spots = await ParkingSpot.find(filter);
    res.json(spots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/book', authMiddleware, async (req, res) => {
  try {
    const { spotId, vehicleNumber, duration } = req.body;
    
    const spot = await ParkingSpot.findOne({ spotId, status: 'available' });
    if (!spot) {
      return res.status(400).json({ message: 'Spot not available' });
    }

    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + duration * 60 * 60 * 1000);

    spot.status = 'reserved';
    spot.currentBooking = {
      userId: req.user.userId,
      vehicleNumber,
      startTime,
      endTime
    };
    await spot.save();

    res.json({ message: 'Booking successful', spot });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/release/:spotId', authMiddleware, async (req, res) => {
  try {
    const spot = await ParkingSpot.findOne({ spotId: req.params.spotId });
    spot.status = 'available';
    spot.currentBooking = undefined;
    await spot.save();
    res.json({ message: 'Spot released', spot });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-bookings', authMiddleware, async (req, res) => {
  try {
    const bookings = await ParkingSpot.find({
      'currentBooking.userId': req.user.userId
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
