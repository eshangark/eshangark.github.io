const $ = selector => document.querySelector(selector);
const room = $('dialog'), laptop = $('.computer'), frame = $('iframe');
const back = $('.back'), hiker = $('#hiker'), head = $('#head');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for(const control of document.querySelectorAll('[role=button]')){
  control.onkeydown = e => {
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(!e.repeat) control.dispatchEvent(new MouseEvent('click'));
    }
  };
}
function syncFireMotion(){
  const illustration=$('.room > svg');
  if(reduced.matches || room.classList.contains("zoom"))illustration.pauseAnimations?.();
  else illustration.unpauseAnimations?.();
}
reduced.addEventListener('change',syncFireMotion);
function fitLaptop(){
  const screen = $('.screen');
  const width = frame.offsetWidth;
  if (!width) return;
  const scale = parseFloat(getComputedStyle(screen).width) / width;
  const transform = 'scale('+scale+')';
  if (scale && frame.style.transform !== transform) frame.style.transform = transform;
}
new ResizeObserver(fitLaptop).observe($('.screen'));
$('#tent').onclick = () => {
  room.showModal();
  syncFireMotion();
  // Request fresh homepage HTML on first entry, then preserve laptop navigation.
  if(!frame.hasAttribute('src')) frame.src='/?laptop='+Date.now();
  fitLaptop();
};
function zoom(open){
  room.classList.toggle('zoom',open);
  syncFireMotion();
  back.textContent=open?'← Back to the tent':'← Back outside';
  frame.tabIndex=open?0:-1;
  laptop.hidden=open;
  $('.sleep').tabIndex=open?-1:0;
  $('.lantern').hidden=open;
  frame.setAttribute('aria-hidden',String(!open));
  fitLaptop();
  (open?back:laptop).focus();
}
laptop.onclick=()=>zoom(true);
back.onclick=()=>room.classList.contains('zoom')?zoom(false):room.close();
room.oncancel=e=>{
  if(room.classList.contains('zoom')){ e.preventDefault(); zoom(false); }
};
let idle, clicks=0, last=0;
function react(message,angle){
  clearTimeout(idle);
  hiker.classList.add('awake');
  $('#reaction').textContent=message;
  head.style.transform='rotate('+angle+'deg)';
  idle=setTimeout(()=>{
    hiker.classList.remove('awake');
    head.style.transform='';
    $('#reaction').textContent='';
    clicks=0;
  },2700);
}
hiker.onclick=()=>{
  clicks++;
  react(['Hey!','Hi again.','Yes?','…','My coffee’s getting cold.'][Math.min(4,clicks-1)],clicks>2?-14:6);
  const arm=$('#arm');
  arm.getAnimations().forEach(a=>a.cancel());
  if(!reduced.matches && clicks<4) arm.animate([0,1,2,3,4,5,6].map(i=>({
    opacity:i===0||i===6?0:1,transform:'rotate('+(i%2?-32:6)+'deg)'
  })),1100);
};
$('.moon').onclick=()=>react('☾',49);
document.addEventListener('pointermove',e=>{
  if(reduced.matches||room.open||hiker.classList.contains('awake')||performance.now()-last<1600)return;
  last=performance.now();
  const r=head.getBoundingClientRect();
  const tilt=Math.max(-20,Math.min(24,(r.top-e.clientY)/9));
  react('',tilt);
  $('#eyes').style.transform='translateX('+(e.clientX>r.left?4:0)+'px)';
});
const stick=$('#stick'), fire=$('#fire'), mallow=$('#mallow');
const roast=$('#roast'), view=$('#roast .view');
let stages=[];
function clearRoast(){
  stages.forEach(clearTimeout);
  stages=[];
}
function toast(color){
  mallow.setAttribute('fill', color);
}
fire.onclick=()=>{
  clearRoast();
  stick.classList.remove('lifted');
  toast('#fff5de');
  view.disabled=false;
  roast.showModal();
  stages=[
    setTimeout(()=>toast('#efa846'),2400),
    setTimeout(()=>toast('#b05b25'),4600),
    setTimeout(()=>toast('#392323'),6500)
  ];
};
view.onclick=()=>{
  clearRoast();
  view.disabled=true;
  stick.classList.add('lifted');
  const color=mallow.getAttribute('fill');
  stages.push(setTimeout(()=>{
    roast.close();
    react(color==='#392323'?'Oh no…':color==='#fff5de'?'Still cold!':'Perfect!',-8);
  },1400));
};
$('#roast .back').onclick=()=>roast.close();
roast.onclose=clearRoast;

const lantern = $('.lantern'), puppets = $('#puppets');
const animals = [...puppets.querySelectorAll('[data-animal]')];
let shadow = -1;
function showShadow(index) {
  shadow = index;
  puppets.classList.toggle('lit', index >= 0);
  animals.forEach((animal,i) => animal.classList.toggle('cast', i === index));
  const label = index < 0 ? 'Show shadow puppets' :
    'Shadow puppet: ' + animals[index].dataset.animal +
    (index === animals.length - 1 ? '. Clear shadows' : '. Next shadow');
  lantern.setAttribute('aria-label', label);
  lantern.title = label;
}
lantern.onclick = () => showShadow(shadow === animals.length - 1 ? -1 : shadow + 1);
room.addEventListener('close', () => showShadow(-1));
