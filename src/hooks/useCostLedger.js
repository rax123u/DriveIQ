import { useState, useEffect, useCallback } from 'react';

const DEP_RATES = [0.12, 0.10, 0.08, 0.07, 0.06];
const FALLBACK_DEP_RATE = 0.05;

export function depreciationForYear(yearIndex, currentValue) {
  const rate = DEP_RATES[yearIndex] ?? FALLBACK_DEP_RATE;
  return currentValue * rate;
}

/**
 * Single source of truth for vehicle cost-of-ownership state + CRUD.
 * Both Calculator (inputs/sliders) and CostLedger (live totals + saved
 * profile list) read/write through this hook so they never drift out
 * of sync with each other.
 */
export function useCostLedger() {
  const [vehicleName, setVehicleName] = useState('');
  const [price, setPrice] = useState(4500000);
  const [annualMileage, setAnnualMileage] = useState(15000);
  const [fuelEfficiency, setFuelEfficiency] = useState(12);
  const [fuelPrice, setFuelPrice] = useState(270);
  const [annualMaintenance, setAnnualMaintenance] = useState(80000);

  const [savedVehicles, setSavedVehicles] = useState([]);
  const [dbStatus, setDbStatus] = useState({ connected: false });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Tracks which saved profile (if any) is currently loaded into the
  // sliders. Null = "new profile" mode. Set when loadVehicle() runs,
  // cleared on delete or on starting a fresh save.
  const [activeVehicleId, setActiveVehicleId] = useState(null);

  // --- READ ---------------------------------------------------------
  const fetchStatusAndData = useCallback(async () => {
    try {
      const statusRes = await fetch('/api/status');
      if (statusRes.ok) {
        setDbStatus(await statusRes.json());
      }
      const listRes = await fetch('/api/vehicles');
      if (listRes.ok) {
        setSavedVehicles(await listRes.json());
      }
    } catch (e) {
      setDbStatus({ connected: false });
    }
  }, []);

  useEffect(() => {
    fetchStatusAndData();
  }, [fetchStatusAndData]);

  // --- DERIVED COSTS (used by both create-payload and live display) -
  const fuelAnnual = (annualMileage / fuelEfficiency) * fuelPrice;
  const depreciationAnnual = depreciationForYear(0, price);
  const totalAnnual = fuelAnnual + depreciationAnnual + annualMaintenance;

  // --- CREATE ---------------------------------------------------------
  const saveVehicle = useCallback(async (nameOverride) => {
    const nameToSave = (nameOverride ?? vehicleName).trim();
    if (!nameToSave) return { ok: false, error: 'Name required' };

    setIsLoading(true);
    setErrorMessage('');

    const payload = {
      vehicle_name: nameToSave,
      purchase_price: price,
      annual_mileage: annualMileage,
      fuel_efficiency: fuelEfficiency,
      fuel_price: fuelPrice,
      annual_maintenance: annualMaintenance,
    };

    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);

      setSuccessMessage(`Profile "${nameToSave}" configured.`);
      setVehicleName('');
      setActiveVehicleId(null);
      await fetchStatusAndData();
      return { ok: true };
    } catch (err) {
      // Offline fallback: keep working locally if the API is unreachable
      const newLocalProfile = {
        id: Date.now(),
        vehicle_name: `${nameToSave} (Cached Build)`,
        purchase_price: price,
        annual_mileage: annualMileage,
        fuel_efficiency: fuelEfficiency,
        fuel_price: fuelPrice,
        annual_maintenance: annualMaintenance,
        total_annual_cost: totalAnnual,
        created_at: new Date().toISOString(),
      };
      setSavedVehicles((prev) => [newLocalProfile, ...prev]);
      setVehicleName('');
      setErrorMessage(err.message);
      return { ok: false, error: err.message, cached: true };
    } finally {
      setIsLoading(false);
    }
  }, [vehicleName, price, annualMileage, fuelEfficiency, fuelPrice, annualMaintenance, totalAnnual, fetchStatusAndData]);

  // --- UPDATE (load a saved profile's values back into the form) -----
  const loadVehicle = useCallback((vehicle) => {
    setPrice(Number(vehicle.purchase_price));
    setAnnualMileage(Number(vehicle.annual_mileage));
    setFuelEfficiency(Number(vehicle.fuel_efficiency));
    setFuelPrice(Number(vehicle.fuel_price));
    setAnnualMaintenance(Number(vehicle.annual_maintenance));
    setVehicleName(vehicle.vehicle_name);
    setActiveVehicleId(vehicle.id);
    setSuccessMessage('');
    setErrorMessage('');
  }, []);

  // Clears the "currently editing" state so the form goes back to
  // "save as new" mode without touching the slider values.
  const clearActiveVehicle = useCallback(() => {
    setActiveVehicleId(null);
    setVehicleName('');
  }, []);

  const updateVehicle = useCallback(async (id, updates) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error(`Update failed (${res.status})`);
      setSuccessMessage(`Profile "${updates.vehicle_name}" updated.`);
      await fetchStatusAndData();
      return { ok: true };
    } catch (err) {
      setErrorMessage(err.message);
      return { ok: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchStatusAndData]);

  // Convenience wrapper: overwrite the currently-loaded profile with
  // whatever the sliders currently show. This is what the "Update"
  // button in the UI calls.
  const updateActiveVehicle = useCallback(async () => {
    if (activeVehicleId == null) {
      return { ok: false, error: 'No profile loaded to update' };
    }
    const updates = {
      vehicle_name: vehicleName.trim() || 'Untitled Profile',
      purchase_price: price,
      annual_mileage: annualMileage,
      fuel_efficiency: fuelEfficiency,
      fuel_price: fuelPrice,
      annual_maintenance: annualMaintenance,
      total_annual_cost: totalAnnual,
    };
    return updateVehicle(activeVehicleId, updates);
  }, [activeVehicleId, vehicleName, price, annualMileage, fuelEfficiency, fuelPrice, annualMaintenance, totalAnnual, updateVehicle]);

  // --- DELETE ---------------------------------------------------------
  const deleteVehicle = useCallback(async (id) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      setSavedVehicles((prev) => prev.filter((v) => v.id !== id));
      setActiveVehicleId((current) => (current === id ? null : current));
      setSuccessMessage('Profile deleted.');
      return { ok: true };
    } catch (err) {
      // If it's a cached/local-only profile, just drop it client-side
      setSavedVehicles((prev) => prev.filter((v) => v.id !== id));
      setActiveVehicleId((current) => (current === id ? null : current));
      setErrorMessage(err.message);
      return { ok: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    // inputs
    vehicleName, setVehicleName,
    price, setPrice,
    annualMileage, setAnnualMileage,
    fuelEfficiency, setFuelEfficiency,
    fuelPrice, setFuelPrice,
    annualMaintenance, setAnnualMaintenance,

    // derived costs
    fuel: fuelAnnual,
    depreciation: depreciationAnnual,
    maintenance: annualMaintenance,
    total: totalAnnual,

    // crud state
    savedVehicles,
    dbStatus,
    isLoading,
    errorMessage,
    successMessage,
    activeVehicleId,

    // crud actions
    fetchStatusAndData,     // R
    saveVehicle,            // C
    loadVehicle,            // U (local form sync)
    updateVehicle,          // U (persisted, manual payload)
    updateActiveVehicle,    // U (persisted, uses current sliders)
    clearActiveVehicle,     // resets to "new profile" mode
    deleteVehicle,          // D
  };
}