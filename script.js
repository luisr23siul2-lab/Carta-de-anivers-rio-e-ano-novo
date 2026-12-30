const $ = (id) => document.getElementById(id);
const envelopeScene = $("envelopeScene");
const seal = $("seal");
let dragging = false, startX = 0, startY = 0, moved = false, opened = false;

function openEnvelope() {
  if (opened) return;
  opened = true;
  envelopeScene.classList.add("opening");
  $("envelopeInstruction").textContent = "Sua carta está chegando...";
  seal.style.opacity = "0";
  setTimeout(() => {
    envelopeScene.classList.add("hidden");
    $("letterScene").classList.remove("hidden");
    requestAnimationFrame(() => $("letterContent").classList.add("revealing"));
    setTimeout(() => { $("noteButton").disabled = false; }, 5700);
  }, 1050);
}
seal.addEventListener("pointerdown", (e) => {
  if (opened) return;
  dragging = true; moved = false; startX = e.clientX; startY = e.clientY;
  seal.setPointerCapture(e.pointerId);
});
seal.addEventListener("pointermove", (e) => {
  if (!dragging || opened) return;
  const dx = e.clientX - startX, dy = e.clientY - startY;
  if (Math.hypot(dx,dy) > 14) moved = true;
  seal.style.translate = `${Math.max(-70,Math.min(70,dx))}px ${Math.max(-70,Math.min(70,dy))}px`;
});
seal.addEventListener("pointerup", () => {
  if (!dragging) return;
  dragging = false;
  if (moved) openEnvelope();
  else seal.style.translate = "";
});
seal.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openEnvelope(); });

$("noteButton").addEventListener("click", () => {
  $("letterScene").classList.add("hidden");
  $("memoriesScene").classList.remove("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
});

const photos = [
  {src:"fotos/foto1.jpg", message:"Algumas pessoas deixam lembranças que o tempo não apaga."},
  {src:"fotos/foto2.jpg", message:"A distância muda a rotina, mas não diminui o carinho."},
  {src:"fotos/foto3.jpg", message:"E você sempre terá um lugar especial nas minhas lembranças."}
];
let photoIndex = 0;
let photoRevealed = false;
const activePhoto = $("activePhoto");
function renderPhoto() {
  const item = photos[photoIndex];
  const img = $("photoImage");
  img.style.display = "block";
  img.src = item.src;
  img.alt = `Fotografia ${photoIndex+1} de uma lembrança especial`;
  img.onerror = () => { img.style.display="none"; img.nextElementSibling.style.display="grid"; };
  img.onload = () => { img.style.display="block"; img.nextElementSibling.style.display="none"; };
  $("backMessage").textContent = item.message;
  $("photoCount").textContent = `${photoIndex+1} de 3`;
  activePhoto.classList.remove("flipped");
  photoRevealed = false;
  $("nextPhoto").disabled = true;
  $("nextPhoto").textContent = photoIndex === 2 ? "✧" : "→";
  $("tapHint").textContent = "Toque na Polaroid para virar";
}
activePhoto.addEventListener("click", () => {
  if (!photoRevealed) {
    activePhoto.classList.add("flipped");
    photoRevealed = true;
    $("nextPhoto").disabled = false;
    $("tapHint").textContent = photoIndex === 2 ? "Mensagem revelada. Toque na estrela para finalizar." : "Mensagem revelada. Você pode seguir para a próxima fotografia.";
  }
});
$("nextPhoto").addEventListener("click", () => {
  if (!photoRevealed) return;
  if (photoIndex < 2) {
    photoIndex++;
    renderPhoto();
  } else {
    $("memoriesScene").classList.add("hidden");
    $("finaleScene").classList.remove("hidden");
    window.scrollTo({top:0,behavior:"smooth"});
    startFireworks();
  }
});

function startFireworks() {
  const canvas = $("fireworks"), ctx = canvas.getContext("2d");
  let w, h, stars = [], running = true;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w*dpr; canvas.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize(); window.addEventListener("resize", resize);
  function makeStar() {
    const x = 35 + Math.random()*(w-70), y = h + 10;
    const targetY = h*(.18 + Math.random()*.43);
    stars.push({x,y,targetY,vy:-(2.4+Math.random()*1.6),phase:"up",life:0,rotation:Math.random(),size:8+Math.random()*8,alpha:1,twinkle:Math.random()*6});
  }
  function drawStar(s) {
    ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(s.rotation);
    ctx.beginPath();
    for(let i=0;i<10;i++) {
      const r = i%2===0 ? s.size : s.size*.48;
      const a = -Math.PI/2 + i*Math.PI/5;
      const x = Math.cos(a)*r, y = Math.sin(a)*r;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath(); ctx.strokeStyle=`rgba(197,161,108,${s.alpha})`; ctx.lineWidth=1.8;
    ctx.shadowColor="#e4c58d"; ctx.shadowBlur=13; ctx.stroke(); ctx.restore();
  }
  let frame=0;
  function animate() {
    if(!running) return;
    ctx.clearRect(0,0,w,h);
    frame++;
    if(frame%34===0 && stars.length<18) makeStar();
    stars.forEach(s=>{
      if(s.phase==="up") { s.y+=s.vy; s.rotation+=.018; if(s.y<=s.targetY){s.phase="spark";s.life=0;} }
      else { s.life++; s.alpha=Math.max(0,1-s.life/70); s.size+=.025; s.rotation+=.008; }
      drawStar(s);
    });
    stars=stars.filter(s=>s.alpha>0 && s.y>-30);
    requestAnimationFrame(animate);
  }
  animate();
  setTimeout(()=>{running=false;}, 30000);
}
renderPhoto();
