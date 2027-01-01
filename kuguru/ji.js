/* 「れんと」— 自分で描いた字。1字を 100×100 の方眼に、太さ17の線1本で。端はまっすぐ切る（布の端と同じ） */
window.Rento = (() => {
  const J = [['M25 3V97', 'M3 29H35.5L7 71.8', 'M19 56L36 38Q61 12 66 37V74Q67 89 80 87Q91 85 97 70'], ['M57 3L10 97', 'M23 72L30 58Q39 42 50 48Q58 53 58 68V74Q58 90 72 89Q88 87 95 58'], ['M30 3Q31 24 43 42', 'M93 25Q46 38 25 57Q3 80 23 87Q32 90 50 90H95']];
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const ji = (x, i, sx, sy, dx, dy) => { x.setTransform(sx, 0, 0, sy, dx, dy); x.strokeStyle = '#fff'; x.lineWidth = 17; x.miterLimit = 3; J[i].forEach(d => x.stroke(new Path2D(d))) };
  const haba = [[-.1, 105], [2.4, 103.4], [3.9, 95.6]], taka = [[3, 97], [0, 100.8], [2.8, 98.5]]; // それぞれの字の、色のある範囲
  return tate => { // 布の型紙（白＝字、黒＝地）
    const W = tate ? 1024 : 2048, H = 1024, c = cvs(W, H), x = c.getContext('2d'); x.fillRect(0, 0, W, H);
    if (tate) { const u = 228; J.forEach((_, i) => { const sx = u * 1.25 / 100, sy = u / 100, [a, b] = haba[i], [e, f] = taka[i]; ji(x, i, sx, sy, W / 2 - (a + b) / 2 * sx, H / 2 + (i - 1) * u * 1.13 - (e + f) / 2 * sy) }) }
    else { const s = 4.3; J.forEach((_, i) => ji(x, i, s, s, W / 2 - 163 * s + 113 * s * i, H / 2 - 50 * s)) }
    return c;
  };
})();
