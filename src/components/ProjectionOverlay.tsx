import React, { useEffect } from 'react';
import { BookOpen, Clock, ExternalLink, Target, X } from 'lucide-react';
import { CurriculumTopic } from '../types/classroom';

interface ProjectionOverlayProps {
  topic: CurriculumTopic;
  classNameLabel: string;
  periodLabel: string;
  remainingMinutes: number | null;
  liveClock: string;
  onClose: () => void;
}

export const ProjectionOverlay: React.FC<ProjectionOverlayProps> = ({
  topic,
  classNameLabel,
  periodLabel,
  remainingMinutes,
  liveClock,
  onClose,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="projection-topic-title"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950 p-8 text-slate-100 md:p-14"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-300">
          <span className="font-semibold text-white">{classNameLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{periodLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{topic.week}. Hafta</span>
          <span aria-hidden="true">·</span>
          <span className="text-sky-400">{topic.unit}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-mono text-sm text-slate-300 tabular-nums">
            <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>{liveClock}</span>
            {remainingMinutes !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">Kalan {remainingMinutes} dk</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Sunumu Kapat (ESC)</span>
          </button>
        </div>
      </div>

      <div className="mx-auto my-auto w-full max-w-5xl space-y-10 py-6">
        <div>
          <p className="text-sm font-semibold tracking-wide text-sky-400">
            Günün Dersi ve Konusu
          </p>
          <h1
            id="projection-topic-title"
            className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl"
          >
            {topic.topic}
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
              <Target className="h-4 w-4" aria-hidden="true" />
              <span>Kazanım</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{topic.outcomeCode}</span>
            </div>
            <p className="mt-3 text-lg leading-relaxed text-slate-200">
              {topic.outcomeText}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Sınıf İçi Uygulama Görevi</span>
            </div>
            <p className="mt-3 text-lg leading-relaxed text-slate-200">
              {topic.activity}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5 text-sm text-slate-400">
        <span>Bilgisayarlarınızda EBA oturumunuzu açarak etkinlik yönergesini takip edebilirsiniz.</span>
        <a
          href="https://www.eba.gov.tr"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
        >
          <span>eba.gov.tr Sitesine Git</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
