import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,mkdtempSync,existsSync,cpSync,chmodSync} from 'node:fs';
import path from 'node:path';
import {loadEnvFile} from 'node:process';
if(existsSync('.env'))loadEnvFile('.env');
const data=process.env.DATA_DIR;
const root=process.env.BACKUP_ROOT||(data&&path.isAbsolute(data)?data+'-backups':undefined);
if(!data||!root||!path.isAbsolute(data)||!path.isAbsolute(root))throw Error('Set absolute DATA_DIR and BACKUP_ROOT');
const source=path.join(data,'site.sqlite');
if(!existsSync(source)){console.log('No existing database; first deployment.');process.exit(0);}
mkdirSync(root,{recursive:true,mode:0o700});
const target=mkdtempSync(path.join(root,'ehw-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'));
chmodSync(target,0o700);
const db=new DatabaseSync(source);
try{db.exec('PRAGMA busy_timeout=5000');db.prepare('VACUUM INTO ?').run(path.join(target,'site.sqlite'));}finally{db.close();}
const copy=new DatabaseSync(path.join(target,'site.sqlite'),{readOnly:true});
try{if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Backup integrity check failed');}finally{copy.close();}
if(existsSync(path.join(data,'media')))cpSync(path.join(data,'media'),path.join(target,'media'),{recursive:true});
console.log('Verified backup: '+target);
