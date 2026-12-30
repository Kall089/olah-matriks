// Menghitung determinan matriks persegi dengan reduksi ke segitiga atas.
function computeDeterminant(inputMat) {
  let n = inputMat.length;
  if (n !== inputMat[0].length) {
    throw new Error('Determinan hanya berlaku untuk matriks persegi.');
  }

  let mat = copyMatrix(inputMat);
  let history = [];
  let signFlip = 1;

  for (let col = 0; col < n; col++) {
    let found = locatePivot(mat, col, col);
    if (found === -1) {
      let msg = 'Kolom ' + (col + 1) + ' tidak memiliki pivot, sehingga matriks singular dan det(A) = 0.';
      return { value: makeFraction(0), history: history, note: msg };
    }

    // Pertukaran dua baris mengubah tanda determinan.
    if (found !== col) {
      exchangeRows(mat, col, found);
      signFlip = -signFlip;
      let swapText = 'B' + (col + 1) + ' ↔ B' + (found + 1) + ' (tanda determinan berubah)';
      recordStep(history, swapText, mat, col, col);
    }

    // Eliminasi semua elemen di bawah diagonal utama.
    for (let row = col + 1; row < n; row++) {
      if (isZeroFrac(mat[row][col])) {
        continue;
      }
      let factor = negFrac(divFrac(mat[row][col], mat[col][col]));
      combineRows(mat, row, col, factor);
      let elimText = rowTermLabel(factor, col) + ' + B' + (row + 1);
      recordStep(history, elimText, mat, row, col);
    }
  }

  // Kalikan tanda akhir dengan seluruh elemen diagonal utama.
  let total = makeFraction(signFlip);
  let parts = [];
  for (let i = 0; i < n; i++) {
    total = mulFrac(total, mat[i][i]);
    parts.push('(' + formatFraction(mat[i][i]) + ')');
  }

  let note = 'det(A) = (' + signFlip + ') × ' + parts.join(' × ') + ' (tanda tukar baris × hasil kali diagonal).';
  return { value: total, history: history, note: note };
}
