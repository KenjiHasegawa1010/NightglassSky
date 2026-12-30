// Import the locally supplied HYG v4.1 CSV. No network access is performed.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/import-hyg.cjs <hygdata_v41.csv> [--write]');
  process.exit(1);
}
function csv(line) {
  const fields=[];let field='',quoted=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(ch==='"'){
      if(quoted&&line[i+1]==='"'){field+='"';i++}else quoted=!quoted;
    }else if(ch===','&&!quoted){fields.push(field);field=''}else field+=ch;
  }
  fields.push(field);return fields;
}
const file=path.join(root,'data/atlas.json');
const data=JSON.parse(fs.readFileSync(file,'utf8'));
const needed=new Set(data.constellations.flatMap(c=>c.lines.flat()));
const lines=fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'').split(/\r?\n/);
const col=Object.fromEntries(csv(lines.shift()).map((name,i)=>[name,i]));
for(const key of ['id','hip','hd','ra','dec','mag','proper','ci']){
  if(!(key in col))throw Error('Missing HYG column: '+key);
}
const stars=[],seen=new Set();
for(const line of lines){
  if(!line)continue;
  const f=csv(line),hip=Number(f[col.hip]),hygId=Number(f[col.id]),mag=Number(f[col.mag]);
  if(!hygId||f[col.mag]===''||!Number.isFinite(mag)||(mag>10&&!needed.has(hip)))continue;
  if(f[col.ra]===''||f[col.dec]==='')continue;
  const ra=Number(f[col.ra])*15,dec=Number(f[col.dec]);
  if(!Number.isFinite(ra)||!Number.isFinite(dec))continue;
  const star={id:hip||-hygId,ra:+ra.toFixed(5),dec:+dec.toFixed(5),m:mag,n:f[col.proper]||'',ci:f[col.ci]===''?null:Number(f[col.ci])};
  if(!hip)star.cat=f[col.hd]?'HD '+f[col.hd]:'HYG '+hygId;
  stars.push(star);if(hip)seen.add(hip);
}
stars.sort((a,b)=>a.m-b.m);
console.log('Imported stars:',stars.length,'· missing constellation stars:',[...needed].filter(id=>!seen.has(id)).length);
if(process.argv.includes('--write')){
  data.stars=stars;fs.writeFileSync(file,JSON.stringify(data)+'\n','utf8');
  console.log('Updated data/atlas.json. Run npm run build and npm test.');
}
