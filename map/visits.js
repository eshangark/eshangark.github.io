(() => {
  const place=document.currentScript.dataset.place;
  const sections=['about','projects','experience','education','resume','contact'];
  function has(key){try{return !!localStorage.getItem(key)}catch{return false}}
  function record(key){
    try{if(!has(key))localStorage.setItem(key,new Date().toISOString())}catch{}
  }
  const visited=id=>has('trail-visited-'+id);
  function award(id){record('journal-'+id)}
  function visit(id){
    record('trail-visited-'+id);
    if(sections.every(visited)){
      award('route');
      if(visited('campsite')&&visited('summit'))award('circle')
    }
    if(visited('campsite'))award('camper');
    if(visited('summit'))award('peak')
  }
  function collection(group,item,all){
    record('trail-'+group+item);
    if(all.every(value=>has('trail-'+group+value)))award(group)
  }
  function capture(id){
    if(id==='summit')award('photo');
    collection('cards',id,['summit','campsite'])
  }
  function listen(selector,action){
    document.querySelector(selector)?.addEventListener('click',action)
  }
  function onOpen(selector,action){
    const dialog=document.querySelector(selector);
    new MutationObserver(()=>{if(dialog.open)action()}).observe(dialog,{attributes:true,attributeFilter:['open']})
  }
  function start(){
    if(new Date().getHours()<4)award('owl');
    const trackTheme=()=>collection('worlds',document.documentElement.dataset.theme ||
      (document.documentElement.classList.contains('winter')||document.body.classList.contains('snow')?'snow':'dark'),['snow','dark']);
    trackTheme();
    new MutationObserver(trackTheme).observe(place==='summit'?document.body:document.documentElement,
      {attributes:true,attributeFilter:['class','data-theme']});
    if(!place){
      award('home');
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting||entry.target.hidden)continue;
          visit(entry.target.id);
          observer.unobserve(entry.target)
        }
      });
      document.querySelectorAll('.panel').forEach(panel=>observer.observe(panel));
      return
    }
    visit(place);
    if(place==='campsite'){
      let depth=0,win=window;
      while(win!==window.top){depth++;win=win.parent}
      if(depth)award('inception');
      listen('.computer',()=>{if(depth>=2)award('rabbit')});
      listen('.scene>button',()=>award('log'));
      listen('#hiker',()=>award('wave'));
      listen('#roast .view',()=>{
        if(['#efa846','#b05b25'].includes(document.querySelector('#mallow').getAttribute('fill')))award('gold')
      });
      const mallow=document.querySelector('#mallow');
      new MutationObserver(()=>{
        if(mallow.getAttribute('fill')==='#392323')award('charcoal')
      }).observe(mallow,{attributes:true,attributeFilter:['fill']});
      onOpen('#souvenir',()=>capture(place))
    }else{
      listen('#scope',()=>award('scope'));
      onOpen('dialog',()=>capture(place));
      let flags=0,turns=0;
      listen('#flag',()=>{if(++flags>=2)award('flag')});
      listen('#compass',()=>{if(++turns>=3)award('compass')});
      window.addEventListener('summit-weather',e=>award(e.detail))
    }
  }
  const frame=window.frameElement;
  if(frame && frame.tabIndex===-1){
    const watch=new MutationObserver(()=>{
      if(frame.tabIndex<0)return;
      watch.disconnect();start()
    });
    watch.observe(frame,{attributes:true,attributeFilter:['tabindex']})
  }else start()
})();
