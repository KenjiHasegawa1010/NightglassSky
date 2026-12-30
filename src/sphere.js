// Orthographic view of the celestial sphere in equatorial coordinates of date.
const sphereCanvas=$('sphere'),sctx=sphereCanvas.getContext('2d');
const sphereDefault={ra:80,dec:18,roll:-18,zoom:1};
const sphereSaved=storage.get('sphereCamera',{});
const sphereCamera={
  ra:Number.isFinite(sphereSaved.ra)?wrap(sphereSaved.ra):sphereDefault.ra,
  dec:Number.isFinite(sphereSaved.dec)?clamp(sphereSaved.dec,-90,90):sphereDefault.dec,
  roll:Number.isFinite(sphereSaved.roll)?clamp(sphereSaved.roll,-180,180):sphereDefault.roll,
  zoom:Number.isFinite(sphereSaved.zoom)?clamp(sphereSaved.zoom,.75,1.45):sphereDefault.zoom
};
const sphereOptions={grid:true,equator:true,ecliptic:true,horizon:true,back:true,...storage.get('sphereOptions',{})};
let sw=0,sh=0,sr=0,scx=0,scy=0,sphereDrag=null,sphereMoved=false,sphereFrame=false;
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function vunit(a){const d=Math.hypot(...a)||1;return a.map(x=>x/d)}
function eqVector(e){return e?[e.cd*e.cr,e.cd*e.sr,e.sd]:[1,0,0]}
function eqFromVector(v){
  const a=vunit(v),ra=Math.atan2(a[1],a[0]);
  return {cr:Math.cos(ra),sr:Math.sin(ra),sd:a[2],cd:Math.hypot(a[0],a[1])};
}
function constellationEquatorial(c){
  let v=[0,0,0],count=0;
  for(const id of new Set(c.lines.flat())){
    const e=epochMap.get(id);if(!e)continue;const p=eqVector(e);
    v=v.map((n,i)=>n+p[i]);count++;
  }
  return count?eqFromVector(v):null;
}
function equatorialText(e){
  if(!e)return '';
  const ra=wrap(Math.atan2(e.sr,e.cr)/RAD)/15,dec=Math.asin(clamp(e.sd,-1,1))/RAD;
  const h=Math.floor(ra),m=Math.floor((ra-h)*60);
  return t('ra')+' '+h+'h '+pad(m)+'m · '+t('dec')+' '+(dec>=0?'+':'')+dec.toFixed(1)+'°';
}
function sphereBasis(){
  const a=sphereCamera.ra*RAD,d=sphereCamera.dec*RAD,r=sphereCamera.roll*RAD;
  const ca=Math.cos(a),sa=Math.sin(a),cd=Math.cos(d),sd=Math.sin(d),cr=Math.cos(r),sn=Math.sin(r);
  const f=[cd*ca,cd*sa,sd],right=[-sa,ca,0],up=[-sd*ca,-sd*sa,cd];
  return {f,right:right.map((v,i)=>v*cr+up[i]*sn),up:up.map((v,i)=>v*cr-right[i]*sn)};
}
function sphereCameraPoint(v,b){return [vdot(v,b.right),vdot(v,b.up),vdot(v,b.f)]}
function sphereScreen(q){return {x:scx+q[0]*sr,y:scy-q[1]*sr,z:q[2]}}
function sphereCircle(x,y,r){sctx.beginPath();sctx.arc(x,y,Math.max(0,r),0,Math.PI*2)}
function sphereLine(x,y,x2,y2){sctx.beginPath();sctx.moveTo(x,y);sctx.lineTo(x2,y2);sctx.stroke()}
function spherePath(vectors,b,front){
  sctx.beginPath();
  for(let i=1;i<vectors.length;i++){
    let a=sphereCameraPoint(vectors[i-1],b),c=sphereCameraPoint(vectors[i],b);
    const inside=q=>front?q[2]>=0:q[2]<=0;
    if(!inside(a)&&!inside(c))continue;
    if(inside(a)!==inside(c)){
      const t0=a[2]/(a[2]-c[2]),cut=a.map((x,k)=>x+(c[k]-x)*t0);
      const len=Math.hypot(cut[0],cut[1])||1;cut[0]/=len;cut[1]/=len;cut[2]=0;
      if(!inside(a))a=cut;else c=cut;
    }
    const p=sphereScreen(a),q=sphereScreen(c);sctx.moveTo(p.x,p.y);sctx.lineTo(q.x,q.y);
  }
  sctx.stroke();
}
function sphereCurve(fn){
  const pts=[];for(let a=0;a<=360;a+=3)pts.push(fn(a*RAD));return pts;
}
function equatorialVector(a,d){const c=Math.cos(d);return [c*Math.cos(a),c*Math.sin(a),Math.sin(d)]}
function spherePlaneVectors(jd,tr){
  const eps=(23.439291-0.0130042*(jd-2451545)/36525)*RAD;
  const east=[-tr.sl,tr.cl,0],north=[-tr.sp*tr.cl,-tr.sp*tr.sl,tr.cp];
  return {
    equator:sphereCurve(a=>[Math.cos(a),Math.sin(a),0]),
    ecliptic:sphereCurve(a=>[Math.cos(a),Math.sin(a)*Math.cos(eps),Math.sin(a)*Math.sin(eps)]),
    horizon:sphereCurve(a=>east.map((v,i)=>v*Math.cos(a)+north[i]*Math.sin(a)))
  };
}
function sphereGridPaths(){
  const paths=[];
  for(let d=-60;d<=60;d+=30)if(d!==0)paths.push(sphereCurve(a=>equatorialVector(a,d*RAD)));
  for(let a=0;a<360;a+=30){
    const p=[];for(let d=-90;d<=90;d+=3)p.push(equatorialVector(a*RAD,d*RAD));paths.push(p);
  }
  return paths;
}
const fixedSphereGrid=sphereGridPaths();
function sphereConstellationPaths(b,front){
  if(!display.lines&&!selectedCon)return;
  for(const c of ATLAS_DATA.constellations){
    const selected=c.id===selectedCon;if(!display.lines&&!selected)continue;
    sctx.strokeStyle=selected?'#ffdc91':'#8bb4d1';sctx.lineWidth=selected?2:1.05;
    for(const seq of c.lines){
      let prev=null;
      for(const id of seq){
        const e=epochMap.get(id);if(!e){prev=null;continue}
        const v=eqVector(e);
        if(prev){
          const path=[];for(let j=0;j<=8;j++){const f=j/8;path.push(vunit(prev.map((x,k)=>x+(v[k]-x)*f)))}
          spherePath(path,b,front);
        }
        prev=v;
      }
    }
  }
}
function spherePlanes(b,front,planes){
  if(sphereOptions.grid){
    sctx.strokeStyle='#607d99';sctx.lineWidth=.8;
    for(const p of fixedSphereGrid)spherePath(p,b,front);
  }
  sphereConstellationPaths(b,front);
  const colors={equator:'#76dfcf',ecliptic:'#f0bf73',horizon:'#f28d9b'};
  for(const key of ['equator','ecliptic','horizon']){
    if(!sphereOptions[key])continue;
    sctx.strokeStyle=colors[key];sctx.lineWidth=front?2:1.2;
    spherePath(planes[key],b,front);
  }
}
function sphereStars(b,front){
  for(const {s,e} of epochStars){
    if(s.m>limit)continue;
    const q=sphereCameraPoint(eqVector(e),b);if((q[2]>=0)!==front)continue;
    const p=sphereScreen(q),r=Math.max(.62,clamp(2.65*Math.pow(10,-.14*s.m),.48,4)*clamp(sw/680,.72,1.15));
    if(p.x<0||p.x>sw||p.y<0||p.y>sh)continue;
    const rgb=starColor(s.ci).join(',');
    if(front&&s.m<2){
      const gl=sctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*4.5);
      gl.addColorStop(0,'rgba('+rgb+',.65)');gl.addColorStop(1,'rgba('+rgb+',0)');
      sctx.fillStyle=gl;sphereCircle(p.x,p.y,r*4.5);sctx.fill();
    }
    sctx.fillStyle='rgb('+rgb+')';sphereCircle(p.x,p.y,r);sctx.fill();
    if(selectedStar===s.id){sctx.strokeStyle='#f2c77c';sctx.lineWidth=1.6;sphereCircle(p.x,p.y,Math.max(7,r+4));sctx.stroke()}
    visibleStars.push({s,p:{...p,front}});
  }
}
function sphereLabels(b){
  if(!display.labels)return;
  const used=[{x:scx-22,y:scy-22,w:44,h:44}];
  function label(text,x,y,color,center=false,size=12){
    sctx.font='600 '+size+'px "Segoe UI","Yu Gothic UI",system-ui,sans-serif';
    const w=sctx.measureText(text).width,h=size*1.3,left=center?x-w/2:x,top=y-h/2;
    if(left<5||left+w>sw-5||top<5||top+h>sh-5||
      Math.hypot(Math.abs(left+w/2-scx)+w/2,Math.abs(y-scy)+h/2)>sr-4||
      used.some(q=>left<q.x+q.w+3&&left+w+3>q.x&&top<q.y+q.h+2&&top+h+2>q.y))return;
    used.push({x:left,y:top,w,h});sctx.textAlign=center?'center':'left';sctx.textBaseline='middle';
    sctx.strokeStyle='#101c2e';sctx.lineWidth=3;sctx.strokeText(text,x,y);sctx.fillStyle=color;sctx.fillText(text,x,y);
  }
  for(const {s,p} of visibleStars)if(p.front&&((s.n&&s.m<1.65)||s.id===selectedStar))label(starName(s),p.x+8,p.y-7,'#dce9fb');
  for(const c of [...ATLAS_DATA.constellations].sort((a,b)=>(b.id===selectedCon)-(a.id===selectedCon))){
    const e=constellationEquatorial(c);if(!e)continue;
    const q=sphereCameraPoint(eqVector(e),b);if(q[2]<.08)continue;
    const p=sphereScreen(q);label(conName(c),p.x,p.y+12,c.id===selectedCon?'#ffe0a1':'#d7b47c',true,13);
  }
  if(sphereOptions.equator){
    for(let h=0;h<24;h+=3){
      const q=sphereCameraPoint(equatorialVector(h*15*RAD,0),b);if(q[2]<.1)continue;
      const p=sphereScreen(q);label(h+'h',p.x+5,p.y+10,'#86dfd1',false,10);
    }
  }
}
function spherePoles(b){
  for(const [z,key,col] of [[1,'northPole','#9df3e1'],[-1,'southPole','#a2b7d0']]){
    const q=sphereCameraPoint([0,0,z],b);if(q[2]<0&&!sphereOptions.back)continue;
    const p=sphereScreen(q);sctx.save();sctx.globalAlpha=q[2]>=0?1:.45;
    sctx.strokeStyle=col;sctx.lineWidth=1.4;sphereCircle(p.x,p.y,4.5);sctx.stroke();
    sctx.fillStyle=col;sctx.font='600 11px "Segoe UI","Yu Gothic UI",system-ui,sans-serif';
    sctx.textAlign=p.x>sw*.7?'right':'left';sctx.textBaseline='middle';
    const x=clamp(p.x+(p.x>sw*.7?-8:8),8,sw-8),y=clamp(p.y-9,10,sh-10);
    sctx.fillText(t(key),x,y);sctx.restore();
  }
}
function sphereEarth(){
  const r=clamp(sw*.023,10,19),g=sctx.createRadialGradient(scx-r*.4,scy-r*.4,1,scx,scy,r);
  g.addColorStop(0,'#7fc9e3');g.addColorStop(.48,'#347da5');g.addColorStop(1,'#102c4d');
  sctx.fillStyle=g;sphereCircle(scx,scy,r);sctx.fill();
  sctx.save();sphereCircle(scx,scy,r);sctx.clip();sctx.strokeStyle='rgba(180,224,235,.42)';sctx.lineWidth=.7;
  for(const k of [-.5,0,.5]){
    sctx.beginPath();sctx.ellipse(scx,scy+k*r,r*Math.sqrt(1-k*k),r*.2,0,0,Math.PI*2);sctx.stroke();
  }
  sctx.beginPath();sctx.ellipse(scx,scy,r*.45,r,0,0,Math.PI*2);sctx.stroke();sctx.restore();
  sctx.strokeStyle='#8cd4e5';sctx.lineWidth=1;sphereCircle(scx,scy,r);sctx.stroke();
}
function syncSphereControls(){
  const vals={sphereRa:sphereCamera.ra/15,sphereDec:sphereCamera.dec,sphereRoll:sphereCamera.roll,sphereZoom:sphereCamera.zoom};
  for(const [id,v] of Object.entries(vals))$(id).value=v;
  $('sphereRaValue').textContent=(sphereCamera.ra/15).toFixed(1)+'h';
  $('sphereDecValue').textContent=(sphereCamera.dec>=0?'+':'')+Math.round(sphereCamera.dec)+'°';
  $('sphereRollValue').textContent=Math.round(sphereCamera.roll)+'°';
  $('sphereZoomValue').textContent=sphereCamera.zoom.toFixed(2)+'×';
}
function drawSphere(){
  const rect=sphereCanvas.getBoundingClientRect();if(rect.width<10||rect.height<10)return;
  sw=rect.width;sh=rect.height;scx=sw/2;scy=sh/2;sr=Math.min(sw,sh)*.42*sphereCamera.zoom;
  W=sw;C=scx;R=sr;
  const dpr=Math.min(window.devicePixelRatio||1,2),pw=Math.round(sw*dpr),ph=Math.round(sh*dpr);
  if(sphereCanvas.width!==pw||sphereCanvas.height!==ph){sphereCanvas.width=pw;sphereCanvas.height=ph}
  sctx.setTransform(dpr,0,0,dpr,0,0);sctx.clearRect(0,0,sw,sh);
  const jd=instant/86400000+2440587.5;ensureEpoch(jd);
  const tr=skyTransform(jd),b=sphereBasis(),planes=spherePlaneVectors(jd,tr);
  const halo=sctx.createRadialGradient(scx,scy,sr*.75,scx,scy,sr*1.25);
  halo.addColorStop(0,'rgba(64,110,149,.12)');halo.addColorStop(1,'rgba(64,110,149,0)');
  sctx.fillStyle=halo;sphereCircle(scx,scy,sr*1.25);sctx.fill();
  const surface=sctx.createRadialGradient(scx-sr*.3,scy-sr*.4,0,scx,scy,sr);
  surface.addColorStop(0,'#203954');surface.addColorStop(.65,'#14263d');surface.addColorStop(1,'#0b182a');
  sctx.fillStyle=surface;sphereCircle(scx,scy,sr);sctx.fill();
  sctx.save();sphereCircle(scx,scy,sr);sctx.clip();visibleStars=[];
  if(sphereOptions.back){
    sctx.save();sctx.globalAlpha=.18;sctx.setLineDash([3,5]);
    spherePlanes(b,false,planes);sphereStars(b,false);sctx.restore();
  }
  sctx.setLineDash([]);spherePlanes(b,true,planes);sphereStars(b,true);
  const n=sphereScreen(sphereCameraPoint([0,0,1],b)),s=sphereScreen(sphereCameraPoint([0,0,-1],b));
  sctx.strokeStyle='rgba(162,203,219,.5)';sctx.lineWidth=1;sctx.setLineDash([3,5]);sphereLine(n.x,n.y,s.x,s.y);sctx.setLineDash([]);
  sphereLabels(b);sphereEarth();sctx.restore();
  sctx.strokeStyle='#6688a3';sctx.lineWidth=1.3;sphereCircle(scx,scy,sr);sctx.stroke();
  spherePoles(b);visibleCons=constellationPositions(tr);
  updateDayNote(jd,tr);updateSelection();syncSphereControls();
  sphereCanvas.setAttribute('aria-label',t('sphereView')+' · '+t('ra')+' '+(sphereCamera.ra/15).toFixed(1)+'h · '+t('dec')+' '+Math.round(sphereCamera.dec)+'°');
}
function saveSphere(){storage.set('sphereCamera',sphereCamera)}
function queueSphere(){
  if(sphereFrame)return;sphereFrame=true;
  requestAnimationFrame(()=>{sphereFrame=false;if(view==='sphere')drawSphere()});
}
function aimSphereAt(id){
  const c=conById.get(id),e=c?constellationEquatorial(c):null;if(!e)return;
  sphereCamera.ra=wrap(Math.atan2(e.sr,e.cr)/RAD);sphereCamera.dec=Math.asin(clamp(e.sd,-1,1))/RAD;saveSphere();
}
$('sphereView').addEventListener('click',()=>setView('sphere'));
for(const [id,k] of [['sphereGrid','grid'],['sphereEquator','equator'],['sphereEcliptic','ecliptic'],['sphereHorizon','horizon'],['sphereBack','back']]){
  $(id).checked=sphereOptions[k];
  $(id).addEventListener('change',()=>{sphereOptions[k]=$(id).checked;storage.set('sphereOptions',sphereOptions);drawSphere()});
}
for(const [id,k,mul] of [['sphereRa','ra',15],['sphereDec','dec',1],['sphereRoll','roll',1],['sphereZoom','zoom',1]]){
  $(id).addEventListener('input',e=>{sphereCamera[k]=k==='ra'?wrap(Number(e.target.value)*mul):Number(e.target.value)*mul;queueSphere()});
  $(id).addEventListener('change',saveSphere);
}
$('sphereReset').addEventListener('click',()=>{Object.assign(sphereCamera,sphereDefault);saveSphere();drawSphere()});
sphereCanvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  sphereDrag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY};sphereMoved=false;
  sphereCanvas.setPointerCapture(e.pointerId);
});
sphereCanvas.addEventListener('pointermove',e=>{
  if(!sphereDrag||sphereDrag.id!==e.pointerId)return;
  if(!sphereMoved&&Math.hypot(e.clientX-sphereDrag.x,e.clientY-sphereDrag.y)<4)return;
  const dx=e.clientX-sphereDrag.lastX,dy=e.clientY-sphereDrag.lastY,scale=1/(Math.max(sr,1)*RAD);
  if(e.shiftKey)sphereCamera.roll=clamp(sphereCamera.roll+dx*.5,-180,180);
  else{
    const roll=sphereCamera.roll*RAD;
    sphereCamera.ra=wrap(sphereCamera.ra+(-dx*Math.cos(roll)+dy*Math.sin(roll))*scale);
    sphereCamera.dec=clamp(sphereCamera.dec+(dy*Math.cos(roll)+dx*Math.sin(roll))*scale,-90,90);
  }
  sphereDrag.lastX=e.clientX;sphereDrag.lastY=e.clientY;sphereMoved=true;
  sphereCanvas.classList.add('dragging');queueSphere();
});
function endSphereDrag(e){
  if(!sphereDrag||sphereDrag.id!==e.pointerId)return;
  sphereDrag=null;sphereCanvas.classList.remove('dragging');if(sphereMoved)saveSphere();
}
sphereCanvas.addEventListener('pointerup',endSphereDrag);
sphereCanvas.addEventListener('pointercancel',endSphereDrag);
sphereCanvas.addEventListener('click',e=>{
  if(sphereMoved){sphereMoved=false;return}
  const r=sphereCanvas.getBoundingClientRect(),v=nearestStar(e.clientX-r.left,e.clientY-r.top);
  if(v){selectedStar=v.s.id;selectedCon=consForStar.get(v.s.id)||null;$('find').value=selectedCon||'';drawSphere()}
});
sphereCanvas.addEventListener('wheel',e=>{
  e.preventDefault();sphereCamera.zoom=clamp(sphereCamera.zoom+(e.deltaY>0?-.05:.05),.75,1.45);saveSphere();queueSphere();
},{passive:false});
sphereCanvas.addEventListener('keydown',e=>{
  const moves={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,5],ArrowDown:[0,-5]};
  if(e.key==='Escape'){chooseCon('');return}
  if(!moves[e.key])return;e.preventDefault();const [a,d]=moves[e.key];
  sphereCamera.ra=wrap(sphereCamera.ra+a);sphereCamera.dec=clamp(sphereCamera.dec+d,-90,90);saveSphere();drawSphere();
});
sphereReady=true;
new ResizeObserver(()=>{if(view==='sphere')drawSphere()}).observe(sphereCanvas);
setView(storage.get('view','ground'));
