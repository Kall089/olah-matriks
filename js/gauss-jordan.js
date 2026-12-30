// Eliminasi Gauss-Jordan untuk mereduksi matriks ke bentuk MEBT.
function reduceToRref(inputMat, maxCol = inputMat[0].length) {
  let mat = copyMatrix(inputMat);
  let history = [];
  let pivotCols = [];
  let pivotRow = 0;

  for (let col = 0; col < maxCol && pivotRow < mat.length; col++) {
    let found = locatePivot(mat, col, pivotRow);
    if (found === -1) {
      continue;
    }

    // Tukar baris bila elemen pivot belum berada di posisi baris aktif.
    if (found !== pivotRow) {
      exchangeRows(mat, pivotRow, found);
      let swapText = 'B' + (pivotRow + 1) + ' ↔ B' + (found + 1);
      recordStep(history, swapText, mat, pivotRow, col);
    }

    // Skalakan baris pivot supaya nilai utamanya menjadi 1.
    if (!isOneFrac(mat[pivotRow][col])) {
      let invPivot = divFrac(makeFraction(1), mat[pivotRow][col]);
      scaleRow(mat, pivotRow, invPivot);
      recordStep(history, rowTermLabel(invPivot, pivotRow), mat, pivotRow, col);
    }

    // Nolkan seluruh entri lain pada kolom pivot (atas dan bawah).
    for (let row = 0; row < mat.length; row++) {
      if (row === pivotRow || isZeroFrac(mat[row][col])) {
        continue;
      }
      let factor = negFrac(mat[row][col]);
      combineRows(mat, row, pivotRow, factor);
      let elimText = rowTermLabel(factor, pivotRow) + ' + B' + (row + 1);
      recordStep(history, elimText, mat, row, col);
    }

    pivotCols.push(col);
    pivotRow++;
  }

  return { matrix: mat, history: history, pivotCols: pivotCols };
}
