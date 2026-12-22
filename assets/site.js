{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),root=document.documentElement;

// Two looks. Ambient takes its light from the time of day in Lucknow.
const clock=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
const part=h=>h<5||h>=19?'night':h<8?'dawn':h<16?'day':'dusk';
const note=t=>{const n=$('#note');n.textContent=t;n.classList.add('on');clearTimeout(n.t);n.t=setTimeout(()=>n.classList.remove('on'),2200)};
let tone='auto';try{tone=localStorage.tone||tone}catch{}
if(!$(`[data-at="${CSS.escape(tone)}"]`))tone='auto';
const paint=()=>{
  const now=clock();root.dataset.time=tone==='auto'?part(+now.slice(0,2)):tone;
  $('#now').textContent=now+' in Lucknow';
  $$('[data-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===root.dataset.look));
  $$('[data-at]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.at===tone));
  $('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
};
const look=l=>{root.dataset.look=l;try{localStorage.look=l}catch{}if(l==='minimal')sound(false);paint()};
$$('[data-set]').forEach(b=>b.onclick=()=>look(b.dataset.set));
$$('[data-at]').forEach(b=>b.onclick=()=>{tone=b.dataset.at;try{localStorage.tone=tone}catch{}paint()});

// Sound: an original piece, made up as it plays. Slow pads underneath,
// soft plucked notes wandering over them, and a long echo. Nothing is downloaded.
const hz=n=>440*2**((n-69)/12);
const chords=[[45,57,60,64,71],[41,53,60,64,69],[48,55,60,67,74],[43,55,59,62,69]]; // MIDI notes
let ac,out,echo,timer,next,step,spot=2;
const voice=(type,n,t,len,vol,attack,to,cut)=>{
  const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
  o.type=type;o.frequency.value=hz(n);o.detune.value=Math.random()*8-4;f.type='lowpass';f.frequency.value=cut;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.setTargetAtTime(0,t+attack,(len-attack)/4);
  o.connect(f).connect(g).connect(to);o.start(t);o.stop(t+len+.6);o.onended=()=>g.disconnect()};
const beat=.36,bar=16;
const fill=()=>{ // look ahead, so it keeps going when the tab is in the background
  if(next<ac.currentTime)next=ac.currentTime+.1;
  while(next<ac.currentTime+2.5){
    const i=step%bar,c=chords[Math.floor(step/bar)%chords.length];
    if(!i){for(const n of c.slice(1))voice('triangle',n,next,beat*bar+2,.05,2.2,out,700);voice('sine',c[0],next,beat*bar+1,.13,.8,out,400)}
    if(step>=8&&Math.random()<(i%2?.45:.8)){
      const pool=c.slice(1).flatMap(n=>[n+12,n+24]).sort((a,b)=>a-b);
      spot=Math.max(0,Math.min(pool.length-1,spot+Math.floor(Math.random()*5)-2));
      voice('sine',pool[spot],next+Math.random()*.012,1.5,.075,.008,echo,2600);voice('triangle',pool[spot]+12,next,.5,.012,.005,echo,3200)}
    next+=beat;step++}
};
const sound=on=>{
  const b=$('#sound');if((b.getAttribute('aria-pressed')==='true')===on)return;
  if(on){
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=0;
      const lim=ac.createDynamicsCompressor();out.connect(lim).connect(ac.destination);
      echo=ac.createGain();const d=ac.createDelay(2),fb=ac.createGain(),wet=ac.createGain(),lp=ac.createBiquadFilter();
      d.delayTime.value=beat*3;fb.gain.value=.48;wet.gain.value=.5;lp.type='lowpass';lp.frequency.value=1700;
      echo.connect(out);echo.connect(d);d.connect(lp).connect(fb).connect(d);lp.connect(wet).connect(out)}
    clearTimeout(ac.off);ac.resume();next=ac.currentTime+.1;step=0;fill();timer=setInterval(fill,700)
  }else{clearInterval(timer);ac.off=setTimeout(()=>ac.suspend(),1800)}
  const g=out.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(on?.8:0,t+(on?2.5:1.4));
  b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=on?'Sound on':'Sound off'};
$('#sound').onclick=()=>sound($('#sound').getAttribute('aria-pressed')!=='true');
paint();setInterval(paint,30000);

// Copy the email address
$('#copy').onclick=async()=>{
  const mail='tech.harshit.tiwari@gmail.com';
  try{await navigator.clipboard.writeText(mail);note('Email address copied')}catch{note(mail)}};

// Single-key shortcuts. Anything marked data-key is clicked by its letter
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing||e.target.closest?.('input,textarea,select,[contenteditable]')||$('dialog[open]'))return;
  const k=e.key.toLowerCase(),b=/^[a-z]$/.test(k)&&$(`[data-key=${k}]`);
  if(b)b.click();
  else if(k==='m'||k==='a'){look(k==='m'?'minimal':'ambient');note(k==='m'?'Minimal':'Ambient')}
  else if(k==='s'){const on=$('#sound').getAttribute('aria-pressed')!=='true';if(on)look('ambient');sound(on);note(on?'Sound on':'Sound off')}
  else if(k==='g')location.href='https://github.com/iamharshit188';
  else if(k==='l')location.href='https://linkedin.com/in/iamharshit188';
  else return;
  e.preventDefault()});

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
