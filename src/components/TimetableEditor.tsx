import React, { useState } from 'react';
import { Clock, Save } from 'lucide-react';
import { ClassGroup, PeriodTime, WeekdayKey, WeeklyTimetable } from '../types/classroom';
import { WEEKDAYS } from '../utils/scheduleUtils';

interface TimetableEditorProps {
  periods: PeriodTime[];
  timetable: WeeklyTimetable;
  classes: ClassGroup[];
  activeWeekday: WeekdayKey | null;
  activePeriodNumber: number | null;
  onUpdateCell: (day: WeekdayKey, period: number, classId: string | null, note?: string) => void;
  onUpdatePeriods: (periods: PeriodTime[]) => void;
}

export const TimetableEditor: React.FC<TimetableEditorProps> = ({
  periods,
  timetable,
  classes,
  activeWeekday,
  activePeriodNumber,
  onUpdateCell,
  onUpdatePeriods,
}) => {
  const [editingCell, setEditingCell] = useState<{ day: WeekdayKey; period: number } | null>(null);
  const [draftClassId, setDraftClassId] = useState<string>('');
  const [draftNote, setDraftNote] = useState<string>('');
  const [showBellTimes, setShowBellTimes] = useState(false);
  const [draftPeriods, setDraftPeriods] = useState<PeriodTime[]>(periods);

  const openEditor = (day: WeekdayKey, period: number) => {
    const cell = timetable[day]?.[period];
    setEditingCell({ day, period });
    setDraftClassId(cell?.classId ?? '');
    setDraftNote(cell?.note ?? '');
  };

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell) return;
    onUpdateCell(
      editingCell.day,
      editingCell.period,
      draftClassId || null,
      draftNote.trim() || undefined
    );
    setEditingCell(null);
  };

  const handleSaveBells = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePeriods(draftPeriods);
    setShowBellTimes(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Bilişim Sınıfı Haftalık Ders Programı
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Herhangi bir ders saatine tıklayarak dersi olan sınıfı değiştirin; canlı tahta otomatik güncellenir.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftPeriods(periods);
            setShowBellTimes((v) => !v);
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showBellTimes ? 'Zil Saatlerini Gizle' : 'Zil Saatlerini Düzenle'}</span>
        </button>
      </div>

      {showBellTimes && (
        <form
          onSubmit={handleSaveBells}
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Ders Saatleri (Zil Programı)
            </h3>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saatleri Kaydet</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {draftPeriods.map((p, idx) => (
              <div
                key={p.period}
                className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
              >
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {p.label}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="time"
                    value={p.start}
                    onChange={(e) => {
                      const next = [...draftPeriods];
                      next[idx] = { ...p, start: e.target.value };
                      setDraftPeriods(next);
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-400">–</span>
                  <input
                    type="time"
                    value={p.end}
                    onChange={(e) => {
                      const next = [...draftPeriods];
                      next[idx] = { ...p, end: e.target.value };
                      setDraftPeriods(next);
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50">
              <th className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Ders / Saat
              </th>
              {WEEKDAYS.map((day) => (
                <th
                  key={day.key}
                  className={`px-4 py-3 text-xs font-semibold ${
                    activeWeekday === day.key
                      ? 'text-sky-700 dark:text-sky-400'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {day.label}
                  {activeWeekday === day.key && ' (Bugün)'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {periods.map((period) => (
              <tr key={period.period}>
                <td className="border-r border-slate-200 px-4 py-3 align-top dark:border-slate-800">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {period.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {period.start} – {period.end}
                  </p>
                </td>
                {WEEKDAYS.map((day) => {
                  const cell = timetable[day.key]?.[period.period];
                  const isNow =
                    activeWeekday === day.key && activePeriodNumber === period.period;
                  const hasClass = Boolean(cell?.classId);

                  return (
                    <td key={day.key} className="p-2 align-top">
                      <button
                        type="button"
                        onClick={() => openEditor(day.key, period.period)}
                        className={`flex h-full min-h-[64px] w-full flex-col justify-between rounded-lg border p-2.5 text-left transition-colors ${
                          isNow
                            ? 'border-sky-600 bg-sky-50 dark:border-sky-500 dark:bg-sky-950/40'
                            : hasClass
                            ? 'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600'
                            : 'border-dashed border-slate-200 bg-slate-50/60 text-slate-400 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900/30'
                        }`}
                      >
                        <span
                          className={`text-sm font-bold ${
                            hasClass
                              ? 'text-slate-900 dark:text-slate-100'
                              : 'font-normal text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {cell?.classId ?? 'Boş'}
                        </span>
                        {cell?.note && (
                          <span className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {cell.note}
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingCell && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveCell}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {WEEKDAYS.find((w) => w.key === editingCell.day)?.label} · {editingCell.period}. Ders
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Dersi Olan Sınıf
                </label>
                <select
                  value={draftClassId}
                  onChange={(e) => setDraftClassId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">Boş Ders (Sınıf Yok)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.grade}. Sınıf)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Ders Notu (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Örn: Uygulama, EBA Modülü, Seçmeli Kodlama"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
