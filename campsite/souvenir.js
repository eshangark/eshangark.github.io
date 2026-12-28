(() => {
 const modal=document.querySelector('#souvenir');
 const card=modal.querySelector('canvas'), c=card.getContext('2d');
 const [pdf,png]=modal.querySelectorAll('a');
 modal.querySelector('button').onclick=()=>modal.close();
 modal.onclose=()=>URL.revokeObjectURL(pdf.href);
 async function load(src){
  const img=new Image();
  img.src=src;
  await img.decode();
  return img
 }
 function illustration(winter){
  const art=document.querySelector('.art').cloneNode(true);
  art.setAttribute('xmlns','http://www.w3.org/2000/svg');
  art.setAttribute('width','1000');art.setAttribute('height','420');
  art.querySelectorAll('#camp-camera,#reaction,#stick,#arm,#eyes').forEach(el=>el.remove());
  if(!winter)art.querySelectorAll('.snow').forEach(el=>el.remove());
  else{
   for(const [layer,trees,ground] of [['.far','#708fa9','#aac9df'],['.near','#30516a','url(#powder)']]){
    art.querySelector(layer).setAttribute('fill',trees);
    art.querySelector(layer+' > path').setAttribute('fill',ground)
   }
  }
  return load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(art)))
 }
 document.querySelector('#camp-camera').onclick=async()=>{
  const snow=document.documentElement.classList.contains('winter');
  const [mountain,sky,moon,art]=await Promise.all([
   load('/assets/mount-charleston-night.webp'),load(snow?'/assets/snowfall.svg':'/assets/night-stars.svg'),
   load('/assets/night-pencil-moon.png'),illustration(snow)
  ]);
  c.fillStyle='#fff6df';c.fillRect(0,0,1800,1200);
  c.save();c.translate(40,40);
  c.beginPath();c.rect(0,0,1720,980);c.clip();
  const fill=c.createLinearGradient(0,0,0,790);
  (snow?['#95bbdf','#d3e6f6','#ffebce']:['#101a2e','#344d6a','#e39776']).forEach((v,i)=>fill.addColorStop(i/2,v));
  c.fillStyle=fill;c.fillRect(0,0,1720,980);
  if(!snow)c.drawImage(sky,0,0,1720,850);
  if(snow)c.filter='grayscale(1) brightness(2) sepia(.25) hue-rotate(162deg) saturate(2)';
  c.drawImage(mountain,-85,176,1890,580);
  c.filter='none';
  c.drawImage(moon,1110,123,107,107);
  c.drawImage(art,-115,165,1950,819);
  if(snow){
   c.fillStyle=c.createPattern(sky,'repeat');c.globalAlpha=.75;c.fillRect(0,0,1720,980)
  }
  c.restore();
  c.textAlign='center';c.fillStyle='#172332';c.font='italic 64px Georgia';
  c.fillText('Off the Beaten Path',900,1100);
  c.fillStyle='#945532';c.font='24px Georgia';
  c.fillText('HIDDEN CAMPSITE    ·    '+new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}).toUpperCase(),900,1158);
  c.fillStyle='#485360';c.font='italic 38px Georgia';c.fillText('Eshan Garkhedkar',1535,1100);
  c.fillStyle='#765c48';c.font='26px Georgia';c.fillText('eshangark.github.io',1535,1145);
  png.href=card.toDataURL();
  pdf.href=URL.createObjectURL(postcardPDF(card,'https://eshangark.github.io/'));
  modal.showModal();
 keepPrint('camp',card)
 };
})();
