import express from 'express';
import TrafficSignal from '../models/TrafficSignal.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/signals', authMiddleware, async (req, res) => {
  try {
    const signals = await TrafficSignal.find();
    res.json(signals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/signals/:id', authMiddleware, async (req, res) => {
  try {
    const signal = await TrafficSignal.findOne({ signalId: req.params.id });
    res.json(signal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/signals/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const signal = await TrafficSignal.findOneAndUpdate(
      { signalId: req.params.id },
      req.body,
      { new: true }
    );
    res.json(signal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/signals/:id/manual-control', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { status, timer } = req.body;
    const signal = await TrafficSignal.findOneAndUpdate(
      { signalId: req.params.id },
      { status, currentTimer: timer, mode: 'manual' },
      { new: true }
    );
    res.json(signal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
