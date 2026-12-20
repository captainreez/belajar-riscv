/**
 * Mensimulasikan prediktor cabang 1-bit dan 2-bit saturating counter pada pola T/N.
 * @param {string} pattern - String berisi 'T' (Taken) dan 'N' (Not taken).
 * @returns {{
 *   pattern: string,
 *   oneBit: { predictions: string, statesAfter: string[], mispredicts: number },
 *   twoBit: { predictions: string, statesAfter: number[], mispredicts: number }
 * }} Hasil simulasi kedua prediktor.
 */
export function simulatePredictors(pattern) {
  let s1 = 'N';
  let p1 = '';
  const states1 = [];
  let miss1 = 0;

  let s2 = 0; // 0=SNT, 1=WNT, 2=WT, 3=ST
  let p2 = '';
  const states2 = [];
  let miss2 = 0;

  for (const ch of pattern) {
    const actual = ch === 'T' ? 'T' : 'N';

    p1 += s1;
    if (s1 !== actual) miss1 += 1;
    s1 = actual;
    states1.push(s1);

    const pred2 = s2 >= 2 ? 'T' : 'N';
    p2 += pred2;
    if (pred2 !== actual) miss2 += 1;
    s2 = actual === 'T' ? Math.min(3, s2 + 1) : Math.max(0, s2 - 1);
    states2.push(s2);
  }

  return {
    pattern,
    oneBit: { predictions: p1, statesAfter: states1, mispredicts: miss1 },
    twoBit: { predictions: p2, statesAfter: states2, mispredicts: miss2 },
  };
}
