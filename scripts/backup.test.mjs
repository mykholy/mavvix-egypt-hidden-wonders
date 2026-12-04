import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,mkdirSync,writeFileSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
test('Backup loads Forge-linked dotenv, derives backup root and preserves database and media',()=>{
 const root=mkdtempSync(path.join(tmpdir(),'ehw-backup-test-'));
 try{
  const data=path.join(root,'persistent');mkdirSync(path.join(data,'media'),{recursive:true});writeFileSync(path.join(data,'media','image.txt'),'media');
  const db=new DatabaseSync(path.join(data,'site.sqlite'));db.exec("PRAGMA journal_mode=WAL; CREATE TABLE sample(value TEXT); INSERT INTO sample VALUES('preserved');");db.close();
  writeFileSync(path.join(root,'.env'),'DATA_DIR='+data+'\n');
  const env={...process.env};delete env.DATA_DIR;delete env.BACKUP_ROOT;
  const script=fileURLToPath(new URL('./backup.mjs',import.meta.url));
  const result=spawnSync(process.execPath,[script],{cwd:root,env,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
  const backups=data+'-backups';const target=path.join(backups,readdirSync(backups)[0]);const copy=new DatabaseSync(path.join(target,'site.sqlite'),{readOnly:true});
  try{assert.equal(copy.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(copy.prepare('SELECT value FROM sample').get().value,'preserved');}finally{copy.close()}
  assert.equal(readFileSync(path.join(target,'media','image.txt'),'utf8'),'media');
 }finally{rmSync(root,{recursive:true,force:true});}
});
