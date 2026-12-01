(() => {
  'use strict';
  const GOAL = 24;
  const KEY = 'seowoo-wax-ball-v1';
  const gifts = [
    {name:'별빛 조각',icon:'🌟'}, {name:'달빛 토끼',icon:'🐰'},
    {name:'행운 클로버',icon:'🍀'}, {name:'수정 하트',icon:'💎'},
    {name:'무지개 별',icon:'🌈'}, {name:'황금 왕관',icon:'👑'}
  ];
  const skins = [
    {name:'PEARL CLOUD',light:'#fff9ec',mid:'#d6d8de',dark:'#676d8a',glow:'#90dbff'},
    {name:'STRAWBERRY MOON',light:'#fff2fa',mid:'#e6bed3',dark:'#945b85',glow:'#f6a1f0'},
    {name:'MINT PLANET',light:'#ecfff8',mid:'#aedbd3',dark:'#4f7f8a',glow:'#7ffff0'},
    {name:'LAVENDER STAR',light:'#f7efff',mid:'#c8bae8',dark:'#716697',glow:'#c1a2ff'},
    {name:'HONEY COMET',light:'#fff7d9',mid:'#ead39b',dark:'#9d825b',glow:'#ffe6a1'},
    {name:'BLUE NEBULA',light:'#eff9ff',mid:'#b6d2ed',dark:'#5a769c',glow:'#72c9ff'}
  ];
  const $ = id => document.getElementById(id);
  const fresh = () => ({hits:0,coins:0,broken:0,bag:Array(6).fill(0),pending:null});
  const integer = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e12;
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (!s || !integer(s.hits) || s.hits > GOAL || !integer(s.coins) || !integer(s.broken) ||
          !Array.isArray(s.bag) || s.bag.length !== 6 || !s.bag.every(integer)) return fresh();
      const p = s.pending;
      if (p && !(p.type === 'coin' && integer(p.amount) && p.amount >= 50 && p.amount <= 200) &&
          !(p.type === 'gift' && Number.isInteger(p.id) && p.id >= 0 && p.id < 6)) return fresh();
      if ((s.hits === GOAL) !== Boolean(p) || (p && s.broken < 1)) return fresh();
      return {hits:s.hits,coins:s.coins,broken:s.broken,bag:s.bag,pending:p || null};
    } catch { return fresh(); }
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { $('saveNote').textContent = '저장 공간을 사용할 수 없어 지금 플레이한 기록은 새로고침하면 사라질 수 있어요.'; }
  }
  function render() {
    $('coins').textContent = state.coins.toLocaleString('ko-KR');
    $('gifts').textContent = state.bag.reduce((a,b) => a+b,0).toLocaleString('ko-KR');
    $('broken').textContent = state.broken.toLocaleString('ko-KR');
    $('tapCount').textContent = `${state.hits} / ${GOAL} TAP`;
    $('progressFill').style.width = `${state.hits / GOAL * 100}%`;
    $('progress').setAttribute('aria-valuenow', state.hits);
    const phases = ['새로운 발견을 기다려요','작은 금이 생겼어요!','껍질이 갈라지고 있어요!','안에서 빛이 새어 나와요!','조금만 더! 보물이 보여요!','와르르! 보물 발견!'];
    $('phase').textContent = phases[state.hits === GOAL ? 5 : Math.floor(state.hits / 5)];
    $('power').textContent = state.hits === 0 ? '안에 뭐가 있을까요?' : state.hits === GOAL ? 'SURPRISE UNLOCKED!' : `보물까지 ${GOAL-state.hits}번!`;
    $('ballNumber').textContent = `NO. ${String(state.broken + (state.pending ? 0 : 1)).padStart(3,'0')}`;
    const skin = skins[(state.broken - (state.pending ? 1 : 0)) % skins.length];
    $('ballKind').textContent = `${String((state.broken - (state.pending ? 1 : 0)) % 6 + 1).padStart(2,'0')} / ${skin.name}`;
    $('ball').disabled = Boolean(state.pending);
    $('ball').setAttribute('aria-label', `왁뿌볼 두드리기, ${GOAL-state.hits}번 남음`);
    $('collectionCount').textContent = `${state.bag.filter(n=>n>0).length} / 6 발견`;
    $('giftGrid').innerHTML = gifts.map((g,i)=>`<div class="gift-item ${state.bag[i] ? 'found' : ''}" aria-label="${state.bag[i] ? g.name+' '+state.bag[i]+'개' : '아직 발견하지 못한 선물'}"><span class="emoji" aria-hidden="true">${state.bag[i] ? g.icon : '🎁'}</span><b>${state.bag[i] ? g.name : '미발견'}</b><small>${state.bag[i] ? '× '+state.bag[i] : '???'}</small></div>`).join('');
  }

  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let particles = [], lastHit = -10000, raf = 0, lastTime = 0, revealTimer;
  function seeded(seed) { return () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296; }; }
  function ellipse(x,y,rx,ry,fill) { ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill(); }
  function path(points) { ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); }
  function draw(time) {
    ctx.clearRect(0,0,640,540);
    const skin = skins[(state.broken - (state.pending ? 1 : 0)) % skins.length];
    const random = seeded(42);
    const power = state.hits/GOAL;
    // A quiet constellation and a floating, illuminated platform.
    for(let i=0;i<65;i++) {
      const x=random()*640,y=random()*470,r=random()*1.7+.4;
      ellipse(x,y,r,r,`rgba(179,211,255,${random()*.45+.12})`);
    }
    const ambient = ctx.createRadialGradient(320,280,15,320,280,245);
    ambient.addColorStop(0, skin.glow+'38');ambient.addColorStop(1,'#17274b00');
    ctx.fillStyle=ambient;ctx.fillRect(0,0,640,540);
    const halo = ctx.createRadialGradient(320,410,8,320,410,245);
    halo.addColorStop(0,'#8adfff60');halo.addColorStop(.7,'#6998f519');halo.addColorStop(1,'#6998f500');
    ellipse(320,415,260,85,halo);
    ellipse(320,431,217,44,'#060e2a');ellipse(320,418,217,44,'#2b4285');
    ellipse(320,410,216,40,'#739fe8');ellipse(320,407,210,35,'#182b58');
    ctx.strokeStyle=skin.glow;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(320,409,204,32,0,0,Math.PI*2);ctx.stroke();
    ellipse(320,401,170,25,'#385285');ellipse(320,395,161,22,'#102043');
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;ellipse(320+Math.cos(a)*204,411+Math.sin(a)*32,2,2,'#d2f5ff');}
    const age=time-lastHit;
    ctx.save();
    if(!motion.matches && age<220)ctx.translate(Math.sin(age*.15)*5*(1-age/220),Math.cos(age*.1)*2*(1-age/220));
    if(state.hits < GOAL) {
      const cx=320,cy=250,r=140;
      if(power>.4){
        const glow=ctx.createRadialGradient(cx,cy,120,cx,cy,185);glow.addColorStop(0,'#f7c97500');glow.addColorStop(.5,`rgba(255,211,133,${power*.28})`);glow.addColorStop(1,'#f7c97500');ellipse(cx,cy,185,185,glow);
        for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.globalAlpha=power*.18;const beam=ctx.createLinearGradient(140,0,245,0);beam.addColorStop(0,'#fff2c5');beam.addColorStop(1,'#fff2c500');ctx.fillStyle=beam;path([[125,-2],[240,-11],[240,11],[125,2]]);ctx.fill();ctx.restore();}
      }
      const sphere=ctx.createRadialGradient(cx-48,cy-65,8,cx+10,cy+15,165);
      sphere.addColorStop(0,skin.light);sphere.addColorStop(.45,skin.mid);sphere.addColorStop(1,skin.dark);
      ctx.shadowColor='#030b24aa';ctx.shadowBlur=28;ctx.shadowOffsetY=25;ellipse(cx,cy,r,r,sphere);ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-1,0,Math.PI*2);ctx.clip();
      const grain=seeded(111);
      for(let i=0;i<170;i++) {const x=cx+(grain()-.5)*280,y=cy+(grain()-.5)*280,sz=grain()*2+.5;ellipse(x,y,sz,sz,'#ffffff20');}
      const cr=seeded(926);
      // Reveal six irregular fissures segment by segment; each tap changes the shell.
      for(let branch=0;branch<6;branch++) {
        const a=branch*Math.PI/3+.18;
        const points=[[cx-5,cy-8]];
        for(let j=1;j<=7;j++){const d=j*24;points.push([cx+Math.cos(a)*d+(cr()-.5)*32,cy+Math.sin(a)*d+(cr()-.5)*29]);}
        const revealed=Math.min(7,Math.max(0,state.hits-branch*3));
        if(!revealed)continue;
        const visible=points.slice(0,revealed+1);
        ctx.lineJoin='round';ctx.lineCap='round';
        if(power>.4){ctx.shadowColor='#ffd780';ctx.shadowBlur=8+power*13;path(visible);ctx.strokeStyle='#ffd780';ctx.lineWidth=2+power*4;ctx.stroke();ctx.shadowBlur=0;}
        path(visible);ctx.strokeStyle='#544650';ctx.lineWidth=1.2+power*3.5;ctx.stroke();
        ctx.save();ctx.translate(-1.6,-1.6);path(visible);ctx.strokeStyle='#fff5dfbd';ctx.lineWidth=1;ctx.stroke();ctx.restore();
        if(power>.3){const k=Math.min(visible.length-1,3),p=visible[k];path([p,[p[0]+Math.sin(a)*20,p[1]-Math.cos(a)*20],[p[0]+Math.sin(a)*37+9,p[1]-Math.cos(a)*34]]);ctx.strokeStyle='#655462';ctx.lineWidth=1+power;ctx.stroke();}
      }
      // Loose shell facets catch the light as the final cracks spread.
      if(state.hits>=10){const chips=seeded(12);for(let i=0;i<Math.floor(state.hits/2);i++){const a=chips()*Math.PI*2,d=45+chips()*95,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;path([[x,y],[x+8,y-3],[x+3,y+9]]);ctx.fillStyle=i%2?'#ffffff80':'#6c697045';ctx.fill();}}
      ctx.restore();
      ctx.beginPath();ctx.arc(cx,cy,r-.5,0,Math.PI*2);ctx.strokeStyle='#f5f7ff70';ctx.lineWidth=2;ctx.stroke();
      if(!motion.matches&&age<180){ctx.globalAlpha=(1-age/180)*.28;ellipse(cx,cy,r,r,'#fff2c8');ctx.globalAlpha=1;}
    } else {
      const burst=ctx.createRadialGradient(320,250,1,320,250,180);burst.addColorStop(0,'#fff7d6');burst.addColorStop(.15,'#ffe8a570');burst.addColorStop(1,'#ffe8a500');ellipse(320,250,180,180,burst);
      ctx.font='80px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(state.pending?.type==='coin'?'🪙':'🎁',320,250);
    }
    ctx.restore();
    for(const p of particles){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.globalAlpha=Math.max(0,p.life/p.maxLife);ctx.fillStyle=p.color;if(p.shard){path([[-p.size,-p.size/2],[p.size,-p.size],[p.size/2,p.size]]);ctx.fill();}else{ctx.shadowColor=p.color;ctx.shadowBlur=10;ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size);}ctx.restore();}
  }
  function animate(time) {
    const dt=Math.min((time-lastTime)/1000,.035);lastTime=time;
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.rotation+=p.spin*dt;p.life-=dt;}
    particles=particles.filter(p=>p.life>0);
    draw(time);
    if(particles.length || (!motion.matches&&time-lastHit<240))raf=requestAnimationFrame(animate);else raf=0;
  }
  function burst(final) {
    lastHit=performance.now();
    if(!motion.matches){
      const amount=final?110:7+Math.floor(state.hits*1.5);
      for(let i=0;i<amount;i++){const a=Math.random()*Math.PI*2,speed=(final?100:40)+Math.random()*(final?260:130),life=.35+Math.random()*(final?1.2:.65);particles.push({x:320+(Math.random()-.5)*80,y:250+(Math.random()-.5)*80,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-70,life,maxLife:life,size:(final?5:2)+Math.random()*(final?14:6),color:['#fff4dd','#ffc971','#a3efff','#c9a7ff'][i%4],rotation:Math.random()*6,spin:(Math.random()-.5)*8,shard:i%3===0});}
      particles=particles.slice(-260);
    }
    if(!raf){lastTime=lastHit;raf=requestAnimationFrame(animate);}
  }

  let audio, master, noise, sound=true;
  async function crackSound(final) {
    if(!sound)return;
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)throw Error('unsupported');
      if(!audio){audio=new Audio();master=audio.createGain();master.gain.value=.45;master.connect(audio.destination);noise=audio.createBuffer(1,audio.sampleRate*.16,audio.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
      await audio.resume();if(!sound)return;
      const now=audio.currentTime;
      const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=noise;filter.type='highpass';filter.frequency.value=final?450:800+state.hits*70;gain.gain.setValueAtTime(final?.5:.13+state.hits*.008,now);gain.gain.exponentialRampToValueAtTime(.001,now+(final?.16:.07));source.connect(filter).connect(gain).connect(master);source.start();source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
      const notes=final?[523.25,659.25,783.99,1046.5]:[160+state.hits*7];
      notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=now+i*.085;o.type=final?'sine':'triangle';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(final?.2:.09,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+(final?.5:.09));o.connect(g).connect(master);o.start(t);o.stop(t+(final?.55:.1));o.onended=()=>{o.disconnect();g.disconnect();};});
    } catch { $('sound').textContent='소리 미지원';$('sound').setAttribute('aria-pressed','false');sound=false; }
  }
  $('sound').addEventListener('click',()=>{sound=!sound;$('sound').textContent=sound?'소리 켜짐':'소리 꺼짐';$('sound').setAttribute('aria-pressed',String(sound));if(master)master.gain.value=sound?.45:0;});

  function showReward() {
    const reward=state.pending;if(!reward)return;
    const coin=reward.type==='coin';
    $('rewardIcon').textContent=coin?'🪙':gifts[reward.id].icon;
    $('rewardTitle').textContent=coin?`코인 ${reward.amount}개 발견!`:gifts[reward.id].name+' 발견!';
    $('rewardDescription').textContent=coin?'반짝이는 코인이 와르르!\n모은 코인에 보너스가 더해졌어요.':'왁스 껍질 속에 귀여운 선물이!\n나의 작은 보물함에 담아 두었어요.';
    $('rewardNote').textContent=coin?'다음 볼에는 어떤 선물이 있을까요?':`보유 수량 × ${state.bag[reward.id]}`;
    if(!$('rewardDialog').open)$('rewardDialog').showModal();
  }
  $('ball').addEventListener('click',()=>{
    if(state.pending)return;
    state.hits++;
    const final=state.hits===GOAL;
    if(final){
      if(Math.random()<.7){const amount=50+Math.floor(Math.random()*151);state.pending={type:'coin',amount};state.coins+=amount;}
      else{const id=Math.floor(Math.random()*gifts.length);state.pending={type:'gift',id};state.bag[id]++;}
      state.broken++;
    }
    save();render();burst(final);crackSound(final);
    const impact=$('impact');impact.textContent=final?'✦ SURPRISE! ✦':state.hits>=20?'거의 다 왔어요!':state.hits>=12?'빠사삭!':state.hits>=5?'바스락!':'톡!';impact.classList.remove('pop');void impact.offsetWidth;impact.classList.add('pop');
    if(final)revealTimer=setTimeout(showReward,motion.matches?80:650);
  });
  $('ball').addEventListener('keydown',event=>{if(event.repeat&&(event.key===' '||event.key==='Enter'))event.preventDefault();});
  $('rewardDialog').addEventListener('cancel',event=>event.preventDefault());
  $('nextBall').addEventListener('click',()=>{
    clearTimeout(revealTimer);$('rewardDialog').close();state.hits=0;state.pending=null;particles=[];lastHit=-10000;$('impact').classList.remove('pop');save();render();draw(performance.now());$('ball').focus({preventScroll:true});
  });
  render();draw(performance.now());
  if(state.pending)showReward();
})();
