const $=s=>document.querySelector(s), canvas=$('canvas'), ctx=canvas.getContext('2d')
const lang=$('#lang'), motion=$('#motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
let en=false, playing=!reduced.matches, visible=false, angle=0, frame, last=0, x=0,y=0
const labels=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent])
function controls(){
 motion.textContent=playing?(en?'Pause Ⅱ':'Pausar Ⅱ'):(en?'Play ▷':'Animar ▷')
 lang.innerHTML=en?'ES / <b>EN</b>':'<b>ES</b> / EN'
 lang.setAttribute('aria-label',en?'Español':'English')
}
lang.onclick=()=>{
 en=!en
 document.documentElement.lang=en?'en':'es'
 for(const [el,es] of labels)el.textContent=en?el.dataset.en:es
 controls()
}
controls()
// Trefoil centerline with a local orthonormal frame for each cross section.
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
 const rings=points.map((r,i)=>[r,i,r[0][2]]).sort((a,b)=>a[2]-b[2])
 for(const [r,i,z] of rings){
 const next=points[(i+1)%n]
 ctx.strokeStyle='rgba(255,95,36,'+(.55+.145*z)+')'
 ctx.beginPath()
 r.forEach(([p,q],j)=>{ctx.moveTo(p,q);ctx.lineTo(...r[(j+1)%m]);ctx.moveTo(p,q);ctx.lineTo(...next[j])})
 ctx.stroke()
 if(i%5===0){ctx.fillStyle='#ffb38a';for(let j=0;j<m;j+=4)ctx.fillRect(r[j][0],r[j][1],W*.003,W*.003)}
 }
}
function loop(now){
 if(now-last>40){angle+=Math.min(now-last,60)*.00009;last=now;draw()}
 frame=requestAnimationFrame(loop)
}
function sync(){cancelAnimationFrame(frame);if(playing&&visible)frame=requestAnimationFrame(loop)}
new ResizeObserver(()=>{const r=Math.min(2,devicePixelRatio);canvas.width=canvas.clientWidth*r;canvas.height=canvas.clientHeight*r;draw()}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
canvas.onpointermove=ev=>{if(playing){x=(ev.offsetX/canvas.clientWidth-.5)*.42;y=(ev.offsetY/canvas.clientHeight-.5)*.55}}
motion.onclick=()=>{playing=!playing;controls();sync()}
reduced.onchange=()=>{playing=!reduced.matches;controls();sync()}
