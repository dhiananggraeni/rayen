export type ThemeMode = 'light' | 'dark' | 'soft-green' | 'soft-blue';

export type MainTab = 'beranda' | 'edukasi' | 'pemantauan' | 'luka-ai' | 'profil';
export type EdukasiSubTab = 'materi' | 'skrining' | 'kuis';
export type PemantauanSubTab = 'glucose' | 'bmi' | 'diet' | 'medication';
export type LukaSubTab = 'foot' | 'ai-analysis' | 'history';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'admin';
  consentGiven: boolean;
  consentWoundPhotoAdmin: boolean;
  createdAt: string;
}

export interface GlucoseLog {
  id: string;
  date: string;
  time: string;
  timingType: 'Puasa' | '1 Jam Setelah Makan' | '2 Jam Setelah Makan' | 'Sewaktu';
  valueMgDl: number;
  notes?: string;
  createdAt: string;
}

export interface BmiLog {
  id: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  category: string;
  statusKey: 'under' | 'normal' | 'over' | 'obese';
  createdAt: string;
}

export interface MedicationReminder {
  id: string;
  name: string;
  dosageNote: string;
  scheduleTime: string;
  mealTiming: 'Sebelum makan' | 'Saat makan' | 'Sesudah makan' | 'Sebelum tidur';
  takenDates: string[];
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: Record<string, number>;
  createdAt: string;
}

export type ScreeningSymptomKey =
  | 'poliuria'
  | 'polidipsia'
  | 'polifagia'
  | 'penurunan_bb'
  | 'mudah_lelah'
  | 'penglihatan_kabur'
  | 'luka_sulit_sembuh'
  | 'kesemutan';

export interface RiskScreeningAnswers {
  alreadyDiagnosed: boolean;
  gender: 'male' | 'female';
  ageYears: number;
  heightCm: number;
  weightKg: number;
  waistCm: number;
  physicalActivity: 'yes' | 'no';
  dailyVeggies: 'daily' | 'notDaily';
  bpMedication: 'no' | 'yes';
  highGlucoseHistory: 'no' | 'yes';
  familyHistory: 'none' | 'secondDegree' | 'firstDegree';
  symptoms: ScreeningSymptomKey[];
}

export interface RiskScreeningResult {
  id: string;
  alreadyDiagnosed: boolean;
  dmScore: number;
  bmi: number;
  dmCategory:
    | 'Risiko Rendah'
    | 'Sedikit Meningkat'
    | 'Risiko Sedang'
    | 'Risiko Tinggi'
    | 'Risiko Sangat Tinggi'
    | 'Sudah Terdiagnosis DM';
  meetsIndonesianCutoff: boolean;
  footRiskLevel: 'Perawatan Rutin' | 'Perlu Perhatian Khusus' | 'Segera Periksa ke Perawat/Dokter';
  recommendations: string[];
  canDoFootExercise: boolean;
  footExerciseNote: string;
  answers: RiskScreeningAnswers;
  createdAt: string;
}

export interface FootExerciseSession {
  id: string;
  completedSteps: number;
  totalSteps: number;
  durationSeconds: number;
  hadFootDiscomfort: boolean;
  createdAt: string;
}

export type WoundColorKey = 'kemerahan' | 'kuning' | 'hitam' | 'putih';

export interface WoundAiResult {
  qualityCheck: {
    isAcceptable: boolean;
    sharpness: 'jelas' | 'agak_buram' | 'buram';
    lighting: 'cukup' | 'terlalu_gelap' | 'silau';
    visibility: 'jelas' | 'terhalang';
    reason: string;
  };
  woundAreaDetection: string;
  detectedColors: WoundColorKey[];
  tissueCharacteristics: {
    granulation: string;
    slough: string;
    eschar: string;
    epithelial: string;
  };
  unassessableParts: string;
}

export interface WoundRecord {
  id: string;
  photoDataUrl: string;
  patientNotes: string;
  dangerSymptoms: string[];
  hasDangerAlert: boolean;
  aiResult: WoundAiResult;
  capturedAt: string;
}
