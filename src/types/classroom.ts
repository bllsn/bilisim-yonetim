export type WeekdayKey = 'pazartesi' | 'sali' | 'carsamba' | 'persembe' | 'cuma';

export type GradeLevel = 5 | 6 | 7 | 8;

export interface PeriodTime {
  period: number; // 1..8
  label: string;  // e.g. "1. Ders"
  start: string;  // "HH:mm"
  end: string;    // "HH:mm"
}

export interface TimetableCell {
  classId: string | null; // e.g. "5-A", "6-B", or null when free
  note?: string;
}

export type WeeklyTimetable = Record<WeekdayKey, Record<number, TimetableCell>>;

export type SeatStatus = 'active' | 'absent' | 'maintenance';

export interface SeatAssignment {
  pcNumber: number; // 1..N
  studentName: string;
  studentNumber?: string;
  status: SeatStatus;
}

export interface ClassGroup {
  id: string; // e.g. "5-A"
  name: string; // e.g. "5-A"
  grade: GradeLevel;
  seats: SeatAssignment[];
}

export interface CurriculumTopic {
  id: string;
  grade: GradeLevel;
  week: number; // 1..36
  unit: string;
  topic: string;
  outcomeCode: string;
  outcomeText: string;
  activity: string;
  ebaKeyword: string;
  completed?: boolean;
}

export interface LabConfig {
  schoolName: string;
  labName: string;
  teacherName: string;
  totalPcs: number;
  columns: number; // e.g., 6 (3 left + aisle + 3 right)
  autoOpenEbaOnWeekdays: boolean;
  boardUrl: string;
}

export interface AppState {
  lab: LabConfig;
  periods: PeriodTime[];
  timetable: WeeklyTimetable;
  classes: ClassGroup[];
  curriculum: CurriculumTopic[];
  currentWeekOverride: number | null; // null = auto from school calendar
}

export type ActiveTab = 'board' | 'timetable' | 'seating' | 'curriculum';
