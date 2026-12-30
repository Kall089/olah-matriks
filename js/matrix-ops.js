// Penjumlahan dua matriks berukuran sama (A + B).
function sumMatrices(A, B) {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Ukuran matriks A dan B harus sama untuk penjumlahan.');
  }
  let res = zeroMatrix(A.length, A[0].length);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      res[i][j] = addFrac(A[i][j], B[i][j]);
    }
  }
  return res;
}

// Pengurangan dua matriks berukuran sama (A - B).
function diffMatrices(A, B) {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Ukuran matriks A dan B harus sama untuk pengurangan.');
  }
  let res = zeroMatrix(A.length, A[0].length);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      res[i][j] = subFrac(A[i][j], B[i][j]);
    }
  }
  return res;
}

// Perkalian matriks A x B (kolom A harus sama dengan baris B).
function productMatrices(A, B) {
  if (A[0].length !== B.length) {
    throw new Error('Jumlah kolom matriks A harus sama dengan jumlah baris matriks B.');
  }
  let res = zeroMatrix(A.length, B[0].length);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B[0].length; j++) {
      let acc = makeFraction(0);
      for (let k = 0; k < B.length; k++) {
        acc = addFrac(acc, mulFrac(A[i][k], B[k][j]));
      }
      res[i][j] = acc;
    }
  }
  return res;
}

// Transpos matriks A dengan menukar baris menjadi kolom.
function flipTranspose(A) {
  let r = A.length;
  let c = A[0].length;
  let out = zeroMatrix(c, r);
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      out[j][i] = makeFraction(A[i][j].num, A[i][j].den);
    }
  }
  return out;
}
