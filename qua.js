/* Hộp quà 3D dùng chung cho cả hai trang.
   taoHopQua(S, mau) trả về hai lớp ảnh: thân hộp (body) và nắp kèm nơ (lid).
   Mỗi ảnh rộng 1.5S, cao 1.75S; đáy hộp nằm ở y = 1.65S, tâm ngang ở x = 0.75S. */
function taoHopQua(S, mau){
  const q = Math.min(window.devicePixelRatio || 1, 2);
  const make = () => { const c = document.createElement('canvas'); c.width = Math.ceil(S*1.5*q); c.height = Math.ceil(S*1.75*q); const g = c.getContext('2d'); g.scale(q*S, q*S); g.lineJoin = 'round'; return [c, g]; };
  const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16); return 'rgb(' + [16, 8, 0].map(b => { const v = n>>b & 255; return Math.round(k < 0 ? v*(1+k) : v+(255-v)*k); }).join(',') + ')'; };
  const poly = (g, pts, fill) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = fill; g.fill(); };
  const grad = (g, x0, y0, x1, y1, stops) => { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => l.addColorStop(i/(stops.length-1), c)); return l; };
  const satin = (g, x0, x1, c) => grad(g, x0, 0, x1, 0, [tint(c,-.35), tint(c,.05), tint(c,.6), tint(c,0), tint(c,-.3)]);

  const x = .1, y = 1.65, w = 1, h = .76, dx = .28, dy = -.17, top = y - h;
  const rw = .17, rx = x + (w - rw)/2;                       // dải ruy băng mặt trước
  const sa = .38, sb = .62;                                  // dải ruy băng mặt bên

  /* --- thân hộp --- */
  const [body, g] = make();
  const halo = g.createRadialGradient(x+.66, y-.04, 0, x+.66, y-.04, .8);
  halo.addColorStop(0, 'rgba(2,8,30,.5)'); halo.addColorStop(1, 'rgba(2,8,30,0)');
  g.save(); g.translate(x+.66, y-.04); g.scale(1, .13); g.translate(-x-.66, -y+.04); g.fillStyle = halo; g.fillRect(-.2, y-1, 1.9, 2); g.restore();

  // lòng hộp (chỉ thấy khi mở nắp)
  poly(g, [[x,top],[x+dx,top+dy],[x+w+dx,top+dy],[x+w,top]], grad(g, 0, top+dy, 0, top, ['#3a1020', '#ffd66b']));

  const front = [[x,top],[x+w,top],[x+w,y],[x,y]], side = [[x+w,top],[x+w+dx,top+dy],[x+w+dx,y+dy],[x+w,y]];
  poly(g, front, grad(g, x, top, x+w, y, [tint(mau.box,.22), mau.box, tint(mau.box,-.22)]));
  poly(g, side, grad(g, x+w, 0, x+w+dx, 0, [tint(mau.box,-.3), tint(mau.box,-.52)]));
  // hoa văn giấy gói
  g.save(); g.beginPath(); g.rect(x, top, w, h); g.clip();
  g.fillStyle = 'rgba(255,255,255,.2)';
  for(let j = 0; j < 8; j++) for(let i = 0; i < 9; i++){ g.beginPath(); g.arc(x + i*.14 + (j%2)*.07, top + .06 + j*.11, .018, 0, 7); g.fill(); }
  g.fillStyle = grad(g, 0, top, 0, top+.2, ['rgba(0,0,0,.4)', 'rgba(0,0,0,0)']); g.fillRect(x, top, w, .2);
  g.restore();
  // ruy băng
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(rx+rw, top, .025, h);
  g.fillStyle = satin(g, rx, rx+rw, mau.ribbon); g.fillRect(rx, top, rw, h);
  poly(g, [[x+w+dx*sa,top+dy*sa],[x+w+dx*sb,top+dy*sb],[x+w+dx*sb,y+dy*sb],[x+w+dx*sa,y+dy*sa]], tint(mau.ribbon,-.35));
  // viền sáng cạnh
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .012;
  g.beginPath(); g.moveTo(x+w, top); g.lineTo(x+w, y); g.stroke();

  /* --- nắp --- */
  const [lid, l] = make();
  const o = .055, lx = x - o, lw = w + o*2, lh = .2, lb = top + .1, lt = lb - lh;
  poly(l, [[lx,lt],[lx+lw,lt],[lx+lw,lb],[lx,lb]], grad(l, 0, lt, 0, lb, [tint(mau.box,.28), tint(mau.box,-.08)]));
  poly(l, [[lx+lw,lt],[lx+lw+dx,lt+dy],[lx+lw+dx,lb+dy],[lx+lw,lb]], tint(mau.box,-.4));
  poly(l, [[lx,lt],[lx+dx,lt+dy],[lx+lw+dx,lt+dy],[lx+lw,lt]], grad(l, lx, lt+dy, lx+lw, lt, [tint(mau.box,.45), tint(mau.box,.12)]));
  // ruy băng trên nắp
  l.fillStyle = satin(l, rx, rx+rw, mau.ribbon); l.fillRect(rx, lt, rw, lh);
  poly(l, [[rx,lt],[rx+dx,lt+dy],[rx+dx+rw,lt+dy],[rx+rw,lt]], tint(mau.ribbon,.25));
  poly(l, [[lx+dx*sa,lt+dy*sa],[lx+dx*sb,lt+dy*sb],[lx+lw+dx*sb,lt+dy*sb],[lx+lw+dx*sa,lt+dy*sa]], tint(mau.ribbon,.12));
  poly(l, [[lx+lw+dx*sa,lt+dy*sa],[lx+lw+dx*sb,lt+dy*sb],[lx+lw+dx*sb,lb+dy*sb],[lx+lw+dx*sa,lb+dy*sa]], tint(mau.ribbon,-.3));

  // nơ: hai đuôi, hai vòng phồng, nút thắt
  const cx = x + w/2 + dx/2, cy = lt + dy/2;
  for(const d of [-1, 1]){
    l.beginPath(); l.moveTo(cx, cy);
    l.bezierCurveTo(cx+d*.14, cy-.02, cx+d*.22, cy+.06, cx+d*.36, cy+.1);
    l.lineTo(cx+d*.29, cy+.12); l.lineTo(cx+d*.3, cy+.18);
    l.bezierCurveTo(cx+d*.18, cy+.11, cx+d*.1, cy+.08, cx, cy+.03);
    l.fillStyle = tint(mau.ribbon,-.15); l.fill();

    l.beginPath(); l.moveTo(cx, cy);
    l.bezierCurveTo(cx+d*.1, cy-.36, cx+d*.46, cy-.34, cx+d*.4, cy-.12);
    l.bezierCurveTo(cx+d*.36, cy+.03, cx+d*.14, cy+.03, cx, cy);
    l.fillStyle = grad(l, cx, cy-.28, cx+d*.3, cy, [tint(mau.ribbon,.55), mau.ribbon, tint(mau.ribbon,-.3)]); l.fill();
    l.beginPath(); l.moveTo(cx+d*.05, cy-.04);                // lỗ vòng nơ
    l.bezierCurveTo(cx+d*.13, cy-.21, cx+d*.31, cy-.21, cx+d*.29, cy-.11);
    l.bezierCurveTo(cx+d*.25, cy-.05, cx+d*.13, cy-.04, cx+d*.05, cy-.04);
    l.fillStyle = tint(mau.ribbon,-.45); l.fill();
  }
  l.beginPath(); l.ellipse(cx, cy-.015, .075, .062, 0, 0, 7);
  l.fillStyle = grad(l, cx, cy-.08, cx, cy+.05, [tint(mau.ribbon,.5), tint(mau.ribbon,-.2)]); l.fill();

  return { body, lid };
}
