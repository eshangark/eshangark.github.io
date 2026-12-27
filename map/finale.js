(() => {
  const $ = selector => document.querySelector(selector);
  const panel = $('#finale'), movie = $('#movie'), prints = $('#prints');
  const mountain = new Image();
  // Rasterize the detailed pencil strokes once instead of filtering the SVG on every frame.
  const art = new Map();
  function ridgeArt(winter, large) {
    const key = (winter?'winter':'night') + (large?'print':'screen');
    if(!art.has(key)){
      const sheet=document.createElement('canvas');
      sheet.width=large?4000:1800;
      sheet.height=large?1380:620;
      const ctx=sheet.getContext('2d');
      if(winter){
        ctx.filter='grayscale(1) brightness(2.1) sepia(.28) hue-rotate(162deg) saturate(2)';
        ctx.drawImage(ridgeArt(false,large),0,0);
      }else ctx.drawImage(mountain,0,0,sheet.width,sheet.height);
      art.set(key,sheet);
      if(large) setTimeout(()=>art.delete(key),1500);
    }
    return art.get(key);
  }
  const ready = new Promise(resolve => {
    mountain.onload = mountain.onerror = resolve;
  });
  const load = () => {
    if (!mountain.src) mountain.src = '/assets/mount-charleston-night.svg#summit-view';
    return ready;
  };
  const clamp = t => Math.max(0, Math.min(1,t));
  const ease = t => clamp(t)**2 * (3-2*clamp(t));
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  function disk(c,x,y,r,color) {
    c.fillStyle=color;
    c.beginPath();
    c.arc(x,y,r,0,2*Math.PI);
    c.fill();
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    disk(c,x,y,r,g);
  }
  function pine(c,x,y,h,color) {
    c.fillStyle=color;
    c.fillRect(x-h*.022,y-h*.5,h*.044,h*.51);
    for(let j=0;j<6;j++){
      const w=h*(.055+j*.023), top=y-h+j*h*.127;
      c.beginPath();
      c.moveTo(x,top);
      c.lineTo(x+w,top+h*.28);
      c.lineTo(x,top+h*.235);
      c.lineTo(x-w,top+h*.28);
      c.fill();
    }
  }
  // Work in a 1000-unit-high viewport. Center the peak in either orientation.
  function landscape(canvas,mode,time=15) {
    const c=canvas.getContext('2d'), w=canvas.width*1000/canvas.height;
    c.setTransform(canvas.height/1000,0,0,canvas.height/1000,0,0);
    let seed=929;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const winter=mode==='winter', rise=ease((time-2.3)/4.5), dusk=ease((time-4)/4);
    const sky=c.createLinearGradient(0,0,0,850);
    const colors=winter?['#628fbd','#bcdcf3','#ffeddb']:['#070f26','#1a3856','#846482'];
    colors.forEach((v,i)=>sky.addColorStop(i/2,v));
    c.fillStyle=sky;c.fillRect(0,0,w,1000);
    if(!winter){
      c.globalAlpha=1-dusk;
      const sunset=c.createLinearGradient(0,0,0,730);
      sunset.addColorStop(0,'#25415e');sunset.addColorStop(1,'#fd9462');
      c.fillStyle=sunset;c.fillRect(0,0,w,1000);
      c.globalAlpha=dusk;
      for(let i=0;i<w*.36;i++)disk(c,rand()*w,rand()*710,.35+rand()**4*1.8,'#fffae5c4');
      if(mode==='aurora'){
        c.globalAlpha=ease((time-8.7)/3.6);
        drawAurora(c,w,830,time);
      }
      c.globalAlpha=1;
      const streak=(time-7.15)/1.35;
      if(streak>0&&streak<1){
        const x=w*(.88-.55*streak),y=70+270*streak;
        const g=c.createLinearGradient(x,y,x+w*.19,y-94);
        g.addColorStop(0,'#fff9cf');g.addColorStop(1,'#fff9cf00');
        c.globalAlpha=Math.sin(streak*Math.PI);
        c.strokeStyle=g;c.lineWidth=2.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.19,y-94);c.stroke();
        glow(c,x,y,14,'#ffefbb');c.globalAlpha=1;
      }
    }
    const sunX=w*.76,sunY=268+rise*20;
    glow(c,sunX,sunY,155,winter?'#fffad6ce':'#ffebbd55');
    disk(c,sunX,sunY,winter?49:32,winter?'#fffde9':'#fff1c8');
    const span=Math.max(1400,w*1.3);
    const base=235+rise*195;
    if(mountain.naturalWidth){
      c.drawImage(ridgeArt(winter,canvas.height>=2160),w*.5-span*.516,base,span,510);
    }
    for(let k=0;k<4;k++){
      const color=(winter?['#92afca','#7294b1','#4a7090','#254863']:['#344963','#233951','#15293c','#0b1a29'])[k];
      const ridge=x=>base+192+k*86+Math.sin(x*.006+k*2)*39+Math.cos(x*.013+k)*17+Math.sin(x*.048)*4;
      c.fillStyle=color;c.beginPath();c.moveTo(0,1000);
      for(let x=0;x<=w+4;x+=4)c.lineTo(x,ridge(x));
      c.lineTo(w,1000);c.fill();
      for(let x=0;x<w;x+=3+k*2){
        const h=(8+rand()*32)*(1+k*.6),y=ridge(x)+8;
        pine(c,x,y,h,color);
        if(winter)pine(c,x,y-h*.42,h*.61,'#e8f5ffbb');
        else if(k===1 && rand()<.075)disk(c,x,y+10,1.7,'#ffda95');
      }
    }
    if(winter)for(let i=0;i<w*.5;i++)disk(c,rand()*w,rand()*1000,.6+rand()*2,'#ffffffb0');
    if(rise<1)camp(c,w,rise,time);
  }
  function camp(c,w,rise,t){
    c.save();
    c.translate(w/2,840+rise*890);
    const scale=Math.min(w/790,1.35);
    c.scale(scale,scale);
    for(let i=0;i<10;i++)pine(c,(i%2?1:-1)*(330+i*68),0,350+Math.sin(i*4)*170,'#091b27');
    c.fillStyle='#091b27';c.fillRect(-w,-26,w*2,600);
    function shape(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
    shape('M-310 14L-163 -190 -60 -148 22 21 -145 28Z','#c2642d');
    shape('M-145 28L-60 -148 22 21Z','#ffcc73');
    shape('M-99 26L-60 -116 -19 23Z','#502a29');
    glow(c,112,0,193+Math.sin(t*10)*14,'#ff8425d9');
    c.translate(112,15);c.scale(1,1+.08*Math.sin(15*t));
    shape('M-29 0Q-41-25-19-52L-14-30Q5-51-9-94Q48-30 24 0Z','#ff7631');
    shape('M-14 0Q-19-20 6-49L15 0Z','#ffe896');
    shape('M-42-4L41 9 39 18 -42 4ZM-40 10L38-6 41 3 -38 18Z','#4b2d27');
    for(let i=0;i<16;i++){
      const v=(t*.46+i*.337)%1;
      c.globalAlpha=1-v;disk(c,23*Math.sin(i+t*2),-57-v*126,2,'#ffcf79');
    }
    c.restore();
  }
  function fit(canvas){
    canvas.width=Math.round(canvas.clientWidth*1.5);
    canvas.height=Math.round(canvas.clientHeight*1.5);
  }
  new ResizeObserver(async()=>{
    if(panel.hidden)return;
    await load();
    const banner=panel.querySelector('canvas');
    fit(banner);
    if(banner.height) landscape(banner,'aurora');
  }).observe(panel);

  const film=movie.querySelector('canvas');
  let animation;
  function finish(){
    cancelAnimationFrame(animation);
    landscape(film,'aurora');
    $('#thanks').hidden=false;
    $('#skip').textContent='Close ×';
  }
  $('#play').onclick=async()=>{
    await load();
    movie.showModal();
    fit(film);
    $('#thanks').hidden=true;
    $('#skip').textContent='Skip ↗';
    if(still.matches)return finish();
    const start=performance.now();
    let last=-100;
    function play(now){
      const t=(now-start)/1000;
      if(t>=15)return finish();
      if(now-last>38){
        landscape(film,'aurora',t);
        if(t>=12)$('#thanks').hidden=false;
        last=now;
      }
      animation=requestAnimationFrame(play);
    }
    play(start);
  };
  $('#skip').onclick=()=> $('#thanks').hidden?finish():movie.close();
  movie.onclose=()=>cancelAnimationFrame(animation);
  $('#dismiss').onclick=()=>prints.close();
  $('#gallery').onclick=async()=>{
    await load();
    if(!$('#sheets').childElementCount){
      for(const [mode,title] of [['night','Midnight mountains'],['winter','Winter wonderland'],['aurora','Northern Lights']]){
        const sheet=document.createElement('div');
        const preview=document.createElement('canvas');
        preview.width=640;preview.height=360;
        landscape(preview,mode);
        const heading=document.createElement('h2');
        heading.textContent=title;
        sheet.append(preview,heading);
        for(const [label,w,h] of [['Desktop',3840,2160],['Mobile',1440,3200]]){
          const button=document.createElement('button');
          button.textContent=label+' ↓';
          button.setAttribute('aria-label',title+' '+label);
          button.onclick=async()=>{
            const canvas=document.createElement('canvas');
            canvas.width=w;canvas.height=h;
            button.disabled=true;
            button.textContent='Preparing…';
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            landscape(canvas,mode);
            canvas.toBlob(blob=>{
              button.disabled=false;
              button.textContent=label+' ↓';
              if(!blob){$('#prints p').textContent='Could not create the PNG. Please try again.';return}
              const a=document.createElement('a');
              a.download=mode+'-'+w+'x'+h+'.png';
              a.href=URL.createObjectURL(blob);
              a.click();
              setTimeout(()=>URL.revokeObjectURL(a.href),30000);
            });
          };
          sheet.append(button);
        }
        $('#sheets').append(sheet);
      }
    }
    prints.showModal();
  };
})();
