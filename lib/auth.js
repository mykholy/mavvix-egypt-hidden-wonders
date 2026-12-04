import {cookies} from 'next/headers';import {createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
const eq=(a,b)=>{const x=Buffer.from(a||''),y=Buffer.from(b||'');return x.length===y.length&&timingSafeEqual(x,y)};
const secret=()=>process.env.SESSION_SECRET||'';const sign=x=>createHmac('sha256',secret()).update(x).digest('hex');
export const credentials=(u,p)=>secret().length>=32&&(process.env.ADMIN_PASSWORD||'').length>=12&&eq(u,process.env.ADMIN_USERNAME||'admin')&&eq(p,process.env.ADMIN_PASSWORD);
export async function login(){const token=`${Date.now()+8*3600000}.${randomBytes(24).toString('hex')}`;(await cookies()).set('ehw_session',token+'.'+sign(token),{httpOnly:true,sameSite:'lax',secure:(process.env.SITE_URL||'').startsWith('https://'),path:'/',maxAge:28800});}
export async function isAdmin(){if(secret().length<32)return false;const v=(await cookies()).get('ehw_session')?.value||'';const [exp,nonce,mac,...rest]=v.split('.');return !rest.length&&!!nonce&&Number(exp)>Date.now()&&eq(mac,sign(`${exp}.${nonce}`));}
export async function logout(){(await cookies()).delete('ehw_session');}
