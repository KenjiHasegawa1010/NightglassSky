const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const blocks=html.split('<script>').slice(1).map(x=>x.split('</script>')[0]);
assert.equal(blocks.length,2);
const elements=new Map(),store=new Map();
const gradient={addColorStop(){}};
const ctx=new Proxy({measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>gradient,createLinearGradient:()=>gradient}, {
  get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)
});
class Element {
  constructor(id){this.id=id;this.value='';this.listeners={};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.hidden=false}
  addEventListener(k,fn){(this.listeners[k]||=[]).push(fn)}
  dispatch(k,e={}){for(const fn of this.listeners[k]||[])fn({target:this,...e})}
  replaceChildren(...a){this.children=a}
  setAttribute(){} setPointerCapture(){} getContext(){return ctx}
  getBoundingClientRect(){return {width:750,height:750,left:0,top:0}}
  showModal(){} close(){}
}
function el(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id)}
const sandbox={console,Date,Math,Intl,Map,Set,Number,String,Object,Array,JSON,parseFloat,
  document:{getElementById:el,querySelectorAll:()=>[],documentElement:{},activeElement:null},
  window:{devicePixelRatio:1},Option:class{constructor(text,value){this.text=text;this.value=value}},
  ResizeObserver:class{observe(){}},setInterval(){},requestAnimationFrame:fn=>fn(),
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v)}
};
vm.createContext(sandbox);
for(const code of blocks)new vm.Script(code).runInContext(sandbox);
const run=s=>vm.runInContext(s,sandbox);
assert(html.includes('NIGHTGLASS SKY'));
assert(html.includes('Created by Kenji Hasegawa, 2026'));
store.set('astra.test', '"legacy"');
assert.equal(run("storage.get('test', 'fallback')"), 'legacy');
store.set('nightglass-sky.test', '"current"');
assert.equal(run("storage.get('test', 'fallback')"), 'current');
store.delete('astra.test'); store.delete('nightglass-sky.test');
assert.equal(run('Object.keys(LANGS).length'),15);
assert.equal(run('ATLAS_DATA.constellations.length'),88);
assert.equal(run('view'),'ground');
assert.equal(run('limit'),6);
el('sphereView').dispatch('click');assert.equal(run('view'),'sphere');
assert(run('visibleStars.length')>4500);
assert(run("visibleStars.every(v=>v.s.m<=6)"));
assert(run("Math.abs(vdot(sphereBasis().f,sphereBasis().right))<1e-9"));
assert(run("Math.abs(vdot(sphereBasis().up,sphereBasis().f))<1e-9"));
el('sphereBack').checked=false;el('sphereBack').dispatch('change');
assert(run("visibleStars.every(v=>v.p.front)"));
el('sphereBack').checked=true;el('sphereBack').dispatch('change');
el('sphereReset').dispatch('click');
el('sphere').dispatch('pointerdown',{isPrimary:true,button:0,pointerId:2,clientX:300,clientY:300});
el('sphere').dispatch('pointermove',{pointerId:2,clientX:350,clientY:320});
el('sphere').dispatch('pointerup',{pointerId:2});
assert.notEqual(run('sphereCamera.ra'),80);
el('sphereReset').dispatch('click');assert.equal(run('sphereCamera.ra'),80);
el('groundView').dispatch('click');
assert(run('visibleStars.length')>100);
assert.equal(run('groundLimit'),6);
el('groundLimit').value='10.0';el('groundLimit').dispatch('change');
assert.equal(run('groundLimit'),10);
assert.equal(store.get('nightglass-sky.groundLimit'),'10');
assert(run('visibleStars.some(v=>v.s.m>9.5&&v.s.m<=10)'));
assert(run('visibleStars.every(v=>v.s.m<=10)'));
assert(run(`visibleStars.slice(0,40).every(v=>{
  const tr=skyTransform(instant/86400000+2440587.5);
  const p=groundPoint(vectorHorizontal(epochMap.get(v.s.id),tr),cameraBasis());
  return p&&Math.hypot(p.x-v.p.x,p.y-v.p.y)<1e-6;
})`));
run("selectedStar=visibleStars.find(v=>v.s.m>9.5).s.id");
el('mapView').dispatch('click');assert.equal(run('selectedStar'),null);
assert(run('visibleStars.every(v=>v.s.m<=limit)'));
el('groundView').dispatch('click');
el('groundLimit').value='6.0';el('groundLimit').dispatch('change');
assert(run('visibleStars.every(v=>v.s.m<=6)'));
assert(run("Math.abs(groundPoint(vectorAzAlt(camera.az,camera.pitch),cameraBasis()).x-gw/2)<1e-6"));
assert(run("Math.abs(groundPoint(vectorAzAlt(camera.az,camera.pitch),cameraBasis()).y-gh/2)<1e-6"));
run("camera.az=359;camera.pitch=35;drawGround()");
el('ground').dispatch('keydown',{key:'ArrowRight',preventDefault(){}});
assert.equal(run('camera.az'),9);
el('mapView').dispatch('click');assert.equal(run('view'),'map');
assert(run('visibleStars.length')>500);
el('groundView').dispatch('click');assert.equal(run('view'),'ground');
el('ground').dispatch('pointerdown',{isPrimary:true,button:0,pointerId:1,clientX:300,clientY:300});
el('ground').dispatch('pointermove',{pointerId:1,clientX:400,clientY:320,pointerType:'mouse'});
el('ground').dispatch('pointerup',{pointerId:1});
assert.notEqual(run('camera.az'),9);
el('guideToggle').dispatch('click');assert.equal(run('groundGuides'),false);
el('guideToggle').dispatch('click');assert.equal(run('groundGuides'),true);
assert.equal(run('locale'),'en');
assert.equal(el('language').children[0].value,'en');
assert.equal(el('language').children.at(-1).value,'ja');
run("setWall('2026-12-30','22:00');shiftDay(1)");
assert.equal(run('localInputs().date'),'2026-12-31');
assert.equal(run('localInputs().time'),'22:00');
assert.equal(run('live'),false);
el('language').value='ar';el('language').dispatch('change');
assert.equal(run('document.documentElement.dir'),'rtl');
el('city').value='14';el('city').dispatch('change');
assert.equal(run('place.zone'),'America/New_York');
el('grid').checked=false;el('grid').dispatch('change');
assert.equal(run('display.grid'),false);
el('limit').value='6.5';el('limit').dispatch('change');
assert.equal(run('limit'),6.5);
el('find').value='Ori';el('find').dispatch('change');
assert.equal(run('selectedCon'),'Ori');
el('clear').dispatch('click');assert.equal(run('selectedCon'),null);
el('now').dispatch('click');assert.equal(run('live'),true);
const alt=run("place={lat:0,lon:0,zone:'UTC',city:null}; skyTransform(2451545)");
const result=run("project({cr:skyTransform(2451545).cl,sr:skyTransform(2451545).sl,cd:1,sd:0},skyTransform(2451545)).alt");
assert(Math.abs(result-90)<1e-5);
console.log('PASS · 15 languages, 88 constellations, magnitude 10 ground view, three views, sphere rotation, planes, date, location and horizon geometry');
