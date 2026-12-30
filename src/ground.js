// Perspective camera in local east, north and up coordinates.
const groundCanvas=$('ground'),gctx=groundCanvas.getContext('2d');
const savedCamera=storage.get('camera',{});
const camera={
  az:Number.isFinite(savedCamera.az)?wrap(savedCamera.az):180,
  pitch:Number.isFinite(savedCamera.pitch)?clamp(savedCamera.pitch,-45,90):23,
  fov:Number.isFinite(savedCamera.fov)?clamp(savedCamera.fov,35,110):110
};
let groundGuides=storage.get('groundGuides',true)!==false;
let gw=0,gh=0,gf=0,groundFrame=false,groundDrag=null,groundMoved=false;
function vectorHorizontal(e,tr){
  const ch=tr.cl*e.cr+tr.sl*e.sr,sh=tr.sl*e.cr-tr.cl*e.sr;
  return {e:-e.cd*sh,n:e.sd*tr.cp-e.cd*ch*tr.sp,u:clamp(e.sd*tr.sp+e.cd*ch*tr.cp,-1,1)};
}
function vectorAzAlt(az,alt){
  const a=az*RAD,h=alt*RAD,c=Math.cos(h);
  return {e:c*Math.sin(a),n:c*Math.cos(a),u:Math.sin(h)};
}
function cameraBasis(){
  const a=camera.az*RAD,p=camera.pitch*RAD,sa=Math.sin(a),ca=Math.cos(a),sp=Math.sin(p),cp=Math.cos(p);
  return {
    forward:[sa*cp,ca*cp,sp],right:[ca,-sa,0],up:[-sa*sp,-ca*sp,cp]
  };
}
function cameraSpace(v,b){
  const dot=a=>v.e*a[0]+v.n*a[1]+v.u*a[2];
  return {x:dot(b.right),y:dot(b.up),z:dot(b.forward),u:v.u};
}
function screenPoint(q){return {x:gw/2+gf*q.x/q.z,y:gh/2-gf*q.y/q.z}}
function groundPoint(v,b){
  const q=cameraSpace(v,b);if(q.z<=.05||v.u<0)return null;
  const p=screenPoint(q);
  if(p.x< -20||p.x>gw+20||p.y< -20||p.y>gh+20)return null;
  return {...p,alt:Math.asin(clamp(v.u,-1,1))/RAD,az:wrap(Math.atan2(v.e,v.n)/RAD)};
}
function mixCamera(a,b,t){
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,u:a.u+(b.u-a.u)*t};
}
function groundSegment(v1,v2,b){
  let a=cameraSpace(v1,b),c=cameraSpace(v2,b);
  for(const plane of [q=>q.u,q=>q.z-.05]){
    const da=plane(a),dc=plane(c);
    if(da<0&&dc<0)return;
    if(da<0)a=mixCamera(a,c,da/(da-dc));
    else if(dc<0)c=mixCamera(a,c,da/(da-dc));
  }
  const p=screenPoint(a),q=screenPoint(c);
  gctx.moveTo(p.x,p.y);gctx.lineTo(q.x,q.y);
}
function groundPath(vectors,b){
  gctx.beginPath();
  for(let i=1;i<vectors.length;i++)groundSegment(vectors[i-1],vectors[i],b);
  gctx.stroke();
}
function groundLine(x,y,x2,y2){
  gctx.beginPath();gctx.moveTo(x,y);gctx.lineTo(x2,y2);gctx.stroke();
}
function groundCircle(x,y,r){gctx.beginPath();gctx.arc(x,y,Math.max(0,r),0,Math.PI*2)}
function drawGroundBackground(){
  const horizon=gh/2+gf*Math.tan(camera.pitch*RAD);
  const sky=gctx.createLinearGradient(0,0,0,gh);
  sky.addColorStop(0,'#080f21');sky.addColorStop(.5,'#12213d');sky.addColorStop(1,'#263c55');
  gctx.fillStyle=sky;gctx.fillRect(0,0,gw,gh);
  if(horizon>0&&horizon<gh*2){
    const glow=gctx.createRadialGradient(gw*.5,horizon,0,gw*.5,horizon,gw*.65);
    glow.addColorStop(0,'rgba(135,163,177,.20)');glow.addColorStop(1,'rgba(80,125,160,0)');
    gctx.fillStyle=glow;gctx.fillRect(0,0,gw,gh);
  }
  const bottom=clamp(horizon,0,gh);
  if(bottom<gh){
    const earth=gctx.createLinearGradient(0,bottom,0,gh);
    earth.addColorStop(0,'#182b32');earth.addColorStop(.35,'#122127');earth.addColorStop(1,'#0b141b');
    gctx.fillStyle=earth;gctx.fillRect(0,bottom,gw,gh-bottom);
    gctx.save();gctx.beginPath();gctx.rect(0,bottom,gw,gh-bottom);gctx.clip();
    if(horizon>=0&&groundGuides&&display.grid){
      gctx.strokeStyle='rgba(113,158,162,.075)';gctx.lineWidth=.8;
      for(let i=-12;i<=12;i++)groundLine(gw/2,horizon,gw/2+i*gw*.18,gh+30);
      for(let i=1;i<=7;i++){
        const y=horizon+(gh-horizon)*Math.pow(i/7,2.15);
        groundLine(0,y,gw,y);
      }
    }
    gctx.restore();
  }
  if(horizon>=0&&horizon<=gh){
    gctx.strokeStyle='#84b7b6';gctx.lineWidth=1.35;groundLine(0,horizon,gw,horizon);
  }
  return bottom;
}
function drawGroundGrid(b){
  if(!display.grid)return;
  gctx.strokeStyle='rgba(130,164,191,.18)';gctx.lineWidth=.8;gctx.setLineDash([3,5]);
  for(let alt=15;alt<90;alt+=15){
    const v=[];for(let a=0;a<=360;a+=3)v.push(vectorAzAlt(a,alt));groundPath(v,b);
  }
  for(let az=0;az<360;az+=15){
    const v=[];for(let h=0;h<=90;h+=3)v.push(vectorAzAlt(az,h));groundPath(v,b);
  }
  gctx.setLineDash([]);
}
function drawGroundDust(tr,b){
  for(const item of epochDust){
    const v=vectorHorizontal(item.e,tr);
    const p=groundPoint(v,b);if(!p)continue;
    const s=item.s;
    if(s.cloud){
      const r=gw*.075,gl=gctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      gl.addColorStop(0,'rgba(137,162,210,.055)');gl.addColorStop(1,'rgba(100,140,190,0)');
      gctx.fillStyle=gl;groundCircle(p.x,p.y,r);gctx.fill();
    }else{
      gctx.fillStyle='rgba(175,198,229,'+(.06+s.a*.15)+')';groundCircle(p.x,p.y,.4+s.a*.25);gctx.fill();
    }
  }
}
function drawGroundLines(tr,b){
  for(const c of ATLAS_DATA.constellations){
    const selected=c.id===selectedCon;
    if((!groundGuides||!display.lines)&&!selected)continue;
    gctx.strokeStyle=selected?'rgba(245,195,114,.9)':'rgba(124,167,196,.53)';
    gctx.lineWidth=selected?2:1.1;gctx.beginPath();
    for(const seq of c.lines){
      let prev=null;
      for(const id of seq){
        const e=epochMap.get(id);if(!e){prev=null;continue}
        const v=vectorHorizontal(e,tr);if(prev)groundSegment(prev,v,b);prev=v;
      }
    }
    gctx.stroke();
  }
}
function drawGroundStars(tr,b){
  visibleStars=[];
  const scale=clamp(gw/850,.75,1.3);
  // Project equatorial unit vectors directly into camera space.
  const row=v=>[
    -v[0]*tr.sl-v[1]*tr.cl*tr.sp+v[2]*tr.cl*tr.cp,
     v[0]*tr.cl-v[1]*tr.sl*tr.sp+v[2]*tr.sl*tr.cp,
     v[1]*tr.cp+v[2]*tr.sp
  ];
  const right=row(b.right),up=row(b.up),forward=row(b.forward);
  const horizon=[tr.cl*tr.cp,tr.sl*tr.cp,tr.sp];
  const faint=Array.from({length:9},()=>[]);
  for(const item of epochStars){
    const s=item.s;if(s.m>groundLimit)break;
    const e=item.e,x=e.cd*e.cr,y=e.cd*e.sr,z=e.sd;
    if(horizon[0]*x+horizon[1]*y+horizon[2]*z<0)continue;
    const depth=forward[0]*x+forward[1]*y+forward[2]*z;if(depth<=.05)continue;
    const px=gw/2+gf*(right[0]*x+right[1]*y+right[2]*z)/depth;
    const py=gh/2-gf*(up[0]*x+up[1]*y+up[2]*z)/depth;
    if(px< -20||px>gw+20||py< -20||py>gh+20)continue;
    const p={x:px,y:py};
    visibleStars.push({s,p});
    if(s.m>6.5&&s.id!==selectedStar){
      const band=s.m<=7.5?0:s.m<=8.75?1:2;
      const color=s.ci===null?1:s.ci<.45?0:s.ci>1.2?2:1;
      faint[band*3+color].push(p);continue;
    }
    const rgb=starColor(s.ci).join(','),r=Math.max(.62,clamp(2.35*Math.pow(10,-.14*s.m),.42,3.6)*scale);
    if(s.m<2.1){
      const gl=gctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*4.8);
      gl.addColorStop(0,'rgba('+rgb+',.7)');gl.addColorStop(.3,'rgba('+rgb+',.21)');gl.addColorStop(1,'rgba('+rgb+',0)');
      gctx.fillStyle=gl;groundCircle(p.x,p.y,r*4.8);gctx.fill();
    }
    gctx.fillStyle='rgb('+rgb+')';groundCircle(p.x,p.y,r);gctx.fill();
    if(s.m<1.2){
      gctx.strokeStyle='rgba('+rgb+',.58)';gctx.lineWidth=.8;
      groundLine(p.x-r*2.5,p.y,p.x+r*2.5,p.y);groundLine(p.x,p.y-r*2.5,p.x,p.y+r*2.5);
    }
    if(selectedStar===s.id){gctx.strokeStyle='#f2c77c';gctx.lineWidth=1.7;groundCircle(p.x,p.y,Math.max(8,r+5));gctx.stroke()}
  }
  const colors=['184,207,255','219,228,250','255,225,185'];
  for(let i=0;i<faint.length;i++){
    const points=faint[i];if(!points.length)continue;
    const band=Math.floor(i/3),r=[.75,.6,.48][band]*scale;
    gctx.fillStyle='rgba('+colors[i%3]+','+[.85,.72,.58][band]+')';
    gctx.beginPath();
    for(const p of points){gctx.moveTo(p.x+r,p.y);gctx.arc(p.x,p.y,r,0,Math.PI*2)}
    gctx.fill();
  }
}
function drawGroundLabels(tr,b){
  if(!groundGuides||!display.labels)return;
  const used=[{x:0,y:0,w:gw,h:46}];
  function put(text,x,y,color,size,center=false){
    gctx.font='600 '+size+'px "Segoe UI","Yu Gothic UI",system-ui,sans-serif';
    const w=gctx.measureText(text).width,h=size*1.3,left=center?x-w/2:x,top=y-h/2;
    if(left<5||left+w>gw-5||top<5||top+h>gh-5)return;
    if(used.some(q=>left<q.x+q.w+4&&left+w+4>q.x&&top<q.y+q.h+3&&top+h+3>q.y))return;
    used.push({x:left,y:top,w,h});gctx.fillStyle=color;gctx.textAlign=center?'center':'left';gctx.textBaseline='middle';gctx.fillText(text,x,y);
  }
  for(const {s,p} of visibleStars)if((s.n&&s.m<1.65)||s.id===selectedStar)put(starName(s),p.x+8,p.y-7,'#e1eafa',12);
  for(const c of [...ATLAS_DATA.constellations].sort((a,b)=>(b.id===selectedCon)-(a.id===selectedCon))){
    let v={e:0,n:0,u:0},count=0;
    for(const id of new Set(c.lines.flat())){
      const e=epochMap.get(id);if(!e)continue;const p=vectorHorizontal(e,tr);
      v.e+=p.e;v.n+=p.n;v.u+=p.u;count++;
    }
    if(!count)continue;
    const len=Math.hypot(v.e,v.n,v.u);v={e:v.e/len,n:v.n/len,u:v.u/len};
    const p=groundPoint(v,b);if(p)put(conName(c),p.x,p.y+13,c.id===selectedCon?'#ffdb93':'#d8b47a',14,true);
  }
}
function drawCompassTape(){
  const shade=gctx.createLinearGradient(0,0,0,49);
  shade.addColorStop(0,'rgba(6,13,25,.86)');shade.addColorStop(1,'rgba(6,13,25,0)');
  gctx.fillStyle=shade;gctx.fillRect(0,0,gw,49);
  const dirs=['north','ne','east','se','south','sw','west','nw'];
  const span=camera.fov;
  for(let deg=0;deg<360;deg+=5){
    const diff=((deg-camera.az+540)%360)-180;
    const x=gw/2+diff/span*gw;if(x<8||x>gw-8)continue;
    const major=deg%15===0;
    gctx.strokeStyle=major?'#91a9ba':'#546a81';gctx.lineWidth=1;
    groundLine(x,5,x,major?16:11);
    if(deg%45===0){
      gctx.fillStyle=deg%90===0?'#d5e6ed':'#8da5ba';gctx.font='600 11px "Segoe UI","Yu Gothic UI",system-ui,sans-serif';
      gctx.textAlign='center';gctx.textBaseline='middle';gctx.fillText(t(dirs[deg/45]),x,24);
    }else if(deg%30===0){
      gctx.fillStyle='#8da5ba';gctx.font='10px "Segoe UI",system-ui,sans-serif';gctx.textAlign='center';gctx.fillText(deg+'°',x,24);
    }
  }
  gctx.fillStyle='#8ce3cf';gctx.beginPath();gctx.moveTo(gw/2-4,36);gctx.lineTo(gw/2+4,36);gctx.lineTo(gw/2,41);gctx.closePath();gctx.fill();
  gctx.font='600 11px "Segoe UI","Yu Gothic UI",system-ui,sans-serif';gctx.textAlign='center';gctx.textBaseline='middle';
  const text=String(Math.round(camera.az)%360).padStart(3,'0')+'°';
  gctx.fillText(text,gw/2,48);
}
function drawHorizonMarks(b){
  const dirs=['north','ne','east','se','south','sw','west','nw'];
  for(let az=0;az<360;az+=5){
    const p=groundPoint(vectorAzAlt(az,0),b);if(!p||p.x<0||p.x>gw||p.y<0||p.y>gh)continue;
    gctx.strokeStyle='#a0c2c2';gctx.lineWidth=1;groundLine(p.x,p.y,p.x,p.y+(az%30===0?8:4));
    if(az%45===0){
      gctx.font='600 12px "Segoe UI","Yu Gothic UI",system-ui,sans-serif';gctx.textAlign='center';gctx.textBaseline='top';
      gctx.fillStyle='#b8ded9';gctx.fillText(t(dirs[az/45]),p.x,p.y+10);
    }
  }
}
function syncGroundControls(){
  $('heading').value=Math.round(camera.az)%360;$('lookHeight').value=Math.round(camera.pitch);$('fov').value=Math.round(camera.fov);
  $('headingValue').textContent=(Math.round(camera.az)%360)+'°';
  $('heightValue').textContent=Math.round(camera.pitch)+'°';$('fovValue').textContent=Math.round(camera.fov)+'°';
  $('guideToggle').setAttribute('aria-pressed',String(groundGuides));
  const full=document.fullscreenElement===$('groundStage'),label=t(full?'exitFullscreen':'fullscreen');
  $('fullScreen').setAttribute('aria-label',label);$('fullScreen').title=label;
  document.querySelectorAll('[data-heading]').forEach(b=>{
    const active=Math.abs(((camera.az-Number(b.dataset.heading)+540)%360)-180)<.5;
    b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
  });
}
function drawGround(){
  const r=groundCanvas.getBoundingClientRect();if(r.width<10||r.height<10)return;
  gw=r.width;gh=r.height;W=gw;C=W/2;R=W*.405;
  gf=gw/(2*Math.tan(camera.fov*RAD/2));
  const dpr=Math.min(window.devicePixelRatio||1,2),pw=Math.round(gw*dpr),ph=Math.round(gh*dpr);
  if(groundCanvas.width!==pw||groundCanvas.height!==ph){groundCanvas.width=pw;groundCanvas.height=ph}
  gctx.setTransform(dpr,0,0,dpr,0,0);gctx.clearRect(0,0,gw,gh);
  const jd=instant/86400000+2440587.5;ensureEpoch(jd);
  const tr=skyTransform(jd),b=cameraBasis(),skyHeight=drawGroundBackground();
  if(skyHeight>0){
    gctx.save();gctx.beginPath();gctx.rect(0,0,gw,skyHeight);gctx.clip();
    drawGroundDust(tr,b);if(groundGuides)drawGroundGrid(b);drawGroundLines(tr,b);drawGroundStars(tr,b);drawGroundLabels(tr,b);gctx.restore();
  }else visibleStars=[];
  drawHorizonMarks(b);drawCompassTape();
  visibleCons=constellationPositions(tr);
  updateDayNote(jd,tr);updateSelection();syncGroundControls();
  groundCanvas.setAttribute('aria-label',t('groundView')+' · '+t('heading')+' '+Math.round(camera.az)+'° · '+t('lookHeight')+' '+Math.round(camera.pitch)+'°');
}
function queueGround(){
  if(groundFrame)return;groundFrame=true;
  requestAnimationFrame(()=>{groundFrame=false;if(view==='ground')drawGround()});
}
function saveCamera(){storage.set('camera',camera)}
function setView(next){
  view=next==='sphere'&&sphereReady?'sphere':next==='map'?'map':'ground';
  if(view!=='ground'&&selectedStar&&starById.get(selectedStar)?.m>limit){
    selectedStar=null;selectedCon=null;
  }
  $('workspace').classList.toggle('ground-mode',view==='ground');
  $('workspace').classList.toggle('sphere-mode',view==='sphere');
  $('stage').hidden=view!=='map';$('groundStage').hidden=view!=='ground';$('groundControls').hidden=view!=='ground';
  $('sphereStage').hidden=view!=='sphere';$('sphereControls').hidden=view!=='sphere';
  $('sphereLayers').hidden=view!=='sphere';
  $('tip').hidden=true;$('groundTip').hidden=true;
  storage.set('view',view);refresh();
}
function aimAtConstellation(id){
  const p=visibleCons.get(id)?.p;if(!p)return;
  camera.az=p.az;camera.pitch=clamp(p.alt,0,90);saveCamera();
}
$('mapView').addEventListener('click',()=>setView('map'));
$('groundView').addEventListener('click',()=>setView('ground'));
$('guideToggle').addEventListener('click',()=>{
  groundGuides=!groundGuides;storage.set('groundGuides',groundGuides);
  if(!groundGuides){selectedCon=null;selectedStar=null;$('find').value=''}
  drawGround();
});
$('fullScreen').addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if($('groundStage').requestFullscreen)await $('groundStage').requestFullscreen();
  }catch{}
});
document.addEventListener?.('fullscreenchange',()=>{if(view==='ground')drawGround()});
$('compassButtons').addEventListener('click',e=>{
  const b=e.target.closest('[data-heading]');if(!b)return;
  camera.az=Number(b.dataset.heading);saveCamera();drawGround();
});
for(const [id,key] of [['heading','az'],['lookHeight','pitch'],['fov','fov']]){
  $(id).addEventListener('input',e=>{camera[key]=Number(e.target.value);queueGround()});
  $(id).addEventListener('change',saveCamera);
}
groundCanvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  groundDrag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY};
  groundMoved=false;groundCanvas.setPointerCapture(e.pointerId);
});
groundCanvas.addEventListener('pointermove',e=>{
  if(groundDrag&&groundDrag.id===e.pointerId){
    if(!groundMoved&&Math.hypot(e.clientX-groundDrag.x,e.clientY-groundDrag.y)<4)return;
    const dx=e.clientX-groundDrag.lastX,dy=e.clientY-groundDrag.lastY;
    const vfov=2*Math.atan(gh/(2*gf))/RAD;
    camera.az=wrap(camera.az-dx/gw*camera.fov);
    camera.pitch=clamp(camera.pitch+dy/gh*vfov,-45,90);
    groundDrag.lastX=e.clientX;groundDrag.lastY=e.clientY;groundMoved=true;
    groundCanvas.classList.add('dragging');$('groundTip').hidden=true;queueGround();return;
  }
  if(e.pointerType==='touch')return;
  const r=groundCanvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,v=nearestStar(x,y),tip=$('groundTip');
  if(!v){tip.hidden=true;return}
  tip.textContent=starName(v.s)+' · '+t('mag')+' '+v.s.m.toFixed(1);
  tip.style.left=clamp(x+12,4,gw-170)+'px';tip.style.top=clamp(y-35,4,gh-32)+'px';tip.hidden=false;
});
function finishGroundDrag(e){
  if(!groundDrag||groundDrag.id!==e.pointerId)return;
  groundDrag=null;groundCanvas.classList.remove('dragging');if(groundMoved)saveCamera();
}
groundCanvas.addEventListener('pointerup',finishGroundDrag);
groundCanvas.addEventListener('pointercancel',finishGroundDrag);
groundCanvas.addEventListener('pointerleave',()=>$('groundTip').hidden=true);
groundCanvas.addEventListener('click',e=>{
  if(groundMoved){groundMoved=false;return}
  const r=groundCanvas.getBoundingClientRect(),v=nearestStar(e.clientX-r.left,e.clientY-r.top);
  $('groundTip').hidden=true;
  if(v){selectedStar=v.s.id;selectedCon=consForStar.get(v.s.id)||null;$('find').value=selectedCon||'';drawGround()}
});
groundCanvas.addEventListener('keydown',e=>{
  const moves={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,5],ArrowDown:[0,-5]};
  if(e.key==='Escape'){chooseCon('');return}
  if(!moves[e.key])return;e.preventDefault();
  const [a,p]=moves[e.key];camera.az=wrap(camera.az+a);camera.pitch=clamp(camera.pitch+p,-45,90);
  saveCamera();drawGround();
});
groundCanvas.addEventListener('wheel',e=>{
  if(document.activeElement!==groundCanvas)return;
  e.preventDefault();camera.fov=clamp(camera.fov+(e.deltaY>0?5:-5),35,110);saveCamera();queueGround();
},{passive:false});
groundReady=true;
new ResizeObserver(()=>{if(view==='ground')drawGround()}).observe(groundCanvas);
