// Run with macOS jsc from the project folder:
//   /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/pivot.js
// The rules for pivots, from the author. A pivot keeps the side plane rules that fit it (the
// README's "Side plane rules" numbers are given) plus its own. The README's "Pivot rules"
// lists the same rules in words. A pivot must pass all of them before it is shown to the author.
var SIDE_FUNCS_ONLY = 1;
load('tests/side.js');

var SHARED = ['mirror', 'arms', 'top', 'cross', 'body', 'balls', 'reach', 'high', 'ceiling'];
var OWN = [
  ['quadrant', 'Each front throw is made in its own quarter in front of the body: FL left of the middle, FR right of it, at least 15 cm in front (where it is caught does not matter)'],
  ['clock',    'Seen by the juggler, FL throws go clockwise (over towards his right) and FR throws anticlockwise (over towards his left), each at least 12 cm across'],
  ['frontplane', 'All the front throws fly in one plane in front: every front throw and catch within 4 cm of the same depth']
];
// (rule 11, both halves mirrored, applies only where the second half's letters are the first's with left and right swapped)
// Where each throw goes, per pivot (B = back group, F = front single; L/R = the body's left or right)
var PLACES = {
  'Pivot 3:1:1:3:1:1': ['BL', 'BL', 'BL', 'FL', 'FR', 'BR', 'BR', 'BR', 'FR', 'FL']
};
function mirroredLetters(m) {
  var N = m.period, h = N / 2, sw = { L: 'R', R: 'L', U: 'U', l: 'r', r: 'l', u: 'u' };
  if (N % 2) return false;
  for (var j = 0; j < h; j++) { var a = m.parsed.tokens[j].text, b = m.parsed.tokens[j + h].text; if (a.split('').map(function (c) { return sw[c] || c; }).join('') !== b) return false; }
  return true;
}

function checkPivot(pt) {
  var src = pt.src, m = PH.build(src), places = PLACES[pt.name], fails = [], zs = [];
  var shared = mirroredLetters(m) ? SHARED : SHARED.filter(function (k) { return k !== 'mirror'; });
  checkSide(src, -1).forEach(function (f) { if (shared.indexOf(f[0]) >= 0) fails.push(f); });
  if (!places) { fails.push(['quadrant', 'no places written for this pivot in tests/pivot.js']); return fails; }
  for (var j = 0; j < m.period; j++) {
    var g = places[j];
    if (g.charAt(0) !== 'F') continue;
    var kc = j + m.digit(j) - 2, A = m.at(j).hands[j % 2], B = m.at(m.catchTime(kc)).hands[kc % 2], s = g.charAt(1) === 'L' ? 1 : -1;
    if (s * A[0] < 0 || A[2] < 15) fails.push(['quadrant', 'throw ' + j + ' (' + g + ') is made at ' + Math.round(A[0]) + ' across, ' + Math.round(A[2]) + ' cm in front']);
    if (-s * (B[0] - A[0]) < 12) fails.push(['clock', 'throw ' + j + ' (' + g + ') goes ' + Math.round(B[0] - A[0]) + ' cm across, the wrong way or too little']);
    zs.push([j, 'throw', A[2]], [j, 'catch', B[2]]);
  }
  var mz = 0; zs.forEach(function (z) { mz += z[2] / zs.length; });
  zs.forEach(function (z) { if (Math.abs(z[2] - mz) > 4) fails.push(['frontplane', 'the ' + z[1] + ' of front throw ' + z[0] + ' is ' + Math.round(z[2]) + ' cm in front, the front plane is at ' + Math.round(mz)]); });
  return fails;
}

print('Pivot rules (side plane rules kept: ' + SHARED.map(function (k) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0] === k) return i + 1; }).join(', ') + '):');
OWN.forEach(function (x, i) { print('  P' + (i + 1) + '. ' + x[1]); });
print('');
var bad = 0, done = 0;
PH.PATTERNS.forEach(function (pt) {
  if (pt.group !== 'Turns and pivots' || !PLACES[pt.name] && !/^Pivot/.test(pt.name)) return;
  var fails = checkPivot(pt); done++;
  if (!fails.length) { print('ok   ' + pt.name); return; }
  bad++; print('FAIL ' + pt.name);
  fails.forEach(function (f) { print('       ' + f[0] + ': ' + f[1]); });
});
print(bad ? bad + ' of ' + done + ' break a rule' : 'all ' + done + ' keep every rule');
