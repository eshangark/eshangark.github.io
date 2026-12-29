// Trace the upper edges of the actual letters, so snow follows the current font.
(() => {
  const root=document.documentElement, name=document.querySelector('#name');
  if(root.hasAttribute('data-touch-laptop'))return;
  const photo=document.querySelector('.portrait');
  function layer(parent){
    const canvas=document.createElement('canvas');
    canvas.className='powder-cap';
    canvas.setAttribute('aria-hidden','true');
    parent.append(canvas);
    return canvas;
  }
  function size(canvas,w,h){
    canvas.width=w*2;canvas.height=h*2;
    canvas.style.width=w+'px';canvas.style.height=h+'px';
    const ctx=canvas.getContext('2d');
    ctx.scale(2,2);
    return ctx;
  }
  const portrait=layer(photo);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const buildup=12000;
  let timer,frame;
  const shower=document.createElement('canvas');
  shower.setAttribute('aria-hidden','true');
  shower.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:100';
  function drop(layers){
    const width=innerWidth,height=innerHeight;
    const sky=size(shower,width,height);
    document.body.append(shower);
    const sources=layers.map(({ctx,flakes})=>{
      const canvas=ctx.canvas;
      const rect=canvas.getBoundingClientRect();
      const transform=getComputedStyle(canvas.parentElement).transform;
      const rotation=transform==='none'?new DOMMatrix():new DOMMatrix(transform);
      ctx.clearRect(0,0,canvas.width/2,canvas.height/2);
      const origin=new DOMMatrix()
        .translate(rect.left+rect.width/2,rect.top+rect.height/2)
        .multiply(rotation)
        .translate(-canvas.clientWidth/2,-canvas.clientHeight/2);
      return {flakes,origin,color:ctx.fillStyle,visible:rect.bottom>0 && rect.top<height};
    });
    const start=performance.now();
    const duration=Math.max(2700,Math.sqrt(height)*115);
    function fall(now){
      sky.clearRect(0,0,width,height);
      for(const {flakes,origin,color,visible} of sources){
        if(!visible)continue;
        sky.fillStyle=color;
        for(const {path,delay,drift} of flakes){
          const t=Math.max(0,(now-start-delay)/duration);
          if(t>=1)continue;
          sky.save();
          sky.translate(drift*(t*2+Math.sin(t*8)),(height+Math.max(0,-origin.f)+30)*t*t);
          sky.transform(origin.a,origin.b,origin.c,origin.d,origin.e,origin.f);
          sky.fill(path);
          sky.restore();
        }
      }
      if(now-start<duration+700)frame=requestAnimationFrame(fall);
      else {
        shower.remove();
        timer=setTimeout(()=>cycle(layers),600);
      }
    }
    fall(start);
  }
  function cycle(layers){
    for(const {ctx,flakes} of layers){
      ctx.clearRect(0,0,ctx.canvas.width/2,ctx.canvas.height/2);
      for(const flake of flakes)ctx.fill(flake.path);
      if(!reduced.matches)ctx.canvas.animate(
        [{opacity:0,translate:'0 3px'},{opacity:1,translate:'0 0'}],
        {duration:buildup,easing:'ease-out'}
      );
    }
    if(reduced.matches)return;
    timer=setTimeout(()=>drop(layers),buildup+1200);
  }
  function deposit(flakes,key,x,y,radius){
    const flake=flakes[key]??={
      path:new Path2D(),delay:Math.random()*700,drift:Math.random()*24-9
    };
    flake.path.moveTo(x+1.8,y);
    flake.path.ellipse(x,y,1.8,radius,0,0,Math.PI*2);
  }
  function paint(){
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    shower.remove();
    for(const canvas of [portrait,name.querySelector('.powder-cap')]){
      canvas?.getAnimations().forEach(animation=>animation.cancel());
    }
    if(root.classList.contains('opening')||root.dataset.theme!=='snow')return;
    const cap=name.querySelector('canvas')||layer(name);
    const w=name.clientWidth,h=name.clientHeight;
    if(!w || !h)return; // Hidden laptop or print layout
    const ctx=size(cap,w,h);
    const letters={},ridge={};
    const bounds=name.getBoundingClientRect();
    ctx.fillStyle='#fff';
    for(const line of name.querySelectorAll('.name-part')){
      const style=getComputedStyle(line);
      ctx.font=style.fontSize+' '+style.fontFamily;
      const y=line.getBoundingClientRect().top-bounds.top;
      const metrics=ctx.measureText('Hg');
      const ascent=metrics.fontBoundingBoxAscent??parseFloat(style.fontSize)*.9;
      const descent=metrics.fontBoundingBoxDescent??parseFloat(style.fontSize)*.2;
      const baseline=y+(line.getBoundingClientRect().height+ascent-descent)/2;
      const range=document.createRange();
      for(let i=0;i<line.textContent.length;i++){
        range.setStart(line.firstChild,i);range.setEnd(line.firstChild,i+1);
        ctx.fillText(line.textContent[i],range.getBoundingClientRect().left-bounds.left,baseline)
      }
    }
    const pixels=ctx.getImageData(0,0,w*2,h*2).data;
    ctx.clearRect(0,0,w,h);
    const thick=Math.min(5,h/30);
    for(const start of [0,Math.floor(h/2)]){
      for(let x=1;x<w-1;x++){
        for(let y=start;y<start+h*.36;y++){
          const n=8*(y*w*2+x);
          if(pixels[n+3]<96)continue;
          if(y>start+h*.305)break;
          const radius=thick*(.75+.16*Math.sin(x*.39)+.08*Math.cos(x*.8));
          deposit(letters,start+"-"+Math.floor(x/7),x,y-radius*.38,radius*.76);
          break
        }
      }
    }
    const width=photo.clientWidth, snow=size(portrait,width,30);
    snow.fillStyle='#fcfeff';
    for(let x=5;x<width-5;x++){
      const taper=Math.min(1,(x-5)/18,(width-x-5)/18);
      const depth=taper*(5+2*Math.sin(x*.083)+1.2*Math.cos(x*.19)+Math.sin(x*.45)*.6);
      deposit(ridge,Math.floor(x/9),x,16-depth*.43+(1-taper)*6,depth*.82);
    }
    cycle([{ctx,flakes:Object.values(letters)},{ctx:snow,flakes:Object.values(ridge)}]);
  }
  reduced.addEventListener("change",paint);
  const watch=new ResizeObserver(paint);
  watch.observe(name);watch.observe(photo);
  new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
  document.fonts.ready.then(paint);
})();
