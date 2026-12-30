// Algoritma Euclid untuk mencari FPB dua bilangan bulat.
function gcd(a, b) {
  while (b !== 0) {
    let sisa = a % b;
    a = b;
    b = sisa;
  }
  if (a < 0) {
    return -a;
  }
  return a;
}

// Membuat pecahan n/d yang sudah disederhanakan.
function frac(n, d = 1) {
  if (d === 0) {
    throw new Error('Pembagian dengan nol.');
  }
  if (d < 0) {
    n = -n;
    d = -d;
  }
  let fpb = gcd(n, d);
  let pembilang = n / fpb + 0;
  let penyebut = d / fpb;
  return { n: pembilang, d: penyebut };
}

function add(a, b) {
  return frac(a.n * b.d + b.n * a.d, a.d * b.d);
}

function sub(a, b) {
  return frac(a.n * b.d - b.n * a.d, a.d * b.d);
}

function mul(a, b) {
  return frac(a.n * b.n, a.d * b.d);
}

function div(a, b) {
  return frac(a.n * b.d, a.d * b.n);
}

function neg(a) {
  return frac(-a.n, a.d);
}

function isZero(a) {
  return a.n === 0;
}

function isOne(a) {
  return a.n === 1 && a.d === 1;
}

// Mengubah teks input (bulat, desimal, atau pecahan) menjadi objek pecahan.
function parseFraction(teks) {
  let s = String(teks).trim().replace(',', '.');
  if (s === '') {
    return frac(0);
  }
  if (s.includes('/')) {
    let bagian = s.split('/');
    if (bagian.length !== 2 || bagian[0] === '' || bagian[1] === '') {
      return null;
    }
    let atas = parseFraction(bagian[0]);
    let bawah = parseFraction(bagian[1]);
    if (!atas || !bawah || isZero(bawah)) {
      return null;
    }
    return div(atas, bawah);
  }
  let angka = Number(s);
  if (Number.isNaN(angka) || !Number.isFinite(angka)) {
    return null;
  }
  if (s.includes('.')) {
    let digit = s.split('.')[1].length;
    let skala = Math.pow(10, digit);
    return frac(Math.round(angka * skala), skala);
  }
  return frac(angka, 1);
}

// Menampilkan pecahan dalam bentuk "a/b" atau bilangan bulat.
function toFraction(f) {
  if (f.d === 1) {
    return String(f.n);
  }
  return f.n + '/' + f.d;
}

// Menampilkan pecahan dalam bentuk desimal.
function toDecimal(f) {
  let nilai = Math.round((f.n / f.d) * 10000) / 10000;
  return String(nilai).replace('.', ',');
}

// Menampilkan angka sesuai format yang dipilih pengguna.
function formatValue(f, format) {
  if (format === 'decimal') {
    return toDecimal(f);
  }
  return toFraction(f);
}

function createMatrix(baris, kolom) {
  let M = [];
  for (let i = 0; i < baris; i++) {
    let row = [];
    for (let j = 0; j < kolom; j++) {
      row.push(frac(0));
    }
    M.push(row);
  }
  return M;
}

function cloneMatrix(A) {
  let salinan = [];
  for (let i = 0; i < A.length; i++) {
    let row = [];
    for (let j = 0; j < A[i].length; j++) {
      row.push(frac(A[i][j].n, A[i][j].d));
    }
    salinan.push(row);
  }
  return salinan;
}

function identityMatrix(n) {
  let I = createMatrix(n, n);
  for (let i = 0; i < n; i++) {
    I[i][i] = frac(1);
  }
  return I;
}

function augmentMatrix(kiri, kanan) {
  let M = [];
  for (let i = 0; i < kiri.length; i++) {
    let row = kiri[i].slice();
    if (Array.isArray(kanan[i])) {
      for (let j = 0; j < kanan[i].length; j++) {
        row.push(kanan[i][j]);
      }
    } else {
      row.push(kanan[i]);
    }
    M.push(row);
  }
  return M;
}

// Mencari baris pertama yang tidak nol pada kolom c mulai baris start.
function findPivotRow(M, c, start) {
  for (let i = start; i < M.length; i++) {
    if (!isZero(M[i][c])) {
      return i;
    }
  }
  return -1;
}

// OBE 1: tukar baris a dan b.
function swapRows(M, a, b) {
  let sementara = M[a];
  M[a] = M[b];
  M[b] = sementara;
}

// OBE 2: kalikan baris r dengan k.
function multiplyRow(M, r, k) {
  for (let j = 0; j < M[r].length; j++) {
    M[r][j] = mul(M[r][j], k);
  }
}

// OBE 3: baris target = baris target + k x baris sumber.
function addMultipleRow(M, target, sumber, k) {
  for (let j = 0; j < M[target].length; j++) {
    let tambahan = mul(k, M[sumber][j]);
    M[target][j] = add(M[target][j], tambahan);
  }
}

function saveStep(steps, label, M, row, col) {
  steps.push({
    label: label,
    matrix: cloneMatrix(M),
    row: row,
    col: col
  });
}

// Perkalian matriks A x B, dipakai untuk verifikasi invers.
function multiplyMatrices(A, B) {
  if (A[0].length !== B.length) {
    throw new Error('Ukuran matriks tidak cocok.');
  }
  let C = createMatrix(A.length, B[0].length);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B[0].length; j++) {
      for (let k = 0; k < B.length; k++) {
        C[i][j] = add(C[i][j], mul(A[i][k], B[k][j]));
      }
    }
  }
  return C;
}

// Format notasi OBE seperti -3B1, (1/2)B2, atau B1.
function formatCoefRow(k, rowIndex) {
  let nama = 'B' + (rowIndex + 1);
  let negatif = k.n < 0;
  let absN = Math.abs(k.n);

  if (absN === k.d) {
    return (negatif ? '-' : '') + nama;
  }

  let tanda = negatif ? '-' : '';
  if (k.d === 1) {
    return tanda + absN + nama;
  }

  return tanda + '(' + absN + '/' + k.d + ')' + nama;
}
