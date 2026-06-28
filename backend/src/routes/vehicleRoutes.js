import express from 'express';
import { saveVehicle, getAllVehicles, deleteVehicle, checkStatus } from '../controllers/vehicleController.js';

const router = express.Router();

// Get database configuration and link state
router.get('/status', checkStatus);

// List calculations
router.get('/vehicles', getAllVehicles);

// Save new calculation
router.post('/vehicles', saveVehicle);

// Delete calculation
router.delete('/vehicles/:id', deleteVehicle);

export default router;
