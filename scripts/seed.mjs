import {settings,list,dir} from '../lib/db.mjs'; console.log(dir,settings().brand,['destinations','tours','journal','faq'].map(k=>[k,list(k).length]));
