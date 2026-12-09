import React, { useMemo, useState } from 'react';
import { CheckCircle2, Edit3, Presentation, Search } from 'lucide-react';
import { CurriculumTopic, GradeLevel } from '../types/classroom';

interface CurriculumManagerProps {
  curriculum: CurriculumTopic[];
  currentWeek: number;
  onUpdateTopic: (topic: CurriculumTopic) => void;
  onProjectTopic: (topic: CurriculumTopic) => void;
}

export const CurriculumManager: React.FC<CurriculumManagerProps> = ({
  curriculum,
  currentWeek,
  onUpdateTopic,
  onProjectTopic,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(5);
  const [search, setSearch] = useState('');
  const [editingTopic, setEditingTopic] = useState<CurriculumTopic | null>(null);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return curriculum
      .filter((t) => t.grade === selectedGrade)
      .filter(
        (t) =>
          !q ||
          t.topic.toLocaleLowerCase('tr-TR').includes(q) ||
          t.unit.toLocaleLowerCase('tr-TR').includes(q) ||
          t.outcomeCode.toLocaleLowerCase('tr-TR').includes(q) ||
          String(t.week) === q
      )
      .sort((a, b) => a.week - b.week);
  }, [curriculum, selectedGrade, search]);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopic) return;
    onUpdateTopic(editingTopic);
    setEditingTopic(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            MEB Bilişim Teknolojileri Yıllık Müfredatı
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            36 haftalık kazanım ve etkinlik planını inceleyin, düzenleyin veya doğrudan tahtaya yansıtın.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Konu, ünite veya hafta ara..."
              className="w-56 rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {([5, 6, 7, 8] as GradeLevel[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGrade(g)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  selectedGrade === g
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {g}. Sınıf
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[840px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50">
              <th className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Hafta
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Ünite ve Konu
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Kazanım
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Durum
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300">
                İşlemler
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredTopics.map((item) => {
              const isCurrent = item.week === currentWeek;
              return (
                <tr
                  key={item.id}
                  className={
                    isCurrent
                      ? 'bg-sky-50/60 dark:bg-sky-950/25'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                  }
                >
                  <td className="px-4 py-3.5 align-top font-mono text-xs font-bold text-slate-700 tabular-nums dark:text-slate-300 whitespace-nowrap">
                    {item.week}. Hafta
                    {isCurrent && (
                      <div className="mt-1 font-sans text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                        Aktif Hafta
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.unit}
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {item.topic}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.activity}
                    </p>
                  </td>
                  <td className="max-w-xs px-4 py-3.5 align-top">
                    <p className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {item.outcomeCode}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {item.outcomeText}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTopic({ ...item, completed: !item.completed })
                      }
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        item.completed
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.completed ? 'İşlendi' : 'Planlandı'}</span>
                    </button>
                  </td>
                  <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTopic({ ...item })}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Düzenle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onProjectTopic(item)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-700"
                      >
                        <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Yansıt</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editingTopic && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {editingTopic.grade}. Sınıf · {editingTopic.week}. Hafta Konusunu Düzenle
            </h3>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Ünite Adı
                </label>
                <input
                  type="text"
                  required
                  value={editingTopic.unit}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, unit: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Konu Başlığı
                </label>
                <input
                  type="text"
                  required
                  value={editingTopic.topic}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, topic: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kazanım Kodu
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTopic.outcomeCode}
                    onChange={(e) =>
                      setEditingTopic({ ...editingTopic, outcomeCode: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    EBA Arama Kelimesi
                  </label>
                  <input
                    type="text"
                    value={editingTopic.ebaKeyword}
                    onChange={(e) =>
                      setEditingTopic({ ...editingTopic, ebaKeyword: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Kazanım Açıklaması
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingTopic.outcomeText}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, outcomeText: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Sınıf İçi Uygulama / Etkinlik
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingTopic.activity}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, activity: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingTopic(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                Değişiklikleri Kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
