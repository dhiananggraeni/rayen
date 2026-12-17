import type {
  GlucoseLog,
  RiskScreeningAnswers,
  RiskScreeningResult,
  WoundAiResult,
  WoundColorKey,
} from '../types/diacare';

export interface BmiEvaluation {
  bmi: number;
  category: string;
  statusKey: 'under' | 'normal' | 'over' | 'obese';
  explanation: string;
  limitationNote: string;
}

export function evaluateBmiAsiaPacific(weightKg: number, heightCm: number): BmiEvaluation {
  if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
    throw new Error('Masukkan berat badan yang valid (20 – 300 kg).');
  }
  if (!Number.isFinite(heightCm) || heightCm < 80 || heightCm > 250) {
    throw new Error('Masukkan tinggi badan yang valid (80 – 250 cm).');
  }
  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;

  let category = 'Normal (Ideal)';
  let statusKey: BmiEvaluation['statusKey'] = 'normal';
  let explanation =
    'Berat badan Anda berada dalam rentang ideal menurut patokan Kemenkes RI untuk wilayah Asia-Pasifik. Pertahankan pola makan 3J dan aktivitas fisik teratur.';

  if (bmi < 18.5) {
    category = 'Berat Badan Kurang';
    statusKey = 'under';
    explanation =
      'Berat badan Anda masih di bawah batas normal (< 18,5 kg/m²). Diskusikan pilihan porsi makan bergizi seimbang bersama dokter atau ahli gizi.';
  } else if (bmi >= 23 && bmi < 25) {
    category = 'Berat Badan Lebih';
    statusKey = 'over';
    explanation =
      'Berat badan Anda berada pada kategori berlebih (23,0 – 24,9 kg/m²). Mengatur porsi 3J dan rutin berjalan kaki membantu menurunkan risiko gula darah tinggi.';
  } else if (bmi >= 25) {
    category = 'Obesitas';
    statusKey = 'obese';
    explanation =
      'IMT Anda ≥ 25,0 kg/m² (kategori obesitas Asia-Pasifik). Penurunan berat badan bertahap secara aman sangat membantu mengendalikan gula darah.';
  }

  return {
    bmi,
    category,
    statusKey,
    explanation,
    limitationNote:
      'Perhitungan IMT merupakan perkiraan awal status gizi (tidak mengukur komposisi otot dan lemak secara langsung) dan tidak menggantikan konsultasi ahli gizi.',
  };
}

export interface GlucoseSummary {
  count: number;
  latest: GlucoseLog | null;
  average: number | null;
  min: number | null;
  max: number | null;
  educationalNote: string;
}

export function summarizeGlucoseLogs(logs: GlucoseLog[]): GlucoseSummary {
  if (logs.length === 0) {
    return {
      count: 0,
      latest: null,
      average: null,
      min: null,
      max: null,
      educationalNote:
        'Catatan ini membantu Anda dan petugas kesehatan melihat naik turunnya gula darah harian. Batas gula darah yang aman ditentukan secara individual oleh dokter.',
    };
  }
  const sorted = [...logs].sort((a, b) =>
    `${b.date}T${b.time || '00:00'}`.localeCompare(`${a.date}T${a.time || '00:00'}`),
  );
  const values = sorted.map((l) => l.valueMgDl);
  const sum = values.reduce((acc, v) => acc + v, 0);

  return {
    count: sorted.length,
    latest: sorted[0],
    average: Math.round(sum / values.length),
    min: Math.min(...values),
    max: Math.max(...values),
    educationalNote:
      'Catatan ini membantu Anda dan petugas kesehatan melihat naik turunnya gula darah harian. Batas gula darah yang aman berbeda-beda untuk tiap orang sesuai arahan dokter.',
  };
}

export function evaluateRiskScreening(
  answers: RiskScreeningAnswers,
  nowIso: string = new Date().toISOString(),
): RiskScreeningResult {
  const { ageYears, heightCm, weightKg, waistCm } = answers;
  if (!Number.isFinite(ageYears) || ageYears < 10 || ageYears > 120) {
    throw new Error('Masukkan usia yang valid (10 – 120 tahun).');
  }
  if (!Number.isFinite(heightCm) || heightCm < 80 || heightCm > 250) {
    throw new Error('Masukkan tinggi badan yang valid (80 – 250 cm).');
  }
  if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
    throw new Error('Masukkan berat badan yang valid (20 – 300 kg).');
  }
  if (!Number.isFinite(waistCm) || waistCm < 40 || waistCm > 200) {
    throw new Error('Masukkan lingkar perut yang valid (40 – 200 cm).');
  }

  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;

  let dmScore = 0;

  // 1. Usia (FINDRISC)
  if (ageYears >= 45 && ageYears <= 54) dmScore += 2;
  else if (ageYears >= 55 && ageYears <= 64) dmScore += 3;
  else if (ageYears > 64) dmScore += 4;

  // 2. IMT (FINDRISC)
  if (bmi >= 25 && bmi <= 30) dmScore += 1;
  else if (bmi > 30) dmScore += 3;

  // 3. Lingkar perut berdasarkan jenis kelamin (FINDRISC)
  if (answers.gender === 'male') {
    if (waistCm >= 94 && waistCm <= 102) dmScore += 3;
    else if (waistCm > 102) dmScore += 4;
  } else {
    if (waistCm >= 80 && waistCm <= 88) dmScore += 3;
    else if (waistCm > 88) dmScore += 4;
  }

  // 4. Aktivitas fisik minimal 30 menit setiap hari
  if (answers.physicalActivity === 'no') dmScore += 2;

  // 5. Konsumsi sayur, buah, atau beri
  if (answers.dailyVeggies === 'notDaily') dmScore += 1;

  // 6. Riwayat minum obat tekanan darah tinggi rutin
  if (answers.bpMedication === 'yes') dmScore += 2;

  // 7. Riwayat hasil gula darah tinggi sebelumnya
  if (answers.highGlucoseHistory === 'yes') dmScore += 5;

  // 8. Riwayat diabetes keluarga
  if (answers.familyHistory === 'secondDegree') dmScore += 3;
  else if (answers.familyHistory === 'firstDegree') dmScore += 5;

  let dmCategory: RiskScreeningResult['dmCategory'] = 'Risiko Rendah';
  if (answers.alreadyDiagnosed) {
    dmCategory = 'Sudah Terdiagnosis DM';
  } else if (dmScore > 20) {
    dmCategory = 'Risiko Sangat Tinggi';
  } else if (dmScore >= 15) {
    dmCategory = 'Risiko Tinggi';
  } else if (dmScore >= 12) {
    dmCategory = 'Risiko Sedang';
  } else if (dmScore >= 7) {
    dmCategory = 'Sedikit Meningkat';
  }

  const meetsIndonesianCutoff = answers.alreadyDiagnosed || dmScore >= 9;

  const hasSlowHealingWound = answers.symptoms.includes('luka_sulit_sembuh');
  const hasNumbness = answers.symptoms.includes('kesemutan');

  let footRiskLevel: RiskScreeningResult['footRiskLevel'] = 'Perawatan Rutin';
  if (hasSlowHealingWound) {
    footRiskLevel = 'Segera Periksa ke Perawat/Dokter';
  } else if (hasNumbness) {
    footRiskLevel = 'Perlu Perhatian Khusus';
  }

  const recommendations: string[] = [];
  if (answers.alreadyDiagnosed) {
    recommendations.push(
      'Karena Anda sudah pernah didiagnosis diabetes, formulir FINDRISC ini tidak dipakai untuk menentukan risiko baru. Lanjutkan pemantauan gula darah, pola makan 3J, kepatuhan obat dokter, dan kontrol rutin ke tenaga kesehatan.',
    );
  } else if (dmScore >= 9) {
    recommendations.push(
      'Skor FINDRISC Anda ≥ 9 (titik potong optimal versi Bahasa Indonesia). Anda sangat disarankan melakukan pemeriksaan gula darah laboratorium di fasilitas kesehatan (HbA1c, glukosa puasa, atau TTGO).',
    );
  } else {
    recommendations.push(
      'Skor FINDRISC Anda berada di bawah titik potong 9. Tetap pertahankan pola makan sehat 3J, konsumsi sayur/buah setiap hari, dan aktivitas fisik minimal 30 menit per hari.',
    );
  }

  if (answers.symptoms.length > 0) {
    recommendations.push(
      `Anda memilih ${answers.symptoms.length} gejala penyerta. Sampaikan keluhan tersebut saat berkonsultasi dengan dokter atau perawat.`,
    );
  }

  let canDoFootExercise = true;
  let footExerciseNote =
    'Anda dapat melakukan Senam Kaki Diabetes Melitus secara rutin 3 kali seminggu sesuai petunjuk gerakan.';

  if (hasSlowHealingWound) {
    canDoFootExercise = false;
    footExerciseNote =
      'Anda menandai gejala luka sulit sembuh. Hindari latihan yang menekan atau menggesek area luka dan segera periksakan kondisi luka ke perawat atau dokter.';
    recommendations.push(
      'Luka yang sulit sembuh perlu diperiksa langsung oleh perawat atau dokter sebelum melakukan aktivitas bertumpu pada kaki.',
    );
  } else if (hasNumbness) {
    recommendations.push(
      'Karena terdapat keluhan kesemutan atau mati rasa, periksa telapak dan sela jari kaki setiap hari serta lakukan Senam Kaki DM dengan gerakan lembut.',
    );
  }

  return {
    id: `scr_${Date.now()}`,
    alreadyDiagnosed: answers.alreadyDiagnosed,
    dmScore,
    bmi,
    dmCategory,
    meetsIndonesianCutoff,
    footRiskLevel,
    recommendations,
    canDoFootExercise,
    footExerciseNote,
    answers,
    createdAt: nowIso,
  };
}

export const WOUND_COLOR_META: Record<
  WoundColorKey,
  { label: string; swatch: string; observation: string; careNote: string }
> = {
  kemerahan: {
    label: 'Kemerahan',
    swatch: '#c84b4b',
    observation: 'Tampak area berwarna merah muda atau kemerahan pada foto.',
    careNote:
      'Warna merah muda bersih bisa merupakan jaringan pemulihan, namun kemerahan yang melebar atau terasa panas perlu diperiksa perawat atau dokter.',
  },
  kuning: {
    label: 'Kuning',
    swatch: '#e3b505',
    observation: 'Ada bagian berwarna kuning atau kekuningan pada area luka di foto.',
    careNote:
      'Lapisan kekuningan pada luka perlu dilihat langsung oleh perawat atau dokter. Jangan dikorek atau dikikis sendiri.',
  },
  hitam: {
    label: 'Hitam',
    swatch: '#2b2b2b',
    observation: 'Ada bagian berwarna gelap, cokelat tua, atau kehitaman pada area luka di foto.',
    careNote:
      'Bagian gelap atau kehitaman pada luka perlu segera diperiksa tenaga kesehatan. Jangan dilepas atau digunting sendiri.',
  },
  putih: {
    label: 'Putih',
    swatch: '#e9e9e4',
    observation: 'Ada bagian berwarna putih atau keputihan pada area luka di foto.',
    careNote:
      'Warna keputihan bisa berupa kulit baru di tepi luka atau kulit yang terlalu lembap. Jangan ditarik atau dikelupas; biarkan petugas kesehatan yang menilai.',
  },
};

export const WOUND_DO_NOT_LIST = [
  'Jangan memotong atau menggunting jaringan luka, kulit mati, atau kapalan sendiri di rumah.',
  'Jangan mengoleskan salep, bubuk, ramuan tradisional, atau obat luar tanpa petunjuk dokter/perawat.',
  'Jangan merendam kaki yang terluka dalam air panas atau membiarkan perban menjadi basah/kotor.',
];

export const GO_TO_FACILITY_WHEN = [
  'Kemerahan di sekitar luka melebar, atau kaki bengkak dan terasa hangat.',
  'Keluar nanah atau cairan berbau tidak sedap dari luka.',
  'Muncul jaringan kehitaman, luka tampak semakin dalam/membesar, atau disertai demam dan menggigil.',
];

export function extractDetectedWoundColors(aiResult: WoundAiResult): WoundColorKey[] {
  if (!aiResult.qualityCheck.isAcceptable) return [];
  const order: WoundColorKey[] = ['kemerahan', 'kuning', 'hitam', 'putih'];
  if (Array.isArray(aiResult.detectedColors)) {
    return order.filter((c) => aiResult.detectedColors.includes(c));
  }
  const t = aiResult.tissueCharacteristics;
  const out: WoundColorKey[] = [];
  if (t.granulation === 'kemungkinan terlihat') out.push('kemerahan');
  if (t.slough === 'kemungkinan terlihat') out.push('kuning');
  if (t.eschar === 'kemungkinan terlihat') out.push('hitam');
  if (t.epithelial === 'kemungkinan terlihat') out.push('putih');
  return out;
}

export interface WoundGuidance {
  urgency: 'segera' | 'periksa' | 'pantau' | 'foto_ulang';
  headline: string;
  message: string;
  selfCareSteps: { title: string; detail: string }[];
  doNot: string[];
  goToFacilityWhen: string[];
}

export function buildWoundGuidance(
  aiResult: WoundAiResult,
  hasDangerAlert: boolean,
): WoundGuidance {
  const colors = extractDetectedWoundColors(aiResult);
  const acceptable = aiResult.qualityCheck.isAcceptable;

  let urgency: WoundGuidance['urgency'] = 'pantau';
  let headline = 'Pantau dan Rawat Bersih Sesuai Arahan Tenaga Kesehatan';
  let message =
    'Tidak terdeteksi warna berisiko tinggi yang mencolok pada foto dan tidak ada tanda bahaya yang dicentang. Tetap rawat luka sesuai arahan perawat/dokter.';

  if (!acceptable) {
    urgency = hasDangerAlert ? 'segera' : 'foto_ulang';
    headline = hasDangerAlert
      ? 'Segera Periksa ke Fasilitas Kesehatan'
      : 'Ambil Ulang Foto di Tempat yang Lebih Terang & Fokus';
    message = hasDangerAlert
      ? 'Keluhan bahaya yang Anda pilih perlu segera diperiksa langsung oleh dokter atau perawat tanpa menunggu foto ulang.'
      : 'Foto belum cukup jelas untuk diamati secara visual. Silakan foto ulang dengan pencahayaan terang dan kamera tegak lurus.';
  } else if (hasDangerAlert || colors.includes('hitam')) {
    urgency = 'segera';
    headline = 'Segera Periksa ke Fasilitas Kesehatan';
    message = hasDangerAlert
      ? 'Keluhan yang Anda pilih perlu segera diperiksa oleh dokter atau perawat. Jangan menunda pemeriksaan meskipun hasil foto AI terlihat baik.'
      : 'Pada foto terlihat bagian yang gelap atau kehitaman. Kondisi ini harus segera diperiksa langsung oleh tenaga kesehatan.';
  } else if (colors.includes('kuning')) {
    urgency = 'periksa';
    headline = 'Periksakan ke Perawat atau Dokter';
    message =
      'Pada foto tampak area kekuningan yang perlu dinilai langsung oleh tenaga kesehatan untuk pembersihan dan perawatan luka yang tepat.';
  }

  const selfCareSteps: { title: string; detail: string }[] = [];
  for (const c of colors) {
    selfCareSteps.push({
      title: `Kondisi ${WOUND_COLOR_META[c].label.toLowerCase()} pada luka`,
      detail: WOUND_COLOR_META[c].careNote,
    });
  }

  if (acceptable) {
    selfCareSteps.push(
      {
        title: 'Jaga kebersihan area luka',
        detail:
          'Cuci tangan dengan sabun sebelum dan sesudah menyentuh area sekitar perban. Jaga balutan tetap bersih dan kering sesuai petunjuk perawat atau dokter.',
      },
      {
        title: 'Kurangi tekanan pada kaki',
        detail:
          'Istirahatkan kaki yang luka, jangan berjalan tanpa alas kaki, dan gunakan alas kaki yang longgar dan lembut.',
      },
      {
        title: 'Pantau perubahan luka',
        detail:
          'Periksa kaki setiap hari. Ambil foto ulang dengan pencahayaan serupa lalu tunjukkan catatan foto saat kontrol ke fasilitas kesehatan.',
      },
      {
        title: 'Jaga gula darah tetap stabil',
        detail:
          'Ikuti aturan makan 3J dan minum obat sesuai anjuran dokter. Gula darah yang terkendali membantu pemulihan jaringan.',
      },
    );
  }

  return {
    urgency,
    headline,
    message,
    selfCareSteps,
    doNot: WOUND_DO_NOT_LIST,
    goToFacilityWhen: GO_TO_FACILITY_WHEN,
  };
}
