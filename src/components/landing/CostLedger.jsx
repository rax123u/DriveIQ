import { useCostLedger } from '../hooks/useCostLedger';

function formatPKR(value) {
  return value.toLocaleString('en-PK', { maximumFractionDigits: 0 });
}

export default function CostLedger() {
  const {
    fuel, maintenance, depreciation, total,
    savedVehicles, dbStatus, isLoading, errorMessage, successMessage,
    activeVehicleId,
    loadVehicle, updateActiveVehicle, deleteVehicle,
  } = useCostLedger();

  return (
    <div className="w-full bg-[#121214] text-white border border-zinc-800 p-6 md:p-8 relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-[2px] h-0 bg-[#1A56DB] group-hover:h-full transition-all duration-700" />

      <div className="flex justify-between items-center mb-4 text-[9px] font-mono tracking-widest text-zinc-400">
        <span>ACCUMULATING METRIC INDEX</span>
        <span className={`px-2 py-0.5 font-bold ${dbStatus.connected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[#1A56DB]/10 text-[#1A56DB]'}`}>
          {dbStatus.connected ? 'TELEMETRY SYNCED' : 'LIVE STREAM'}
        </span>
      </div>

      <div className="text-3xl sm:text-4xl font-serif font-black text-white tracking-tight mb-6">
        <span className="text-xs font-sans mr-1 text-zinc-500">₨</span>{formatPKR(total)}
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-zinc-800 pt-4 font-mono text-[10px]">
        {[["Fuel Vector", fuel], ["Maint Delta", maintenance], ["Asset Loss", depreciation]].map(([lbl, val]) => (
          <div key={lbl}>
            <div className="text-zinc-400 uppercase tracking-wider">{lbl}</div>
            <div className="text-white font-bold mt-0.5">₨ {formatPKR(val)}</div>
          </div>
        ))}
      </div>

      {/* Saved profiles — Read / Update(load) / Delete */}
      <div className="mt-8 border-t border-zinc-800 pt-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-400">Stored Calibrations</span>
          <span className="text-[9px] font-mono bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[#1A56DB] font-bold">
            {savedVehicles.length}
          </span>
        </div>

        {errorMessage && (
          <div className="mb-4 text-[10px] font-mono text-amber-400 border border-amber-400/30 bg-amber-400/5 px-3 py-2">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 text-[10px] font-mono text-emerald-400 border border-emerald-400/30 bg-emerald-400/5 px-3 py-2">
            {successMessage}
          </div>
        )}

        {savedVehicles.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-zinc-800 font-mono text-[10px] text-zinc-500 tracking-wider">
            NO RUNTIME CALIBRATIONS STORED
          </div>
        ) : (
          <div className="space-y-2">
            {savedVehicles.map((vehicle) => {
              const isActive = vehicle.id === activeVehicleId;
              return (
                <div
                  key={vehicle.id}
                  className={`flex items-center justify-between bg-[#09090B] border transition-colors px-4 py-3 group/row ${
                    isActive ? 'border-[#1A56DB]' : 'border-zinc-800 hover:border-[#1A56DB]'
                  }`}
                >
                  <button
                    onClick={() => loadVehicle(vehicle)}
                    className="text-left flex-1 min-w-0"
                    title="Load this profile into the calculator"
                  >
                    <div className="text-xs font-mono font-bold text-white truncate group-hover/row:text-[#1A56DB] transition-colors flex items-center gap-2">
                      {vehicle.vehicle_name}
                      {isActive && (
                        <span className="text-[8px] font-mono uppercase tracking-widest text-[#1A56DB] bg-[#1A56DB]/10 px-1.5 py-0.5 shrink-0">
                          EDITING
                        </span>
                      )}
                    </div>
                    <div className="text-[9px] font-mono text-zinc-500 mt-0.5">
                      ₨{(Number(vehicle.purchase_price) / 100000).toFixed(1)}L base · ₨{(Number(vehicle.total_annual_cost) / 100000).toFixed(1)}L/yr
                    </div>
                  </button>

                  <div className="flex items-center gap-3 ml-4 shrink-0">
                    {isActive ? (
                      <button
                        onClick={() => updateActiveVehicle()}
                        disabled={isLoading}
                        className="text-[9px] font-mono uppercase tracking-widest text-amber-400 hover:text-white transition-colors disabled:opacity-40"
                        title="Save current slider values to this profile"
                      >
                        SAVE EDIT
                      </button>
                    ) : (
                      <button
                        onClick={() => loadVehicle(vehicle)}
                        className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 hover:text-[#1A56DB] transition-colors"
                        title="Load into calculator to edit"
                      >
                        EDIT
                      </button>
                    )}
                    <button
                      onClick={() => deleteVehicle(vehicle.id)}
                      disabled={isLoading}
                      className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 hover:text-red-400 transition-colors disabled:opacity-40"
                      title="Delete this profile"
                    >
                      PURGE
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}