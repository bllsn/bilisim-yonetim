import React from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Presentation,
  Target,
} from 'lucide-react';
import { CurriculumTopic, GradeLevel } from '../types/classroom';

interface CurriculumCardProps {
  topic: CurriculumTopic | null;
  grade: GradeLevel;
  week: number;
  onChangeWeek: (nextWeek: number) => void;
  onChangeGrade: (grade: GradeLevel) => void;
  onProjectTopic: () => void;
  onToggleCompleted: (topicId: string) => void;
}

export const CurriculumCard: React.FC<CurriculumCardProps> = ({
  topic,
  grade,
  week,
  onChangeWeek,
  onChangeGrade,
  onProjectTopic,
  onToggleCompleted,
}) => {
  return (
    <section
      aria-labelledby="curriculum-heading"
      className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>MEB Müfredatı</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{grade}. Sınıf</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{week}. Hafta</span>
            </div>
            <h2
              id="curriculum-heading"
              className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100"
            >
              Ders Konusu ve Kazanım
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {([5, 6, 7, 8] as GradeLevel[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeGrade(g)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors tabular-nums ${
                  grade === g
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {g}. Sınıf
              </button>
            ))}
          </div>
        </div>

        {topic ? (
          <div className="space-y-5 p-6">
            <div>
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {topic.unit}
              </p>
              <h3 className="mt-1.5 text-2xl font-bold leading-snug text-balance text-slate-900 dark:text-slate-100">
                {topic.topic}
              </h3>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              <div className="py-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Target className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>Kazanım</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {topic.outcomeCode}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {topic.outcomeText}
                </p>
              </div>

              <div className="py-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Sınıf İçi Uygulama</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {topic.activity}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeWeek(Math.max(1, week - 1))}
                  disabled={week <= 1}
                  aria-label="Önceki hafta"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                  {week} / 36. Hafta
                </span>
                <button
                  type="button"
                  onClick={() => onChangeWeek(Math.min(36, week + 1))}
                  disabled={week >= 36}
                  aria-label="Sonraki hafta"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleCompleted(topic.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  topic.completed
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {topic.completed ? 'Konu İşlendi' : 'İşlendi Olarak İşaretle'}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
            Seçili sınıf ve hafta için müfredat kaydı bulunamadı.
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
        {topic && (
          <a
            href={`https://www.eba.gov.tr/arama?q=${encodeURIComponent(topic.ebaKeyword)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
          >
            <span>EBA İçeriklerini Aç</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}

        <button
          type="button"
          onClick={onProjectTopic}
          disabled={!topic}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-40 dark:bg-sky-600 dark:hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          <Presentation className="h-4 w-4" aria-hidden="true" />
          <span>Konuyu Tam Ekran Yansıt</span>
        </button>
      </div>
    </section>
  );
};
