let currentModule = 'rref';
let stepFormat = 'fraction';
let lastResult = null;

const MODULE_TITLES = {
  rref: 'Reduksi matriks (MEBT)',
  det: 'Determinan',
  inv: 'Invers matriks',
  spl: 'Sistem persamaan linear'
};

const EXAMPLES = {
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

function makeSelect(id, labelText, min, max, value, onChange) {
  let group = document.createElement('label');
  group.className = 'control-group';
  group.htmlFor = id;
  group.appendChild(document.createTextNode(labelText + ' '));

  let select = document.createElement('select');
  select.id = id;
  for (let i = min; i <= max; i++) {
    let opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = String(i);
    if (i === value) {
      opt.selected = true;
    }
    select.appendChild(opt);
  }
  select.onchange = onChange;
  group.appendChild(select);
  return group;
}

function makeFormatSelect() {
  let group = document.createElement('label');
  group.className = 'control-group';
  group.htmlFor = 'sel-format';
  group.appendChild(document.createTextNode('Format langkah '));

  let select = document.createElement('select');
  select.id = 'sel-format';

  let optFrac = document.createElement('option');
  optFrac.value = 'fraction';
  optFrac.textContent = 'Pecahan';
  optFrac.selected = stepFormat === 'fraction';

  let optDec = document.createElement('option');
  optDec.value = 'decimal';
  optDec.textContent = 'Desimal';
  optDec.selected = stepFormat === 'decimal';

  select.appendChild(optFrac);
  select.appendChild(optDec);
  select.onchange = function () {
    stepFormat = select.value;
    if (lastResult) {
      render();
    }
  };
  group.appendChild(select);
  return group;
}

// Membuat kontrol ukuran matriks dan format angka sesuai modul aktif.
function buildControls() {
  let box = getElement('controls');
  box.innerHTML = '';

  if (currentModule === 'rref') {
    box.appendChild(makeSelect('sel-rows', 'Baris', 1, 8, 3, function () {
      buildGrid(Number(getElement('sel-rows').value), Number(getElement('sel-cols').value), false);
    }));
    box.appendChild(makeSelect('sel-cols', 'Kolom', 1, 8, 4, function () {
      buildGrid(Number(getElement('sel-rows').value), Number(getElement('sel-cols').value), false);
    }));
  } else if (currentModule === 'det' || currentModule === 'inv') {
    box.appendChild(makeSelect('sel-order', 'Ordo', 1, 8, 3, function () {
      let n = Number(getElement('sel-order').value);
      buildGrid(n, n, false);
    }));
  } else {
    box.appendChild(makeSelect('sel-eqs', 'Persamaan', 1, 4, 3, function () {
      buildGrid(Number(getElement('sel-eqs').value), Number(getElement('sel-vars').value) + 1, true);
    }));
    box.appendChild(makeSelect('sel-vars', 'Variabel', 1, 5, 3, function () {
      buildGrid(Number(getElement('sel-eqs').value), Number(getElement('sel-vars').value) + 1, true);
    }));
  }

  box.appendChild(makeFormatSelect());
}

// Membuat kotak input matriks sesuai ukuran, dengan nilai awal 0.
function buildGrid(rows, cols, isAugmented, data) {
  let grid = getElement('matrix-grid');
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
      inp.setAttribute('aria-label', 'Baris ' + (i + 1) + ' kolom ' + (j + 1));
      inp.onfocus = function () {
        this.select();
      };
      grid.appendChild(inp);
    }
  }
}

// Membaca seluruh isi kotak input menjadi matriks objek pecahan.
function readMatrix() {
  let grid = getElement('matrix-grid');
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
        throw new Error('Input pada baris ' + (i + 1) + ', kolom ' + (j + 1) + ' tidak valid.');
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
    let A = readMatrix();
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

    lastResult = { module: currentModule, A: A, hasil: hasil };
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
  let h = lastResult.hasil;
  let html = '';

  if (mod === 'rref') {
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
  getElement('module-title').textContent = MODULE_TITLES[mod];

  let tabs = document.querySelectorAll('.tab-card');
  for (let i = 0; i < tabs.length; i++) {
    tabs[i].classList.toggle('is-active', tabs[i].dataset.module === mod);
  }

  buildControls();
  if (mod === 'rref') {
    buildGrid(3, 4, false);
  } else if (mod === 'det' || mod === 'inv') {
    buildGrid(3, 3, false);
  } else {
    buildGrid(3, 4, true);
  }
  render();
}

function fillExample() {
  let data = EXAMPLES[currentModule];
  if (currentModule === 'rref') {
    getElement('sel-rows').value = '3';
    getElement('sel-cols').value = '4';
    buildGrid(3, 4, false, data);
  } else if (currentModule === 'det' || currentModule === 'inv') {
    getElement('sel-order').value = '3';
    buildGrid(3, 3, false, data);
  } else {
    getElement('sel-eqs').value = '3';
    getElement('sel-vars').value = '3';
    buildGrid(3, 4, true, data);
  }
}

function resetGrid() {
  let grid = getElement('matrix-grid');
  buildGrid(Number(grid.dataset.rows), Number(grid.dataset.cols), grid.dataset.aug === '1');
  lastResult = null;
  render();
}

function init() {
  let tabs = document.querySelectorAll('.tab-card');
  for (let i = 0; i < tabs.length; i++) {
    tabs[i].onclick = function () {
      switchModule(this.dataset.module);
    };
  }

  getElement('btn-calc').onclick = calculate;
  getElement('btn-example').onclick = fillExample;
  getElement('btn-reset').onclick = resetGrid;

  switchModule('rref');
}

init();
