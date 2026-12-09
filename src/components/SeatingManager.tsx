import React, { useState } from 'react';
import { ArrowLeftRight, Plus, Shuffle, Trash2, Upload } from 'lucide-react';
import { ClassGroup, GradeLevel, SeatAssignment, SeatStatus } from '../types/classroom';

interface SeatingManagerProps {
  classes: ClassGroup[];
  onSaveClass: (updated: ClassGroup) => void;
  onAddClass: (newClass: ClassGroup) => void;
  onDeleteClass: (classId: string) => void;
}

export const SeatingManager: React.FC<SeatingManagerProps> = ({
  classes,
  onSaveClass,
  onAddClass,
  onDeleteClass,
}) => {
  const [selectedId, setSelectedId] = useState<string>(classes[0]?.id ?? '');
  const [swapFirstPc, setSwapFirstPc] = useState<number | null>(null);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [showNewClass, setShowNewClass] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState<GradeLevel>(5);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const selectedClass = classes.find((c) => c.id === selectedId) ?? classes[0] ?? null;

  const handleSeatFieldChange = (
    pcNumber: number,
    patch: Partial<SeatAssignment>
  ) => {
    if (!selectedClass) return;
    const nextSeats = selectedClass.seats.map((s) =>
      s.pcNumber === pcNumber ? { ...s, ...patch } : s
    );
    onSaveClass({ ...selectedClass, seats: nextSeats });
  };

  const handleSwapClick = (pcNumber: number) => {
    if (!selectedClass) return;
    if (swapFirstPc === null) {
      setSwapFirstPc(pcNumber);
      return;
    }
    if (swapFirstPc === pcNumber) {
      setSwapFirstPc(null);
      return;
    }
    const first = selectedClass.seats.find((s) => s.pcNumber === swapFirstPc);
    const second = selectedClass.seats.find((s) => s.pcNumber === pcNumber);
    if (!first || !second) {
      setSwapFirstPc(null);
      return;
    }
    const nextSeats = selectedClass.seats.map((s) => {
      if (s.pcNumber === swapFirstPc) {
        return {
          ...s,
          studentName: second.studentName,
          studentNumber: second.studentNumber,
        };
      }
      if (s.pcNumber === pcNumber) {
        return {
          ...s,
          studentName: first.studentName,
          studentNumber: first.studentNumber,
        };
      }
      return s;
    });
    onSaveClass({ ...selectedClass, seats: nextSeats });
    setSwapFirstPc(null);
  };

  const handleShuffle = () => {
    if (!selectedClass) return;
    const assignableSeats = selectedClass.seats.filter((s) => s.status !== 'maintenance');
    const students = assignableSeats
      .map((s) => ({ name: s.studentName, num: s.studentNumber }))
      .filter((x) => x.name.trim().length > 0);

    for (let i = students.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [students[i], students[j]] = [students[j], students[i]];
    }

    let idx = 0;
    const nextSeats = selectedClass.seats.map((s) => {
      if (s.status === 'maintenance') return s;
      const stu = students[idx++];
      return {
        ...s,
        studentName: stu ? stu.name : '',
        studentNumber: stu ? stu.num : '',
      };
    });
    onSaveClass({ ...selectedClass, seats: nextSeats });
  };

  const handleBulkApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass) return;
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    let lineIdx = 0;
    const nextSeats = selectedClass.seats.map((s) => {
      if (s.status === 'maintenance') return s;
      const name = lines[lineIdx++] ?? '';
      return {
        ...s,
        studentName: name,
        studentNumber: name ? s.studentNumber || String(100 + s.pcNumber) : '',
        status: 'active' as SeatStatus,
      };
    });
    onSaveClass({ ...selectedClass, seats: nextSeats });
    setBulkText('');
    setShowBulkImport(false);
  };

  const handleChangePcCount = (count: number) => {
    if (!selectedClass) return;
    const nextSeats: SeatAssignment[] = Array.from({ length: count }, (_, idx) => {
      const pcNumber = idx + 1;
      const existing = selectedClass.seats.find((s) => s.pcNumber === pcNumber);
      return (
        existing ?? {
          pcNumber,
          studentName: '',
          studentNumber: '',
          status: 'active',
        }
      );
    });
    onSaveClass({ ...selectedClass, seats: nextSeats });
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClassName.trim().toLocaleUpperCase('tr-TR');
    if (!trimmed || classes.some((c) => c.id === trimmed)) return;
    const count = selectedClass?.seats.length ?? 24;
    const newGroup: ClassGroup = {
      id: trimmed,
      name: trimmed,
      grade: newClassGrade,
      seats: Array.from({ length: count }, (_, idx) => ({
        pcNumber: idx + 1,
        studentName: '',
        studentNumber: '',
        status: 'active',
      })),
    };
    onAddClass(newGroup);
    setSelectedId(newGroup.id);
    setNewClassName('');
    setShowNewClass(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Sınıf Oturma Planları Yönetimi
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Her sınıfın bilgisayar yerleşimini düzenleyin, toplu öğrenci listesi aktarın veya yer değiştirin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowNewClass((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Yeni Sınıf Ekle</span>
          </button>
        </div>
      </div>

      {showNewClass && (
        <form
          onSubmit={handleCreateClass}
          className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Sınıf Adı (Örn: 6-C)
            </label>
            <input
              type="text"
              required
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="6-C"
              className="mt-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Sınıf Düzeyi
            </label>
            <select
              value={newClassGrade}
              onChange={(e) => setNewClassGrade(Number(e.target.value) as GradeLevel)}
              className="mt-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value={5}>5. Sınıf</option>
              <option value={6}>6. Sınıf</option>
              <option value={7}>7. Sınıf</option>
              <option value={8}>8. Sınıf</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600"
          >
            Sınıfı Oluştur
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          {classes.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedId(c.id);
                setSwapFirstPc(null);
                setConfirmDelete(false);
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedClass?.id === c.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {selectedClass && (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Bilgisayar sayısı"
              value={selectedClass.seats.length}
              onChange={(e) => handleChangePcCount(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value={18}>18 Bilgisayar</option>
              <option value={24}>24 Bilgisayar</option>
              <option value={30}>30 Bilgisayar</option>
            </select>

            <button
              type="button"
              onClick={() => setShowBulkImport((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Toplu Liste Yapıştır</span>
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kura ile Dağıt</span>
            </button>

            {classes.length > 1 && (
              confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteClass(selectedClass.id);
                    const next = classes.find((c) => c.id !== selectedClass.id);
                    if (next) setSelectedId(next.id);
                    setConfirmDelete(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Silmeyi Onayla ({selectedClass.name})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sınıfı Sil</span>
                </button>
              )
            )}
          </div>
        )}
      </div>

      {showBulkImport && selectedClass && (
        <form
          onSubmit={handleBulkApply}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Her satıra 1 öğrenci adı yazın veya e-Okul listenizden yapıştırın (PC-01’den başlayarak yerleşir):
          </label>
          <textarea
            rows={5}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Zeynep Yılmaz\nEmirhan Kaya\nElif Demir'}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBulkImport(false)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
            >
              İptal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
            >
              Listeyi Uygula
            </button>
          </div>
        </form>
      )}

      {selectedClass && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          {swapFirstPc !== null && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
              <span>
                PC-{String(swapFirstPc).padStart(2, '0')} seçildi. Yer değiştirmek istediğiniz ikinci bilgisayarın "Yer Değiştir" düğmesine basın.
              </span>
              <button
                type="button"
                onClick={() => setSwapFirstPc(null)}
                className="underline"
              >
                İptal
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedClass.seats.map((seat) => {
              const isSwapSelected = swapFirstPc === seat.pcNumber;
              return (
                <div
                  key={seat.pcNumber}
                  className={`rounded-lg border p-3.5 ${
                    isSwapSelected
                      ? 'border-sky-600 bg-sky-50/50 dark:border-sky-500 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                      PC-{String(seat.pcNumber).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSwapClick(seat.pcNumber)}
                        className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors ${
                          isSwapSelected
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                        <span>{isSwapSelected ? 'Seçili' : 'Yer Değiştir'}</span>
                      </button>

                      <select
                        aria-label={`PC-${seat.pcNumber} durumu`}
                        value={seat.status}
                        onChange={(e) =>
                          handleSeatFieldChange(seat.pcNumber, {
                            status: e.target.value as SeatStatus,
                          })
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="active">Hazır</option>
                        <option value="absent">Yok</option>
                        <option value="maintenance">Arızalı</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-[1fr_84px] gap-2">
                    <input
                      type="text"
                      value={seat.studentName}
                      onChange={(e) =>
                        handleSeatFieldChange(seat.pcNumber, {
                          studentName: e.target.value,
                        })
                      }
                      placeholder="Öğrenci Adı Soyadı"
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={seat.studentNumber ?? ''}
                      onChange={(e) =>
                        handleSeatFieldChange(seat.pcNumber, {
                          studentNumber: e.target.value,
                        })
                      }
                      placeholder="Okul No"
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
