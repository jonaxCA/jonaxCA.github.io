const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const canvas=$('canvas'), ctx=canvas.getContext('2d')
const lang=$('#lang'), motion=$('#motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
let en=false, playing=!reduced.matches

// ---- Idioma: ?lang=en o la última elección guardada ----
const labels=$$('[data-en]').map(el=>[el,el.textContent])
const attrs=[['alt','[data-en-alt]','enAlt'],['aria-label','[data-en-label]','enLabel']]
 .flatMap(([name,sel,key])=>$$(sel).map(el=>[el,name,el.getAttribute(name),el.dataset[key]]))
const store={get(){try{return localStorage.getItem('lang')}catch{}},set(v){try{localStorage.setItem('lang',v)}catch{}}}
function controls(){
 motion.textContent=playing?(en?'Pause Ⅱ':'Pausar Ⅱ'):(en?'Play ▷':'Animar ▷')
 lang.innerHTML=en?'ES / <b>EN</b>':'<b>ES</b> / EN'
 lang.setAttribute('aria-label',en?'Español':'English')
}
function setLang(v){
 en=v
 document.documentElement.lang=en?'en':'es'
 for(const [el,es] of labels)el.textContent=en?el.dataset.en:es
 for(const [el,name,es,alt] of attrs)el.setAttribute(name,en?alt:es)
 controls()
 showCard()
}
lang.onclick=()=>{setLang(!en);store.set(en?'en':'es')}

// ---- Repaso de SumAI-v2: mismo cálculo que study/Sm2.kt ----
const cards=[
 {es:['¿Para qué sirve el repaso espaciado?','Para volver a ver cada tarjeta justo cuando empiezas a olvidarla.'],
  en:['What is spaced repetition for?','Seeing each card again just as you start to forget it.']},
 {es:['¿Qué pasa si respondes «Otra vez»?','La cuenta vuelve a cero y la tarjeta reaparece en 10 minutos.'],
  en:['What happens if you answer “Again”?','The count goes back to zero and the card returns in 10 minutes.']},
 {es:['¿Cómo se calcula el siguiente intervalo?','1 día, luego 6; después se multiplica por la facilidad de la tarjeta.'],
  en:['How is the next interval calculated?','1 day, then 6; after that it is multiplied by the card’s ease factor.']}
].map(c=>({...c,ease:2.5,days:0,reps:0}))
const flip=$('#flip'), grades=$('#grades'), live=$('#review-live')
let turn=0
function next({ease,days,reps},q){
 const e=Math.max(1.3,ease+(.1-(5-q)*(.08+(5-q)*.02)))
 if(q===0)return {ease:e,days:0,reps:0}
 return {ease:e,days:reps===0?1:reps===1?6:Math.max(days+1,Math.round(days*ease)),reps:reps+1}
}
function interval(days){
 if(days===0)return '10 min'
 if(days<30)return days+' d'
 if(days<365)return Math.round(days/30)+(en?' mo':' mes')
 return Math.round(days/36.5)/10+(en?' y':' a')
}
function showCard(){
 const card=cards[turn%cards.length], [q,a]=card[en?'en':'es']
 $('#front').textContent=q
 $('#back').textContent=a
 $('#review-count').textContent=`${turn%cards.length+1} / ${cards.length}`
 for(const b of grades.children)b.lastElementChild.textContent=interval(next(card,+b.dataset.q).days)
}
function turnCard(open){flip.setAttribute('aria-pressed',open);grades.inert=!open;if(open)live.textContent=$('#back').textContent}
flip.onclick=()=>turnCard(grades.inert)
grades.onclick=ev=>{
 const b=ev.target.closest('button'); if(!b)return
 const card=cards[turn%cards.length]
 Object.assign(card,next(card,+b.dataset.q))
 live.textContent=(en?'Next review: ':'Próximo repaso: ')+interval(card.days)
 flip.focus({preventScroll:true})
 turnCard(false)
 turn++
 // El texto cambia cuando la tarjeta está de canto, para no adelantar la respuesta.
 setTimeout(showCard,reduced.matches?0:225)
}

// ---- Menú: sección activa ----
const links=$$('nav a')
const spy=new IntersectionObserver(es=>{
 for(const e of es){
  const a=links.find(l=>l.hash==='#'+e.target.id)
  if(e.isIntersecting)a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current')
 }
},{rootMargin:'-45% 0px -55% 0px'})
links.forEach(l=>spy.observe($(l.hash)))

// ---- Aparición al desplazar ----
if(!reduced.matches){
 const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px'})
 for(const el of $$('h2,.review,.shot,.info,.more,.lead,.jobs li,.row,.certs>div,.contact li')){
  if(el.getBoundingClientRect().top<innerHeight)continue
  el.classList.add('reveal','wait'); io.observe(el)
 }
}

// ---- Nudo: línea central del trébol con un marco local en cada sección ----
let visible=false, angle=0, frame, last=0, grow=playing?0:1, x=0, y=0, tx=0, ty=0
const tau=Math.PI*2, n=210, m=32
const center=t=>[(2+Math.cos(3*t))*Math.cos(2*t),(2+Math.cos(3*t))*Math.sin(2*t),Math.sin(3*t)]
function unit(v){const l=Math.hypot(...v);return v.map(a=>a/l)}
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const mesh=Array.from({length:n},(_,i)=>{
 const t=i*tau/n,p=center(t),v=unit(center(t+.001).map((a,k)=>a-p[k]))
 const u=unit(cross(v,[0,0,1])),w=cross(v,u)
 return Array.from({length:m},(_,j)=>p.map((a,k)=>a+.72*(u[k]*Math.cos(j*tau/m)+w[k]*Math.sin(j*tau/m))))
})
function draw(){
 const W=canvas.width,H=canvas.height,S=Math.min(W,H)/8.1
 ctx.clearRect(0,0,W,H)
 const a=.35+x+angle,b=.48+y,c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),e=Math.sin(b)
 const points=mesh.map(row=>row.map(([X,Y,Z])=>{
 const h=X*s+Y*c,z=h*e+Z*d
 return [W*.49+(X*c-Y*s)*S,H*.49+(h*d-Z*e)*S,z]
 }))
 ctx.lineWidth=W*.00125
 const shown=Math.ceil(n*grow)
 const rings=points.map((r,i)=>[r,i,r[0][2]]).slice(0,shown).sort((a,b)=>a[2]-b[2])
 for(const [r,i,z] of rings){
 const next=i===shown-1&&shown<n?null:points[(i+1)%n]
 ctx.strokeStyle='rgba(255,95,36,'+(.55+.145*z)+')'
 ctx.beginPath()
 r.forEach(([p,q],j)=>{ctx.moveTo(p,q);ctx.lineTo(...r[(j+1)%m]);if(next){ctx.moveTo(p,q);ctx.lineTo(...next[j])}})
 ctx.stroke()
 if(i%5===0){ctx.fillStyle='#ffb38a';for(let j=0;j<m;j+=4)ctx.fillRect(r[j][0],r[j][1],W*.003,W*.003)}
 }
}
let drawn=0
function loop(now){
 const dt=Math.min(now-last,60);last=now
 drawn=Math.min(1,drawn+dt/1800);grow=1-(1-drawn)**3
 angle+=dt*.00009
 const k=1-Math.exp(-dt/180)
 x+=(tx-x)*k;y+=(ty+Math.min(scrollY/innerHeight,1)*.5-y)*k
 draw()
 frame=requestAnimationFrame(loop)
}
function sync(){cancelAnimationFrame(frame);if(playing&&visible){last=performance.now();frame=requestAnimationFrame(loop)}}
new ResizeObserver(()=>{const r=Math.min(2,devicePixelRatio);canvas.width=canvas.clientWidth*r;canvas.height=canvas.clientHeight*r;draw()}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
$('.hero').onpointermove=ev=>{
 if(ev.pointerType==='touch')return
 const r=canvas.getBoundingClientRect()
 tx=((ev.clientX-r.left)/r.width-.5)*.42;ty=((ev.clientY-r.top)/r.height-.5)*.55
}
motion.onclick=()=>{playing=!playing;controls();sync()}
reduced.onchange=()=>{playing=!reduced.matches;if(!playing){drawn=grow=1;draw()}controls();sync()}

const wanted=new URLSearchParams(location.search).get('lang')??store.get()
setLang(wanted==='en')
