const slides=[...document.querySelectorAll('.slide')], modes=[...document.querySelectorAll('[data-tool]')];let idx=0, mode='arrow', active=null;
const palette={red:['Kırmızı','#bb3013'],blue:['Mavi','#1648aa'],green:['Yeşil','#0b6a4b'],purple:['Mor','#782abb']};
let colorKey='red';
const colorPicker=document.createElement('select');
colorPicker.setAttribute('aria-label','Çizim rengi');
colorPicker.title='Ok, çember ve kalem rengi';
Object.assign(colorPicker.style,{background:'#26465c',color:'#fff',border:'1px solid #598097',borderRadius:'6px',padding:'.45rem',font:'inherit'});
for(const [key,[label,hex]] of Object.entries(palette)){const item=document.createElement('option');item.value=key;item.textContent=label;colorPicker.append(item);}
colorPicker.onchange=()=>{if(Object.hasOwn(palette,colorPicker.value))colorKey=colorPicker.value;};
document.getElementById('full').before(colorPicker);
const $=id=>document.getElementById(id);const ns='http://www.w3.org/2000/svg';
function step(d){idx=Math.max(0,Math.min(slides.length-1,idx+d));slides.forEach((s,i)=>s.hidden=i!==idx);$('count').textContent=(idx+1)+' / '+slides.length;$('note').textContent=slides[idx].dataset.note||'';}
function setMode(m){mode=m;modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===m)));}
function node(tag,attrs={}){let n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;}
function rightGroup(){return slides[idx].querySelector('.marks');}
function undo(){rightGroup()?.lastElementChild?.remove();}
function setEnd(p){if(!active)return;let {shape,m,start:a}=active;
 if(m==='pen'){active.path+=' L '+p.join(' ');shape.setAttribute('d',active.path);}
 if(m==='arrow'){shape.setAttribute('x2',p[0]);shape.setAttribute('y2',p[1]);}
 if(m==='circle'){shape.setAttribute('cx',(a[0]+p[0])/2);shape.setAttribute('cy',(a[1]+p[1])/2);shape.setAttribute('rx',Math.abs(a[0]-p[0])/2);shape.setAttribute('ry',Math.abs(a[1]-p[1])/2);}
}
document.querySelectorAll('.ink').forEach((svg,i)=>{
 const defs=node('defs');
 for(const [key,[,hex]] of Object.entries(palette)){
  const m=node('marker',{id:'head-'+i+'-'+key,markerWidth:9,markerHeight:9,refX:7,refY:4.5,orient:'auto'});
  m.append(node('path',{d:'M0 0L9 4.5L0 9Z',fill:hex}));defs.append(m);
 }
 let g=node('g',{class:'marks'});svg.append(defs,g);
 function pt(e){let r=svg.getBoundingClientRect();return [Math.max(0,Math.min(1000,(e.clientX-r.left)*1000/r.width)),Math.max(0,Math.min(1000,(e.clientY-r.top)*1000/r.height))];}
 svg.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);let a=pt(e), attr={fill:'none',stroke:palette[colorKey][1],'stroke-width':4,'vector-effect':'non-scaling-stroke','stroke-linecap':'round'};
 let shape=mode==='arrow'?node('line',{...attr,x1:a[0],y1:a[1],'marker-end':'url(#head-'+i+'-'+colorKey+')'}):node(mode==='circle'?'ellipse':'path',attr);
 g.append(shape);active={shape,start:a,m:mode,path:'M '+a.join(' ')};setEnd(a);};
 svg.onpointermove=e=>setEnd(pt(e));svg.onpointerup=e=>{setEnd(pt(e));active=null;};svg.onpointercancel=()=>active=null;
});
modes.forEach(b=>b.onclick=()=>setMode(b.dataset.tool));$('back').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('undo').onclick=undo;$('wipe').onclick=()=>rightGroup()?.replaceChildren();$('show-note').onclick=()=>$('note').hidden=!$('note').hidden;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()?.catch(()=>{});
document.addEventListener('keydown',ev=>{if(ev.target===colorPicker)return;if(ev.key==='ArrowRight'){ev.preventDefault();step(1);} if(ev.key==='ArrowLeft'){ev.preventDefault();step(-1);} if(ev.key==='z')undo();});
setMode('arrow');step(0);
