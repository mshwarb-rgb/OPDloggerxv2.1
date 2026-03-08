const DIAGNOSES = [
  { no: 1, short: 'RTI', name: 'Respiratory Tract Infection', cat: 'M' },
  { no: 2, short: 'AWD', name: 'Acute Watery Diarrhea', cat: 'M' },
  { no: 3, short: 'ABD', name: 'Acute Bloody Diarrhea', cat: 'M' },
  { no: 4, short: 'AVH', name: 'Acute Viral Hepatitis', cat: 'M' },
  { no: 5, short: 'Other GI', name: 'Other GI Diseases', cat: 'M' },
  { no: 6, short: 'Scabies', name: 'Scabies', cat: 'M' },
  { no: 7, short: 'Skin Inf.', name: 'Skin Infection', cat: 'M' },
  { no: 8, short: 'Other Skin', name: 'Other Skin Diseases', cat: 'M' },
  { no: 9, short: 'GU', name: 'Genitourinary Diseases', cat: 'M' },
  { no: 10, short: 'MSK', name: 'Musculoskeletal Diseases', cat: 'M' },
  { no: 11, short: 'HTN', name: 'Hypertension', cat: 'M' },
  { no: 12, short: 'DM', name: 'Diabetes', cat: 'M' },
  { no: 13, short: 'Epilepsy', name: 'Epilepsy', cat: 'M' },
  { no: 14, short: 'Eye', name: 'Eye Diseases', cat: 'M' },
  { no: 15, short: 'ENT', name: 'ENT Diseases', cat: 'M' },
  { no: 16, short: 'Other Med', name: 'Other Medical Diseases', cat: 'M' },
  { no: 17, short: 'Fracture', name: 'Fracture', cat: 'S' },
  { no: 18, short: 'Burn', name: 'Burn', cat: 'S' },
  { no: 19, short: 'GSW', name: 'Gunshot Wound (GSW)', cat: 'S' },
  { no: 20, short: 'Wound', name: 'Other Wound', cat: 'S' },
  { no: 21, short: 'Other Surg', name: 'Other Surgical', cat: 'S' }
];

const DISPOSITIONS = ['Discharged', 'Admitted', 'Referred to ED', 'Referred out'];
const AGE_GROUPS = ['<5', '5-14', '15-17', '≥18'];
const STORAGE_KEY = 'opdLoggerX_v16';

let state = loadState();
let formState = emptyForm();
let openDate = todayKey();

function emptyForm() {
  return { patientId: '', gender: '', ageGroup: '', diagnoses: [], wwStatus: '', disposition: '' };
}

function defaultState() {
  return {
    settings: { doctorName: '', clinicName: '' },
    recordsByDate: {}
  };
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return parsed && parsed.recordsByDate ? parsed : defaultState();
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function currentTime() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function getDx(no) {
  return DIAGNOSES.find(d => d.no === no);
}

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'todayTab') renderTodaySummary();
      if (btn.dataset.tab === 'recordsTab') renderRecords();
    });
  });
}

function renderDiagnosisGrid() {
  const root = document.getElementById('diagnosisGrid');
  root.innerHTML = '';
  DIAGNOSES.forEach(dx => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn dx-btn';
    if (formState.diagnoses.includes(dx.no)) btn.classList.add('active');
    btn.innerHTML = `
      <div class="dx-top">${dx.no}. ${dx.short}</div>
      <div class="dx-name">${dx.name}</div>
      <div class="dx-cat">${dx.cat === 'M' ? 'Medical' : 'Surgical'}</div>
    `;
    btn.addEventListener('click', () => toggleDiagnosis(dx.no));
    root.appendChild(btn);
  });
}

function toggleDiagnosis(no) {
  const exists = formState.diagnoses.includes(no);
  if (exists) {
    formState.diagnoses = formState.diagnoses.filter(x => x !== no);
  } else {
    if (formState.diagnoses.length >= 2) return alert('You can choose up to 2 diagnoses only.');
    formState.diagnoses.push(no);
  }
  const hasSurgical = formState.diagnoses.some(d => getDx(d)?.cat === 'S');
  if (!hasSurgical) formState.wwStatus = '';
  updateSurgicalSection();
  renderDiagnosisGrid();
}

function updateSurgicalSection() {
  const hasSurgical = formState.diagnoses.some(d => getDx(d)?.cat === 'S');
  document.getElementById('surgicalSection').classList.toggle('hidden', !hasSurgical);
  document.querySelectorAll('.ww-btn').forEach(btn => {
    btn.classList.toggle('active', formState.wwStatus === btn.dataset.value);
  });
}

function wireForm() {
  document.querySelectorAll('.key-btn[data-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (formState.patientId.length >= 3) return;
      formState.patientId += btn.dataset.key;
      updatePatientIdDisplay();
    });
  });
  document.getElementById('clearIdBtn').addEventListener('click', () => {
    formState.patientId = '';
    updatePatientIdDisplay();
  });
  document.getElementById('backspaceBtn').addEventListener('click', () => {
    formState.patientId = formState.patientId.slice(0, -1);
    updatePatientIdDisplay();
  });
  document.querySelectorAll('.gender-btn').forEach(btn => btn.addEventListener('click', () => {
    formState.gender = btn.dataset.value;
    syncChoiceButtons('.gender-btn', formState.gender);
  }));
  document.querySelectorAll('.age-btn').forEach(btn => btn.addEventListener('click', () => {
    formState.ageGroup = btn.dataset.value;
    syncChoiceButtons('.age-btn', formState.ageGroup);
  }));
  document.querySelectorAll('.ww-btn').forEach(btn => btn.addEventListener('click', () => {
    formState.wwStatus = btn.dataset.value;
    syncChoiceButtons('.ww-btn', formState.wwStatus);
  }));
  document.querySelectorAll('.disposition-btn').forEach(btn => btn.addEventListener('click', () => {
    formState.disposition = btn.dataset.value;
    syncChoiceButtons('.disposition-btn', formState.disposition);
  }));

  document.getElementById('saveNewBtn').addEventListener('click', () => saveCase(true));
  document.getElementById('saveStayBtn').addEventListener('click', () => saveCase(false));
  document.getElementById('resetBtn').addEventListener('click', resetForm);
}

function syncChoiceButtons(selector, value) {
  document.querySelectorAll(selector).forEach(btn => btn.classList.toggle('active', btn.dataset.value === value));
}

function updatePatientIdDisplay() {
  const text = formState.patientId ? formState.patientId.split('').join(' ') : '- - -';
  document.getElementById('patientIdDisplay').textContent = text;
}

function validateForm() {
  if (formState.patientId.length !== 3) return 'Patient ID must be 3 digits.';
  if (!formState.gender) return 'Select gender.';
  if (!formState.ageGroup) return 'Select age group.';
  if (formState.diagnoses.length === 0) return 'Select at least 1 diagnosis.';
  const hasSurgical = formState.diagnoses.some(d => getDx(d)?.cat === 'S');
  if (hasSurgical && !formState.wwStatus) return 'Select WW or Non-WW for surgical cases.';
  if (!formState.disposition) return 'Select disposition.';
  return '';
}

function saveCase(resetAfter) {
  const msg = validateForm();
  if (msg) return alert(msg);
  const date = todayKey();
  state.recordsByDate[date] ||= [];
  const duplicate = state.recordsByDate[date].some(r => r.patientId === formState.patientId);
  if (duplicate && !confirm(`Patient ID ${formState.patientId} already exists today. Save anyway?`)) return;

  const record = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    date,
    time: currentTime(),
    doctorName: state.settings.doctorName || '',
    clinicName: state.settings.clinicName || '',
    patientId: formState.patientId,
    gender: formState.gender,
    ageGroup: formState.ageGroup,
    diagnoses: [...formState.diagnoses],
    categorySummary: formState.diagnoses.some(d => getDx(d)?.cat === 'S') ? 'S' : 'M',
    wwStatus: formState.diagnoses.some(d => getDx(d)?.cat === 'S') ? formState.wwStatus : '',
    disposition: formState.disposition,
    createdAt: new Date().toISOString()
  };
  state.recordsByDate[date].push(record);
  saveState();
  renderTodaySummary();
  renderRecords();
  if (resetAfter) resetForm();
  alert('Case saved.');
}

function resetForm() {
  formState = emptyForm();
  updatePatientIdDisplay();
  syncChoiceButtons('.gender-btn', '');
  syncChoiceButtons('.age-btn', '');
  syncChoiceButtons('.ww-btn', '');
  syncChoiceButtons('.disposition-btn', '');
  updateSurgicalSection();
  renderDiagnosisGrid();
}

function summarize(records) {
  const out = {
    total: records.length,
    medical: 0,
    surgical: 0,
    ww: 0,
    nonWw: 0,
    pathology: Object.fromEntries(DIAGNOSES.map(d => [d.no, 0])),
    disposition: Object.fromEntries(DISPOSITIONS.map(d => [d, 0])),
    male: 0,
    female: 0,
    ages: Object.fromEntries(AGE_GROUPS.map(a => [a, 0])),
    ageGender: {
      Male: Object.fromEntries(AGE_GROUPS.map(a => [a, 0])),
      Female: Object.fromEntries(AGE_GROUPS.map(a => [a, 0]))
    },
    duplicates: 0
  };
  const seen = new Set();
  for (const r of records) {
    if (r.categorySummary === 'S') out.surgical += 1; else out.medical += 1;
    if (r.wwStatus === 'WW') out.ww += 1;
    if (r.wwStatus === 'Non-WW') out.nonWw += 1;
    r.diagnoses.forEach(dx => out.pathology[dx] += 1);
    if (out.disposition[r.disposition] !== undefined) out.disposition[r.disposition] += 1;
    if (r.gender === 'Male') out.male += 1;
    if (r.gender === 'Female') out.female += 1;
    if (out.ages[r.ageGroup] !== undefined) out.ages[r.ageGroup] += 1;
    if (out.ageGender[r.gender] && out.ageGender[r.gender][r.ageGroup] !== undefined) out.ageGender[r.gender][r.ageGroup] += 1;
    if (seen.has(r.patientId)) out.duplicates += 1;
    seen.add(r.patientId);
  }
  return out;
}

function renderTodaySummary() {
  const records = state.recordsByDate[todayKey()] || [];
  const s = summarize(records);
  const root = document.getElementById('todaySummaryRoot');
  const doctor = state.settings.doctorName || 'Not set';
  root.innerHTML = `
    <div class="summary-grid">
      ${summaryBox('Total', s.total)}
      ${summaryBox('Medical', s.medical)}
      ${summaryBox('Surgical', s.surgical)}
      ${summaryBox('WW', s.ww)}
      ${summaryBox('Non-WW', s.nonWw)}
    </div>
    <div class="summary-main">
      <div class="card compact-card">
        <label class="section-label">Pathology Count</label>
        <div class="mini-scroll pathology-list">
          ${DIAGNOSES.map(dx => `<div class="pathology-row"><span>${dx.no}. ${dx.name}</span><span class="badge">${s.pathology[dx.no]}</span></div>`).join('')}
        </div>
      </div>
      <div>
        <div class="card compact-card">
          <label class="section-label">Disposition</label>
          <div class="mini-list">
            ${DISPOSITIONS.map(d => `<div class="mini-row"><span>${d}</span><span class="badge">${s.disposition[d]}</span></div>`).join('')}
          </div>
        </div>
        <div class="card compact-card">
          <label class="section-label">Doctor</label>
          <div class="mini-row"><span>Name</span><span class="badge">${escapeHtml(doctor)}</span></div>
          <div class="mini-row"><span>Cases</span><span class="badge">${s.total}</span></div>
        </div>
      </div>
    </div>
    <div class="small-grid">
      <div class="card compact-card">
        <label class="section-label">Gender</label>
        <div class="mini-list">
          <div class="mini-row"><span>Male</span><span class="badge">${s.male}</span></div>
          <div class="mini-row"><span>Female</span><span class="badge">${s.female}</span></div>
          <div class="mini-row"><span>Duplicate IDs</span><span class="badge">${s.duplicates}</span></div>
        </div>
      </div>
      <div class="card compact-card">
        <label class="section-label">Age Groups</label>
        <div class="mini-list">
          ${AGE_GROUPS.map(a => `<div class="mini-row"><span>${a}</span><span class="badge">${s.ages[a]}</span></div>`).join('')}
        </div>
      </div>
    </div>
  `;
}

function summaryBox(title, value) {
  return `<div class="summary-card"><div class="summary-title">${title}</div><div class="summary-value">${value}</div></div>`;
}

function renderRecords() {
  const root = document.getElementById('recordsRoot');
  const dates = Object.keys(state.recordsByDate).sort().reverse();
  if (!dates.length) {
    root.innerHTML = '<div class="muted">No records yet.</div>';
    return;
  }
  root.innerHTML = dates.map(date => {
    const records = state.recordsByDate[date] || [];
    const s = summarize(records);
    const doctor = records[0]?.doctorName || state.settings.doctorName || 'Not set';
    return `
      <div class="date-group">
        <div class="date-header">
          <div class="date-meta">
            <div>
              <div class="date-title">${date}</div>
              <div class="muted">${escapeHtml(doctor)} • ${records.length} cases • M ${s.medical} / S ${s.surgical}</div>
            </div>
            <button class="date-toggle ${openDate === date ? 'active' : ''}" onclick="toggleDate('${date}')">${openDate === date ? 'Hide' : 'View'}</button>
          </div>
          <div class="date-actions">
            <button class="day-action" onclick="exportDayExcel('${date}')">Export Excel</button>
            <button class="day-action" onclick="exportDayJson('${date}')">Export JSON</button>
            <button class="day-action" onclick="downloadDaySummaryText('${date}')">Summary TXT</button>
            <button class="day-action danger-soft" onclick="deleteDay('${date}')">Delete Day</button>
          </div>
        </div>
        ${openDate === date ? `<div class="day-body">${renderDayTableHtml(date, records)}</div>` : ''}
      </div>
    `;
  }).join('');
}

function renderDayTableHtml(date, records) {
  const q = document.getElementById('recordSearchInput')?.value?.trim() || '';
  const filtered = q ? records.filter(r => r.patientId.includes(q)) : records;
  return `
    <div class="table-wrap">
      <table class="records-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Patient ID</th>
            <th>Doctor</th>
            <th>Gender</th>
            <th>Age</th>
            <th>Dx No(s)</th>
            <th>Dx Name(s)</th>
            <th>Cat</th>
            <th>WW</th>
            <th>Disposition</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(r => `
            <tr>
              <td>${r.time}</td>
              <td>${r.patientId}</td>
              <td>${escapeHtml(r.doctorName || '')}</td>
              <td>${r.gender}</td>
              <td>${r.ageGroup}</td>
              <td>${r.diagnoses.join(', ')}</td>
              <td>${r.diagnoses.map(n => getDx(n)?.name || n).join(' + ')}</td>
              <td>${r.categorySummary}</td>
              <td>${r.wwStatus || '-'}</td>
              <td>${r.disposition}</td>
            </tr>
          `).join('') || '<tr><td colspan="10">No matching records.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;
}

function exportDayExcel(date) {
  const records = state.recordsByDate[date] || [];
  if (!records.length) return alert('No records for this day.');
  const s = summarize(records);
  const exportRows = records.map(r => ({
    Date: r.date,
    Time: r.time,
    Doctor: r.doctorName || '',
    Clinic: r.clinicName || '',
    'Patient ID': r.patientId,
    Gender: r.gender,
    'Age Group': r.ageGroup,
    'Diagnosis 1 No': r.diagnoses[0] || '',
    'Diagnosis 1 Name': getDx(r.diagnoses[0])?.name || '',
    'Diagnosis 2 No': r.diagnoses[1] || '',
    'Diagnosis 2 Name': getDx(r.diagnoses[1])?.name || '',
    Category: r.categorySummary,
    'WW / Non-WW': r.wwStatus || '',
    Disposition: r.disposition
  }));
  const summaryRows = [
    { Metric: 'Date', Value: date },
    { Metric: 'Doctor', Value: records[0]?.doctorName || state.settings.doctorName || '' },
    { Metric: 'Clinic', Value: records[0]?.clinicName || state.settings.clinicName || '' },
    { Metric: 'Total Cases', Value: s.total },
    { Metric: 'Medical', Value: s.medical },
    { Metric: 'Surgical', Value: s.surgical },
    { Metric: 'WW', Value: s.ww },
    { Metric: 'Non-WW', Value: s.nonWw },
    { Metric: 'Discharged', Value: s.disposition['Discharged'] },
    { Metric: 'Admitted', Value: s.disposition['Admitted'] },
    { Metric: 'Referred to ED', Value: s.disposition['Referred to ED'] },
    { Metric: 'Referred out', Value: s.disposition['Referred out'] },
    { Metric: 'Male', Value: s.male },
    { Metric: 'Female', Value: s.female },
    { Metric: 'Age <5', Value: s.ages['<5'] },
    { Metric: 'Age 5-14', Value: s.ages['5-14'] },
    { Metric: 'Age 15-17', Value: s.ages['15-17'] },
    { Metric: 'Age ≥18', Value: s.ages['≥18'] },
    { Metric: 'Duplicate IDs', Value: s.duplicates },
    ...DIAGNOSES.map(dx => ({ Metric: `Dx ${dx.no} ${dx.name}`, Value: s.pathology[dx.no] }))
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(exportRows), 'Cases');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Summary');
  XLSX.writeFile(wb, `OPD_LoggerX_${date}.xlsx`);
}

function exportDayJson(date) {
  const records = state.recordsByDate[date] || [];
  if (!records.length) return alert('No records for this day.');
  downloadBlob(
    JSON.stringify({ date, settings: state.settings, records }, null, 2),
    `OPD_LoggerX_${date}.json`,
    'application/json'
  );
}

function downloadDaySummaryText(date) {
  const records = state.recordsByDate[date] || [];
  if (!records.length) return alert('No records for this day.');
  const s = summarize(records);
  const lines = [
    `OPD LoggerX Daily Summary`,
    `Date: ${date}`,
    `Doctor: ${records[0]?.doctorName || state.settings.doctorName || ''}`,
    `Clinic: ${records[0]?.clinicName || state.settings.clinicName || ''}`,
    '',
    `Total Cases: ${s.total}`,
    `Medical: ${s.medical}`,
    `Surgical: ${s.surgical}`,
    `WW: ${s.ww}`,
    `Non-WW: ${s.nonWw}`,
    '',
    `Disposition:`,
    ...DISPOSITIONS.map(d => `- ${d}: ${s.disposition[d]}`),
    '',
    `Pathology:`,
    ...DIAGNOSES.map(dx => `- ${dx.no}. ${dx.name}: ${s.pathology[dx.no]}`)
  ];
  downloadBlob(lines.join('\n'), `OPD_LoggerX_Summary_${date}.txt`, 'text/plain');
}

function deleteDay(date) {
  if (!confirm(`Delete all records for ${date}?`)) return;
  delete state.recordsByDate[date];
  if (openDate === date) openDate = todayKey();
  saveState();
  renderRecords();
  renderTodaySummary();
}

function setupSettings() {
  const modal = document.getElementById('settingsModal');
  const doctorInput = document.getElementById('doctorNameInput');
  const clinicInput = document.getElementById('clinicNameInput');
  document.getElementById('openSettingsBtn').addEventListener('click', () => {
    doctorInput.value = state.settings.doctorName || '';
    clinicInput.value = state.settings.clinicName || '';
    modal.classList.remove('hidden');
  });
  document.getElementById('closeSettingsBtn').addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    state.settings.doctorName = doctorInput.value.trim();
    state.settings.clinicName = clinicInput.value.trim();
    saveState();
    modal.classList.add('hidden');
    renderHeader();
    renderTodaySummary();
    renderRecords();
  });
  document.getElementById('backupAllBtn').addEventListener('click', () => {
    downloadBlob(JSON.stringify(state, null, 2), `OPD_LoggerX_Backup_${todayKey()}.json`, 'application/json');
  });
  document.getElementById('restoreJsonInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.recordsByDate) throw new Error('Invalid backup file.');
      state = parsed;
      saveState();
      renderAll();
      alert('Backup restored.');
      modal.classList.add('hidden');
    } catch (err) {
      alert(err.message || 'Could not restore backup.');
    }
    e.target.value = '';
  });
  document.getElementById('clearTodayBtn').addEventListener('click', () => {
    const t = todayKey();
    if (!confirm(`Clear all records for today (${t})?`)) return;
    delete state.recordsByDate[t];
    saveState();
    renderAll();
    modal.classList.add('hidden');
  });
  document.getElementById('clearAllBtn').addEventListener('click', () => {
    if (!confirm('Clear all saved data?')) return;
    state = defaultState();
    saveState();
    renderAll();
    modal.classList.add('hidden');
  });
}

function renderHeader() {
  document.getElementById('headerDoctor').textContent = `Doctor: ${state.settings.doctorName || 'Not set'}`;
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderAll() {
  renderHeader();
  updatePatientIdDisplay();
  renderDiagnosisGrid();
  updateSurgicalSection();
  renderTodaySummary();
  renderRecords();
}

window.toggleDate = (date) => {
  openDate = openDate === date ? '' : date;
  renderRecords();
};
window.exportDayExcel = exportDayExcel;
window.exportDayJson = exportDayJson;
window.downloadDaySummaryText = downloadDaySummaryText;
window.deleteDay = deleteDay;

document.getElementById('recordSearchInput').addEventListener('input', renderRecords);

setupTabs();
wireForm();
setupSettings();
renderAll();
