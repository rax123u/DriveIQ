import * as db from '../config/db.js';

// Save a vehicle calculation
export async function saveVehicle(req, res) {
  try {
    const {
      vehicle_name,
      purchase_price,
      annual_mileage,
      fuel_efficiency,
      fuel_price,
      annual_maintenance,
    } = req.body;

    // Validate request
    if (!vehicle_name || !purchase_price || !annual_mileage || !fuel_efficiency || !fuel_price || !annual_maintenance) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Server-side calculation verification
    // Fuel cost/year = (Mileage / Efficiency) * Fuel Price
    const fuelAnnual = (Number(annual_mileage) / Number(fuel_efficiency)) * Number(fuel_price);
    // Depreciation/year: 12% of purchase price
    const depreciationAnnual = Number(purchase_price) * 0.12;
    // Maintenance/year
    const maintenanceAnnual = Number(annual_maintenance);
    // Total annual cost
    const totalAnnualCost = fuelAnnual + depreciationAnnual + maintenanceAnnual;

    const sql = `
      INSERT INTO vehicles 
      (vehicle_name, purchase_price, annual_mileage, fuel_efficiency, fuel_price, annual_maintenance, total_annual_cost) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const results = await db.query(sql, [
      vehicle_name,
      Number(purchase_price),
      Number(annual_mileage),
      Number(fuel_efficiency),
      Number(fuel_price),
      Number(annual_maintenance),
      totalAnnualCost,
    ]);

    res.status(201).json({
      message: 'Vehicle cost calculation saved successfully!',
      vehicleId: results.insertId,
      data: {
        id: results.insertId,
        vehicle_name,
        purchase_price,
        annual_mileage,
        fuel_efficiency,
        fuel_price,
        annual_maintenance,
        total_annual_cost: totalAnnualCost,
      },
    });
  } catch (error) {
    console.error('[Controller Error] saveVehicle:', error.message);
    res.status(500).json({ error: error.message });
  }
}

// Fetch all saved vehicle calculations
export async function getAllVehicles(req, res) {
  try {
    const sql = 'SELECT * FROM vehicles ORDER BY created_at DESC';
    const vehicles = await db.query(sql);
    res.status(200).json(vehicles);
  } catch (error) {
    console.error('[Controller Error] getAllVehicles:', error.message);
    res.status(500).json({ error: error.message });
  }
}

// Delete a saved calculation
export async function deleteVehicle(req, res) {
  try {
    const { id } = req.params;
    const sql = 'DELETE FROM vehicles WHERE id = ?';
    await db.query(sql, [id]);
    res.status(200).json({ message: 'Saved calculation deleted successfully!' });
  } catch (error) {
    console.error('[Controller Error] deleteVehicle:', error.message);
    res.status(500).json({ error: error.message });
  }
}

// Check database connection status
export function checkStatus(req, res) {
  const status = db.getDbStatus();
  res.status(200).json(status);
}
