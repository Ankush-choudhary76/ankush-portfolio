import {icon} from './app.js';
// Perspective height field, sampled as parallel contours and particles.
(()=>{
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d'),btn=document.querySelector('#motion')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let moving=!reduce.matches, onscreen=true, t=0, last=0, raf=0, w,h,mobile,px=0,py=0,xp=0,yp=0
let seed=986
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const specks=Array.from({length:1950},()=>[random(),random(),random(),random()])
const {sin,cos,exp,pow}=Math
const bell=x=>exp(-x*x)
function draw(){
const light=document.documentElement.dataset.theme==='light'
ctx.clearRect(0,0,w,h)
ctx.globalCompositeOperation=light?'source-over':'lighter'
const origin=mobile?-.44:.24,scale=(1-origin)*w
const point=(u,v)=> {
 const x=origin+u*(1-origin)
 const z=v/(1.55-.55*v)
 const a=u+.025*sin(t*.64+z*6)+px*(z-.6)*.036
 const y=.59+.36*z+.065*cos(10*a+z*7+t*.38)
 -.41*bell((a-.814+.08*sin(z*7+t*.37))/.156)*bell((z-.19)/.24)
 -.21*bell((a-.49-z*.16)/.125)*bell((z-.36)/.26)
 -.22*bell((a-1.04+.08*sin(z*8+t*.38))/.16)*bell((z-.65)/.26)
 +.066*sin(17*a-8*z+t*.45)*sin(z*4+.6)
 +.019*cos(33*a+z*16+t*.65)+py*(z-.5)*.044
 return y*h
}
const colors=light?[[212,72,45],[216,35,92],[159,52,169],[54,50,158]]:[[255,140,69],[249,47,88],[155,37,211],[60,48,164]]
const color=z=>{let q=Math.max(0,Math.min(2.999,z*3.65-.32)),i=Math.floor(q);return 'rgb('+colors[i].map((c,k)=>Math.round(c+(colors[i+1][k]-c)*(q-i))).join(',')+')'}
for(let j=0;j<42;j++){
 const u=.21+(j%14)*.061,v=.12+Math.floor(j/14)*.31
 const x=origin*w+u*scale,y=point(u,v)+h*.045,r=h*.245
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color(v));g.addColorStop(1,'transparent')
 ctx.globalAlpha=(light?.06:.119)*Math.min(1,(u-.2)*3)
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
for(let j=0;j<specks.length;j++){
 const [a,b,c,d]=specks[j],x=a*w,y=b*h+7*sin(t*.35+d*6)
 if(!mobile&&a<.32)continue
 const r=(.33+pow(c,6)*1.35)*(mobile?.76:1)
 ctx.globalAlpha=(.13+.75*d)*Math.min(1,(a-.32)*2.1+Number(mobile))*(.73+.27*sin(8*b+t))
 ctx.fillStyle=light?'#a12872':j%5?'#ff856d':'#fff1e0'
 ctx.fillRect(x,y,r,r)
}
const rows=mobile?106:152, cols=mobile?172:285
for(let j=0;j<rows;j++){
 const v=j/rows,z=v/(1.55-.55*v),front=1+z*.55, step=front/cols
 const xe=origin*w, col=color(z)
 const shift=(((t*.67+j*.17)%1)-1)*step
 ctx.beginPath()
 for(let k=0;k<=cols+3;k++){
 const u=k*step+shift
 if(u>1.02)break
 ctx.lineTo(xe+scale*u,point(u,v))
 }
 ctx.globalAlpha=(light?.16:.21)*(.5+.5*sin(32*v+t*.3)**2)
 ctx.strokeStyle=col;ctx.lineWidth=.66;ctx.stroke()
 ctx.fillStyle=col
 ctx.globalAlpha=(light?.64:.89)*(.67+.33*sin(v*24+t*.42)**2)
 for(let k=0;k<=cols+2;k++){
 const u=k*step+shift
 if(u>1.02)break
 const x=xe+scale*u,y=point(u,v)
 const radius=(mobile?.84:1)*(.66+.67*z+.43*cos(16*u-8*z+t)**2)*front
 ctx.fillRect(x,y,radius,radius)
 }
}
ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in'
const mask=ctx.createLinearGradient(0,0,w,0)
mask.addColorStop(0,mobile?'#fff':'transparent')
if(!mobile){mask.addColorStop(.32,'transparent');mask.addColorStop(.46,'#ffffff21');mask.addColorStop(.63,'#fff')}
mask.addColorStop(1,'#fff');ctx.fillStyle=mask;ctx.fillRect(0,0,w,h)
const fade=ctx.createLinearGradient(0,0,0,h)
fade.addColorStop(0,'#fff');fade.addColorStop(.78,'#fff');fade.addColorStop(1,'transparent')
ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
ctx.globalCompositeOperation='source-over'
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;mobile=matchMedia('(max-width:700px)').matches
 const ratio=Math.min(1.65,devicePixelRatio)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);draw()
}
function tick(now){
 if(now-last>40){t+=Math.min(.08,(now-last)/1000);last=now;px+=(xp-px)*.08;py+=(yp-py)*.08;draw()}
 raf=requestAnimationFrame(tick)
}
function play(){
 cancelAnimationFrame(raf)
 btn.setAttribute('aria-label',moving?'Pause animation':'Play animation')
 btn.innerHTML=icon(moving?'pause':'play')
 if(moving&&onscreen&&!document.hidden)raf=requestAnimationFrame(tick)
}
btn.onclick=()=>{moving=!moving;play()}
reduce.onchange=()=>{moving=!reduce.matches;play()}
document.addEventListener('visibilitychange',play)
document.querySelector('#home').onpointermove=e=>{xp=e.clientX/w-.5;yp=e.clientY/h-.5}
new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;play()}).observe(canvas)
new ResizeObserver(resize).observe(canvas)
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
resize();play()
})()
