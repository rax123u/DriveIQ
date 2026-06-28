import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import vehicleRoutes from './routes/vehicleRoutes.js';
import { initializeDatabase } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body parser middleware
app.use(express.json());

// Main API Routes
app.use('/api', vehicleRoutes);

// Server status endpoint
app.get('/', (req, res) => {
  res.json({ message: 'DriveIQ Backend API is running!' });
});

// Start database connection and then start express listener
async function startServer() {
  await initializeDatabase();
  
  app.listen(PORT, () => {
    console.log(`[Server] Express server running at http://localhost:${PORT}`);
  });
}

startServer();
