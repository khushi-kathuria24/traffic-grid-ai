import express from 'express';
import Fine from '../models/Fine.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user.userId };
    const fines = await Fine.find(filter).populate('userId', 'name email');
    res.json(fines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/issue', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { vehicleNumber, violationType, amount, location, imageUrl } = req.body;
    
    const fineId = `FINE${Date.now()}`;
    const fine = new Fine({
      fineId,
      vehicleNumber,
      violationType,
      amount,
      location,
      imageUrl,
      warningIssued: true,
      warningTime: new Date()
    });
    
    await fine.save();
    res.status(201).json(fine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/pay', authMiddleware, async (req, res) => {
  try {
    const fine = await Fine.findById(req.params.id);
    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    fine.status = 'paid';
    fine.paidAt = new Date();
    await fine.save();

    res.json({ message: 'Fine paid successfully', fine });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await Fine.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fine cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
