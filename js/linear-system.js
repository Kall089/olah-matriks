const PARAMETER = ['r', 's', 't', 'u', 'v'];

// Mencari baris kontradiksi (0 ... 0 | c) dengan c tidak nol.
function findContradiction(M, n) {
  for (let i = 0; i < M.length; i++) {
    let semuaNol = true;

    for (let j = 0; j < n; j++) {
      if (!isZero(M[i][j])) {
        semuaNol = false;
      }
    }

    if (semuaNol && !isZero(M[i][n])) {
      return i;
    }
  }

  return -1;
}

// Menyelesaikan SPL Ax = b menggunakan reduksi MEBT pada [A | b].
function solveLinearSystem(A, b) {
  let n = A[0].length;
  let kolomB = [];

  for (let i = 0; i < b.length; i++) {
    kolomB[i] = b[i];
  }

  let augmented = augmentMatrix(A, kolomB);
  let rref = calculateMEBT(augmented, n);
  let hasil = { augmented: augmented, steps: rref.steps, matrix: rref.matrix };

  // Kemungkinan 1: tidak ada solusi.
  let barisSalah = findContradiction(rref.matrix, n);
  if (barisSalah !== -1) {
    hasil.type = 'none';
    hasil.row = barisSalah + 1;
    hasil.constant = rref.matrix[barisSalah][n];
    return hasil;
  }

  // Kolom tanpa pivot adalah variabel bebas.
  let free = [];
  for (let j = 0; j < n; j++) {
    if (!rref.pivots.includes(j)) {
      free.push(j);
    }
  }

  // Setiap variabel = konstanta + (koefisien x parameter).
  let solution = [];
  for (let j = 0; j < n; j++) {
    let baris = rref.pivots.indexOf(j);
    let constant = frac(0);
    let terms = [];

    if (baris === -1) {
      // Variabel bebas: nilainya adalah parameter itu sendiri.
      terms.push({ coef: frac(1), param: PARAMETER[free.indexOf(j)] });
    } else {
      constant = rref.matrix[baris][n];

      for (let k = 0; k < free.length; k++) {
        // Pindah ruas sehingga tandanya berubah.
        let coef = neg(rref.matrix[baris][free[k]]);
        if (!isZero(coef)) {
          terms.push({ coef: coef, param: PARAMETER[k] });
        }
      }
    }

    solution[j] = { constant: constant, terms: terms };
  }

  // Kemungkinan 2 dan 3: tak hingga atau tunggal.
  if (free.length > 0) {
    hasil.type = 'infinite';
  } else {
    hasil.type = 'unique';
  }

  hasil.free = free;
  hasil.names = PARAMETER;
  hasil.solution = solution;
  return hasil;
}
