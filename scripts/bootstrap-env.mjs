import {randomBytes} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,chmodSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {isAbsolute} from 'node:path';
const target=process.argv[2]||'.env';
if(!existsSync(target)){
 const values={ADMIN_USERNAME:'admin',ADMIN_PASSWORD:randomBytes(20).toString('hex'),SESSION_SECRET:randomBytes(32).toString('hex'),SITE_URL:process.env.EHW_SITE_URL||'https://egypt-hidden-wonders.mavvix.com',DATA_DIR:process.env.EHW_DATA_DIR||'/home/forge/ehw-storage',NODE_ENV:'production',EHW_PORT:process.env.EHW_PORT||'8014'};
 writeFileSync(target,Object.entries(values).map(([k,v])=>k+'='+v).join('\n')+'\n',{flag:'wx',mode:0o600});
 console.log('Created private environment file; credentials not printed.');
}
chmodSync(target,0o600);
const e=parseEnv(readFileSync(target,'utf8'));
if(!e.ADMIN_USERNAME||!e.ADMIN_PASSWORD||e.ADMIN_PASSWORD.length<12||!e.SESSION_SECRET||e.SESSION_SECRET.length<32||!isAbsolute(e.DATA_DIR||'')||!/^https:\/\//.test(e.SITE_URL||''))throw Error('Invalid production environment: check username, password, session secret, absolute DATA_DIR and HTTPS SITE_URL.');
const port=Number(e.EHW_PORT||8014);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid EHW_PORT');
console.log('Production environment validated.');
