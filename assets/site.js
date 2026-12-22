{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const toast=t=>{const b=$('#toast');b.textContent=t;b.hidden=false;clearTimeout(b.t);b.t=setTimeout(()=>b.hidden=true,2600)};

// Theme
const tint=()=>{$('meta[name=theme-color]').content=root.dataset.theme==='light'?'#f5f5f0':'#0a0a0a'};
tint();
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.theme=root.dataset.theme}catch{}tint()};

// Break it, then build it again
const br=$('#break');
br.onclick=()=>{
  const on=document.body.classList.toggle('broken'),r=n=>(Math.random()-.5)*n;
  $$('h1 b,.st').forEach(e=>e.style.transform=on?`translate(${r(90)}px,${r(150)}px) rotate(${r(110)}deg)`:'');
  br.textContent=on?'Build it again':'Break it';
  toast(on?'You broke it. That is how it starts.':'Fixed. On to the next thing.');
};

// Stickers can be dragged around
$$('[data-drag]').forEach(e=>{
  let x=0,y=0,sx,sy;
  e.onpointerdown=v=>{sx=v.clientX-x;sy=v.clientY-y;e.setPointerCapture(v.pointerId);e.classList.add('hold')};
  e.onpointermove=v=>{if(!e.classList.contains('hold'))return;x=v.clientX-sx;y=v.clientY-sy;e.style.setProperty('--dx',x+'px');e.style.setProperty('--dy',y+'px')};
  e.onpointerup=e.onpointercancel=()=>e.classList.remove('hold');
});

// Mouse extras: square cursor ring and magnetic buttons
if(mouse&&!calm){
  const ring=document.createElement('div');ring.id='ring';ring.style.transform='translate(-99px,-99px)';document.body.append(ring);
  let mx=-99,my=-99,x=-99,y=-99,run=0;
  const step=()=>{x+=(mx-x)*.22;y+=(my-y)*.22;ring.style.transform=`translate(${x}px,${y}px)`;run=Math.abs(mx-x)+Math.abs(my-y)>.3?requestAnimationFrame(step):0};
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;ring.classList.toggle('on',!!e.target.closest?.('a,button,summary,.st'));if(!run)run=requestAnimationFrame(step)},{passive:true});
  $$('[data-mag]').forEach(b=>{
    b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.18}px)`};
    b.onpointerleave=()=>b.style.transform=''});
}

// Typewriter line
const ty=$('#type');
if(ty&&!calm){
  const lines=[ty.textContent,'Breaking a kernel build','Waiting on storage, not the GPU','Reading the logs, properly this time','Fine-tuning Llama-3 on a T4','It boots. Most days.'];
  let i=0,n=lines[0].length,del=true;
  const tick=()=>{
    if(document.hidden)return setTimeout(tick,800);
    n+=del?-1:1;ty.textContent=lines[i].slice(0,n)||'\u200b';
    let wait=del?22:48;
    if(del&&n<=0){del=false;i=(i+1)%lines.length}else if(!del&&n>=lines[i].length){del=true;wait=2200}
    setTimeout(tick,wait)};
  setTimeout(tick,3200);
}

// GitHub repos: fetched only when asked for, then filterable
const load=$('#load');
if(load)load.onclick=async()=>{
  const list=$('#repos'),msg=$('#repomsg'),q=$('#q');
  load.disabled=true;msg.textContent='Loading from GitHub…';
  try{
    const r=await fetch('https://api.github.com/users/iamharshit188/repos?sort=updated&per_page=100');
    if(!r.ok)throw 0;
    const repos=(await r.json()).filter(x=>!x.fork);
    list.replaceChildren(...repos.map(x=>{
      const li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('span');
      a.href=x.html_url;a.textContent=x.name;
      s.textContent=[x.language,x.description].filter(Boolean).join(' · ')||'No description yet';
      li.append(a,s);return li}));
    const count=()=>{const t=q.value.toLowerCase();let n=0;for(const li of list.children){li.hidden=!li.textContent.toLowerCase().includes(t);n+=!li.hidden}msg.textContent=n+' repos, most recently updated first.'};
    q.oninput=count;count();load.hidden=true;$('#find').hidden=false;q.focus({preventScroll:true});
  }catch{msg.textContent='GitHub did not answer. Try again in a bit, or open the profile directly.';load.disabled=false}
};

// Terminal, logo clicks and kernel mode
const term=$('#term');
if(term){
  const log=$('#log'),inp=$('#cmd'),ker=$('#kernel');
  const boot=()=>{
    if(term.open)term.close();if(ker.open)return;
    const lines=['> KERNEL MODE','> user: harshit (root, for now)','> modules: pytorch llama3 gdal flutter supabase','> loading firmware ........ mismatch','> panic. reading logs ...','> found it. patching ...','> rebooting ........ ok','> it boots.'];
    const pre=ker.querySelector('pre');pre.textContent='';ker.showModal();
    let i=0;const t=setInterval(()=>{if(i>=lines.length||!ker.open)return clearInterval(t);pre.textContent+=lines[i++]+'\n'},calm?0:260)};
  ker.querySelector('button').onclick=()=>ker.close();
  const cmds={
    help:'whoami, ls skills/, loop, break, kernel, uname -a, sudo make coffee, clear, exit',
    whoami:'harshit: final-year CSE student. tries things, breaks things, builds things.',
    'ls skills/':'python  typescript  c++  dart  sql  bash\npytorch  llama-3  fastapi  next.js  flutter  supabase\nlinux kernel  gdal  docker  gcp',
    loop:'while curious:\n    try_it()\n    break_it()\n    read_the_logs()\n    build_it_again()',
    'uname -a':'Linux harshit-dev, custom kernel. It boots. Most days.',
    'sudo make coffee':'coffee: command not found. Try: sudo apt install coffee'};
  const open=()=>{term.showModal();inp.focus()};
  $('#openterm').onclick=open;$('#closeterm').onclick=()=>term.close();
  $('#tform').onsubmit=e=>{
    e.preventDefault();const c=inp.value.trim().toLowerCase();inp.value='';
    if(!c)return;if(c==='clear'){log.textContent='';return}if(c==='exit'){term.close();return}
    if(c==='break'){term.close();scrollTo(0,0);br.click();return}if(c==='kernel'){boot();return}
    log.textContent+='\n$ '+c+'\n'+(Object.hasOwn(cmds,c)?cmds[c]:'command not found: '+c+'. try help')+'\n';log.scrollTop=log.scrollHeight};
  const code='ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';let keys=[];
  addEventListener('keydown',e=>{
    keys=[...keys,e.key].slice(-10);if(keys.join()===code){keys=[];boot()}
    if(e.key==='`'&&!term.open&&!ker.open&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();open()}});
  let n=0;const logo=$('#logo');
  logo.onclick=()=>{if(++n%7){scrollTo({top:0});return}logo.classList.add('glitch');setTimeout(()=>logo.classList.remove('glitch'),450);toast('You found it. Now try the Konami code.')};
}
}
