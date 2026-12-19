const screens = document.querySelectorAll('.screen');
function show(id) { screens.forEach(screen => screen.classList.toggle('active', screen.id === id)); window.scrollTo(0, 0); }
const form = document.getElementById('unlock-form');
document.getElementById('password').addEventListener('input', () => { document.getElementById('error').textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const word = document.getElementById('password').value.trim().toLocaleLowerCase('ru-RU').replace(/[kot]/g, letter => ({ k: 'к', o: 'о', t: 'т' })[letter]);
  if (word !== 'кот') { document.getElementById('error').textContent = 'Попробуй ещё раз ♡'; form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); return; }
  document.getElementById('error').textContent = '';
  const envelopeScreen = document.getElementById('envelope-screen');
  envelopeScreen.classList.remove('opening-envelope');
  document.getElementById('open-envelope').disabled = false;
  document.querySelector('.opening').textContent = 'для тебя письмо';
  show('envelope-screen');
});

document.getElementById('open-envelope').addEventListener('click', event => {
  event.currentTarget.disabled = true;
  document.getElementById('envelope-screen').classList.add('opening-envelope');
  document.querySelector('.opening').textContent = 'открываю...';
  setTimeout(() => show('letter-screen'), 1150);
});

// A small universe of the same message, written in many languages.
const phrases = ['Я тебя люблю','I love you','Je t’aime','Te amo','Ich liebe dich','Ti amo','Eu te amo','愛してる','사랑해','我爱你','أحبك','मैं तुमसे प्यार करता हूँ','Seni seviyorum','Σε αγαπώ','Ik hou van jou','Jag älskar dig','Jeg elsker deg','Rakastan sinua','Ma armastan sind','Es tevi mīlu','Aš tave myliu','Kocham cię','Miluji tě','Ľúbim ťa','Szeretlek','Te iubesc','Обичам те','Волим те','Я тебе кохаю','Я цябе кахаю','მიყვარხარ','Ես քեզ սիրում եմ','אני אוהב אותך','دوستت دارم','من دوستت دارم','Të dua','Volim te','Ljubim te','Ek is lief vir jou','Nakupenda','Mahal kita','Aku cinta kamu','Saya sayang awak','Tôi yêu bạn','ฉันรักคุณ','ខ្ញុំស្រឡាញ់អ្នក','မင်းကိုချစ်တယ်','Би чамд хайртай','Мен сені сүйемін','Мен сени сүйөм','Mən səni sevirəm','Mwen renmen ou','Mi amas vin','Tá grá agam duit','Tha gaol agam ort','Rwy’n dy garu di','Aloha au iā ʻoe','Ke a go rata','Ngiyakuthanda','Ndiyakuthanda','Mo nifẹ rẹ','Ina son ka','Te quiero','T’estimo','Quérote','Maite zaitut','Seni söýýärin','Ya tebya lyublyu'];
const canvas = document.getElementById('galaxy');
const ctx = canvas.getContext('2d');
const universe = document.getElementById('universe');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const points = Array.from({length: 3000}, (_, i) => {
  const r = Math.pow(Math.random(), .72);
  return {r, angle: i % 3 * Math.PI * 2 / 3 + r * 8 + (Math.random() - .5) * (1.25 + r), size: Math.random() * 1.3 + .2, alpha: Math.random() * .7 + .15, phase: Math.random() * 7};
});
const words = Array.from({length: 1100}, (_, i) => {
  const r = .08 + Math.pow(Math.random(), .75) * .92;
  return {r, angle: i % 3 * Math.PI * 2 / 3 + r * 8 + (Math.random() - .5) * 1.3, text: phrases[i % phrases.length], size: 3.5 + Math.random() * 3, alpha: .2 + Math.random() * .65, phase: Math.random() * Math.PI * 2};
});
let rotation = 0, zoom = 1, tilt = .38, running = false, frame = 0;
// Sample the supplied photograph and build it from tiny characters of love.
const portraitCanvas = document.getElementById('portrait');
const portraitCtx = portraitCanvas.getContext('2d');
const photo = new Image();
photo.src = 'assets/polina.jpg';
let portraitStart = 0;
let portraitTexture = null;
const tiles = Array.from({length: 28 * 28}, (_, i) => {
  const x = i % 28, y = Math.floor(i / 28);
  const radius = Math.sqrt(Math.random()) * .52;
  const angle = radius * 14 + Math.floor(Math.random() * 3) * Math.PI * 2 / 3 + (Math.random() - .5);
  return {x, y, startX: .5 + Math.cos(angle) * radius, startY: .5 + Math.sin(angle) * radius * .38, delay: Math.random() * .27};
});
photo.addEventListener('load', () => {
  const columns = 160, rows = 160, size = 640;
  const sample = document.createElement('canvas');
  sample.width = columns; sample.height = rows;
  const sampleCtx = sample.getContext('2d', {willReadFrequently:true});
  sampleCtx.drawImage(photo, 0, 0, columns, rows);
  const pixels = sampleCtx.getImageData(0, 0, columns, rows).data;
  const text = phrases.join('   ') + '   ';
  // Render the detailed text portrait once, rather than thousands of times per frame.
  portraitTexture = document.createElement('canvas');
  portraitTexture.width = size; portraitTexture.height = size;
  const texture = portraitTexture.getContext('2d');
  texture.globalAlpha = .62;
  texture.filter = 'grayscale(1) sepia(.22)';
  texture.drawImage(photo, 0, 0, size, size);
  texture.filter = 'none'; texture.globalAlpha = 1;
  texture.font = `${size / columns * 1.25}px Arial, sans-serif`;
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    const i = (y * columns + x) * 4;
    const light = (pixels[i] * .2126 + pixels[i+1] * .7152 + pixels[i+2] * .0722) / 255;
    texture.fillStyle = `rgba(255,${Math.round(184+light*65)},${Math.round(207+light*48)},${.06+light*.82})`;
    texture.fillText(text[(y * columns + x) % text.length], x * size / columns, y * size / rows);
  }
});
function drawPortrait(now) {
  if (!universe.classList.contains('revealed') || !portraitTexture) return;
  const box = portraitCanvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
  if (portraitCanvas.width !== w || portraitCanvas.height !== h) { portraitCanvas.width = w; portraitCanvas.height = h; }
  portraitCtx.setTransform(dpr,0,0,dpr,0,0);
  portraitCtx.clearRect(0,0,box.width,box.height);
  const side = Math.min(box.width, box.height) * .94, left = (box.width-side)/2, top = (box.height-side)/2;
  const progress = reducedMotion ? 1 : Math.max(0, Math.min(1, (now - portraitStart - 350) / 4800));
  if (progress >= 1) { portraitCtx.drawImage(portraitTexture, left, top, side, side); return; }
  const sourceSize = portraitTexture.width / 28, tileSize = side / 28;
  tiles.forEach(tile => {
    const local = Math.max(0, Math.min(1, (progress - tile.delay) / (1 - tile.delay)));
    if (!local) return;
    const eased = 1 - Math.pow(1 - local, 3);
    const targetX = tile.x / 28, targetY = tile.y / 28;
    portraitCtx.globalAlpha = Math.min(1, local * 3);
    portraitCtx.drawImage(portraitTexture, tile.x * sourceSize, tile.y * sourceSize, sourceSize, sourceSize,
      left + (tile.startX + (targetX - tile.startX) * eased) * side,
      top + (tile.startY + (targetY - tile.startY) * eased) * side, tileSize + .3, tileSize + .3);
  });
  portraitCtx.globalAlpha = 1;
}

function draw() {
  if (!running) return;
  const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(box.width * dpr) || canvas.height !== Math.round(box.height * dpr)) { canvas.width = box.width * dpr; canvas.height = box.height * dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,box.width,box.height);
  const cx=box.width/2, cy=box.height/2, radius=box.width*.45*zoom;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius*.8); glow.addColorStop(0,'rgba(255,205,220,.55)'); glow.addColorStop(.18,'rgba(226,116,151,.2)'); glow.addColorStop(1,'transparent'); ctx.fillStyle=glow;ctx.fillRect(0,0,box.width,box.height);
  points.forEach(p=>{const a=p.angle+rotation, x=cx+Math.cos(a)*p.r*radius, y=cy+Math.sin(a)*p.r*radius*tilt; const twinkle = reducedMotion ? 1 : .7 + .3*Math.sin(frame*.025+p.phase);ctx.fillStyle=`rgba(255,${190+Math.floor(p.r*40)},${210+Math.floor(p.r*35)},${p.alpha*(1-p.r*.35)*twinkle})`;ctx.fillRect(x,y,p.size*zoom,p.size*.65*zoom)});
  words.forEach(p=>{const a=p.angle+rotation, x=cx+Math.cos(a)*p.r*radius, y=cy+Math.sin(a)*p.r*radius*tilt; if(x < -100 || x > box.width+100 || y < -20 || y > box.height+20) return; ctx.font=`${Math.max(4,p.size*zoom)}px Georgia, serif`; const shimmer = reducedMotion ? 1 : .7 + .3 * Math.sin(frame*.015 + p.phase); ctx.fillStyle=`rgba(255, ${p.r < .35 ? 226 : 188}, ${p.r < .35 ? 235 : 207}, ${p.alpha * shimmer})`;ctx.fillText(p.text,x,y)});
  if (!reducedMotion) rotation += .0016;
  drawPortrait(performance.now());
  frame++; requestAnimationFrame(draw);
}
document.getElementById('show-galaxy').addEventListener('click',()=>{show('galaxy-screen');if(!running){running=true;draw();}});
function togglePortrait(){const revealed=universe.classList.toggle('revealed');if(revealed) { portraitStart=performance.now(); }document.getElementById('galaxy-message').style.display=revealed?'none':'block';document.getElementById('portrait-message').style.display=revealed?'block':'none';}
document.getElementById('reveal').addEventListener('click',togglePortrait);
// Pointer events support a mouse, a single finger and a two-finger pinch.
const pointers = new Map(); let previousDistance = 0, dragged = false;
function distance(){const p=[...pointers.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
universe.addEventListener('pointerdown', e=>{universe.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1) dragged=false;if(pointers.size===2) previousDistance=distance();});
universe.addEventListener('pointermove', e=>{if(!pointers.has(e.pointerId)) return;const old=pointers.get(e.pointerId);const dx=e.clientX-old.x,dy=e.clientY-old.y;if(Math.abs(dx)+Math.abs(dy)>1) dragged=true;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){rotation+=dx*.012;tilt=Math.max(.16,Math.min(.85,tilt+dy*.002));}else if(pointers.size===2){const next=distance();if(previousDistance) zoom=Math.max(.6,Math.min(3,zoom*next/previousDistance));previousDistance=next;}});
function endPointer(e){if(!pointers.has(e.pointerId)) return;pointers.delete(e.pointerId);if(pointers.size===0&&!dragged&&universe.classList.contains('revealed'))togglePortrait();previousDistance=0;}
universe.addEventListener('pointerup',endPointer);universe.addEventListener('pointercancel',endPointer);
universe.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.6,Math.min(3,zoom*Math.exp(-e.deltaY*.001)));},{passive:false});
document.getElementById('zoom-in').addEventListener('click',()=>zoom=Math.min(3,zoom*1.25));
document.getElementById('zoom-out').addEventListener('click',()=>zoom=Math.max(.6,zoom/1.25));
document.getElementById('restart').addEventListener('click',()=>{universe.classList.remove('revealed');document.getElementById('galaxy-message').style.display='block';document.getElementById('portrait-message').style.display='none';document.getElementById('password').value='';zoom=1;tilt=.38;show('lock-screen');});
document.getElementById('share').addEventListener('click',async()=>{const status=document.getElementById('share-status');try{if(navigator.share) await navigator.share({title:'Для тебя',text:'Маленькое послание для тебя ♡',url:location.href});else {await navigator.clipboard.writeText(location.href);status.textContent='Ссылка скопирована ♡';}}catch(e){if(e.name!=='AbortError') status.textContent='Не получилось поделиться ссылкой';}});
