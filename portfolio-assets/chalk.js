(()=> {
  const cfg=JSON.parse(document.getElementById('projects-data').textContent);
  const views=[...document.querySelectorAll('[data-view]')], home=document.getElementById('work'), speech=document.getElementById('speech');
  const routes=new Map(views.map(v=>[v.id,v]));
  const groups=new Set(['games','comics','writing','tools','experience']);
  const gameIds=new Set(['tomorrow-screening','emperor']);
  const aliases={'about':'experience','more-samples':'writing','worklist':'work','star-game':'games'};
  const categoryFor=v=>v.dataset.categoryParent || (groups.has(v.id)?v.id:gameIds.has(v.id)?'games':v.id==='writing-workflow'?'tools':null);
  const propNames=['games','comics','writing','tools'];
  // Interpolate the actual ink silhouette, not a set of swapped icons.
  const ink=home.querySelector('.ink-mascot'), orbit=home.querySelector('.orbit');
  const reducedInk=window.matchMedia('(prefers-reduced-motion: reduce)');
  const inkShapes={"idle":[[145,62],[174,63],[196,78],[208,99],[211,113],[229,98],[247,110],[237,130],[217,143],[205,155],[206,180],[198,196],[182,203],[164,188],[153,171],[138,190],[119,207],[104,195],[107,176],[99,158],[76,157],[53,140],[58,120],[83,119],[99,127],[99,103],[108,79],[126,65]],"games":[[150,88],[175,81],[187.0,79.5],[199,78],[221,88],[229.0,99.5],[237,111],[246,142],[254,170],[251.0,180.5],[248,191],[235,198],[223.0,187.5],[211,177],[150,168],[89,177],[77.5,187.5],[66,198],[49,189],[49.0,178.0],[49,167],[57,141],[65,113],[72.0,101.5],[79,90],[102,79],[113.5,80.5],[125,82]],"comics":[[150,53],[168,81],[195,59],[201,89],[236,73],[225,104],[258,108],[238,127],[259,151],[227,156],[248,184],[210,175],[218,204],[188,182],[150,191],[128,176],[99,202],[99,175],[66,186],[77,158],[43,151],[65,130],[44,107],[76,104],[65,75],[100,88],[106,59],[132,82]],"writing":[[150,94],[173,81],[186.5,77.0],[200,73],[229,75],[233.5,83.5],[238,92],[239,119],[239,150],[239.5,163.0],[240,176],[222,186],[206.5,187.0],[191,188],[150,205],[110,188],[95.0,187.0],[80,186],[60,180],[60.5,167.5],[61,155],[62,129],[61,101],[65.5,90.0],[70,79],[101,75],[114.5,78.0],[128,81]],"tools":[[150,65],[179,66],[192.0,70.5],[205,75],[218,91],[220.0,103.5],[222,116],[240,115],[246,143],[235.0,147.0],[224,151],[215,174],[204.5,181.0],[194,188],[150,190],[111,190],[98.5,185.5],[86,181],[77,153],[65.0,149.5],[53,146],[54,118],[78,116],[79.5,103.5],[81,91],[98,75],[110.5,70.5],[123,66]]};
  inkShapes.intro=[[150,124],[168,124],[184,127],[198,133],[207,140],[215,146],[224,153],[233,161],[234,170],[225,178],[211,184],[196,188],[182,193],[167,196],[150,198],[133,196],[117,194],[100,191],[85,186],[74,178],[72,169],[77,161],[82,154],[84,146],[89,138],[99,130],[114,126],[132,124]];
  const inkFaces={intro:[0,26,.65],idle:[-4,-10,1],games:[0,-9,.86],comics:[0,-3,.94],writing:[0,-4,.9],tools:[0,-1,.91]};
  // Each expression is two eye ellipses (rx, ry, angle) and a two-curve mouth.
  const inkExpressions={
    idle:[5.5,8,-9,5.1,7.5,-9,147,143,152,147,157,142,152,147],
    intro:[5.5,8,-9,5.1,7.5,-9,147,143,152,147,157,142,152,147],
    games:[6.8,7.2,-15,6.4,7.3,13,144,142,152,148,160,142,152,148],
    comics:[6.3,9.2,0,6,9,0,147,144,151,134,157,144,152,155],
    writing:[5.9,8.1,-9,5.3,5.3,0,145,142,152,148,159,142,152,148],
    tools:[5.8,5.8,0,5.8,5.8,0,146,143,151,143,157,143,151,143]
  };
  for (const [mode,params] of Object.entries(inkExpressions)) params.push(mode==='writing'?0:1);
  const inkOrbs={intro:[[65,156,4],[239,137,6],[256,160,2],[52,177,2]],idle:[[49,100,3.3],[251,69,4.4],[268,137,3],[75,188,4]],games:[[78,67,6],[222,60,8],[263,108,4],[42,151,3]],comics:[[55,64,7],[252,63,7],[268,119,4],[42,167,3]],writing:[[48,91,5],[252,88,6],[269,144,4],[40,166,3]],tools:[[150,40,9],[239,71,5],[262,102,4],[42,85,3]]};
  const inkSeed=ink?.querySelector('.ink-seed');
  const inkPath=ink?.querySelector('.ink-body'), inkFace=ink?.querySelector('.ink-face-position'), inkDrops=[...ink?.querySelectorAll('.ink-orb')||[]], inkMarks=[...ink?.querySelectorAll('.ink-mark')||[]];
  const eyeNodes=[...ink.querySelectorAll('.ink-eyes .ink-eye')], inkMouth=ink.querySelector('.ink-pupils > path');
  const eyeCenters=[[139,132],[162,129]];
  const ellipseOutline=(rx,ry,angle)=>Array.from({length:12},(_,i)=>{
    const th=-Math.PI*3/4+i*Math.PI/6, a=angle*Math.PI/180;
    const x=rx*1.045*Math.cos(th),y=ry*1.045*Math.sin(th);
    return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  });
  const readingEyeOutline=[[-6,0],[-4.6,-3.3],[-2.6,-5.1],[0,-5.6],[2.6,-5.1],[4.6,-3.3],[6,0],[4.4,1.8],[2.8,-1.2],[0,-2.4],[-2.8,-1.2],[-4.4,1.8]];
  const gameEyeOutline=[[0,-8],[4.7,-7],[7.7,-3.7],[8,1],[6.2,5.9],[2,8],[-2.8,7.7],[-6.6,4.5],[-8,0],[-7,0],[0,0],[0,-7]];
  const eyeForms=Object.fromEntries(Object.entries(inkExpressions).map(([mode,params])=>[mode,eyeCenters.map(([cx,cy],i)=>{
    const base=mode==='games'?gameEyeOutline:mode==='writing'?readingEyeOutline:ellipseOutline(...params.slice(i*3,i*3+3));
    return base.map(([x,y])=>[cx+x,cy+y]);
  })]));
  let eyePoints=eyeForms.idle.map(e=>e.map(p=>p.slice()));
  let expression=inkExpressions.idle.slice();
  let inkMode='idle', inkFrame=0, inkMoving=false, inkPoints=inkShapes.idle.map(p=>p.slice()), faceValues=inkFaces.idle.slice(), orbValues=inkOrbs.idle.map(p=>p.slice()), markValues=inkMarks.map(g=>g.dataset.inkMark==='idle'?1:0), faceOpacity=1,sceneOpacity=1,inkBodyOpacity=1,inkDotsOpacity=1;
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function pathForInk(p){
    // Periodic cubic B-spline: continuous tangent and curvature at every join.
    const n=p.length,point=v=>v.map(x=>x.toFixed(2)).join(' ');
    const weighted=(a,b,c)=>a.map((v,k)=>(v+4*b[k]+c[k])/6);
    let d='M'+point(weighted(p[n-1],p[0],p[1]));
    for(let i=0;i<n;i++){
      const b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];
      d+=' C'+point(b.map((v,k)=>(2*v+c[k])/3))+' '+point(c.map((v,k)=>(2*v+b[k])/3))+' '+point(weighted(b,c,e));
    }
    return d+' Z';
  }
  function drawSeed(cy,rx,ry,opacity){
    if(!inkSeed)return;
    inkSeed.setAttribute('cy',cy);inkSeed.setAttribute('rx',rx);inkSeed.setAttribute('ry',ry);inkSeed.setAttribute('opacity',opacity);
  }
  function drawInk(){
    ink.style.opacity=sceneOpacity;
    inkPath.setAttribute('opacity',inkBodyOpacity);ink.querySelector('.ink-shadow').setAttribute('opacity',.065*inkDotsOpacity);
    inkPath.setAttribute('d',pathForInk(inkPoints));
    const [x,y,s]=faceValues;
    inkFace.setAttribute('opacity',faceOpacity);
    eyeNodes.forEach((eye,i)=>eye.setAttribute('d',pathForInk(eyePoints[i])));
    const [x0,y0,qx,qy,x1,y1,bx,by]=expression.slice(6);
    inkMouth.setAttribute('d','M'+x0+' '+y0+' Q'+qx+' '+qy+' '+x1+' '+y1+' Q'+bx+' '+by+' '+x0+' '+y0);
    inkMouth.setAttribute('opacity',expression[14]);

    inkFace.setAttribute('transform','translate('+x+' '+y+') translate(151 138) scale('+s+') translate(-151 -138)');
    inkDrops.forEach((o,i)=>{const [cx,cy,r]=orbValues[i];o.setAttribute('cx',cx);o.setAttribute('cy',cy);o.setAttribute('r',r);o.setAttribute('opacity',inkDotsOpacity);});
    inkMarks.forEach((m,i)=>m.setAttribute('opacity',markValues[i]));
  }
  const inkPlay=home.querySelector('.ink-loop-toggle');
  let inkLoop=!reducedInk.matches, cycleTimer=0;
  function canCycle(){
    return inkLoop&&!reducedInk.matches&&!home.hidden&&!document.hidden&&!hovered&&!home.querySelector('[data-category]:focus-visible');
  }
  function scheduleInkCycle(){
    clearTimeout(cycleTimer);
    if(!canCycle()||inkMoving||!['idle','intro'].includes(inkMode))return;
    const mode=inkMode;
    cycleTimer=setTimeout(()=>{
      if(canCycle()&&!inkMoving&&inkMode===mode){if(mode==='intro')previewInk('idle');else previewInk('intro');}
    },mode==='intro'?700:4700);
  }
  function fadeInk(){
    if(!canCycle()){staticInk('idle');return;}
    inkMoving=true;
    const t0=performance.now();
    function fade(now){
      const p=clamp((now-t0)/1350,0,1);
      const q=smooth(p), scale=1-.92*q;
      inkPoints=inkShapes.intro.map(([x,y])=>[150+(x-150)*scale,161+(y-161)*scale]);
      inkBodyOpacity=1-smooth(clamp((p-.12)/.88,0,1));
      inkDotsOpacity=0;faceOpacity=0;sceneOpacity=1;
      drawInk();
      if(p<1)inkFrame=requestAnimationFrame(fade);
      else {staticInk('intro');scheduleInkCycle();}
    }
    inkFrame=requestAnimationFrame(fade);
  }
  function renderInkPlay(){
    if(!inkPlay)return;
    inkPlay.hidden=reducedInk.matches;
    const label=inkLoop?inkPlay.dataset.pause:inkPlay.dataset.play;
    inkPlay.setAttribute('aria-label',label);inkPlay.title=label;
    inkPlay.querySelector('path').setAttribute('d',inkLoop?'M8 5v14M16 5v14':'M8 5l11 7-11 7Z');
  }
  function staticInk(mode){
    cancelAnimationFrame(inkFrame);inkMoving=false;inkMode=mode;ink.dataset.mood=mode;
    inkPoints=inkShapes[mode].map(p=>p.slice());faceValues=inkFaces[mode].slice();expression=inkExpressions[mode].slice();eyePoints=eyeForms[mode].map(e=>e.map(p=>p.slice()));
    orbValues=inkOrbs[mode].map(p=>p.slice());markValues=inkMarks.map(g=>g.dataset.inkMark===mode?1:0);
    sceneOpacity=inkBodyOpacity=inkDotsOpacity=faceOpacity=mode==='intro'?0:1;
    drawSeed(52,7,9,0);drawInk();
  }
  let blinkTimer=0, lastBlink=0;
  function blinkInk(){
    if(!ink||!inkLoop||reducedInk.matches||home.hidden||document.hidden||inkMoving||inkMode==='intro'||performance.now()-lastBlink<1300)return;
    lastBlink=performance.now();
    ink.classList.add('ink-blink');
    clearTimeout(blinkTimer);
    blinkTimer=setTimeout(()=>ink.classList.remove('ink-blink'),260);
  }
  function settleInk(){
    scheduleInkCycle();
    if(!inkLoop||reducedInk.matches||home.hidden||inkMode==='intro')return;
    const mode=inkMode;
    setTimeout(()=>{if(inkMode===mode)blinkInk();},450);
    if(mode==='idle')setTimeout(()=>{if(inkMode===mode)blinkInk();},2950);
  }
  function previewInk(selected){
    if(!ink)return;
    if(inkMode===selected){scheduleInkCycle();return;}
    clearTimeout(cycleTimer);
    const waking=inkMode==='intro'&&selected==='idle',retracting=selected==='intro';
    const seedFall=waking&&inkLoop;
    if(!seedFall){drawSeed(143,7,9,0);}
    inkMode=selected;ink.dataset.mood=selected;
    clearTimeout(blinkTimer);ink.classList.remove('ink-blink');
    cancelAnimationFrame(inkFrame);
    const meltStrength=(waking||retracting)?.08:inkMoving?.32:1; inkMoving=true;
    const dest=inkShapes[selected], faceEnd=inkFaces[selected], orbEnd=inkOrbs[selected], markEnd=inkMarks.map(g=>g.dataset.inkMark===selected?1:0);
    if(reducedInk.matches||home.hidden){staticInk(selected);return;}
    const start=inkPoints.map(p=>p.slice()), expression0=expression.slice(), eye0=eyePoints.map(e=>e.map(p=>p.slice())), f0=faceValues.slice(), o0=orbValues.map(p=>p.slice()), m0=markValues.slice(), opacity0=faceOpacity, scene0=sceneOpacity,body0=inkBodyOpacity,dots0=inkDotsOpacity,t0=performance.now();
    function frame(now){
      const phase=clamp((now-t0)/(seedFall?2600:retracting?1150:780),0,1);
      const t=seedFall?clamp((phase-.49)/.51,0,1):phase;
      if(seedFall){
        sceneOpacity=1;
        const q=clamp((phase-.06)/.27,0,1), drop=Math.pow(q,1.8);
        const seedAlpha=smooth(clamp(phase/.10,0,1))*(1-smooth(clamp((phase-.30)/.06,0,1)));
        drawSeed(mix(52,161,drop),7-1.65*Math.sin(q*Math.PI),8+4*Math.sin(q*Math.PI),seedAlpha);
        // One solid ink silhouette spreads from the falling drop.
        inkBodyOpacity=smooth(clamp((phase-.30)/.085,0,1));
        inkDotsOpacity=smooth(clamp((phase-.55)/.26,0,1));
      }else{
        sceneOpacity=mix(scene0,1,smooth(clamp(phase/.26,0,1)));
        inkBodyOpacity=mix(body0,1,smooth(clamp(phase/.26,0,1)));
        inkDotsOpacity=mix(dots0,retracting?0:1,smooth(clamp(phase/(retracting?.75:.40),0,1)));
      }
      // A downward-running wave collapses the old outline into a shallow puddle;
      // the new outline wells back up from it, point by point.
      const wave=Math.sin(Math.PI*t);
      inkPoints=start.map((p,i)=>{
        const delay=.10*Math.sin(i/start.length*Math.PI*2);
        const u=smooth(clamp(t+delay*wave,0,1));
        const x=mix(p[0],dest[i][0],u), y=mix(p[1],dest[i][1],u);
        const melt=Math.pow(wave,1.3)*meltStrength;
        return [150+(x-150)*(1+.19*melt)+Math.sin(i*.8+t*5)*3.5*melt,198+(y-198)*(1-.53*melt)];
      });
      if(seedFall&&phase<.49){
        const grow=.09+.91*(1-Math.pow(1-clamp((phase-.30)/.19,0,1),2));
        inkPoints=inkShapes.intro.map(([x,y])=>[150+(x-150)*grow,161+(y-161)*grow]);
      }
      const u=smooth(t), melt=Math.pow(wave,1.3)*meltStrength;
      expression=expression0.map((v,i)=>mix(v,inkExpressions[selected][i],u));
      eyePoints=eye0.map((e,i)=>e.map((p,j)=>p.map((v,k)=>mix(v,eyeForms[selected][i][j][k],u))));
      faceValues=[mix(f0[0],faceEnd[0],u),198+(138+mix(f0[1],faceEnd[1],u)-198)*(1-.53*melt)-138,mix(f0[2],faceEnd[2],u)*(1-.43*melt)];
      orbValues=o0.map((o,i)=>{
        const [x,y,r]=o.map((v,j)=>mix(v,orbEnd[i][j],u));
        // Tiny droplets are pulled back toward the body, and spill out again.
        return [mix(x,150,.34*melt),mix(y,169,.60*melt),Math.max(2,r*(1+.22*melt))];
      });
      markValues=m0.map((v,i)=>t<.32?mix(v,0,smooth(t/.32)):markEnd[i]*smooth(clamp((t-.60)/.40,0,1)));
      faceOpacity=mix(opacity0,retracting?0:1,retracting?smooth(clamp(t/.65,0,1)):smooth(clamp((t-.18)/.62,0,1)));
      drawInk();
      if(phase<1)inkFrame=requestAnimationFrame(frame);else {inkMoving=false;drawSeed(52,7,9,0);if(retracting)fadeInk();else settleInk();}
    }
    inkFrame=requestAnimationFrame(frame);
  }
  if(ink&&orbit){
    orbit.addEventListener('pointerenter',blinkInk);
    orbit.addEventListener('pointermove',blinkInk,{passive:true});
    orbit.addEventListener('pointerleave',blinkInk);
  }
  const setPreview=(i=-1)=>{
    speech.textContent=i<0?cfg.initial:cfg.categories[i].bubble;
    const selected=i<0?'idle':propNames[i];
    previewInk(selected);
    document.querySelectorAll('[data-prop]').forEach(g=>{if(g.dataset.prop===selected)g.removeAttribute('hidden');else g.setAttribute('hidden','');});
  };
  let hovered=null, previewReset=0;
  document.querySelectorAll('[data-category]').forEach(a=>{
    const i=Number(a.dataset.category);
    a.addEventListener('pointerenter',()=>{clearTimeout(previewReset);hovered=a;setPreview(i);});
    a.addEventListener('pointerleave',()=>{hovered=null;clearTimeout(previewReset);previewReset=setTimeout(()=>{if(!hovered)setPreview(a.matches(':focus-visible')?i:-1);},110);});
    a.addEventListener('focus',()=>{clearTimeout(previewReset);setPreview(i);});
    a.addEventListener('blur',()=>{clearTimeout(previewReset);setPreview(hovered?Number(hovered.dataset.category):-1);});
    a.addEventListener('pointerdown',()=>setPreview(i));
  });
  function route(focus=false){
    const hash=location.hash.slice(1), id=aliases[hash]||hash, target=document.getElementById(hash);
    const view=routes.get(id)||target?.closest('[data-view]')||home;
    const prev=document.querySelector('[data-view]:not([hidden])');
    views.forEach(v=>v.hidden=v!==view);
    if(view!==prev){clearTimeout(previewReset);clearTimeout(cycleTimer);hovered=null;setPreview();if(view===home)scheduleInkCycle();}
    const category=categoryFor(view);
    document.querySelectorAll('.nav a:not(.language)').forEach(a=>{if(a.hash==='#'+category)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    if(view!==prev){view.classList.remove('motion-in');requestAnimationFrame(()=>view.classList.add('motion-in'));}
    document.getElementById('main').scrollTop=0;
    if(view!==prev){view.querySelectorAll('.game-copy,.comic-copy,.archive-body,.experience-history,.about-intro').forEach(reader=>reader.scrollTop=0);}
    if(hash&&target&&target!==view){requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
    else{window.scrollTo({top:0,behavior:'instant'});if(focus&&view!==home)view.querySelector('[tabindex="-1"]')?.focus({preventScroll:true});}
    // Stop third-party video or gameplay when navigating away.
    if(prev&&prev!==view)prev.querySelectorAll('.media-launch iframe').forEach(frame=>{frame.remove();});
    document.querySelectorAll('.media-launch').forEach(box=>{if(!box.querySelector('iframe'))box.querySelector('button').hidden=false;});
  }
  window.addEventListener('hashchange',()=>route(true));
  document.querySelectorAll('.nav .language').forEach(a=>a.addEventListener('click',()=>{a.href=a.href.split('#')[0]+location.hash;}));
  document.querySelectorAll('a[href="#work"]').forEach(a=>a.addEventListener('click',()=>{if(location.hash==='#work')window.scrollTo({top:0,behavior:'smooth'});}));
  document.querySelectorAll('[data-memory]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-memory]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));document.querySelectorAll('[data-record]').forEach(r=>r.hidden=r.dataset.record!==b.dataset.memory);}));
  document.querySelectorAll('[data-gallery]').forEach(g=>{
    const slides=[...g.querySelectorAll('[data-slide]')],prev=g.querySelector('[data-prev]'),next=g.querySelector('[data-next]'),count=g.querySelector('[data-count]'),play=g.querySelector('[data-play]');
    if(!slides.length)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let i=0,playing=!motion.matches,timer=null,hovering=false,focused=false;
    const view=g.closest('[data-view]');
    const show=(automatic=false)=>{
      count.setAttribute('aria-live',automatic?'off':'polite');
      slides.forEach((s,n)=>s.hidden=n!==i);
      count.textContent=(i+1)+' / '+slides.length;
      prev.disabled=next.disabled=slides.length<2;
    };
    const renderPlay=()=>{
      if(!play)return;
      const label=playing?play.dataset.pauseLabel:play.dataset.playLabel;
      play.setAttribute('aria-label',label);play.title=label;
      play.querySelector('span').textContent=playing?'Ⅱ':'▶';
      play.disabled=slides.length<2;
    };
    const schedule=()=>{
      clearTimeout(timer);timer=null;
      if(playing&&!view?.hidden&&!document.hidden&&!hovering&&!focused&&slides.length>1){
        timer=setTimeout(()=>{i=(i+1)%slides.length;show(true);schedule();},6000);
      }
    };
    const stop=()=>{playing=false;renderPlay();schedule();};
    const move=(offset)=>{stop();i=(i+offset+slides.length)%slides.length;show();};
    prev.addEventListener('click',()=>move(-1));
    next.addEventListener('click',()=>move(1));
    play?.addEventListener('click',()=>{playing=!playing;if(playing)focused=false;renderPlay();schedule();});
    g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;schedule();}});
    g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;schedule();}});
    g.addEventListener('focusin',()=>{focused=true;schedule();});
    g.addEventListener('focusout',e=>{focused=g.contains(e.relatedTarget);schedule();});
    window.addEventListener('hashchange',()=>{hovering=false;focused=false;schedule();});
    document.addEventListener('visibilitychange',schedule);
    motion.addEventListener('change',e=>{if(e.matches)stop();});
    show();renderPlay();requestAnimationFrame(schedule);
  });
  document.querySelectorAll('[data-media]').forEach(b=>b.addEventListener('click',()=>{
    const box=b.closest('.media-launch'),f=document.createElement('iframe');f.src=b.dataset.media;f.title=b.dataset.title;f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.loading='lazy';box.prepend(f);b.hidden=true;
  }));
  route(false);
  // One project directory and a three-card perspective stage on wide screens.
  // Narrow screens retain native touch scrolling and the same source-order cards.
  const gameBrowser=document.querySelector('[data-game-browser]');
  if(gameBrowser){
    const track=gameBrowser.querySelector('[data-game-carousel]');
    const list=gameBrowser.querySelector('[data-game-list]');
    const prev=gameBrowser.querySelector('[data-game-prev]');
    const next=gameBrowser.querySelector('[data-game-next]');
    const position=gameBrowser.querySelector('[data-game-position]');
    const auto=gameBrowser.querySelector('[data-game-play]');
    const gameView=gameBrowser.closest('[data-view]');
    const zh=document.documentElement.lang.startsWith('zh');
    const large=matchMedia('(min-width:60rem) and (min-height:441px)');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const cards=[...track.children].filter(el=>el.classList.contains('category-card'));
    let current=0, timer=0, pending=null, autoTimer=0, playing=!reduce.matches, hovering=false, interacting=false;
    const cycleDuration=3000;let remaining=cycleDuration,startedAt=null,progressAnimation=null;
    const slides=[], buttons=[], progressFills=[];
    cards.forEach((card,i)=>{
      const title=card.querySelector('h2').textContent.trim();
      const slide=document.createElement('div');
      slide.className='game-slide';slide.setAttribute('role','group');slide.setAttribute('aria-roledescription',zh?'作品':'slide');
      slide.setAttribute('aria-label',title+' · '+(i+1)+' / '+cards.length);
      card.before(slide);slide.append(card);
      slides.push(slide);
      const button=document.createElement('button');
      button.type='button';const label=document.createElement('span');label.textContent=title;const line=document.createElement('i');line.className='game-directory-progress';line.setAttribute('aria-hidden','true');label.append(line);progressFills.push(line);button.append(label);button.addEventListener('click',()=>select(i,true));
      list.append(button);buttons.push(button);
      card.querySelector('.card-link')?.addEventListener('click',event=>{
        if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&event.button===0&&large.matches&&current!==i) update(i);
      });
    });
    function measure(){
      if(!track.clientWidth||!large.matches)return;
      const h=Math.max(0,...slides.map(slide=>slide.offsetHeight));
      if(h)track.style.setProperty('--carousel-height',(h+16)+'px');
    }
    function offset(i){
      return slides[i].getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft-track.clientLeft;
    }
    // A circular directory: the current title stays at the visual center.
    // Animate actual position changes; wrapped titles exit and enter at opposite ends.
    const directoryAnimations=[];
    function stopDirectoryMotion(){directoryAnimations.splice(0).forEach(animation=>animation.cancel());}
    function directorySnapshot(){return buttons.map(button=>({top:button.getBoundingClientRect().top,font:parseFloat(getComputedStyle(button).fontSize),order:Number(button.style.order||0)}));}
    function layoutDirectory(old,previous){
      const count=buttons.length, middle=Math.floor(count/2);
      buttons.forEach((button,n)=>{button.style.order=large.matches?String((n-current+middle+count)%count):'';});
      if(!previous||reduce.matches||!large.matches)return;
      let shift=(current-old+count)%count;if(shift>count/2)shift-=count;
      const after=directorySnapshot();
      buttons.forEach((button,n)=>{
        const first=previous[n],last=after[n],dy=first.top-last.top;
        const wrapped=shift>0?last.order>first.order:last.order<first.order;
        const timing={duration:520,easing:'cubic-bezier(.22,.75,.25,1)'};
        if(wrapped){
          const direction=Math.sign(shift),travel=button.getBoundingClientRect().height+10;
          directoryAnimations.push(button.animate([
            {transform:`translateY(${dy}px)`,opacity:1,offset:0},
            {transform:`translateY(${dy-direction*travel}px)`,opacity:0,offset:.35},
            {transform:`translateY(${direction*travel}px)`,opacity:0,offset:.36},
            {transform:'translateY(0)',opacity:1,offset:1}
          ],timing));
        }else if(Math.abs(dy)>.1){directoryAnimations.push(button.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],timing));}
        const label=button.querySelector('span');
        if(first.font&&last.font&&first.font!==last.font){directoryAnimations.push(label.animate([{transform:`scale(${first.font/last.font})`},{transform:'scale(1)'}],timing));}
      });
    }
    function update(i,announce=false){
      position.setAttribute('aria-live',announce?'polite':'off');
      const target=(i+cards.length)%cards.length,old=current;
      const previous=large.matches&&old!==target&&track.hasAttribute('data-animated')&&!reduce.matches&&list.clientWidth?directorySnapshot():null;
      stopDirectoryMotion();
      if(target!==current){freeze();remaining=cycleDuration;current=target;progressFills[current].style.transform='scaleX(0)';}
      slides.forEach((slide,n)=>{
        const forward=(n-current+cards.length)%cards.length;
        const state=forward===0?'center':forward===1?'right':forward===cards.length-1?'left':forward<=cards.length/2?'off-right':'off-left';
        slide.dataset.state=state;
        slide.inert=large.matches&&!['center','left','right'].includes(state);
        cards[n].inert=slide.inert;
        buttons[n].setAttribute('aria-current',String(n===current));
      });
      layoutDirectory(old,previous);
      position.textContent=(current+1)+' / '+cards.length;
      prev.disabled=next.disabled=cards.length<2;
      if(!large.matches){
        const item=buttons[current],r=item.getBoundingClientRect(),lr=list.getBoundingClientRect();
        if(r.left<lr.left||r.right>lr.right)list.scrollLeft+=r.left-lr.left;
      }
      requestAnimationFrame(measure);
    }
    function select(i,animate,automatic=false){
      const target=(i+cards.length)%cards.length,old=current;
      update(target,!automatic);
      if(!large.matches&&track.clientWidth){
        pending=target;
        const wrap=Math.abs(old-target)>1;
        track.scrollTo({left:offset(target),behavior:animate&&!reduce.matches&&!wrap?'smooth':'instant'});
      }
      if(large.matches)track.scrollLeft=0;
      schedule();
    }
    function settled(){
      if(large.matches||!track.clientWidth)return;
      let n=0,best=Infinity;
      slides.forEach((slide,i)=>{const d=Math.abs(offset(i)-track.scrollLeft);if(d<best){best=d;n=i;}});
      if(pending!==null&&(best>4||n!==pending))return;
      pending=null;if(n!==current)update(n,true);schedule();
    }
    if('onscrollend' in track)track.addEventListener('scrollend',settled);
    else track.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(settled,150)},{passive:true});
    function renderAutoplay(){
      auto.innerHTML=playing?'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7.5 5.5v9 M12.5 5.5v9"/></svg>':'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 5.5 14 10 7 14.5Z"/></svg>';
      const label=playing?(zh?'暂停自动轮播':'Pause autoplay'):(zh?'开始自动轮播':'Start autoplay');
      auto.setAttribute('aria-label',label);auto.title=label;auto.disabled=cards.length<2;
    }
    function freeze(){
      clearTimeout(autoTimer);
      if(startedAt!==null){remaining=Math.max(0,remaining-(performance.now()-startedAt));startedAt=null;}
      if(progressAnimation){progressAnimation.cancel();progressAnimation=null;}
      progressFills[current].style.transform='scaleX('+(1-remaining/cycleDuration)+')';
    }
    function schedule(){
      freeze();
      if(playing&&!gameView.hidden&&!document.hidden&&!hovering&&!interacting&&cards.length>1&&!gameBrowser.querySelector(':focus-visible')){
        startedAt=performance.now();
        const from=1-remaining/cycleDuration;
        if(!reduce.matches&&progressFills[current].animate){
          progressAnimation=progressFills[current].animate([{transform:'scaleX('+from+')'},{transform:'scaleX(1)'}],{duration:remaining,easing:'linear',fill:'forwards'});
        }
        autoTimer=setTimeout(()=>select(current+1,true,true),Math.max(0,remaining));
      }
    }
    auto.addEventListener('click',()=>{playing=!playing;renderAutoplay();schedule();});
    gameBrowser.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;schedule();}});
    gameBrowser.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;schedule();}});
    gameBrowser.addEventListener('focusin',()=>requestAnimationFrame(schedule));
    gameBrowser.addEventListener('focusout',()=>requestAnimationFrame(schedule));
    track.addEventListener('pointerdown',()=>{interacting=true;if(!large.matches)pending=null;schedule();},{passive:true});
    window.addEventListener('pointerup',()=>{if(interacting){interacting=false;schedule();}},{passive:true});
    window.addEventListener('pointercancel',()=>{if(interacting){interacting=false;schedule();}},{passive:true});
    reduce.addEventListener('change',()=>{if(reduce.matches)playing=false;renderAutoplay();schedule();});
    document.addEventListener('visibilitychange',schedule);
    prev.addEventListener('click',()=>select(current-1,true));next.addEventListener('click',()=>select(current+1,true));
    const sync=()=>{if(!track.clientWidth)return;track.removeAttribute('data-animated');update(current);if(!large.matches){pending=current;track.scrollTo({left:offset(current),behavior:'instant'});}else{pending=null;track.scrollLeft=0;}requestAnimationFrame(()=>{measure();requestAnimationFrame(()=>track.setAttribute('data-animated',''));});};
    large.addEventListener('change',sync);
    const ro=new ResizeObserver(()=>{measure()});ro.observe(track);slides.forEach(s=>ro.observe(s));
    window.addEventListener('hashchange',()=>{hovering=false;interacting=false;schedule();requestAnimationFrame(sync);});
    track.setAttribute('data-ready','');
    update(current);renderAutoplay();requestAnimationFrame(()=>{sync();schedule();});
  }
  // A calm idle cycle: ink, emergence, rest, dissolve. Category previews win.
  if(ink){
    if(!home.hidden&&inkLoop)staticInk('intro');else staticInk('idle');
    renderInkPlay();scheduleInkCycle();
    inkPlay?.addEventListener('click',()=>{
      inkLoop=!inkLoop;renderInkPlay();clearTimeout(cycleTimer);
      if(!inkLoop){clearTimeout(blinkTimer);ink.classList.remove('ink-blink');if(['intro','idle'].includes(inkMode))staticInk('idle');}
      else scheduleInkCycle();
    });
    reducedInk.addEventListener('change',()=>{
      inkLoop=!reducedInk.matches;renderInkPlay();clearTimeout(cycleTimer);
      if(reducedInk.matches)staticInk(inkMode==='intro'?'idle':inkMode);else scheduleInkCycle();
    });
    document.addEventListener('visibilitychange',scheduleInkCycle);
  }
})();