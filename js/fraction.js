// Mencari FPB dua bilangan bulat dengan algoritma Euclid.
function findGcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    let rem = x % y;
    x = y;
    y = rem;
  }
  return x;
}

// Membentuk objek pecahan { num, den } yang sudah disederhanakan.
function makeFraction(num, den = 1) {
  if (den === 0) {
    throw new Error('Penyebut tidak boleh bernilai nol.');
  }
  if (den < 0) {
    num = -num;
    den = -den;
  }
  if (num === 0) {
    return { num: 0, den: 1 };
  }
  let g = findGcd(num, den);
  return { num: num / g, den: den / g };
}

function addFrac(a, b) {
  return makeFraction(a.num * b.den + b.num * a.den, a.den * b.den);
}

function subFrac(a, b) {
  return makeFraction(a.num * b.den - b.num * a.den, a.den * b.den);
}

function mulFrac(a, b) {
  return makeFraction(a.num * b.num, a.den * b.den);
}

function divFrac(a, b) {
  return makeFraction(a.num * b.den, a.den * b.num);
}

function negFrac(a) {
  return makeFraction(-a.num, a.den);
}

function isZeroFrac(a) {
  return a.num === 0;
}

function isOneFrac(a) {
  return a.num === 1 && a.den === 1;
}

// Mengubah string input (bulat, desimal, atau pecahan) menjadi pecahan.
function readFractionText(raw) {
  let text = String(raw).trim().replace(',', '.');
  if (text === '') {
    return makeFraction(0);
  }
  if (text.includes('/')) {
    let parts = text.split('/');
    if (parts.length !== 2 || parts[0] === '' || parts[1] === '') {
      return null;
    }
    let top = readFractionText(parts[0]);
    let bot = readFractionText(parts[1]);
    if (!top || !bot || isZeroFrac(bot)) {
      return null;
    }
    return divFrac(top, bot);
  }
  let parsed = Number(text);
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
    return null;
  }
  if (text.includes('.')) {
    let fracDigits = text.split('.')[1].length;
    let base = Math.pow(10, fracDigits);
    return makeFraction(Math.round(parsed * base), base);
  }
  return makeFraction(parsed, 1);
}

// Mengubah pecahan menjadi teks pecahan "a/b" atau bilangan bulat.
function formatFraction(f) {
  if (f.den === 1) {
    return String(f.num);
  }
  return f.num + '/' + f.den;
}

// Mengubah pecahan menjadi teks desimal dengan koma.
function formatDecimal(f) {
  let dec = Math.round((f.num / f.den) * 10000) / 10000;
  return String(dec).replace('.', ',');
}

// Menampilkan nilai sesuai pilihan format (pecahan atau desimal).
function showNumber(f, mode) {
  if (mode === 'decimal') {
    return formatDecimal(f);
  }
  return formatFraction(f);
}

function zeroMatrix(rows, cols) {
  let mat = [];
  for (let i = 0; i < rows; i++) {
    let line = [];
    for (let j = 0; j < cols; j++) {
      line.push(makeFraction(0));
    }
    mat.push(line);
  }
  return mat;
}

function copyMatrix(src) {
  let out = [];
  for (let i = 0; i < src.length; i++) {
    let line = [];
    for (let j = 0; j < src[i].length; j++) {
      line.push(makeFraction(src[i][j].num, src[i][j].den));
    }
    out.push(line);
  }
  return out;
}

function makeIdentity(order) {
  let id = zeroMatrix(order, order);
  for (let i = 0; i < order; i++) {
    id[i][i] = makeFraction(1);
  }
  return id;
}

function joinRight(left, right) {
  let joined = [];
  for (let i = 0; i < left.length; i++) {
    let line = left[i].slice();
    if (Array.isArray(right[i])) {
      for (let j = 0; j < right[i].length; j++) {
        line.push(right[i][j]);
      }
    } else {
      line.push(right[i]);
    }
    joined.push(line);
  }
  return joined;
}

// Mencari indeks baris pertama yang tidak nol di kolom col mulai dari fromRow.
function locatePivot(mat, col, fromRow) {
  for (let i = fromRow; i < mat.length; i++) {
    if (!isZeroFrac(mat[i][col])) {
      return i;
    }
  }
  return -1;
}

// OBE 1: menukar baris r1 dan r2.
function exchangeRows(mat, r1, r2) {
  let tmp = mat[r1];
  mat[r1] = mat[r2];
  mat[r2] = tmp;
}

// OBE 2: mengalikan seluruh elemen baris rowIdx dengan faktor k.
function scaleRow(mat, rowIdx, factor) {
  for (let j = 0; j < mat[rowIdx].length; j++) {
    mat[rowIdx][j] = mulFrac(mat[rowIdx][j], factor);
  }
}

// OBE 3: menambahkan kelipatan baris srcRow ke baris destRow.
function combineRows(mat, destRow, srcRow, factor) {
  for (let j = 0; j < mat[destRow].length; j++) {
    let delta = mulFrac(factor, mat[srcRow][j]);
    mat[destRow][j] = addFrac(mat[destRow][j], delta);
  }
}

function recordStep(history, text, mat, activeRow, activeCol) {
  history.push({
    label: text,
    matrix: copyMatrix(mat),
    row: activeRow,
    col: activeCol
  });
}

// Membentuk notasi koefisien baris seperti -3B1, (1/2)B2, atau B1.
function rowTermLabel(factor, rowIdx) {
  let rowName = 'B' + (rowIdx + 1);
  let sign = factor.num < 0 ? '-' : '';
  let absNum = Math.abs(factor.num);

  if (absNum === factor.den) {
    return sign + rowName;
  }
  if (factor.den === 1) {
    return sign + absNum + rowName;
  }
  return sign + '(' + absNum + '/' + factor.den + ')' + rowName;
}
