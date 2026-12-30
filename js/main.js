let activeTab = 'rref';
let activeOp = 'add';
let numberMode = 'fraction';
let latestOutput = null;

let sizes = {
  opsARows: 2,
  opsACols: 2,
  opsBRows: 2,
  opsBCols: 2,
  rrefRows: 3,
  rrefCols: 4,
  detOrder: 3,
  invOrder: 3,
  splEqs: 3,
  splVars: 3
};

const TAB_META = {
  ops: {
    title: 'Operasi Matriks',
    desc: 'Hitung penjumlahan, pengurangan, perkalian A × B, serta transpos matriks menggunakan pecahan eksak.',
    inputTitle: 'Matriks A & B'
  },
  rref: {
    title: 'Reduksi Matriks (MEBT)',
    desc: 'Reduksi matriks menggunakan Operasi Baris Elementer hingga menjadi bentuk eselon baris tereduksi.',
    inputTitle: 'Matriks'
  },
  det: {
    title: 'Determinan',
    desc: 'Hitung determinan matriks persegi menggunakan eliminasi Gauss ke bentuk segitiga atas.',
    inputTitle: 'Matriks A'
  },
  inv: {
    title: 'Invers Matriks',
    desc: 'Cari invers matriks persegi dengan mereduksi matriks augmented [A | I] menggunakan Gauss-Jordan.',
    inputTitle: 'Matriks A'
  },
  spl: {
    title: 'Sistem Persamaan Linear',
    desc: 'Selesaikan SPL hingga 5 persamaan dan 6 variabel dengan eliminasi Gauss-Jordan.',
    inputTitle: 'Matriks augmented [A | b]'
  }
};

const OP_SUBMIT_TEXT = {
  add: 'Hitung A + B',
  sub: 'Hitung A − B',
  mul: 'Hitung A × B',
  trans: 'Hitung Transpos Aᵀ'
};

const SAMPLE_DATA = {
  opsAddA: [
    ['2', '-1'],
    ['3', '4']
  ],
  opsAddB: [
    ['1', '5'],
    ['-2', '1']
  ],
  opsSubA: [
    ['6', '2'],
    ['-1', '5']
  ],
  opsSubB: [
    ['2', '4'],
    ['3', '-1']
  ],
  opsMulA: [
    ['2', '-1', '3'],
    ['1', '4', '0']
  ],
  opsMulB: [
    ['1', '2'],
    ['3', '-1'],
    ['0', '2']
  ],
  opsTransA: [
    ['2', '-1', '3'],
    ['1', '4', '0']
  ],
  rref: [
    ['0', '3', '-1', '5'],
    ['2', '1', '1', '7'],
    ['1', '-1', '2', '4']
  ],
  det: [
    ['0', '1', '3'],
    ['2', '3', '1'],
    ['1', '-1', '2']
  ],
  inv: [
    ['1', '1', '2'],
    ['2', '3', '5'],
    ['1', '0', '2']
  ],
  spl: [
    ['1', '2', '-1', '1'],
    ['2', '-1', '3', '12'],
    ['-1', '3', '2', '7']
  ]
};

function byId(id) {
  return document.getElementById(id);
}

function activeGridSpec() {
  if (activeTab === 'rref') {
    return { rows: sizes.rrefRows, cols: sizes.rrefCols, aug: false };
  }
  if (activeTab === 'det') {
    return { rows: sizes.detOrder, cols: sizes.detOrder, aug: false };
  }
  if (activeTab === 'inv') {
    return { rows: sizes.invOrder, cols: sizes.invOrder, aug: false };
  }
  return { rows: sizes.splEqs, cols: sizes.splVars + 1, aug: true };
}

function createStepper(labelText, current, minVal, maxVal, ariaName, onChange) {
  let wrap = document.createElement('div');
  wrap.className = 'stepper-group';

  let text = document.createElement('span');
  text.textContent = labelText;

  let minusBtn = document.createElement('button');
  minusBtn.type = 'button';
  minusBtn.className = 'stepper-btn';
  minusBtn.textContent = '−';
  minusBtn.disabled = current <= minVal;
  minusBtn.setAttribute('aria-label', 'Kurangi ' + ariaName);
  minusBtn.onclick = function () {
    onChange(-1);
  };

  let numSpan = document.createElement('span');
  numSpan.className = 'stepper-val';
  numSpan.textContent = String(current);

  let plusBtn = document.createElement('button');
  plusBtn.type = 'button';
  plusBtn.className = 'stepper-btn';
  plusBtn.textContent = '+';
  plusBtn.disabled = current >= maxVal;
  plusBtn.setAttribute('aria-label', 'Tambah ' + ariaName);
  plusBtn.onclick = function () {
    onChange(1);
  };

  wrap.appendChild(text);
  wrap.appendChild(minusBtn);
  wrap.appendChild(numSpan);
  wrap.appendChild(plusBtn);
  return wrap;
}

// Menyusun tombol tambah/kurang ukuran matriks sesuai menu yang sedang aktif.
function renderSizeControls() {
  if (activeTab === 'ops') {
    let boxA = byId('ops-controls-a');
    let boxB = byId('ops-controls-b');
    boxA.innerHTML = '';
    boxB.innerHTML = '';

    boxA.appendChild(createStepper('Baris', sizes.opsARows, 1, 6, 'Baris A', function (d) {
      sizes.opsARows = Math.min(6, Math.max(1, sizes.opsARows + d));
      renderSizeControls();
      renderMatrixInputs('row-labels-a', 'matrix-grid-a', sizes.opsARows, sizes.opsACols, false, null, 'Matriks A');
    }));
    boxA.appendChild(createStepper('Kolom', sizes.opsACols, 1, 6, 'Kolom A', function (d) {
      sizes.opsACols = Math.min(6, Math.max(1, sizes.opsACols + d));
      renderSizeControls();
      renderMatrixInputs('row-labels-a', 'matrix-grid-a', sizes.opsARows, sizes.opsACols, false, null, 'Matriks A');
    }));

    boxB.appendChild(createStepper('Baris', sizes.opsBRows, 1, 6, 'Baris B', function (d) {
      sizes.opsBRows = Math.min(6, Math.max(1, sizes.opsBRows + d));
      renderSizeControls();
      renderMatrixInputs('row-labels-b', 'matrix-grid-b', sizes.opsBRows, sizes.opsBCols, false, null, 'Matriks B');
    }));
    boxB.appendChild(createStepper('Kolom', sizes.opsBCols, 1, 6, 'Kolom B', function (d) {
      sizes.opsBCols = Math.min(6, Math.max(1, sizes.opsBCols + d));
      renderSizeControls();
      renderMatrixInputs('row-labels-b', 'matrix-grid-b', sizes.opsBRows, sizes.opsBCols, false, null, 'Matriks B');
    }));
    return;
  }

  let box = byId('controls');
  box.innerHTML = '';

  if (activeTab === 'rref') {
    box.appendChild(createStepper('Baris', sizes.rrefRows, 1, 6, 'Baris', function (d) {
      sizes.rrefRows = Math.min(6, Math.max(1, sizes.rrefRows + d));
      renderSizeControls();
      syncMatrixViews();
    }));
    box.appendChild(createStepper('Kolom', sizes.rrefCols, 1, 6, 'Kolom', function (d) {
      sizes.rrefCols = Math.min(6, Math.max(1, sizes.rrefCols + d));
      renderSizeControls();
      syncMatrixViews();
    }));
  } else if (activeTab === 'det') {
    box.appendChild(createStepper('Ordo', sizes.detOrder, 1, 6, 'Ordo', function (d) {
      sizes.detOrder = Math.min(6, Math.max(1, sizes.detOrder + d));
      renderSizeControls();
      syncMatrixViews();
    }));
  } else if (activeTab === 'inv') {
    box.appendChild(createStepper('Ordo', sizes.invOrder, 1, 6, 'Ordo', function (d) {
      sizes.invOrder = Math.min(6, Math.max(1, sizes.invOrder + d));
      renderSizeControls();
      syncMatrixViews();
    }));
  } else {
    box.appendChild(createStepper('Persamaan', sizes.splEqs, 1, 5, 'Persamaan', function (d) {
      sizes.splEqs = Math.min(5, Math.max(1, sizes.splEqs + d));
      renderSizeControls();
      syncMatrixViews();
    }));
    box.appendChild(createStepper('Variabel', sizes.splVars, 1, 6, 'Variabel', function (d) {
      sizes.splVars = Math.min(6, Math.max(1, sizes.splVars + d));
      renderSizeControls();
      syncMatrixViews();
    }));
  }
}

// Membuat grid kotak input matriks dengan label baris B1, B2, ... dan nilai awal 0.
function renderMatrixInputs(labelsId, gridId, rows, cols, isAug, preset, prefix) {
  let labels = byId(labelsId);
  let grid = byId(gridId);
  labels.innerHTML = '';
  grid.innerHTML = '';

  grid.dataset.rows = String(rows);
  grid.dataset.cols = String(cols);
  grid.dataset.aug = isAug ? '1' : '0';

  if (isAug) {
    grid.style.gridTemplateColumns = 'repeat(' + (cols - 1) + ', auto) 10px auto';
  } else {
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', auto)';
  }

  for (let i = 0; i < rows; i++) {
    let rowTag = document.createElement('span');
    rowTag.className = 'row-label';
    rowTag.textContent = 'B' + (i + 1);
    labels.appendChild(rowTag);

    for (let j = 0; j < cols; j++) {
      let isRhs = isAug && j === cols - 1;
      if (isRhs) {
        let bar = document.createElement('span');
        bar.className = 'aug-divider';
        grid.appendChild(bar);
      }

      let cell = document.createElement('input');
      cell.type = 'text';
      cell.value = preset && preset[i] && preset[i][j] !== undefined ? preset[i][j] : '0';
      if (isRhs) {
        cell.className = 'col-b';
      }
      cell.setAttribute('aria-label', prefix + ' baris ' + (i + 1) + ' kolom ' + (j + 1));
      cell.onfocus = function () {
        this.select();
      };
      grid.appendChild(cell);
    }
  }
}

// Menyelaraskan tampilan matriks tunggal atau ganda (A & B) sesuai menu aktif.
function syncMatrixViews(presetA, presetB) {
  let isOps = activeTab === 'ops';
  let isTrans = isOps && activeOp === 'trans';

  byId('op-tabs').classList.toggle('is-hidden', !isOps);
  byId('controls').classList.toggle('is-hidden', isOps);
  byId('single-matrix-wrap').classList.toggle('is-hidden', isOps);

  byId('ops-cards').classList.toggle('is-hidden', !isOps);
  byId('ops-cards').classList.toggle('is-single', isTrans);
  byId('ops-card-b').classList.toggle('is-hidden', isTrans);

  if (isOps) {
    byId('btn-calc').textContent = OP_SUBMIT_TEXT[activeOp];
    byId('input-title').textContent = isTrans ? 'Matriks A' : 'Matriks A & B';
    renderMatrixInputs('row-labels-a', 'matrix-grid-a', sizes.opsARows, sizes.opsACols, false, presetA, 'Matriks A');
    if (!isTrans) {
      renderMatrixInputs('row-labels-b', 'matrix-grid-b', sizes.opsBRows, sizes.opsBCols, false, presetB, 'Matriks B');
    }
  } else {
    byId('btn-calc').textContent = 'Hitung';
    let spec = activeGridSpec();
    renderMatrixInputs('row-labels', 'matrix-grid', spec.rows, spec.cols, spec.aug, presetA, 'Matriks');
  }
}

// Membaca seluruh sel input pada satu grid menjadi matriks pecahan.
function collectMatrix(gridId, title) {
  let grid = byId(gridId);
  let rows = Number(grid.dataset.rows);
  let cols = Number(grid.dataset.cols);
  let fields = grid.querySelectorAll('input');
  let mat = [];

  for (let i = 0; i < rows; i++) {
    let line = [];
    for (let j = 0; j < cols; j++) {
      let parsed = readFractionText(fields[i * cols + j].value);
      if (parsed === null) {
        throw new Error('Input ' + title + ' baris ' + (i + 1) + ', kolom ' + (j + 1) + ' tidak valid.');
      }
      line.push(parsed);
    }
    mat.push(line);
  }
  return mat;
}

function renderMatrixTable(mat, dividerCol, activeRow, pivotCol) {
  let html = '<table class="matrix-table">';
  for (let i = 0; i < mat.length; i++) {
    html += '<tr>';
    for (let j = 0; j < mat[i].length; j++) {
      let cls = [];
      if (dividerCol !== undefined && j === dividerCol) {
        cls.push('sep');
      }
      if (activeRow === i) {
        cls.push('row-changed');
      }
      if (activeRow === i && pivotCol === j) {
        cls.push('is-pivot');
      }
      let attr = cls.length > 0 ? ' class="' + cls.join(' ') + '"' : '';
      html += '<td' + attr + '>' + showNumber(mat[i][j], numberMode) + '</td>';
    }
    html += '</tr>';
  }
  html += '</table>';
  return html;
}

function renderMatrixCard(caption, mat, dividerCol) {
  return (
    '<div class="matrix-block">' +
    '<span class="matrix-label">' + caption + '</span>' +
    '<div class="matrix-scroll">' + renderMatrixTable(mat, dividerCol) + '</div>' +
    '</div>'
  );
}

function renderStepHistory(history, dividerCol) {
  if (history.length === 0) {
    return '<p class="result-note">Tidak diperlukan langkah tambahan.</p>';
  }

  let html = '<div class="steps-section"><h3 class="steps-title">Langkah-langkah OBE</h3>';
  for (let i = 0; i < history.length; i++) {
    let item = history[i];
    html +=
      '<div class="step-item">' +
      '<div class="step-header">' +
      '<span class="step-badge">Langkah ' + (i + 1) + '</span>' +
      '<span class="step-label">' + item.label + '</span>' +
      '</div>' +
      '<div class="matrix-scroll">' + renderMatrixTable(item.matrix, dividerCol, item.row, item.col) + '</div>' +
      '</div>';
  }
  html += '</div>';
  return html;
}

function buildExprText(expr) {
  let chunks = [];
  if (!isZeroFrac(expr.constant)) {
    let absVal = makeFraction(Math.abs(expr.constant.num), expr.constant.den);
    chunks.push({ neg: expr.constant.num < 0, text: showNumber(absVal, numberMode) });
  }
  for (let i = 0; i < expr.terms.length; i++) {
    let item = expr.terms[i];
    let absCoef = makeFraction(Math.abs(item.coef.num), item.coef.den);
    let prefix = isOneFrac(absCoef) ? '' : showNumber(absCoef, numberMode);
    chunks.push({ neg: item.coef.num < 0, text: prefix + item.param });
  }
  if (chunks.length === 0) {
    return '0';
  }
  let text = (chunks[0].neg ? '-' : '') + chunks[0].text;
  for (let i = 1; i < chunks.length; i++) {
    text += (chunks[i].neg ? ' - ' : ' + ') + chunks[i].text;
  }
  return text;
}

function displayError(msg) {
  latestOutput = null;
  let el = document.createElement('p');
  el.className = 'error-text';
  el.textContent = msg;
  byId('result').innerHTML = '';
  byId('result').appendChild(el);
}

// Menjalankan perhitungan sesuai modul aktif lalu menampilkan hasilnya.
function runCalculation() {
  try {
    if (activeTab === 'ops') {
      let matA = collectMatrix('matrix-grid-a', 'matriks A');
      let matB = null;
      let outMat;

      if (activeOp === 'trans') {
        outMat = flipTranspose(matA);
      } else {
        matB = collectMatrix('matrix-grid-b', 'matriks B');
        if (activeOp === 'add') {
          outMat = sumMatrices(matA, matB);
        } else if (activeOp === 'sub') {
          outMat = diffMatrices(matA, matB);
        } else {
          if (matA[0].length !== matB.length) {
            throw new Error('Untuk A × B, jumlah kolom A (' + matA[0].length + ') harus sama dengan jumlah baris B (' + matB.length + ').');
          }
          outMat = productMatrices(matA, matB);
        }
      }

      latestOutput = { tab: 'ops', A: matA, B: matB, data: { op: activeOp, matrix: outMat } };
      drawResult();
      return;
    }

    let matA = collectMatrix('matrix-grid', 'matriks');
    let data;

    if (activeTab === 'rref') {
      data = reduceToRref(matA);
    } else if (activeTab === 'det') {
      data = computeDeterminant(matA);
    } else if (activeTab === 'inv') {
      data = computeInverse(matA);
    } else {
      let rhs = [];
      for (let i = 0; i < matA.length; i++) {
        rhs[i] = matA[i].pop();
      }
      data = solveSystem(matA, rhs);
    }

    latestOutput = { tab: activeTab, A: matA, B: null, data: data };
    drawResult();
  } catch (err) {
    displayError(err.message);
  }
}

// Mencetak hasil akhir dan daftar langkah OBE ke kotak hasil.
function drawResult() {
  if (!latestOutput) {
    byId('result').innerHTML = '<p class="empty-text">Isi matriks lalu tekan Hitung.</p>';
    return;
  }

  let tab = latestOutput.tab;
  let A = latestOutput.A;
  let B = latestOutput.B;
  let out = latestOutput.data;
  let html = '';

  if (tab === 'ops') {
    let r = out.matrix.length;
    let c = out.matrix[0].length;
    if (out.op === 'trans') {
      html =
        '<h2 class="result-heading">Transpos Aᵀ (' + r + ' × ' + c + ')</h2>' +
        '<div class="result-matrices">' +
        renderMatrixCard('Matriks A', A) +
        '<span class="result-eq-symbol">→</span>' +
        renderMatrixCard('Aᵀ', out.matrix) +
        '</div>';
    } else {
      let sym = out.op === 'add' ? '+' : (out.op === 'sub' ? '−' : '×');
      let title = out.op === 'add' ? 'A + B' : (out.op === 'sub' ? 'A − B' : 'A × B');
      html =
        '<h2 class="result-heading">Hasil ' + title + ' (' + r + ' × ' + c + ')</h2>' +
        '<div class="result-matrices">' +
        renderMatrixCard('Matriks A', A) +
        '<span class="result-eq-symbol">' + sym + '</span>' +
        renderMatrixCard('Matriks B', B) +
        '<span class="result-eq-symbol">=</span>' +
        renderMatrixCard(title, out.matrix) +
        '</div>';
    }
  } else if (tab === 'rref') {
    html =
      '<div class="result-matrices">' +
      renderMatrixCard('Matriks awal', A) +
      renderMatrixCard('Hasil MEBT', out.matrix) +
      '</div>' +
      '<p class="rank-text">Rank = ' + out.pivotCols.length + '</p>' +
      renderStepHistory(out.history);
  } else if (tab === 'det') {
    html =
      '<h2 class="result-heading">det(A) = ' + showNumber(out.value, numberMode) + '</h2>' +
      '<p class="result-note">' + out.note + '</p>' +
      renderStepHistory(out.history);
  } else if (tab === 'inv') {
    let n = A.length;
    if (out.inv === null) {
      html =
        '<h2 class="result-heading">Invers tidak tersedia</h2>' +
        '<p class="result-note">Matriks singular: rank ' + out.rank + ' lebih kecil dari ordo ' + n + '.</p>' +
        renderMatrixCard('Matriks awal A', A) +
        renderStepHistory(out.history, n);
    } else {
      html =
        '<div class="result-matrices">' +
        renderMatrixCard('Matriks awal A', A) +
        renderMatrixCard('Invers A⁻¹', out.inv) +
        renderMatrixCard('Verifikasi A × A⁻¹', out.verify) +
        '</div>' +
        renderStepHistory(out.history, n);
    }
  } else {
    let n = A[0].length;
    if (out.status === 'none') {
      html =
        renderMatrixCard('Matriks augmented [A | b]', out.aug, n) +
        '<h2 class="result-heading">Tidak memiliki solusi</h2>' +
        '<p class="result-note">Baris ' + out.row + ' menyatakan 0 = ' + showNumber(out.constant, numberMode) + ', sebuah kontradiksi.</p>' +
        renderStepHistory(out.history, n);
    } else if (out.status === 'unique') {
      let list = '<ul class="solution-list">';
      for (let i = 0; i < out.expressions.length; i++) {
        list += '<li>x' + (i + 1) + ' = ' + buildExprText(out.expressions[i]) + '</li>';
      }
      list += '</ul>';
      html =
        renderMatrixCard('Matriks augmented [A | b]', out.aug, n) +
        '<h2 class="result-heading">Solusi tunggal</h2>' +
        list +
        renderStepHistory(out.history, n);
    } else {
      let notes = [];
      for (let k = 0; k < out.freeCols.length; k++) {
        notes.push('x' + (out.freeCols[k] + 1) + ' = ' + out.symbols[k]);
      }
      let list = '<ul class="solution-list">';
      for (let i = 0; i < out.expressions.length; i++) {
        list += '<li>x' + (i + 1) + ' = ' + buildExprText(out.expressions[i]) + '</li>';
      }
      list += '</ul>';
      html =
        renderMatrixCard('Matriks augmented [A | b]', out.aug, n) +
        '<h2 class="result-heading">Tak hingga banyak solusi</h2>' +
        '<p class="result-note">Variabel bebas: ' + notes.join(', ') + ', dengan ' + out.symbols.slice(0, out.freeCols.length).join(', ') + ' ∈ ℝ.</p>' +
        list +
        renderStepHistory(out.history, n);
    }
  }

  byId('result').innerHTML = html;
}

function selectTab(tab) {
  activeTab = tab;
  latestOutput = null;

  let meta = TAB_META[tab];
  byId('module-title').textContent = meta.title;
  byId('module-desc').textContent = meta.desc;
  byId('input-title').textContent = meta.inputTitle;

  let navs = document.querySelectorAll('.nav-item');
  for (let i = 0; i < navs.length; i++) {
    navs[i].classList.toggle('is-active', navs[i].dataset.module === tab);
  }

  renderSizeControls();
  syncMatrixViews();
  drawResult();
}

function selectOp(op) {
  activeOp = op;
  latestOutput = null;

  let btns = document.querySelectorAll('.op-btn');
  for (let i = 0; i < btns.length; i++) {
    btns[i].classList.toggle('is-active', btns[i].dataset.op === op);
  }

  if (op === 'mul') {
    sizes.opsARows = 2;
    sizes.opsACols = 3;
    sizes.opsBRows = 3;
    sizes.opsBCols = 2;
  } else if (op === 'trans') {
    sizes.opsARows = 2;
    sizes.opsACols = 3;
  } else {
    sizes.opsARows = 2;
    sizes.opsACols = 2;
    sizes.opsBRows = 2;
    sizes.opsBCols = 2;
  }

  renderSizeControls();
  syncMatrixViews();
  drawResult();
}

// Membuat matriks contoh sederhana berukuran rows x cols.
function generateGridSample(rows, cols, shift) {
  let out = [];
  for (let i = 0; i < rows; i++) {
    let line = [];
    for (let j = 0; j < cols; j++) {
      let v = ((i * 3 + j * 2 + shift) % 7) - 2;
      if (v === 0 && i === j) {
        v = 1;
      }
      line.push(String(v));
    }
    out.push(line);
  }
  return out;
}

// Membuat matriks tridiagonal tak singular berukuran n x n untuk contoh determinan dan invers.
function generateNonSingularSample(n) {
  let out = [];
  for (let i = 0; i < n; i++) {
    let line = [];
    for (let j = 0; j < n; j++) {
      if (i === j) {
        line.push('2');
      } else if (Math.abs(i - j) === 1) {
        line.push('-1');
      } else {
        line.push('0');
      }
    }
    out.push(line);
  }
  return out;
}

// Membuat contoh SPL konsisten mengikuti jumlah persamaan dan variabel.
function generateSplSample(eqs, vars) {
  let sol = [1, 2, -1, 3, -2, 1];
  let out = [];
  for (let i = 0; i < eqs; i++) {
    let line = [];
    let sum = 0;
    for (let j = 0; j < vars; j++) {
      let c;
      if (i === j) {
        c = 2;
      } else if (Math.abs(i - j) === 1) {
        c = -1;
      } else {
        c = ((i + j) % 2 === 0) ? 1 : 0;
      }
      line.push(String(c));
      sum = sum + c * sol[j];
    }
    line.push(String(sum));
    out.push(line);
  }
  return out;
}

// Mengisi contoh soal secara dinamis mengikuti ukuran matriks dan operasi aktif.
function applyExample() {
  if (activeTab === 'ops') {
    if (activeOp === 'add') {
      sizes.opsBRows = sizes.opsARows;
      sizes.opsBCols = sizes.opsACols;
      renderSizeControls();
      if (sizes.opsARows === 2 && sizes.opsACols === 2) {
        syncMatrixViews(SAMPLE_DATA.opsAddA, SAMPLE_DATA.opsAddB);
      } else {
        syncMatrixViews(
          generateGridSample(sizes.opsARows, sizes.opsACols, 1),
          generateGridSample(sizes.opsBRows, sizes.opsBCols, 4)
        );
      }
    } else if (activeOp === 'sub') {
      sizes.opsBRows = sizes.opsARows;
      sizes.opsBCols = sizes.opsACols;
      renderSizeControls();
      if (sizes.opsARows === 2 && sizes.opsACols === 2) {
        syncMatrixViews(SAMPLE_DATA.opsSubA, SAMPLE_DATA.opsSubB);
      } else {
        syncMatrixViews(
          generateGridSample(sizes.opsARows, sizes.opsACols, 3),
          generateGridSample(sizes.opsBRows, sizes.opsBCols, 1)
        );
      }
    } else if (activeOp === 'mul') {
      sizes.opsBRows = sizes.opsACols;
      renderSizeControls();
      if (sizes.opsARows === 2 && sizes.opsACols === 3 && sizes.opsBCols === 2) {
        syncMatrixViews(SAMPLE_DATA.opsMulA, SAMPLE_DATA.opsMulB);
      } else {
        syncMatrixViews(
          generateGridSample(sizes.opsARows, sizes.opsACols, 2),
          generateGridSample(sizes.opsBRows, sizes.opsBCols, 5)
        );
      }
    } else {
      renderSizeControls();
      if (sizes.opsARows === 2 && sizes.opsACols === 3) {
        syncMatrixViews(SAMPLE_DATA.opsTransA);
      } else {
        syncMatrixViews(generateGridSample(sizes.opsARows, sizes.opsACols, 2));
      }
    }
    return;
  }

  if (activeTab === 'rref') {
    if (sizes.rrefRows === 3 && sizes.rrefCols === 4) {
      syncMatrixViews(SAMPLE_DATA.rref);
    } else {
      let mat = generateGridSample(sizes.rrefRows, sizes.rrefCols, 1);
      if (sizes.rrefRows >= 2 && sizes.rrefCols >= 2) {
        mat[0][0] = '0';
      }
      syncMatrixViews(mat);
    }
  } else if (activeTab === 'det') {
    if (sizes.detOrder === 3) {
      syncMatrixViews(SAMPLE_DATA.det);
    } else {
      syncMatrixViews(generateNonSingularSample(sizes.detOrder));
    }
  } else if (activeTab === 'inv') {
    if (sizes.invOrder === 3) {
      syncMatrixViews(SAMPLE_DATA.inv);
    } else {
      syncMatrixViews(generateNonSingularSample(sizes.invOrder));
    }
  } else {
    if (sizes.splEqs === 3 && sizes.splVars === 3) {
      syncMatrixViews(SAMPLE_DATA.spl);
    } else {
      syncMatrixViews(generateSplSample(sizes.splEqs, sizes.splVars));
    }
  }
}

function clearInputs() {
  syncMatrixViews();
  latestOutput = null;
  drawResult();
}

function startApp() {
  let navs = document.querySelectorAll('.nav-item');
  for (let i = 0; i < navs.length; i++) {
    navs[i].onclick = function () {
      selectTab(this.dataset.module);
    };
  }

  let opBtns = document.querySelectorAll('.op-btn');
  for (let i = 0; i < opBtns.length; i++) {
    opBtns[i].onclick = function () {
      selectOp(this.dataset.op);
    };
  }

  let fmtBtns = document.querySelectorAll('.format-btn');
  for (let i = 0; i < fmtBtns.length; i++) {
    fmtBtns[i].onclick = function () {
      numberMode = this.dataset.format;
      for (let j = 0; j < fmtBtns.length; j++) {
        fmtBtns[j].classList.toggle('is-active', fmtBtns[j] === this);
      }
      if (latestOutput) {
        drawResult();
      }
    };
  }

  byId('btn-calc').onclick = runCalculation;
  byId('btn-example').onclick = applyExample;
  byId('btn-reset').onclick = clearInputs;

  selectTab('rref');
}

startApp();
