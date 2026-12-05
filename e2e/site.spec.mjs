import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
for(const locale of ['en','zh'])test(`${locale}: public pages and responsive bounds`,async({page})=>{
 for(const route of ['', '/tours','/destinations','/journal','/gallery','/tours/giza-day','/contact','/about','/faq','/privacy','/custom','/destinations/giza','/journal/giza-guide','/destinations/grand-egyptian-museum','/journal/ankh-symbol']){
  const r=await page.goto(`/${locale}${route}`);expect(r.status()).toBe(200);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',new RegExp('/'+locale+route+'$'));
  await expect(page.locator('footer')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang',locale==='en'?'en':'zh-Hant');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 }
});
test('booking inquiry reaches the authenticated admin',async({page})=>{
 await page.goto('/en/contact?tour=giza-day');
 const name='CI Traveler '+randomUUID().slice(0,8);
 const email=randomUUID()+'@example.com';
 await page.getByLabel('Full name').fill(name);
 await page.getByLabel('Email',{exact:true}).fill(email);
 await page.getByLabel('Travel date').fill('2099-12-10');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Send inquiry'}).click();
 await expect(page.getByRole('status')).toContainText(/EHW-[A-F0-9]{12}/);
 const reference=(await page.getByRole('status').innerText()).match(/EHW-[A-F0-9]{12}/)[0];
 await page.goto('/admin/inquiries');
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await expect(page.getByText(reference,{exact:true})).toHaveCount(0);
 await page.getByLabel('Username').fill(process.env.ADMIN_USERNAME||'admin');
 await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD);
 await page.getByRole('button',{name:'Sign in'}).click();
 // A click on a server-action form is not a guarantee its redirect and cookie have settled.
 await expect(page.getByRole('heading',{name:'Overview',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Manage inquiries'}).click();
 const filter=page.locator('form.inquiry-filters');
 await filter.getByLabel('Search inquiries').fill(reference);
 await filter.getByRole('button',{name:'Filter'}).click();
 const lead=page.locator('form.adminform').filter({hasText:reference});
 await expect(lead.getByRole('heading',{name,exact:true})).toBeVisible();
 await expect(lead.getByLabel('Status',{exact:true})).toHaveValue('new');
 await lead.getByLabel('Status',{exact:true}).selectOption('quoted');
 await lead.getByLabel('Internal notes').fill('CI verified quote');
 await lead.getByRole('button',{name:'Save changes'}).click();
 await expect(page.getByText('Changes saved.',{exact:true})).toBeVisible();
 await page.reload();
 await expect(lead.getByLabel('Status',{exact:true})).toHaveValue('quoted');
 await expect(lead.getByLabel('Internal notes')).toHaveValue('CI verified quote');
 await expect(page).toHaveURL(new RegExp('q='+reference));
 await page.getByRole('button',{name:'Sign out'}).click();
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await page.goto('/admin/inquiries');
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await expect(page.getByText(reference,{exact:true})).toHaveCount(0);
});
test('tablet and mobile navigation opens and navigates',async({page})=>{
 for(const width of [768,375]){
  await page.setViewportSize({width,height:900});
  await page.goto('/en');
  await page.getByLabel('Open menu').click();
  await page.locator('.mobilemenu').getByRole('link',{name:'Journeys',exact:true}).click();
  await expect(page).toHaveURL(/\/en\/tours$/);
  await expect(page.getByRole('heading',{name:'Journeys',exact:true})).toBeVisible();
 }
});
));
  await expect(page.locator('footer')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang',locale==='en'?'en':'zh-Hant');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 }
});
test('booking inquiry reaches the authenticated admin',async({page})=>{
 await page.goto('/en/contact?tour=giza-day');
 const name='CI Traveler '+randomUUID().slice(0,8);
 const email=randomUUID()+'@example.com';
 await page.getByLabel('Full name').fill(name);
 await page.getByLabel('Email',{exact:true}).fill(email);
 await page.getByLabel('Travel date').fill('2099-12-10');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Send inquiry'}).click();
 await expect(page.getByRole('status')).toContainText(/EHW-[A-F0-9]{12}/);
 const reference=(await page.getByRole('status').innerText()).match(/EHW-[A-F0-9]{12}/)[0];
 await page.goto('/admin/inquiries');
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await expect(page.getByText(reference,{exact:true})).toHaveCount(0);
 await page.getByLabel('Username').fill(process.env.ADMIN_USERNAME||'admin');
 await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD);
 await page.getByRole('button',{name:'Sign in'}).click();
 // A click on a server-action form is not a guarantee its redirect and cookie have settled.
 await expect(page.getByRole('heading',{name:'Overview',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Manage inquiries'}).click();
 const filter=page.locator('form.inquiry-filters');
 await filter.getByLabel('Search inquiries').fill(reference);
 await filter.getByRole('button',{name:'Filter'}).click();
 const lead=page.locator('form.adminform').filter({hasText:reference});
 await expect(lead.getByRole('heading',{name,exact:true})).toBeVisible();
 await expect(lead.getByLabel('Status',{exact:true})).toHaveValue('new');
 await lead.getByLabel('Status',{exact:true}).selectOption('quoted');
 await lead.getByLabel('Internal notes').fill('CI verified quote');
 await lead.getByRole('button',{name:'Save changes'}).click();
 await expect(page.getByText('Changes saved.',{exact:true})).toBeVisible();
 await page.reload();
 await expect(lead.getByLabel('Status',{exact:true})).toHaveValue('quoted');
 await expect(lead.getByLabel('Internal notes')).toHaveValue('CI verified quote');
 await expect(page).toHaveURL(new RegExp('q='+reference));
 await page.getByRole('button',{name:'Sign out'}).click();
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await page.goto('/admin/inquiries');
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await expect(page.getByText(reference,{exact:true})).toHaveCount(0);
});
test('tablet and mobile navigation opens and navigates',async({page})=>{
 for(const width of [768,375]){
  await page.setViewportSize({width,height:900});
  await page.goto('/en');
  await page.getByLabel('Open menu').click();
  await page.locator('.mobilemenu').getByRole('link',{name:'Journeys',exact:true}).click();
  await expect(page).toHaveURL(/\/en\/tours$/);
  await expect(page.getByRole('heading',{name:'Journeys',exact:true})).toBeVisible();
 }
});
