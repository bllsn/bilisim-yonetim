import { PeriodTime, WeekdayKey } from '../types/classroom';

export const WEEKDAYS: { key: WeekdayKey; label: string; short: string; jsDay: number }[] = [
  { key: 'pazartesi', label: 'Pazartesi', short: 'Pzt', jsDay: 1 },
  { key: 'sali', label: 'Salı', short: 'Sal', jsDay: 2 },
  { key: 'carsamba', label: 'Çarşamba', short: 'Çar', jsDay: 3 },
  { key: 'persembe', label: 'Perşembe', short: 'Per', jsDay: 4 },
  { key: 'cuma', label: 'Cuma', short: 'Cum', jsDay: 5 },
];

export function getWeekdayKeyFromDate(date: Date): WeekdayKey | null {
  const day = date.getDay(); // 0=Sun, 1=Mon .. 5=Fri, 6=Sat
  const match = WEEKDAYS.find((w) => w.jsDay === day);
  return match ? match.key : null;
}

export function getDayLabelTr(date: Date): string {
  const names = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  return names[date.getDay()];
}

export function formatTimeClock(date: Date): string {
  return date.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTr(date: Date): string {
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export interface PeriodMatch {
  status: 'active' | 'break' | 'before' | 'after' | 'weekend';
  currentPeriod: PeriodTime | null;
  nextPeriod: PeriodTime | null;
  remainingMinutes: number | null;
}

export function resolveCurrentPeriod(
  date: Date,
  periods: PeriodTime[],
  simulatedWeekday: WeekdayKey | null,
  simulatedPeriod: number | null
): PeriodMatch {
  if (simulatedWeekday !== null) {
    const chosen = periods.find((p) => p.period === (simulatedPeriod ?? 1)) ?? periods[0] ?? null;
    return {
      status: 'active',
      currentPeriod: chosen,
      nextPeriod: null,
      remainingMinutes: chosen ? toMinutes(chosen.end) - toMinutes(chosen.start) : null,
    };
  }

  const weekday = getWeekdayKeyFromDate(date);
  if (!weekday) {
    return {
      status: 'weekend',
      currentPeriod: null,
      nextPeriod: periods[0] ?? null,
      remainingMinutes: null,
    };
  }

  const sorted = [...periods].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  if (sorted.length === 0) {
    return { status: 'after', currentPeriod: null, nextPeriod: null, remainingMinutes: null };
  }

  const nowMinutes = date.getHours() * 60 + date.getMinutes();

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    const startMin = toMinutes(p.start);
    const endMin = toMinutes(p.end);

    if (nowMinutes >= startMin && nowMinutes < endMin) {
      return {
        status: 'active',
        currentPeriod: p,
        nextPeriod: sorted[i + 1] ?? null,
        remainingMinutes: endMin - nowMinutes,
      };
    }

    if (nowMinutes < startMin) {
      return {
        status: i === 0 ? 'before' : 'break',
        currentPeriod: null,
        nextPeriod: p,
        remainingMinutes: startMin - nowMinutes,
      };
    }
  }

  return {
    status: 'after',
    currentPeriod: null,
    nextPeriod: null,
    remainingMinutes: null,
  };
}

/**
 * Estimates the current Turkish MEB academic week (1..36) starting early September.
 */
export function estimateAcademicWeek(date: Date): number {
  const year = date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;
  // Second Monday of September approximation (Sept 8)
  const termStart = new Date(year, 8, 8);
  const diffDays = Math.floor((date.getTime() - termStart.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 1;
  const rawWeek = Math.floor(diffDays / 7) + 1;
  return Math.min(36, Math.max(1, rawWeek));
}

export function buildWindowsAutostartScript(appUrl: string, ebaUrl: string): string {
  return `@echo off
REM Bilisim Sinifi Etkilesimli Tahta - Hafta Ici Otomatik EBA ve Tahta Acilis Betigi
REM Windows Gorev Zamanlayici (Task Scheduler) ile Pazartesi-Cuma 08:00'de calistirin.

for /f %%i in ('powershell -NoProfile -Command "(Get-Date).DayOfWeek.value__ "') do set DOW=%%i

REM 1=Pazartesi .. 5=Cuma (0=Pazar, 6=Cumartesi)
if %DOW% GEQ 1 if %DOW% LEQ 5 (
    start "" msedge --start-maximized "${ebaUrl}" "${appUrl}"
)
exit /b 0
`;
}

export function buildPardusEtapAutostartScript(appUrl: string, ebaUrl: string): string {
  return `#!/usr/bin/env bash
# Bilişim Sınıfı Pardus ETAP Etkileşimli Tahta — Hafta İçi Otomatik Başlatma Betiği
# ~/.config/autostart/bilisim-tahta.desktop üzerinden oturum açılışında çalıştırın.

GUN=$(date +%u) # 1=Pazartesi .. 5=Cuma

if [ "$GUN" -ge 1 ] && [ "$GUN" -le 5 ]; then
  chromium --start-maximized "${ebaUrl}" "${appUrl}" &
fi
`;
}
