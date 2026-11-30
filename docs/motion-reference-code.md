# Motion reference code — source excerpts
These are source excerpts and implementation notes extracted from the six original HTML experiments on 2026-11-30, not standalone production scripts or complete HTML copies. Full files contain embedded media; they remain local-only in references/motion-prototypes/ (optional archive). The active implementation contract is docs/motion-sprint.md. Use existing root DOM and original SVG geometry, not experimental markup. Never import these excerpts directly as production JS without adapting selectors and correcting noted issues.

## Hero: subtale-hero-dark-cinema-studies.html
Variant A uses #17224cee cards/nav, #012ed7 icons and no blue tint. Source CSS:
```css
.frame img{width:100%;height:100%;display:block;object-fit:cover;object-position:var(--pos);filter:grayscale(1) brightness(.84) contrast(1.06);opacity:calc(var(--pic)*var(--base));transition:filter .38s,opacity .38s}
.frame.active img{opacity:.98;filter:none}
.frame.active .tint{opacity:0}
.frame.dim img{opacity:calc(var(--pic)*var(--base)*.74)}
.pixel-corner i{background:#111;transition:background .3s,transform .4s;}
.frame.active .pixel-corner i:nth-child(2){background:#012ed7;transform:translate(-3px,-3px)}
.frame.active .pixel-corner i:nth-child(4){transform:translate(-4px,2px)}
.arrow span{transition:transform .2s}
```
Original core JS (excerpt; prototype variables hero, frames, bounds, force, state, raf, media supplied elsewhere):
```js
function animate(){let moving=false;state.forEach((s,i)=>{for(const [k,t] of [['x','tx'],['y','ty'],['s','ts']]){s[k]+=(s[t]-s[k])*.13;if(Math.abs(s[t]-s[k])>.015)moving=true;else s[k]=s[t]}let f=frames[i];f.style.setProperty('--dx',s.x+'px');f.style.setProperty('--dy',s.y+'px');f.style.setProperty('--scale',s.s)});raf=moving?requestAnimationFrame(animate):0}
function start(){if(!raf)raf=requestAnimationFrame(animate)}
function clear(){active=-1;frames.forEach((f,i)=>{f.classList.remove('active','dim');Object.assign(state[i],{tx:0,ty:0,ts:1})});start()}
```
Pointer algorithm source fragment (inside pointermove):
```js
active=hit;let b=bounds[hit],cx=b.x+b.w/2,cy=b.y+b.h/2,v=+force.value;frames.forEach((f,i)=>{let b=bounds[i],s=state[i];f.classList.toggle('active',i===hit);f.classList.toggle('dim',i!==hit);if(i===hit){s.tx=clamp((x-cx)*.36,-v,v);s.ty=clamp((y-cy)*.36,-v,v);s.ts=v?1.025:1}else{let dx=b.x+b.w/2-cx,dy=b.y+b.h/2-cy,d=Math.hypot(dx,dy)||1,p=Math.max(0,1-d/(r.width*.62))*v*.62;s.tx=dx/d*p;s.ty=dy/d*p;s.ts=1}});start()
```
Original force 32px. Prototype used offsetLeft/offsetTop and no collision solver; final must use current lanes and enforce safe transformed bounding boxes. Existing grayscale PNGs have Figma tonal treatment baked in; use actual matching JPEG colors on hover, with matched crop, not CSS removal of grayscale from already grayscale pixels.

## Scene: subtale-scene-breakdown-v4.html
Original silver gradient: #a5a5a5 at 0, #c7c7c7 at .26, #d7d7d7 at .48, #bdbdbd at .68, #a7a7a7 at 1; create offscreen texture, seeded grain (seed 92841, LCG Math.imul(seed,1664525)+1013904223 unsigned, RGB delta ((seed>>>24)/255-.5)*33). Grid boolean array, each cell true until erased. Canvas capped at DPR 2. Source erasing and path interpolation:
```js
function erase(x,y){if(open)return;const r=unit*2.4;for(let j=Math.max(0,Math.floor((y-r)/unit));j<Math.min(rows,Math.ceil((y+r)/unit));j++)for(let i=Math.max(0,Math.floor((x-r)/unit));i<Math.min(cols,Math.ceil((x+r)/unit));i++){let k=j*cols+i;if(cells[k]&&Math.hypot((i+.5)*unit-x,(j+.5)*unit-y)<r){cells[k]=false;removed++;if(removed%3===0)fleck(i*unit,j*unit);ctx.clearRect(i*unit,j*unit,unit+.1,unit+.1);}}if(removed>3)hint.style.opacity='0';if(removed/cells.length>.54)reveal();}
function move(e){const r=canvas.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top};if(last){let steps=Math.max(1,Math.ceil(Math.hypot(p.x-last.x,p.y-last.y)/(unit*.5)));for(let i=1;i<=steps;i++)erase(last.x+(p.x-last.x)*i/steps,last.y+(p.y-last.y)*i/steps);}else erase(p.x,p.y);last=p;}
canvas.addEventListener('pointerdown',e=>{if(open)return;active=true;last=null;canvas.setPointerCapture(e.pointerId);move(e);});
canvas.addEventListener('pointermove',e=>{if(active||(e.pointerType==='mouse'&&e.buttons===0))move(e);});
for(const evt of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(evt,()=>{active=false;last=null;});
btn.addEventListener('click',()=>open?reset():reveal());
```
Source cell size: unit=w<400?12:15. Particle flecks: every third erased cell, cap >55, dx=(Math.random()-.5)*68, dy=-15-Math.random()*35, rotation=(Math.random()-.5)*100; remove on animationend. Source CSS:
```css
.cover{position:absolute;inset:0;z-index:2;transition:opacity .28s}
.instruction{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:8px;pointer-events:none;text-align:center;padding:15px;transition:opacity .2s}
.scratch.revealed .cover{opacity:0;pointer-events:none}
.fleck{position:absolute;background:linear-gradient(135deg,#d9d9d9,#999);width:var(--sz);height:var(--sz);animation:flake .48s cubic-bezier(.15,.55,.3,1) forwards;box-shadow:0 1px 2px #0002}
```
Reveal sets aria-hidden=false for answer, aria-expanded=true for button, label “Попробовать ещё раз”; reset clears radio selection, coverage and feedback. Source answer copy is in motion-sprint.md. Prototype reset coverage on resize; improve with normalized progress map. Use the existing blue explanation button, not prototype black.

## Journey: subtale-journey-pixel-v2.html
Complete source JS:
```js
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
 const observer = new IntersectionObserver(entries => { for (const e of entries) if(e.isIntersecting) {e.target.classList.add('enter'); observer.unobserve(e.target);} }, {threshold:.18});
 document.querySelectorAll('.step').forEach(step=>observer.observe(step));
}
```
Original CSS excerpts:
```css
.step.enter .step-icon rect{animation:pixel-in .24s both;animation-delay:calc(var(--i)*18ms)}
.step.enter .ui-mark svg{animation:marker-in .4s .12s both}
.step.enter .track:after{animation:marker-in .4s .12s both}
.step.enter .word{animation:card-in .5s both}
@keyframes pixel-in{from{opacity:0;transform:translate(-1px,1px)}to{opacity:1;transform:translate(0,0)}}
@keyframes marker-in{from{opacity:.15;scale:.5}to{opacity:1;scale:1}}
@keyframes card-in{from{clip-path:polygon(0 0,100% 0,100% 72%,90% 72%,90% 84%,80% 84%,80% 100%,0 100%)}to{clip-path:polygon(0 0,100% 0,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,0 100%)}}
```
Pixel overlay/corner hover transition .4s cubic-bezier(.2,.8,.2,1). Adapt to .journey-step and current inline geometry; static content always visible.

## Lifestyle / Comparison: subtale-comparison-pixel-motion-v2.html
Source shared pattern matrix (use tracked SVG if final differs):
```js
const coords=[[16,21],[1,2,5,7,11,13,18,23,24,27],[0,2,3,6,7,9,10,13,14,16,18,19,20,23,25,26]].flatMap((a,y)=>a.map(x=>({x,y})));
const clamp=x=>Math.min(1,Math.max(0,x));
```
Source per-cell timing (inside pattern(svg,kind) mapping):
```js
const delay=(x/27)*470+(kind==='negative'?(2-y):y)*70+((x*13+y*7)%5)*13;
return {rect,x,y,delay,duration:620+((x*7+y*11)%4)*45,travel:kind==='negative'?3.45-y:-1.45-y};
```
Original drawCell:
```js
function drawCell(cell,t){
  const q=clamp(t);
  const ease=1-Math.pow(1-q,3);
  const dy=cell.travel*(1-ease);
  cell.rect.setAttribute('transform','translate(0 '+dy.toFixed(4)+')');
  cell.rect.style.opacity=q===0?'0':'1';
  if(q===1){cell.rect.removeAttribute('transform');cell.rect.style.opacity='1';}
}
```
The translate string above is equivalent to the original template literal. Source rAF computes normalized elapsed minus per-cell delay over duration; finish removes transforms. Trigger patternObserver threshold [0,.18], actual SVG target, one time per pattern. Photo parallax source formula: (clamp((innerHeight-photo.getBoundingClientRect().top)/(innerHeight+photo.clientHeight))-.5)*16 + 'px'; original photo transform scale(1.035) translateY(var(--shift,0px)). Final overscan must cover full travel. Source table animation:
```css
tr.animate .symbol svg rect{animation:assemble 420ms both;animation-delay:calc(var(--i)*16ms)}
tr.animate .symbol{animation:appear .38s both}
@keyframes assemble{0%{opacity:0;transform:translateY(4px)}100%{opacity:1;transform:translateY(0)}}
@keyframes appear{from{opacity:.2}to{opacity:1}}
```
Original row observer threshold .35; add class animate and unobserve. No replay UI in final. Existing pattern/marks must remain static if script fails or reduced motion enabled.

## FAQ: subtale-faq-experiment.html
Source behavior excerpt:
```js
const buttons=[...document.querySelectorAll('.trigger')];
function setOpen(button,open){button.setAttribute('aria-expanded',String(open));const panel=document.getElementById(button.getAttribute('aria-controls'));panel.classList.toggle('open',open);panel.setAttribute('aria-hidden',String(!open));}
buttons.forEach((button,i)=>{button.addEventListener('click',()=>{const wasOpen=button.getAttribute('aria-expanded')==='true';buttons.forEach(b=>setOpen(b,b===button&&!wasOpen));pixel.classList.remove('animate');void pixel.getBoundingClientRect();pixel.classList.add('animate');});button.addEventListener('keydown',e=>{let next;if(e.key==='ArrowDown')next=(i+1)%buttons.length;else if(e.key==='ArrowUp')next=(i-1+buttons.length)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;e.preventDefault();buttons[next].focus();});});
```
Original question mark shifts per cell: dx=((i*7)%3-1)*9px, dy=((i*5)%3-1)*7px, delay=(i%5)*15ms. Adapt proportionally to final viewBox. Preserve original tracked SVG, not old prototype shape.
```css
.pixel rect{transform-box:fill-box;transform-origin:center;fill:var(--ink)}
.pixel.animate rect{animation:pixel-shift .46s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--delay,0ms)}
@keyframes pixel-shift{0%,100%{transform:translate(0,0)}42%{transform:translate(var(--dx,0px),var(--dy,0px))}}
```
Panel timing 270ms. Respect actual hidden state (not only aria-hidden) and focus.

## Footer: subtale-pixel-logo-footer.html
Original settings:
```js
const settings = {gap:7,size:5,radius:88,repelForce:1.8,spring:0.09,friction:0.84,wobble:0.12};
```
Original per-particle physics excerpt:
```js
const dx = p.x - pointer.x;
const dy = p.y - pointer.y;
const dist = Math.hypot(dx, dy);
if (dist < settings.radius) {
  const force = (1 - dist / settings.radius) * settings.repelForce;
  const angle = Math.atan2(dy, dx);
  p.vx += Math.cos(angle) * force;
  p.vy += Math.sin(angle) * force;
}
p.vx += (p.ox - p.x) * settings.spring;
p.vy += (p.oy - p.y) * settings.spring;
p.vx *= settings.friction;
p.vy *= settings.friction;
p.x += p.vx;
p.y += p.vy;
const speed = Math.min(Math.hypot(p.vx, p.vy), 6);
const sizeBoost = speed * 0.18;
const alpha = Math.min(1, p.a + speed * 0.03);
```
In final use exact SVG cell centers/size, not gap/size or font rasterization. Original demo rAF runs indefinitely; final must settle and suspend offscreen. Reset pointer on leave, handle zero-distance and resize, no decorative pointer effects on coarse pointer. Keep original static logo accessible.
