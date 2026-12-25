/* Các tùy chọn cho người nhận. Chạy sau mã chính của cay.html nên dùng chung các biến của trang. */
(() => {
const css = document.createElement('style');
css.textContent = `
  #menu{margin:auto auto 0;width:min(100vw,520px);max-width:100vw;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))}
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:10px}
  .grid button{min-height:52px;text-align:left;font-size:17px}
  #menu p{font-size:12px;color:#cfe3d4;text-align:center;margin:6px 0 10px}
  #hud{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:none;white-space:nowrap;padding:8px 18px;border-radius:99px;background:rgba(8,26,18,.92);border:1px solid #ffd98a;font-size:15px}
  #toast{position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom));transform:translate(-50%,12px);width:max-content;max-width:88vw;padding:10px 18px;border-radius:22px;
         background:rgba(10,34,24,.94);border:1px solid rgba(255,217,138,.55);font-size:14px;text-align:center;opacity:0;transition:.4s;pointer-events:none}
  #toast.show{opacity:1;transform:translate(-50%,0)}
  #giftBtn{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));display:none;border-color:#ffd98a;animation:nhay 1.6s ease-in-out infinite}
  @keyframes nhay{50%{translate:0 -5px}}
  @media (max-width:520px){#giftBtn{bottom:calc(62px + env(safe-area-inset-bottom))}}
  #card{text-align:center}
  #card .big{font-size:54px;line-height:1.3}
  #card .txt{font-size:16px;line-height:1.6;margin:8px 0}
  #msg,#msg.show{transition:opacity .8s}
  #msg.an{opacity:0}
  #top{touch-action:none;cursor:grab}
`;
document.head.appendChild(css);

document.body.insertAdjacentHTML('beforeend', `
  <div id="hud"></div>
  <div id="toast" role="status"></div>
  <button id="giftBtn">🎁 Quà của bạn</button>
  <dialog id="menu"><h2>Khám phá</h2><div class="grid">
    <button data-do="wish">🌠 Gửi điều ước</button>
    <button data-do="name">✨ Tên bạn bằng sao</button><button data-do="game">❄️ Bắt bông tuyết</button>
    <button data-do="save">📸 Lưu thiệp thành ảnh</button><button data-do="box">🎁 Mở quà lại từ đầu</button>
  </div><p>Mẹo: vuốt ngang trên màn hình để xoay cây 🌀</p><div class="row"><button data-do="close">Đóng</button></div></dialog>
  <dialog id="wishBox"><h2>Điều ước Giáng sinh</h2><label>Viết điều bạn mong<input id="wishIn" maxlength="40" placeholder="Ví dụ: Năm mới thật vui"></label>
    <p style="font-size:12px;color:#cfe3d4">Điều ước không được gửi đi đâu, chỉ bay lên trời thôi.</p>
    <div class="row"><button id="wishNo">Đóng</button><button id="wishGo" class="on">Gửi lên trời 🌠</button></div></dialog>
  <dialog id="card"><h2 id="cardTitle"></h2><div class="big" id="cardIcon"></div><div class="txt" id="cardText"></div>
    <div class="row" style="justify-content:center"><button id="cardNo">Đóng</button><button id="cardOk" class="on"></button></div></dialog>
`);

const nav = document.querySelector('nav');
const more = document.createElement('button'); more.textContent = '✨ Khám phá'; more.className = 'on';
nav.insertBefore(more, $('link'));
more.onclick = () => $('menu').showModal();

let tt;
function toast(text, ms=3200){ $('toast').textContent = text; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), ms); }

/* ---------- 9. Vuốt để xoay cây ---------- */
let spin = 0, vel = 0, drag = null, hinted = false;
const rot = () => T*.22 + spin;

/* ---------- 6 và 21. Chữ ghép bằng hạt sáng ---------- */
function textPoints(text, cx, cy, maxW, size, font){
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${size}px ${font}`;
  size = Math.min(size, size*maxW/g.measureText(text).width);
  const w = Math.ceil(g.measureText(text).width + size), hh = Math.ceil(size*1.8);
  c.width = w; c.height = hh;
  g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(text, w/2, hh/2);
  const data = g.getImageData(0,0,w,hh).data, pts = [], step = Math.max(2, Math.round(size/26));
  for(let y=0;y<hh;y+=step) for(let x=0;x<w;x+=step) if(data[(y*w+x)*4+3] > 130) pts.push([cx - w/2 + x, cy - hh/2 + y]);
  return pts;
}
let words = null, wishStars = [];
function showName(){
  const name = toName || 'Bạn';
  const pts = textPoints(name, W/2, H*(land?.3:.19), W*.86, Math.min(150, W*.2, H*.16), "'Pinyon Script', cursive");
  $('msg').classList.add('an');
  words = { kind:'name', t:0, list: pts.map(([x,y]) => ({ x, y, sx:rnd(W), sy:rnd(-H*.1, H*.6), d:rnd(.8) })) };
}
function sendWish(text){
  const pts = textPoints(text, W/2, H*.42, W*.88, Math.min(64, H*.08), "'Pinyon Script', cursive");
  const star = { x: rnd(W*.4, W*.06), y: rnd(H*.3, H*.08) };
  $('msg').classList.add('an');
  words = { kind:'wish', t:0, star, list: pts.map(([x,y]) => ({ x, y, d:rnd(1.1) })) };
}
function drawWords(dt){
  ctx.globalCompositeOperation = 'lighter';
  for(const s of wishStars){
    const p = 1 + .25*Math.sin(T*3 + s.x);
    dot(SP.pink, s.x, s.y, 34*p, .9); dot(SP.white, s.x, s.y, 14*p);
  }
  if(!words) return;
  const t = words.t += dt;
  let end;
  if(words.kind === 'name'){
    end = 8.2;
    for(const q of words.list){
      const k = smooth(q.d, q.d+1.8, t), out = smooth(6.6 + q.d*.5, 7.8 + q.d*.5, t);
      const x = q.sx + (q.x - q.sx)*k + out*(q.sx - q.x)*.15, y = q.sy + (q.y - q.sy)*k - out*40;
      dot(SP.white, x, y, 6 + 2*Math.sin(t*6 + q.d*40), 1-out);
    }
  } else {
    end = 6;
    for(const q of words.list){
      const appear = smooth(q.d*.5, q.d*.5+.6, t), fly = smooth(2.4 + q.d, 4.2 + q.d, t);
      const x = q.x + (words.star.x - q.x)*fly + Math.sin(fly*Math.PI)*(q.d-.55)*90;
      const y = q.y + (words.star.y - q.y)*fly - Math.sin(fly*Math.PI)*60;
      dot(fly > 0 ? SP.pink : SP.white, x, y, 6, appear*(1 - smooth(.9,1,fly)));
    }
  }
  if(t > end){
    if(words.kind === 'wish'){ wishStars.push(words.star); burst(words.star.x, words.star.y, 60, 160); toast('Điều ước đã thành một ngôi sao ⭐'); }
    words = null; $('msg').classList.remove('an');
  }
}

/* ---------- 16. Bắt bông tuyết ---------- */
let game = null;
function startGame(){ game = { left:15, got:0, next:0, flakes:[] }; $('msg').classList.add('an'); $('hud').style.display = 'block'; }
function endGame(){ game = null; $('hud').style.display = 'none'; $('msg').classList.remove('an'); }
function drawGame(dt){
  if(!game) return;
  game.left -= dt;
  if((game.next -= dt) <= 0){
    game.next = .38;
    game.flakes.push({ x:rnd(W*.88, W*.12), y:-30, v:rnd(230,130)*Math.max(.8, H/800), r:rnd(24,17), a:rnd(TAU) });
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round';
  for(let i=game.flakes.length;i--;){
    const f = game.flakes[i];
    f.y += f.v*dt; f.a += dt; f.x += Math.sin(f.a*2)*25*dt;
    if(f.y > H+40){ game.flakes.splice(i,1); continue; }
    ctx.globalCompositeOperation = 'lighter'; dot(SP.white, f.x, f.y, f.r*3, .45); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.globalAlpha = 1; ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for(let k=0;k<6;k++){ ctx.rotate(TAU/6); ctx.moveTo(0,0); ctx.lineTo(0,-f.r); ctx.moveTo(0,-f.r*.55); ctx.lineTo(f.r*.25,-f.r*.8); ctx.moveTo(0,-f.r*.55); ctx.lineTo(-f.r*.25,-f.r*.8); }
    ctx.stroke(); ctx.restore();
  }
  $('hud').textContent = `❄️ ${game.got}/10   ⏱ ${Math.ceil(Math.max(0, game.left))}s`;
  if(game.got >= 10){
    endGame();
    for(let i=0;i<6;i++) setTimeout(() => burst(rnd(W*.85,W*.15), rnd(H*.55,H*.12), 90, 260), i*260);
    openCard('Lời chúc bí mật', '💌', `Bạn bắt tuyết giỏi quá! Chúc ${toName || 'bạn'} năm 2027 gặp toàn niềm vui bất ngờ, giống như hôm nay.`, 'Cảm ơn nè');
  } else if(game.left <= 0){
    const got = game.got; endGame(); toast(`Được ${got}/10 rồi, mở Khám phá để thử lại nhé!`, 4000);
  }
}

/* ---------- 7. Mỗi hộp quà một bất ngờ ---------- */
const GIFTS = [
  { title:'Quẻ may mắn 2027', icon:'🍀', ok:'Mình tin nè', text: () => ['Năm tới bạn sẽ gặp nhiều người thú vị, và có ít nhất một người khiến bạn cười thật nhiều.',
      'Điều bạn đang chờ sẽ đến sớm hơn bạn nghĩ.', 'Một chuyến đi vui đang đợi bạn trong năm mới.'][Math.random()*3|0] },
  { title:'Phiếu quà tặng', icon:'☕', ok:'Nhận phiếu', text: () => `Một ly cacao nóng dành riêng cho ${toName || 'bạn'}. Hạn dùng: khi nào bạn rảnh.`,
    after: () => toast('Đã nhận phiếu! Chụp màn hình gửi lại để đổi quà nhé ☕', 4500) },
  { title:'Pháo hoa cho bạn', icon:'🎆', ok:'Bắn pháo hoa', text: () => 'Hộp này chứa cả một bầu trời. Bấm nút bên dưới xem nhé!',
    after: () => { for(let i=0;i<12;i++) setTimeout(() => burst(rnd(W*.85,W*.15), rnd(H*.55,H*.08), 110, 300), i*280); meteorWave(); } }
];
let box = Math.random()*3|0, cardAfter = null, seen = false;
function openCard(title, icon, text, ok, after){
  $('cardTitle').textContent = title; $('cardIcon').textContent = icon; $('cardText').textContent = text; $('cardOk').textContent = ok;
  cardAfter = after; $('card').showModal();
}
$('giftBtn').onclick = () => { const g = GIFTS[box]; seen = true; openCard(g.title, g.icon, g.text(), g.ok, g.after); };
$('cardOk').onclick = () => { $('card').close(); cardAfter && cardAfter(); };
$('cardNo').onclick = () => $('card').close();

/* ---------- 10. Lưu thiệp thành ảnh ---------- */
function saveCard(){
  const q = DPR, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W*q; c.height = H*q;
  if(gl) gl.drawArrays(gl.POINTS, 0, COUNT);                    // chụp ngay sau khi vẽ lại
  g.fillStyle = '#030709'; g.fillRect(0,0,c.width,c.height);
  g.drawImage(glc, 0, 0); g.drawImage(cv, 0, 0);
  g.scale(q,q); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowBlur = 12;
  document.querySelectorAll('h1 span, #to, #wish, #from').forEach(el => {
    const text = el.textContent, r = el.getBoundingClientRect(), s = getComputedStyle(el);
    if(!text) return;
    g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; g.shadowColor = el.closest('h1') ? '#ffb646' : '#000';
    const lines = [''];
    text.split(' ').forEach(w => { const n = lines[lines.length-1], t = n ? n+' '+w : w; if(n && g.measureText(t).width > r.width + 2) lines.push(w); else lines[lines.length-1] = t; });
    lines.forEach((l,i) => g.fillText(l, r.left + r.width/2, r.top + r.height*(i+.5)/lines.length));
  });
  const url = c.toDataURL('image/png'), bin = atob(url.split(',')[1]);
  const file = new File([Uint8Array.from(bin, ch => ch.charCodeAt(0))], 'thiep-giang-sinh-2026.png', {type:'image/png'});
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Đã lưu thiệp 📸'); };
  if(matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files:[file]})) navigator.share({files:[file]}).catch(e => { if(e.name !== 'AbortError') download(); });
  else download();
}

/* ---------- Menu ---------- */
const ready = () => T >= AT.write + 6;
$('menu').onclick = e => {
  const act = e.target.closest('button')?.dataset.do; if(!act) return;
  $('menu').close();
  if(act === 'close') return;
  if(act === 'box'){ if(window.parent !== window) parent.location.reload(); else location.href = 'index.html' + location.hash; return; }
  if(T < 11) return toast('Đợi cây thông vẽ xong đã nhé 🎄');
  if(act === 'save'){ if(!ready() || words || game) return toast('Đợi lời chúc viết xong rồi lưu nhé ✍️'); return saveCard(); }
  if(game) endGame();
  if(!ready() && (act === 'name' || act === 'wish' || act === 'game')) return toast('Đợi lời chúc viết xong đã nhé ✍️');
  if(act === 'name') showName();
  if(act === 'wish'){ $('wishIn').value = ''; $('wishBox').showModal(); }
  if(act === 'game') startGame();
};
$('wishNo').onclick = () => $('wishBox').close();
$('wishGo').onclick = () => { const t = $('wishIn').value.trim(); if(!t) return $('wishIn').focus(); $('wishBox').close(); sendWish(t); };
$('wishIn').onkeydown = e => { if(e.key === 'Enter') $('wishGo').click(); };

/* ---------- Chạm và vuốt trên cảnh chính ---------- */
cv.addEventListener('pointerdown', e => {
  if(game){
    const i = game.flakes.findIndex(f => Math.hypot(e.clientX-f.x, e.clientY-f.y) < f.r + 20);
    if(i >= 0){ burst(game.flakes[i].x, game.flakes[i].y, 14, 120); game.flakes.splice(i,1); game.got++; }
    return;
  }
  drag = { x:e.clientX, y:e.clientY, last:e.clientX, moved:false };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  if(!drag) return;
  if(Math.hypot(e.clientX-drag.x, e.clientY-drag.y) > 9) drag.moved = true;
  if(drag.moved){ const d = (e.clientX - drag.last)*-.008; spin += d; vel = d*40; }
  drag.last = e.clientX;
});
cv.addEventListener('pointerup', e => {
  if(drag && !drag.moved) burst(e.clientX, e.clientY, 20, 130);
  drag = null;
});
cv.addEventListener('pointercancel', () => drag = null);

/* ---------- Được mã chính gọi mỗi khung hình ---------- */
window.veThem = dt => {
  if(!drag){ spin += vel*dt; vel *= Math.exp(-2.5*dt); }
  if(gl) gl.uniform1f(U.uSpin, spin);
  drawWords(dt); drawGame(dt);
  $('giftBtn').style.display = ready() && !seen && !game ? 'block' : 'none';
  if(!hinted && T > AT.write + 9){ hinted = true; toast('Vuốt để xoay cây, bấm ✨ Khám phá để chơi thêm nhé', 4500); }
};
window.xoaThem = () => { if(game) endGame(); words = null; wishStars = []; spin = vel = 0; seen = hinted = false; $('msg').classList.remove('an'); };
})();
