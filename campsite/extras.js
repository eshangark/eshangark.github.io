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

  // Original chess silhouettes in a 48-unit square.
  const art={
    K:'<path d="M24 4v10m-5-6h10M14 33C-2 14 14 10 21 19Q24 5 27 19C34 10 50 14 34 33Z"/><path class="cut" d="M14 29Q24 25 34 29M24 17v7"/>',
    Q:'<path d="M14 34 6 14l11 8 7-13 7 13 11-8-8 20Z"/><circle cx="6" cy="13" r="3"/><circle cx="24" cy="8" r="3"/><circle cx="42" cy="13" r="3"/><path class="cut" d="M14 29Q24 25 34 29"/>',
    R:'<path d="M12 34l3-14-5-4V7h6v5h5V7h6v5h5V7h6v9l-5 4 3 14Z"/><path class="cut" d="M15 20h18M15 29h18"/>',
    B:'<circle cx="24" cy="7" r="3"/><path d="M13 34l4-6Q5 22 24 9Q43 22 31 28l4 6Z"/><path class="cut" d="M29 14l-6 7m-6 7h14"/>',
    N:'<path d="M12 35Q13 29 23 22l-3-2-9 6-5-5 9-11 1-6 7 5Q39 8 37 35Z"/><path class="cut" d="M26 14q7 5 6 15M16 16h1"/>'
  };
  function icon(type){
    const el=document.createElement('span');
    el.className='man';
    el.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 48">'+art[type]+'<path d="M12 33h24l4 7v2H8v-2Z"/><path class="cut" d="M13 37h22"/></svg>';
    return el;
  }
  // Positions use the same internal orientation even on black-to-move days.
  function attacks(state,from,to){
    const dx=to.charCodeAt(0)-from.charCodeAt(0), dy=to[1]-from[1];
    const type=state[from].toUpperCase();
    if(type==='N')return Math.abs(dx*dy)===2;
    const steps=Math.max(Math.abs(dx),Math.abs(dy));
    if(type==='K')return steps===1;
    const diagonal=Math.abs(dx)===Math.abs(dy);
    if(!steps || (type==='B'&&!diagonal) || (type==='R'&&diagonal) || (!diagonal&&dx&&dy))return false;
    for(let i=1;i<steps;i++){
      const f=String.fromCharCode(from.charCodeAt(0)+i*Math.sign(dx));
      if(state[f+(Number(from[1])+i*Math.sign(dy))])return false;
    }
    return true;
  }
  function legal(state,from,to){
    if(names[state[to]] || state[to]==='k' || !attacks(state,from,to))return false;
    const next={...state,[to]:state[from]};
    delete next[from];
    const squares=Object.keys(next), king=squares.find(k=>next[k]==='K');
    return !squares.some(k=>!names[next[k]] && attacks(next,k,king));
  }
  const animate=(el,frames,ms)=>{
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.75,.3,1)'});
  };
  const names = {K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight'};
  const status = $('#puzzle p');
  const files = 'abcdefgh';
  let refresh, reply;
  function board(replay=false){
    clearTimeout(refresh);
    clearTimeout(reply);
    const now = new Date();
    const y=now.getFullYear(), m=now.getMonth(), d=now.getDate();
    const day = Date.UTC(y,m,d)/86400000;
    const weekday=(now.getDay()+6)%7;
    const week=Math.floor((day+3)/7);
    const bank=[dailyMates,dailyMates,mateTwo,mateTwo,mateThree,quietThree,mateFour][weekday];
    const index=weekday<2?day:weekday<4?week*2+weekday-2:week;
    const [position,line]=bank[index%bank.length].split(' ');
    const moves=line.match(/.{4}/g);
    const goal=(moves.length+1)/2;
    $('#puzzle-title').textContent='Mate in '+['','one','two','three','four'][goal];
    const pieces = {};
    for(const token of position.match(/.../g)) pieces[token.slice(1)] = token[0];
    // Mirror the position and swap colors for black-to-move days.
    const black = day%2===1;
    const side = black?'Black':'White';
    const label = square => black?square[0]+(9-Number(square[1])):square;
    let solved=false, selected, drag;
    try { solved=!replay && localStorage.getItem('camp-mate-day')===String(day); } catch {}
    const won='Checkmate! · Solved today';
    const apply=move=>{
      pieces[move.slice(2)]=pieces[move.slice(0,2)];
      delete pieces[move.slice(0,2)];
    };
    let ply=0, busy=false, mistake;
    if(solved){
      moves.forEach(apply);
      ply=moves.length;
    }
    $('#puzzle time').textContent = now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    const prompt=()=>side+' to move'+(goal>1?' · '+(ply/2+1)+' of '+goal:'');
    status.textContent=solved?won:prompt();
    const undo=$('#undo');
    undo.hidden=true;
    puzzle.classList.remove('wrong');
    puzzle.dataset.turn=side;
    puzzle.classList.toggle('won',solved);
    $('#reset').textContent=solved?'Play again':'Reset';
    const grid=$('#squares');
    grid.replaceChildren();
    for(let rank=8;rank>=1;rank--){
      for(const file of black?[...files].reverse():files){
        const square=file+rank;
        const cell=document.createElement('button');
        cell.dataset.square=square;
        if((file.charCodeAt(0)+Number(label(square)[1]))%2===0)cell.classList.add('dark');
        render(cell);
        if(rank===1)cell.dataset.file=file;
        if(file===(black?'h':'a'))cell.dataset.rank=label(square)[1];
        cell.tabIndex=-1;
        cell.onclick=event=>{
          if(event.detail && suppressClick)return;
          choose(cell);
        };
        cell.onpointerdown=e=>{
          if(busy || mistake || solved || !names[pieces[square]] || !e.isPrimary || e.button!==0)return;
          suppressClick=false;
          drag={cell,x:e.clientX,y:e.clientY,id:e.pointerId};
          cell.setPointerCapture(e.pointerId);
        };
        grid.append(cell);
      }
    }
    // One Tab stop for the board. Arrows follow the visual orientation for either color.
    const cells=Array.from(grid.children);
    const bySquare=Object.fromEntries(cells.map(c=>[c.dataset.square,c]));
    function render(cell){
      const square=cell.dataset.square,piece=pieces[square],type=piece?.toUpperCase();
      const white=piece && ((piece===type)!==black);
      cell.classList.toggle('white',!!white);
      cell.replaceChildren();
      if(piece)cell.append(icon(type));
      cell.setAttribute('aria-label',label(square)+(piece?(white?' white ':' black ')+names[type]:''));
      cell.classList.toggle('last',ply>0 && moves[ply-1].match(/../g).includes(square));
    }
    function slide(move,offset){
      const from=bySquare[move.slice(0,2)], to=bySquare[move.slice(2)];
      const a=from.getBoundingClientRect(), b=to.getBoundingClientRect();
      apply(move);
      cells.forEach(c=>c.classList.remove('last'));
      render(from);
      render(to);
      from.classList.add('last');
      to.classList.add('last');
      const start=offset?'scale(1.16)':'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)';
      animate(to.firstChild,[{transform:start},{transform:'none'}],210);
    }
    undo.onclick=()=>{
      if(!mistake)return;
      const {move,captured}=mistake;
      const from=move.slice(0,2),to=move.slice(2);
      slide(to+from);
      if(captured)pieces[to]=captured;
      cells.forEach(c=>c.classList.toggle('last',ply>0 && moves[ply-1].match(/../g).includes(c.dataset.square)));
      render(bySquare[to]);
      mistake=null;
      undo.hidden=true;
      puzzle.classList.remove('wrong');
      status.textContent=prompt();
      makeCurrent(bySquare[from]);
      current.focus();
    };
    let suppressClick=false;
    function clear(){
      selected?.removeAttribute('aria-pressed');
      selected=null;
    }
    function select(cell){
      clear();
      selected=cell;
      cell.setAttribute('aria-pressed','true');
    }
    function choose(cell,offset){
      makeCurrent(cell);
      if(solved || busy || mistake)return;
      const square=cell.dataset.square;
      if(names[pieces[square]]){
        if(selected===cell)clear();else select(cell);
        status.textContent=prompt();
        return;
      }
      if(!selected){status.textContent=prompt();return}
      const from=selected.dataset.square, move=from+square;
      if(!legal(pieces,from,square)){
        status.textContent='Illegal move';
        if(offset)animate(selected.firstChild,[{transform:offset},{transform:'none'}],180);
        animate(cell,[{backgroundColor:'#dc6653'},{}],350);
        return;
      }
      clear();
      if(move!==moves[ply]){
        mistake={move,captured:pieces[square]};
        slide(move,offset);
        status.textContent='Wrong move';
        puzzle.classList.add('wrong');
        undo.hidden=false;
        return;
      }
      ply++;
      slide(move,offset);
      if(ply<moves.length){
        busy=true;
        status.textContent=(black?'White':'Black')+' to move';
        puzzle.dataset.turn=black?'White':'Black';
        reply=setTimeout(()=>{
          slide(moves[ply++]);
          puzzle.dataset.turn=side;
          status.textContent=prompt();
          busy=false;
        },520);
        return;
      }
      solved=true;
      puzzle.classList.add('won');
      status.textContent=won;
      animate(status,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],300);
      $('#reset').textContent='Play again';
      try { localStorage.setItem('camp-mate-day',String(day)); } catch {}
    }
    grid.onpointerdown=()=>{suppressClick=false};
    grid.onpointermove=e=>{
      if(!drag || drag.id!==e.pointerId)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if(!drag.active && Math.hypot(x,y)<5)return;
      if(!drag.active){
        select(drag.cell);
        drag.active=true;
        drag.cell.classList.add('drag');
      }
      drag.offset='translate('+x+'px,'+y+'px)';
      drag.cell.firstChild.style.transform=drag.offset+' scale(1.16)';
      const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('#squares button');
      for(const c of cells)c.classList.toggle('over',c===over);
    };
    grid.onpointerup=grid.onpointercancel=e=>{
      if(!drag || drag.id!==e.pointerId)return;
      const last=drag;
      drag=null;
      if(!last.active)return;
      suppressClick=true;
      last.cell.firstChild.style.transform='';
      last.cell.classList.remove('drag');
      const dest=grid.querySelector('.over');
      dest?.classList.remove('over');
      if(e.type==='pointerup' && dest && dest!==last.cell)choose(dest,last.offset);
      else clear();
    };
    let current=cells.find(cell=>cell.firstChild && cell.classList.contains('white')!==black);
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
  puzzle.onclose=()=>{clearTimeout(refresh);clearTimeout(reply)};
  $('#reset').onclick=()=>board(true);
})();
