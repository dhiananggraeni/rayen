import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWoundGuidance,
  evaluateBmiAsiaPacific,
  evaluateRiskScreening,
  summarizeGlucoseLogs,
} from './healthRules';

test('evaluateBmiAsiaPacific classifies Asia-Pacific BMI categories accurately', () => {
  const normal = evaluateBmiAsiaPacific(60, 165);
  assert.equal(normal.bmi, 22);
  assert.equal(normal.statusKey, 'normal');

  const over = evaluateBmiAsiaPacific(66, 165);
  assert.equal(over.statusKey, 'over');

  const obese = evaluateBmiAsiaPacific(75, 165);
  assert.equal(obese.statusKey, 'obese');

  assert.throws(() => evaluateBmiAsiaPacific(10, 165));
});

test('summarizeGlucoseLogs computes latest, average, min, and max properly', () => {
  const empty = summarizeGlucoseLogs([]);
  assert.equal(empty.count, 0);
  assert.equal(empty.average, null);

  const summary = summarizeGlucoseLogs([
    {
      id: '1',
      date: '2026-12-14',
      time: '07:00',
      timingType: 'Puasa',
      valueMgDl: 110,
      createdAt: '2026-12-14T07:00:00Z',
    },
    {
      id: '2',
      date: '2026-12-15',
      time: '08:00',
      timingType: 'Puasa',
      valueMgDl: 150,
      createdAt: '2026-12-15T08:00:00Z',
    },
  ]);

  assert.equal(summary.count, 2);
  assert.equal(summary.latest?.id, '2');
  assert.equal(summary.average, 130);
  assert.equal(summary.min, 110);
  assert.equal(summary.max, 150);
});

test('evaluateRiskScreening computes FINDRISC score, Indonesian cutoff >=9, and symptom safety', () => {
  const lowRisk = evaluateRiskScreening({
    alreadyDiagnosed: false,
    gender: 'female',
    ageYears: 35,
    heightCm: 160,
    weightKg: 54,
    waistCm: 74,
    physicalActivity: 'yes',
    dailyVeggies: 'daily',
    bpMedication: 'no',
    highGlucoseHistory: 'no',
    familyHistory: 'none',
    symptoms: [],
  });

  assert.equal(lowRisk.dmScore, 0);
  assert.equal(lowRisk.dmCategory, 'Risiko Rendah');
  assert.equal(lowRisk.meetsIndonesianCutoff, false);
  assert.equal(lowRisk.footRiskLevel, 'Perawatan Rutin');
  assert.equal(lowRisk.canDoFootExercise, true);

  const highRisk = evaluateRiskScreening({
    alreadyDiagnosed: false,
    gender: 'male',
    ageYears: 66, // +4
    heightCm: 165,
    weightKg: 85, // BMI 31.2 -> +3
    waistCm: 105, // male >102 -> +4
    physicalActivity: 'no', // +2
    dailyVeggies: 'notDaily', // +1
    bpMedication: 'yes', // +2
    highGlucoseHistory: 'yes', // +5
    familyHistory: 'firstDegree', // +5
    symptoms: ['kesemutan', 'luka_sulit_sembuh'],
  });

  assert.equal(highRisk.dmScore, 26);
  assert.equal(highRisk.dmCategory, 'Risiko Sangat Tinggi');
  assert.equal(highRisk.meetsIndonesianCutoff, true);
  assert.equal(highRisk.footRiskLevel, 'Segera Periksa ke Perawat/Dokter');
  assert.equal(highRisk.canDoFootExercise, false);
});

test('buildWoundGuidance prioritizes danger symptoms and dark tissue', () => {
  const res = buildWoundGuidance(
    {
      qualityCheck: {
        isAcceptable: true,
        sharpness: 'jelas',
        lighting: 'cukup',
        visibility: 'jelas',
        reason: 'Jelas',
      },
      woundAreaDetection: 'Area luka terdeteksi',
      detectedColors: ['hitam'],
      tissueCharacteristics: {
        granulation: 'tidak terlihat',
        slough: 'tidak terlihat',
        eschar: 'kemungkinan terlihat',
        epithelial: 'tidak terlihat',
      },
      unassessableParts: 'Kedalaman jaringan.',
    },
    false,
  );
  assert.equal(res.urgency, 'segera');
  assert.ok(res.selfCareSteps.length >= 4);
});
