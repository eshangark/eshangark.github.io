(() => {
  function visit(id) {
    try { localStorage.setItem('trail-visited-'+id,'1'); } catch {}
  }
  const place=document.currentScript.dataset.place;
  if(place){visit(place);return}
  if(window !== window.top && window.frameElement?.tabIndex === -1){
    const watch=new MutationObserver(()=>{
      if(window.frameElement.tabIndex<0)return;
      watch.disconnect();
      trackPanels();
    });
    watch.observe(window.frameElement,{attributes:true,attributeFilter:['tabindex']});
    return;
  }
  trackPanels();
  function trackPanels(){
  const panels=[...document.querySelectorAll('.panel')];
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting || entry.target.hidden)continue;
      visit(entry.target.id);
      observer.unobserve(entry.target);
    }
  });
  panels.forEach(panel=>observer.observe(panel));
  }
})();
