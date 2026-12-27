(() => {
const icons={
 about:'M7 31Q8 22 20 22T33 31ZM14 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
 projects:'M16 26Q16 22 12 17A10 10 0 1 1 28 17Q24 22 24 26ZM16 30H24M18 34H22M20 25V17L16 14M20 17L24 14',
 experience:'M5 13H35V31H5ZM14 13V8H26V13M5 18L20 23 35 18M20 21V25',
 education:'M5 17H35L20 7ZM7 31H33M10 20V28M17 20V28M23 20V28M30 20V28',
 resume:'M9 8H28Q32 8 32 12V15H26M26 10V29Q26 33 22 33H9Q5 33 5 27H20L22 33M10 8V26M14 15H22M14 20H20',
 contact:'M5 10H35V30H5ZM5 10L20 22 35 10M5 30L15 19M35 30L25 19',
 campsite:'M4 30L18 10 27 30ZM18 10L26 13 36 29 27 30M13 30L18 20 22 30M16 7L20 12M21 7L17 12',
 summit:'M3 29L18 11 32 29ZM18 12V4L28 7 18 9M12 19L17 17 20 21 23 18M26 21L30 17 37 28',
 home:'M7 30H33M19 33V6M7 9H30L35 13 30 17H7ZM31 20H10L5 24 10 28H31',
 route:'M8 31C37 30 6 19 26 17S32 8 17 8M7 10L10 5 14 10M5 18L10 9 16 18ZM29 33V24M25 27L29 20 34 27Z',
 circle:'M20 5A15 15 0 1 1 19.9 5M20 9L24 20 20 31 16 20ZM16 20H24',
 log:'M6 31L33 25M8 25L32 31M14 22Q8 18 15 10L17 15Q22 11 21 4Q35 20 24 22L20 15 18 22Z',
 gold:'M25 23L34 32M7 15L17 5Q20 3 23 6L30 13Q33 17 30 20L20 29Q17 31 14 28L7 21Q4 18 7 15ZM9 14Q9 22 21 27',
 charcoal:'M25 25L32 32M8 23L18 13 28 23 18 33ZM12 14Q7 11 12 7M19 10Q15 7 19 4M26 15Q22 12 26 8',
 wave:'M13 31L7 19Q6 15 10 17L14 21 11 10Q11 7 14 9L18 18 16 7Q17 4 19 7L22 17V8Q24 6 25 9L26 19 29 13Q32 11 31 16L28 28Q22 35 13 31ZM6 14L4 9M31 6L35 10',
 inception:'M6 10H34V27H6ZM6 27L3 31H37L34 27M13 23L19 14 26 23Z',
 rabbit:'M6 19A14 14 0 1 0 20 6Q10 6 11 18T27 25Q32 16 22 13T18 22L22 20',
 scope:'M6 18L29 7 34 17 11 25ZM24 10L29 19M19 22L11 34M19 22L28 34M19 22V32',
 compass:'M20 3L24 16 37 20 24 24 20 37 16 24 3 20 16 16ZM20 3V37M3 20H37',
 flag:'M10 33V6M10 8Q17 4 24 9L33 10 27 15 32 21Q17 15 10 20M5 33H16',
 photo:'M5 13H13L16 8H24L27 13H35V31H5ZM13 21A7 7 0 1 0 27 21A7 7 0 1 0 13 21M29 17H31',
 wish:'M15 17L17 22 23 24 17 26 15 32 12 27 6 24 12 22ZM19 17L30 6M24 20L34 10M25 26L33 19',
 whiteout:'M20 4V36M6 12L34 28M6 28L34 12M15 8L20 13 25 8M15 32L20 27 25 32M7 18L14 16 12 9M28 31L26 24 33 22M7 22L14 24 12 31M28 9L26 16 33 18',
 owl:'M8 8L16 12H24L32 8V21Q32 31 20 34Q8 31 8 21ZM11 19A4 4 0 1 0 19 19A4 4 0 1 0 11 19M21 19A4 4 0 1 0 29 19A4 4 0 1 0 21 19M18 25L20 28 22 25',
 worlds:'M20 6A14 14 0 1 1 19.9 6M20 6Q6 20 20 34M26 12V22M21 17H31M11 23H16',
 cards:'M5 13H30V31H5ZM9 9H35V26M9 26L15 18 20 26ZM23 17H27M23 21H27'
};
const groups=[
 ['Exploration',['home','Trailhead','Visit the homepage.'],['route','Taking the Scenic Route','Visit all 6 portfolio sections.'],['camper','Happy Camper','Find the hidden campsite.','campsite'],['peak','On Top of the World','Reach the summit.','summit'],['circle','Full Circle','Visit all 8 stops on the map.']],
 ['Campsite',['log','Firekeeper','Keep the campfire burning.'],['gold','Golden Brown','Roast the marshmallow to perfection.'],['charcoal','Charcoal','Toast it a little too long.'],['wave','Hello There','Get a wave from the hiker.'],['inception','Inception','Find a campsite within a campsite.'],['rabbit','Down the Rabbit Hole','Go 3 laptops deep.']],
 ['Summit',['scope','Stargazer','Take a closer look through the telescope.'],['compass','Around the World','Face all 4 directions.'],['flag','Flag Bearer','Fly every summit flag.'],['photo','Photographer','Capture the view from the summit.'],['wish','Make a Wish','Catch a meteor shower.'],['whiteout','Whiteout','Weather a snowstorm at the summit.']],
 ['Hidden',['owl','Night Owl','Visit in the small hours after midnight.'],['worlds','Two Worlds','Explore both Snow and Night.'],['cards','Wish You Were Here','Collect a postcard from each hideaway.']]
];
const $=s=>document.querySelector(s);
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
function seal(id){
 return '<svg aria-hidden="true" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><circle cx="28" cy="28" r="26" stroke-width="2"/><circle cx="28" cy="28" r="22" stroke-dasharray="1 3"/><path stroke-width="2.1" transform="translate(8 8)" d="'+icons[id]+'"/></svg>'
}
const dates=new Intl.DateTimeFormat('en-US',{day:'numeric',month:'short',year:'numeric'});
function save(key,value){
 try{localStorage.setItem(key,value)}catch{}
}
function lights(enabled){
 const button=$('#lights');
 button.setAttribute('aria-pressed',String(enabled));
 button.textContent='Northern Lights · '+(enabled?'On':'Off');
}
$('#lights').onclick=()=>{
 const enabled=$('#lights').getAttribute('aria-pressed')!=='true';
 save('trail-aurora',enabled?'on':'off');
 lights(enabled);
};
const press=new IntersectionObserver(entries=>{
 let order=0;
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting || !target.isConnected)continue;
  press.unobserve(target);
  target.style.setProperty('--delay',order++*110+'ms');
  target.classList.add('pressed');
  save(target.dataset.seen,'1');
 }
},{threshold:.5});
function queue(stamp,key){
 if(read(key))return;
 stamp.dataset.seen=key;
 stamp.classList.add('fresh');
 press.observe(stamp);
}
function update(){
 press.disconnect();
 const opened=location.hash==='#journal';
 $('#front').hidden=opened;$('#journal').hidden=!opened;
 let stopsSeen=0;
 for(const {row,id} of rows){
  const seen=read('trail-visited-'+id);
  const mark=row.querySelector('i');
  mark.classList.remove('fresh','pressed');
  mark.innerHTML=seen?seal(id):'';
  if(seen&&!opened)queue(mark,'journal-seen-stop-'+id);
  if(seen)stopsSeen++
 }
 const complete=stopsSeen===8;
 const legacy={camper:read('trail-visited-campsite'),peak:read('trail-visited-summit'),route:rows.slice(0,6).every(r=>read('trail-visited-'+r.id)),circle:complete};
 let earned=0;
 $('#collection').replaceChildren();
 for(const [category,...list] of groups){
  const part=document.createElement('div');
  part.innerHTML='<h2>'+category+'</h2>';
  for(const [id,title,instruction,icon=id] of list){
   const date=read('journal-'+id);
   const done=date||legacy[id];
   if(done)earned++;
   const item=document.createElement('div');
   item.className='badge'+(done?' earned':'');
   const stamp=document.createElement('button');
   stamp.className='stamp';
   stamp.innerHTML=seal(icon);
   stamp.setAttribute('aria-label',title);
   item.innerHTML='<div><strong>'+title+'</strong><span>'+(date?'Earned '+dates.format(new Date(date)):done?'Collected':'Locked')+'</span></div>';
   item.prepend(stamp);
   const tip=document.createElement('div');
   tip.id='unlock-'+id;
   tip.setAttribute('role','tooltip');
   tip.textContent=instruction;
   stamp.setAttribute('aria-describedby',tip.id);
   item.append(tip);
   stamp.onpointerenter=stamp.onfocus=()=>item.classList.remove('dismissed');
   stamp.onkeydown=e=>{if(e.key==='Escape')item.classList.add('dismissed')};
   stamp.onclick=()=>item.classList.remove('dismissed');
   part.append(item);
   if(opened&&done)queue(stamp,'journal-seen-'+id);
  }
  $('#collection').append(part)
 }
 $('#finale').hidden=earned!==20;
 if(earned===20){
  if(!read('trail-aurora'))save('trail-aurora','on');
  lights(read('trail-aurora')!=='off');
 }
 $('#summary output').textContent=earned+' of 20 earned';
 $('#summary meter').value=earned;
 $('#status').textContent=complete?'All eight stops visited. Your postcard is ready.':stopsSeen+' of 8 stops visited. Collect every destination stamp to unlock.';
 $('#reward').disabled=!complete;
}
window.addEventListener('hashchange',update);
window.addEventListener('pageshow',e=>{if(e.persisted)update()});
window.addEventListener('storage',e=>{if(e.key==='trail-aurora')lights(e.newValue==='on');else if(!e.key?.startsWith('journal-seen-'))update()});
update();
})();

// A continuous panorama from the fire at dusk to the summit under the stars.
(() => {
 const dialog=document.querySelector('dialog'),card=document.querySelector('#rewardArt');
 const [pdf,png]=dialog.querySelectorAll('a');
 document.querySelector('#close').onclick=()=>dialog.close();
 dialog.onclose=()=>URL.revokeObjectURL(pdf.href);
 document.querySelector('#reward').onclick=()=>{
  const ctx=card.getContext('2d');
  ctx.fillStyle='#fff6df';ctx.fillRect(0,0,1800,1200);
  ctx.save();ctx.beginPath();ctx.rect(40,40,1720,980);ctx.clip();
  const sky=ctx.createLinearGradient(400,0,70,760);
  ['#112340','#365473','#b77268','#ffcb83'].forEach((v,i)=>sky.addColorStop(i/3,v));
  ctx.fillStyle=sky;ctx.fillRect(40,40,1720,980);
  let seed=133;const r=()=> (seed=seed*16807%2147483647)/2147483647;
  function shape(path,color){ctx.fillStyle=color;ctx.fill(new Path2D(path))}
  function dot(x,y,size,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()}
  for(let i=0;i<520;i++)dot(r()*1800,r()*635,.5+r()*2,'#fff7dcad');
  dot(1460,227,72,'#fff1c1');
  for(let k=0;k<4;k++){
   const ridge=x=>590+k*102+63*Math.sin(x/190+k)+20*Math.sin(x/41+k)-Math.max(0,320-Math.abs(x-1170)*.76)/(k+1);
   let line='M0 1060';
   for(let x=0;x<=1800;x+=5)line+='L'+x+' '+(ridge(x)-r()*7);
   shape(line+'V1060Z',['#856477','#564c67','#35455b','#182e40'][k]);
   for(let x=0;x<1800;x+=4){
    const y=ridge(x);
    ctx.strokeStyle='#fff1dd44';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-28,y+22+r()*42);ctx.stroke();
    if(k===3&&r()>.55){
     const h=22+r()*60;
     shape('M'+x+' '+(y-h)+'l-15 '+(h+10)+'h30Z','#182e40')
    }
   }
  }
  shape('M0 840L380 790 870 874 1240 840 1800 700V1040H0Z','#122335');
  shape('M1167 261V147H1174V261Z','#15283c');
  shape('M1174 148L1261 171 1174 192Z','#ff9957');
  shape('M239 865L396 661 525 714 612 873 422 887Z','#bd602f');
  shape('M422 887L525 714 612 873Z','#ffd583');
  shape('M477 881L526 753 553 878Z','#552c2b');
  const light=ctx.createRadialGradient(722,871,0,722,871,180);
  light.addColorStop(0,'#ffb446ad');light.addColorStop(1,'#ff682200');dot(722,871,180,light);
  shape('M687 887Q668 829 709 812L708 847Q743 818 729 783Q798 869 750 887Z','#ff8134');
  shape('M706 885L735 830 742 885Z','#fff0a4');
  for(let i=0;i<23;i++)dot(715+r()*47,695+r()*112,1+r()*2,'#ffcf6c');
  ctx.setLineDash([10,13]);ctx.lineWidth=4;ctx.strokeStyle='#ffdda1';
  const trail=new Path2D('M788 893C1150 848 891 699 1260 662S996 443 1180 291');
  ctx.stroke(trail);
  for(const [x,y] of [[788,893],[972,819],[1021,726],[1260,662],[1366,580],[1235,496],[1120,399],[1180,291]])dot(x,y,9,'#ffdfa2');
  ctx.restore();
  function title(value,x,y,font,color){ctx.fillStyle=color;ctx.textAlign='center';ctx.font=font;ctx.fillText(value,x,y)}
  title('Full Circle',900,1100,'italic 64px Georgia','#172332');
  title('EXPLORER’S MAP    ·    ALL EIGHT STOPS',900,1158,'24px Georgia','#945532');
  title('Eshan Garkhedkar',1535,1100,'italic 38px Georgia','#485360');
  title('eshangark.github.io',1535,1145,'26px Georgia','#765c48');
  png.href=card.toDataURL();
  pdf.href=URL.createObjectURL(postcardPDF(card,'https://eshangark.github.io/'));
  dialog.showModal()
 };
})();
