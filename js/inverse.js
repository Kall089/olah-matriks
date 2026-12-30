// Mencari invers matriks persegi dengan mereduksi [A | I].
function calculateInverse(A) {
  let n = A.length;

  if (n !== A[0].length) {
    throw new Error('Invers hanya untuk matriks persegi.');
  }

  let augmented = augmentMatrix(A, identityMatrix(n));
  let hasil = calculateMEBT(augmented, n);
  let rank = hasil.pivots.length;

  // Pivot kurang dari n berarti matriks singular.
  if (rank < n) {
    return { inverse: null, augmented: augmented, steps: hasil.steps, rank: rank };
  }

  // Ambil bagian kanan sebagai invers.
  let inv = createMatrix(n, n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      inv[i][j] = hasil.matrix[i][n + j];
    }
  }

  // Verifikasi A x invers harus menghasilkan matriks identitas.
  let check = multiplyMatrices(A, inv);

  return { inverse: inv, augmented: augmented, steps: hasil.steps, rank: rank, check: check };
}
