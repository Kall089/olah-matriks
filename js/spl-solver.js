const PARAM_SYMBOLS = ['r', 's', 't', 'u', 'v', 'w'];

// Memeriksa apakah ada baris kontradiksi (0 ... 0 | c) dengan c != 0.
function hasInconsistentRow(mat, varCount) {
  for (let i = 0; i < mat.length; i++) {
    let leftZero = true;
    for (let j = 0; j < varCount; j++) {
      if (!isZeroFrac(mat[i][j])) {
        leftZero = false;
        break;
      }
    }
    if (leftZero && !isZeroFrac(mat[i][varCount])) {
      return i;
    }
  }
  return -1;
}

// Menyelesaikan SPL Ax = b memakai reduksi MEBT pada matriks [A | b].
function solveSystem(coefMat, rhsVec) {
  let varCount = coefMat[0].length;
  let aug = joinRight(coefMat, rhsVec);
  let reduced = reduceToRref(aug, varCount);

  let badRow = hasInconsistentRow(reduced.matrix, varCount);
  if (badRow !== -1) {
    return {
      status: 'none',
      aug: aug,
      history: reduced.history,
      matrix: reduced.matrix,
      row: badRow + 1,
      constant: reduced.matrix[badRow][varCount]
    };
  }

  // Kumpulkan indeks variabel yang tidak memiliki pivot sebagai variabel bebas.
  let freeCols = [];
  for (let col = 0; col < varCount; col++) {
    if (!reduced.pivotCols.includes(col)) {
      freeCols.push(col);
    }
  }

  // Susun rumus setiap variabel: konstanta + jumlah (koefisien * parameter).
  let exprList = [];
  for (let col = 0; col < varCount; col++) {
    let rowIdx = reduced.pivotCols.indexOf(col);
    let constant = makeFraction(0);
    let terms = [];

    if (rowIdx === -1) {
      let pIdx = freeCols.indexOf(col);
      terms.push({ coef: makeFraction(1), param: PARAM_SYMBOLS[pIdx] });
    } else {
      constant = reduced.matrix[rowIdx][varCount];
      for (let k = 0; k < freeCols.length; k++) {
        let moved = negFrac(reduced.matrix[rowIdx][freeCols[k]]);
        if (!isZeroFrac(moved)) {
          terms.push({ coef: moved, param: PARAM_SYMBOLS[k] });
        }
      }
    }

    exprList[col] = { constant: constant, terms: terms };
  }

  return {
    status: freeCols.length > 0 ? 'infinite' : 'unique',
    aug: aug,
    history: reduced.history,
    matrix: reduced.matrix,
    freeCols: freeCols,
    symbols: PARAM_SYMBOLS,
    expressions: exprList
  };
}
