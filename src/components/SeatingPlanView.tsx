import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Monitor,
  Search,
  UserX,
  Users,
} from 'lucide-react';
import { ClassGroup, SeatAssignment, SeatStatus } from '../types/classroom';

interface SeatingPlanViewProps {
  activeClass: ClassGroup | null;
  allClasses: ClassGroup[];
  contextLabel: string;
  onSelectManualClass: (classId: string | null) => void;
  manualClassOverride: string | null;
  onUpdateSeatStatus: (classId: string, pcNumber: number, status: SeatStatus) => void;
  onOpenSeatingManager: () => void;
}

const NEXT_STATUS: Record<SeatStatus, SeatStatus> = {
  active: 'absent',
  absent: 'maintenance',
  maintenance: 'active',
};

export const SeatingPlanView: React.FC<SeatingPlanViewProps> = ({
  activeClass,
  allClasses,
  contextLabel,
  onSelectManualClass,
  manualClassOverride,
  onUpdateSeatStatus,
  onOpenSeatingManager,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => {
    if (!activeClass) return { total: 0, present: 0, absent: 0, maintenance: 0, empty: 0 };
    let present = 0;
    let absent = 0;
    let maintenance = 0;
    let empty = 0;
    for (const s of activeClass.seats) {
      if (s.status === 'maintenance') maintenance++;
      else if (!s.studentName.trim()) empty++;
      else if (s.status === 'absent') absent++;
      else present++;
    }
    return {
      total: activeClass.seats.length,
      present,
      absent,
      maintenance,
      empty,
    };
  }, [activeClass]);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  // Split seats into rows of 6 (3 left + aisle + 3 right)
  const rows = useMemo(() => {
    if (!activeClass) return [];
    const chunked: SeatAssignment[][] = [];
    for (let i = 0; i < activeClass.seats.length; i += 6) {
      chunked.push(activeClass.seats.slice(i, i + 6));
    }
    return chunked;
  }, [activeClass]);

  const renderSeat = (seat: SeatAssignment) => {
    const hasStudent = seat.studentName.trim().length > 0;
    const isMatch =
      normalizedQuery.length > 0 &&
      (seat.studentName.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
        `pc-${String(seat.pcNumber).padStart(2, '0')}`.includes(normalizedQuery) ||
        String(seat.pcNumber) === normalizedQuery);

    let cardStyle =
      'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600';
    let statusText = 'Hazır';
    let statusColor = 'text-emerald-700 dark:text-emerald-400';
    let StatusIcon = CheckCircle2;

    if (seat.status === 'maintenance') {
      cardStyle =
        'border-amber-300 bg-amber-50/70 dark:border-amber-800/80 dark:bg-amber-950/30';
      statusText = 'PC Arızalı';
      statusColor = 'text-amber-700 dark:text-amber-400';
      StatusIcon = AlertTriangle;
    } else if (!hasStudent) {
      cardStyle =
        'border-dashed border-slate-300 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-900/40';
      statusText = 'Boş Masa';
      statusColor = 'text-slate-500 dark:text-slate-400';
      StatusIcon = Monitor;
    } else if (seat.status === 'absent') {
      cardStyle =
        'border-rose-300 bg-rose-50/60 dark:border-rose-900/70 dark:bg-rose-950/25';
      statusText = 'Yok';
      statusColor = 'text-rose-700 dark:text-rose-400';
      StatusIcon = UserX;
    }

    if (isMatch) {
      cardStyle += ' ring-2 ring-sky-600 dark:ring-sky-400';
    }

    return (
      <button
        key={seat.pcNumber}
        type="button"
        onClick={() =>
          activeClass &&
          onUpdateSeatStatus(activeClass.id, seat.pcNumber, NEXT_STATUS[seat.status])
        }
        title="Durumu değiştirmek için tıklayın (Hazır → Yok → PC Arızalı)"
        className={`flex min-h-[84px] flex-col justify-between rounded-lg border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${cardStyle}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
            PC-{String(seat.pcNumber).padStart(2, '0')}
          </span>
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${statusColor}`}>
            <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{statusText}</span>
          </span>
        </div>

        <div className="mt-2">
          <p
            className={`truncate text-sm font-semibold ${
              hasStudent
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {hasStudent ? seat.studentName : 'Atanmamış'}
          </p>
          {seat.studentNumber && hasStudent && (
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              No: {seat.studentNumber}
            </p>
          )}
        </div>
      </button>
    );
  };

  return (
    <section
      aria-labelledby="seating-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Bilişim Sınıfı Oturma Planı</span>
            <span aria-hidden="true">·</span>
            <span>{contextLabel}</span>
            {activeClass && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-slate-700 dark:text-slate-300">
                  {stats.present} Hazır / {stats.absent} Yok / {stats.maintenance} Arızalı
                </span>
              </>
            )}
          </div>
          <h2
            id="seating-heading"
            className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {activeClass ? `${activeClass.name} Sınıfı Bilgisayar Yerleşimi` : 'Şu An Ders Atanmamış'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Öğrenci veya PC ara..."
              aria-label="Öğrenci veya bilgisayar ara"
              className="w-48 rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <select
            aria-label="Sınıf seçimi"
            value={manualClassOverride ?? ''}
            onChange={(e) => onSelectManualClass(e.target.value || null)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">Programa Göre Otomatik</option>
            {allClasses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.grade}. Sınıf)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenSeatingManager}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Planı Düzenle</span>
          </button>
        </div>
      </div>

      {!activeClass ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <Monitor className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-slate-800 dark:text-slate-200">
            Bu ders saatinde bilişim sınıfında kayıtlı bir ders bulunmuyor.
          </p>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Yukarıdaki açılır listeden herhangi bir sınıfı seçerek oturma planını tahtaya yansıtabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="p-6">
          {/* Interactive Whiteboard & Teacher Desk Orientation Strip */}
          <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="flex items-center justify-center rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 md:col-span-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Etkileşimli Tahta (Ön Cephe)
            </div>
            <div className="flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
              Öğretmen Masası
            </div>
          </div>

          {/* Computer Lab Workstation Grid: 3 left + corridor + 3 right */}
          <div className="space-y-3">
            {rows.map((rowSeats, rowIndex) => {
              const leftBank = rowSeats.slice(0, 3);
              const rightBank = rowSeats.slice(3, 6);
              return (
                <div
                  key={rowIndex}
                  className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_28px_1fr]"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {leftBank.map(renderSeat)}
                  </div>
                  <div
                    aria-hidden="true"
                    className="hidden items-center justify-center text-[10px] font-medium tracking-widest text-slate-400 lg:flex"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    KORİDOR
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {rightBank.map(renderSeat)}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            İpucu: Bir masaya tıklayarak öğrencinin derste yoklama veya bilgisayar arıza durumunu (Hazır → Yok → PC Arızalı) hızlıca değiştirebilirsiniz.
          </p>
        </div>
      )}
    </section>
  );
};
