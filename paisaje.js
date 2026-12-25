// Postal dibujada en el navegador. La ilustración se pinta solo al cambiar el tamaño.
(() => {
  const fondo = document.querySelector('#paisaje'), frente = document.querySelector('#nieve');
  const c = fondo.getContext('2d'), a = frente.getContext('2d');
  const tau = Math.PI * 2, sin = Math.sin;
  let w,h,semilla,brillos=[],copos=[],destellos=[],anterior=0;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const color = lista => lista[Math.floor(azar()*lista.length)];
  const luces = ['#ffcf79','#ff6854','#f9e4a0','#ffb746','#fff7cd'];
  function punto(x,y,r,tono,ctx=c){
    ctx.fillStyle=tono;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function aura(x,y,r,tono,ctx=c){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tono);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function degradado(y1,y2,tonos){
    const g=c.createLinearGradient(0,y1,0,y2);
    tonos.forEach((t,i)=>g.addColorStop(i/(tonos.length-1),t));return g;
  }
  function forma(tono,xy){
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fillStyle=tono;c.fill();
  }
  function raya(x,y,X,Y,tono,d){
    c.strokeStyle=tono;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function luz(x,y,r,t){
    aura(x,y,r*7,t+'77');punto(x,y,r,t);punto(x,y,r*.47,'#fff9d9');
  }
  function pino(x,y,alto,tono,nieve=false,adornos=false){
    c.save();c.translate(x,y);c.scale(alto/100,alto/100);
    c.fillStyle=tono;c.fillRect(-1.6,-87,3.2,87);
    const ancho=adornos?34:22+azar()*9;
    for(let i=10;i>=0;i--){
      const base=-88+i*7.8, radio=ancho*(.20+.08*i);
      const punta=i===0?-100:base-19;
      const ramas=[0,punta];
      for(let j=-10;j<=10;j++){
        const t=j/10;ramas.push(t*radio*(.9+azar()*.19),base-6+Math.abs(t)*5+azar()*3.4);
      }
      forma(tono,ramas);
      if(nieve){
        for(let lado of [-1,1]){
          const x0=lado*radio;
          forma('#537da3',[0,punta+2,x0,base-1,.65*x0,base-3,.5*x0,base-2,.18*x0,base-8,0,base-7]);
          forma('#b1cfe4',[0,punta+2,x0*.94,base-2,x0*.7,base-4,x0*.5,base-6-azar()*3,0,punta+5]);
        }
      }
    }
    if(adornos){
      for(let k=0;k<6;k++){
        const b=-83+12*k,r=6+k*4.4;
        for(let j=0;j<=k*2+3;j++){
          const t=j/(k*2+3)*2-1;
          luz(t*r,b+5*(1-t*t),1.02,color(luces));
        }
      }
      for(let i=0;i<22;i++){
        const yy=azar()*66+16,xx=(azar()-.5)*yy*.57;
        punto(xx,yy-100,1.65,i%2?'#c7363d':'#ecb253');punto(xx-.5,yy-100.6,.5,'#ffffcb');
      }
      aura(0,-101,17,'#ffcc67aa');
      const estrella=[];
      for(let i=0;i<10;i++){
        const ang=i*tau/10-Math.PI/2,r=i%2?3:6.7;
        estrella.push(Math.cos(ang)*r,-101+sin(ang)*r);
      }
      forma('#fff1a3',estrella);
    }
    c.restore();
  }
  function casa(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    aura(2,-31,114,'#ffb3634d');
    for(let i=0;i<15;i++)aura(31+sin(i*.42)*5+i*1.5,-82-i*3,6+i*.7,'#ffefe22b');
    c.fillStyle='#392439';c.fillRect(25,-88,12,39);
    c.fillStyle='#d9e8f0';c.fillRect(23,-89,16,4);
    forma('#733b30',[-67,0,-67,-40,-31,-77,6,-38,6,0]);
    c.fillStyle='#49283a';c.fillRect(3,-39,61,39);
    for(let k=0;k<8;k++)raya(-67,-k*5,64,-k*5,'#301e32',1.3);
    forma('#283856',[-31,-80,31,-80,75,-36,5,-36]);
    forma('#b9d3ee',[-31,-82,32,-82,76,-40,6,-40]);
    forma('#e6f1fa',[-31,-82,33,-82,36,-78,-31,-78,-74,-35,-79,-36]);
    raya(-31,-81,8,-38,'#f7f4e9',6);
    for(let i=0;i<18;i++)luz(6+i*4,-36,1,color(luces));
    for(let i=-10;i<=10;i++)luz(-31+i*3.7,-75+Math.abs(i)*3.9,1,color(luces));
    function ventana(x,y,b,d){
      aura(x+b/2,y+d/2,d*1.7,'#ffad4380');
      c.fillStyle='#362331';c.fillRect(x-2,y-2,b+4,d+4);
      c.fillStyle=degradado(y,y+d,['#fff7b5','#f58e38']);c.fillRect(x,y,b,d);
      raya(x+b/2,y,x+b/2,y+d,'#873f23',1.4);raya(x,y+d/2,x+b,y+d/2,'#873f23',1.3);
      raya(x-2,y+d+1,x+b+2,y+d+1,'#e2eef6',2);
    }
    ventana(-37,-56,12,13);ventana(-59,-27,14,16);ventana(-18,-27,14,16);
    ventana(13,-27,15,15);ventana(40,-27,15,15);
    c.fillStyle='#291f2b';c.fillRect(-40,-29,18,29);ventana(-36,-25,10,11);
    punto(-25,-9,1,'#ffd796');c.restore();
  }
  function guirnalda(){
    // Dos ramas con bombillas de vidrio y esferas rojas.
    const alcance=Math.min(w*.34,h*.54), alto=Math.min(h*.15,alcance*.43);
    for(const lado of [1,-1]){
      c.save();if(lado<0){c.translate(w,0);c.scale(-1,1)}
      function curva(t){return alto*(.56+.42*sin(t*3.5)-.7*t)}
      for(let i=0;i<100;i++){
        const t=i/100,x=t*alcance,y=curva(t);
        raya(x,y,x+alcance/100,curva(t+.01),'#08151e',2);
        for(let j=0;j<5;j++){
          const xx=x+azar()*18-9,yy=y-azar()*34;
          const r=10+azar()*20;
          raya(xx,yy,xx-r*.75,yy+r*(azar()-.5),color(['#174044','#0e2e32','#0c242c','#345352']),1.4);
        }
      }
      const n=Math.max(5,Math.round(alcance/34));
      for(let i=0;i<n;i++){
        const t=(i+.26)/n,x=t*alcance,y=curva(t);
        raya(x,y-3,x,y+6,'#3c372b',2);
        luz(x,y+7,2.4+azar()*1.3,color(luces));
      }
      for(const t of [.14,.6]){
        const x=t*alcance,y=curva(t),r=Math.min(w*.024,16)*(t<.4?1:.77),Y=y+r*(lado===1?3.4:2.8);
        raya(x,y,x,Y,'#d1aa64',.8);c.fillStyle='#c78d41';c.fillRect(x-r*.28,Y-r-3,r*.56,5);
        const g=c.createRadialGradient(x-r*.35,Y-r*.42,1,x,Y,r);
        g.addColorStop(0,'#ffb99a');g.addColorStop(.35,'#e24748');g.addColorStop(1,'#630f26');
        punto(x,Y,r,g);punto(x-r*.33,Y-r*.43,r*.13,'#ffefc4');
      }
      c.restore();
    }
  }
  function dibujar(){
    w=fondo.clientWidth;h=fondo.clientHeight;
    const d=Math.min(devicePixelRatio||1,2);
    for(const lienzo of [fondo,frente]){
      lienzo.width=w*d;lienzo.height=h*d;lienzo.getContext('2d').setTransform(d,0,0,d,0,0);
    }
    semilla=141225;
    c.fillStyle=degradado(0,h*.9,['#030e24','#0a2340','#153d63','#416990','#d59fa2']);c.fillRect(0,0,w,h);
    aura(w*.5,h*.36,h*.57,'#041835b5');
    aura(w*.12,h*.39,h*.42,'#087a8930');
    for(let i=0;i<w*h/630;i++){
      const x=azar()*w,y=azar()*h*.85;
      c.globalAlpha=.13+azar()*.57;punto(x,y,.24+azar()*.88,'#f9f9ff');
    }
    c.globalAlpha=1;
    const escala=Math.min(w/410,h/810,1.6);
    const base=h*.914;
    for(let k=0;k<3;k++){
      const tono=['#52658a','#314e75','#1b395c'][k];
      const linea=[0,h];
      for(let x=0;x<=w+3;x+=3){
        const t=x/w,yy=h*(.746+.045*k+.041*sin(t*16+1.6*k)+.032*sin(t*7+4*k)+.01*sin(t*44))+azar()*3;
        linea.push(x,yy);
      }
      forma(tono,linea.concat([w,h]));
    }
    for(let j=0;j<2;j++){
      for(let x=-5;x<w+12;x+=4+azar()*6){
        const y=h*(.876+j*.035+.018*sin(x/65));
        pino(x,y,(.033+azar()*.067)*h,j?'#09213b':'#173353');
      }
    }
    c.fillStyle=degradado(.875*h,h,['#9ab7d7','#54759b','#284971']);
    c.beginPath();c.moveTo(0,h*.88);c.quadraticCurveTo(w*.46,h*.93,w,h*.86);c.lineTo(w,h);c.lineTo(0,h);c.fill();
    const tx=w*.72,cx=w*.36;
    for(let i=0;i<13;i++)pino(azar()*w,base,(35+azar()*68)*escala,'#143152',true);
    casa(cx,base,escala*.86);
    for(let i=0;i<25;i++){
      const p=i/25;
      aura(cx-26*escala+sin(p*5)*22,base+p*h*.084,(5+p*11)*escala,'#ffc88342');
    }
    pino(tx,base+9,156*escala,'#0b353c',true,true);
    c.fillStyle=degradado(h*.925,h,['#90afd5','#486997']);
    c.beginPath();c.moveTo(0,h*.92);c.bezierCurveTo(.25*w,h*1.01,.68*w,h*.887,w,h*.933);c.lineTo(w,h);c.lineTo(0,h);c.fill();
    for(const lado of [0,1]){
      for(let i=0;i<7;i++){
        const t=i/6;
        pino(w*(lado?1-t*.134:t*.134),h*(1.02-azar()*.063),escala*(140+azar()*123)*(1-t*.65),'#071f34',true);
      }
    }
    guirnalda();
    brillos=Array.from({length:48},()=>[azar()*w,azar()*h*.76,azar()*6]);
    copos=Array.from({length:Math.min(190,w*h/3500)},()=>[azar()*w,azar()*h,.35+azar()*1.35,azar()*6]);
    mover(0);
  }
  function mover(t){
    a.clearRect(0,0,w,h);
    for(const [x,y,f] of brillos){
      a.globalAlpha=.35+.32*sin(f+t*1.3);punto(x,y,1.13,'#fff4d2',a);
    }
    for(const [x,y,r,f] of copos){
      a.globalAlpha=.21+r*.23;
      punto(x+sin(t*.45+f)*14,(y+t*(10+13*r))%h,r,'#f7f8ff',a);
    }
    destellos=destellos.filter(p=>t-p.t<2.3);
    for(const p of destellos){
      const vida=t-p.t;if(vida<0)continue;
      a.globalAlpha=1-vida/2.3;
      punto(p.x+p.vx*vida,p.y+p.vy*vida+32*vida*vida,1.7,p.tono,a);
    }
    a.globalAlpha=1;
  }
  window.celebrar=()=>{
    if(quieto.matches)return;
    for(let j=0;j<5;j++){
      const x=w*(.1+azar()*.8),y=h*(.18+azar()*.37);
      for(let i=0;i<60;i++){
        const f=tau*i/60,v=30+azar()*77;
        destellos.push({x,y,t:performance.now()/1000+.36*j,vx:Math.cos(f)*v,vy:sin(f)*v,tono:color(luces)});
      }
    }
  };
  function cuadro(ms){
    if(quieto.matches)return;
    if(ms-anterior>32){mover(ms/1000);anterior=ms}
    requestAnimationFrame(cuadro);
  }
  dibujar();
  new ResizeObserver(dibujar).observe(fondo);
  quieto.addEventListener('change',()=>{mover(0);if(!quieto.matches)requestAnimationFrame(cuadro)});
  requestAnimationFrame(cuadro);
})();
