(() => {
  const album = $('#album'), puzzle = $('#puzzle');
  for (const modal of [album,puzzle]) modal.querySelector('.leave').onclick = () => modal.close();
  function hangPhotos(){
    let any = false;
    for (const photo of document.querySelectorAll('.prints button')){
      let src;
      try { src = localStorage.getItem('camp-print-'+photo.dataset.place); } catch {}
      photo.hidden = !src;
      if (!src) continue;
      any = true;
      photo.querySelector('img').src = src;
      photo.onclick = () => {
        album.querySelector('img').src = src;
        album.querySelector('figcaption').textContent = photo.dataset.place==='camp'?'Off the Beaten Path':'Above the Clouds';
        album.showModal();
      };
    }
    $('.prints').hidden = !any;
  }
  $('#tent').addEventListener('click',hangPhotos);
  window.addEventListener('storage',hangPhotos);
  window.addEventListener('pageshow',hangPhotos);

  const sleep = $('.sleep');
  let sleeping=false;
  sleep.onclick = async () => {
    if(sleeping || room.classList.contains("zoom"))return;
    const theme = document.documentElement.classList.contains('winter')?'dark':'snow';
    sleeping=true;
    const lids = document.createElement('div');
    lids.className='eyelids';
    room.append(lids);
    const blink = [{transform:'scaleY(0)'},{transform:'scaleY(1)'}];
    const duration = reduced.matches ? 0 : 740;
    for(let i=0;i<2;i++) lids.append(document.createElement('div'));
    const closeEyes = [...lids.children].map(lid =>
      lid.animate(blink,{duration,fill:'forwards',easing:'ease-in-out'}));
    const settle = $('.room').animate([{transform:'none'},{transform:'scale(1.36) rotate(-5deg)'}],
      {duration,easing:'ease-in',fill:'forwards'});
    await Promise.all(closeEyes.map(a=>a.finished));
    settle.cancel();
    if (!room.open) {
      lids.remove();
      sleeping=false;
      return;
    }
    try { localStorage.setItem('portfolio-theme',theme); } catch {}
    document.documentElement.classList.toggle('winter',theme==='snow');
    document.querySelector('meta[name="theme-color"]').content=theme==='snow'?'#e5f1fa':'#121c31';
    document.body.append(lids);
    room.close();
    await Promise.all(closeEyes.map(a=>{
      a.cancel();
      return a.effect.target.animate(blink,{duration:duration*1.35,delay:duration*.55,
        direction:'reverse',fill:'both',easing:'ease-in-out'}).finished;
    }));
    lids.remove();
    sleeping=false;
  };

  const glyphs = {K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞'};
  const names = {K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight'};
  const status = $('#puzzle p');
  const files = 'abcdefgh';
  let refresh;
  function board(replay=false){
    clearTimeout(refresh);
    const now = new Date();
    const y=now.getFullYear(), m=now.getMonth(), d=now.getDate();
    const day = Date.UTC(y,m,d)/86400000;
    const [position,answer] = dailyMates[day % dailyMates.length].split(' ');
    const pieces = {};
    for(const token of position.match(/.../g)) pieces[token.slice(1)] = token[0];
    // Mirror the position and swap colors for black-to-move days.
    const black = day%2===1;
    const side = black?'Black':'White';
    const label = square => black?square[0]+(9-Number(square[1])):square;
    let solved=false, selected;
    try { solved=!replay && localStorage.getItem('camp-mate-day')===String(day); } catch {}
    const won = 'Checkmate! '+label(answer.slice(0,2))+' → '+label(answer.slice(2))+' · Solved today';
    const start = answer.slice(0,2), end = answer.slice(2);
    if(solved){
      pieces[end]=pieces[start];
      delete pieces[start];
    }
    $('#puzzle time').textContent = now.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    status.textContent=solved?won:side+' to move. Choose a piece.';
    $('#reset').textContent=solved?'Play again':'Reset board';
    const grid=$('#squares');
    grid.replaceChildren();
    for(let rank=8;rank>=1;rank--){
      for(const file of black?[...files].reverse():files){
        const square=file+rank, piece=pieces[square], type=piece?.toUpperCase();
        const friendly=piece && piece===type;
        const cell=document.createElement('button');
        if((file.charCodeAt(0)+rank)%2===0)cell.classList.add('dark');
        const white=piece && (friendly!==black);
        cell.classList.toggle('white',!!white);
        cell.textContent=glyphs[type]||'';
        cell.setAttribute('aria-label',label(square)+(piece?(white?' white ':' black ')+names[type]:''));
        if(rank===1)cell.dataset.file=file;
        if(file===(black?'h':'a'))cell.dataset.rank=label(square)[1];
        cell.tabIndex=-1;
        cell.onclick=()=>{
          makeCurrent(cell);
          if(solved)return;
          if(friendly){
            selected?.cell.removeAttribute('aria-pressed');
            selected={square,cell};
            cell.setAttribute('aria-pressed','true');
            status.textContent='Choose a destination for the '+names[type]+'.';
          }else if(!selected){
            status.textContent='Choose a '+side.toLowerCase()+' piece first.';
          }else if(selected.square+square===answer){
            solved=true;
            const from=selected.cell;
            cell.textContent=from.textContent;
            cell.classList.toggle('white',!black);
            cell.setAttribute('aria-label',label(end)+' '+side.toLowerCase()+' '+names[pieces[start]]);
            from.replaceChildren();
            from.removeAttribute('aria-pressed');
            from.setAttribute('aria-label',label(start));
            status.textContent=won;
            $('#reset').textContent='Play again';
            try { localStorage.setItem('camp-mate-day',String(day)); } catch {}
          }else status.textContent='That isn’t mate. Try another move.';
        };
        grid.append(cell);
      }
    }
    // One Tab stop for the board. Arrows follow the visual orientation for either color.
    const cells=Array.from(grid.children);
    let current=cells.find(cell=>cell.textContent && cell.classList.contains('white')!==black);
    current.tabIndex=0;
    function makeCurrent(cell){
      current.tabIndex=-1;
      current=cell;
      current.tabIndex=0;
    }
    grid.onkeydown=event=>{
      const i=cells.indexOf(event.target);
      if(i<0)return;
      const dest={
        ArrowLeft:i%8?i-1:i, ArrowRight:i%8<7?i+1:i,
        ArrowUp:i-8, ArrowDown:i+8,
        Home:i-i%8, End:i-i%8+7
      }[event.key];
      if(dest===undefined)return;
      event.preventDefault();
      if(cells[dest]){
        makeCurrent(cells[dest]);
        current.focus();
      }
    };
    if(replay)current.focus();
    refresh=setTimeout(()=>board(),new Date(y,m,d+1)-now+100);
  }
  $('.chess').onclick=()=>{board();puzzle.showModal()};
  puzzle.onclose=()=>clearTimeout(refresh);
  $('#reset').onclick=()=>board(true);
})();
