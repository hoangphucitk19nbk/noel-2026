/* Chuỗi trải nghiệm cho người nhận: điều ước → tên bằng sao → bắt tuyết → mở quà → màn kết.
   Chạy sau mã chính của cay.html nên dùng chung các biến của trang. */
(() => {
const css = document.createElement('style');
css.textContent = `
  #hud{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:none;white-space:nowrap;padding:8px 18px;border-radius:99px;background:rgba(8,26,18,.92);border:1px solid #ffd98a;font-size:19px}
  #toast{position:fixed;left:50%;bottom:calc(70px + env(safe-area-inset-bottom));transform:translate(-50%,12px);width:max-content;max-width:88vw;padding:10px 18px;border-radius:22px;
         background:rgba(10,34,24,.94);border:1px solid rgba(255,217,138,.55);font-size:17px;text-align:center;opacity:0;transition:.4s;pointer-events:none}
  #toast.show{opacity:1;transform:translate(-50%,0)}
  #step{text-align:center}
  #step .dots{display:flex;gap:8px;justify-content:center;margin-bottom:8px}
  #step .dots i{width:8px;height:8px;border-radius:50%;border:1px solid #ffd98a}
  #step .dots i.on{background:#ffd98a}
  #step .big{font-size:52px;line-height:1.35}
  #step .txt{font-size:20px;line-height:1.5;margin:6px 0}
  #step input{text-align:center;margin:8px 0}
  #step .row{justify-content:center}
  #finale{position:fixed;left:0;right:0;top:0;display:none;text-align:center;padding:max(3vh,env(safe-area-inset-top)) 16px 40px;pointer-events:none;
          background:linear-gradient(rgba(3,7,9,.85) 60%,transparent)}
  #finale.show{display:block;animation:mo 1.4s ease}
  #finale [data-txt]{display:block;font-family:'Pinyon Script',cursive;line-height:1.15;color:#fff6dc;text-shadow:0 0 12px rgba(255,214,120,.9),0 0 36px rgba(255,170,60,.55)}
  #f1{font-size:clamp(44px,min(13vw,9vh),110px)}
  #f2{font-size:clamp(56px,min(18vw,12vh),150px);color:#ffe29a}
  #finale #f3{font-family:'Dancing Script',cursive;font-size:clamp(17px,min(4.6vw,2.6vh),26px);color:#eef3ea;margin-top:6px;text-shadow:0 1px 8px #000}
  #finale .row{justify-content:center;pointer-events:auto}
  #msg,#msg.show{transition:opacity .8s}
  #msg.an{opacity:0}
  #top{touch-action:none;cursor:grab}
`;
document.head.appendChild(css);

document.body.insertAdjacentHTML('beforeend', `
  <div id="hud"></div>
  <div id="toast" role="status"></div>
  <div id="finale" aria-live="polite">
    <span data-txt id="f1">Merry Christmas</span><span data-txt id="f2"></span><span data-txt id="f3">Thank you for opening every part of this gift 🎄</span>
    <div class="row"><button id="save" class="on">📸 Save card</button></div>
  </div>
  <dialog id="step"><div class="dots"></div><h2></h2><div class="big"></div><div class="txt"></div>
    <input maxlength="36" placeholder="e.g. A happy new year"><div class="row"><button class="on"></button></div></dialog>
`);
$('f2').textContent = toName || 'You';
// nút tạo link chỉ dành cho người gửi: thêm ?tao vào cuối đường dẫn để hiện
if(!new URLSearchParams(location.search).has('tao')) $('link').hidden = true;

let tt;
function toast(text, ms=3200){ $('toast').textContent = text; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), ms); }

/* ---------- Hẹn giờ theo thời gian của cảnh ---------- */
let queue = [];
const after = (sec, fn) => queue.push({ at: T + sec, fn });

/* ---------- Thẻ hướng dẫn: không đóng ngang được, phải làm mới đi tiếp ---------- */
const dlg = $('step'), input = dlg.querySelector('input'), okBtn = dlg.querySelector('button');
let onOk = null;
dlg.addEventListener('cancel', e => e.preventDefault());
let pending = false;   // bấm Esc hai lần vẫn đóng được thẻ, nên mở lại để chuỗi không bị kẹt
dlg.addEventListener('close', () => { if(pending) dlg.showModal(); });
function card(step, title, icon, text, ok, done, ask=false){
  dlg.querySelector('.dots').innerHTML = [1,2,3,4].map(i => `<i class="${i<=step?'on':''}"></i>`).join('');
  dlg.querySelector('h2').textContent = title; dlg.querySelector('.big').textContent = icon;
  dlg.querySelector('.txt').textContent = text; okBtn.textContent = ok;
  input.hidden = !ask; input.value = ''; onOk = done;
  pending = true;
  if(!dlg.open) dlg.showModal();
}
okBtn.onclick = () => {
  const value = input.value.trim();
  if(!input.hidden && !value){ input.focus(); input.placeholder = 'Type your wish first ✨'; return; }
  pending = false; dlg.close(); onOk && onOk(value);
};
input.onkeydown = e => { if(e.key === 'Enter') okBtn.click(); };

/* ---------- Vuốt để xoay cây ---------- */
let spin = 0, vel = 0, drag = null;

/* ---------- Ảnh chữ thành các điểm sáng ---------- */
function textPoints(text, cx, cy, maxW, size, step){
  const font = "'Pinyon Script', cursive";
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${size}px ${font}`;
  size = Math.min(size, size*maxW/g.measureText(text).width);
  const w = Math.ceil(g.measureText(text).width + size), hh = Math.ceil(size*1.8);
  c.width = w; c.height = hh;
  g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(text, w/2, hh/2);
  const data = g.getImageData(0,0,w,hh).data, pts = [];
  step = step || Math.max(2, Math.round(size/26));
  for(let y=0;y<hh;y+=step) for(let x=0;x<w;x+=step) if(data[(y*w+x)*4+3] > 130) pts.push([cx - w/2 + x, cy - hh/2 + y]);
  return { pts, w, size };
}

/* ---------- Điều ước: chữ hội tụ, toả sáng, cuộn thành lốc xoáy rồi bay lên thành sao ---------- */
let wish = null, wishStars = [];
function sendWish(text, done){
  const cy = H*.46;
  let t = textPoints(text, W/2, cy, W*.9, Math.min(84, H*.1), 2);
  const keep = Math.max(1, t.pts.length/950);
  const list = [];
  for(let i=0;i<t.pts.length;i+=keep){
    const [x,y] = t.pts[i|0], a = rnd(TAU), d = rnd(Math.max(W,H)*.6, 60);
    list.push({ x, y, sx: x + Math.cos(a)*d, sy: y + Math.sin(a)*d, u: (x - (W/2 - t.w/2))/t.w, r: Math.random(),
                img: [SP.pink, SP.white, SP.white, SP.deep][Math.random()*4|0] });
  }
  wish = { t:0, list, cy, star:{ x: W*(.18 + Math.random()*.2), y: H*.14 }, done, boom:false };
  $('msg').classList.add('an');
}
// vị trí một hạt ở thời điểm t (hàm thuần, gọi lùi thời gian để vẽ đuôi)
function wishPos(q, t){
  const g = smooth(q.r*.5, 1.3 + q.r*.5, t);                   // 1) bay xoáy vào thành chữ
  const swirl = (1-g)*(1-g)*3;
  const dx = q.sx - q.x, dy = q.sy - q.y;
  let x = q.x + (dx*Math.cos(swirl) - dy*Math.sin(swirl))*(1-g);
  let y = q.y + (dx*Math.sin(swirl) + dy*Math.cos(swirl))*(1-g) + Math.sin(t*3 + q.u*9)*3*g;
  const start = 2.9 + q.u*1.1 + q.r*.25;                       // 2) tan từ trái sang phải
  const k = smooth(start, start + 2.1, t);
  if(k > 0){
    const e = k*k, s = wish.star;
    const cx = W/2 + (s.x - W/2)*e + Math.sin(k*Math.PI)*W*.22;
    const cy = wish.cy + (s.y - wish.cy)*e - Math.sin(k*Math.PI)*H*.06;
    const R = Math.min(W*.4, 220)*Math.sin(Math.PI*Math.min(1,k*1.05))*(.35 + .65*q.r);
    const ang = k*11 + q.r*TAU + t*2;
    const m = smooth(0, .35, k);
    x += (cx + Math.cos(ang)*R - x)*m;
    y += (cy + Math.sin(ang)*R*.38 - y)*m;
  }
  return { x, y, g, k };
}
function drawWish(dt){
  ctx.globalCompositeOperation = 'lighter';
  for(const s of wishStars){
    const p = 1 + .25*Math.sin(T*3 + s.x);
    dot(SP.pink, s.x, s.y, 38*p, .9); dot(SP.white, s.x, s.y, 15*p);
  }
  if(!wish) return;
  const t = wish.t += dt;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .6*smooth(0,.8,t)*(1-smooth(5.6,6.8,t));
  ctx.fillStyle = '#02060a'; ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation = 'lighter';
  for(const q of wish.list){
    const now = wishPos(q, t);
    if(now.k >= 1) continue;
    const a = smooth(0, .5, t - q.r*.4), shine = 1 + 1.3*Math.exp(-Math.pow((q.u - (t-1.7)*1.1)*9, 2));   // vệt sáng lướt qua chữ
    if(now.g < .98 || now.k > .02) for(let j=1;j<=3;j++){ const p = wishPos(q, t - j*.05); dot(q.img, p.x, p.y, 7 - j*1.4, a*(.4 - j*.1)); }
    dot(q.img, now.x, now.y, (5.5 + 2.5*q.r)*shine*(1 - .45*smooth(0,.35,now.k)), a*(1 - smooth(.9,1,now.k)));
  }
  if(t > 6.2 && !wish.boom){
    wish.boom = true; const s = wish.star;
    wishStars.push(s); burst(s.x, s.y, 130, 260);
  }
  if(wish.boom){
    const b = (t - 6.2)/1.2;
    if(b < 1){
      ctx.strokeStyle = '#ffe9a8';
      for(const [r,w] of [[220,3],[130,1.5]]){ ctx.globalAlpha = (1-b)*.8; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(wish.star.x, wish.star.y, easeR(b)*r, 0, TAU); ctx.stroke(); }
    }
  }
  if(t > 7.8){ const done = wish.done; wish = null; $('msg').classList.remove('an'); done(); }
}
const easeR = v => 1 - Math.pow(1-v, 3);

/* ---------- Tên bằng sao ---------- */
let words = null;
function showName(done){
  const pts = textPoints(toName || 'You', W/2, H*(land?.3:.19), W*.86, Math.min(150, W*.2, H*.16)).pts;
  $('msg').classList.add('an');
  words = { t:0, done, list: pts.map(([x,y]) => ({ x, y, sx:rnd(W), sy:rnd(-H*.1, H*.6), d:rnd(.8) })) };
}
function drawName(dt){
  if(!words) return;
  const t = words.t += dt;
  ctx.globalCompositeOperation = 'lighter';
  for(const q of words.list){
    const k = smooth(q.d, q.d+1.8, t), out = smooth(5.8 + q.d*.5, 7 + q.d*.5, t);
    const x = q.sx + (q.x - q.sx)*k + out*(q.sx - q.x)*.15, y = q.sy + (q.y - q.sy)*k - out*40;
    dot(SP.white, x, y, 6 + 2*Math.sin(t*6 + q.d*40), 1-out);
  }
  if(t > 7.6){ const done = words.done; words = null; $('msg').classList.remove('an'); done(); }
}

/* ---------- Nhặt 10 bông tuyết: tuyết rơi xuống và nằm lại, chạm hoặc vuốt để nhặt ---------- */
let game = null, pressing = false;
function startGame(done){ game = { got:0, next:0, flakes:[], flying:[], done }; $('msg').classList.add('an'); $('hud').style.display = 'block'; }
function endGame(){ game = null; $('hud').style.display = 'none'; $('msg').classList.remove('an'); }
function pick(x,y){
  if(!game) return;
  for(let i=game.flakes.length;i--;){
    const f = game.flakes[i];
    if(Math.hypot(x-f.x, y-f.y) > f.r + 28) continue;
    game.flakes.splice(i,1); game.got++;
    game.flying.push({ x:f.x, y:f.y, r:f.r, a:f.a, k:0 });
    burst(f.x, f.y, 16, 130);
  }
}
function flake(x,y,r,a){
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.globalAlpha = 1; ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath();
  for(let k=0;k<6;k++){ ctx.rotate(TAU/6); ctx.moveTo(0,0); ctx.lineTo(0,-r); ctx.moveTo(0,-r*.55); ctx.lineTo(r*.25,-r*.8); ctx.moveTo(0,-r*.55); ctx.lineTo(-r*.25,-r*.8); }
  ctx.stroke(); ctx.restore();
}
function drawGame(dt){
  if(!game) return;
  if((game.next -= dt) <= 0 && game.flakes.length < 12){
    game.next = .35;
    game.flakes.push({ x:rnd(W*.9, W*.1), y:-30, ground:rnd(H - 110, H*.52), v:rnd(230,160)*Math.max(.8, H/800), r:rnd(27,20), a:rnd(TAU) });
  }
  for(const f of game.flakes){
    const resting = f.y >= f.ground;
    if(!resting){ f.y = Math.min(f.ground, f.y + f.v*dt); f.a += dt*1.6; f.x += Math.sin(f.a*2)*20*dt; }
    ctx.globalCompositeOperation = 'lighter';
    dot(SP.white, f.x, f.y, f.r*(resting ? 3.4 + .7*Math.sin(T*4 + f.x) : 3), .5);
    ctx.globalCompositeOperation = 'source-over';
    flake(f.x, f.y, f.r, f.a);
  }
  const goal = { x:W/2, y:36 };
  ctx.globalCompositeOperation = 'source-over';
  for(let i=game.flying.length;i--;){
    const f = game.flying[i], k = f.k = Math.min(1, f.k + dt*2), e = k*k;
    flake(f.x + (goal.x-f.x)*e, f.y + (goal.y-f.y)*e, f.r*(1 - .65*k), f.a + k*6);
    if(k >= 1) game.flying.splice(i,1);
  }
  $('hud').textContent = `❄️ Pick up the snowflakes: ${Math.min(10, game.got)}/10`;
  if(game.got >= 10 && !game.flying.length){ const done = game.done; endGame(); fireworks(5); done(); }
}

/* ---------- Pháo hoa ---------- */
function fireworks(n){ for(let i=0;i<n;i++) after(i*.3, () => burst(rnd(W*.85,W*.15), rnd(H*.55,H*.1), 55, 170)); }

/* ---------- Chuỗi các chặng ---------- */
const GIFTS = [
  { title:'Your 2027 fortune', icon:'🍀', ok:'I believe it', text:'You will meet lovely people next year, and at least one of them will make you laugh a lot.' },
  { title:'Gift voucher', icon:'☕', ok:'Claim it', text:`One hot cocoa, just for ${toName || 'you'}. Valid whenever you are free.` },
  { title:'A little surprise', icon:'🎆', ok:'Fireworks!', text:'May your new year be as bright as the sky tonight.' }
];
let started = false;
const stepWish = () => card(1, 'Make a wish', '🌠', 'Type one wish. It is not sent anywhere, it only flies up to the sky.', 'Send it up ✨',
  text => sendWish(text, () => after(1.2, stepName)), true);
const stepName = () => card(2, 'Look up', '✨', 'The stars have something to tell you.', 'Show me', () => showName(() => after(.6, stepGame)));
const stepGame = () => card(3, 'Catch the snow', '❄️', 'Tap or swipe to pick up 10 snowflakes and unlock a secret gift.', 'Start', () => startGame(() => after(1.6, stepGift)));
const stepGift = () => {
  const g = GIFTS[Math.random()*3|0];
  card(4, g.title, g.icon, g.text, g.ok, () => { fireworks(10); meteorWave(); after(3.6, finale); });
};
function finale(){
  $('msg').classList.add('an'); $('finale').classList.add('show');
  [['f1',300,2600],['f2',2700,2600],['f3',5200,1600]].forEach(([id,delay,duration]) =>
    writing.push($(id).animate([{clipPath:'inset(-60% 100% -60% -20%)'},{clipPath:'inset(-60% -20% -60% -20%)'}], {duration, delay, fill:'both'})));
  writing.push($('save').animate([{opacity:0},{opacity:1}], {duration:800, delay:6600, fill:'both'}));
  fireworks(12); meteorWave();
  after(5, () => fireworks(6));
}

/* ---------- Lưu thiệp thành ảnh ---------- */
function saveCard(){
  const q = DPR, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W*q; c.height = H*q;
  if(gl) gl.drawArrays(gl.POINTS, 0, COUNT);                    // chụp ngay sau khi vẽ lại
  g.fillStyle = '#030709'; g.fillRect(0,0,c.width,c.height);
  g.drawImage(glc, 0, 0); g.drawImage(cv, 0, 0);
  g.scale(q,q); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowBlur = 14;
  document.querySelectorAll('#finale [data-txt]').forEach(el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    g.font = `${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; g.shadowColor = el.id === 'f3' ? '#000' : '#ffb646';
    const lines = [''];
    el.textContent.split(' ').forEach(w => { const n = lines[lines.length-1], t = n ? n+' '+w : w; if(n && g.measureText(t).width > r.width + 2) lines.push(w); else lines[lines.length-1] = t; });
    lines.forEach((l,i) => g.fillText(l, r.left + r.width/2, r.top + r.height*(i+.5)/lines.length));
  });
  const url = c.toDataURL('image/png'), bin = atob(url.split(',')[1]);
  const file = new File([Uint8Array.from(bin, ch => ch.charCodeAt(0))], 'thiep-giang-sinh-2026.png', {type:'image/png'});
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Card saved 📸'); };
  if(matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files:[file]})) navigator.share({files:[file]}).catch(e => { if(e.name !== 'AbortError') download(); });
  else download();
}
$('save').onclick = saveCard;

/* ---------- Chạm và vuốt trên cảnh chính ---------- */
cv.addEventListener('pointerdown', e => {
  if(game){ pressing = true; pick(e.clientX, e.clientY); cv.setPointerCapture(e.pointerId); return; }
  drag = { x:e.clientX, y:e.clientY, last:e.clientX, moved:false };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  if(pressing) pick(e.clientX, e.clientY);
  if(!drag) return;
  if(Math.hypot(e.clientX-drag.x, e.clientY-drag.y) > 9) drag.moved = true;
  if(drag.moved){ const d = (e.clientX - drag.last)*-.008; spin += d; vel = d*40; }
  drag.last = e.clientX;
});
cv.addEventListener('pointerup', e => { pressing = false; if(drag && !drag.moved) burst(e.clientX, e.clientY, 20, 130); drag = null; });
cv.addEventListener('pointercancel', () => { drag = null; pressing = false; });

/* ---------- Được mã chính gọi mỗi khung hình ---------- */
window.veThem = dt => {
  if(!drag){ spin += vel*dt; vel *= Math.exp(-2.5*dt); }
  if(gl) gl.uniform1f(U.uSpin, spin);
  drawWish(dt); drawName(dt); drawGame(dt);
  for(let i=queue.length;i--;) if(T >= queue[i].at){ const [job] = queue.splice(i,1); job.fn(); }
  if(!started && T >= AT.write + 15){ started = true; stepWish(); }   // đợi lời chúc viết xong
};
window.xoaThem = () => {
  pending = false; if(dlg.open) dlg.close();
  if(game) endGame();
  queue = []; wish = words = null; wishStars = []; spin = vel = 0; started = false;
  $('msg').classList.remove('an'); $('finale').classList.remove('show');
};
})();
