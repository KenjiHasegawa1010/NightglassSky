const $ = id => document.getElementById(id);
const RAD = Math.PI / 180;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const wrap = v => ((v%360)+360)%360;
const pad = v => String(v).padStart(2,'0');
const storage = {
  get(k,fallback){try {const v=localStorage.getItem('nightglass-sky.'+k)??localStorage.getItem('astra.'+k);return v===null?fallback:JSON.parse(v)}catch{return fallback}},
  set(k,v){try{localStorage.setItem('nightglass-sky.'+k,JSON.stringify(v))}catch{}}
};
const cities = [
  ['Tokyo','JP',35.6762,139.6503,'Asia/Tokyo','東京','东京','東京','도쿄'],
  ['Sapporo','JP',43.0618,141.3545,'Asia/Tokyo','札幌','札幌','札幌','삿포로'],
  ['Osaka','JP',34.6937,135.5023,'Asia/Tokyo','大阪','大阪','大阪','오사카'],
  ['Seoul','KR',37.5665,126.978,'Asia/Seoul','ソウル','首尔','首爾','서울'],
  ['Beijing','CN',39.9042,116.4074,'Asia/Shanghai','北京','北京','北京','베이징'],
  ['Taipei','TW',25.033,121.5654,'Asia/Taipei','台北','台北','臺北','타이베이'],
  ['Singapore','SG',1.3521,103.8198,'Asia/Singapore','シンガポール','新加坡','新加坡','싱가포르'],
  ['Bangkok','TH',13.7563,100.5018,'Asia/Bangkok','バンコク','曼谷','曼谷','방콕'],
  ['Jakarta','ID',-6.2088,106.8456,'Asia/Jakarta','ジャカルタ','雅加达','雅加達','자카르타'],
  ['New Delhi','IN',28.6139,77.209,'Asia/Kolkata','ニューデリー','新德里','新德里','뉴델리'],
  ['Dubai','AE',25.2048,55.2708,'Asia/Dubai','ドバイ','迪拜','杜拜','두바이'],
  ['London','GB',51.5074,-0.1278,'Europe/London','ロンドン','伦敦','倫敦','런던'],
  ['Paris','FR',48.8566,2.3522,'Europe/Paris','パリ','巴黎','巴黎','파리'],
  ['Berlin','DE',52.52,13.405,'Europe/Berlin','ベルリン','柏林','柏林','베를린'],
  ['New York','US',40.7128,-74.006,'America/New_York','ニューヨーク','纽约','紐約','뉴욕'],
  ['Los Angeles','US',34.0522,-118.2437,'America/Los_Angeles','ロサンゼルス','洛杉矶','洛杉磯','로스앤젤레스'],
  ['São Paulo','BR',-23.5505,-46.6333,'America/Sao_Paulo','サンパウロ','圣保罗','聖保羅','상파울루'],
  ['Cape Town','ZA',-33.9249,18.4241,'Africa/Johannesburg','ケープタウン','开普敦','開普敦','케이프타운'],
  ['Sydney','AU',-33.8688,151.2093,'Australia/Sydney','シドニー','悉尼','雪梨','시드니'],
  ['Auckland','NZ',-36.8485,174.7633,'Pacific/Auckland','オークランド','奥克兰','奧克蘭','오클랜드']
];
let locale = storage.get('locale','en');
if(!LANGS[locale]) locale='en';
let place = {lat:cities[0][2],lon:cities[0][3],zone:cities[0][4],city:0};
let savedPlace=storage.get('place',null);
if(savedPlace && Number.isFinite(savedPlace.lat) && Math.abs(savedPlace.lat)<=90 && Number.isFinite(savedPlace.lon) && Math.abs(savedPlace.lon)<=180) {
  try {new Intl.DateTimeFormat('en',{timeZone:savedPlace.zone});place=savedPlace}catch{}
}
const savedDisplay=storage.get('display',{}), display={lines:savedDisplay.lines!==false,labels:savedDisplay.labels!==false,grid:savedDisplay.grid!==false};
let limit=storage.get('magnitudeVersion',0)===1&&[4,5,5.5,6,6.5].includes(savedDisplay.limit)?savedDisplay.limit:6;
const groundLimits=[4,5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10];
const savedGroundLimit=storage.get('groundLimit',limit);
let groundLimit=groundLimits.includes(savedGroundLimit)?savedGroundLimit:limit;
storage.set('magnitudeVersion',1);
let instant=Date.now(), live=true, selectedCon=null, selectedStar=null;
let view='map',groundReady=false,sphereReady=false;
const starById=new Map();
for(const s of ATLAS_DATA.stars) if(!starById.has(s.id)) starById.set(s.id,s);
const conById=new Map(ATLAS_DATA.constellations.map(c=>[c.id,c]));
const consForStar=new Map();
for(const c of ATLAS_DATA.constellations) for(const id of new Set(c.lines.flat())) {
  if(!consForStar.has(id)) consForStar.set(id,c.id);
}
const starJa={Sirius:'シリウス',Canopus:'カノープス',Arcturus:'アークトゥルス',Vega:'ベガ',Capella:'カペラ',Rigel:'リゲル',Procyon:'プロキオン',Betelgeuse:'ベテルギウス',Achernar:'アケルナル',Hadar:'ハダル',Altair:'アルタイル',Acrux:'アクルックス',Aldebaran:'アルデバラン',Antares:'アンタレス',Spica:'スピカ',Pollux:'ポルックス',Fomalhaut:'フォーマルハウト',Deneb:'デネブ',Regulus:'レグルス',Polaris:'ポラリス',Castor:'カストル',Bellatrix:'ベラトリックス',Alnilam:'アルニラム',Alnitak:'アルニタク',Mintaka:'ミンタカ',Dubhe:'ドゥーベ',Merak:'メラク',Mizar:'ミザール',Alkaid:'アルカイド',Denebola:'デネボラ'};
Object.assign(starJa,{Adhara:'エイダラ',Wezen:'ウェズン',Mirzam:'ミルザム',Alhena:'アルヘナ',Saiph:'サイフ',Alphard:'アルファルド',Alpheratz:'アルフェラッツ',Mirfak:'ミルファク',Algol:'アルゴル',Rasalhague:'ラスアルハゲ',Gienah:'ギェナー',Algieba:'アルギエバ',Alphecca:'アルフェッカ',Alrescha:'アルレシャ',Menkalinan:'メンカリナン'});
function t(k){return I18N[locale][k] || I18N.en[k] || k}
function conName(c){
  if(!c)return '';
  let n=c.names[locale]||c.latin;
  if(locale==='ja'&&!n.endsWith('座'))n+='座';
  if((locale==='zh_CN'||locale==='zh_TW')&&!n.endsWith('座')&&n!==c.latin)n+='座';
  if(locale==='ko'&&!n.endsWith('자리')&&n!==c.latin)n+='자리';
  return n;
}
function starCatalog(s){return s.cat||'HIP '+s.id}
function starName(s){return s.n ? (locale==='ja' && starJa[s.n] || s.n) : starCatalog(s)}
function cityName(i){
  const c=cities[i]; if(!c)return t('custom');
  const idx={ja:5,zh_CN:6,zh_TW:7,ko:8}[locale];
  return (idx?c[idx]:c[0])+' · '+c[1];
}
function zonedParts(ms,zone=place.zone){
  const f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  return Object.fromEntries(f.formatToParts(new Date(ms)).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
}
function wallToInstant(date,time,zone=place.zone){
  const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number);
  const target=Date.UTC(y,m-1,d,h,min,0); let guess=target;
  for(let i=0;i<4;i++){
    const p=zonedParts(guess,zone);
    const shown=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
    const delta=target-shown; guess+=delta; if(!delta)break;
  }
  return guess;
}
function localInputs(){
  const p=zonedParts(instant);
  return {date:p.year+'-'+pad(p.month)+'-'+pad(p.day),time:pad(p.hour)+':'+pad(p.minute),minutes:p.hour*60+p.minute};
}
function formatMoment(){
  const f=new Intl.DateTimeFormat(LANGS[locale][1],{timeZone:place.zone,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  return f.format(new Date(instant));
}
function setWall(date,time){
  if(!date||!time||date<'1900-01-01'||date>'2100-12-31')return;
  const v=wallToInstant(date,time);if(Number.isFinite(v)){instant=v;live=false;refresh()}
}
function populateLanguage(){
  const order=['en',...Object.keys(LANGS).filter(k=>k!=='en'&&k!=='ja'),'ja'];
  $('language').replaceChildren(...order.map(k=>new Option(LANGS[k][0],k)));
  $('language').value=locale;
}
function populateCities(){
  $('city').replaceChildren(...cities.map((_,i)=>new Option(cityName(i),String(i))),new Option(t('custom'),'custom'));
  $('city').value=Number.isInteger(place.city)&&cities[place.city]?String(place.city):'custom';
}
function populateFind(){
  const coll=new Intl.Collator(LANGS[locale][1]);
  const list=[...ATLAS_DATA.constellations].sort((a,b)=>coll.compare(conName(a),conName(b)));
  $('find').replaceChildren(new Option(t('choose'),''),...list.map(c=>new Option(conName(c)+' · '+c.id,c.id)));
  $('find').value=selectedCon||'';
}
function populateZones(){
  let zones=[];
  try{zones=Intl.supportedValuesOf('timeZone')}catch{}
  zones=[...new Set(['UTC',...cities.map(c=>c[4]),...zones,place.zone])].sort();
  $('zone').replaceChildren(...zones.map(z=>new Option(z,z)));
  $('zone').value=place.zone;
}
function applyLocale(){
  document.documentElement.lang=LANGS[locale][1];
  document.documentElement.dir=locale==='ar'?'rtl':'ltr';
  document.title='Nightglass Sky · '+t('title');
  document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
  document.querySelectorAll('[data-aria]').forEach(el=>{el.setAttribute('aria-label',t(el.dataset.aria));el.title=t(el.dataset.aria)});
  $('sky').setAttribute('aria-label',t('chart')+' · '+t('hint'));
  $('sky').title=t('chartHint');
  populateCities();populateFind();refresh();
}
function syncControls(){
  const p=localInputs();
  if(document.activeElement!==$('date'))$('date').value=p.date;
  if(document.activeElement!==$('time'))$('time').value=p.time;
  $('timeSlider').value=p.minutes;
  if(document.activeElement!==$('lat'))$('lat').value=place.lat;
  if(document.activeElement!==$('lon'))$('lon').value=place.lon;
  $('zone').value=place.zone;$('limit').value=limit.toFixed(1);
  $('groundLimit').value=groundLimit.toFixed(1);
  $('groundLimitControl').hidden=view!=='ground';$('limitControl').hidden=view==='ground';
  $('city').value=Number.isInteger(place.city)&&cities[place.city]?String(place.city):'custom';
  for(const k of ['lines','labels','grid'])$(k).checked=display[k];
  $('status').classList.toggle('fixed',!live);$('statusText').textContent=t(live?'live':'paused');
  $('chartTitle').textContent=t(view==='sphere'?'sphereView':view==='ground'?'groundView':'chart');
  $('chartFootHint').textContent=t(view==='sphere'?'rotateSphere':view==='ground'?'groundHint':'hint');
  $('mapView').setAttribute('aria-pressed',String(view==='map'));
  $('groundView').setAttribute('aria-pressed',String(view==='ground'));
  $('sphereView').setAttribute('aria-pressed',String(view==='sphere'));
  $('horizontalGridControl').hidden=view==='sphere';
  $('find').value=selectedCon||'';
  const name=Number.isInteger(place.city)?cityName(place.city):place.lat.toFixed(2)+'°, '+place.lon.toFixed(2)+'°';
  $('chartMeta').textContent=name+' · '+formatMoment();
  $('stage').setAttribute('aria-label',name+' · '+formatMoment());
}
const canvas=$('sky'),ctx=canvas.getContext('2d');
let W=0,R=0,C=0,visibleStars=[],visibleCons=new Map(),lastEpoch=NaN,epochLimit=-Infinity,epochStars=[],epochMap=new Map(),epochDust=[];
const clamp01=x=>clamp(x,0,1);
function precess(ra,dec,T){
  const zeta=(2306.2181*T+0.30188*T*T+0.017998*T*T*T)/3600*RAD;
  const z=(2306.2181*T+1.09468*T*T+0.018203*T*T*T)/3600*RAD;
  const th=(2004.3109*T-0.42665*T*T-0.041833*T*T*T)/3600*RAD;
  const a=ra*RAD+zeta,d=dec*RAD;
  const A=Math.cos(d)*Math.sin(a);
  const B=Math.cos(th)*Math.cos(d)*Math.cos(a)-Math.sin(th)*Math.sin(d);
  const D=Math.sin(th)*Math.cos(d)*Math.cos(a)+Math.cos(th)*Math.sin(d);
  const ar=Math.atan2(A,B)+z,dr=Math.asin(clamp(D,-1,1));
  return {sr:Math.sin(ar),cr:Math.cos(ar),sd:Math.sin(dr),cd:Math.cos(dr)};
}
let seed=124822;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const dust=[];
for(let i=0;i<1800;i++){
  const l=rand()*Math.PI*2;
  const b=(rand()+rand()+rand()+rand()-2)*0.17;
  const gx=Math.cos(b)*Math.cos(l),gy=Math.cos(b)*Math.sin(l),gz=Math.sin(b);
  const x=-0.0548755604*gx+0.4941094279*gy-0.8676661490*gz;
  const y=-0.8734370902*gx-0.4448296300*gy-0.1980763734*gz;
  const z=-0.4838350155*gx+0.7469822445*gy+0.4559837762*gz;
  dust.push({ra:wrap(Math.atan2(y,x)/RAD),dec:Math.asin(z)/RAD,a:rand(),cloud:i<120});
}
function ensureEpoch(jd){
  const day=Math.floor(jd),required=view==='ground'?Math.max(6.5,groundLimit):6.5;
  if(day===lastEpoch&&epochLimit>=required)return;
  const sameDay=day===lastEpoch;
  if(!sameDay){epochStars=[];epochMap=new Map();epochLimit=-Infinity}
  lastEpoch=day;const T=(day-2451545)/36525;
  for(const s of ATLAS_DATA.stars){
    if(s.m<=epochLimit)continue;
    if(s.m>required)break;
    const e=precess(s.ra,s.dec,T);epochStars.push({s,e});
    if(!epochMap.has(s.id))epochMap.set(s.id,e);
  }
  // Constellation lines may include stars fainter than the display limit.
  for(const id of consForStar.keys())if(!epochMap.has(id)){
    const s=starById.get(id);if(s)epochMap.set(id,precess(s.ra,s.dec,T));
  }
  epochLimit=required;
  if(!sameDay)epochDust=dust.map(s=>({s,e:precess(s.ra,s.dec,T)}));
}
function skyTransform(jd){
  const d=jd-2451545, T=d/36525;
  const lst=wrap(280.46061837+360.98564736629*d+0.000387933*T*T-T*T*T/38710000+place.lon)*RAD;
  const lat=place.lat*RAD;
  return {cl:Math.cos(lst),sl:Math.sin(lst),cp:Math.cos(lat),sp:Math.sin(lat)};
}
function project(e,tr){
  const cosH=tr.cl*e.cr+tr.sl*e.sr, sinH=tr.sl*e.cr-tr.cl*e.sr;
  const east=-e.cd*sinH, north=e.sd*tr.cp-e.cd*cosH*tr.sp;
  const up=clamp(e.sd*tr.sp+e.cd*cosH*tr.cp,-1,1);
  const alt=Math.asin(up),h=Math.hypot(east,north),r=(Math.PI/2-alt)/(Math.PI/2)*R;
  return {x:C-(h?east/h*r:0),y:C-(h?north/h*r:0),alt:alt/RAD,az:wrap(Math.atan2(east,north)/RAD)};
}
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2)}
function polar(a,r){return [C-Math.sin(a)*r,C-Math.cos(a)*r]}
function line(x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function drawBezel(){
  const outer=R+W*.063, inner=R+W*.004;
  const metal=ctx.createRadialGradient(C,C,R,C,C,outer);
  metal.addColorStop(0,'#26374a');metal.addColorStop(.12,'#192a40');metal.addColorStop(.8,'#142136');metal.addColorStop(1,'#35465b');
  circle(C,C,outer);ctx.fillStyle=metal;ctx.fill();
  ctx.strokeStyle='#40546b';ctx.lineWidth=1;ctx.stroke();
  circle(C,C,inner);ctx.strokeStyle='#6a8a99';ctx.lineWidth=1;ctx.stroke();
  for(let a=0;a<360;a++){
    const major=a%30===0, medium=a%10===0, small=a%5===0;
    const len=major?W*.016:medium?W*.012:small?W*.008:W*.004;
    const p=polar(a*RAD,R+W*.007),q=polar(a*RAD,R+W*.007+len);
    ctx.strokeStyle=major?'#a2b8c3':medium?'#6a8397':small?'#4c647a':'#384b62';
    ctx.lineWidth=major?1.25:.7;line(...p,...q);
  }
  const dirs=['north','ne','east','se','south','sw','west','nw'];
  for(let i=0;i<8;i++){
    const [x,y]=polar(i*Math.PI/4,R+W*.043);
    const main=i%2===0;
    ctx.font=(main?'700 ':'550 ')+Math.max(9,W*(main?.022:.015))+'px "Segoe UI", "Yu Gothic UI", system-ui, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=i===0?'#83e1cf':main?'#d1deea':'#91a5ba';
    ctx.fillText(t(dirs[i]),x,y);
  }
  const [nx,ny]=polar(0,outer+W*.006);
  ctx.fillStyle='#77d9c4';ctx.beginPath();ctx.moveTo(nx,ny-W*.006);ctx.lineTo(nx-W*.004,ny+W*.002);ctx.lineTo(nx+W*.004,ny+W*.002);ctx.closePath();ctx.fill();
}
function drawGrid(){
  if(!display.grid)return;
  for(const alt of [15,30,45,60,75]){
    const major=alt%30===0;
    ctx.strokeStyle=major?'#6b8ba43d':'#6b8ba426';ctx.lineWidth=major?1:.7;
    ctx.setLineDash(major?[]:[2,5]);circle(C,C,R*(90-alt)/90);ctx.stroke();
  }
  ctx.setLineDash([3,5]);ctx.strokeStyle='#7291a53b';ctx.lineWidth=.8;
  for(let a=0;a<360;a+=30){const p=polar(a*RAD,R);line(C,C,...p)}
  ctx.setLineDash([]);
  ctx.font=Math.max(8,W*.012)+'px "Segoe UI",system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#8096ac';
  for(const alt of [30,60]){const y=C+R*(90-alt)/90;ctx.fillText(alt+'°',C+5,y-7)}
}
function drawDust(tr){
  for(const item of epochDust){
    const p=project(item.e,tr);if(p.alt<0||p.x<0||p.x>W||p.y<0||p.y>W)continue;
    const s=item.s;
    if(s.cloud){
      const r=W*(.055+s.a*.06);
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      g.addColorStop(0,'rgba(130,155,202,0.032)');g.addColorStop(1,'rgba(100,140,190,0)');
      ctx.fillStyle=g;circle(p.x,p.y,r);ctx.fill();
    }else{
      ctx.fillStyle='rgba(173,193,225,'+(.045+s.a*.13)+')';
      circle(p.x,p.y,Math.max(.28,W*.00065)*(.5+s.a*.6));ctx.fill();
    }
  }
}
function constellationPositions(tr){
  const map=new Map();
  for(const c of ATLAS_DATA.constellations){
    let x=0,y=0,z=0,n=0,minMag=10;
    for(const id of new Set(c.lines.flat())){
      const e=epochMap.get(id),s=starById.get(id);if(!e||!s)continue;
      x+=e.cd*e.cr;y+=e.cd*e.sr;z+=e.sd;n++;minMag=Math.min(minMag,s.m);
    }
    if(!n)continue;
    const len=Math.hypot(x,y,z),e={cr:x/Math.hypot(x,y),sr:y/Math.hypot(x,y),sd:z/len,cd:Math.hypot(x,y)/len};
    map.set(c.id,{c,p:project(e,tr),priority:minMag});
  }
  return map;
}
function drawConstellations(tr){
  for(const c of ATLAS_DATA.constellations){
    const selected=c.id===selectedCon;
    if(!display.lines&&!selected)continue;
    ctx.strokeStyle=selected?'#e9bf79d9':'#7198b57b';ctx.lineWidth=selected?2:Math.max(.85,W*.0015);
    ctx.beginPath();
    for(const seq of c.lines){
      let prev=null;
      for(const id of seq){
        const e=epochMap.get(id);if(!e){prev=null;continue}
        const p=project(e,tr);
        if(prev && (prev.alt>=0||p.alt>=0) && Math.hypot(p.x-prev.x,p.y-prev.y)<R*1.5){ctx.moveTo(prev.x,prev.y);ctx.lineTo(p.x,p.y)}
        prev=p;
      }
    }
    ctx.stroke();
  }
}
function starColor(ci){
  if(ci===null||!Number.isFinite(ci))return [206,222,250];
  const v=clamp((ci+0.25)/2,0,1);
  return [Math.round(184+71*v),Math.round(207+35*v),Math.round(255-83*v)];
}
function drawStars(tr){
  visibleStars=[];
  for(const item of epochStars){
    const s=item.s;if(s.m>limit)break;
    const p=project(item.e,tr);if(p.alt<0)continue;
    visibleStars.push({s,p});
    const rgb=starColor(s.ci),col=rgb.join(',');
    const r=Math.max(.62,Math.min(4.3,3.1*Math.pow(10,-.14*s.m))*clamp(W/680,.72,1.15));
    if(s.m<2.1){
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*4.5);
      g.addColorStop(0,'rgba('+col+',0.62)');g.addColorStop(.32,'rgba('+col+',0.19)');g.addColorStop(1,'rgba('+col+',0)');
      ctx.fillStyle=g;circle(p.x,p.y,r*4.5);ctx.fill();
    }
    ctx.fillStyle='rgb('+col+')';circle(p.x,p.y,r);ctx.fill();
    if(s.m<1.2){
      ctx.strokeStyle='rgba('+col+',.6)';ctx.lineWidth=.8;
      line(p.x-r*2.5,p.y,p.x+r*2.5,p.y);line(p.x,p.y-r*2.5,p.x,p.y+r*2.5);
    }
    if(selectedStar===s.id){
      ctx.strokeStyle='#f6ce83';ctx.lineWidth=1.7;circle(p.x,p.y,Math.max(8,r+5));ctx.stroke();
    }
  }
}
function drawLabels(){
  if(!display.labels)return;
  const occupied=[];
  function placeText(str,x,y,font,color,align='left'){
    ctx.font=font;const w=ctx.measureText(str).width,h=parseFloat(font.match(/[\d.]+px/)?.[0]||'12')*1.25;
    const left=align==='center'?x-w/2:x,top=y-h/2;
    if(Math.hypot(left+w/2-C,y-C)+Math.max(w,h)*.52>R-3)return;
    if(occupied.some(b=>left<b.x+b.w+3&&left+w+3>b.x&&top<b.y+b.h+2&&top+h+2>b.y))return;
    occupied.push({x:left,y:top,w,h});ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);
  }
  const scale=clamp(W/680,.75,1.1);
  for(const {s,p} of visibleStars){
    if((s.n&&s.m<1.65)||s.id===selectedStar){
      placeText(starName(s),p.x+8*scale,p.y-7*scale,Math.round(11*scale)+'px "Segoe UI", "Yu Gothic UI", system-ui, sans-serif','#d4e1f1');
    }
  }
  const list=[...visibleCons.values()].sort((a,b)=>(a.c.id===selectedCon?-20:a.priority)-(b.c.id===selectedCon?-20:b.priority));
  for(const {c,p} of list){
    if(p.alt<4)continue;
    placeText(conName(c),p.x,p.y+12*scale,'600 '+Math.round(13*scale)+'px "Segoe UI", "Yu Gothic UI", system-ui, sans-serif',c.id===selectedCon?'#ffdc97':'#d9b77f','center');
  }
}
function drawMap(){
  const rect=canvas.getBoundingClientRect();if(rect.width<10)return;
  W=rect.width;C=W/2;R=W*.405;
  const dpr=Math.min(window.devicePixelRatio||1,2),pix=Math.round(W*dpr);
  if(canvas.width!==pix||canvas.height!==pix){canvas.width=pix;canvas.height=pix}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,W);
  const jd=instant/86400000+2440587.5;ensureEpoch(jd);const tr=skyTransform(jd);
  drawBezel();
  ctx.save();circle(C,C,R);ctx.clip();
  const sky=ctx.createRadialGradient(C-R*.25,C-R*.3,R*.02,C,C,R);
  sky.addColorStop(0,'#1b3050');sky.addColorStop(.55,'#132540');sky.addColorStop(1,'#0b192d');
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,W);
  drawDust(tr);drawGrid();drawConstellations(tr);drawStars(tr);
  visibleCons=constellationPositions(tr);drawLabels();
  ctx.restore();
  ctx.strokeStyle='#7294a9';ctx.lineWidth=1.15;circle(C,C,R);ctx.stroke();
  ctx.strokeStyle='#82b1bb9c';ctx.lineWidth=1;circle(C,C,3);ctx.stroke();
  line(C-5,C,C+5,C);line(C,C-5,C,C+5);
  updateDayNote(jd,tr);
  updateSelection();
}
function draw(){if(view==='sphere'&&sphereReady)drawSphere();else if(view==='ground'&&groundReady)drawGround();else drawMap()}
function updateDayNote(jd,tr){
  const sun=sunAltitude(jd,tr),note=$('dayNote');
  note.hidden=sun<=0||view==='sphere';note.textContent=sun>0&&view!=='sphere'?t('day')+' · '+t('note'):'';
}
function sunAltitude(jd,tr){
  const n=jd-2451545, L=wrap(280.460+0.9856474*n)*RAD, g=wrap(357.528+0.9856003*n)*RAD;
  const lambda=L+(1.915*Math.sin(g)+0.020*Math.sin(2*g))*RAD,eps=(23.439-0.0000004*n)*RAD;
  const a=Math.atan2(Math.cos(eps)*Math.sin(lambda),Math.cos(lambda));
  const d=Math.asin(Math.sin(eps)*Math.sin(lambda));
  return project({cr:Math.cos(a),sr:Math.sin(a),cd:Math.cos(d),sd:Math.sin(d)},tr).alt;
}
function updateSelection(){
  const box=$('selection');
  if(!selectedCon&&!selectedStar){box.hidden=true;return}
  box.hidden=false;
  const s=starById.get(selectedStar),c=conById.get(selectedCon);
  if(s){
    const p=epochMap.has(s.id)?project(epochMap.get(s.id),skyTransform(instant/86400000+2440587.5)):null;
    $('selectionTitle').textContent=starName(s)+(s.n?' · '+starCatalog(s):'');
    const coords=view==='sphere'&&sphereReady?' · '+equatorialText(epochMap.get(s.id)):(p&&p.alt>=0?' · '+t('alt')+' '+p.alt.toFixed(1)+'° · '+t('az')+' '+p.az.toFixed(1)+'°':' · '+t('below'));
    $('selectionText').textContent=(c?conName(c)+' · ':'')+t('mag')+' '+s.m.toFixed(2)+coords;
  } else if(c){
    const p=visibleCons.get(c.id)?.p;
    $('selectionTitle').textContent=conName(c)+' · '+c.id;
    $('selectionText').textContent=view==='sphere'&&sphereReady?equatorialText(constellationEquatorial(c)):(p&&p.alt>=0?t('above')+' · '+t('alt')+' '+p.alt.toFixed(1)+'° · '+t('az')+' '+p.az.toFixed(1)+'°':t('below'));
  }
}
function refresh(){syncControls();draw()}
function chooseCon(id){
  selectedCon=id||null;selectedStar=null;$('find').value=id||'';
  if(id&&view==='ground'&&groundReady)aimAtConstellation(id);
  if(id&&view==='sphere'&&sphereReady)aimSphereAt(id);
  draw();
}
function nearestStar(x,y){
  let best=null,dist=Math.max(10,W*.016);
  for(const v of visibleStars){const d=Math.hypot(v.p.x-x,v.p.y-y);if(d<dist){dist=d;best=v}}
  return best;
}
function pointFromEvent(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
let drag=null,suppressClick=false;
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!R)return;
  const [x,y]=pointFromEvent(e);
  if(Math.hypot(x-C,y-C)>R+W*.045)return;
  const pole=project({cr:1,sr:0,cd:0,sd:place.lat>=0?1:-1},skyTransform(instant/86400000+2440587.5));
  const angle=Math.atan2(y-pole.y,x-pole.x);
  drag={id:e.pointerId,x,y,pole,angle,total:0,base:instant,moved:false};
  suppressClick=false;canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const [x,y]=pointFromEvent(e);
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<5)return;
  if(Math.hypot(x-drag.pole.x,y-drag.pole.y)<W*.035)return;
  const a=Math.atan2(y-drag.pole.y,x-drag.pole.x);
  const delta=Math.atan2(Math.sin(a-drag.angle),Math.cos(a-drag.angle));
  drag.total+=delta;drag.angle=a;drag.moved=true;
  live=false;suppressClick=true;canvas.classList.add('dragging');$('tip').hidden=true;
  const sign=place.lat>=0?-1:1;
  instant=clamp(drag.base+sign*drag.total/(2*Math.PI)*86164090.5,Date.UTC(1900,0,2),Date.UTC(2100,11,30));
  refresh();
});
function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  drag=null;canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup',endDrag);
canvas.addEventListener('pointercancel',endDrag);
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||drag)return;
  const [x,y]=pointFromEvent(e),v=nearestStar(x,y),tip=$('tip');
  if(!v){tip.hidden=true;return}
  tip.textContent=starName(v.s)+' · '+t('mag')+' '+v.s.m.toFixed(1);
  const sr=$('stage').getBoundingClientRect(),cr=canvas.getBoundingClientRect();
  tip.style.left=clamp(e.clientX-sr.left+12,4,sr.width-170)+'px';
  tip.style.top=clamp(e.clientY-sr.top-35,4,sr.height-32)+'px';tip.hidden=false;
});
canvas.addEventListener('pointerleave',()=>$('tip').hidden=true);
canvas.addEventListener('click',e=>{
  if(suppressClick){suppressClick=false;return}
  const [x,y]=pointFromEvent(e),v=nearestStar(x,y);$('tip').hidden=true;
  if(v){selectedStar=v.s.id;selectedCon=consForStar.get(v.s.id)||null;$('find').value=selectedCon||'';draw()}
});
canvas.addEventListener('keydown',e=>{
  if(e.key==='Escape'){chooseCon('');return}
  if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)||!visibleStars.length)return;
  e.preventDefault();const list=visibleStars.filter(v=>v.s.m<3.5);
  const i=list.findIndex(v=>v.s.id===selectedStar),step=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
  const s=list[(i+step+list.length)%list.length]?.s;if(!s)return;
  selectedStar=s.id;selectedCon=consForStar.get(s.id)||null;$('find').value=selectedCon||'';draw();
});
$('language').addEventListener('change',e=>{locale=e.target.value;storage.set('locale',locale);applyLocale()});
$('date').addEventListener('change',()=>setWall($('date').value,$('time').value));
$('time').addEventListener('change',()=>setWall($('date').value,$('time').value));
$('timeSlider').addEventListener('input',e=>{
  const m=Number(e.target.value);setWall($('date').value,pad(Math.floor(m/60))+':'+pad(m%60));
});
function shiftDay(n){
  const p=localInputs(),d=new Date(p.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);
  setWall(d.toISOString().slice(0,10),p.time);
}
$('prev').addEventListener('click',()=>shiftDay(-1));
$('next').addEventListener('click',()=>shiftDay(1));
$('now').addEventListener('click',()=>{instant=Date.now();live=true;refresh()});
$('city').addEventListener('change',e=>{
  const i=Number(e.target.value);
  if(e.target.value==='custom'){
    place={...place,city:null};storage.set('place',place);$('coordDetails').open=true;refresh();return;
  }
  const c=cities[i];if(!c)return;
  place={lat:c[2],lon:c[3],zone:c[4],city:i};storage.set('place',place);populateZones();refresh();
});
function changeCoordinates(){
  const lat=Number($('lat').value),lon=Number($('lon').value);
  if(!$('lat').value||!$('lon').value||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){syncControls();return}
  place={lat,lon,zone:$('zone').value,city:null};storage.set('place',place);refresh();
}
$('lat').addEventListener('change',changeCoordinates);
$('lon').addEventListener('change',changeCoordinates);
$('zone').addEventListener('change',()=>{place.zone=$('zone').value;storage.set('place',place);refresh()});
for(const k of ['lines','labels','grid'])$(k).addEventListener('change',()=>{display[k]=$(k).checked;storage.set('display',{...display,limit});draw()});
$('limit').addEventListener('change',()=>{limit=Number($('limit').value);storage.set('display',{...display,limit});draw()});
$('groundLimit').addEventListener('change',()=>{
  const value=Number($('groundLimit').value);
  if(groundLimits.includes(value)){groundLimit=value;storage.set('groundLimit',value);draw()}
});
$('find').addEventListener('change',e=>chooseCon(e.target.value));
$('clear').addEventListener('click',()=>chooseCon(''));
$('credits').addEventListener('click',()=>$('creditsDialog').showModal());
$('closeCredits').addEventListener('click',()=>$('creditsDialog').close());
$('creditsDialog').addEventListener('click',e=>{if(e.target===$('creditsDialog'))$('creditsDialog').close()});
populateLanguage();populateZones();applyLocale();
new ResizeObserver(()=>draw()).observe(canvas);
setInterval(()=>{if(live){instant=Date.now();refresh()}},15000);
