const envelope = document.getElementById('envelope');
const screen = document.getElementById('envelopeScreen');
const content = document.getElementById('siteContent');
const musicBtn = document.getElementById('musicBtn');
const bgMusic = document.getElementById('bgMusic');

let fallbackAudioCtx;
let fallbackGain;
let musicTimer;
let fallbackPlaying = false;
let fileMusicPlaying = false;

function playNote(freq, start, duration, gainValue){
  if(!fallbackAudioCtx || !fallbackGain) return;
  const osc = fallbackAudioCtx.createOscillator();
  const gain = fallbackAudioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(fallbackGain);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}
function startFallbackMusic(){
  if(fallbackPlaying) return;
  fallbackAudioCtx = fallbackAudioCtx || new (window.AudioContext || window.webkitAudioContext)();
  fallbackGain = fallbackGain || fallbackAudioCtx.createGain();
  fallbackGain.gain.value = 0.1;
  fallbackGain.connect(fallbackAudioCtx.destination);
  fallbackPlaying = true;
  const melody = [349.23,392,440,523.25,493.88,440,392,349.23];
  let step = 0;
  function loop(){
    if(!fallbackPlaying) return;
    const now = fallbackAudioCtx.currentTime;
    for(let i=0;i<8;i++){
      playNote(melody[(step+i)%melody.length], now + i*0.42, 0.36, 0.14);
      playNote(melody[(step+i)%melody.length]/2, now + i*0.42, 0.5, 0.065);
    }
    step = (step + 1) % melody.length;
    musicTimer = setTimeout(loop, 3300);
  }
  loop();
}
function stopFallbackMusic(){fallbackPlaying = false;clearTimeout(musicTimer)}
async function startMusic(){
  musicBtn.classList.add('playing');
  if(bgMusic && bgMusic.getAttribute('src')){
    try{bgMusic.volume = 0.62;await bgMusic.play();fileMusicPlaying = true;stopFallbackMusic();return}catch(error){fileMusicPlaying = false}
  }
  startFallbackMusic();
}
function stopMusic(){musicBtn.classList.remove('playing');if(bgMusic){bgMusic.pause();fileMusicPlaying=false}stopFallbackMusic()}
musicBtn.addEventListener('click',()=>{if(fileMusicPlaying||fallbackPlaying) stopMusic(); else startMusic()});
envelope.addEventListener('click',()=>{startMusic();envelope.classList.add('open');setTimeout(()=>envelope.classList.add('hide'),1350);setTimeout(()=>{screen.classList.add('opened');content.classList.add('visible');document.body.style.overflowY='auto';document.body.style.overflowX='hidden'},2050)});

const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting) entry.target.classList.add('show')})},{threshold:.14});
reveals.forEach(el=>observer.observe(el));

function updateCountdown(){
  const now = new Date();
  const target = new Date(2026,6,29,20,0,0);
  const diff = Math.max(0,target - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;
  document.getElementById('days').textContent = String(d).padStart(2,'0');
  document.getElementById('hours').textContent = String(h).padStart(2,'0');
  document.getElementById('minutes').textContent = String(m).padStart(2,'0');
  document.getElementById('seconds').textContent = String(s).padStart(2,'0');
}
updateCountdown();setInterval(updateCountdown,1000);

const canvas = document.getElementById('petals');
const ctx = canvas.getContext('2d');
let particles = [];
function resize(){
  canvas.width = window.innerWidth;canvas.height = window.innerHeight;
  particles = Array.from({length:Math.min(42,Math.floor(window.innerWidth/10))},()=>({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:1.5+Math.random()*3.5,vy:.35+Math.random()*.9,vx:-.25+Math.random()*.5,spin:Math.random()*Math.PI}));
}
function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p=>{p.y+=p.vy;p.x+=p.vx+Math.sin(p.spin)*.28;p.spin+=.023;if(p.y>canvas.height+10){p.y=-10;p.x=Math.random()*canvas.width}ctx.fillStyle='rgba(242,211,125,.42)';ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*1.35,p.r,Math.sin(p.spin),0,Math.PI*2);ctx.fill()});
  requestAnimationFrame(draw);
}
window.addEventListener('resize',resize);resize();draw();
