// Six transparent switch keycaps share the page's sound, input and counter controls.
const crystals = [
  { name: '투명 기본', en: 'CRYSTAL CLEAR', desc: '맑고 단단한 유리 타건', tag: '글라스 · 틱', wash: '#e7edf0', ink: '#607a89', light: '#a0e7ff', tint: '#b9d1df', freq: 2450, decay: .1, noise: .14, key: '1', wave: 'sine' },
  { name: '투명 빨강', en: 'CHERRY GLOW', desc: '낮고 부드러운 리니어', tag: '리니어 · 도각', wash: '#f9e5e5', ink: '#b46b71', light: '#ff637e', tint: '#f3a3ac', freq: 185, decay: .14, noise: .26, key: '2', wave: 'triangle' },
  { name: '투명 오렌지', en: 'AMBER SPARK', desc: '바삭하고 또렷한 클릭', tag: '클릭 · 찰칵', wash: '#f8edcf', ink: '#ac8840', light: '#ffbe36', tint: '#f1cc73', freq: 1550, decay: .045, noise: .85, key: '3', wave: 'triangle' },
  { name: '투명 초록', en: 'MINT CIRCUIT', desc: '통통 튀는 물방울 소리', tag: '버블 · 뽁', wash: '#def2e8', ink: '#558f79', light: '#42eab4', tint: '#8edaba', freq: 650, decay: .2, noise: .035, key: '4', wave: 'sine' },
  { name: '투명 하늘', en: 'SKY CURRENT', desc: '시원하게 울리는 금속음', tag: '메탈 · 팅', wash: '#dfedfa', ink: '#5989b0', light: '#4badff', tint: '#83bbeb', freq: 3200, decay: .28, noise: .06, key: '5', wave: 'sine' },
  { name: '투명 퍼플핑크', en: 'VIOLET AURA', desc: '몽환적인 전자 팝 소리', tag: '신스 · 뿅', wash: '#f2e2f5', ink: '#a36daa', light: '#e77bff', tint: '#d99ce2', freq: 930, decay: .23, noise: .07, key: '6', wave: 'triangle' }
];
crystals.forEach((t, i) => {
  const card = document.createElement('article');
  card.className = 'card crystal-card';
  for (const prop of ['wash', 'ink', 'light']) card.style.setProperty('--' + prop, t[prop]);
  const id = 'glass-' + i;
  // Transparent facets and the spring remain visible beneath the moving top.
  card.innerHTML = `<div class="card-head"><span>${t.en}</span><span class="led-label">LED / ${t.key}</span></div>
  <div class="crystal-stage"><button class="crystal-key" data-type="${12 + i}" data-leaf="0" aria-label="${t.name} 키캡 누르기">
  <span class="crystal-aura"></span><svg viewBox="0 0 220 220" aria-hidden="true">
  <defs>
    <linearGradient id="${id}-side" x2="1" y2="1"><stop stop-color="#f7fdff" stop-opacity=".8"/><stop offset=".5" stop-color="${t.tint}" stop-opacity=".4"/><stop offset="1" stop-color="#839eac" stop-opacity=".65"/></linearGradient>
    <linearGradient id="${id}-top" x2=".7" y2="1"><stop stop-color="white" stop-opacity=".9"/><stop offset=".45" stop-color="${t.tint}" stop-opacity=".25"/><stop offset="1" stop-color="white" stop-opacity=".65"/></linearGradient>
    <linearGradient id="${id}-metal"><stop stop-color="#67747b"/><stop offset=".3" stop-color="#f7fafb"/><stop offset=".6" stop-color="#7c8c92"/><stop offset="1" stop-color="#c4cdd1"/></linearGradient>
  </defs>
  <g stroke="url(#${id}-metal)" fill="none" stroke-width="3"><ellipse cx="172" cy="148" rx="9" ry="6" transform="rotate(-30 172 148)"/><ellipse cx="183" cy="157" rx="8" ry="6" transform="rotate(35 183 157)"/><ellipse cx="188" cy="171" rx="8" ry="6" transform="rotate(70 188 171)"/><path d="M188 178 Q207 192 190 208 Q173 221 163 206 Q155 195 173 184 Q182 178 188 178Z" stroke-width="4"/></g>
  <path d="M35 83 L140 60 L183 102 L183 139 L78 174 L35 121Z" fill="url(#${id}-side)" stroke="#97aeb9" stroke-width="1.5"/>
  <path d="M45 117 L79 157 L173 129 L139 96Z" fill="${t.tint}" fill-opacity=".6" stroke="white" stroke-opacity=".7"/>
  <g fill="none" stroke="#70858f" stroke-width="2.5" opacity=".7"><ellipse cx="110" cy="119" rx="14" ry="5"/><path d="M97 118 Q95 126 123 124 Q126 130 98 130 Q94 137 123 136 Q125 142 99 143"/></g>
  <path class="switch-light" d="M77 103 L111 91 L145 111 L111 124Z"/>
  <path d="M43 90 L78 129 L175 100 M78 129 V166" fill="none" stroke="white" stroke-opacity=".75" stroke-width="2"/>
  <g class="glass-top">
    <path d="M35 48 L78 90 L78 130 L35 88Z M78 90 L183 59 L183 100 L78 130Z" fill="url(#${id}-side)" stroke="#a3bac5" stroke-width="1.5"/>
    <path d="M35 48 L140 25 L183 59 L78 90Z" fill="url(#${id}-top)" stroke="#faffff" stroke-width="2"/>
    <path d="M51 49 L138 31 L168 58 L80 81Z" fill="none" stroke="${t.tint}" stroke-width="2"/>
    <path class="switch-light" d="M86 50 L118 42 L140 62 L109 72Z"/>
    <path d="M91 52 L119 46 L135 61 L108 68Z M91 52 L108 68 L108 89 L91 75Z M108 68 L135 61 L135 81 L108 89Z" fill="${t.light}" fill-opacity=".7" stroke="white" stroke-opacity=".7"/>
    <path d="M105 52 L112 50 L116 55 L122 53 L128 59 L122 61 L126 66 L119 68 L115 63 L109 65 L104 60 L110 58Z" fill="#ffffffc0"/>
    <path d="M42 51 L77 85 M81 95 L174 67 M41 59 V85" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  </g></svg><span class="crystal-bloom" aria-hidden="true"></span><span class="crystal-fx" aria-hidden="true"></span></button></div>
  <div class="caption"><div><h2>${t.name}</h2><p>${t.desc}</p></div><span class="tag">${t.tag}</span></div>`;
  document.querySelector('#crystals').append(card);
});

const crystalTimers = new WeakMap();
function crystalEffects(button) {
  clearTimeout(crystalTimers.get(button));
  button.classList.add('lit');
  const layer = button.querySelector('.crystal-fx');
  layer.replaceChildren();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const name of ['light-ring', 'light-ring outer']) {
      const ring = document.createElement('span');
      ring.className = name;
      layer.append(ring);
    }
    for (let i = 0; i < 16; i++) {
      const spark = document.createElement('span');
      spark.className = 'light-spark';
      const angle = i * Math.PI / 8;
      const distance = button.clientWidth * (i % 2 ? .43 : .6);
      spark.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
      spark.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
      layer.append(spark);
    }
  }
  crystalTimers.set(button, setTimeout(() => {
    button.classList.remove('lit');
    layer.replaceChildren();
    crystalTimers.delete(button);
  }, 1000));
}
