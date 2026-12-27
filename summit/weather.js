// A short first event, then long stretches of calm between showers.
const weatherStart = performance.now()/1000;
const witnessed=new Set();
function weather(t) {
 if(still.matches)return;
 const phase=(t-weatherStart+48-4)%48;
 const event=snow?'whiteout':'wish';
 if(!document.hidden && !lens && phase>2 && phase<8 && !witnessed.has(event)){
  witnessed.add(event);
  window.dispatchEvent(new CustomEvent('summit-weather',{detail:event}))
 }
 c.save();
 if(snow){
  const gust=phase<11?sin(Math.PI*phase/11)**2:0;
  c.fillStyle='rgba(235,246,255,'+gust*.24+')';
  c.fillRect(0,0,W,H);
  for(let i=0;i<140;i++)dot(W*(.5+.5*sin(i*321))+15*sin(i+t*.6),(i*123.45+t*(11+i%20))%H,.8+i%3*.6,'#ffffffab');
  if(gust>0){
   c.globalAlpha=gust;
   c.lineCap='round';
   for(let i=0;i<Math.min(W*1.15,1500);i++){
    const depth=.35+.65*(i%13)/12;
    const x=((i*317+phase*depth*355+35*sin(phase*2+i))%(W+80)+W+80)%(W+80)-40;
    const y=(i*157+phase*depth*150+12*sin(i+phase)+H)%H;
    c.beginPath();c.moveTo(x,y);
    c.lineTo(x+depth*gust*10,y+depth*4);
    c.lineWidth=depth*3;c.strokeStyle='#ffffffaa';c.stroke()
   }
  }
 }else if(!lens&&phase<10){
  for(let i=0;i<22;i++){
   const p=(phase-i*.39)/(.85+.12*(i%4));
   if(p<0||p>1)continue;
   const length=Math.min(W*.21,H*.32)*(1+i%3*.18);
   const x=W*((i*.618+.12)%1)+length*(.45-p);
   const y=H*(.015+.19*((i*7)%11)/11)+length*p*.48;
   const dx=length*.56;
   c.globalAlpha=sin(p*Math.PI);
   const tail=c.createLinearGradient(x,y,x+dx,y-dx*.48);
   tail.addColorStop(0,'#fff6d7');tail.addColorStop(1,'#b6dfff00');
   paint('M'+x+' '+y+'l'+dx+' '+(-dx*.48),null,tail,1.7);
   glow(x,y,10,'#ffedab99');dot(x,y,1.65,'#fffcde')
  }
 }
 c.restore()
}
