require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

// DEBUG: log every incoming request (temporary)
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

// Middlewares
app.use(cors());
app.use(express.json());


// Routes
const adminRoutes = require('./routes/admin');
const labsRoutes = require('./routes/labs');
const bookingRoutes = require('./routes/bookings');
const slotsRoutes = require('./routes/slots');

app.use('/slots', slotsRoutes);
app.use('/admin', adminRoutes);
app.use('/labs', labsRoutes);
app.use('/book', bookingRoutes);

// Health check route
app.get('/', (req, res) => {
  res.send("Diagnostic Lab Backend is running ✨");
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
