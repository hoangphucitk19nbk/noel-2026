/* Chuỗi trải nghiệm cho người nhận: điều ước → tên bằng sao → bắt tuyết → mở quà → màn kết.
   Chạy sau mã chính của cay.html nên dùng chung các biến của trang. */
(() => {
const css = document.createElement('style');
css.textContent = `
  #hud{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:none;white-space:nowrap;padding:8px 18px;border-radius:99px;background:rgba(8,26,18,.92);border:1px solid #ffd98a;font-size:19px}
  #toast{position:fixed;left:50%;bottom:calc(70px + env(safe-area-inset-bottom));transform:translate(-50%,12px);width:max-content;max-width:88vw;padding:10px 18px;border-radius:22px;
         background:rgba(10,34,24,.94);border:1px solid rgba(255,217,138,.55);font-size:17px;text-align:center;opacity:0;transition:.4s;pointer-events:none}
  #toast.show{opacity:1;transform:translate(-50%,0)}
  /* mũi tên đi tiếp, ô điều ước và thẻ quà đều nằm ở phía dưới */
  #next,#wishbar,#surprise{position:fixed;left:50%;transform:translate(-50%,16px);opacity:0;visibility:hidden;transition:opacity .9s ease,transform .9s ease,visibility 0s .9s}
  #next.show,#wishbar.show,#surprise.show{transform:translate(-50%,0);opacity:1;visibility:visible;transition:opacity .9s ease,transform .9s ease}
  #next{left:auto;right:max(12px,env(safe-area-inset-right));bottom:calc(62px + env(safe-area-inset-bottom));transform:translateY(12px);display:flex;align-items:center;gap:10px;pointer-events:none;white-space:nowrap}
  #next.show{transform:none}
  #next .txt{display:flex;flex-direction:column;align-items:flex-end;gap:3px}
  #next .dots{display:flex;gap:5px}
  #next .dots i{width:5px;height:5px;border-radius:50%;border:1px solid rgba(255,236,200,.7)}
  #next .dots i.on{background:rgba(255,236,200,.9)}
  #next b{font:500 17px 'Dancing Script',cursive;color:rgba(255,246,230,.92);text-shadow:0 0 8px #000,0 0 14px rgba(255,200,140,.6)}
  #next button{pointer-events:auto;width:54px;height:54px;min-height:0;padding:0;border-radius:50%;border:1px solid rgba(255,236,205,.45);
    background:rgba(255,255,255,.07);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);box-shadow:0 0 18px rgba(255,200,160,.22)}
  #next button:hover{background:rgba(255,255,255,.14)}
  #next button:focus-visible{outline:2px dashed #ffd98a}
  #next svg{display:block;width:100%;height:100%;animation:nhun 2.6s ease-in-out infinite}
  @keyframes nhun{50%{transform:translateX(3px)}}
  #wishbar{top:max(3vh,env(safe-area-inset-top));bottom:auto;width:min(94vw,470px,66vh);aspect-ratio:4/5;padding:0;border:0;border-radius:0;
    background:url(thiep.svg) center/contain no-repeat;box-shadow:none;filter:drop-shadow(0 16px 30px rgba(0,0,0,.6))}
  #wishbar textarea{position:absolute;left:14%;top:21%;width:72%;height:52%;padding:0;border:0;outline:0;resize:none;background:transparent;text-align:center;
    color:#ffeec2;caret-color:#ffd873;text-shadow:0 0 10px rgba(255,210,110,.6);font:500 clamp(19px,5.4vw,26px)/1.5 'Dancing Script',cursive;user-select:text;-webkit-user-select:text}
  #wishbar textarea::placeholder{color:rgba(255,238,194,.5)}
  #wishbar button{position:absolute;left:50%;bottom:11%;transform:translateX(-50%);white-space:nowrap;background:#b4233c;border:1px solid #ffd873;box-shadow:0 0 16px rgba(255,200,90,.45);font-size:16px;padding:6px 18px}
  #surprise{bottom:calc(136px + env(safe-area-inset-bottom));width:min(92vw,380px);text-align:center;padding:12px 18px;border-radius:22px;background:rgba(28,10,30,.82);border:1px solid rgba(255,217,138,.55)}
  #surprise h3{font:400 28px 'Pinyon Script',cursive;color:#ffe9b8}
  #surprise p{font-size:17px;line-height:1.5}
  #finale{position:fixed;left:0;right:0;top:0;display:none;text-align:center;padding:max(3vh,env(safe-area-inset-top)) 16px 40px;pointer-events:none;
          background:linear-gradient(rgba(10,6,18,.85) 60%,transparent)}
  #finale.show{display:block;animation:mo 1.4s ease}
  #finale [data-txt]{display:block;font-family:'Pinyon Script',cursive;line-height:1.15;color:#fff6dc;text-shadow:0 0 12px rgba(255,214,120,.9),0 0 36px rgba(255,170,60,.55)}
  #f1{font-size:clamp(44px,min(13vw,9vh),110px)}
  #f2{font-size:clamp(56px,min(18vw,12vh),150px);color:#ffe29a}
  #finale #f3{font-family:'Dancing Script',cursive;font-size:clamp(17px,min(4.6vw,2.6vh),26px);color:#eef3ea;margin-top:6px;text-shadow:0 1px 8px #000}
  #save{position:fixed;right:max(10px,env(safe-area-inset-right));bottom:calc(60px + env(safe-area-inset-bottom));min-height:34px;padding:5px 12px;font-size:12px;opacity:0;visibility:hidden}
  #save.show{opacity:1;visibility:visible}
  body.land #surprise{left:auto;right:1.5vw;width:33vw;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateY(16px)}
  body.land #surprise.show{transform:none}
  body.land #finale{left:auto;right:1.5vw;width:33vw;top:50%;transform:translateY(-50%);padding:0;background:none}
  body.land #f1{font-size:clamp(30px,min(4.6vw,9vh),96px)}
  body.land #f2{font-size:clamp(40px,min(6.4vw,13vh),130px)}
  body.land #f3{font-size:clamp(15px,min(1.7vw,3vh),24px)}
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
  </div>
  <button id="save" class="on" type="button">📸 Save card</button>
  <form id="wishbar" autocomplete="off">
    <textarea maxlength="140" placeholder="Write your wish here..." aria-label="Your wish"></textarea>
    <button>Send it up ✨</button>
  </form>
  <div id="surprise" role="status"><h3></h3><p></p></div>
  <div id="next"><div class="txt"><div class="dots"></div><b></b></div><button type="button">
    <svg viewBox="0 0 54 54" aria-hidden="true">
      <path d="M17 27H36M29 19L37 27L29 35" fill="none" stroke="#fff6e4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
      <path fill="#7fc79a" opacity=".75" d="M27 9C23 4 17 5 14 6C17 7 17 9 15 11C19 12 24 12 27 9ZM27 9C31 4 37 5 40 6C37 7 37 9 39 11C35 12 30 12 27 9Z"/>
      <circle cx="27" cy="9" r="2.6" fill="#ff8c9e"/>
    </svg></button></div>
`);
$('f2').textContent = toName || 'You';
// nút tạo link chỉ dành cho người gửi: thêm ?tao vào cuối đường dẫn để hiện
if(!new URLSearchParams(location.search).has('tao')) $('link').hidden = true;

let tt;
function toast(text, ms=3200){ $('toast').textContent = text; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), ms); }

/* ---------- Hẹn giờ theo thời gian của cảnh ---------- */
let queue = [];
const after = (sec, fn) => queue.push({ at: T + sec, fn });

/* ---------- Mũi tên đi tiếp: không che màn hình, bạn ấy chạm khi nào sẵn sàng ---------- */
const next = $('next'), bar = $('wishbar'), input = bar.querySelector('textarea'), surprise = $('surprise');
let onNext = null, onWish = null;
function arrow(step, label, fn){
  next.querySelector('.dots').innerHTML = [1,2,3,4].map(i => `<i class="${i<=step?'on':''}"></i>`).join('');
  next.querySelector('b').textContent = label; next.querySelector('button').setAttribute('aria-label', label);
  onNext = fn; next.classList.add('show');
}
next.querySelector('button').onclick = () => {
  const fn = onNext; onNext = null; next.classList.remove('show'); fn && fn();
};
bar.onsubmit = e => {
  e.preventDefault();
  const value = input.value.trim();
  if(!value){ input.focus(); input.placeholder = 'Type your wish first ✨'; return; }
  input.blur(); bar.classList.remove('show');
  const fn = onWish; onWish = null; fn && fn(value);
};

/* ---------- Vuốt để xoay cây ---------- */
let spin = 0, vel = 0, drag = null;

/* ---------- Ảnh chữ thành các điểm sáng ---------- */
function textPoints(text, cx, cy, maxW, size, step, font="'Pinyon Script', cursive", weight=''){
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${weight} ${size}px ${font}`;
  size = Math.min(size, size*maxW/g.measureText(text).width);
  const w = Math.ceil(g.measureText(text).width + size), hh = Math.ceil(size*1.8);
  c.width = w; c.height = hh;
  g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(text, w/2, hh/2);
  const data = g.getImageData(0,0,w,hh).data, pts = [];
  step = step || Math.max(2, Math.round(size/26));
  for(let y=0;y<hh;y+=step) for(let x=0;x<w;x+=step) if(data[(y*w+x)*4+3] > 130) pts.push([cx - w/2 + x, cy - hh/2 + y]);
  return { pts, w, size };
}

/* ---------- Điều ước: chữ hội tụ, tan thành bụi sáng bay đến ông già Noel, rồi hoá thành sao ---------- */
let wish = null, wishStars = [], round = 0;
document.fonts.load("150px 'Pinyon Script'", toName || 'You');
async function sendWish(text, done){
  // canvas không tự tải bộ chữ có dấu: tải xong rồi mới vẽ, nếu không chữ có dấu bị đổi sang phông khác
  text = text.normalize('NFC');
  const now = round;
  try{ await document.fonts.load("500 80px 'Dancing Script'", text); }catch(e){}
  if(now !== round) return;                                     // đã bấm vẽ lại trong lúc chờ
  text = text.replace(/\s+/g, ' ');
  const cy = H*.56, maxW = Math.min(W*.9, 900), face = "'Dancing Script', cursive";
  const size = text.length <= 20 ? Math.min(64, H*.08) : Math.max(26, Math.min(46, W*.085, H*.055));
  const probe = document.createElement('canvas').getContext('2d'); probe.font = `500 ${size}px ${face}`;
  const lines = [''];
  for(const word of text.split(' ')){
    const cur = lines[lines.length-1], joined = cur ? cur+' '+word : word;
    if(cur && probe.measureText(joined).width > maxW) lines.push(word); else lines[lines.length-1] = joined;
  }
  const parts = lines.map((line,i) => textPoints(line, W/2, cy + (i - (lines.length-1)/2)*size*1.25, maxW, size, 2, face, '500'));
  const width = Math.max(...parts.map(t => t.w)), pts = parts.flatMap(t => t.pts);
  const keep = Math.max(1, pts.length/1500);
  const list = [];
  for(let i=0;i<pts.length;i+=keep){
    const [x,y] = pts[i|0], a = rnd(TAU), d = rnd(Math.max(W,H)*.6, 60);
    list.push({ x, y, sx: x + Math.cos(a)*d, sy: y + Math.sin(a)*d, u: (x - (W/2 - width/2))/width, r: Math.random(),
                img: [SP.pink, SP.white, SP.white, SP.deep][Math.random()*4|0] });
  }
  const sw = Math.min(W*.66, H*.34, 330), sy = H*.25;                 // cỡ và chỗ đứng của ông già Noel
  const k = sw/240, at = (x,y) => [W/2 + (x - 120)*k, sy + (y - 130)*k];
  wish = { t:0, list, star:{ x: W*(.18 + Math.random()*.2), y: H*.12 }, done, boom:false, got:false,
           z: Math.max(.55, Math.min(1, size/60)), hold: Math.min(3, Math.max(0, text.length - 20)*.03),
           k, at, letter: at(120, 206), santa: santaPoints().map(([x,y,c]) => {
             const [px,py] = at(x,y);
             return { x:px, y:py, c, r:Math.random(), d: (y/260)*.5 + Math.random()*.5 };
           }) };
  $('msg').classList.add('an');
}

/* ông già Noel vẽ bằng mảng màu, sau đó đổi thành các hạt sáng cùng kiểu với cây thông */
const SANTA = { r:'#ff3b46', w:'#fff1dc', f:'#ffc39a', p:'#ff7f8e', g:'#3fd47a', y:'#ffc94a' };
let santaImg = null, santaData = null;
function santaPoints(){
  if(santaData) return santaData;
  const c = document.createElement('canvas'); c.width = 240; c.height = 260;
  const g = c.getContext('2d', { willReadFrequently:true });
  const fill = (color, draw) => { g.fillStyle = SANTA[color]; g.beginPath(); draw(); g.fill(); };
  const oval = (x,y,rx,ry,a=0) => g.ellipse(x,y,rx,ry,a,0,7);
  const cut = (width, draw) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = width; g.lineCap = 'round'; g.beginPath(); draw(); g.stroke(); g.restore(); };
  // thân áo đỏ
  fill('r', () => { g.moveTo(72,150); g.bezierCurveTo(40,180,34,225,44,252); g.lineTo(196,252); g.bezierCurveTo(206,225,200,180,168,150); });
  fill('w', () => g.rect(40,240,160,16));
  // mũ
  fill('r', () => { g.moveTo(72,66); g.bezierCurveTo(78,14,142,0,178,30); g.bezierCurveTo(196,46,204,66,204,84); g.lineTo(186,84); g.bezierCurveTo(182,66,170,54,164,52); g.lineTo(170,68); });
  fill('w', () => oval(197,94,15,15));
  // mặt
  fill('f', () => oval(120,94,44,34));
  fill('w', () => g.rect(64,57,112,20));
  // râu
  [[78,116,18],[92,138,24],[120,152,30],[148,138,24],[162,116,18],[104,122,22],[136,122,22],[120,170,18]].forEach(([x,y,r]) => fill('w', () => oval(x,y,r,r)));
  fill('w', () => { oval(103,112,22,11,-.25); oval(137,112,22,11,.25); });
  cut(5, () => { g.moveTo(84,124); g.quadraticCurveTo(102,132,120,116); g.quadraticCurveTo(138,132,156,124); });   // viền ria
  cut(5, () => { g.moveTo(91,92); g.quadraticCurveTo(100,83,109,92); });                                             // mắt cười
  cut(5, () => { g.moveTo(131,92); g.quadraticCurveTo(140,83,149,92); });
  fill('p', () => { oval(86,101,9,6); }); fill('p', () => oval(154,101,9,6)); fill('r', () => oval(120,104,9,8));
  // hai tay đưa ra đỡ lá thư
  cut(8, () => { g.moveTo(66,160); g.quadraticCurveTo(46,212,84,226); g.moveTo(174,160); g.quadraticCurveTo(194,212,156,226); });
  fill('r', () => { oval(62,192,17,36,.35); }); fill('r', () => oval(178,192,17,36,-.35));
  fill('y', () => g.rect(84,182,72,48));
  cut(4, () => { g.moveTo(86,185); g.lineTo(120,210); g.lineTo(154,185); });
  fill('r', () => oval(120,212,8,8));
  fill('g', () => oval(78,218,15,13)); fill('g', () => oval(162,218,15,13));
  fill('w', () => oval(72,205,13,8,.6)); fill('w', () => oval(168,205,13,8,-.6));

  const d = g.getImageData(0,0,240,260).data, keys = Object.keys(SANTA);
  const rgb = keys.map(key => [1,3,5].map(i => parseInt(SANTA[key].slice(i,i+2),16)));
  santaData = [];
  for(let y=2;y<260;y+=4) for(let x=2 + (y/4&1)*2;x<240;x+=4){
    const i = (y*240+x)*4;
    if(d[i+3] < 160) continue;
    let best = 0, dist = 1e9;
    rgb.forEach((v,j) => { const e = (v[0]-d[i])**2 + (v[1]-d[i+1])**2 + (v[2]-d[i+2])**2; if(e < dist){ dist = e; best = j; } });
    santaData.push([x + Math.random()*1.6 - .8, y + Math.random()*1.6 - .8, keys[best]]);
  }
  santaImg = Object.fromEntries(keys.map(key => [key, sprite(SANTA[key])]));
  return santaData;
}

// vị trí một hạt chữ ở thời điểm t (hàm thuần, gọi lùi thời gian để vẽ đuôi)
function wishPos(q, t){
  const g = smooth(q.r*.6, 1.6 + q.r*.6, t);                               // 1) nhẹ nhàng tụ thành chữ
  let x = q.x + (q.sx - q.x)*(1-g)*.35, y = q.y + (1-g)*(40 + q.r*60) + Math.sin(t*2 + q.u*7)*2.5*g;
  const start = 3 + wish.hold + q.u*1.1 + q.r*.35;                         // 2) tan dần, trôi thành dải về lá thư
  const k = smooth(start, start + 2.1, t);
  if(k > 0){
    const [lx,ly] = wish.letter, m = 1 - k;
    const cx = W/2 + Math.sin(q.u*5 + .8)*W*.3, cy = (y + ly)/2 - H*.03;
    x = m*m*x + 2*m*k*cx + k*k*(lx + (q.r - .5)*18) + Math.sin(k*9 + q.r*TAU)*10*Math.sin(Math.PI*k);
    y = m*m*y + 2*m*k*cy + k*k*(ly + (q.r - .5)*10);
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
  const t = wish.t += dt, h = wish.hold, z = wish.k;
  const got = 6.4 + h, leave = 9.2 + h;                                    // lúc nhận xong thư, lúc chào đi
  const out = smooth(leave, leave + 1.5, t);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .78*smooth(0,1,t)*(1 - smooth(leave + .6, leave + 2, t));
  ctx.fillStyle = '#07040d'; ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation = 'lighter';

  // ông già Noel hiện dần từ bụi sáng, khẽ nhấp nhô, rồi tan lên trời
  const bob = Math.sin(t*1.8)*4*z;
  for(const q of wish.santa){
    const g = smooth(1.2 + q.d, 2.6 + q.d, t);
    if(g <= 0) continue;
    const px = q.x + Math.sin(q.r*TAU + t)*(1-g)*60 + out*(q.r - .5)*120;
    const py = q.y + bob + (1-g)*(50 + q.r*70) - out*out*(90 + q.r*160);
    dot(santaImg[q.c], px, py, (8.4 + Math.sin(t*3 + q.r*40)*1.3)*z, g*(1-out)*(q.c === 'w' ? .72 : .95));
  }
  // dải ruy băng vàng quấn quanh, giống trên cây thông
  const show = smooth(2.2, 3.6, t)*(1-out);
  for(let i=0;i<110;i++){
    const u = i/110, a = u*TAU*2.2 - t*1.3, [x,y] = wish.at(120 + Math.cos(a)*(70 + u*62), 30 + u*225 + Math.sin(a)*20);
    dot(SP.pink, x, y + bob, (3 + 4*Math.max(0, Math.sin(a)))*z, show*(.3 + .5*Math.max(0, Math.sin(a))));
  }

  for(const q of wish.list){
    const now = wishPos(q, t);
    if(now.k >= 1) continue;
    const a = smooth(0, .8, t - q.r*.6), shine = 1 + .9*Math.exp(-Math.pow((q.u - (t-2)*.9)*7, 2));   // vệt sáng lướt qua chữ
    if(now.k > .02) for(let j=1;j<=3;j++){ const p = wishPos(q, t - j*.07); dot(SP.pink, p.x, p.y, (6.5 - j*1.3)*wish.z, a*(.3 - j*.08)); }
    dot(now.k > .25 ? SP.pink : q.img, now.x, now.y, (5.2 + 2.4*q.r)*wish.z*shine*(1 - .4*now.k), a*(1 - smooth(.85,1,now.k)));
  }

  // lá thư sáng dần khi bụi sáng bay vào, rồi theo nhau bay lên thành một ngôi sao
  const [lx,ly0] = wish.letter, fill = smooth(4.2 + h, got, t), ly = ly0 + bob;
  if(!wish.got && t > got){ wish.got = true; burst(lx, ly, 60, 140); }
  const fly = smooth(leave, leave + 1.6, t), e = fly*fly*(3 - 2*fly);
  const fx = lx + (wish.star.x - lx)*e + Math.sin(e*Math.PI)*W*.18, fy = ly + (wish.star.y - ly)*e;
  const flash = Math.exp(-Math.pow((t - got)*2.2, 2));
  if(fill > 0 && !wish.boom) dot(SP.white, fx, fy, (20 + 34*fill + 70*flash)*z*(1 - .5*e), .25 + .45*flash + .3*fly);
  if(fly > 0 && !wish.boom && Math.random() < .7) burst(fx, fy, 1, 30);
  if(t > leave + 1.6 && !wish.boom){ wish.boom = true; wishStars.push(wish.star); burst(wish.star.x, wish.star.y, 60, 150); }

  const say = smooth(got + .2, got + 1.2, t)*(1-out);
  if(say > 0){
    const [, by] = wish.at(120, 292), size = Math.max(24, Math.min(38, W*.072));
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = say;
    ctx.font = `600 ${size}px 'Dancing Script', cursive`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 16; ctx.fillStyle = '#ffeec2';
    ctx.fillText('Santa got your wish ✨', W/2, by + bob + (1-say)*14);
    ctx.restore();
  }
  if(t > leave + 2.4){ const done = wish.done; wish = null; $('msg').classList.remove('an'); done(); }
}
const easeR = v => 1 - Math.pow(1-v, 3);

/* ---------- Lời chúc bằng sao: "Merry Christmas" và tên người nhận ---------- */
let words = null;
function showName(done){
  const name = (toName || 'You').normalize('NFC');
  let rows;                                             // [chữ, tâm x, tâm y, cỡ chữ, bề rộng tối đa]
  if(land){                                             // cột chữ bên phải, không đè lên cây
    const x = W*.805, maxW = W*(W > H*1.3 ? .28 : .31), size = Math.min(W*.105, H*.11);
    const parts = name.split(' '), names = parts.length > 3 ? [name] : parts;
    const lines = [['Merry', size], ['Christmas', size], ...names.map(n => [n, size*1.4])];
    let y = H*.47 - lines.reduce((sum,l) => sum + l[1], 0)/2;
    rows = lines.map(([text, sz]) => { const row = [text, x, y + sz/2, sz, maxW]; y += sz; return row; });
  } else rows = [                                       // màn dọc: hai dòng phía trên cây
    ['Merry Christmas', W/2, H*.11, Math.min(W*.17, H*.085), W*.92],
    [name,              W/2, H*.22, Math.min(W*.24, H*.12),  W*.9]
  ];
  const pts = rows.flatMap(([text, x, y, size, maxW]) => textPoints(text, x, y, maxW, size, Math.max(2, Math.min(3, Math.round(size/28)))).pts);
  $('msg').classList.add('an');
  words = { t:0, done, list: pts.map(([x,y]) => ({ x, y, sx:rnd(W), sy:rnd(-H*.1, H*.6), d:rnd(.8) })) };
}
function drawName(dt){
  if(!words) return;
  const t = words.t += dt;
  ctx.globalCompositeOperation = 'lighter';
  for(const q of words.list){
    const k = smooth(q.d, q.d+1.8, t), out = smooth(6.8 + q.d*.5, 8 + q.d*.5, t);
    const x = q.sx + (q.x - q.sx)*k + out*(q.sx - q.x)*.15, y = q.sy + (q.y - q.sy)*k - out*40;
    dot(SP.white, x, y, 6.5 + 2*Math.sin(t*6 + q.d*40), 1-out);
    if(k > .9) dot(SP.pink, x, y, 10, (1-out)*.3);
  }
  if(t > 8.6){ const done = words.done; words = null; $('msg').classList.remove('an'); done(); }
}

/* ---------- Silent Night (nhạc đã thuộc về công chúng): 10 nốt đầu dành cho 10 bông tuyết ---------- */
const PITCH = { C4:261.63, D4:293.66, E4:329.63, F4:349.23, G4:392, A4:440, B4:493.88, C5:523.25, D5:587.33 };
const SONG = ('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 ' +
              'C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:4').split(' ').map(n => [PITCH[n.slice(0,2)], parseFloat(n.slice(3))]);
const BEAT = .46;
let glyphs = [];
const glyph = (x,y) => glyphs.push({ x, y, t:0, vx:rnd(40,-40), c:'♪♫♩'[Math.random()*3|0], s:rnd(34,22) });
function drawGlyphs(dt){
  ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for(let i=glyphs.length;i--;){
    const n = glyphs[i];
    if((n.t += dt) > 2.4){ glyphs.splice(i,1); continue; }
    ctx.globalAlpha = smooth(0,.2,n.t)*(1 - smooth(1.4,2.4,n.t));
    ctx.font = `${n.s}px serif`; ctx.fillStyle = '#ffe3a8';
    ctx.fillText(n.c, n.x + n.vx*n.t + Math.sin(n.t*4)*8, n.y - 70*n.t);
  }
}

/* ---------- Cây violin bằng ánh sáng ---------- */
function sample(draw, step){
  const c = document.createElement('canvas'); c.width = 200; c.height = 420;
  const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; draw(g);
  const data = g.getImageData(0,0,200,420).data, pts = [];
  for(let y=0;y<420;y+=step) for(let x=0;x<200;x+=step) if(data[(y*200+x)*4+3] > 90) pts.push([x,y]);
  return pts;
}
const body = new Path2D('M100 160C135 158 158 178 152 205C149 222 132 226 134 242C136 258 140 262 150 272C178 296 178 352 150 372C130 390 112 392 100 392C88 392 70 390 50 372C22 352 22 296 50 272C60 262 64 258 66 242C68 226 51 222 48 205C42 178 65 158 100 160Z');
const SHAPE = () => [
  { img:SP.pink,  size:8.5, a:1,   pts: sample(g => { g.lineWidth = 3.5; g.stroke(body);                                             // viền thân
      g.stroke(new Path2D('M93 160V56M107 160V56M94 160L91 248H109L106 160'));                                                       // cần đàn
      g.stroke(new Path2D('M93 56C82 46 84 24 100 24C116 24 118 44 104 46C94 47 92 34 102 34'));                                      // đầu cuộn
      g.stroke(new Path2D('M93 62H78M107 62H122M93 78H78M107 78H122')); }, 4) },
  { img:SP.white, size:6.5, a:.95, pts: sample(g => { g.lineWidth = 2;
      g.stroke(new Path2D('M95.5 58L94 322M98.5 58V322M101.5 58V322M104.5 58L106 322'));                                             // bốn dây
      g.lineWidth = 3.5; g.stroke(new Path2D('M82 300Q100 290 118 300'));                                                            // ngựa đàn
      g.stroke(new Path2D('M78 262C66 270 80 292 72 306C68 314 62 310 66 304M122 262C134 270 120 292 128 306C132 314 138 310 134 304')); // hai lỗ f
      g.stroke(new Path2D('M91 322H109L105 372H95Z')); }, 4) },
  { img:SP.pink,  size:6,   a:.3,  pts: sample(g => g.fill(body), 8) }                                                                // mặt đàn
];

let viol = null;
function playViolin(done){
  const list = [];
  for(const part of SHAPE()) for(const [x,y] of part.pts)
    list.push({ x, y, img:part.img, size:part.size, a:part.a, sx:rnd(W), sy:rnd(H*.9, -40), d:rnd(.9) });
  const file = $('violinFile'), ready = !file.error;
  viol = { t:0, list, done, i:-1, next:2.4, len:BEAT, from:2.4, file: ready ? file : null, end:0 };
  viol.end = 2.4 + (ready ? Math.min(45, isFinite(file.duration) && file.duration || 40) : SONG.reduce((sum,n) => sum + n[1], 0)*BEAT) + .4;   // phát tối đa 45 giây
  $('msg').classList.add('an');
}
function drawViolin(dt){
  if(!viol) return;
  const v = viol, t = v.t += dt;
  const k = Math.min(H*.68/400, W*.9/330), ang = -.42, co = Math.cos(ang), si = Math.sin(ang);
  const at = (x,y) => [W/2 + ((x-100)*co - (y-230)*si)*k, H*.5 + ((x-100)*si + (y-230)*co)*k];
  // tiếng đàn bị ngắt giữa chừng thì cảnh đàn đợi (tối đa 20 giây) để nghe trọn bài
  if(v.file && v.i >= 0 && !muted && v.file.paused && !v.file.ended && (v.waited || 0) < 20){ v.waited = (v.waited || 0) + dt; v.end += dt; }
  const out = smooth(v.end, v.end + 2, t), z = Math.max(.65, Math.min(1.3, k));

  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .66*smooth(0,1.2,t)*(1-out);
  ctx.fillStyle = '#0a0612'; ctx.fillRect(0,0,W,H);

  // nốt nhạc: tới lượt nào thì kéo nốt đó
  if(t >= v.next && t < v.end - .4 && (v.file || v.i < SONG.length - 1)){
    const [freq, beats] = v.file ? [0, 1.6] : SONG[v.i + 1]; v.i++;
    v.from = v.next; v.len = beats*BEAT; v.next += v.len;
    if(v.i === 0){
      toast(v.file ? 'Last Christmas 🎻' : 'Silent Night 🎻', 5000);
      if(v.file && !muted){ v.file.muted = false; v.file.currentTime = 0; v.file.play().catch(() => toast('Tap the screen to hear the violin 🎻', 5000)); }
    }
    if(!v.file) violinNote(freq, v.len);
    const [bx,by] = at(100, 290); glyph(bx, by); burst(bx, by, 7, 90);
  }

  ctx.globalCompositeOperation = 'lighter';
  for(const q of v.list){
    const g = smooth(q.d, q.d + 1.4, t), [x,y] = at(q.x, q.y);
    const px = q.sx + (x - q.sx)*g + out*(q.sx - x)*.25, py = q.sy + (y - q.sy)*g - out*(80 + q.d*120);
    dot(q.img, px, py, q.size*z*(1 + .18*Math.sin(t*3 + q.d*30)), q.a*smooth(0,.5,t - q.d*.3)*(1-out));
  }
  // cây vĩ kéo qua lại, mỗi nốt đổi chiều một lần
  const playing = v.i >= 0, p = playing ? Math.min(1, (t - v.from)/v.len) : .5;
  const off = playing ? (v.i % 2 ? 1 : -1)*(p*2 - 1)*52 : -52, show = smooth(1.6, 2.4, t)*(1-out);
  for(let x=-132;x<=132;x+=5){
    const [hx,hy] = at(100 + x + off, 284), [wx,wy] = at(100 + x + off, 272 - Math.cos(x/132*Math.PI/2)*5);
    dot(SP.white, hx, hy, 6*z, show); dot(SP.pink, wx, wy, 7.5*z, show*.9);
  }
  for(let y=270;y<=286;y+=4){ const [fx,fy] = at(232 + off, y); dot(SP.pink, fx, fy, 9*z, show); }

  if(t > v.end + 2.1){ const done = v.done; endViolin(); done(); }
}
window.giuDan = () => {
  const f = viol && viol.file;
  if(f && viol.i >= 0 && !muted && f.paused && !f.ended && viol.t < viol.end){ f.muted = false; f.play().catch(() => {}); }
};
function endViolin(){
  if(!viol) return;
  if(viol.file) viol.file.pause();
  viol = null; $('msg').classList.remove('an'); holdMusic(false);
}

/* ---------- Nhặt 10 bông tuyết: tuyết rơi xuống và nằm lại, chạm hoặc vuốt để nhặt ---------- */
let game = null, pressing = false;
function startGame(done){ game = { got:0, next:0, flakes:[], flying:[], done }; $('msg').classList.add('an'); $('hud').style.display = 'block'; holdMusic(true);
  const file = $('violinFile');                    // đang ở trong cú chạm mũi tên: điện thoại mới cho phát file về sau
  if(!file.error){ file.muted = true; file.play().then(() => { if(!viol) file.pause(); file.muted = false; }).catch(() => { file.muted = false; }); }
}
function endGame(){ game = null; $('hud').style.display = 'none'; $('msg').classList.remove('an'); }
function pick(x,y){
  if(!game) return;
  for(let i=game.flakes.length;i--;){
    const f = game.flakes[i];
    if(Math.hypot(x-f.x, y-f.y) > f.r + 28) continue;
    game.flakes.splice(i,1); game.got++;
    game.flying.push({ x:f.x, y:f.y, r:f.r, a:f.a, k:0 });
    burst(f.x, f.y, 16, 130); glyph(f.x, f.y);
    if(game.got <= 10) violinNote(SONG[game.got - 1][0], .65);   // mỗi bông một nốt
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
  $('hud').textContent = `❄️ Catch a flake, hear a note: ${Math.min(10, game.got)}/10`;
  if(game.got >= 10 && !game.flying.length){ const done = game.done; endGame(); playViolin(done); }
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
const stepWish = () => arrow(1, 'Make a wish', () => {
  input.value = ''; input.placeholder = 'Write your wish here...'; bar.classList.add('show');
  onWish = text => sendWish(text, () => after(1.2, stepName));
});
const stepName = () => arrow(2, 'Look up', () => showName(() => after(.6, stepGame)));
const stepGame = () => arrow(3, 'Catch the snow', () => startGame(() => { fireworks(5); after(1.6, stepGift); }));
const stepGift = () => arrow(4, 'Open your surprise', () => {
  const g = GIFTS[Math.random()*3|0];
  surprise.querySelector('h3').textContent = `${g.icon} ${g.title}`; surprise.querySelector('p').textContent = g.text;
  surprise.classList.add('show'); fireworks(8); meteorWave();
  after(2.5, () => arrow(4, g.ok, () => { surprise.classList.remove('show'); fireworks(10); after(3, finale); }));
});
function finale(){
  $('msg').classList.add('an'); $('finale').classList.add('show');
  [['f1',300,2600],['f2',2700,2600],['f3',5200,1600]].forEach(([id,delay,duration]) =>
    writing.push($(id).animate([{clipPath:'inset(-60% 100% -60% -20%)'},{clipPath:'inset(-60% -20% -60% -20%)'}], {duration, delay, fill:'both'})));
  $('save').classList.add('show'); writing.push($('save').animate([{opacity:0},{opacity:1}], {duration:800, delay:6600, fill:'both'}));
  fireworks(12); meteorWave();
  after(5, () => fireworks(6));
}

/* ---------- Lưu thiệp thành ảnh ---------- */
function saveCard(){
  const q = DPR, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W*q; c.height = H*q;
  if(gl) gl.drawArrays(gl.POINTS, 0, COUNT);                    // chụp ngay sau khi vẽ lại
  g.fillStyle = '#0d0816'; g.fillRect(0,0,c.width,c.height);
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
  drawWish(dt); drawName(dt); drawGame(dt); drawViolin(dt); drawGlyphs(dt);
  for(let i=queue.length;i--;) if(T >= queue[i].at){ const [job] = queue.splice(i,1); job.fn(); }
  if(!started && T >= AT.write + 15){ started = true; stepWish(); }   // đợi lời chúc viết xong
};
window.xoaThem = () => {
  round++; onNext = onWish = null; input.blur(); for(const el of [next, bar, surprise]) el.classList.remove('show');
  if(game) endGame();
  endViolin(); $('violinFile').pause(); holdMusic(false); glyphs = [];
  queue = []; wish = words = null; wishStars = []; spin = vel = 0; started = false;
  $('msg').classList.remove('an'); $('finale').classList.remove('show'); $('save').classList.remove('show');
};
})();
