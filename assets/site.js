{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),root=document.documentElement;

// Two looks. Ambient takes its light from the time of day in Lucknow.
const clock=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
const part=h=>h<5||h>=19?'night':h<8?'dawn':h<16?'day':'dusk';
let picked=null;
const paint=()=>{
  const now=clock();root.dataset.time=picked||part(+now.slice(0,2));
  $('#now').textContent=now+' in Lucknow';
  $$('[data-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===root.dataset.look));
  $$('[data-at]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.at===root.dataset.time));
  $('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
};
$$('[data-set]').forEach(b=>b.onclick=()=>{root.dataset.look=b.dataset.set;try{localStorage.look=b.dataset.set}catch{}paint()});
$$('[data-at]').forEach(b=>b.onclick=()=>{picked=b.dataset.at;paint()});
$('#now').onclick=()=>{picked=null;paint()};
paint();setInterval(paint,30000);

// Copy the email address
const copy=$('#copy');
copy.onclick=async()=>{
  const mail='tech.harshit.tiwari@gmail.com';
  try{await navigator.clipboard.writeText(mail);copy.textContent='Copied'}catch{copy.textContent=mail}
  setTimeout(()=>copy.textContent='Copy address',2500)};

// The rest of the repos, fetched only when asked for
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
      a.href=x.html_url;a.textContent=x.name;s.className='d';
      const t=x.description||x.language;s.textContent=t?' '+t:'';
      li.append(a,s);return li}));
    const count=()=>{const t=q.value.toLowerCase();let n=0;for(const li of list.children){li.hidden=!li.textContent.toLowerCase().includes(t);n+=!li.hidden}msg.textContent=n+' repos, newest changes first.'};
    q.oninput=count;count();load.hidden=true;q.hidden=false;
    if(matchMedia('(pointer:fine)').matches)q.focus({preventScroll:true});else{msg.tabIndex=-1;msg.focus({preventScroll:true})}
  }catch{msg.textContent='GitHub did not answer. Try again in a bit.';load.disabled=false}
};

// A small terminal, from the footer or the ` key
const term=$('#term');
if(term){
  const log=$('#log'),inp=$('#cmd');
  const cmds={
    help:'whoami, loop, uname -a, minimal, ambient, sudo make coffee, clear, exit',
    whoami:'harshit. final-year CSE student. tries things, breaks things, builds things.',
    loop:'while curious:\n    try_it()\n    break_it()\n    read_the_logs()\n    build_it_again()',
    'uname -a':'Linux harshit-dev, custom kernel. It boots. Most days.',
    'sudo make coffee':'coffee: command not found. Try: sudo apt install coffee'};
  const open=()=>{term.showModal();inp.focus()};
  $('#openterm').onclick=open;$('#closeterm').onclick=()=>term.close();
  addEventListener('keydown',e=>{if(e.key==='`'&&!term.open&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();open()}});
  $('#tform').onsubmit=e=>{
    e.preventDefault();const c=inp.value.trim().toLowerCase();inp.value='';
    if(!c)return;if(c==='clear'){log.textContent='';return}if(c==='exit'){term.close();return}
    let out=Object.hasOwn(cmds,c)?cmds[c]:'command not found: '+c+'. try help';
    if(c==='minimal'||c==='ambient'){$(`[data-set=${c}]`).click();out='ok'}
    log.textContent+='\n$ '+c+'\n'+out+'\n';log.scrollTop=log.scrollHeight};
}
}
