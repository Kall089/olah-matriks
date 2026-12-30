let currentModule = 'rref';
let currentOp = 'add';
let stepFormat = 'fraction';
let lastResult = null;

let dims = {
  opsRows: 2,
  opsCols: 2,
  opsColsB: 2,
  rrefRows: 3,
  rrefCols: 4,
  detOrder: 3,
  invOrder: 3,
  splEqs: 3,
  splVars: 3
};

const MODULE_INFO = {
  ops: {
    title: 'Operasi Matriks',
    desc: 'Lakukan penjumlahan, pengurangan, perkalian, dan transpos matriks dengan hasil pecahan eksak.',
    inputTitle: 'Input matriks'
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
    desc: 'Selesaikan SPL hingga 4 persamaan dan 5 variabel dengan eliminasi Gauss-Jordan.',
    inputTitle: 'Matriks augmented [A | b]'
  }
};

const OP_SYMBOLS = {
  add: '+',
  sub: '−',
  mul: '×'
};

const EXAMPLES = {
  opsA: [
    ['2', '1'],
    ['-1', '4']
  ],
  opsB: [
    ['3', '-2'],
    ['5', '1']
  ],
  opsMulA: [
    ['1', '2', '0'],
    ['-1', '3', '2']
  ],
  opsMulB: [
    ['2', '1'],
    ['0', '-1'],
    ['3', '4']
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

function getElement(id) {
  return document.getElementById(id);
}

function getCurrentSize() {
  if (currentModule === 'ops') {
    return { rows: dims.opsRows, cols: dims.opsCols, aug: false };
  }
  if (currentModule === 'rref') {
    return { rows: dims.rrefRows, cols: dims.rrefCols, aug: false };
  }
  if (currentModule === 'det') {
    return { rows: dims.detOrder, cols: dims.detOrder, aug: false };
  }
  if (currentModule === 'inv') {
    return { rows: dims.invOrder, cols: dims.invOrder, aug: false };
  }
  return { rows: dims.splEqs, cols: dims.splVars + 1, aug: true };
}

function makeStepper(labelText, value, min, max, onStep) {
  let group = document.createElement('div');
  group.className = 'stepper-group';

  let label = document.createElement('span');
  label.textContent = labelText;

  let btnMinus = document.createElement('button');
  btnMinus.type = 'button';
  btnMinus.className = 'stepper-btn';
  btnMinus.textContent = '−';
  btnMinus.disabled = value <= min;
  btnMinus.setAttribute('aria-label', 'Kurangi ' + labelText);
  btnMinus.onclick = function () {
    onStep(-1);
  };

  let val = document.createElement('span');
  val.className = 'stepper-val';
  val.textContent = String(value);

  let btnPlus = document.createElement('button');
  btnPlus.type = 'button';
  btnPlus.className = 'stepper-btn';
  btnPlus.textContent = '+';
  btnPlus.disabled = value >= max;
  btnPlus.setAttribute('aria-label', 'Tambah ' + labelText);
  btnPlus.onclick = function () {
    onStep(1);
  };

  group.appendChild(label);
  group.appendChild(btnMinus);
  group.appendChild(val);
  group.appendChild(btnPlus);
  return group;
}

// Membuat kontrol ukuran matriks (- / +) sesuai modul aktif.
function buildControls() {
  let box = getElement('controls');
  box.innerHTML = '';

  if (currentModule === 'ops') {
    let lblRows = currentOp === 'mul' ? 'Baris A' : 'Baris';
    let lblCols = currentOp === 'mul' ? 'Kolom A / Baris B' : 'Kolom';
    box.appendChild(makeStepper(lblRows, dims.opsRows, 1, 6, function (d) {
      dims.opsRows = Math.min(6, Math.max(1, dims.opsRows + d));
      buildControls();
      refreshGrids();
    }));
    box.appendChild(makeStepper(lblCols, dims.opsCols, 1, 6, function (d) {
      dims.opsCols = Math.min(6, Math.max(1, dims.opsCols + d));
      buildControls();
      refreshGrids();
    }));
    if (currentOp === 'mul') {
      box.appendChild(makeStepper('Kolom B', dims.opsColsB, 1, 6, function (d) {
        dims.opsColsB = Math.min(6, Math.max(1, dims.opsColsB + d));
        buildControls();
        refreshGrids();
      }));
    }
  } else if (currentModule === 'rref') {
    box.appendChild(makeStepper('Baris', dims.rrefRows, 1, 8, function (d) {
      dims.rrefRows = Math.min(8, Math.max(1, dims.rrefRows + d));
      buildControls();
      refreshGrids();
    }));
    box.appendChild(makeStepper('Kolom', dims.rrefCols, 1, 8, function (d) {
      dims.rrefCols = Math.min(8, Math.max(1, dims.rrefCols + d));
      buildControls();
      refreshGrids();
    }));
  } else if (currentModule === 'det') {
    box.appendChild(makeStepper('Ordo', dims.detOrder, 1, 8, function (d) {
      dims.detOrder = Math.min(8, Math.max(1, dims.detOrder + d));
      buildControls();
      refreshGrids();
    }));
  } else if (currentModule === 'inv') {
    box.appendChild(makeStepper('Ordo', dims.invOrder, 1, 8, function (d) {
      dims.invOrder = Math.min(8, Math.max(1, dims.invOrder + d));
      buildControls();
      refreshGrids();
    }));
  } else {
    box.appendChild(makeStepper('Persamaan', dims.splEqs, 1, 4, function (d) {
      dims.splEqs = Math.min(4, Math.max(1, dims.splEqs + d));
      buildControls();
      refreshGrids();
    }));
    box.appendChild(makeStepper('Variabel', dims.splVars, 1, 5, function (d) {
      dims.splVars = Math.min(5, Math.max(1, dims.splVars + d));
      buildControls();
      refreshGrids();
    }));
  }
}

function buildOneGrid(labelsId, gridId, rows, cols, isAugmented, data, prefix) {
  let labels = getElement(labelsId);
  let grid = getElement(gridId);
  labels.innerHTML = '';
  grid.innerHTML = '';

  grid.dataset.rows = String(rows);
  grid.dataset.cols = String(cols);
  grid.dataset.aug = isAugmented ? '1' : '0';

  if (isAugmented) {
    grid.style.gridTemplateColumns = 'repeat(' + (cols - 1) + ', auto) 10px auto';
  } else {
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', auto)';
  }

  for (let i = 0; i < rows; i++) {
    let rLabel = document.createElement('span');
    rLabel.className = 'row-label';
    rLabel.textContent = 'B' + (i + 1);
    labels.appendChild(rLabel);

    for (let j = 0; j < cols; j++) {
      let isColB = isAugmented && j === cols - 1;
      if (isColB) {
        let sep = document.createElement('span');
        sep.className = 'aug-divider';
        grid.appendChild(sep);
      }

      let inp = document.createElement('input');
      inp.type = 'text';
      inp.value = data && data[i] && data[i][j] !== undefined ? data[i][j] : '0';
      if (isColB) {
        inp.className = 'col-b';
      }
      inp.setAttribute('aria-label', prefix + ' baris ' + (i + 1) + ' kolom ' + (j + 1));
      inp.onfocus = function () {
        this.select();
      };
      grid.appendChild(inp);
    }
  }
}

// Menampilkan satu atau dua grid matriks sesuai modul dan operasi aktif.
function refreshGrids(dataA, dataB) {
  let showOps = currentModule === 'ops';
  let needB = showOps && currentOp !== 'trans';

  getElement('op-tabs').classList.toggle('is-hidden', !showOps);
  getElement('label-a').classList.toggle('is-hidden', !showOps);
  getElement('op-symbol').classList.toggle('is-hidden', !needB);
  getElement('matrix-b-wrap').classList.toggle('is-hidden', !needB);

  if (needB) {
    getElement('op-symbol').textContent = OP_SYMBOLS[currentOp];
  }

  let size = getCurrentSize();
  buildOneGrid('row-labels', 'matrix-grid', size.rows, size.cols, size.aug, dataA, 'Matriks A');

  if (needB) {
    let bRows = currentOp === 'mul' ? dims.opsCols : dims.opsRows;
    let bCols = currentOp === 'mul' ? dims.opsColsB : dims.opsCols;
    buildOneGrid('row-labels-b', 'matrix-grid-b', bRows, bCols, false, dataB, 'Matriks B');
  }
}

// Membaca isi satu kotak grid matriks menjadi array objek pecahan.
function readOneMatrix(gridId, name) {
  let grid = getElement(gridId);
  let rows = Number(grid.dataset.rows);
  let cols = Number(grid.dataset.cols);
  let inputs = grid.querySelectorAll('input');
  let M = [];

  for (let i = 0; i < rows; i++) {
    let row = [];
    for (let j = 0; j < cols; j++) {
      let raw = inputs[i * cols + j].value;
      let val = parseFraction(raw);
      if (val === null) {
        throw new Error('Input ' + name + ' baris ' + (i + 1) + ', kolom ' + (j + 1) + ' tidak valid.');
      }
      row.push(val);
    }
    M.push(row);
  }
  return M;
}

function matrixTableHtml(M, sepCol, changedRow, pivotCol) {
  let html = '<table class="matrix-table">';
  for (let i = 0; i < M.length; i++) {
    html += '<tr>';
    for (let j = 0; j < M[i].length; j++) {
      let classes = [];
      if (sepCol !== undefined && j === sepCol) {
        classes.push('sep');
      }
      if (changedRow === i) {
        classes.push('row-changed');
      }
      if (changedRow === i && pivotCol === j) {
        classes.push('is-pivot');
      }
      let attr = classes.length > 0 ? ' class="' + classes.join(' ') + '"' : '';
      html += '<td' + attr + '>' + formatValue(M[i][j], stepFormat) + '</td>';
    }
    html += '</tr>';
  }
  html += '</table>';
  return html;
}

function matrixBlockHtml(title, M, sepCol) {
  return (
    '<div class="matrix-block">' +
    '<span class="matrix-label">' + title + '</span>' +
    '<div class="matrix-scroll">' + matrixTableHtml(M, sepCol) + '</div>' +
    '</div>'
  );
}

function stepsHtml(steps, sepCol) {
  if (steps.length === 0) {
    return '<p class="result-note">Tidak diperlukan langkah tambahan.</p>';
  }

  let html = '<div class="steps-section"><h3 class="steps-title">Langkah-langkah OBE</h3>';
  for (let i = 0; i < steps.length; i++) {
    let s = steps[i];
    html +=
      '<div class="step-item">' +
      '<div class="step-header">' +
      '<span class="step-badge">Langkah ' + (i + 1) + '</span>' +
      '<span class="step-label">' + s.label + '</span>' +
      '</div>' +
      '<div class="matrix-scroll">' + matrixTableHtml(s.matrix, sepCol, s.row, s.col) + '</div>' +
      '</div>';
  }
  html += '</div>';
  return html;
}

function formatSolutionLine(entry) {
  let parts = [];
  if (!isZero(entry.constant)) {
    parts.push({ neg: entry.constant.n < 0, text: formatValue(frac(Math.abs(entry.constant.n), entry.constant.d), stepFormat) });
  }
  for (let i = 0; i < entry.terms.length; i++) {
    let t = entry.terms[i];
    let absCoef = frac(Math.abs(t.coef.n), t.coef.d);
    let prefix = isOne(absCoef) ? '' : formatValue(absCoef, stepFormat);
    parts.push({ neg: t.coef.n < 0, text: prefix + t.param });
  }
  if (parts.length === 0) {
    return '0';
  }
  let text = (parts[0].neg ? '-' : '') + parts[0].text;
  for (let i = 1; i < parts.length; i++) {
    text += (parts[i].neg ? ' - ' : ' + ') + parts[i].text;
  }
  return text;
}

// Tombol Hitung: baca input, jalankan algoritma, tampilkan hasil.
function calculate() {
  try {
    let A = readOneMatrix('matrix-grid', 'matriks A');
    let B = null;
    let hasil;

    if (currentModule === 'ops') {
      if (currentOp === 'add') {
        B = readOneMatrix('matrix-grid-b', 'matriks B');
        hasil = { op: 'add', matrix: addMatrices(A, B) };
      } else if (currentOp === 'sub') {
        B = readOneMatrix('matrix-grid-b', 'matriks B');
        hasil = { op: 'sub', matrix: subtractMatrices(A, B) };
      } else if (currentOp === 'mul') {
        B = readOneMatrix('matrix-grid-b', 'matriks B');
        hasil = { op: 'mul', matrix: multiplyMatrices(A, B) };
      } else {
        hasil = { op: 'trans', matrix: transposeMatrix(A) };
      }
    } else if (currentModule === 'rref') {
      hasil = calculateMEBT(A);
    } else if (currentModule === 'det') {
      hasil = calculateDeterminant(A);
    } else if (currentModule === 'inv') {
      hasil = calculateInverse(A);
    } else {
      let b = [];
      for (let i = 0; i < A.length; i++) {
        // Ambil kolom terakhir sebagai konstanta.
        b[i] = A[i].pop();
      }
      hasil = solveLinearSystem(A, b);
    }

    lastResult = { module: currentModule, A: A, B: B, hasil: hasil };
    render();
  } catch (error) {
    lastResult = null;
    let pesan = document.createElement('p');
    pesan.className = 'error-text';
    pesan.textContent = error.message;
    getElement('result').innerHTML = '';
    getElement('result').appendChild(pesan);
  }
}

// Menampilkan hasil perhitungan dan langkah penyelesaian ke kotak hasil.
function render() {
  if (!lastResult) {
    getElement('result').innerHTML = '<p class="empty-text">Isi matriks lalu tekan Hitung.</p>';
    return;
  }

  let mod = lastResult.module;
  let A = lastResult.A;
  let B = lastResult.B;
  let h = lastResult.hasil;
  let html = '';

  if (mod === 'ops') {
    if (h.op === 'trans') {
      html =
        '<div class="result-matrices">' +
        matrixBlockHtml('Matriks A', A) +
        matrixBlockHtml('Transpos Aᵀ', h.matrix) +
        '</div>';
    } else {
      let labelHasil = h.op === 'add' ? 'Hasil A + B' : (h.op === 'sub' ? 'Hasil A − B' : 'Hasil A × B');
      html =
        '<div class="result-matrices">' +
        matrixBlockHtml('Matriks A', A) +
        matrixBlockHtml('Matriks B', B) +
        matrixBlockHtml(labelHasil, h.matrix) +
        '</div>';
    }
  } else if (mod === 'rref') {
    html =
      '<div class="result-matrices">' +
      matrixBlockHtml('Matriks awal', A) +
      matrixBlockHtml('Hasil MEBT', h.matrix) +
      '</div>' +
      '<p class="rank-text">Rank = ' + h.pivots.length + '</p>' +
      stepsHtml(h.steps);
  } else if (mod === 'det') {
    html =
      '<h2 class="result-heading">det(A) = ' + formatValue(h.value, stepFormat) + '</h2>' +
      '<p class="result-note">' + h.reason + '</p>' +
      stepsHtml(h.steps);
  } else if (mod === 'inv') {
    let n = A.length;
    if (h.inverse === null) {
      html =
        '<h2 class="result-heading">Invers tidak tersedia</h2>' +
        '<p class="result-note">Matriks singular: rank ' + h.rank + ' lebih kecil dari ordo ' + n + '.</p>' +
        matrixBlockHtml('Matriks awal A', A) +
        stepsHtml(h.steps, n);
    } else {
      html =
        '<div class="result-matrices">' +
        matrixBlockHtml('Matriks awal A', A) +
        matrixBlockHtml('Invers A⁻¹', h.inverse) +
        matrixBlockHtml('Verifikasi A × A⁻¹', h.check) +
        '</div>' +
        stepsHtml(h.steps, n);
    }
  } else {
    let n = A[0].length;
    if (h.type === 'none') {
      html =
        matrixBlockHtml('Matriks augmented [A | b]', h.augmented, n) +
        '<h2 class="result-heading">Tidak memiliki solusi</h2>' +
        '<p class="result-note">Baris ' + h.row + ' menyatakan 0 = ' + formatValue(h.constant, stepFormat) + ', sebuah kontradiksi.</p>' +
        stepsHtml(h.steps, n);
    } else if (h.type === 'unique') {
      let list = '<ul class="solution-list">';
      for (let i = 0; i < h.solution.length; i++) {
        list += '<li>x' + (i + 1) + ' = ' + formatSolutionLine(h.solution[i]) + '</li>';
      }
      list += '</ul>';
      html =
        matrixBlockHtml('Matriks augmented [A | b]', h.augmented, n) +
        '<h2 class="result-heading">Solusi tunggal</h2>' +
        list +
        stepsHtml(h.steps, n);
    } else {
      let ket = [];
      for (let k = 0; k < h.free.length; k++) {
        ket.push('x' + (h.free[k] + 1) + ' = ' + h.names[k]);
      }
      let list = '<ul class="solution-list">';
      for (let i = 0; i < h.solution.length; i++) {
        list += '<li>x' + (i + 1) + ' = ' + formatSolutionLine(h.solution[i]) + '</li>';
      }
      list += '</ul>';
      html =
        matrixBlockHtml('Matriks augmented [A | b]', h.augmented, n) +
        '<h2 class="result-heading">Tak hingga banyak solusi</h2>' +
        '<p class="result-note">Variabel bebas: ' + ket.join(', ') + ', dengan ' + h.names.slice(0, h.free.length).join(', ') + ' ∈ ℝ.</p>' +
        list +
        stepsHtml(h.steps, n);
    }
  }

  getElement('result').innerHTML = html;
}

function switchModule(mod) {
  currentModule = mod;
  lastResult = null;

  let info = MODULE_INFO[mod];
  getElement('module-title').textContent = info.title;
  getElement('module-desc').textContent = info.desc;
  getElement('input-title').textContent = info.inputTitle;

  let navs = document.querySelectorAll('.nav-item');
  for (let i = 0; i < navs.length; i++) {
    navs[i].classList.toggle('is-active', navs[i].dataset.module === mod);
  }

  buildControls();
  refreshGrids();
  render();
}

function switchOp(op) {
  currentOp = op;
  lastResult = null;

  let btns = document.querySelectorAll('.op-btn');
  for (let i = 0; i < btns.length; i++) {
    btns[i].classList.toggle('is-active', btns[i].dataset.op === op);
  }

  buildControls();
  refreshGrids();
  render();
}

function fillExample() {
  if (currentModule === 'ops') {
    if (currentOp === 'mul') {
      dims.opsRows = 2;
      dims.opsCols = 3;
      dims.opsColsB = 2;
      buildControls();
      refreshGrids(EXAMPLES.opsMulA, EXAMPLES.opsMulB);
    } else if (currentOp === 'trans') {
      dims.opsRows = 2;
      dims.opsCols = 3;
      buildControls();
      refreshGrids(EXAMPLES.opsMulA);
    } else {
      dims.opsRows = 2;
      dims.opsCols = 2;
      buildControls();
      refreshGrids(EXAMPLES.opsA, EXAMPLES.opsB);
    }
    return;
  }

  let data = EXAMPLES[currentModule];
  if (currentModule === 'rref') {
    dims.rrefRows = 3;
    dims.rrefCols = 4;
  } else if (currentModule === 'det') {
    dims.detOrder = 3;
  } else if (currentModule === 'inv') {
    dims.invOrder = 3;
  } else {
    dims.splEqs = 3;
    dims.splVars = 3;
  }
  buildControls();
  refreshGrids(data);
}

function resetGrid() {
  refreshGrids();
  lastResult = null;
  render();
}

function init() {
  let navs = document.querySelectorAll('.nav-item');
  for (let i = 0; i < navs.length; i++) {
    navs[i].onclick = function () {
      switchModule(this.dataset.module);
    };
  }

  let opBtns = document.querySelectorAll('.op-btn');
  for (let i = 0; i < opBtns.length; i++) {
    opBtns[i].onclick = function () {
      switchOp(this.dataset.op);
    };
  }

  let fmtBtns = document.querySelectorAll('.format-btn');
  for (let i = 0; i < fmtBtns.length; i++) {
    fmtBtns[i].onclick = function () {
      stepFormat = this.dataset.format;
      for (let j = 0; j < fmtBtns.length; j++) {
        fmtBtns[j].classList.toggle('is-active', fmtBtns[j] === this);
      }
      if (lastResult) {
        render();
      }
    };
  }

  getElement('btn-calc').onclick = calculate;
  getElement('btn-example').onclick = fillExample;
  getElement('btn-reset').onclick = resetGrid;

  switchModule('rref');
}

init();
