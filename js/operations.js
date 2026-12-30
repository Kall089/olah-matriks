// Penjumlahan dua matriks berukuran sama (A + B).
function addMatrices(A, B) {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Ukuran matriks A dan B harus sama untuk penjumlahan.');
  }
  let C = createMatrix(A.length, A[0].length);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      C[i][j] = add(A[i][j], B[i][j]);
    }
  }
  return C;
}

// Pengurangan dua matriks berukuran sama (A - B).
function subtractMatrices(A, B) {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Ukuran matriks A dan B harus sama untuk pengurangan.');
  }
  let C = createMatrix(A.length, A[0].length);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      C[i][j] = sub(A[i][j], B[i][j]);
    }
  }
  return C;
}

// Transpos matriks A (baris menjadi kolom).
function transposeMatrix(A) {
  let rows = A.length;
  let cols = A[0].length;
  let T = createMatrix(cols, rows);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      T[j][i] = frac(A[i][j].n, A[i][j].d);
    }
  }
  return T;
}
