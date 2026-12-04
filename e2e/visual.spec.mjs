import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const widths=[{id:'desktop',width:1440,height:1000},{id:'tablet',width:768,height:1024},{id:'mobile',width:375,height:812}];
async function shot(page,name){
 await page.evaluate(async()=>{await document.fonts.ready;for(const img of document.images)img.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
 const broken=await page.evaluate(()=>[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.currentSrc||i.src));
 expect(broken,'broken images '+name).toEqual([]);
 await mkdir('screenshots',{recursive:true});
 await mkdir('preview',{recursive:true});
 await page.screenshot({path:'screenshots/'+name+'.jpg',type:'jpeg',quality:85,fullPage:true,animations:'disabled',timeout:30000});
 await page.screenshot({path:'preview/'+name+'.jpg',type:'jpeg',quality:78,animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+name).toBeTruthy();
}
test.describe('visual evidence',()=>{
 test.skip(({isMobile})=>isMobile,'capture once per width');
 for(const v of widths){
  for(const l of ['en','zh']){
   test(l+' '+v.id+' public screenshots',async({page})=>{
    test.setTimeout(120000);await page.setViewportSize(v);
    for(const [name,route] of [['home',''],['journeys','/tours'],['destinations','/destinations'],['journal','/journal'],['contact','/contact'],['gallery','/gallery'],['about','/about']]){
     const r=await page.goto('/'+l+route);expect(r.status()).toBe(200);
     await shot(page,l+'-'+v.id+'-'+name);
     if(['journeys','destinations','journal'].includes(name)){
      const href=await page.locator('a.travelcard').first().getAttribute('href');
      const detail=await page.goto(href);expect(detail.status()).toBe(200);await shot(page,l+'-'+v.id+'-'+name+'-detail');
     }
    }
   });
  }
  test(v.id+' admin screenshots',async({page})=>{
   test.setTimeout(120000);await page.setViewportSize(v);await page.goto('/admin');await shot(page,v.id+'-admin-login');
   await page.getByLabel('Username').fill(process.env.ADMIN_USERNAME||'admin');await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD);await page.getByRole('button',{name:'Sign in'}).click();await expect(page.getByRole('heading',{name:'Overview',exact:true})).toBeVisible();
   for(const [name,route] of [['overview',''],['inquiries','/inquiries'],['journeys','/tours'],['media','/media'],['settings','/settings']]){const r=await page.goto('/admin'+route);expect(r.status()).toBe(200);await shot(page,v.id+'-admin-'+name);}
  });
 }
});
