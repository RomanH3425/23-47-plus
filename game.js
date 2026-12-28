'use strict'
const $=q=>document.querySelector(q), app=$('#app'),modal=$('#modal'),pad=n=>String(n).padStart(2,'0'),key='dvor-2347.plus1'
const icons={
pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
gear:'M9 3l1-1h4l1 3 2 1 3-.3 2 4-2 2v2l2 2-2 4-3-.5-2 1L14 23h-4l-1-3-2-1-3 .5-2-4 2-2v-2L2 9l2-4 3 .5 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
play:'M5 3L21 12 5 21z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
head:'M3 14v-2a9 9 0 0 1 18 0v2M3 14q0-2 4-2v9q-4 0-4-2zm18 0q0-2-4-2v9q4 0 4-2z',
close:'M5 5l14 14M19 5L5 19',phone:'M6 2H3q-2 0-1 5 3 12 15 15 5 1 5-1v-4l-6-3-3 3q-4-2-6-6l3-3-3-6z',
file:'M2 19V5h7l3 3h10v11z',people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-6 8-6t8 6M17 5q5 3 0 6m2 4q3 2 3 5',
note:'M18 4h2v18H4V4h3M8 2h8v5H8zM8 12h8m-8 4h5',hint:'M9 18v-2q-8-9 0-13 3-1 6 0 8 4 0 13v2zm1 4h4',lock:'M5 10h14v11H5zM8 10V6a4 4 0 1 1 8 0v4',
check:'M4 13l5 5L21 5',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8',home:'M3 10L12 3l9 7v11h-7v-7h-4v7H3z',back:'M4 11a8 8 0 1 1 2 7M4 4v7h7'}
function ico(k){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`}
function btn(action,txt,cls='opt',icon='',off=false){return `<button type="button" data-a="${action}" class="${cls}" ${off?'disabled':''}>${icon?ico(icon):''}${txt}</button>`}
const ic=(act,label,i=act)=>`<button class="icon" aria-label="${label}" title="${label}" data-a="${act}">${ico(i)}</button>`
function esc(v){return v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
const split=(msg)=>msg.split('|'),art={cover:'cover.jpg',stela:'stela.jpg',roman:'roman.jpg',anna:'anna.jpg',park:'park.jpg',desk:'desk.jpg',stop:'stop.jpg',cast:'cast.jpg'}
function avatar(k,cl='av'){let i=['lev','mari','ars','sona'].indexOf(k);return `<div class="${cl}" role="img" aria-label="${people[k]?.[0]||''}" style="background-image:url('${art[i<0?k:'cast']}');background-size:${i<0?'cover':'200% 200%'};background-position:var(--pos);--pos:${i<0?'center':(i%2*100)+'% '+(i>1?100:0)+'%'}"></div>`}
let state={i:-1,flags:{},found:[],notes:'',sound:true,fast:false,history:[],max:-1,ends:[],choices:{},motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
try{
 let data=JSON.parse(localStorage.getItem(key))
 if(!data){
 let prev=JSON.parse(localStorage.getItem('dvor-2347.4'))
 if(prev&&prev.i>=0&&prev.i<migrated.length){
 const idx=i=>migrated[i]+Number(inserts.has(+i))
 data={...prev,i:idx(prev.i),max:idx(prev.max),choices:Object.fromEntries(Object.entries(prev.choices).map(([k,v])=>[idx(+k),v]))}
 }
 }
 Object.assign(state,data||{})
}catch{}
let playing=false,scene,delays=[],audio,ring,ctx,noise,vol,curAudio,storage=true,toastTimer
const eq='<div class="eq">'+[6,12,18,10,15,8].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*.17}s"></i>`).join('')+'</div>'
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{storage=false}}
function toast(t){let el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',3200)}
function soundBtn(){return `<button class="sound ${state.sound?'on':''}" data-a="sound" aria-label="Звук" aria-pressed="${state.sound}">${state.sound?eq:ico('mute')}<span>Звук ${state.sound?'вкл':'выкл'}</span></button>`}
function controls(){return '<div class="row icons">'+soundBtn()+ic('settings','Настройки','gear')+(document.fullscreenEnabled?ic('expand','Во весь экран'):'')+'</div>'}
const timers=(f,t)=>delays.push(setTimeout(f,t))
function resetTimers(){stopSample();delays.forEach(clearTimeout);delays=[];ring=false;stopBuzz();if(audio){releaseVoice(audio);audio=null}}
function ambiance(){
 if(!state.sound&&!ctx)return
 try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();vol=ctx.createGain();vol.connect(ctx.destination)
 const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=b.getChannelData(0);let z=0
 for(let i=0;i<a.length;i++){z=z*.94+Math.random()*.06-.03;a[i]=z+(Math.random()-.5)*.027}
 noise=ctx.createBufferSource();noise.buffer=b;noise.loop=true;noise.connect(vol);noise.start()
 }if(ctx.state!=="running")ctx.resume().catch(()=>{});vol.gain.value=state.sound&&playing?.24:0}catch{}
}
function tone(f=680,d=.17){if(!ctx||!state.sound)return;const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;osc.frequency.value=f;osc.connect(gain);gain.connect(ctx.destination);gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(.047,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+d);osc.start();osc.stop(t+d)}
let buzzSource,buzzBuffer
function makeBuzz(c){
 const rate=c.sampleRate,buffer=c.createBuffer(1,Math.round(2.8*rate),rate),data=buffer.getChannelData(0)
 // Two short motor pulses with a spin-up and a rattling case.
 for(const start of [0,.69]){
  let phase=0,grit=0
  for(let i=0;i<.56*rate;i++){
   const t=i/rate,up=1-Math.exp(-t/.023),down=Math.exp(-Math.max(0,t-.445)/.04)
   const speed=up*down,env=speed*Math.min(1,(.56-t)/.016)
   phase+=2*Math.PI*(79+67*speed+2*Math.sin(t*47))/rate
   grit=.62*grit+.38*(Math.random()-.5)
   const motor=Math.sin(phase)+.61*Math.sin(2*phase+.4)+.32*Math.sin(3*phase)+.15*Math.sin(5*phase)
   data[Math.round(start*rate)+i]=.234*env*(motor*(.93+.07*Math.sin(phase*.5))+grit*.48)
  }
 }
 return buffer
}
function stopBuzz(){
 if(!buzzSource)return
 buzzSource.stop();buzzSource.disconnect();buzzSource=null
}
function syncBuzz(){
 if(!ring||!ctx||!state.sound||document.hidden){stopBuzz();return}
 if(buzzSource)return
 buzzBuffer??=makeBuzz(ctx)
 buzzSource=ctx.createBufferSource();buzzSource.buffer=buzzBuffer
 buzzSource.loop=true;buzzSource.connect(ctx.destination);buzzSource.start()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSample();else if(ring)ambiance();syncBuzz()})
window.addEventListener('pagehide',stopBuzz)
window.addEventListener('pageshow',syncBuzz)
function home(){
 resetTimers();playing=false;if(vol)vol.gain.value=0
 document.body.className='';const started=state.i>=0
 app.innerHTML=`<main class="home">
 <header class="row apart"><div class="tag mono">${ico('pin')}Гюмри, Армения</div>${controls()}</header>
 <section class="poster enter">
 <div class="genre mono row">Интерактивный детектив</div>
 <div><h1 class="title" aria-label="23:47">23<span><b></b><b></b></span>47</h1><div class="subtitle">Последнее сообщение</div></div>
 <div class="row buttons">${btn('start',started?'Продолжить':'Начать расследование','primary','play')}${btn('chapters','Главы','secondary','book')}</div>
 ${started?`<small>Глава ${scenes[state.i].ch+1} из 7 · ${chapters[scenes[state.i].ch].title}</small>`:''}</section>
 <footer class="row apart bottom"><div class="row">${ico('head')}Лучше играть в наушниках</div></footer></main>`
}
function box(name,html){modal.innerHTML=`<div class="row apart modalhead"><h2>${name}</h2>${ic('close','Закрыть')}</div><div class="inner col">${html}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){modal.close()}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)close()}
modal.onclose=()=>{if(curAudio){releaseVoice(curAudio);curAudio=null}}
function chaptersBox(){box('Главы','<small>7 глав · 18 дополнительных заданий</small>'+chapters.map((c,i)=>btn('chapter:'+i,`<span class="red mono">${pad(i+1)}</span><span class="spread">${c.title}</span>${state.max<c.start&&i?ico('lock'):i===scenes[state.i]?.ch?'•':ico('book')}`,'opt','',i>0&&state.max<c.start)).join('')+`<small>Открыто финалов · ${state.ends.length} из 4</small>`)}
function settings(){box('Настройки',`<div class="row apart">Звук игры ${soundBtn()}</div>${btn('fast','Переписка · '+(state.fast?'сразу':'с паузами'))}${btn('motion','Анимация дождя · '+(state.motion?'вкл':'выкл'))}${btn('chapters','Главы','opt','book')}${playing?btn('home','В главное меню','opt','home'):''}<small>${storage?'Прогресс сохраняется в этом браузере.':'Браузер заблокировал сохранение.'} События игры вымышлены. Карта схематичная. Звонки и сообщения существуют только внутри игры.</small>`)}
const voiceSrc=n=>'voice/roman_'+pad(n)+'.mp3'
// Only the eight dialogue recordings go through this bus. Keep local file
// playback native: a browser can silence file:// media routed through Web Audio.
const voiceNodes=new WeakMap()
let voiceBus
function boostVoice(clip){
 if(!ctx||!/^https?:$/.test(location.protocol)||new URL(clip.src).origin!==location.origin)return
 if(ctx.state!=='running'){
  ctx.resume().then(()=>{if(ctx.state==='running'&&!clip.paused)boostVoice(clip)}).catch(()=>{})
  return
 }
 try{
  if(!voiceBus){
   const shaper=ctx.createWaveShaper()
   // -12 dB for dialogue, with soft limiting on louder peaks.
   const voiceGain=0.2512
   shaper.curve=Float32Array.from({length:4097},(_,i)=>{
    const x=(i-2048)/2048*voiceGain,a=Math.abs(x)
    return a<=.65?x:Math.sign(x)*(.65+.31*Math.tanh((a-.65)/.31))
   })
   shaper.connect(ctx.destination)
   voiceBus=shaper
  }
  let node=voiceNodes.get(clip)
  if(!node){node=ctx.createMediaElementSource(clip);voiceNodes.set(clip,node)}
  node.connect(voiceBus)
 }catch{/* Leave the native player available if Web Audio is unavailable. */}
}
function releaseVoice(clip){
 clip.pause()
 voiceNodes.get(clip)?.disconnect()
}
modal.addEventListener('error',e=>{if(e.target.tagName==='AUDIO'){releaseVoice(e.target);e.target.remove()}},true)
modal.addEventListener('play',e=>{
 if(curAudio&&curAudio!==e.target)releaseVoice(curAudio)
 curAudio=e.target
 boostVoice(curAudio)
},true)
function runRain(){const c=$('#rain'),g=c.getContext('2d');let drops=[],time=0;
 function setup(){c.width=innerWidth;c.height=innerHeight;drops=Array.from({length:Math.min(200,c.width*.12)},()=>[Math.random()*c.width,Math.random()*c.height,Math.random()*22+6])}
 setup();addEventListener('resize',setup)
 function rain(t){requestAnimationFrame(rain);if(t-time<32)return;time=t;g.clearRect(0,0,c.width,c.height);if(!state.motion||playing)return;g.strokeStyle='#abc7db35';g.lineWidth=.75;g.beginPath();for(let d of drops){let [x,y,l]=d;g.moveTo(x,y);g.lineTo(x-l*.16,y+l);d[1]+=l*.92;d[0]-=l*.146;if(y>c.height||x<0){d[0]=Math.random()*(c.width+c.height*.16);d[1]=-l}}g.stroke()}requestAnimationFrame(rain)}

const facts=()=>Object.keys(items).filter(id=>scenes.findIndex(s=>s.id===id)<state.i)
function notebook(){
 box('Дело Анны',`<div class="row apart"><b>Находки · ${facts().length}</b>${btn('notes','Мои заметки','smallbtn','note')}</div>${facts().reverse().map(id=>`<details><summary>${items[id].title}</summary><small>Глава ${items[id].ch+1} · ${items[id].tm}</small><p>${items[id].msg}</p></details>`).join('')||'<p class="dim">Здесь появятся документы, которые ты изучишь.</p>'}${btn('history','История сцен и переписки','secondary','book')}`)
}
function notes(){box('Мои заметки','<textarea id="personal" rows="10" placeholder="Подозрения, даты, номера…">'+esc(state.notes)+'</textarea>'+btn('file','Материалы дела','secondary','file'));$('#personal').oninput=e=>{state.notes=e.target.value;save()}}
const whoName=s=>people[s.who]?.[0]||s.title||''
function historyBox(k){
 let all=scenes.slice(0,state.i).map((s,i)=>({...s,i})).filter(s=>['page','call','talk','chat'].includes(s.type)&&(!k||s.who===k))
 box(k?people[k][0]:'История',all.reverse().map(s=>{
 let idx=state.choices[s.i],reply=s.replies?.[idx]
 let data=s.qs?s.qs.map(q=>q.join('\n')).join('\n\n'):s.msg.replaceAll('|','\n')+(reply?'\n> '+reply[0]+'\n'+reply[1]:'')
 return `<details><summary>${s.tm} · ${s.type==='call'?'Звонок · ':''}${whoName(s)}</summary>${s.type==='call'&&state.sound?`<audio controls preload="metadata" src="${voiceSrc(s.n)}"></audio>`:''}<p>${esc(data)}</p></details>`}).join('')||'<small>Здесь появятся завершённые разговоры.</small>')
}
function dossier(){box('Люди',Object.keys(people).filter(k=>['stela','anna','roman'].includes(k)||scenes.slice(0,state.i+1).some(s=>s.who===k)).map(k=>`<section class="person row">${avatar(k,'profile')}<div><h3>${people[k][0]}</h3><small>${people[k][1]}</small><p>${people[k][2]}</p>${k!=='stela'?btn('past:'+k,'Разговоры','smallbtn red'):''}</div></section>`).join(''))}
function grid(){let roads='';for(let i=-200;i<800;i+=31)roads+=`<path d="M${i} 0l-140 460M0 ${i}l660 132"/>`
return `<div class="chart"><svg viewBox="0 0 600 450" preserveAspectRatio="none" width="100%" height="100%"><g stroke="#303f47" fill="none" stroke-width="4">${roads}</g><path d="M-20 168L185 84 390 119 600 73M130 -20l19 182 140 123L205 460M-10 385l182-36 117-64 311-30M303 0l-40 90 26 195 110 63 99 111M555 -10l-105 171 77 269M0 285L180 0" fill="none" stroke="#56636b" stroke-width="6"/><path d="M10 210l101-55 63 72-65 73L5 268z" fill="#315a4d" opacity=".66"/></svg>${places.map(([n,x,y],i)=>`<button class="marker" data-a="place:${i}" style="top:${y}%;left:${x}%">${ico('pin')}${n}</button>`).join('')}</div><small>Гюмри · схема игровых локаций</small><div id="location" class="col"></div>`}
function place(i){const own=modal.open?'dialog':'#body',slot=$(own+' #location');if(!slot)return
 document.querySelectorAll(own+' .marker').forEach((b,j)=>b.classList.toggle('chosen',i===j))
 slot.innerHTML=`<p>${places[i][2]}</p>`+(!modal.open?btn('go:'+i,'Проверить место','primary'):'');slot.scrollIntoView({block:'nearest'})}
function startAt(i){close();playing=true;state.i=i;state.max=Math.max(state.max,i);save();ambiance();render()}
function next(){if(state.i>=scenes.length-1)return;startAt(state.i+1)}
function jump(i){let pos=chapters[i].start;state.flags={};for(let k of Object.keys(state.choices)){if(+k>=pos)delete state.choices[k];else if(scenes[k].flag)state.flags[scenes[k].flag]=state.choices[k]}
startAt(pos)}
function clues(){return `<div class="row tools">${[['file','Дело'],['people','Люди'],['map','Карта'],['note','Блокнот']].map(([i,t])=>btn(i,t,'tool',i)).join('')}</div>`}
function render(){
 resetTimers();document.body.className='in';scene=scenes[state.i];let s=scene,c=chapters[s.ch],progress=100*(1+state.i-c.start)/((chapters[s.ch+1]?.start||scenes.length)-c.start)
 let image=s.who||s.bg,sub={trial:'Задание',call:'Телефон',chat:'Сообщения',doc:'Материалы дела',page:'Дневник Стелы',talk:'Разговор',map:'Маршрут',hunt:'Осмотр',pair:'Сопоставление',sort:'Хронология',code:'Код доступа',mix:'Звук',end:'Эпилог',decision:'Последний выбор'}[s.type]||'Проверка версии'
 app.innerHTML=`<main class="game"><header class="bar row apart"><div class="row">${btn('home','23<em>:</em>47','brand')}<span class="sep"></span>${btn('chapters','Глава '+(s.ch+1)+' / 7','smallbtn','book')}</div>${controls()}</header>
 <div class="stage"><aside class="still ${image==='cover'?'street':''}">${avatar(image,'art')}<div class="shade"></div><div class="caption"><div class="mono row red">${ico('pin')} Гюмри · ${s.ch===0&&s.tm.startsWith('23')?'19':'20'} ноября</div><h2>${c.title}</h2><div class="gauge"><div style="width:${progress}%"></div></div></div></aside>
 <section class="panel"><div class="row apart ribbon"><span class="mono">${sub}</span><div class="row">${s.hint?btn('hint','Подсказка','smallbtn','hint'):''}<b class="mono">${s.tm}</b></div></div><div id="body" class="col enter"></div><div id="actions" class="col"></div></section></div>${clues()}</main>`
 bodyPanel(s);window.scrollTo(0,0)
}
function controlsSet(html){$('#actions').innerHTML=html;if(scene?.type==='chat')bottom()}
const nextBtn=(str='Продолжить')=>btn('next',str,'primary')
const heading=(s)=>`<h2>${s.title}</h2>${s.msg?'<p>'+s.msg+'</p>':''}`
let selected=[],hot=[],asked=[],sliders=[],typing=false,transcript=[],phase=0
function bodyPanel(s){
 const body=$('#body')
 selected=[];hot=[];asked=[];sliders=[0,0,0];phase=0
 switch(s.type){
 case 'trial':labStart(s);break
 case 'page':body.innerHTML='<div class="prose col">'+heading(s)+'</div>';controlsSet(nextBtn(s.label));break
 case 'doc':body.innerHTML=`<article class="paper"><div class="mono">№ ${pad(facts().length+1)} &nbsp; / &nbsp; Дело Анны</div>${heading(s)}</article>`;controlsSet(btn('next','Сохранить в дело','primary','file'));break
 case 'chat':chatPanel(s);break
 case 'call':dial(s);break
 case 'talk':body.innerHTML=`<div class="row">${avatar(s.who)}<h2>${s.title}</h2></div><div id="exchange" class="col"></div>`;questionList();break
 case 'hunt':body.innerHTML=heading(s)+`<div class="magnify" id="photo"><img src="${art[s.art]}" alt="Снимок для осмотра">${s.spots.map(([x,y,w,h,t],i)=>`<button class="spot" data-a="spot:${i}" aria-label="${t}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')}</div><div id="detail"></div>`;hotbar();break
 case 'ask':case 'decision':body.innerHTML=heading(s)+s.opts.map((o,i)=>btn((s.type==='decision'?'decide:':'pick:')+i,o)).join('');break
 case 'code':body.innerHTML=heading(s)+`<input class="code" id="code" inputmode="numeric" aria-label="Код из ${s.answer.length} цифр" placeholder="${'·'.repeat(s.answer.length)}" maxlength="${s.answer.length}" autocomplete="off">`;controlsSet(btn('check','Проверить','primary'));$('#code').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'');$('#code').onkeydown=e=>{if(e.key==='Enter')check()};break
 case 'sort':case 'pair':body.innerHTML=heading(s)+'<div id="list" class="col"></div>';selectList();break
 case 'map':body.innerHTML=heading(s)+grid();break
 case 'mix':body.innerHTML=heading(s)+s.labels.map((l,i)=>`<label class="slider">${l}<output id="v${i}">0</output><input type="range" min="0" max="9" value="0" data-level="${i}"></label>`).join('');document.querySelectorAll('[data-level]').forEach(node=>node.oninput=()=>{let i=+node.dataset.level;sliders[i]=+node.value;$('#v'+i).textContent=node.value;tone(260+sliders[i]*25,.07)});controlsSet(btn('check','Проверить сигнал','primary'));break
 case 'end':ending();break
 }}
function questionList(){
 let s=scene,done=asked.length===s.qs.length
 controlsSet(done?nextBtn():`<small>Задать вопросы · ${asked.length} из ${s.qs.length}</small>`+s.qs.map((q,i)=>asked.includes(i)?'':btn('ask:'+i,q[0])).join(''))
}
function askPerson(i){let s=scene,[q,a]=s.qs[i];asked.push(i)
 $('#exchange').insertAdjacentHTML('beforeend',`<div class="mine bubble">${q}</div><div class="bubble enter">${a}</div>`);questionList();bottom()}
function bottom(){let el=$('#body');el.scrollTop=el.scrollHeight}
function hotbar(){controlsSet(hot.length===scene.spots.length?nextBtn('Завершить осмотр'):`<div class="row apart"><small>Найдено · ${hot.length} из ${scene.spots.length}</small>${btn('zoom','Увеличить','smallbtn','expand')}</div>`)}
function spot(i){let t=scene.spots[i];if(!hot.includes(i)){hot.push(i);tone(770)}
 document.querySelectorAll('.spot')[i].classList.add('hit');$('#detail').innerHTML=`<b>${t[4]}</b><p>${t[5]}</p>`;hotbar();bottom()}
function selectList(){
 let s=scene,sort=s.type==='sort';$('#list').innerHTML=s.opts.map((o,i)=>{let k=selected.indexOf(i);return btn('sel:'+i,`<span class="num">${k<0?'':sort?k+1:ico('check')}</span>${sort?o:items[o].title}`,'opt'+(k<0?'':' chosen'))}).join('')
 controlsSet('<div class="row">'+btn('reset','Сбросить','secondary')+btn('check',sort?'Проверить порядок':'Связать улики','primary spread','',selected.length!==(sort?s.opts.length:2))+'</div>')}
function fail(msg='Пока не сходится. Проверь материалы или открой подсказку.'){tone(180,.28);toast(msg)}
function check(){
 let s=scene,ok=s.type==='code'?$('#code').value===s.answer:s.type==='pair'?selected.map(i=>s.opts[i]).sort().join(' ')==s.answer.split(' ').sort().join(' '):s.type==='sort'?selected.join('')===s.answer:s.targets.every((n,i)=>sliders[i]===n)
 if(ok)success();else fail()
}
function success(){tone(930);next();toast('Верно · версия подтверждена')}
function hint(){
 if(scene.type==='trial')return labHint()
 let s=scene,ans=s.type==='ask'?s.opts[s.answer]:s.type==='map'?places[s.answer][0]:s.type==='sort'?s.answer.split('').map(i=>s.opts[i]).join(' → '):s.type==='pair'?s.answer.split(' ').map(id=>items[id].title).join(' + '):s.type==='mix'?s.targets.join(' · '):s.type==='hunt'?'Нажми «Показать области» и осмотри все выделенные предметы.':s.answer
 box('Подсказка','<p>'+s.hint+'</p>'+(s.type==='hunt'?btn('outline','Показать области','secondary'):'<details><summary>Показать решение</summary><p>'+ans+'</p></details>')+btn('close','К расследованию','primary'))
}
function chatPanel(s){
 let i=state.i,prev=scenes[i-1],last=''
 if(prev?.type==='chat'&&prev.who===s.who&&state.choices[i-1]!=null){const a=prev.replies[state.choices[i-1]];last=msgHTML('>'+a[0])+msgHTML(a[1])}
 $('#body').innerHTML=`<div class="row contact">${avatar(s.who)}<div><h3>${people[s.who][0]}</h3><small id="online">в сети</small></div></div><div class="thread col" aria-live="polite">${last}</div>`
 transcript=split(s.msg);showMessage()
}
function msgHTML(m){return `<div class="enter ${m.startsWith('!')?'sys':m.startsWith('>')?'bubble mine':'bubble'}">${esc(m.replace(/^[!>]/,''))}</div>`}
function showMessage(){
 const s=scene,el=$('.thread'),status=$('#online')
 if(transcript.length){if(state.fast){el.insertAdjacentHTML('beforeend',transcript.splice(0).map(msgHTML).join(''));tone();bottom();return showMessage()}
 let m=transcript.shift();el.insertAdjacentHTML('beforeend',msgHTML(m));if(!m.startsWith('>'))tone(745,.14);bottom()
 if(transcript.length){status.textContent=transcript[0].startsWith('>')?'в сети':'печатает…';controlsSet(btn('instant','Показать сразу','smallbtn'));timers(showMessage,Math.min(2200,650+18*m.length));return}}
 status.textContent=s.msg.includes('!Анна была')?'не в сети':'в сети'
 controlsSet(!phase&&s.replies.length?'<small>Ответ Стелы</small>'+s.replies.map(([t],i)=>btn('reply:'+i,t)).join(''):nextBtn())
}
function reply(i){let [q,a]=scene.replies[i];state.choices[state.i]=i;if(scene.flag)state.flags[scene.flag]=i;phase=1;transcript=['>'+q,a];showMessage()}
function dial(s){$('#body').innerHTML=`<div class="call col">${avatar('roman','caller')}<h2>Роман</h2><span class="dim" id="status">Входящий звонок…</span><div id="sub"></div></div>`
 ring=true;syncBuzz()
 controlsSet(`<div class="row phones">${btn('decline','Отклонить','phone no','phone')}${btn('accept','Принять','phone','phone')}</div>`)}
function accept(declined=false){resetTimers();let s=scene,has=state.sound&&!declined
 $('#status').textContent=declined?'Пропущенный · голосовая почта':has?'Разговор · Роман':'Субтитры звонка'
 $('#sub').innerHTML=`<p>${s.msg}</p>`
 if(has){
  const clip=audio=new Audio()
  clip.controls=true
  clip.onloadedmetadata=()=>{if(audio===clip&&s===scene)$('#sub').prepend(clip)}
  clip.onerror=()=>{if(audio===clip&&s===scene){$('#status').textContent='Субтитры звонка';releaseVoice(clip);clip.remove();audio=null}}
  clip.src=voiceSrc(s.n)
  boostVoice(clip)
  clip.play().catch(()=>{if(audio===clip&&!clip.error)$('#status').textContent='Нажми воспроизведение или прочитай текст'})
 }
 controlsSet((declined?btn('accept','Перезвонить','secondary','phone'):'')+nextBtn(declined?'Сохранить расшифровку':'Завершить звонок'))}
function ending(){
 let i=state.choices[state.i-1]||0,f=state.flags
 if(!i&&f.mari===0&&f.apology===0&&f.privacy===0)i=3
 if(!state.ends.includes(i))state.ends.push(i);save()
 let note=f.lev===0?'Тигран прислал тебе первый отпечаток с выставки. На обороте написал «Спасибо, что тогда спросила, а не решила за меня».':'Снимок Тиграна всё ещё висит в витрине. После разговора про журнал группы он так и не ответил на мои сообщения.'
 $('#body').innerHTML=`<div class="mono red">Финал · открыто ${state.ends.length} из 4</div><h2>${endings[i][0]}</h2><p>${endings[i][1]}</p><p class="line dim">${note}</p><small>${facts().length} материалов · 7 глав · Гюмри</small>`;controlsSet(btn('chapters','Переиграть главу','secondary','book')+btn('home','В главное меню','primary'))}

document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-a]');if(!b||b.disabled)return;let [a,v]=b.dataset.a.split(':'),i=Number(v)
 switch(a){
 case 'lab':handleLab(v);break
 case 'bypass':close();labComplete();break
 case 'sound':stopSample();state.sound=!state.sound;save();ambiance();document.querySelectorAll('.sound').forEach(b=>b.outerHTML=soundBtn());if(audio)audio.muted=!state.sound;if(!state.sound&&curAudio)curAudio.pause();if(ring)syncBuzz();else tone();break
 case 'motion':case 'fast':state[a]=!state[a];save();settings();break
 case 'expand':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Полный экран недоступен'));break
 case 'settings':settings();break
 case 'home':close();home();break
 case 'chapters':chaptersBox();break
 case 'chapter':if(chapters[i].start>state.max&&i!==0)break;if(state.i===-1)jump(0);else box(chapters[i].title,'<p>Переиграть главу с начала? Последующие решения и прогресс сюжета будут сброшены. Заметки, открытые главы и найденные финалы останутся.</p>'+btn('jump:'+i,'Начать главу','primary')+btn('chapters','Отмена','secondary'));break
 case 'jump':jump(i);break
 case 'start':startAt(Math.max(0,state.i));break
 case 'close':close();break
 case 'next':next();break
 case 'instant':resetTimers();$('.thread').insertAdjacentHTML('beforeend',transcript.splice(0).map(msgHTML).join(''));bottom();showMessage();break
 case 'reply':reply(i);break
 case 'file':notebook();break
 case 'people':dossier();break
 case 'note':case 'notes':notes();break
 case 'history':historyBox();break
 case 'past':historyBox(v);break
 case 'map':box('Гюмри',grid());break
 case 'place':place(i);break
 case 'go':if(scene.answer===i)success();else fail('Попробуй другое место. Сверься с описанием.');break
 case 'hint':hint();break
 case 'spot':spot(i);break
 case 'outline':close();$('#photo').classList.add('outline');break
 case 'zoom':$('#photo').classList.toggle('zoom');b.textContent=$('#photo').classList.contains('zoom')?'Уменьшить':'Увеличить';break
 case 'check':check();break
 case 'reset':selected=[];selectList();break
 case 'pick':if(i===scene.answer)success();else{fail();b.classList.add('wrong')}break
 case 'sel':if(selected.includes(i))selected=selected.filter(k=>k!==i);else{if(scene.type==='pair'&&selected.length>=2)selected.shift();selected.push(i)}selectList();break
 case 'ask':askPerson(i);break
 case 'accept':accept();break
 case 'decline':accept(true);break
 case 'decide':box('Отправить решение?',`<p>${scene.opts[i]}</p>`+btn('final:'+i,'Подтвердить','primary')+btn('close','Обдумать','secondary'));break
 case 'final':state.choices[state.i]=i;next();break
 }
})


// Механики дополнительных эпизодов
// The play button starts a single local WAV in the tap handler, including on mobile.
let sample=null
function evidenceWav(code,rhythm){
 const rate=24000,step=rhythm?.82:.36,count=Math.round(code.length*step*rate)
 const bytes=new ArrayBuffer(44+2*count),view=new DataView(bytes)
 const put=(offset,s)=>[...s].forEach((c,i)=>view.setUint8(offset+i,c.charCodeAt(0)))
 const u16=(i,x)=>view.setUint16(i,x,true),u32=(i,x)=>view.setUint32(i,x,true)
 put(0,'RIFF');u32(4,36+count*2);put(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1)
 u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);put(36,'data');u32(40,2*count)
 const sin=x=>Math.sin(2*Math.PI*x)
 let seed=707
 for(let j=0;j<code.length;j++){
  const strength=+code[j]
  if(!strength)continue
  const length=rhythm?(strength===1?.165:.48):(.115+.05*strength)
  const offset=Math.round((j*step+.025)*rate)
  for(let i=0;i<rate*length;i++){
   const t=i/rate,fade=Math.min(1,t/.004,(length-t)/.018)
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const click=(seed/2147483648-1)*Math.exp(-t*100)
   const v=rhythm?.33*(sin(585*t)+.2*sin(1170*t)):
    [0,.31,.51,.72][strength]*(.62*sin(420*t+.7*(1-Math.exp(-t*130)))+.25*sin(885*t)+.12*sin(1360*t)+.3*click)*Math.exp(-t*2.5/length)
   view.setInt16(44+(offset+i)*2,Math.round(v*fade*32767),true)
  }
 }
 return new Blob([bytes],{type:'audio/wav'})
}
function stopSample(){
 if(!sample)return
 const {player,url,frame,button}=sample
 sample=null
 cancelAnimationFrame(frame)
 player.pause();URL.revokeObjectURL(url)
 button.classList.remove('listening')
 button.setAttribute('aria-pressed','false')
 button.parentElement?.querySelectorAll('.wave i.lit').forEach(x=>x.classList.remove('lit'))
 const pulse=$('#pulse')
 if(pulse){pulse.classList.remove('flash');pulse.textContent='Повтори'}
}
function playSample(k){
 const rhythm=scene.mode==='rhythm',code=rhythm?scene.sequence:scene.waves[k]
 const button=$('[data-a="lab:'+(rhythm?'hear':'listen-'+k)+'"]')
 const repeat=sample?.button===button
 stopSample()
 if(repeat)return
 const url=URL.createObjectURL(evidenceWav(code,rhythm)),player=new Audio(url)
 const current=sample={player,url,button}
 button.classList.add('listening')
 button.setAttribute('aria-pressed','true')
 const pulse=$('#pulse'),bars=button.parentElement.querySelectorAll('.wave i')
 let fallback
 function update(){
  if(sample!==current)return
  const t=fallback!==undefined?(performance.now()-fallback)/1000:player.currentTime
  const i=Math.floor(t/(rhythm?.82:.36))
  if(i>=code.length){stopSample();return}
  if(rhythm){
   const short=code[i]==='1',on=t-i*.82<(short?.19:.505)
   pulse.classList.toggle('flash',on)
   pulse.textContent=on?(short?'Короткий':'Длинный'):'·'
  }else bars.forEach((b,j)=>b.classList.toggle('lit',Math.floor(j/5)===i))
  current.frame=requestAnimationFrame(update)
 }
 function blocked(){
  if(sample!==current||fallback!==undefined)return
  toast('Не удалось включить звук. Смотри на подсветку.')
  fallback=performance.now()
 }
 player.onended=()=>{if(sample===current)stopSample()}
 player.onerror=blocked
 player.play().catch(blocked)
 update()
}
let hand={}
function labStart(s){
 const index=[...inserts.values()].indexOf(s)
 $('#body').innerHTML=`<small class="mono red">Улика · ${pad(index+1)} / ${inserts.size}</small>`+heading(s)+'<div id="lab" class="col"></div>'
 if(s.photo)$('#lab').style.setProperty('--puzzleImg',"url('"+art[s.photo]+"')")
 hand={first:-1,list:[],flips:[],seen:[],path:[s.start],vals:[...(s.tiles||s.turns||s.offset||[])],links:[],line:0,frame:s.from,rotation:2,mirror:true,glare:true,shift:-1,rhythm:'',listened:false}
 showLab()
}
const tool=(a,t,c='',disabled=false)=>btn('lab:'+a,t,c,'',disabled)
const taskRows=(arr,fn)=>arr.map(fn).join('')
const letter=i=>String.fromCharCode(1040+i)
const chosen=(v)=>v?' chosen':''
const neighbors=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1
function ports(s,t,i){
 let idx=s.route.indexOf(i),n=s.size,dirs
 if(idx<0)dirs=i%2?[1,2]:[0,2]
 else{
 let prev=idx===0?-1:s.route[idx-1],next=idx===s.route.length-1?i+1:s.route[idx+1]
 dirs=[prev,next].map(j=>j-i===1?1:j-i===-1?3:j<i?0:2)}
 return dirs.map(d=>(d+t.vals[i])%4)
}
function circuit(s,t){
 let n=s.size,pos=0,entry=3,path=[]
 while(pos>=0&&pos<n*n&&!path.includes(pos)){
 let pair=ports(s,t,pos)
 if(!pair.includes(entry))break
 path.push(pos)
 let out=pair.find(d=>d!==entry)
 if(pos===n*n-1&&out===1)return {path,ok:true}
 let to=pos+[-n,1,n,-1][out]
 if(!neighbors(pos,to,n))break
 pos=to;entry=(out+2)%4
 }
 return {path,ok:false}
}
function wave(code){return '<span class="wave">'+taskRows([...code],(v,i)=>[.25,.72,1,.49,.19].map(f=>`<i style="height:${3+f*10*Number(v)}px"></i>`).join(''))+'</span>'}
function matchState(t){return t.links.map((x,j)=>x!=null?j:null).filter(x=>x!==null)}
function showLab(){
 let s=scene,t=hand,lab=$('#lab'),html='',footer='',ready=true
 if(!lab)return
 if(s.mode==='puzzle'){
 html='<div class="pieces">'+taskRows(t.vals,(n,i)=>`<button aria-label="Фрагмент ${i+1}" data-a="lab:cell-${i}" class="piece ${i===t.first?'marked':''}" style="background-image:var(--puzzleImg);background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></button>`)+'</div><small>Можно поменять местами любые два квадрата.</small>'
 }else if(s.mode==='strips'){
 html='<div class="pieces strips">'+taskRows(t.vals,(off,i)=>`<button aria-label="Полоса ${i+1}" data-a="lab:cell-${i}" class="piece" style="--xx:${i*20}%;--yy:${off*20}%" ${!i?'disabled':''}><span class="stripInner"></span></button>`)+'</div><small>Каждая полоса возвращается на исходное место за пять нажатий.</small>'
 }else if(s.mode==='path'){
 let n=5,via=[s.start,...s.via],track=t.path.map(i=>((i%5)*20+10)+','+(Math.floor(i/5)*20+10)).join(' ')
 html=`<div class="maze"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline stroke="#ff7567" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" fill="none" points="${track}"/></svg>${taskRows(Array.from({length:25},(_,i)=>i),(i)=>{
 let label=s.labels[via.indexOf(i)],dead=s.blocked.includes(i),now=i===t.path.at(-1),back=t.path.at(-2)===i,active=back||(!dead&&neighbors(t.path.at(-1),i,n)&&!t.path.includes(i)&&t.path.length<=s.len)
 return `<button class="${now?'now ':''}${dead?'wallcell':active?'openstep':''}" data-a="lab:cell-${i}" aria-label="${label||'Участок '+(i+1)}" ${active?'':'disabled'}>${label?'<span>'+label+'</span>':dead?'':t.path.includes(i)?'●':active?'＋':'·'}</button>`})}</div><div class="row apart"><small>Пройдено · ${t.path.length-1} / ${s.len}</small>${tool('undo','Шаг назад','smallbtn',t.path.length===1)}</div><small>Выбирай соседнюю клетку со знаком «+» или названием. По диагонали двигаться нельзя.</small>`
 ready=t.path.at(-1)===s.via.at(-1)
 }else if(s.mode==='memory'){
 html='<div class="pairs">'+taskRows(s.keys,(k,i)=>{
 let up=t.flips.includes(i)||t.seen.includes(i)
 return `<button aria-label="Карточка ${i+1}" data-a="lab:cell-${i}" class="${up?'face':''}" ${up?'disabled':''}>${up?avatar(k,'cardArt'):pad(i+1)}</button>`})+'</div><small>Найдено пар · '+Math.floor(t.seen.length/2)+' / 4</small>'
 ready=t.seen.length>=8
 }else if(s.mode==='film'){
 let m=t.frame,anna=m>=28&&m<45,other=m>=28&&m<=41,x=other?(m===41?81:56):0
 html=`<div class="film"><svg viewBox="0 0 400 222" aria-label="Схема с камеры">
 <defs><pattern id="floor" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path stroke="#bcd5d614" fill="none" d="M34 0H0V34"/></pattern></defs>
 <rect width="400" height="222" fill="url(#floor)"/><path fill="#182731" stroke="#94adb9" d="M0 54H292V0H400V54H385V175H400V222H0Z"/><path stroke="#ecddac" stroke-width="5" d="M325 57v113"/><path stroke="#a6c0bc" d="M330 57L373 150M0 189H290" opacity=".55"/>
 <g fill="#293B42" stroke="#8aa1ac" stroke-width="2"><rect x="48" y="94" width="47" height="52" rx="10"/><rect x="203" y="94" width="47" height="52" rx="10"/><circle cx="150" cy="120" r="47"/></g>
 ${anna?'<circle cx="76" cy="120" r="24" fill="#78a8c6"/><circle cx="76" cy="118" r="17" fill="#0f161a"/><circle cx="133" cy="116" r="7" fill="#eddfc3"/>':''}
 ${other?`<g transform="translate(${x*4} 119)"><circle r="22" fill="#0c161e" stroke="#8999a2"/><path d="M-15 -7Q2 7 14 -11L21 22" stroke="#ea5d53" fill="none" stroke-width="7"/><rect x="15" y="11" width="11" height="16" fill="#e2b86d"/></g>`:''}
 <g font-family="monospace" font-size="14" fill="#d4e1df"><text x="16" y="25">● CAM 02     18:${m}</text><text x="309" y="35">ВЫХОД</text><text x="14" y="211">СТОЛ 06</text></g></svg></div>
 <div class="transport">${tool('prev','−1','secondary',m<=s.from)}<input aria-label="Минута записи" type="range" min="${s.from}" max="${s.to}" value="${m}" id="filmPos">${tool('next','+1','secondary',m>=s.to)}</div>
 <small aria-live="polite">18:${m} · ${m<28||m>=45?'Стол свободен':m<41?'У стола два человека':m===41?'Синий силуэт за столом. Красный на линии выхода.':'Анна за столом одна'}</small>`
 }else if(s.mode==='echo'){
 html=taskRows(s.waves,(w,i)=>`<div class="row clip">${tool('listen-'+i,ico('play')+'<span class="sr">Прослушать дорожку '+letter(i)+'</span>','icon')}${tool('cell-'+i,letter(i)+wave(w)+(t.list.includes(i)?ico('check'):''),'opt'+chosen(t.list.includes(i)))}</div>`)+'<small>Нажми ▶, чтобы послушать или остановить запись. Выбери две дорожки справа.</small>';ready=t.list.length===2
 }else if(['links','fragments'].includes(s.mode)){
 let assigned=matchState(t)
 html='<div class="matchboard"><div>'+taskRows(s.left,(q,i)=>tool('left-'+i,(s.portraits?avatar(s.portraits[i],'tiny'):'')+q+'<b>'+(t.links[i]!=null?letter(t.links[i]):'')+'</b>','opt'+chosen(t.line===i)))+'</div><div>'+taskRows(s.right,(q,i)=>tool('right-'+i,'<b>'+letter(i)+'</b> '+q,'opt'+(t.links.includes(i)?' linked':'')))+'</div></div><small>Выбери строку слева и её пару справа. Чтобы заменить связь, нажми на строку ещё раз и выбери другую пару.</small>'
 ready=assigned.length===s.left.length
 }else if(s.mode==='wire'){
 let n=s.size,status=circuit(s,t),seg=['50,0','100,50','50,100','0,50']
 html=`<div class="mono red">Вход</div><div class="patch" style="--size:${n}">${taskRows(t.vals,(_,i)=>{
 let [a,b]=ports(s,t,i)
 return tool('cell-'+i,`<svg viewBox="0 0 100 100" role="img" aria-label="Контакт ${i+1}"><polyline points="${seg[a]} 50,50 ${seg[b]}" stroke-width="8" stroke="currentColor" stroke-linejoin="round" fill="none"/><circle cx="50" cy="50" r="10" stroke="currentColor" stroke-width="4" fill="#162430"/></svg>`,status.path.includes(i)?'powered':'')
 })}</div><div class="mono" style="text-align:right">Выход</div><small>Красный показывает, докуда дошёл сигнал. Можно оставить части схемы без питания.</small>`
 }else if(s.mode==='rhythm'){
 html=`<div class="rhythm"><div id="pulse" aria-live="polite">Готово</div>${tool('hear',ico('play')+'Послушать','secondary')}</div>
 <div class="row taps">${[...s.sequence].map((_,i)=>'<b>'+(t.rhythm[i]==='1'?'•':t.rhythm[i]==='2'?'━':'·')+'</b>').join('')}</div>
 <div class="row">${tool('short','Короткий','opt')+tool('long','Длинный','opt')}</div>${tool('undo','Убрать последний','smallbtn')}<small>Кнопки можно нажимать в своём темпе. Для повтора включи метку снова.</small>`
 ready=t.rhythm.length===s.sequence.length
 }else if(s.mode==='strike'){
 html='<article class="redactions">'+taskRows(s.chunks,(q,i)=>tool('cell-'+i,q,t.list.includes(i)?'removed':''))+'</article><small>Скрыто фрагментов · '+t.list.length+' из '+s.solution.length+'. Нажми ещё раз, чтобы вернуть текст.</small>';ready=t.list.length===s.solution.length
 }else if(s.mode==='sync'){
 const band=(label,x,off)=>`<div class="mono">${label}</div><div class="track"><i style="left:${(x+off-30)*5}%"></i><span>23:${x}</span></div>`
 html=`<div class="recording">${band('Дверь',s.ref,0)+band('Пульт',s.low,t.shift)}</div><div class="transport">${tool('prev','−1','secondary',t.shift<=-5)}<b>${t.shift>0?'+':''}${t.shift} мин</b>${tool('next','+1','secondary',t.shift>=10)}</div><small>Выровняй красные линии. Подписи сохраняют исходное время.</small>`
 }else if(s.mode==='mirror'){
 html=`<div class="negative"><div class="print" style="transform:rotate(${t.rotation*90}deg) scaleX(${t.mirror?-1:1})"><small>СТУДИЯ «ЛИНИЯ»</small><strong>КТО СТЁР<br>ГОЛОСА?</strong><div>ЗАВТРА В ПОЛДЕНЬ</div><b>БРОНЬ 605</b></div>${t.glare?'<div class="glint"></div>':''}</div><div class="labbar">${tool('turn','Повернуть','secondary')+tool('mirror','Отразить','secondary')+tool('glare','Фильтр','secondary'+chosen(!t.glare))}</div>`
 }
 lab.innerHTML=html
 if(s.mode==='film')$('#filmPos').onchange=e=>{t.frame=+e.target.value;showLab()}
 controlsSet('<div class="row labbtn">'+tool('clear','Сбросить','secondary')+tool('verify',s.mode==='film'?'Стоп-кадр':'Проверить','primary spread',!ready)+'</div>')
}


function tapped(s,t,k){
 if(s.mode==='puzzle'){
 if(t.first<0)t.first=k
 else{const a=t.first;[t.vals[k],t.vals[a]]=[t.vals[a],t.vals[k]];t.first=-1}
 }else if(s.mode==='strips')t.vals[k]=(t.vals[k]+1)%5
 else if(s.mode==='wire')t.vals[k]=(t.vals[k]+1)%4
 else if(s.mode==='memory'){
 if(t.flips.length===2)t.flips=[]
 if(t.seen.includes(k)||t.flips.includes(k))return
 t.flips.push(k)
 if(t.flips.length===2){
 if(s.keys[t.flips[0]]===s.keys[k]){t.seen.push(...t.flips);t.flips=[];tone(790);if(t.seen.length===8)t.seen.push(s.unique)}
 else{let f=t.flips;timers(()=>{if(hand===t&&t.flips===f&&scene===s){t.flips=[];showLab()}},1100)}
 }
 }else if(s.mode==='path'){
 if(t.path.at(-2)===k)t.path.pop()
 else if(t.path.length<=s.len&&neighbors(k,t.path.at(-1),5)&&!t.path.includes(k)&&!s.blocked.includes(k))t.path.push(k)
 }else if(t.list.includes(k))t.list=t.list.filter(i=>i!==k)
 else{if(s.mode==='echo'&&t.list.length===2)t.list.shift();t.list.push(k)}
}
function handleLab(op){
 const s=scene,t=hand,[act,n]=op.split('-'),k=Number(n)
 if(act==='listen'||act==='hear'){playSample(k);return}
 stopSample()
 if(act==='clear'){labStart(s);return}
 if(act==='verify'){confirmLab();return}
 if(act==='cell')tapped(s,t,k)
 if(act==='left')t.line=k
 if(act==='right'){
 if(t.line<0){toast('Сначала выбери строку слева');return}
 const p=t.links.indexOf(k)
 if(p>=0)t.links[p]=null
 t.links[t.line]=k;t.line=s.left.findIndex((_,i)=>t.links[i]==null)
 }
 if(act==='prev'||act==='next')t[s.mode==='film'?'frame':'shift']+=act==='prev'?-1:1
 if(act==='turn')t.rotation=(t.rotation+1)%4
 if(act==='mirror')t.mirror=!t.mirror
 if(act==='glare')t.glare=!t.glare
 if(act==='undo'){if(s.mode==='path'&&t.path.length>1)t.path.pop();else if(s.mode==='rhythm')t.rhythm=t.rhythm.slice(0,-1)}
 if(act==='short'||act==='long'){if(t.rhythm.length<s.sequence.length)t.rhythm+=act==='short'?'1':'2';else return}
 showLab()
}
function sameList(a,b){return a.join(',')===b.join(',')}
function confirmLab(){
 const s=scene,t=hand
 let ok=false
 switch(s.mode){
 case 'puzzle':ok=t.vals.every((x,i)=>x===i);break
 case 'strips':ok=t.vals.every(x=>!x);break
 case 'memory':ok=t.seen.length>=8;break
 case 'path':ok=t.path.length===s.len+1&&sameList(t.path.filter(i=>s.via.includes(i)),s.via)&&t.path.at(-1)===s.via.at(-1);break
 case 'links':case 'fragments':ok=sameList(t.links,s.solution);break
 case 'film':ok=t.frame===s.first;break
 case 'wire':ok=circuit(s,t).ok;break
 case 'sync':ok=s.ref===s.low+t.shift;break
 case 'strike':case 'echo':ok=sameList([...t.list].sort((a,b)=>a-b),s.solution);break
 case 'rhythm':ok=t.rhythm===s.sequence;break
 case 'mirror':ok=!t.glare&&!t.rotation&&!t.mirror;break
 }
 if(!ok){fail(s.mode==='path'?'Сверь порядок остановок и длину маршрута.':'Пока не совпадает. Проверь ещё раз или открой подсказку.');return}
 labComplete()
}
function labComplete(){
 stopSample();tone(750,.13)
 $('#body').innerHTML=`<div class="prose col enter"><div class="row mono red">${ico('check')} Найдено</div><h2>${scene.title}</h2><p>${scene.conclusion}</p></div>`
 controlsSet(nextBtn())
}
function labHint(){
 const s=scene
 let answer=''
 if(s.mode==='puzzle'||s.mode==='strips')answer=`<img style="width:100%" alt="Собранный снимок" src="${art[s.photo]}">`
 else if(s.mode==='path')answer=s.path.slice(1).map((x,i)=>({'1':'→','-1':'←','-5':'↑','5':'↓'}[x-s.path[i]])).join(' ')
 else if(s.mode==='wire')answer=s.hint
 else if(s.mode==='memory')answer='Без пары остался центральный кадр.'
 else if(s.mode==='echo')answer=s.solution.map(letter).join(' и ')
 else if(s.mode==='strike')answer='Убери фрагменты '+s.solution.map(i=>i+1).join(', ')+'.'
 else if(s.solution)answer=s.left.map((l,i)=>l+' — '+letter(s.solution[i])).join('\n')
 else if(s.mode==='rhythm')answer=[...s.sequence].map(x=>x==='1'?'короткий':'длинный').join(', ')
 else if(s.mode==='sync')answer='Поправка +4 минуты.'
 else if(s.mode==='mirror')answer='После сброса дважды нажми «Повернуть», затем «Отразить» и «Фильтр».'
 else if(s.mode==='film')answer='18:41'
 box('Подсказка','<p>'+s.hint+'</p><details><summary>Показать решение</summary><p>'+answer+'</p>'+btn('bypass','Пройти с подсказкой','secondary')+'</details>'+btn('close','Вернуться','primary'))
}


if(window.visualViewport){
 const fitScreen=()=>{if(window.visualViewport.scale===1)document.documentElement.style.setProperty('--app-height',window.visualViewport.height+'px')}
 window.visualViewport.addEventListener('resize',fitScreen);fitScreen()
}
home();runRain()

