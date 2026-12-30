// Mencari invers matriks persegi lewat reduksi Gauss-Jordan pada [A | I].
function computeInverse(inputMat) {
  let n = inputMat.length;
  if (n !== inputMat[0].length) {
    throw new Error('Invers hanya berlaku untuk matriks persegi.');
  }

  let joined = joinRight(inputMat, makeIdentity(n));
  let reduced = reduceToRref(joined, n);
  let rank = reduced.pivotCols.length;

  // Matriks singular jika rank lebih kecil dari ordo.
  if (rank < n) {
    return { inv: null, joined: joined, history: reduced.history, rank: rank };
  }

  // Ambil blok kanan hasil reduksi sebagai matriks invers.
  let invMat = zeroMatrix(n, n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      invMat[i][j] = reduced.matrix[i][n + j];
    }
  }

  // Verifikasi perkalian A x A^-1 menghasilkan matriks identitas.
  let verify = productMatrices(inputMat, invMat);
  return { inv: invMat, joined: joined, history: reduced.history, rank: rank, verify: verify };
}
