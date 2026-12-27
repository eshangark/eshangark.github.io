const stops=[
 ['About',100,475],['Projects',210,405],['Experience',127,298],
 ['Education',216,190],['Resume',352,270],['Contact',453,385],
 ['Campsite',510,235],['Summit',395,103]
];
const c=document.querySelector('canvas').getContext('2d');
c.scale(2,2);
let seed=108;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
function path(d,fill,line,width=1){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
}
function label(t,x,y,font='italic 16px Georgia',color='#344a3e'){
 c.font=font;c.fillStyle=color;c.textAlign='center';c.fillText(t,x,y)
}
c.fillStyle='#f2e4bd';c.fillRect(0,0,600,600);
for(let i=0;i<65000;i++){
 c.fillStyle=i%2?'#683f2012':'#fff9e139';c.fillRect(rand()*600,rand()*600,1,1)
}
for(const [x,y,r] of [[42,240,155],[372,47,208],[320,440,92],[560,549,174],[35,568,115]]){
 for(let a=8;a<r;a+=7){
  let d='';
  for(let i=0;i<=180;i++){
   const t=i*Math.PI/90;
   const radius=a*(1+.13*Math.sin(3*t+y)+.065*Math.cos(7*t+a/100)+.025*Math.sin(16*t));
   d+=(i?'L':'M')+(x+radius*Math.cos(t))+' '+(y+radius*Math.sin(t)*.81)
  }
  path(d,null,'#996b3445',a%35===8?1.5:.8)
 }
}
const river='M255-5C310 86 155 61 190 122S370 145 300 261S242 408 303 477S264 549 232 610';
path(river,null,'#437a79',8);path(river,null,'#95bdba',6);
path('M266 445Q313 397 355 435T416 467Q450 530 372 518T311 526Q232 529 266 445Z','#94bcbb','#567e76',2);
for(let i=0;i<45;i++){
 const x=290+rand()*96,y=449+rand()*52;
 path('M'+x+' '+y+'l11-1',null,'#e9f3d780')
}
label('Mirror Lake',340,482,'italic 15px Georgia','#245863');
for(const [x,y] of [[51,387],[174,515],[370,364],[509,297],[92,191],[515,460],[457,183],[275,347]]){
 for(let i=0;i<39;i++){
  const a=x+rand()*80-40,b=y+rand()*50-25;
  const size=6+rand()*12;
  path('M'+a+' '+b+'v'+size+'m0-'+size+'l-5 10 3-1-5 6h14l-5-6 3 1Z',rand()>.5?'#587655':'#789165','#375d474c')
 }
}
for(const [x,y,h] of [[92,220,48],[154,198,80],[205,223,51],[316,122,56],[465,134,63],[389,154,105],[514,556,72]]){
 path('M'+(x-h*.86)+' '+y+'L'+x+' '+(y-h)+'l'+h*.9+' '+h,'#bec09e','#4d6051',1.6);
 path('M'+x+' '+(y-h)+'l'+h*.9+' '+h+' -'+h*.7+' -8Z','#637964');
 path('M'+x+' '+(y-h)+'l'+h*.33+' '+h*.4+' -12 -4 -6 7 -8 -9 -12 6Z','#fff4d5')
}
c.lineCap='round';
const trail='M100 475C168 465 126 413 210 405S132 348 127 298S252 294 216 190C306 151 272 286 352 270S372 399 453 385S445 276 510 235S388 192 395 103';
path(trail,null,'#fff0ce',6);c.setLineDash([6,6]);path(trail,null,'#a54423',2.7);c.setLineDash([]);
path('M435 243L455 209 474 244Z','#c56536','#764630',2);
path('M449 243L455 223 464 243Z','#55372b');
label('Base camp',470,263);label('Summit',390,35);label('Trailhead',102,520);
c.translate(76,76);
for(let i=0;i<8;i++){
 c.rotate(Math.PI/4);
 const h=i%2?37:24;
 path('M0 0L-7-6 0-'+h+' 7-6Z','#fff6d6','#27483e');
 path('M0 0V-'+h+'L7-6Z','#27483e')
}
label('N',0,-42,'bold 14px Georgia');c.translate(-76,-76);
label('E G    /    T R A I L S',463,579,'11px Georgia');
const [markers,sections,eggs]=document.querySelectorAll('nav');
const rows=stops.map(([name,x,y],index)=>{
 const id=name.toLowerCase(),n=index+1;
 const pin=document.createElement('a'),row=document.createElement('a');
 pin.href=row.href=index<6?'/#'+id:'/'+id+'/';
 pin.textContent=n;pin.style.left=x/6+'%';pin.style.top=y/6+'%';
 row.innerHTML='<b>0'+n+'</b>'+name+'<i aria-hidden="true"></i>';
 markers.append(pin);(index<6?sections:eggs).append(row);
 for(const el of [pin,row]){
  const other=el===row?pin:row;
  for(const event of ['mouseenter','focus','mouseleave','blur'])
   el.addEventListener(event,()=>other.classList.toggle('hot',event==='mouseenter'||event==='focus'))
 }
 return {row,pin,name,id}
});
function refresh(){
 let count=0;
 for(const {row,pin,name,id} of rows){
  let done=false;
  try{done=Boolean(localStorage.getItem('trail-visited-'+id))}catch{}
  if(done)count++;
  for(const item of [row,pin]){
   item.classList.toggle('visited',done);
   item.setAttribute('aria-label',name+(done?', visited':', not yet visited'))
  }
 }
 document.querySelector('meter').value=count;
 document.querySelector('output').textContent=count+' of 8 visited'
}
refresh();
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',refresh);
