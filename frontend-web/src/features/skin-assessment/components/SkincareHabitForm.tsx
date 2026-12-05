import React from 'react';

export const SkincareHabitForm: React.FC<{
  habits: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
}> = ({ habits, onChange }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
    <label className="space-y-1">
      <span className="font-semibold text-ink">Rutinitas Saat Ini (Opsional)</span>
      <select
        value={habits.current_routine || 'Basic (Cleanser + Moisturizer/SPF)'}
        onChange={(e) => onChange({ ...habits, current_routine: e.target.value })}
        className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
      >
        <option value="None">Belum ada rutinitas</option>
        <option value="Basic (Cleanser + Moisturizer/SPF)">Dasar (Cleanser + Pelembap/SPF)</option>
        <option value="Multi-step">Multi-tahap (Serum / Eksfolian)</option>
      </select>
    </label>
    <label className="space-y-1">
      <span className="font-semibold text-ink">Frekuensi Sunscreen (Opsional)</span>
      <select
        value={habits.sunscreen_frequency || 'Daily'}
        onChange={(e) => onChange({ ...habits, sunscreen_frequency: e.target.value })}
        className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
      >
        <option value="Daily">Setiap hari</option>
        <option value="Sometimes">Kadang-kadang</option>
        <option value="Rarely / Never">Jarang / Tidak pernah</option>
      </select>
    </label>
    <label className="space-y-1">
      <span className="font-semibold text-ink">Paparan Sinar Matahari</span>
      <select
        value={habits.sun_exposure || 'Moderate'}
        onChange={(e) => onChange({ ...habits, sun_exposure: e.target.value })}
        className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
      >
        <option value="Low (Mostly indoors)">Rendah (Sebagian besar di dalam ruangan)</option>
        <option value="Moderate">Sedang</option>
        <option value="High (Outdoor)">Tinggi (Banyak di luar ruangan)</option>
      </select>
    </label>
  </div>
);
