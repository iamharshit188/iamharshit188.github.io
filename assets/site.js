{
const $=s=>document.querySelector(s),root=document.documentElement;
$('#theme').onclick=()=>{
  const dark=root.dataset.theme!=='light';
  root.dataset.theme=dark?'light':'dark';
  try{localStorage.theme=root.dataset.theme}catch{}
};

// Soft light that follows the pointer across a card
addEventListener('pointermove',e=>{
  const c=e.target.closest?.('.card');if(!c)return;
  const r=c.getBoundingClientRect();
  c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px');
},{passive:true});

// GitHub repos: only fetched when someone asks for them
const load=$('#load');
if(load)load.onclick=async()=>{
  const list=$('#repos'),msg=$('#repomsg');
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
    msg.textContent=repos.length+' repos, most recently updated first.';load.hidden=true;
  }catch{msg.textContent='GitHub did not answer. Try again in a bit, or open the profile directly.';load.disabled=false}
};

// Small terminal: footer button or the ` key
const term=$('#term');
if(term){
  const log=$('#log'),inp=$('#cmd');
  const cmds={
    help:'whoami, skills, loop, uname -a, sudo make coffee, clear, exit',
    whoami:'harshit: final-year CSE student. tries things, breaks things, builds things.',
    skills:'python  typescript  c++  dart  sql  bash\npytorch  llama-3  fastapi  next.js  flutter  supabase\nlinux kernel  gdal  docker  gcp',
    loop:'while curious:\n    try_it()\n    break_it()\n    read_the_logs()\n    build_it_again()',
    'uname -a':'Linux harshit-dev, custom kernel. It boots. Most days.',
    'sudo make coffee':'coffee: command not found. Try: sudo apt install coffee'};
  const open=()=>{term.showModal();inp.focus()};
  $('#openterm').onclick=open;
  addEventListener('keydown',e=>{if(e.key==='`'&&!term.open&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();open()}});
  $('#closeterm').onclick=()=>term.close();
  $('#tform').onsubmit=e=>{
    e.preventDefault();const c=inp.value.trim().toLowerCase();inp.value='';
    if(!c)return;if(c==='clear'){log.textContent='';return}if(c==='exit'){term.close();return}
    log.textContent+='\n$ '+c+'\n'+(Object.hasOwn(cmds,c)?cmds[c]:'command not found: '+c+'. try help')+'\n';
    log.scrollTop=log.scrollHeight};
}
}
