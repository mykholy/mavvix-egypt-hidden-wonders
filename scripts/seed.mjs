import {settings,list,dir,db,saveSettings} from '../lib/db.mjs';
import {initialSettings,destinations,tours,articles,faqs} from '../lib/seed.mjs';
import {existsSync} from 'node:fs';
import path from 'node:path';
const items=[...destinations,...tours,...articles,...faqs];
const keys=new Set(items.map(x=>x.kind+'/'+x.slug));
if(keys.size!==items.length)throw Error('Duplicate seed slugs');
for(const x of items){
 for(const lang of ['en','zh'])if(!x.title?.[lang]||!x.body?.[lang])throw Error('Missing translation: '+x.slug);
 for(const src of [x.image,...(x.gallery||[])].filter(Boolean))if(!src.startsWith('/images/')||!existsSync(path.join(process.cwd(),'public',src)))throw Error('Missing seed image: '+src);
 if(x.kind==='tours'&&(!Array.isArray(x.itinerary)||x.itinerary.length!==x.days||!(x.destinations||[]).every(s=>keys.has('destinations/'+s))))throw Error('Invalid seeded itinerary: '+x.slug);
}
// Versioned and additive: do not recreate intentionally deleted records on every deployment.
db.exec('CREATE TABLE IF NOT EXISTS seed_versions(version TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)');
const version='content-2026-12-04-v3';
let added=0,enriched=0;
db.exec('BEGIN IMMEDIATE');
try{
 if(!db.prepare('SELECT version FROM seed_versions WHERE version=?').get(version)){
  const insert=db.prepare('INSERT OR IGNORE INTO content(kind,slug,data) VALUES(?,?,?)');
  const read=db.prepare('SELECT data FROM content WHERE kind=? AND slug=?');
  const save=db.prepare('UPDATE content SET data=? WHERE kind=? AND slug=?');
  for(const x of items){
   if(insert.run(x.kind,x.slug,JSON.stringify(x)).changes){added++;continue;}
   const old=JSON.parse(read.get(x.kind,x.slug).data);let changed=false;
   for(const f of ['gallery','practical','destinations'])if(old[f]===undefined&&x[f]!==undefined){old[f]=x[f];changed=true;}
   if(changed){save.run(JSON.stringify(old),x.kind,x.slug);enriched++;}
  }
  db.prepare('INSERT INTO seed_versions(version) VALUES(?)').run(version);
 }
 db.exec('COMMIT');
}catch(e){db.exec('ROLLBACK');throw e;}
// Persist new settings defaults once, without replacing client fields.
const current=JSON.parse(db.prepare('SELECT data FROM settings WHERE id=1').get().data);
if(!current.premium)saveSettings(settings());
console.log(JSON.stringify({storage:dir,brand:settings().brand,added,enriched,seedCatalog:{destinations:destinations.length,tours:tours.length,journal:articles.length,faq:faqs.length},published:Object.fromEntries(['destinations','tours','journal','faq'].map(k=>[k,list(k).length]))},null,2));
