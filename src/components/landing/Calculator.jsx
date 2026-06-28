import { useState, useEffect, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { useCostLedger, depreciationForYear } from "../../hooks/useCostLedger";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

function formatPKR(value) {
  return value.toLocaleString('en-PK', { maximumFractionDigits: 0 });
}

export default function Calculator() {
  // All inputs + CRUD now come from the shared hook — Calculator no
  // longer owns or duplicates fetch/save logic itself.
  const {
    vehicleName, setVehicleName,
    price, setPrice,
    annualMileage, setAnnualMileage,
    fuelEfficiency, setFuelEfficiency,
    annualMaintenance, setAnnualMaintenance,
    fuel: fuelAnnual,
    depreciation: depreciationAnnual,
    total: totalAnnual,
    savedVehicles,
    dbStatus,
    isLoading,
    successMessage,
    errorMessage,
    activeVehicleId,
    saveVehicle,
    loadVehicle,
    updateActiveVehicle,
    clearActiveVehicle,
    deleteVehicle,
  } = useCostLedger();

  const totalPerSecond = totalAnnual / (365 * 24 * 60 * 60);

  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef(null);

  useEffect(() => {
    startRef.current = performance.now();
    let frame;
    function tick(now) {
      setElapsedMs(now - startRef.current);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [price, annualMileage, fuelEfficiency, annualMaintenance]);

  const liveTotal = totalPerSecond * (elapsedMs / 1000);

  const isEditing = activeVehicleId != null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      updateActiveVehicle();
    } else {
      saveVehicle();
    }
  };

  const handleDeleteFromCard = (e, id) => {
    e.stopPropagation(); // don't also trigger loadVehicle on the card
    deleteVehicle(id);
  };

  const doughnutData = {
    labels: ['Fuel Node', 'Asset Deprec', 'System Maint'],
    datasets: [{
      data: [fuelAnnual, depreciationAnnual, annualMaintenance],
      backgroundColor: ['#1A56DB', '#2563EB', '#3F3F46'],
      borderWidth: 0,
    }],
  };

  const cumulativeCost = [];
  let runningValue = price;
  let tempSum = 0;
  for (let i = 0; i < 5; i++) {
    const yearDep = depreciationForYear(i, runningValue);
    runningValue -= yearDep;
    tempSum += (fuelAnnual + yearDep + annualMaintenance);
    cumulativeCost.push(tempSum);
  }

  const lineData = {
    labels: ['Y1', 'Y2', 'Y3', 'Y4', 'Y5'],
    datasets: [{
      label: 'Accrual Vector', data: cumulativeCost, fill: true,
      borderColor: '#1A56DB', backgroundColor: 'rgba(26, 86, 219, 0.05)',
      tension: 0.1, pointBackgroundColor: '#1A56DB',
    }],
  };

  return (
    <section id="calculator-section" className="relative w-full bg-[#09090B] text-white border-t border-zinc-900 py-24 px-6 sm:px-12 lg:px-20">
      <div className="max-w-[1800px] mx-auto w-full">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
          <div className="max-w-xl space-y-4">
            <span className="text-[10px] font-mono tracking-[0.3em] text-[#1A56DB] font-bold block uppercase">// LEDGER PROCESSING CONSOLE</span>
            <h2 className="font-serif text-white text-3xl sm:text-5xl font-black tracking-tight leading-none">
              Quantify the system drift.
            </h2>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2 bg-[#121214] border border-zinc-800 font-mono text-[9px] tracking-widest text-zinc-400">
            <span className={`h-1.5 w-1.5 rounded-full ${dbStatus.connected ? 'bg-emerald-500' : 'bg-[#1A56DB]'}`} />
            <span>{dbStatus.connected ? 'TELEMETRY SYNCED' : 'OFFLINE SIMULATOR CELL'}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
          {/* Controls Form Grid */}
          <div className="space-y-8 bg-[#121214] border border-zinc-800 p-6 sm:p-10 relative group">
            <div className="absolute top-0 left-0 w-[2px] h-0 bg-[#1A56DB] group-hover:h-full transition-all duration-500" />

            {[
              { label: "Purchase Base Value", val: `₨ ${formatPKR(price)}`, min: 1000000, max: 25000000, step: 100000, current: price, setter: setPrice },
              { label: "Operational Mileage / YR", val: `${annualMileage.toLocaleString()} KM`, min: 2000, max: 60000, step: 500, current: annualMileage, setter: setAnnualMileage },
              { label: "Fuel Conversion Efficiency", val: `${fuelEfficiency} KM/L`, min: 5, max: 30, step: 0.5, current: fuelEfficiency, setter: setFuelEfficiency },
              { label: "System Maintenance Matrix", val: `₨ ${formatPKR(annualMaintenance)}`, min: 10000, max: 1000000, step: 10000, current: annualMaintenance, setter: setAnnualMaintenance }
            ].map((slider, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between text-xs font-mono tracking-wider text-zinc-400 uppercase">
                  <span>{slider.label}</span>
                  <span className="text-white font-bold">{slider.val}</span>
                </div>
                <input
                  type="range" min={slider.min} max={slider.max} step={slider.step}
                  value={slider.current} onChange={(e) => slider.setter(Number(e.target.value))}
                  className="w-full h-[2px] bg-zinc-800 appearance-none cursor-pointer accent-[#1A56DB]"
                />
              </div>
            ))}

            {isEditing && (
              <div className="flex items-center justify-between bg-[#1A56DB]/10 border border-[#1A56DB]/40 px-4 py-2.5 font-mono text-[10px] tracking-widest text-[#1A56DB] uppercase">
                <span>EDITING: {vehicleName || 'Untitled Profile'}</span>
                <button
                  type="button"
                  onClick={clearActiveVehicle}
                  className="text-zinc-400 hover:text-white transition-colors"
                >
                  ✕ New Profile
                </button>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="border-t border-zinc-800 pt-6 mt-4 flex flex-col sm:flex-row gap-4">
              <input
                type="text" value={vehicleName} onChange={(e) => setVehicleName(e.target.value)}
                placeholder="PROTOTYPE IDENTIFIER (e.g. M3 COMPETITION)"
                className="w-full bg-[#09090B] font-mono text-xs border border-zinc-800 px-4 py-3.5 text-white focus:border-[#1A56DB] outline-none"
              />
              <button
                type="submit"
                disabled={isLoading}
                className={`font-mono font-bold text-[10px] tracking-widest uppercase px-6 py-3.5 transition-colors shrink-0 disabled:opacity-50 ${
                  isEditing
                    ? 'bg-amber-500 hover:bg-white hover:text-black'
                    : 'bg-[#1A56DB] hover:bg-white hover:text-black'
                }`}
              >
                {isLoading ? (isEditing ? 'UPDATING…' : 'SAVING…') : (isEditing ? 'UPDATE PROFILE' : 'LOG TO INDEX')}
              </button>
            </form>
            {successMessage && (
              <div className="text-[10px] font-mono text-emerald-400 tracking-wider">{successMessage}</div>
            )}
            {errorMessage && (
              <div className="text-[10px] font-mono text-amber-400 tracking-wider">{errorMessage}</div>
            )}
          </div>

          {/* Odometer Metrics Right Side Layout */}
          <div className="space-y-6">
            <div className="bg-[#121214] border border-zinc-800 p-6 sm:p-8">
              <span className="text-[9px] uppercase tracking-[0.3em] text-zinc-400 font-mono block mb-2">LIVE COMPONENT DECAY DECK</span>
              <div className="font-serif text-4xl sm:text-5xl font-black text-[#1A56DB] tracking-tight">
                <span className="text-xs font-sans align-top text-white mr-1">PKR</span>
                {liveTotal.toFixed(4)}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="border border-zinc-800 p-6 bg-[#121214] flex flex-col items-center">
                <span className="text-[9px] uppercase font-mono tracking-widest text-zinc-400 self-start mb-4">ALLOCATION SKEW</span>
                <div className="relative w-full h-[140px]">
                  <Doughnut data={doughnutData} options={{ plugins: { legend: { display: false } }, cutout: '80%', responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
              <div className="border border-zinc-800 p-6 bg-[#121214] flex flex-col">
                <span className="text-[9px] uppercase font-mono tracking-widest text-zinc-400 mb-4">5-YEAR DECAY HORIZON</span>
                <div className="w-full h-[140px]">
                  <Line data={lineData} options={{ scales: { x: { display: false }, y: { display: false } }, plugins: { legend: { display: false } }, responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Profiles Section Grid rendering inside the clean layout container rules */}
        <div className="mt-20">
          <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-4">
            <h3 className="font-serif text-xl font-bold tracking-tight text-white">Stored Calibration Profiles</h3>
            <span className="text-[9px] font-mono bg-zinc-900 border border-zinc-800 px-3 py-1 text-[#1A56DB] font-bold uppercase">{savedVehicles.length} COMPILED</span>
          </div>

          {savedVehicles.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-800 font-mono text-xs text-zinc-500 tracking-wider">NO RUNTIME CALIBRATIONS STORED</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVehicles.map((vehicle) => {
                const isActive = vehicle.id === activeVehicleId;
                return (
                  <div
                    key={vehicle.id}
                    onClick={() => loadVehicle(vehicle)}
                    className={`bg-[#121214] border p-6 hover:border-[#1A56DB] transition-all cursor-pointer relative group ${
                      isActive ? 'border-[#1A56DB]' : 'border-zinc-800'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute top-3 right-3 text-[8px] font-mono uppercase tracking-widest text-[#1A56DB] bg-[#1A56DB]/10 px-2 py-0.5">
                        EDITING
                      </span>
                    )}
                    <h4 className="text-sm uppercase font-mono font-bold text-white group-hover:text-[#1A56DB] transition-colors pr-16">{vehicle.vehicle_name}</h4>
                    <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-4 mt-4 font-mono text-[10px] text-zinc-400">
                      <div>
                        <span className="text-[8px] text-zinc-500 block">BASE ASSET</span>
                        <span>₨ {(Number(vehicle.purchase_price)/100000).toFixed(1)}L</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 block">BURNT RATE / YR</span>
                        <span className="text-[#1A56DB]">₨ {(Number(vehicle.total_annual_cost)/100000).toFixed(1)}L</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-5 border-t border-zinc-800 pt-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); loadVehicle(vehicle); }}
                        className="flex-1 text-[9px] font-mono uppercase tracking-widest text-zinc-400 hover:text-[#1A56DB] border border-zinc-800 hover:border-[#1A56DB] py-2 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => handleDeleteFromCard(e, vehicle.id)}
                        disabled={isLoading}
                        className="flex-1 text-[9px] font-mono uppercase tracking-widest text-zinc-400 hover:text-red-400 border border-zinc-800 hover:border-red-400/50 py-2 transition-colors disabled:opacity-40"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}