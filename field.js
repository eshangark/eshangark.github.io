(() => {
  const mark = document.querySelector('.wordmark');
  const stroke = mark.querySelector('path');
  mark.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    stroke.getAnimations().forEach(a => a.cancel());
    mark.classList.add('signing');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    stroke.animate([
      {strokeDasharray:'1', strokeDashoffset:reduced?0:1},
      {strokeDasharray:'1', strokeDashoffset:0, offset:.66},
      {opacity:1,offset:.9},{opacity:reduced?1:0}
    ],{duration:2300}).onfinish=()=>mark.classList.remove('signing');
  });
})();
