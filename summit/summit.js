const $=s=>document.querySelector(s), view=$('#view'), ctx=view.getContext('2d');
const device=matchMedia('(prefers-color-scheme:dark)'), still=matchMedia('(prefers-reduced-motion:reduce)');
const map=document.createElement('canvas'), circumference=4800;
map.width=circumference*2; map.height=1600;
const terrain=map.getContext('2d');
terrain.scale(2,2);
let c=ctx,W,H,S,snow,seed,angle=0,target=0,flag=0,lens=false,zoom=3,pan=0,level=430,pose=-Infinity;
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function paint(d,fill,line,width=1){
 const path=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(path)}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(path)}
}
function dot(x,y,r,color,ry=r){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill()
}
function gradient(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.startsWith('#')?color.slice(0,7)+'00':'#ffffff00');dot(x,y,r,g)
}
function at(x,y,s,draw){c.save();c.translate(x,y);c.scale(s,s);draw();c.restore()}
function text(str,x,y,font,color){c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(str,x,y)}
function ridge(x,k){
 const a=x*tau/circumference;
 return 393+54*k+31*sin(a*4+k*2)+23*sin(a*9+k)+14*sin(a*16+2*k)+6*sin(a*42+k)+2*sin(a*123)+sin(a*345)
}
function build(){
 let pref;try{pref=localStorage.getItem('portfolio-theme')}catch{}
 snow=['snow','golden','light'].includes(pref)|| (pref!=='dark'&&!device.matches);
 document.body.classList.toggle('snow',snow);
 seed=142;c=terrain;
 c.fillStyle=snow?gradient(0,520,'#dceefb','#a8cae7','#fff3dc'):gradient(0,520,'#0c162d','#223956','#836d88','#eea57c');
 c.fillRect(0,0,4800,800);
 if(!snow){
  for(let i=0;i<2600;i++)dot(random()*4800,random()*390,.3+random()*1.2,'#fff7df90');
  for(let x=0;x<4800;x+=2){
   const y=245+53*sin(x*tau/600)+22*sin(x*tau/300);
   c.fillStyle=gradient(y-185,y,'#68efd300','#53f5c50a','#71ecc947','#84ffe000');
   c.fillRect(x,y-185+random()*24,2,185)
  }
 }
 for(let i=0;i<4;i++){
  const x=940+1200*i;
  glow(x,258,118,snow?'#fffbd1':'#fbeabb54');
  dot(x,258,snow?32:22,snow?'#fffce8':'#fff2c9');
 }
 const shades=snow?['#889ebc','#7091b2','#577897','#3f637e','#26445f']:['#555976','#414963','#2e4059','#23364c','#16293c'];
 for(let k=0;k<5;k++){
  const y=x=>ridge(x,k);
  let d='M0 800';
  for(let x=0;x<=4800;x+=2)d+='L'+x+' '+y(x);
  paint(d+'V800Z',shades[k]);
  for(let x=0;x<4800;x+=2){
   const top=y(x);
   if(k<3){
    const h=(snow?17:4)+random()*9+Math.max(0,390+54*k-top)*.55;
    paint('M'+x+' '+top+'l-3 4 -'+h*.7+' '+h,null,snow?'#edf7ff92':'#d0cbdf60',2.6);
   } else if(random()<.45){
    const h=4+random()*15;
    paint('M'+x+' '+(top-h)+'l-4 '+(h+4)+'h8Z',shades[k])
   }
   for(let n=0;n<2;n++){
    const v=top+random()*64;
    paint('M'+x+' '+v+'l-8 5',null,'#ffffff20',.8)
   }
  }
  if(k===3){
   for(let i=0;i<75;i++){
    const x=1690+random()*225,y=511+random()*14,h=random()*41;
    c.fillStyle='#34485d';c.fillRect(x,y-h,7,56);
    for(let j=2;j<h;j+=5)dot(x+3,y-h+j,1,'#ffcd79')
   }
   for(let i=0;i<450;i++)dot(100+random()*4500,498+random()*58,.8,'#ffdb80a8')
  }
 }
 // Cabin and deer on separate ridgelines.
 at(3020,534,1,()=>{
  paint('M-20 0V-23H22V0Z','#663f34');paint('M-27-22L0-42 29-22Z',snow?'#fff':'#251f2b');
  paint('M-13-18h10v10h-10ZM7-18h9v18H7Z','#ffc56a');glow(0,-10,35,'#ffae5066')
 });
 at(4240,510,1,()=>{
  paint('M-17-12L4-14 10-26 17-25 20-21 13-20 9-7 8 4 6 4 5-5-10-4-14 5-16 5-14-6Z','#452d29');
  paint('M12-24L7-32 7-37M9-29L3-33M14-24L16-35M16-30L21-34',null,'#452d29',1.5)
 });
 for(let i=0;i<44000;i++)dot(random()*4800,random()*800,.48,'#ffffff19');
 c=ctx;
}
function panorama(t,center,mid,scale){
 c.save();c.translate(W/2,H/2);c.scale(scale,scale);c.translate(-center,-mid);
 const start=Math.floor((center-W/2/scale)/4800);
 for(let i=start;i<=Math.floor((center+W/2/scale)/4800);i++)at(i*4800,0,1,()=>{
  c.drawImage(map,0,0,4800,800);
  if(!snow){
   c.save();c.globalAlpha=.42+.14*sin(t*.48);
   for(let j=0;j<8;j++)at(292+j*600+22*sin(t*.22),200,1,()=>{
    c.scale(1,.32);glow(0,0,220,'#68ffcb69')
   });
   c.restore()
  }
  for(let j=0;j<23;j++){
   const x=(j*211+t*3)%4800,y=450+31*sin(j*7);
   at(x,y,1,()=>{c.scale(1,.105);glow(0,0,160,snow?'#fffefa9a':'#e3deff43')})
  }
  at(716,515,1,()=>{
   paint('M-45 9Q-10-9 35 4L59 19-63 21Z',snow?'#7192ac':'#24354a');dot(0,1,28,snow?'#57728b':'#152635',4);
   paint('M-28 0L-17-17 -8 0Z','#dd7535');paint('M-20 0L-17-12 -12 0Z','#ffdb83');
   glow(4,-5,26+3*sin(t*6),'#ff9b39');paint('M0 0L5-13 9 0Z','#ffdb77');dot(4,-4,2,'white')
  });
  const plane=1550+((t*9)%600);
  at(plane,310+12*sin(t*.3),1,()=>{
   paint('M-146 7Q-98-10-54 1T-6 0',null,'#fff9',1.6);
   paint('M10 0L-1-2 -8-11 -6-2 -13-2 -17-6 -15 2 -7 2 -10 10 0 2Z','#e8955a')
  });
  if(!snow && t%17<1.6)at(330+t%17*141,79+t%17*66,1,()=>{
   c.globalAlpha=sin(t%17*Math.PI/1.6);paint('M0 0l-50-23',null,'#fff7',1);dot(0,0,1.8,'white')
  });
 });
 c.restore()
}
const ink='#172332',wood='#945532',gold='#ffcf8e';
function hotspot(id,x,y,w,h){
 const el=$('#'+id);
 Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
}
function foreground(t,age,printing=false){
 const ground=H*.815, u=Math.min(W/920,H/730), m=W<630;
 const size=m?Math.min(W/560,H/810):u;
 function object(id,fraction,dy,s,w,h,offset,draw){
  const x=fraction*W,y=ground+dy*size;
  if(!printing)hotspot(id,x,y+offset*size*s,w*size*s,h*size*s);
  at(x,y,size*s,draw)
 }
 at(W/2,ground,size,()=>{
  paint('M-3000 42L-355-6 -250 6 -140-18 -35-6 55-22 163-8 220 9 400-15 3000 52V960H-3000Z',snow?'#d9e8f2':'#26354a');
  paint('M-3000 55L-355 25 -188 52 -130 35 -90 55 10 40 164 54 283 21 399 35 3000 58V960H-3000Z',snow?'#94afc6':'#152336');
  paint('M-3000 80L-330 49 -120 90 27 69 148 86 332 48 3000 100V960H-3000Z',snow?'#597891':'#0f1928');
  for(let i=-24;i<25;i++)paint('M'+i*29+' '+(76+18*sin(i*17))+'l-18 9',null,'#ffffff28');
  if(snow)for(let j=0;j<6;j++)dot(-142+j*16,40-6*j+(j%2)*7,7,'#8eabc3',3);
 });
 object('flag',.135,8,1,114,202,-104,()=>{
  paint('M-5 0V-201H4V0Z',wood,ink,2);
  const f=sin(t*3)*6;
  paint('M3-199Q38 '+(-210+f)+' 89-185L68-167 86-147Q40 '+(-167+f)+' 3-153Z',['#e88348','#398e91','#8c5987'][flag]);
  text(['✦','❄','☾'][flag],36,-165,'27px Georgia','#ffefcc');
  paint('M-60-81L46-84 67-65 47-47-60-44Z','#9c603c','#563c33',3);
  paint('M-55-76L42-79M-55-49L39-52',null,'#deb379');
  text('11,916 ft',-3,-58,'bold 19px Georgia','#ffebbe')
 });
 object('scope',.32,12,1,108,146,-74,()=>{
  paint('M-46 0L0-97 41 0M0-92L3 1',null,ink,9);
  paint('M-46 0L0-97 41 0',null,'#b47c49',4);
  dot(0,-97,10,gold);
  c.rotate(-.28);
  paint('M-24-127H74V-96H-24Z',ink,'#aa8057',2);
  paint('M-43-119H-24V-105H-43ZM53-130H67V-92H53ZM-21-127H-13V-96H-21Z','#d49b59');
  paint('M-10-122H50',null,'#7191a8',4)
 });
 object('hiker',.50,0,1,115,140,-67,()=>{
  paint('M-92 27L-58-20 27-33 72-5 96 33Z','#344258');
  paint('M-58-20L27-33 72-5 11-9Z',snow?'#f6fcff':'#5a6373');
  let rise=age<2.6?clamp(Math.min(age,2.6-age)*3,0,1):0;
  paint('M-19 2L-22-23 7 '+(-33-rise*38)+' 25-21 30 0',null,ink,18);
  at(0,-rise*38,1,()=>{
   paint('M-30-26L-31-72Q-5-95 27-74L34-28Z','#b45935',ink,4);
   dot(-3,-92,20,ink);paint('M-26-96Q-9-137 17-104L22-95Z','#754531',ink,3);
   paint('M-31-94L26-96',null,ink,7);
   paint('M-23-77L19-74 40-57 17-64-23-68Z',gold);
   paint('M-23-66L-36-42 -17-34M23-66L39-44 31-28',null,ink,10);
   if(rise>.5){
    paint('M28-62L47-78 28-95',null,ink,11);
    paint('M10-104h24v17H10Z',ink);
    if(age>.85&&age<1.12)glow(26,-98,70,'white')
   }
  })
 });
 object('camera',.80,24,.94,81,65,-31,()=>{
  paint('M-37-41H-12L-6-52H15L21-41H37V0H-37Z','#c69968',ink,4);
  paint('M-37-30H37V-5H-37Z',ink);dot(4,-21,19,'#d6baa0');dot(4,-21,15,ink);dot(6,-24,7,'#47687e');dot(9,-27,2,'white')
 });
 object('compass',.92,18,.95,75,80,-38,()=>{
  dot(0,-35,33,'#e6bb7d');dot(0,-35,28,ink);
  at(0,-35,1,()=>{c.rotate(-angle*tau/4800);paint('M0-24L7 0H-7Z','#ef825c');paint('M0 24L7 0H-7Z','#fff3cf')})
 });
 if(printing)return;
 let dx=(716-600-angle+24000+2400)%4800-2400;
 hotspot('camp',W/2+dx*S,H*.5+115*S,54,44);
 $('#camp').hidden=Math.abs(dx*S)>W/2;
}
function draw(now){
 const t=still.matches?1.65:now/1000;
 angle+=(target-angle)*(still.matches?1:.096);
 if(Math.abs(target-angle)<.1)angle=target;
 S=Math.max(H/800,W/4800);
 panorama(t,600+angle+(lens?pan:0),lens?level:400,S*(lens?zoom:1));
 if(!lens)foreground(t,(now-pose)/1000);
 weather(t);
 if(lens){
  const r=Math.min(W*.46,H*.365);
  c.beginPath();c.rect(0,0,W,H);c.arc(W/2,H/2,r,0,tau);c.fillStyle='#091321f7';c.fill('evenodd');
  c.strokeStyle='#bc9965';c.lineWidth=3;c.beginPath();c.arc(W/2,H/2,r,0,tau);c.stroke();
  at(W/2,H/2,1,()=>paint('M-20 0H-6M6 0H20M0-20V-6M0 6V20',null,'#ffffffa0',1.5))
 }
}
function resize(){
 W=view.clientWidth;H=view.clientHeight;
 const ratio=Math.min(2,devicePixelRatio);
 view.width=W*ratio;view.height=H*ratio;ctx.scale(ratio,ratio);
 draw(performance.now())
}
const dialog=$('dialog');
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover')) dialog.close()};
$('#flag').onclick=()=>{flag=(flag+1)%3};
$('#compass').onclick=()=>{
 target+=1200;
 $('#bearing').textContent=['N · CAMP','E · CITY','S · CABIN','W · FOREST'][target/1200%4]
};
$('#hiker').onclick=()=>{pose=performance.now()};
$('#camera').onclick=()=>{
 const card=$('#card');c=card.getContext('2d');
 c.fillStyle='#fff6df';c.fillRect(0,0,1800,1200);
 const old=[W,H,S];W=1720;H=980;S=H/800;
 c.save();c.beginPath();c.rect(40,40,1720,980);c.clip();
 c.translate(40,40);
 const now=performance.now(),t=still.matches?1.65:now/1000;
 panorama(t,600+angle,400,S);foreground(t,(now-pose)/1000,true);weather(t);
 c.restore();[W,H,S]=old;
 text('Above the Clouds',900,1100,'italic 64px Georgia',ink);
 text('HIDDEN SUMMIT    ·    11,916 FT    ·    '+new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}).toUpperCase(),900,1158,'24px Georgia',wood);
 const site='https://eshangark.github.io/';
 text('Eshan Garkhedkar',1535,1100,'italic 38px Georgia','#485360');
 text('eshangark.github.io',1535,1145,'26px Georgia','#765c48');
 c=ctx;
 $('#png').href=card.toDataURL();
 const pdf=URL.createObjectURL(postcardPDF(card,site));
 $('#save').href=pdf;
 dialog.onclose=()=>URL.revokeObjectURL(pdf);
 dialog.showModal();
 keepPrint('summit',card)
};
function setLens(on){
 lens=on;
 const direction=target/1200%4;
 pan=[116,0,20,40][direction];level=[506,495,521,500][direction];
 angle=target;
 $('#lens').hidden=!on;
 for(const s of ['header','section','#objects','#bearing'])$(s).hidden=on;
 view.style.touchAction=on?'none':'auto';view.style.cursor=on?'grab':'auto';
 $(on?'#exit':'#scope').focus()
}
$('#scope').onclick=()=>setLens(true);
$('#exit').onclick=()=>setLens(false);
function magnify(v){
 zoom=clamp(v,2,9);$('#zoom').textContent=zoom+'×';
 $('#minus').disabled=zoom===2;$('#plus').disabled=zoom===9
}
magnify(3);
$('#plus').onclick=()=>magnify(zoom+1);
$('#minus').onclick=()=>magnify(zoom-1);
view.onwheel=e=>{
 if(!lens)return;
 e.preventDefault();magnify(zoom-Math.sign(e.deltaY))
};
let start;
view.onpointerdown=e=>{
 if(!lens)return;
 view.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,pan,level]
};
view.onpointermove=e=>{
 if(!lens||!view.hasPointerCapture(e.pointerId))return;
 pan=start[2]+(start[0]-e.clientX)/(S*zoom);
 level=clamp(start[3]+(start[1]-e.clientY)/(S*zoom),200,600)
};
document.onkeydown=e=>{
 if(!lens)return;
 if(e.key==='Escape')setLens(false);
 if(e.key==='+'||e.key==='=')magnify(zoom+1);
 if(e.key==='-')magnify(zoom-1);
 if(e.key.startsWith('Arrow')){
  e.preventDefault();
  pan+=({ArrowLeft:-40,ArrowRight:40}[e.key]||0);
  level=clamp(level+({ArrowUp:-30,ArrowDown:30}[e.key]||0),200,600)
 }
};
device.addEventListener('change',build);
window.addEventListener('storage',build);
window.addEventListener('resize',resize);
build();resize();
let last=0;
function render(now){
 if(!dialog.open&&now-last>=32){draw(now);last=now}
 requestAnimationFrame(render)
}
requestAnimationFrame(render);
