const slides=[...document.querySelectorAll('.slide')], modes=[...document.querySelectorAll('[data-tool]')];let idx=0, mode='arrow', active=null;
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
 let id='head-'+i, defs=node('defs'), m=node('marker',{id,markerWidth:9,markerHeight:9,refX:7,refY:4.5,orient:'auto'});
 m.append(node('path',{d:'M0 0L9 4.5L0 9Z',fill:'#d73b04'}));defs.append(m);
 let g=node('g',{class:'marks'});svg.append(defs,g);
 function pt(e){let r=svg.getBoundingClientRect();return [Math.max(0,Math.min(1000,(e.clientX-r.left)*1000/r.width)),Math.max(0,Math.min(1000,(e.clientY-r.top)*1000/r.height))];}
 svg.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);let a=pt(e), attr={fill:'none',stroke:'#d73b04','stroke-width':4,'vector-effect':'non-scaling-stroke','stroke-linecap':'round'};
 let shape=mode==='arrow'?node('line',{...attr,x1:a[0],y1:a[1],'marker-end':'url(#'+id+')'}):node(mode==='circle'?'ellipse':'path',attr);
 g.append(shape);active={shape,start:a,m:mode,path:'M '+a.join(' ')};setEnd(a);};
 svg.onpointermove=e=>setEnd(pt(e));svg.onpointerup=e=>{setEnd(pt(e));active=null;};svg.onpointercancel=()=>active=null;
});
modes.forEach(b=>b.onclick=()=>setMode(b.dataset.tool));$('back').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('undo').onclick=undo;$('wipe').onclick=()=>rightGroup()?.replaceChildren();$('show-note').onclick=()=>$('note').hidden=!$('note').hidden;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()?.catch(()=>{});
document.addEventListener('keydown',ev=>{if(ev.key==='ArrowRight'){ev.preventDefault();step(1);} if(ev.key==='ArrowLeft'){ev.preventDefault();step(-1);} if(ev.key==='z')undo();});
setMode('arrow');step(0);
