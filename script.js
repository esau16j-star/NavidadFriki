const porId = id => document.getElementById(id);
const mapa = porId('mapa'), nota = porId('nota'), audio = porId('audio');
const botonAudio = porId('sonido'), final = porId('final');
const clave = 'ariana-navidad-2026-v2';
const pausa = matchMedia('(prefers-reduced-motion: reduce)');
const posiciones = [[48,28],[28,12],[9,28],[22,45],[11,68],[32,82],[50,62],[62,91],[82,75],[90,47],[77,21],[60,10]];
const corazon = [[50,27],[33,12],[16,18],[10,37],[21,57],[36,73],[50,90],[64,73],[79,57],[90,37],[84,18],[67,12]];
let leidas = new Set(), ultima = false, esFinal = false, revelando = false;
try {
  const guardado = JSON.parse(localStorage.getItem(clave) || '[]');
  if (Array.isArray(guardado)) leidas = new Set(guardado.filter(i => Number.isInteger(i) && i>=0 && i<12));
} catch {}
function guardar(){
  try {localStorage.setItem(clave, JSON.stringify([...leidas]))} catch {}
}

// El primer intento de reproducción ocurre al pulsar el regalo.
audio.volume = .38;
function mostrarSonido(){
  botonAudio.hidden = Boolean(audio.error);
  const activo = !audio.paused;
  botonAudio.classList.toggle('sonando',activo);
  porId('estado').textContent = activo ? 'Pausar' : 'Reproducir';
  botonAudio.setAttribute('aria-label',porId('estado').textContent+' música');
}
function reproducir(){
  if (!audio.error) audio.play().catch(()=>{if(audio.readyState || !audio.error)mostrarSonido()});
}
['loadedmetadata','play','pause','error'].forEach(e=>audio.addEventListener(e,mostrarSonido));
if(audio.readyState) mostrarSonido();
botonAudio.onclick = ()=>audio.paused ? reproducir() : audio.pause();
let iniciado = false;
const reiniciar=porId('reiniciar');
reiniciar.hidden=leidas.size===0;
reiniciar.onclick=()=>{
  if (!confirm('¿Quieres volver a descubrir las doce estrellas desde el inicio?')) return;
  leidas.clear();guardar();
  mapa.classList.remove('completo');
  botones.forEach((b,i)=>ubicar(b,posiciones[i]));
  final.hidden=true;reiniciar.hidden=true;
  porId('abrir').focus();
};
porId('abrir').onclick = ()=>{
  reiniciar.hidden=true;
  if (!iniciado) reproducir();
  iniciado=true;
  porId('inicio').hidden=true;porId('juego').hidden=false;
  porId('titulo').focus({preventScroll:true});
  actualizar();
  if(leidas.size===12)revelar(false);
};
porId('volver').onclick=()=>{
  if(revelando)return;
  reiniciar.hidden=leidas.size===0;
  porId('juego').hidden=true;porId('inicio').hidden=false;
  porId('abrir').focus({preventScroll:true});
};
function ubicar(b,p){b.style.left=p[0]+'%';b.style.top=p[1]+'%'}
const botones=posiciones.map((p,i)=>{
  const b=document.createElement('button');
  b.className='luz';b.type='button';ubicar(b,p);b.style.setProperty('--t',(-i*.4)+'s');
  b.onclick=()=>{
    if(revelando)return;
    ultima=!leidas.has(i) && leidas.size===11;
    leidas.add(i);guardar();actualizar();
    abrirNota(i);
  };
  mapa.append(b);return b;
});
function actualizar(){
  botones.forEach((b,i)=>{
    b.classList.toggle('leida',leidas.has(i));
    b.setAttribute('aria-label','Estrella '+(i+1)+(leidas.has(i)?', volver a leer':', abrir'));
  });
  porId('progreso').textContent = leidas.size===12 ? '12 de 12 · Nuestro cielo' :
    'Toca una estrella · '+leidas.size+' de 12';
  dibujarLineas();
}
function dibujarLineas(){
  const lienzo=porId('trazo'), c=lienzo.getContext('2d');
  const ancho=mapa.clientWidth, alto=mapa.clientHeight;
  const d=Math.min(devicePixelRatio||1,2);
  lienzo.width=ancho*d;lienzo.height=alto*d;
  c.setTransform(d,0,0,d,0,0);
  if(!ancho)return;
  c.lineWidth=1.35;c.strokeStyle='#ffde9ecc';c.shadowBlur=8;c.shadowColor='#fdbe63';
  const puntos=botones.map(b=>[b.offsetLeft,b.offsetTop]);
  for(let i=0;i<12;i++){
    const j=(i+1)%12;
    if(!leidas.has(i)||!leidas.has(j))continue;
    c.beginPath();c.moveTo(...puntos[i]);c.lineTo(...puntos[j]);c.stroke();
  }
}
new ResizeObserver(dibujarLineas).observe(mapa);
function abrirNota(i){
  esFinal=i===-1;
  const [titulo,texto]=esFinal ? despedida : mensajes[i];
  porId('numero').textContent=esFinal?'De John para ti':'Estrella '+String(i+1).padStart(2,'0');
  porId('asunto').textContent=titulo;porId('texto').textContent=texto;
  porId('autor').hidden=!esFinal;
  porId('seguir').textContent=esFinal?'Volver a nuestro cielo':ultima?'Juntar las estrellas':'Volver al cielo';
  nota.showModal();nota.scrollTop=0;
}
porId('seguir').onclick=()=>nota.close();
nota.querySelector('.cerrar').onclick=()=>nota.close();
nota.onclick=e=>{if(e.target===nota)nota.close()};
nota.onclose=()=>{
  if(ultima){ultima=false;revelar(true)}
  else if(esFinal) window.celebrar();
};
function revelar(animar){
  const tiempo=animar&&!pausa.matches?1700:0;
  revelando=true;
  mapa.classList.add('completo');
  botones.forEach((b,i)=>ubicar(b,corazon[i]));
  const inicio=performance.now();
  function paso(t){
    dibujarLineas();
    if(t-inicio<tiempo){requestAnimationFrame(paso);return}
    revelando=false;final.hidden=false;
    if(animar){window.celebrar();final.focus({preventScroll:true})}
  }
  requestAnimationFrame(paso);
}
final.onclick=()=>abrirNota(-1);

