let currentModule = 'rref';
let currentOp = 'add';
let stepFormat = 'fraction';
let lastResult = null;

let dims = {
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

const MODULE_INFO = {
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
    desc: 'Selesaikan SPL hingga 4 persamaan dan 5 variabel dengan eliminasi Gauss-Jordan.',
    inputTitle: 'Matriks augmented [A | b]'
  }
};

const OP_BTN_LABELS = {
  add: 'Hitung A + B',
  sub: 'Hitung A − B',
  mul: 'Hitung A × B',
  trans: 'Hitung Transpos Aᵀ'
};

const EXAMPLES = {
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

function getElement(id) {
  return document.getElementById(id);
}

function getCurrentSize() {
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

function makeStepper(labelText, value, min, max, ariaPrefix, onStep) {
  let group = document.createElement('div');
  group.className = 'stepper-group';

  let label = document.createElement('span');
  label.textContent = labelText;

  let btnMinus = document.createElement('button');
  btnMinus.type = 'button';
  btnMinus.className = 'stepper-btn';
  btnMinus.textContent = '−';
  btnMinus.disabled = value <= min;
  btnMinus.setAttribute('aria-label', 'Kurangi ' + ariaPrefix);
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
  btnPlus.setAttribute('aria-label', 'Tambah ' + ariaPrefix);
  btnPlus.onclick = function () {
    onStep(1);
  };

  group.appendChild(label);
  group.appendChild(btnMinus);
  group.appendChild(val);
  group.appendChild(btnPlus);
  return group;
}

// Membuat kontrol ukuran matriks (- / +) untuk modul tunggal maupun Operasi Matriks.
function buildControls() {
  if (currentModule === 'ops') {
    let boxA = getElement('ops-controls-a');
    let boxB = getElement('ops-controls-b');
    boxA.innerHTML = '';
    boxB.innerHTML = '';

    boxA.appendChild(makeStepper('Baris', dims.opsARows, 1, 6, 'Baris A', function (d) {
      dims.opsARows = Math.min(6, Math.max(1, dims.opsARows + d));
      buildControls();
      buildOneGrid('row-labels-a', 'matrix-grid-a', dims.opsARows, dims.opsACols, false, null, 'Matriks A');
    }));
    boxA.appendChild(makeStepper('Kolom', dims.opsACols, 1, 6, 'Kolom A', function (d) {
      dims.opsACols = Math.min(6, Math.max(1, dims.opsACols + d));
      buildControls();
      buildOneGrid('row-labels-a', 'matrix-grid-a', dims.opsARows, dims.opsACols, false, null, 'Matriks A');
    }));

    boxB.appendChild(makeStepper('Baris', dims.opsBRows, 1, 6, 'Baris B', function (d) {
      dims.opsBRows = Math.min(6, Math.max(1, dims.opsBRows + d));
      buildControls();
      buildOneGrid('row-labels-b', 'matrix-grid-b', dims.opsBRows, dims.opsBCols, false, null, 'Matriks B');
    }));
    boxB.appendChild(makeStepper('Kolom', dims.opsBCols, 1, 6, 'Kolom B', function (d) {
      dims.opsBCols = Math.min(6, Math.max(1, dims.opsBCols + d));
      buildControls();
      buildOneGrid('row-labels-b', 'matrix-grid-b', dims.opsBRows, dims.opsBCols, false, null, 'Matriks B');
    }));
    return;
  }

  let box = getElement('controls');
  box.innerHTML = '';

  if (currentModule === 'rref') {
    box.appendChild(makeStepper('Baris', dims.rrefRows, 1, 8, 'Baris', function (d) {
      dims.rrefRows = Math.min(8, Math.max(1, dims.rrefRows + d));
      buildControls();
      refreshGrids();
    }));
    box.appendChild(makeStepper('Kolom', dims.rrefCols, 1, 8, 'Kolom', function (d) {
      dims.rrefCols = Math.min(8, Math.max(1, dims.rrefCols + d));
      buildControls();
      refreshGrids();
    }));
  } else if (currentModule === 'det') {
    box.appendChild(makeStepper('Ordo', dims.detOrder, 1, 8, 'Ordo', function (d) {
      dims.detOrder = Math.min(8, Math.max(1, dims.detOrder + d));
      buildControls();
      refreshGrids();
    }));
  } else if (currentModule === 'inv') {
    box.appendChild(makeStepper('Ordo', dims.invOrder, 1, 8, 'Ordo', function (d) {
      dims.invOrder = Math.min(8, Math.max(1, dims.invOrder + d));
      buildControls();
      refreshGrids();
    }));
  } else {
    box.appendChild(makeStepper('Persamaan', dims.splEqs, 1, 4, 'Persamaan', function (d) {
      dims.splEqs = Math.min(4, Math.max(1, dims.splEqs + d));
      buildControls();
      refreshGrids();
    }));
    box.appendChild(makeStepper('Variabel', dims.splVars, 1, 5, 'Variabel', function (d) {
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

// Menampilkan tampilan tunggal atau dua kartu Matriks A & B sesuai modul aktif.
function refreshGrids(dataA, dataB) {
  let isOps = currentModule === 'ops';
  let isTrans = isOps && currentOp === 'trans';

  getElement('op-tabs').classList.toggle('is-hidden', !isOps);
  getElement('controls').classList.toggle('is-hidden', isOps);
  getElement('single-matrix-wrap').classList.toggle('is-hidden', isOps);

  getElement('ops-cards').classList.toggle('is-hidden', !isOps);
  getElement('ops-cards').classList.toggle('is-single', isTrans);
  getElement('ops-card-b').classList.toggle('is-hidden', isTrans);

  if (isOps) {
    getElement('btn-calc').textContent = OP_BTN_LABELS[currentOp];
    getElement('input-title').textContent = isTrans ? 'Matriks A' : 'Matriks A & B';
    buildOneGrid('row-labels-a', 'matrix-grid-a', dims.opsARows, dims.opsACols, false, dataA, 'Matriks A');
    if (!isTrans) {
      buildOneGrid('row-labels-b', 'matrix-grid-b', dims.opsBRows, dims.opsBCols, false, dataB, 'Matriks B');
    }
  } else {
    getElement('btn-calc').textContent = 'Hitung';
    let size = getCurrentSize();
    buildOneGrid('row-labels', 'matrix-grid', size.rows, size.cols, size.aug, dataA, 'Matriks');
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

function showError(message) {
  lastResult = null;
  let pesan = document.createElement('p');
  pesan.className = 'error-text';
  pesan.textContent = message;
  getElement('result').innerHTML = '';
  getElement('result').appendChild(pesan);
}

// Tombol Hitung: baca input, jalankan algoritma, tampilkan hasil.
function calculate() {
  try {
    if (currentModule === 'ops') {
      let A = readOneMatrix('matrix-grid-a', 'matriks A');
      let B = null;
      let res;

      if (currentOp === 'trans') {
        res = transposeMatrix(A);
      } else {
        B = readOneMatrix('matrix-grid-b', 'matriks B');
        if (currentOp === 'add') {
          res = addMatrices(A, B);
        } else if (currentOp === 'sub') {
          res = subtractMatrices(A, B);
        } else {
          if (A[0].length !== B.length) {
            throw new Error('Untuk A × B, jumlah kolom A (' + A[0].length + ') harus sama dengan jumlah baris B (' + B.length + ').');
          }
          res = multiplyMatrices(A, B);
        }
      }

      lastResult = { module: 'ops', A: A, B: B, hasil: { op: currentOp, matrix: res } };
      render();
      return;
    }

    let A = readOneMatrix('matrix-grid', 'matriks');
    let hasil;

    if (currentModule === 'rref') {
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

    lastResult = { module: currentModule, A: A, B: null, hasil: hasil };
    render();
  } catch (error) {
    showError(error.message);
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
    let r = h.matrix.length;
    let c = h.matrix[0].length;
    if (h.op === 'trans') {
      html =
        '<h2 class="result-heading">Transpos Aᵀ (' + r + ' × ' + c + ')</h2>' +
        '<div class="result-matrices">' +
        matrixBlockHtml('Matriks A', A) +
        '<span class="result-eq-symbol">→</span>' +
        matrixBlockHtml('Aᵀ', h.matrix) +
        '</div>';
    } else {
      let sym = h.op === 'add' ? '+' : (h.op === 'sub' ? '−' : '×');
      let title = h.op === 'add' ? 'A + B' : (h.op === 'sub' ? 'A − B' : 'A × B');
      html =
        '<h2 class="result-heading">Hasil ' + title + ' (' + r + ' × ' + c + ')</h2>' +
        '<div class="result-matrices">' +
        matrixBlockHtml('Matriks A', A) +
        '<span class="result-eq-symbol">' + sym + '</span>' +
        matrixBlockHtml('Matriks B', B) +
        '<span class="result-eq-symbol">=</span>' +
        matrixBlockHtml(title, h.matrix) +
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

  if (op === 'mul') {
    dims.opsARows = 2;
    dims.opsACols = 3;
    dims.opsBRows = 3;
    dims.opsBCols = 2;
  } else if (op === 'trans') {
    dims.opsARows = 2;
    dims.opsACols = 3;
  } else {
    dims.opsARows = 2;
    dims.opsACols = 2;
    dims.opsBRows = 2;
    dims.opsBCols = 2;
  }

  buildControls();
  refreshGrids();
  render();
}

// Membuat matriks contoh sederhana berukuran baris x kolom.
function makeExampleMatrix(rows, cols, offset) {
  let M = [];
  for (let i = 0; i < rows; i++) {
    let row = [];
    for (let j = 0; j < cols; j++) {
      let val = ((i * 3 + j * 2 + offset) % 7) - 2;
      if (val === 0 && i === j) {
        val = 1;
      }
      row.push(String(val));
    }
    M.push(row);
  }
  return M;
}

// Membuat matriks persegi tak singular (diagonal dominan) untuk determinan dan invers.
function makeInvertibleExample(n) {
  let M = [];
  for (let i = 0; i < n; i++) {
    let row = [];
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push('2');
      } else if (Math.abs(i - j) === 1) {
        row.push('-1');
      } else {
        row.push('0');
      }
    }
    M.push(row);
  }
  return M;
}

// Membuat contoh SPL konsisten sesuai jumlah persamaan dan variabel.
function makeSplExample(eqs, vars) {
  let target = [1, 2, -1, 3, -2];
  let M = [];
  for (let i = 0; i < eqs; i++) {
    let row = [];
    let rhs = 0;
    for (let j = 0; j < vars; j++) {
      let coef;
      if (i === j) {
        coef = 2;
      } else if (Math.abs(i - j) === 1) {
        coef = -1;
      } else {
        coef = ((i + j) % 2 === 0) ? 1 : 0;
      }
      row.push(String(coef));
      rhs = rhs + coef * target[j];
    }
    row.push(String(rhs));
    M.push(row);
  }
  return M;
}

// Menyesuaikan isi contoh dengan ukuran matriks dan operasi yang sedang dipilih.
function fillExample() {
  if (currentModule === 'ops') {
    if (currentOp === 'add') {
      dims.opsBRows = dims.opsARows;
      dims.opsBCols = dims.opsACols;
      buildControls();
      if (dims.opsARows === 2 && dims.opsACols === 2) {
        refreshGrids(EXAMPLES.opsAddA, EXAMPLES.opsAddB);
      } else {
        refreshGrids(
          makeExampleMatrix(dims.opsARows, dims.opsACols, 1),
          makeExampleMatrix(dims.opsBRows, dims.opsBCols, 4)
        );
      }
    } else if (currentOp === 'sub') {
      dims.opsBRows = dims.opsARows;
      dims.opsBCols = dims.opsACols;
      buildControls();
      if (dims.opsARows === 2 && dims.opsACols === 2) {
        refreshGrids(EXAMPLES.opsSubA, EXAMPLES.opsSubB);
      } else {
        refreshGrids(
          makeExampleMatrix(dims.opsARows, dims.opsACols, 3),
          makeExampleMatrix(dims.opsBRows, dims.opsBCols, 1)
        );
      }
    } else if (currentOp === 'mul') {
      dims.opsBRows = dims.opsACols;
      buildControls();
      if (dims.opsARows === 2 && dims.opsACols === 3 && dims.opsBCols === 2) {
        refreshGrids(EXAMPLES.opsMulA, EXAMPLES.opsMulB);
      } else {
        refreshGrids(
          makeExampleMatrix(dims.opsARows, dims.opsACols, 2),
          makeExampleMatrix(dims.opsBRows, dims.opsBCols, 5)
        );
      }
    } else {
      buildControls();
      if (dims.opsARows === 2 && dims.opsACols === 3) {
        refreshGrids(EXAMPLES.opsTransA);
      } else {
        refreshGrids(makeExampleMatrix(dims.opsARows, dims.opsACols, 2));
      }
    }
    return;
  }

  if (currentModule === 'rref') {
    if (dims.rrefRows === 3 && dims.rrefCols === 4) {
      refreshGrids(EXAMPLES.rref);
    } else {
      let data = makeExampleMatrix(dims.rrefRows, dims.rrefCols, 1);
      if (dims.rrefRows >= 2 && dims.rrefCols >= 2) {
        data[0][0] = '0';
      }
      refreshGrids(data);
    }
  } else if (currentModule === 'det') {
    if (dims.detOrder === 3) {
      refreshGrids(EXAMPLES.det);
    } else {
      refreshGrids(makeInvertibleExample(dims.detOrder));
    }
  } else if (currentModule === 'inv') {
    if (dims.invOrder === 3) {
      refreshGrids(EXAMPLES.inv);
    } else {
      refreshGrids(makeInvertibleExample(dims.invOrder));
    }
  } else {
    if (dims.splEqs === 3 && dims.splVars === 3) {
      refreshGrids(EXAMPLES.spl);
    } else {
      refreshGrids(makeSplExample(dims.splEqs, dims.splVars));
    }
  }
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
