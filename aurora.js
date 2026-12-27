// A soft vertical beam, repeated at varying heights along two moving curtains.
window.drawAurora = (() => {
  const beams = ['#60ffbd','#44e4ec','#bc89ff'].map(color => {
    const tile = document.createElement('canvas');
    tile.width = 2;
    tile.height = 256;
    const c = tile.getContext('2d');
    const g = c.createLinearGradient(0,0,0,256);
    for (const [stop,alpha] of [[0,'00'],[.35,'17'],[.71,'78'],[.82,'cf'],[.87,'55'],[1,'00']])
      g.addColorStop(stop,color+alpha);
    c.fillStyle = g;
    c.fillRect(0,0,2,256);
    return tile;
  });
  return (c,w,h,time) => {
    c.save();
    c.globalCompositeOperation = 'screen';
    const opacity = c.globalAlpha;
    const step = Math.max(1,Math.floor(w/750));
    for (let k=0;k<2;k++) {
      for (let x=0;x<w;x+=step) {
        const u=x/w, a=u*7+time*.18+k*3;
        const base=h*(.53+.14*Math.sin(a)+.048*Math.sin(a*2.8-time*.24)+.025*Math.cos(a*5+time*.33));
        const height=h*(.65+.15*Math.sin(a*3)+.07*Math.sin(u*135+time*.5)+.04*Math.cos(u*313));
        const blend=.5+.5*Math.sin(a*.82+time*.1);
        const strength=opacity*(k?.48:.86)*(.68+.3*Math.sin(2*a))*(.88+.12*Math.sin(545*u));
        for(let j=0;j<2;j++){
          c.globalAlpha=strength*(j?blend:1-blend);
          c.drawImage(beams[k+j],x,base-height*.82,step,height);
        }
      }
    }
    c.restore();
  };
})();

(() => {
  const parent=document.querySelector('.scene-backdrop');
  if(!parent)return;
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame,visible=false,canvas;
  function update(){
    cancelAnimationFrame(frame);
    let enabled=false;
    try{enabled=localStorage.getItem('trail-aurora')==='on'}catch{}
    if(!enabled || root.dataset.theme!=='dark'){
      canvas?.remove();
      canvas=null;
      return;
    }
    if(!visible || document.hidden)return;
    if(!canvas){
      canvas=document.createElement('canvas');
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:89%;opacity:.46;pointer-events:none;filter:blur(1.5px)';
      parent.append(canvas);
    }
    canvas.width=Math.min(1000,parent.clientWidth);
    canvas.height=Math.min(750,parent.clientHeight);
    const c=canvas.getContext('2d');
    let last=-Infinity;
    function draw(now){
      if(now-last>55){
        c.clearRect(0,0,canvas.width,canvas.height);
        drawAurora(c,canvas.width,canvas.height,now/1000);
        last=now;
      }
      if(!reduced.matches)frame=requestAnimationFrame(draw);
    }
    draw(performance.now());
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(parent);
  new ResizeObserver(update).observe(parent);
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-theme']});
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pageshow',update);
  window.addEventListener('storage',update);
})();
