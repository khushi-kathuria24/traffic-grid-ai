import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// In-memory data storage
const users = [
  {
    _id: '1',
    name: 'Admin User',
    email: 'admin@traffic.gov',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin'
  },
  {
    _id: '2',
    name: 'John Citizen',
    email: 'citizen@example.com',
    password: bcrypt.hashSync('citizen123', 10),
    role: 'citizen',
    vehicleNumber: 'ABC-1234'
  }
];

let trafficSignals = [];
let parkingSpots = [];
let fines = [];
let emergencies = [];

// Initialize data
function initializeData() {
  const INTERSECTIONS = [
    { signalId: 'SIG001', name: 'Main St & 1st Ave', lat: 40.7128, lng: -74.0060 },
    { signalId: 'SIG002', name: 'Main St & 2nd Ave', lat: 40.7138, lng: -74.0070 },
    { signalId: 'SIG003', name: 'Park Ave & 1st St', lat: 40.7148, lng: -74.0080 },
    { signalId: 'SIG004', name: 'Park Ave & 2nd St', lat: 40.7158, lng: -74.0090 },
    { signalId: 'SIG005', name: 'Broadway & 5th Ave', lat: 40.7168, lng: -74.0100 },
    { signalId: 'SIG006', name: 'Central Plaza', lat: 40.7178, lng: -74.0110 }
  ];

  trafficSignals = INTERSECTIONS.map(intersection => ({
    signalId: intersection.signalId,
    location: {
      name: intersection.name,
      lat: intersection.lat,
      lng: intersection.lng
    },
    status: 'green',
    currentTimer: 30,
    vehicleCount: Math.floor(Math.random() * 50),
    congestionLevel: 'low',
    connectedSignals: INTERSECTIONS
      .filter(i => i.signalId !== intersection.signalId)
      .slice(0, 2)
      .map(i => i.signalId),
    mode: 'auto',
    lastUpdated: new Date()
  }));

  const PARKING_ZONES = [
    { zone: 'Zone A', count: 20, lat: 40.7128, lng: -74.0060 },
    { zone: 'Zone B', count: 15, lat: 40.7148, lng: -74.0080 },
    { zone: 'Zone C', count: 25, lat: 40.7168, lng: -74.0100 }
  ];

  parkingSpots = [];
  for (const zone of PARKING_ZONES) {
    for (let i = 1; i <= zone.count; i++) {
      parkingSpots.push({
        spotId: `${zone.zone}-${String(i).padStart(3, '0')}`,
        zone: zone.zone,
        location: {
          name: `${zone.zone} Parking`,
          lat: zone.lat + (Math.random() - 0.5) * 0.01,
          lng: zone.lng + (Math.random() - 0.5) * 0.01
        },
        status: Math.random() > 0.3 ? 'available' : 'occupied',
        type: Math.random() > 0.9 ? 'disabled' : 'regular',
        pricePerHour: 50
      });
    }
  }

  console.log('✅ Data initialized');
}

// Auth middleware
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    const decoded = jwt.verify(token, 'secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      'secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vehicleNumber: user.vehicleNumber
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, vehicleNumber } = req.body;
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = {
      _id: String(users.length + 1),
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: role || 'citizen',
      phone,
      vehicleNumber
    };
    
    users.push(user);

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      'secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Traffic routes
app.get('/api/traffic/signals', authMiddleware, (req, res) => {
  res.json(trafficSignals);
});

app.get('/api/traffic/signals/:id', authMiddleware, (req, res) => {
  const signal = trafficSignals.find(s => s.signalId === req.params.id);
  res.json(signal);
});

app.put('/api/traffic/signals/:id', authMiddleware, adminOnly, (req, res) => {
  const index = trafficSignals.findIndex(s => s.signalId === req.params.id);
  if (index !== -1) {
    trafficSignals[index] = { ...trafficSignals[index], ...req.body };
    res.json(trafficSignals[index]);
  } else {
    res.status(404).json({ message: 'Signal not found' });
  }
});

// Parking routes
app.get('/api/parking/spots', authMiddleware, (req, res) => {
  const { zone, status } = req.query;
  let filtered = parkingSpots;
  
  if (zone) filtered = filtered.filter(s => s.zone === zone);
  if (status) filtered = filtered.filter(s => s.status === status);
  
  res.json(filtered);
});

app.post('/api/parking/book', authMiddleware, (req, res) => {
  try {
    const { spotId, vehicleNumber, duration } = req.body;
    
    const spot = parkingSpots.find(s => s.spotId === spotId && s.status === 'available');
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

    res.json({ message: 'Booking successful', spot });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/parking/release/:spotId', authMiddleware, (req, res) => {
  try {
    const spot = parkingSpots.find(s => s.spotId === req.params.spotId);
    if (spot) {
      spot.status = 'available';
      spot.currentBooking = undefined;
      res.json({ message: 'Spot released', spot });
    } else {
      res.status(404).json({ message: 'Spot not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/parking/my-bookings', authMiddleware, (req, res) => {
  const bookings = parkingSpots.filter(s => 
    s.currentBooking && s.currentBooking.userId === req.user.userId
  );
  res.json(bookings);
});

// Fine routes
app.get('/api/fines', authMiddleware, (req, res) => {
  const filtered = req.user.role === 'admin' 
    ? fines 
    : fines.filter(f => f.userId === req.user.userId);
  res.json(filtered);
});

app.post('/api/fines/issue', authMiddleware, adminOnly, (req, res) => {
  try {
    const { vehicleNumber, violationType, amount, location, imageUrl } = req.body;
    
    const fine = {
      _id: String(fines.length + 1),
      fineId: `FINE${Date.now()}`,
      vehicleNumber,
      violationType,
      amount,
      location,
      imageUrl,
      status: 'pending',
      warningIssued: true,
      warningTime: new Date(),
      issuedAt: new Date()
    };
    
    fines.push(fine);
    res.status(201).json(fine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/fines/:id/pay', authMiddleware, (req, res) => {
  try {
    const fine = fines.find(f => f._id === req.params.id);
    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    fine.status = 'paid';
    fine.paidAt = new Date();

    res.json({ message: 'Fine paid successfully', fine });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/fines/:id', authMiddleware, adminOnly, (req, res) => {
  const index = fines.findIndex(f => f._id === req.params.id);
  if (index !== -1) {
    fines.splice(index, 1);
    res.json({ message: 'Fine cancelled' });
  } else {
    res.status(404).json({ message: 'Fine not found' });
  }
});

// Emergency routes
app.get('/api/emergency', authMiddleware, (req, res) => {
  const active = emergencies.filter(e => e.status === 'active');
  res.json(active);
});

app.post('/api/emergency/activate', authMiddleware, adminOnly, (req, res) => {
  try {
    const { vehicleId, vehicleType, currentLocation, destination, route } = req.body;
    
    const emergency = {
      _id: String(emergencies.length + 1),
      vehicleId,
      vehicleType,
      status: 'active',
      currentLocation,
      destination,
      route,
      estimatedArrival: new Date(Date.now() + 15 * 60 * 1000),
      startTime: new Date()
    };
    
    emergencies.push(emergency);
    io.emit('emergency-activated', emergency);
    res.status(201).json(emergency);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/emergency/:id/complete', authMiddleware, adminOnly, (req, res) => {
  try {
    const emergency = emergencies.find(e => e._id === req.params.id);
    if (emergency) {
      emergency.status = 'completed';
      emergency.endTime = new Date();
      io.emit('emergency-completed', emergency);
      res.json(emergency);
    } else {
      res.status(404).json({ message: 'Emergency not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Socket.io
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Traffic simulation
function startTrafficSimulation() {
  setInterval(() => {
    trafficSignals.forEach(signal => {
      if (signal.mode === 'auto') {
        const vehicleCount = Math.floor(Math.random() * 100);
        let congestionLevel = 'low';
        let timer = 30;

        if (vehicleCount > 70) {
          congestionLevel = 'high';
          timer = 60;
        } else if (vehicleCount > 40) {
          congestionLevel = 'medium';
          timer = 45;
        }

        const statuses = ['green', 'yellow', 'red'];
        const currentIndex = statuses.indexOf(signal.status);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];

        signal.vehicleCount = vehicleCount;
        signal.congestionLevel = congestionLevel;
        signal.currentTimer = timer;
        signal.status = nextStatus;
        signal.lastUpdated = new Date();
      }
    });

    io.emit('traffic-update', trafficSignals);
  }, 5000);
}

// Initialize and start
initializeData();
startTrafficSimulation();

const PORT = 5000;
httpServer.listen(PORT, () => {
  console.log(`🚦 Server running on port ${PORT}`);
  console.log('✅ Using in-memory storage (no MongoDB required)');
});
