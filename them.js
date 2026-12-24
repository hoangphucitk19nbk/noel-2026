/* Các tùy chọn cho người nhận. Chạy sau mã chính của cay.html nên dùng chung các biến của trang. */
(() => {
const css = document.createElement('style');
css.textContent = `
  #menu{margin:auto auto 0;width:min(100vw,520px);max-width:100vw;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))}
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:10px}
  .grid button{min-height:52px;text-align:left;font-size:14px}
  #menu p{font-size:12px;color:#cfe3d4;text-align:center;margin:6px 0 10px}
  .bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(62px + env(safe-area-inset-bottom));width:max-content;max-width:96vw;
       display:none;flex-wrap:wrap;gap:6px;justify-content:center;padding:8px;border-radius:18px;background:rgba(8,26,18,.92);border:1px solid rgba(255,217,138,.45)}
  .bar.show{display:flex}
  .bar button{min-width:42px;padding:6px 10px}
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
  #globe{position:fixed;inset:0;display:none;background:rgba(2,6,14,.94);touch-action:none}
  #globe canvas{position:absolute;inset:0;width:100%;height:100%}
  #globe .row{position:absolute;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom));justify-content:center}
  #msg,#msg.show{transition:opacity .8s}
  #msg.an{opacity:0}
  #top{touch-action:none;cursor:grab}
`;
document.head.appendChild(css);

document.body.insertAdjacentHTML('beforeend', `
  <div id="hud"></div>
  <div id="toast" role="status"></div>
  <button id="giftBtn">🎁 Quà của bạn</button>
  <div class="bar" id="decoBar"></div>
  <div class="bar" id="snowBar"></div>
  <div id="globe"><canvas></canvas><div class="row"><button id="shake">Lắc quả cầu</button><button id="globeClose">Đóng</button></div></div>
  <dialog id="menu"><h2>Khám phá</h2><div class="grid">
    <button data-do="deco">🎄 Tự trang trí cây</button><button data-do="wish">🌠 Gửi điều ước</button>
    <button data-do="name">✨ Tên bạn bằng sao</button><button data-do="game">❄️ Bắt bông tuyết</button>
    <button data-do="snowman">⛄ Dựng người tuyết</button><button data-do="globe">🔮 Quả cầu tuyết</button>
    <button data-do="save">📸 Lưu thiệp thành ảnh</button><button data-do="box">🎁 Chọn hộp quà khác</button>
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
more.onclick = () => { closeBars(); $('menu').showModal(); };

let tt;
function toast(text, ms=3200){ $('toast').textContent = text; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), ms); }

/* ---------- 9. Vuốt để xoay cây ---------- */
let spin = 0, vel = 0, drag = null, hinted = false;
const rot = () => T*.22 + spin;

/* ---------- 5. Tự trang trí ---------- */
const ITEMS = ['🔴','🟡','🔵','🎀','🔔','🍬','⭐','🕯️'];
let decorating = false, item = ITEMS[0], decor = [];
$('decoBar').innerHTML = ITEMS.map((e,i) => `<button data-i="${i}" class="${i?'':'on'}">${e}</button>`).join('') + '<button data-undo>↶</button><button data-done>Xong</button>';
$('decoBar').onclick = e => {
  const b = e.target.closest('button'); if(!b) return;
  if(b.dataset.done !== undefined) return closeBars();
  if(b.dataset.undo !== undefined) return void decor.pop();
  item = ITEMS[b.dataset.i];
  $('decoBar').querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', x === b));
};
function hang(x,y){
  const h = tree.h, low = tree.base - h*.045;
  let t = (low - y)/(h*.93), a = 0;
  for(let i=0;i<3;i++){
    const maxR = Math.max(6, (1-clamp(t))*tree.r*1.05), k = (x - tree.cx)/maxR;
    a = Math.acos(Math.max(-1, Math.min(1, k)));                 // mặt trước của cây
    t = (low + Math.sin(a)*maxR*.17 - y)/(h*.93);
  }
  const maxR = (1-clamp(t))*tree.r*1.05;
  if(t < -.04 || t > .98 || Math.abs(x - tree.cx) > maxR + 18) return toast('Chạm vào tán cây để treo nhé 🎄', 1800);
  decor.push({ t: clamp(t), a: a - rot(), e: item });
  burst(x, y, 10, 70);
}
function drawDecor(){
  if(T < 10.5) return;
  const h = tree.h, size = Math.max(20, h*.055);
  ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for(const d of decor){
    const a = d.a + rot(), r = (1-d.t)*tree.r*1.05, z = Math.sin(a);
    const x = tree.cx + Math.cos(a)*r, y = tree.base - h*.045 - d.t*h*.93 + z*r*.17;
    ctx.globalAlpha = z > 0 ? 1 : .3;
    ctx.font = `${size*(.85 + .15*z)}px serif`; ctx.fillText(d.e, x, y);
  }
}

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
  const pts = textPoints(name, W/2, H*(land?.3:.19), W*.86, Math.min(150, W*.2, H*.16), "'Great Vibes', cursive");
  $('msg').classList.add('an');
  words = { kind:'name', t:0, list: pts.map(([x,y]) => ({ x, y, sx:rnd(W), sy:rnd(-H*.1, H*.6), d:rnd(.8) })) };
}
function sendWish(text){
  const pts = textPoints(text, W/2, H*.42, W*.88, Math.min(64, H*.08), "'Great Vibes', cursive");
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

/* ---------- 19. Người tuyết ---------- */
const SNOW = { hat:['Mũ Noel','Mũ phớt','Mũ len','Không mũ'], scarf:['#d8283f','#1f9d63','#2f6fe0','#e8a21c'], nose:['🥕','❤️','⚫'] };
let man = null;
function snowBar(){
  $('snowBar').innerHTML = `<button data-k="hat">🎩 ${SNOW.hat[man.hat]}</button><button data-k="scarf">🧣 Đổi màu khăn</button><button data-k="nose">Mũi ${SNOW.nose[man.nose]}</button><button data-k="del">Bỏ</button><button data-k="ok">Xong</button>`;
}
$('snowBar').onclick = e => {
  const k = e.target.closest('button')?.dataset.k; if(!k) return;
  if(k === 'ok') return closeBars();
  if(k === 'del'){ man = null; return closeBars(); }
  man[k] = (man[k]+1) % SNOW[k].length; snowBar();
};
function drawSnowman(){
  if(!man || T < 10.5) return;
  const s = Math.max(62, Math.min(130, tree.h*.17));
  const x = Math.min(W - s*.55, tree.cx + tree.r*.98), y = Math.min(tree.base + s*.08, H - (W < 520 ? 112 : 24));
  ctx.save(); ctx.translate(x,y); ctx.scale(s/100, s/100); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineCap = 'round';
  const ball = (cy,r) => { const g = ctx.createRadialGradient(-r*.35, cy-r*.4, r*.1, 0, cy, r); g.addColorStop(0,'#fff'); g.addColorStop(1,'#a9c3e0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,cy,r,0,TAU); ctx.fill(); };
  const line = (pts,c,w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); };
  const disc = (cx,cy,r,c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx,cy,r,0,TAU); ctx.fill(); };
  const poly = (pts,c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.fill(); };
  ball(-30,30);
  const wave = Math.sin(T*3)*5;
  line([[-20,-64],[-48,-82+wave]], '#8a5a32', 4); line([[20,-64],[48,-74]], '#8a5a32', 4); line([[-40,-77+wave*.6],[-44,-90+wave]], '#8a5a32', 3);
  ball(-66,22); ball(-97,17);
  disc(-6,-101,2.4,'#1c2430'); disc(6,-101,2.4,'#1c2430');
  if(man.nose === 0) poly([[0,-97],[19,-94],[0,-91]], '#ff8a1f');
  else if(man.nose === 1){ disc(-2.5,-96,3.4,'#e8324f'); disc(2.5,-96,3.4,'#e8324f'); poly([[-5.8,-95],[5.8,-95],[0,-88]], '#e8324f'); }
  else disc(0,-95,4,'#1c2430');
  for(let i=-2;i<=2;i++) disc(i*3.6, -87 - i*i*.8, 1.3, '#1c2430');
  [-72,-62,-44].forEach(cy => disc(0,cy,2.8,'#1c2430'));
  const c = SNOW.scarf[man.scarf];
  line([[-14,-82],[0,-78],[14,-82]], c, 9); line([[9,-80],[15,-56]], c, 8);
  if(man.hat === 0){ poly([[-17,-108],[17,-108],[4,-128],[-22,-124]], '#d8283f'); line([[-17,-109],[17,-109]], '#fff', 7); disc(-23,-123,5,'#fff'); }
  if(man.hat === 1){ poly([[-13,-110],[13,-110],[13,-136],[-13,-136]], '#20242c'); line([[-22,-110],[22,-110]], '#20242c', 5); line([[-11,-115],[11,-115]], c, 5); }
  if(man.hat === 2){ poly([[-16,-108],[-12,-122],[0,-128],[12,-122],[16,-108]], '#2f6fe0'); line([[-16,-109],[16,-109]], '#cfe0ff', 6); disc(0,-130,6,'#fff'); }
  ctx.restore();
}

/* ---------- 20. Quả cầu tuyết ---------- */
const gc = $('globe').querySelector('canvas'), gx = gc.getContext('2d');
let globe = null;
function openGlobe(){
  const q = Math.min(devicePixelRatio||1, 1.5);
  $('globe').style.display = 'block';
  gc.width = W*q; gc.height = H*q; gx.setTransform(q,0,0,q,0,0);
  const R = Math.min(W*.42, H*.3);
  globe = { R, x:W/2, y:H*.45, f: Array.from({length:260}, () => { const a = rnd(TAU), d = Math.sqrt(Math.random())*R*.9; return { x:Math.cos(a)*d, y:Math.sin(a)*d*.4 + R*.55, vx:0, vy:0, r:rnd(2.8,.9), s:rnd(40,16) }; }) };
  setTimeout(() => shake(), 350);
}
function shake(px=0, py=0){ if(!globe) return; for(const f of globe.f){ f.vx += rnd(260,-260) + px*7; f.vy += rnd(60,-320) + py*5; } }
function drawGlobe(dt){
  if(!globe) return;
  const {R,x,y} = globe;
  gx.clearRect(0,0,W,H);
  gx.save(); gx.translate(x,y);
  // bệ gỗ
  const wood = gx.createLinearGradient(-R*.8,0,R*.8,0); wood.addColorStop(0,'#3b1f14'); wood.addColorStop(.45,'#9a5a34'); wood.addColorStop(1,'#2d160e');
  gx.fillStyle = wood; gx.beginPath(); gx.moveTo(-R*.66,R*.72); gx.lineTo(R*.66,R*.72); gx.lineTo(R*.84,R*1.24); gx.quadraticCurveTo(0,R*1.42,-R*.84,R*1.24); gx.fill();
  gx.fillStyle = '#e7bd62'; gx.fillRect(-R*.73,R*.93,R*1.46,R*.07);
  // trong quả cầu
  gx.save(); gx.beginPath(); gx.arc(0,0,R,0,TAU); gx.clip();
  const sky = gx.createRadialGradient(0,-R*.3,0,0,0,R*1.2); sky.addColorStop(0,'#27528c'); sky.addColorStop(1,'#08142e');
  gx.fillStyle = sky; gx.fillRect(-R,-R,R*2,R*2);
  gx.fillStyle = '#eef6ff'; gx.beginPath(); gx.ellipse(0,R*.95,R*1.2,R*.4,0,0,TAU); gx.fill();
  gx.fillStyle = '#6b4226'; gx.fillRect(-R*.05,R*.45,R*.1,R*.2);
  [[.5,.55,'#0f6b41'],[.4,.24,'#14804d'],[.3,-.05,'#1a955a']].forEach(([w,by,c]) => {
    gx.fillStyle = c; gx.beginPath(); gx.moveTo(0,R*(by-.58)); gx.lineTo(R*w,R*by); gx.lineTo(-R*w,R*by); gx.fill();
  });
  gx.font = `${R*.13}px serif`; gx.textAlign = 'center'; gx.textBaseline = 'middle';
  gx.fillText('⭐', 0, -R*.66); gx.fillText('⛄', -R*.55, R*.55); gx.fillText('🎁', R*.5, R*.6);
  ['#ff4d63','#ffd34d','#ff4d63','#7fd4ff','#ffd34d','#ff4d63'].forEach((c,i) => { gx.fillStyle = c; gx.beginPath(); gx.arc(R*[-.17,.12,-.02,.24,-.3,.05][i], R*[-.18,.02,.18,.42,.44,-.32][i], R*.033, 0, TAU); gx.fill(); });
  gx.fillStyle = '#fff';
  for(const f of globe.f){
    f.vx *= .97; f.vy = f.vy*.97 + f.s*dt*2.2; f.x += f.vx*dt; f.y += f.vy*dt;
    const floor = R*.62 + (f.s-28)*R*.008;
    if(f.y > floor && f.vy > 0){ f.y = floor; f.vy = 0; f.vx *= .8; }
    const d = Math.hypot(f.x,f.y);
    if(d > R*.96){ const nx = f.x/d, ny = f.y/d, v = f.vx*nx + f.vy*ny; f.x = nx*R*.96; f.y = ny*R*.96; if(v>0){ f.vx -= 1.6*v*nx; f.vy -= 1.6*v*ny; } }
    gx.beginPath(); gx.arc(f.x,f.y,f.r,0,TAU); gx.fill();
  }
  gx.restore();
  // lớp kính
  const glass = gx.createRadialGradient(-R*.3,-R*.3,R*.2,0,0,R); glass.addColorStop(0,'rgba(255,255,255,0)'); glass.addColorStop(1,'rgba(190,225,255,.28)');
  gx.fillStyle = glass; gx.beginPath(); gx.arc(0,0,R,0,TAU); gx.fill();
  gx.strokeStyle = 'rgba(220,240,255,.6)'; gx.lineWidth = 2; gx.stroke();
  gx.strokeStyle = 'rgba(255,255,255,.55)'; gx.lineWidth = R*.045; gx.lineCap = 'round'; gx.beginPath(); gx.arc(0,0,R*.86,Math.PI*1.08,Math.PI*1.36); gx.stroke();
  gx.fillStyle = '#ffe9b8'; gx.font = `${R*.2}px 'Great Vibes', cursive`; gx.textAlign = 'center'; gx.fillText(toName || 'Merry Christmas', 0, R*1.14);
  gx.restore();
  gx.fillStyle = '#cfe3d4'; gx.font = "14px 'Playfair Display', serif"; gx.textAlign = 'center'; gx.fillText('Vuốt trên quả cầu để lắc ❄️', W/2, Math.max(30, y-R-24));
}
let gp = null;
gc.addEventListener('pointerdown', e => { gp = [e.clientX, e.clientY]; shake(); });
gc.addEventListener('pointermove', e => { if(!gp) return; const dx = e.clientX-gp[0], dy = e.clientY-gp[1]; if(Math.hypot(dx,dy) > 40){ shake(dx,dy); gp = [e.clientX,e.clientY]; } });
addEventListener('pointerup', () => gp = null);
$('shake').onclick = () => shake();
$('globeClose').onclick = () => { $('globe').style.display = 'none'; globe = null; };

/* ---------- 7. Mỗi hộp quà một bất ngờ ---------- */
const GIFTS = [
  { title:'Quẻ may mắn 2027', icon:'🍀', ok:'Mình tin nè', text: () => ['Năm tới bạn sẽ gặp nhiều người thú vị, và có ít nhất một người khiến bạn cười thật nhiều.',
      'Điều bạn đang chờ sẽ đến sớm hơn bạn nghĩ.', 'Một chuyến đi vui đang đợi bạn trong năm mới.'][Math.random()*3|0] },
  { title:'Phiếu quà tặng', icon:'☕', ok:'Nhận phiếu', text: () => `Một ly cacao nóng dành riêng cho ${toName || 'bạn'}. Hạn dùng: khi nào bạn rảnh.`,
    after: () => toast('Đã nhận phiếu! Chụp màn hình gửi lại để đổi quà nhé ☕', 4500) },
  { title:'Pháo hoa cho bạn', icon:'🎆', ok:'Bắn pháo hoa', text: () => 'Hộp này chứa cả một bầu trời. Bấm nút bên dưới xem nhé!',
    after: () => { for(let i=0;i<12;i++) setTimeout(() => burst(rnd(W*.85,W*.15), rnd(H*.55,H*.08), 110, 300), i*280); meteorWave(); } }
];
const hop = new URLSearchParams(location.search).get('hop');
if(hop !== null) window.chonMau([{box:'#17704f',ribbon:'#f6e7bd'},{box:'#b3203f',ribbon:'#ffd36b'},{box:'#c58a1e',ribbon:'#b3203f'}][+hop] || mauHop);
let box = [0,1,2].includes(+hop) && hop !== null ? +hop : 1, cardAfter = null, seen = false;
window.chonHop = i => { box = i; seen = false; };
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
function closeBars(){ decorating = false; $('decoBar').classList.remove('show'); $('snowBar').classList.remove('show'); }
const ready = () => T >= AT.write + 6;
$('menu').onclick = e => {
  const act = e.target.closest('button')?.dataset.do; if(!act) return;
  $('menu').close();
  if(act === 'close') return;
  if(act === 'box'){ if(window.parent !== window) parent.location.reload(); else location.href = 'index.html' + location.hash; return; }
  if(act === 'globe') return openGlobe();
  if(T < 11) return toast('Đợi cây thông vẽ xong đã nhé 🎄');
  if(act === 'save'){ if(!ready() || words || game) return toast('Đợi lời chúc viết xong rồi lưu nhé ✍️'); return saveCard(); }
  if(game) endGame();
  if(act === 'deco'){ decorating = true; $('decoBar').classList.add('show'); toast('Chọn món rồi chạm lên cây để treo', 2600); }
  if(act === 'snowman'){ man = man || {hat:0, scarf:0, nose:0}; snowBar(); $('snowBar').classList.add('show'); }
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
  if(drag && !drag.moved){ if(decorating) hang(e.clientX, e.clientY); else burst(e.clientX, e.clientY, 20, 130); }
  drag = null;
});
cv.addEventListener('pointercancel', () => drag = null);

/* ---------- Được mã chính gọi mỗi khung hình ---------- */
window.veThem = dt => {
  if(!drag){ spin += vel*dt; vel *= Math.exp(-2.5*dt); }
  if(gl) gl.uniform1f(U.uSpin, spin);
  drawSnowman(); drawDecor(); drawWords(dt); drawGame(dt); drawGlobe(dt);
  $('giftBtn').style.display = ready() && !seen && !game && !decorating ? 'block' : 'none';
  if(!hinted && T > AT.write + 9){ hinted = true; toast('Vuốt để xoay cây, bấm ✨ Khám phá để chơi thêm nhé', 4500); }
};
window.xoaThem = () => { closeBars(); if(game) endGame(); words = null; wishStars = []; spin = vel = 0; seen = hinted = false; $('msg').classList.remove('an'); };
})();
