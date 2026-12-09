import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Clock,
  Download,
  FileCode2,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { CurriculumCard } from './components/CurriculumCard';
import { CurriculumManager } from './components/CurriculumManager';
import { EbaBoardPanel } from './components/EbaBoardPanel';
import { ProjectionOverlay } from './components/ProjectionOverlay';
import { SeatingManager } from './components/SeatingManager';
import { SeatingPlanView } from './components/SeatingPlanView';
import { TimetableEditor } from './components/TimetableEditor';
import { TopBar } from './components/TopBar';
import { DEFAULT_APP_STATE } from './data/defaultData';
import {
  ActiveTab,
  AppState,
  ClassGroup,
  CurriculumTopic,
  GradeLevel,
  PeriodTime,
  SeatStatus,
  WeekdayKey,
} from './types/classroom';
import {
  WEEKDAYS,
  estimateAcademicWeek,
  formatDateTr,
  formatTimeClock,
  getDayLabelTr,
  getWeekdayKeyFromDate,
  resolveCurrentPeriod,
} from './utils/scheduleUtils';

const STORAGE_KEY = 'bilisim_tahta_state_v1';
const THEME_KEY = 'bilisim_tahta_theme_v1';

declare global {
  interface Window {
    __INITIAL_BILISIM_STATE__?: AppState;
  }
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const source = raw
      ? (JSON.parse(raw) as Partial<AppState>)
      : window.__INITIAL_BILISIM_STATE__;
    if (!source) return DEFAULT_APP_STATE;
    if (!source.classes || !source.timetable || !source.curriculum || !source.periods) {
      return DEFAULT_APP_STATE;
    }
    return {
      lab: { ...DEFAULT_APP_STATE.lab, ...source.lab },
      periods: source.periods,
      timetable: source.timetable,
      classes: source.classes,
      curriculum: source.curriculum,
      currentWeekOverride:
        typeof source.currentWeekOverride === 'number'
          ? source.currentWeekOverride
          : null,
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('board');
  const [now, setNow] = useState<Date>(() => new Date());
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Schedule preview / simulation controls (null = live clock)
  const [simWeekday, setSimWeekday] = useState<WeekdayKey | null>(null);
  const [simPeriod, setSimPeriod] = useState<number>(1);

  // Temporary overrides on the live board
  const [manualClassOverride, setManualClassOverride] = useState<string | null>(null);
  const [manualGradeOverride, setManualGradeOverride] = useState<GradeLevel | null>(null);
  const [projectedTopic, setProjectedTopic] = useState<CurriculumTopic | null>(null);

  // Lab settings & JSON backup modal
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const liveWeekday = getWeekdayKeyFromDate(now);
  const effectiveWeekday = simWeekday ?? liveWeekday;
  const isWeekdayEffective = effectiveWeekday !== null;

  const periodMatch = useMemo(
    () => resolveCurrentPeriod(now, state.periods, simWeekday, simPeriod),
    [now, state.periods, simWeekday, simPeriod]
  );

  // Determine which period to use for schedule lookup (current, or upcoming during break/before)
  const targetPeriod =
    periodMatch.currentPeriod ?? periodMatch.nextPeriod ?? state.periods[0] ?? null;

  const scheduledCell =
    effectiveWeekday && targetPeriod
      ? state.timetable[effectiveWeekday]?.[targetPeriod.period] ?? null
      : null;

  const resolvedClassId = manualClassOverride ?? scheduledCell?.classId ?? null;
  const activeClass = useMemo(
    () => state.classes.find((c) => c.id === resolvedClassId) ?? null,
    [state.classes, resolvedClassId]
  );

  const effectiveWeek = state.currentWeekOverride ?? estimateAcademicWeek(now);
  const effectiveGrade: GradeLevel =
    manualGradeOverride ?? activeClass?.grade ?? 5;

  const activeTopic = useMemo(
    () =>
      state.curriculum.find(
        (t) => t.grade === effectiveGrade && t.week === effectiveWeek
      ) ?? null,
    [state.curriculum, effectiveGrade, effectiveWeek]
  );

  const effectiveDayLabel = useMemo(() => {
    if (simWeekday) {
      return `${WEEKDAYS.find((w) => w.key === simWeekday)?.label ?? ''} (Önizleme)`;
    }
    return getDayLabelTr(now);
  }, [simWeekday, now]);

  const scheduleBannerText = useMemo(() => {
    if (simWeekday) {
      const dLabel = WEEKDAYS.find((w) => w.key === simWeekday)?.label ?? '';
      return `${dLabel} · ${targetPeriod?.label ?? ''} (${targetPeriod?.start ?? ''}–${targetPeriod?.end ?? ''})`;
    }
    if (periodMatch.status === 'weekend') {
      return 'Hafta Sonu · Ders programı Pazartesi 08:30’da başlar';
    }
    if (periodMatch.status === 'active' && periodMatch.currentPeriod) {
      return `${periodMatch.currentPeriod.label} (${periodMatch.currentPeriod.start}–${periodMatch.currentPeriod.end}) · Kalan ${periodMatch.remainingMinutes} dk`;
    }
    if (periodMatch.status === 'break' && periodMatch.nextPeriod) {
      return `Teneffüs · Sıradaki: ${periodMatch.nextPeriod.label} (${periodMatch.remainingMinutes} dk sonra)`;
    }
    if (periodMatch.status === 'before' && periodMatch.nextPeriod) {
      return `Ders Öncesi · İlk Ders ${periodMatch.nextPeriod.start}`;
    }
    return 'Günlük Ders Saatleri Tamamlandı';
  }, [simWeekday, targetPeriod, periodMatch]);

  const seatingContextLabel = useMemo(() => {
    if (manualClassOverride) return 'Manuel Sınıf Seçimi';
    if (!effectiveWeekday) return 'Hafta Sonu';
    const dName = WEEKDAYS.find((w) => w.key === effectiveWeekday)?.label ?? '';
    if (periodMatch.status === 'break' && periodMatch.nextPeriod) {
      return `${dName} · Sıradaki Ders (${periodMatch.nextPeriod.label})`;
    }
    if (targetPeriod) {
      return `${dName} · ${targetPeriod.label}${scheduledCell?.note ? ` (${scheduledCell.note})` : ''}`;
    }
    return dName;
  }, [manualClassOverride, effectiveWeekday, periodMatch, targetPeriod, scheduledCell]);

  // State updaters
  const handleUpdateSeatStatus = (classId: string, pcNumber: number, status: SeatStatus) => {
    setState((prev) => ({
      ...prev,
      classes: prev.classes.map((cls) =>
        cls.id === classId
          ? {
              ...cls,
              seats: cls.seats.map((s) =>
                s.pcNumber === pcNumber ? { ...s, status } : s
              ),
            }
          : cls
      ),
    }));
  };

  const handleUpdateTimetableCell = (
    day: WeekdayKey,
    period: number,
    classId: string | null,
    note?: string
  ) => {
    setState((prev) => ({
      ...prev,
      timetable: {
        ...prev.timetable,
        [day]: {
          ...prev.timetable[day],
          [period]: { classId, note },
        },
      },
    }));
  };

  const handleUpdatePeriods = (periods: PeriodTime[]) => {
    setState((prev) => ({ ...prev, periods }));
  };

  const handleSaveClass = (updated: ClassGroup) => {
    setState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === updated.id ? updated : c)),
    }));
  };

  const handleAddClass = (newClass: ClassGroup) => {
    setState((prev) => ({
      ...prev,
      classes: [...prev.classes, newClass],
    }));
  };

  const handleDeleteClass = (classId: string) => {
    setState((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== classId),
    }));
  };

  const handleUpdateTopic = (topic: CurriculumTopic) => {
    setState((prev) => ({
      ...prev,
      curriculum: prev.curriculum.map((t) => (t.id === topic.id ? topic : t)),
    }));
  };

  const handleToggleTopicCompleted = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      curriculum: prev.curriculum.map((t) =>
        t.id === topicId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bilisim-tahta-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGithubPagesHtml = async () => {
    try {
      let htmlTemplate = '';
      const res = await fetch('./github-pages-index.html', { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (text.includes('id="root"')) {
          htmlTemplate = text;
        }
      }
      if (!htmlTemplate) {
        const hasInlineModule = Array.from(
          document.querySelectorAll('script[type="module"]')
        ).some((el) => !el.hasAttribute('src'));

        if (hasInlineModule) {
          const docClone = document.documentElement.cloneNode(true) as HTMLElement;
          const rootEl = docClone.querySelector('#root');
          if (rootEl) rootEl.innerHTML = '';
          docClone.querySelector('#bilisim-initial-state')?.remove();
          htmlTemplate = `<!doctype html>\n${docClone.outerHTML}`;
        }
      }
      if (!htmlTemplate) {
        setImportFeedback(
          'Tek dosya HTML şablonu henüz oluşturulmamış; lütfen üretim derlemesini çalıştırın.'
        );
        return;
      }

      const serializedState = JSON.stringify(state).replace(/<\/script>/gi, '<\\/script>');
      const stateScript = `<script id="bilisim-initial-state">window.__INITIAL_BILISIM_STATE__=${serializedState};</script>`;
      const cleaned = htmlTemplate.replace(
        /<script id="bilisim-initial-state">[\s\S]*?<\/script>/gi,
        ''
      );
      const finalHtml = cleaned.replace('</head>', () => `${stateScript}\n  </head>`);

      const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setImportFeedback('GitHub Pages için tek dosya index.html indirildi.');
    } catch {
      setImportFeedback('index.html oluşturulurken bir hata oluştu.');
    }
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (!parsed.classes || !parsed.timetable || !parsed.curriculum) {
          setImportFeedback('Geçersiz yedek dosyası biçimi.');
          return;
        }
        setState(parsed);
        setImportFeedback('Yedek başarıyla yüklendi.');
      } catch {
        setImportFeedback('JSON dosyası okunamadı.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Workspace Status & Schedule Simulator Toolbar */}
      <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {state.lab.schoolName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{state.lab.labName}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-800 dark:text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {formatDateTr(now)}, {getDayLabelTr(now)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatTimeClock(now)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {scheduleBannerText}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Weekday & Period Simulator */}
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Zaman Modu:
              </span>
              <select
                aria-label="Gün simülasyonu"
                value={simWeekday ?? 'live'}
                onChange={(e) => {
                  const val = e.target.value;
                  setSimWeekday(val === 'live' ? null : (val as WeekdayKey));
                  setManualClassOverride(null);
                  setManualGradeOverride(null);
                }}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none dark:text-slate-200"
              >
                <option value="live">Gerçek Zaman</option>
                {WEEKDAYS.map((w) => (
                  <option key={w.key} value={w.key}>
                    Önizle: {w.label}
                  </option>
                ))}
              </select>

              {simWeekday !== null && (
                <select
                  aria-label="Ders saati simülasyonu"
                  value={simPeriod}
                  onChange={(e) => {
                    setSimPeriod(Number(e.target.value));
                    setManualClassOverride(null);
                    setManualGradeOverride(null);
                  }}
                  className="border-l border-slate-300 bg-transparent pl-2 text-xs font-semibold text-sky-700 focus:outline-none dark:border-slate-700 dark:text-sky-400"
                >
                  {state.periods.map((p) => (
                    <option key={p.period} value={p.period}>
                      {p.label} ({p.start})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Aydınlık temaya geç' : 'Koyu tahta temasına geç'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Aydınlık</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Koyu Tahta</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadGithubPagesHtml}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60 whitespace-nowrap"
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>index.html İndir</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setImportFeedback(null);
                setConfirmReset(false);
                setShowSettingsModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ayarlar & Yedek</span>
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1440px] px-6 py-6">
        {activeTab === 'board' && (
          <div className="space-y-6">
            {/* 1. Weekday EBA Board Module */}
            <EbaBoardPanel
              isWeekday={isWeekdayEffective}
              dayLabel={effectiveDayLabel}
              autoOpenEnabled={state.lab.autoOpenEbaOnWeekdays}
              onToggleAutoOpen={() =>
                setState((prev) => ({
                  ...prev,
                  lab: {
                    ...prev.lab,
                    autoOpenEbaOnWeekdays: !prev.lab.autoOpenEbaOnWeekdays,
                  },
                }))
              }
              ebaKeyword={activeTopic?.ebaKeyword}
            />

            {/* 2. Primary Split: Seating Plan (Left ~60%) + Curriculum Topic (Right ~40%) */}
            <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <SeatingPlanView
                  activeClass={activeClass}
                  allClasses={state.classes}
                  contextLabel={seatingContextLabel}
                  manualClassOverride={manualClassOverride}
                  onSelectManualClass={(clsId) => {
                    setManualClassOverride(clsId);
                    setManualGradeOverride(null);
                  }}
                  onUpdateSeatStatus={handleUpdateSeatStatus}
                  onOpenSeatingManager={() => setActiveTab('seating')}
                />
              </div>

              <div className="xl:col-span-5">
                <CurriculumCard
                  topic={activeTopic}
                  grade={effectiveGrade}
                  week={effectiveWeek}
                  onChangeWeek={(nextWeek) =>
                    setState((prev) => ({ ...prev, currentWeekOverride: nextWeek }))
                  }
                  onChangeGrade={(g) => setManualGradeOverride(g)}
                  onProjectTopic={() => activeTopic && setProjectedTopic(activeTopic)}
                  onToggleCompleted={handleToggleTopicCompleted}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timetable' && (
          <TimetableEditor
            periods={state.periods}
            timetable={state.timetable}
            classes={state.classes}
            activeWeekday={effectiveWeekday}
            activePeriodNumber={targetPeriod?.period ?? null}
            onUpdateCell={handleUpdateTimetableCell}
            onUpdatePeriods={handleUpdatePeriods}
          />
        )}

        {activeTab === 'seating' && (
          <SeatingManager
            classes={state.classes}
            onSaveClass={handleSaveClass}
            onAddClass={handleAddClass}
            onDeleteClass={handleDeleteClass}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumManager
            curriculum={state.curriculum}
            currentWeek={effectiveWeek}
            onUpdateTopic={handleUpdateTopic}
            onProjectTopic={(topic) => setProjectedTopic(topic)}
          />
        )}
      </main>

      {projectedTopic && (
        <ProjectionOverlay
          topic={projectedTopic}
          classNameLabel={
            activeClass
              ? `${activeClass.name} (${projectedTopic.grade}. Sınıf)`
              : `${projectedTopic.grade}. Sınıf`
          }
          periodLabel={targetPeriod?.label ?? 'Ders Sunumu'}
          remainingMinutes={periodMatch.remainingMinutes}
          liveClock={formatTimeClock(now)}
          onClose={() => setProjectedTopic(null)}
        />
      )}

      {showSettingsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h3
                id="settings-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                Sınıf Bilgileri ve Veri Yedeği
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Kapat"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Okul Adı
                </label>
                <input
                  type="text"
                  value={state.lab.schoolName}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      lab: { ...prev.lab, schoolName: e.target.value },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bilişim Sınıfı / Laboratuvar Adı
                </label>
                <input
                  type="text"
                  value={state.lab.labName}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      lab: { ...prev.lab, labName: e.target.value },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Aktif Akademik Hafta (Otomatik için boş bırakın)
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <select
                    value={state.currentWeekOverride ?? 'auto'}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        currentWeekOverride:
                          e.target.value === 'auto' ? null : Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="auto">
                      Takvime Göre Otomatik ({estimateAcademicWeek(now)}. Hafta)
                    </option>
                    {Array.from({ length: 36 }, (_, idx) => idx + 1).map((w) => (
                      <option key={w} value={w}>
                        {w}. Hafta (Sabit)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Verileri Başka Tahtaya Taşı (JSON Yedekleme)
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Ders programını, oturma planlarını ve müfredatı dosya olarak dışa aktarın veya yükleyin.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadGithubPagesHtml}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub Pages index.html İndir</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Yedeği İndir (.json)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Yedekten Yükle</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJson}
                    className="hidden"
                  />

                  {confirmReset ? (
                    <button
                      type="button"
                      onClick={() => {
                        setState(DEFAULT_APP_STATE);
                        setConfirmReset(false);
                        setImportFeedback('Varsayılan verilere dönüldü.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Sıfırlamayı Onayla
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Varsayılana Sıfırla</span>
                    </button>
                  )}
                </div>
                {importFeedback && (
                  <p className="mt-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {importFeedback}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
