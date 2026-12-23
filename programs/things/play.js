const ThingsPlay = (() => {
  const random = n => Math.floor(Math.random()*n);
  const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
  const index = (x,y) => y*256+x;
  const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));

  // PROCmaze and PROCcreatemap. Each cell owns its north and west walls.
  function level(){
    const map = new Uint8Array(257*256), doors = new Map();
    const wall = (x,y) => map[index(x,y)] = y%8 ? 17 : 16;
    for(let y=0;y<=256;y++) for(let x=0;x<256;x++)
      if(y===0 || y===256 || x===255 || (x<=240 && (!(x%8)||!(y%8)))) wall(x,y);
    const seen = new Set();
    function carve(x,y){
      seen.add(index(x,y));
      const start=random(4);
      for(let i=0;i<4;i++){
        const [dx,dy]=dirs[(start-i+4)%4], a=x+dx,b=y+dy;
        if(a<0||a>=30||b<0||b>=32||seen.has(index(a,b))) continue;
        for(let k=1;k<8;k++) map[index(Math.max(x,a)*8+(dy?k:0),Math.max(y,b)*8+(dx?k:0))]=0;
        carve(a,b);
      }
    }
    carve(15,15);
    function door(x,y,step){
      const base=index(x*8,y*8), cells=[];
      map[base+step]=step===1?29:28;
      map[base+7*step]=step===1?27:26;
      for(let i=2;i<=6;i++){
        const pos=base+i*step;
        cells.push(pos);
        doors.set(pos,cells);
        map[pos]=step===1?32:33;
      }
    }
    for(let i=0;i<100;i++){
      door(random(30),1+random(31),1);
      door(1+random(29),random(32),256);
    }
    // The entrance has door jambs, but its player-only gap is permanent.
    map[index(240,249)]=28;
    map[index(240,255)]=26;
    for(let y=250;y<=254;y++) map[index(240,y)]=8;
    const corners=[0,29,26,20,27,16,21,25,28,19,17,24,18,23,22,30];
    for(let y=0;y<=256;y+=8) for(let x=0;x<=240;x+=8){
      const p=index(x,y);
      map[p]=corners[(x&&map[p-1]?1:0)+(map[p+256]?2:0)+(map[p+1]?4:0)+(map[p-256]?8:0)];
    }
    map[255]=20; map[index(255,256)]=19;
    const enemies=[];
    for(let i=0;i<71;i++){
      let x,y;
      do {x=1+random(238);y=1+random(254)} while(map[index(x,y)]||enemies.some(e=>e.x===x&&e.y===y));
      if(i<21) map[index(x,y)]=40+i%6;
      else {
        const kind=['random','clockwise','counter'][random(3)];
        enemies.push({x,y,kind,d:kind==='random'?random(8):random(4)*2,
          sprite:96+random(3),hp:15,magic:100,arrows:20,delay:2+random(20),wait:1});
      }
    }
    return {map,doors,enemies};
  }

  // Each row is one scanline of a monochrome sprite.
  const icons={
    Lightning:[
      '......####','.....####','....####','...####','..####','..#########',
      '.#########','.....####','....####','....###','...###','...##','..#'
    ],
    Fireball:[
      '.......#','......##','.....###','....####..#','..#.#####.#','.##########',
      '.#####.#####','#####..#####','####...#.###','###......###','.##......##','..##....##','....####'
    ],
    Arrow:[
      '.......######','........#####','.........####','........#####','.......###.##','......###...#',
      '.....###','.#..###','.#####','.####','.#####','##','#'
    ],
    Sword:[
      '..........###','.........####','........##.##','.......##.##','......##.##','.....##.##',
      '..#.##.##','..#####','...###','..#####','.##...#','###','##'
    ],
    Door:[
      '..##########','..######...#','..########.#','..########.#','..########.#','..########.#',
      '..#####..#.#','..#####..#.#','..########.#','..########.#','..########.#','..######...#','.############'
    ],
    Take:[
      '....######','....######','.....#..#','.....#..#','....#....#','...#......#',
      '...########','...########','...########','...########','...########','...########','....######'
    ],
    Heal:[
      '....####','....####','....####','....####','############','############',
      '############','############','....####','....####','....####','....####'
    ],
    Play:['..##','..####','..######','..########','..##########','..##########','..########','..######','..####','..##'],
    Pause:Array(10).fill('..###..###'),
    'Play again':[
      '.....#####','#..########','#.###....###','####......##','#####.....##','######....##',
      '..........##','..........##','..##.....###','...########','....######'
    ],
    'Music on':[
      '....########','....########','....##....##','....##....##','....##....##','....##....##',
      '....##....##','....##..####','....##.#####','..####.#####','.#####..###','.#####','..###'
    ],
    'Music off':[
      '....########','....########','....##','....##','....##..#...#','....##..##.##',
      '....##...###','....##..##.##','....##..#...#','..####','.#####','.#####','..###'
    ],
    'Sound effects on':[
      '......#...#','.....##....#','....###..#..#','#######...#.#','#######...#.#',
      '#######...#.#','#######...#.#','....###..#..#','.....##....#','......#...#'
    ],
    'Sound effects off':[
      '......#','.....##','....###.#...#','#######.##.##','#######..###.',
      '#######..###.','#######.##.##','....###.#...#','.....##','......#'
    ],
    Fullscreen:['#####..#####','#####..#####','##........##','##........##','##........##','','','##........##','##........##','##........##','#####..#####','#####..#####'],
    Exit:['...##..##','...##..##','...##..##','#####..#####','#####..#####','','','#####..#####','#####..#####','...##..##','...##..##','...##..##'],
    'Loading…':['##..##..##','##..##..##']
  };
  function icon(label){
    const rows=icons[label]||icons.Play;
    const x=Math.floor((14-Math.max(...rows.map(row=>row.length)))/2),y=Math.floor((14-rows.length)/2);
    let path='';
    rows.forEach((row,i)=>{
      for(const run of row.matchAll(/#+/g)){
        const width=run[0].length;
        path+='M'+(x+run.index)+' '+(y+i)+'h'+width+'v1h-'+width+'z';
      }
    });
    return `<svg class="ht-icon" data-icon="${label}" aria-hidden="true" viewBox="0 0 14 14" shape-rendering="crispEdges"><path fill="currentColor" d="${path}"/></svg>`;
  }
  function setIcon(button,label){
    button.title=label;
    button.setAttribute('aria-label',label);
    button.innerHTML=icon(label);
  }

  function render({showRate=false}={}){
    const rateControl=showRate?`<div class="ht-rate">
      <label for="ht-fps">Game frame rate</label><output for="ht-fps">30 fps</output>
      <input id="ht-fps" type="range" min="10" max="100" step="5" value="30" list="ht-marks">
      <datalist id="ht-marks"><option value="30" label="playable"></option><option value="50" label="original"></option></datalist>
      <div class="ht-scale"><span>10</span><span>30 <small>playable</small></span><span>50 <small>original</small></span><span>100</span></div>
    </div>`:'';
    const actions=['Lightning','Fireball','Arrow','Sword','Door','Heal'];
    const button=(label,attr='')=>`<button ${attr} aria-label="${label}" title="${label}">${icon(label)}</button>`;
    return `<div class="ht-play">
      <div class="ht-menu">${button('Loading…','disabled')}${button('Music on')}${button('Sound effects on')}${button('Fullscreen')}</div>
      <div class="ht-stage"><div class="ht-screen"><canvas width="320" height="208" aria-label="Halls of the Things maze"></canvas><div role="status"></div></div></div>
      <div class="ht-stats">
        ${['Health','Magic','Arrows'].map(name=>`<div>${name}<b>100</b><span><span></span></span></div>`).join('')}
        <div>Nasties<b>50</b></div><div>Nearest<b>—</b></div>
      </div>
      <svg class="ht-pad" viewBox="-80 -80 160 160" role="img" aria-label="Movement ring. Drag in any direction to walk. Return to centre or lift to stop.">
        <circle r="78" fill="#19211c" stroke="#52604e" stroke-width="2"/>
        <circle r="51" fill="#101612" stroke="#39483b"/>
        ${Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i})" d="M-7 -60 L0 -67 L7 -60" stroke="${i%2?'#738570':'#c0d2b8'}" stroke-width="3" fill="none"/>`).join('')}
        <g><circle r="24" fill="#344535" stroke="#a7cd72" stroke-width="2"/><circle r="7" fill="#a7cd72"/></g>
      </svg>
      <div class="ht-actions">${actions.map(name=>button(name,'data-act="'+name+'"')).join('')}</div>
    </div>
    ${rateControl}
    <details class="ht-help"><summary>How to play</summary>
    <div class="ht-key">${[...actions,'Take','Play again'].map(name=>`<span>${icon(name)}${name}</span>`).join('')}</div>
    <p>Drag the ring to walk. Your thumb can slide beyond it. Centre or lift to stop. Head down and left through the gap. Clear all 50 nasties. The compass points to the nearest one. Spells aim at the nearest visible enemy. Face a target to shoot an arrow or swing your sword. Tap Door to open or close a nearby door. Door changes to Take when a nearby bottle’s full value will fit. Tap Take to restore magic. Hold Heal to turn magic into health.</p>
    <p class="micro">Move with cursor keys or Z X ' / · Enter lightning · Shift fireball · Keypad 8 6 2 4 or 5 arrows · S sword · Space door · Ctrl take · H heal · P pause</p></details>`;
  }

  function init(root,{base='programs/things/',standalone=false}={}){
    const game=root.querySelector('.ht-play'), canvas=game.querySelector('canvas'), ctx=canvas.getContext('2d');
    const [start,musicButton,effectsButton,full]=game.querySelectorAll('.ht-menu button'), status=game.querySelector('[role=status]');
    const interaction=game.querySelector('[data-act="Door"]');
    const images={}, music=new Audio(), effects=new Set();
    music.loop=true; music.volume=.20;
    let musicOn=true, effectsOn=true, state='title', disposed=false, timer, player, enemies, map, doors, shots, tick, messageUntil;
    const stage=game.querySelector('.ht-stage'), screen=game.querySelector('.ht-screen');
    const stats=game.querySelector('.ht-stats'), values=stats.querySelectorAll('b'), bars=stats.querySelectorAll('span > span');
    let rows=22, sideStats=false;
    function fitMaze(){
      const expanded=game.classList.contains('expanded');
      sideStats=getComputedStyle(stats).display!=='none';
      const extra=sideStats?0:4;
      const {width,height}=stage.getBoundingClientRect();
      if(!width||!height)return;
      rows=expanded?Math.max(24,Math.min(32,Math.round(40*height/width)-extra)):22;
      const units=player?rows+extra:26;
      screen.style.width=expanded?Math.min(width,height*40/units)+'px':'';
      if(player){
        if(canvas.height!==units*8)canvas.height=units*8;
        draw();
      }
    }
    const resize=new ResizeObserver(fitMaze);
    resize.observe(stage);
    const burning=[];
    const pendingSteps=new Map(), pendingWeapons=[];
    const held=new Map(), controller=new AbortController();
    const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:controller.signal});
    const pad=['↖','↑','↗','←','•','→','↙','↓','↘'];
    const keys={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',KeyZ:'←',KeyX:'→',Quote:'↑',Slash:'↓',
      Enter:'Lightning',ShiftLeft:'Fireball',ShiftRight:'Fireball',Space:'Door',KeyS:'Sword',KeyH:'Heal',
      ControlLeft:'Take',ControlRight:'Take',Numpad5:'Arrow',Numpad8:'Bow0',Numpad6:'Bow1',Numpad2:'Bow2',Numpad4:'Bow3'};
    // Decode effects once. Each trigger gets its own voice so rapid shots overlap.
    const buffers=new Map();
    const effectURL=id=>base+'audio/HT'+id+'.wav';
    let mixer;
    try {
      const AudioEngine=window.AudioContext||window.webkitAudioContext;
      if(AudioEngine)mixer=new AudioEngine({latencyHint:'interactive'});
    } catch {} // Keep HTML audio available when Web Audio is unavailable.
    async function preload(id){
      try {
        const response=await fetch(effectURL(id),{signal:controller.signal});
        if(!response.ok)return;
        const buffer=await mixer.decodeAudioData(await response.arrayBuffer());
        if(!disposed)buffers.set(id,buffer);
      } catch {} // An individual missing buffer can still use the fallback.
    }
    if(mixer){
      for(const id of ['Arrow','Sword','Lightnin','FireBall','Hit','Door','Heal','PickUp','NastyDea','Cheer','MyDeath'])preload(id);
    }
    function syncMusic(){
      if(musicOn && state==='running' && !disposed){
        if(!music.src) music.src=base+'audio/amber.mp3';
        music.play().catch(()=>{});
      } else music.pause();
    }
    function syncEffects(){
      if(effectsOn && state==='running' && !disposed){
        if(mixer && mixer.state!=='running')mixer.resume().catch(()=>{});
      } else {
        for(const a of effects) a.stop ? a.stop() : a.pause();
        effects.clear();
      }
    }
    function fx(id){
      if(!effectsOn)return;
      if(buffers.has(id)&&mixer.state==='running'){
        const voice=mixer.createBufferSource();
        voice.buffer=buffers.get(id);
        voice.connect(mixer.destination);
        effects.add(voice);
        voice.onended=()=>effects.delete(voice);
        voice.start();
        return;
      }
      const a=new Audio(effectURL(id));
      effects.add(a);
      a.onended=()=>effects.delete(a);
      a.play().catch(()=>effects.delete(a));
    }
    let lastFrame, progress=0;
    // The standalone game keeps its fixed timing. The archive can vary simulation speed.
    let ticksPerMs=30/1000;
    const rate=root.querySelector('#ht-fps');
    if(rate){
      const output=root.querySelector('.ht-rate output');
      function updateRate(){
        const fps=rate.valueAsNumber;
        ticksPerMs=fps/1000;
        output.value=fps+' fps';
        rate.setAttribute('aria-valuetext',output.value+(fps===30?' playable':fps===50?' original':''));
      }
      listen(rate,'input',updateRate);
      updateRate();
    }
    function frame(now){
      progress+=Math.min(100,Math.max(0,now-lastFrame))*ticksPerMs;
      lastFrame=now;
      while(progress>=1&&state==='running'){
        progress--;
        update();
      }
      if(state==='running')timer=requestAnimationFrame(frame);
    }
    function change(next){
      state=next; held.clear(); pendingSteps.clear(); pendingWeapons.length=0; resetStick(); cancelAnimationFrame(timer);
      status.textContent={running:'',paused:'Paused',won:'All 50 nasties defeated!',lost:'Game over'}[state];
      setIcon(start,state==='running'?'Pause':state==='paused'?'Resume':'Play again');
      syncMusic();
      syncEffects();
      if(state==='running'){
        progress=0;
        lastFrame=performance.now();
        timer=requestAnimationFrame(frame);
      }
      if(state==='won'||state==='lost') fx(state==='won'?'Cheer':'MyDeath');
    }
    start.onclick=()=>{
      if(standalone && state==='title'){
        game.classList.remove('intro');
        if(!game.classList.contains('expanded')) full.click();
      }
      if(state==='running')return change('paused');
      if(state!=='paused'){
        ({map,enemies,doors}=level());
        player={x:248,y:248,d:2,hp:100,magic:100,arrows:100};
        burning.length=0; shots=[]; tick=messageUntil=0;
      }
      stats.classList.add('active');
      change('running'); fitMaze();
    };
    musicButton.onclick=()=>{
      musicOn=!musicOn;
      setIcon(musicButton,musicOn?'Music on':'Music off');
      syncMusic();
    };
    effectsButton.onclick=()=>{
      effectsOn=!effectsOn;
      setIcon(effectsButton,effectsOn?'Sound effects on':'Sound effects off');
      syncEffects();
    };
    function expand(on){
      game.classList.toggle('expanded',on);
      document.body.classList.toggle('ht-lock',on);
      setIcon(full,on?'Exit':'Fullscreen');
      if(!disposed)fitMaze();
    }
    full.onclick=async()=>{
      if(game.classList.contains('expanded')){
        if(document.fullscreenElement===game) await document.exitFullscreen();
        expand(false);
      } else {
        expand(true);
        try {await game.requestFullscreen?.()} catch {} // Keep viewport mode on mobile Safari.
      }
    };
    listen(document,'fullscreenchange',()=>expand(document.fullscreenElement===game));
    const pause=()=>{if(state==='running')change('paused')};
    listen(window,'blur',pause);
    listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
    const tile=(x,y)=>x<0||x>255||y<0||y>256?16:map[index(x,y)] || (player.x===x&&player.y===y?64:enemies.find(e=>e.x===x&&e.y===y)?.sprite||0);
    // The Acorn movement checks see weapon sprites on the map (lines 8920–8950).
    function movementTile(x,y){
      return tile(x,y)||shots.find(s=>s.used&&Math.round(s.x)===x&&Math.round(s.y)===y)?.sprite||0;
    }
    function hint(text){status.textContent=text;messageUntil=tick+54}
    function fire(actor,type,target){
      const cost={Lightning:2,Fireball:10,Arrow:1,Sword:0}[type], key=type==='Arrow'?'arrows':'magic';
      if(actor[key]<cost){if(actor===player&&key!=='magic')hint('Out of '+key);return}
      actor[key]-=cost;
      const [dx,dy]=dirs[actor.d%4], n=target?distance(actor,target):1;
      shots.push({x:actor.x,y:actor.y,dx:target?(target.x-actor.x)/n:dx,dy:target?(target.y-actor.y)/n:dy,
        target,life:type==='Fireball'?128:type==='Sword'?5:255,type,sprite:{Lightning:136,Fireball:132,Arrow:128+(target?target.y<actor.y?0:target.y>actor.y?2:target.x>actor.x?1:3:actor.d),Sword:140+actor.d}[type]});
      if(distance(actor,player)<21)fx({Lightning:'Lightnin',Fireball:'FireBall',Arrow:'Arrow',Sword:'Sword'}[type]);
    }
    const milkValue=pos=>8*(map[pos]-39);
    function nearbyMilk(mustFit=true){
      for(let y=player.y-1;y<=player.y+1;y++)for(let x=player.x-1;x<=player.x+1;x++){
        const pos=index(x,y);
        if(map[pos]>=40&&map[pos]<=45&&(!mustFit||player.magic+milkValue(pos)<=100))return pos;
      }
    }
    function updateInteraction(){
      const name=nearbyMilk()!==undefined?'Take':'Door';
      if(interaction.dataset.act!==name){
        interaction.dataset.act=name;
        setIcon(interaction,name);
      }
    }
    // Easter egg: clear only interior masonry and doors for this game.
    // The perimeter, entrance and eastern corridor stay exactly as they were.
    function openArena(){
      for(let y=1;y<256;y++)for(let x=1;x<240;x++){
        const pos=index(x,y);
        if(map[pos]>=16&&map[pos]<=33)map[pos]=0;
      }
      doors.clear(); // Open doorways must no longer be closable either.
    }
    function action(name){
      const p=player;
      if(name==='Sword'&&p.x===253&&p.y===2&&p.d===1&&doors.size)openArena();
      if(name==='Heal'){
        if(p.magic&&p.hp<100){p.magic--;p.hp++;if(tick%6===0)fx('Heal')}
        return;
      }
      if(name==='Take'){
        const pos=nearbyMilk();
        if(pos===undefined)return hint(nearbyMilk(false)===undefined?'Move beside milk':'Not enough room for milk');
        p.magic+=milkValue(pos);
        map[pos]=0;fx('PickUp');return;
      }
      if(name==='Door'){
        for(let y=p.y-1;y<=p.y+1;y++)for(let x=p.x-1;x<=p.x+1;x++){
          const pos=index(x,y), v=map[pos], cells=doors.get(pos);
          if(cells){
            if(cells.some(c=>tile(c%256,c>>8)!==v))return hint('Door blocked');
            for(const c of cells)map[c]=v>=32?0:cells[1]-cells[0]===1?32:33;
            fx('Door');return;
          }
        }
        return hint('Move beside a door');
      }
      if(name.startsWith('Bow')){p.d=+name[3];name='Arrow'}
      let target;
      if(name==='Lightning'||name==='Fireball'){
        target=enemies.filter(e=>ThingsAI.sight(p,e,tile).clear)
          .sort((a,b)=>distance(a,p)-distance(b,p))[0];
        if(!target)return;
      }
      fire(p,name,target);
    }
    function move(){
      const p=player;
      let x=0,y=0;
      // Sample movement once per object pass, retaining taps shorter than one tick.
      const inputs=pendingSteps.size?new Map([...pendingSteps,...held]):held;
      pendingSteps.clear();
      for(const key of inputs.values()){
        const i=pad.indexOf(key);
        if(i>=0){x+=i%3-1;y+=Math.floor(i/3)-1}
      }
      x=Math.sign(x); y=Math.sign(y);
      if(!x&&!y)return;
      p.d=x?x>0?1:3:y>0?2:0;
      const open=(x,y)=>[0,8].includes(movementTile(x,y));
      if(open(p.x+x,p.y+y)){p.x+=x;p.y+=y}
      else if(open(p.x+x,p.y))p.x+=x;
      else if(open(p.x,p.y+y))p.y+=y;
    }
    function press(id,key){
      if(state!=='running'||!key||held.get(id)===key)return;
      held.set(id,key);
      if(pad.includes(key))pendingSteps.set(id,key);
      else if(['Door','Take','Heal'].includes(key)){action(key);updateInteraction()}
      else pendingWeapons.push(key);
    }
    const ring=game.querySelector('.ht-pad'), knob=ring.querySelector('g');
    const headings=['→','↘','↓','↙','←','↖','↑','↗'];
    let thumb=null;
    function resetStick(){
      held.delete(thumb);
      thumb=null;
      knob.removeAttribute('transform');
    }
    function steer(e){
      if(e.pointerId!==thumb)return;
      const r=ring.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
      const radius=Math.hypot(x,y);
      // Keep capture through the neutral zone so the same thumb can resume.
      if(radius<r.width*.105){
        held.delete(thumb);
        knob.removeAttribute('transform');
        return;
      }
      const scale=Math.min(160/r.width,51/radius);
      knob.setAttribute('transform',`translate(${x*scale} ${y*scale})`);
      const direction=headings[(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8];
      if(held.has(thumb))held.set(thumb,direction);
      else press(thumb,direction);
    }
    ring.onpointerdown=e=>{
      e.preventDefault();
      if(thumb!==null||state!=='running'||e.button!==0)return;
      thumb=e.pointerId;
      ring.setPointerCapture(thumb);
      steer(e);
    };
    ring.onpointermove=steer;
    ring.onpointerup=ring.onpointercancel=ring.onlostpointercapture=e=>{
      if(e.pointerId===thumb)resetStick();
    };
    ring.oncontextmenu=e=>e.preventDefault();
    for(const b of game.querySelectorAll('[data-act]')){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.act)};
      b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>held.delete(e.pointerId);
      b.onclick=e=>{if(!e.detail){press('click',b.dataset.act);held.delete('click')}};
      b.oncontextmenu=e=>e.preventDefault();
    }
    listen(window,'keydown',e=>{
      if(e.target===rate&&e.code.startsWith('Arrow'))return;
      if(e.code==='Escape'&&game.classList.contains('expanded'))return full.click();
      if(e.code==='KeyP'&&!e.repeat)return start.click();
      if(state!=='running'||!keys[e.code]||e.altKey||e.metaKey)return;
      e.preventDefault();if(!e.repeat)press(e.code,keys[e.code]);
    });
    listen(window,'keyup',e=>held.delete(e.code));
    function advance(s){
      // Acorn lines 6190–6240 and 10200–10210: start at 1, reload with 2.
      if(s.type==='Fireball'){
        if(s.wait===1){s.wait=0;return true}
        s.wait=1;
      }
      if(--s.life===0)return false;
      // Acorn 5420–5530: strike once, hold the tile through visit four.
      if(s.type==='Sword'&&s.used)return true;
      if(s.type==='Fireball'){
        const n=distance(s,s.target);
        if(n>=1&&s.target.hp>=0){
          s.dx=(s.target.x-s.x)/n;
          s.dy=(s.target.y-s.y)/n;
        }
      }
      const oldX=s.x,oldY=s.y;
      s.x+=s.dx;s.y+=s.dy;s.used=true;
      const x=Math.round(s.x),y=Math.round(s.y);
      const victim=player.x===x&&player.y===y?player:enemies.find(e=>e.x===x&&e.y===y);
      if(victim){
        victim.hp-={Sword:20,Arrow:15,Fireball:10,Lightning:5}[s.type];
        if(victim===player)fx('Hit');
        else if(victim.hp<0){
          // ARM checkcollision leaves a weapon-specific body on the map.
          const pos=index(x,y);
          map[pos]=s.type==='Sword'?39:s.type==='Arrow'?38:34;
          if(map[pos]===34)burning.push({pos,delay:victim.delay,next:tick+victim.delay});
          enemies.splice(enemies.indexOf(victim),1);
          if(distance(victim,player)<21)fx('NastyDea');
        }
        // Acorn lines 6960–7080: lightning keeps travelling after an actor hit.
        if(s.type==='Lightning')return true;
        return s.type==='Sword'&&victim.hp>=0;
      }
      // Entrance tile 8 admits the player but blocks weapons like a wall.
      if(tile(x,y)===0)return true;
      if(s.type!=='Lightning')return false;
      // Reflect off the struck wall, reversing both axes at a corner.
      const hitX=map[index(x,Math.round(oldY))], hitY=map[index(Math.round(oldX),y)];
      if(hitX||!hitY)s.dx*=-1;
      if(hitY||!hitX)s.dy*=-1;
      s.x=oldX;s.y=oldY;
      return true;
    }
    function update(){
      tick++;
      // burningbody cycles sprites 34–37 at the nastie's movement interval.
      for(const body of burning){
        if(tick===body.next){
          map[body.pos]=map[body.pos]===37?34:map[body.pos]+1;
          body.next+=body.delay;
        }
      }
      if(tick>=messageUntil)status.textContent='';
      // Store the new position before firing, as in Acorn lines 8700–8820.
      move();
      for(const weapon of pendingWeapons)action(weapon);
      pendingWeapons.length=0;
      if([...held.values()].includes('Heal'))action('Heal');
      for(const e of enemies){
        if(--e.wait)continue;
        e.wait=e.delay;
        Object.assign(e,ThingsAI.move(e,e.kind,movementTile,!random(32),random(8)).enemy);
        const shot=ThingsAI.decide(e,player,tile,random(16));
        if(shot.allowed)fire(e,{arrow:'Arrow',fireball:'Fireball',lightning:'Lightning'}[shot.weapon],player);
      }
      shots=shots.filter(advance);
      draw();
      if(player.hp<0)change('lost');else if(!enemies.length)change('won');
    }
    function draw(){
      updateInteraction();
      const p=player, left=Math.max(0,Math.min(216,p.x-20)), top=Math.max(0,Math.min(257-rows,p.y-Math.floor(rows/2)));
      status.classList.toggle('player-high',(p.y-top)*8<=canvas.height*.35);
      ctx.fillStyle='black';ctx.fillRect(0,0,320,canvas.height);
      function sprite(id,x,y){ctx.drawImage(images[id],(x-left)*8,(y-top)*8)}
      for(let y=top;y<top+rows;y++)for(let x=left;x<left+40;x++){
        const v=map[index(x,y)];
        if(v)sprite(v,x,y);
      }
      for(const e of enemies)sprite(e.sprite,e.x,e.y);
      if(p.hp>=0)sprite(64+p.d,p.x,p.y);
      for(const s of shots)sprite(s.sprite,Math.round(s.x),Math.round(s.y));
      if(p.hp<0)sprite(50,p.x,p.y); // Acorn killmoi cross, above the final shot
      const near=enemies.reduce((a,b)=>!a||distance(b,p)<distance(a,p)?b:a,null);
      let bearing='—';
      if(near){
        const angle=Math.atan2(near.y-p.y,near.x-p.x);
        bearing=['E','SE','S','SW','W','NW','N','NE'][(Math.round(angle*4/Math.PI)+8)%8]+' '+distance(near,p);
      }
      const resources=[Math.max(0,p.hp),p.magic,p.arrows];
      if(sideStats){
        [...resources,enemies.length,bearing].forEach((v,i)=>{
          if(values[i].textContent===String(v))return;
          values[i].textContent=v;
          if(bars[i])bars[i].style.width=v+'%';
        });
        return;
      }
      const y=rows*8;
      ctx.fillStyle='#151b16';ctx.fillRect(0,y,320,32);
      ctx.font='10px monospace';
      ['Health','Magic','Arrows'].forEach((name,i)=>{
        const x=6+i*77,v=resources[i];
        ctx.fillStyle='#fff';ctx.fillText(name+' '+v,x,y+14);
        ctx.fillStyle='#394338';ctx.fillRect(x,y+19,68,5);
        ctx.fillStyle=['#ff7068','#69dcff','#ffdc54'][i];ctx.fillRect(x,y+19,v*.68,5);
      });
      ctx.fillStyle='#c7ed93';ctx.fillText('Nasties '+enemies.length,242,y+14);
      if(near)ctx.fillText(bearing,242,y+26);
    }
    const ids=['title',8,50,64,65,66,67,96,97,98,128,129,130,131,132,136,140,141,142,143];
    for(let i=16;i<=45;i++)if(i!==31)ids.push(i);
    Promise.all(ids.map(id=>{
      const img=images[id]=new Image();
      img.src=base+'sprites/'+id+'.png';
      return img.decode();
    })).then(()=>{
      if(disposed)return;
      ctx.drawImage(images.title,56,17);
      ctx.fillStyle='#c7ed93';ctx.font='12px monospace';
      ctx.fillText('THOMAS NEWCOMB  /  AUG 1996',62,190);
      start.disabled=false;setIcon(start,standalone?'Play game':'Start');
    }).catch(()=>status.textContent='Could not load sprites. Reload to retry.');
    requestAnimationFrame(()=>{if(!disposed&&!standalone)game.scrollIntoView({block:'center'})});
    return ()=>{disposed=true;resize.disconnect();controller.abort();cancelAnimationFrame(timer);syncMusic();syncEffects();mixer?.close().catch(()=>{});expand(false)};
  }
  return {render,init};
})();
