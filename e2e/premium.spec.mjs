import {test,expect} from '@playwright/test';
test('premium slider and trip planner work',async({page})=>{
 await page.goto('/en');const hero=page.locator('.premium-hero');const first=await hero.locator('h1').innerText();await hero.getByRole('button',{name:'Next slide'}).click();await expect(hero.locator('h1')).not.toHaveText(first);await hero.getByRole('button',{name:'Previous slide'}).click();await expect(hero.locator('h1')).toHaveText(first);
 const planner=page.locator('.planner-panel').first();await planner.getByLabel('Duration').selectOption('day');await expect(planner.getByRole('status')).toContainText('matching itinerary');await expect(planner.locator('.planner-results a').first()).toBeVisible();
 await expect(page.locator('.floating')).toBeVisible();await page.goto('/zh');await expect(page.locator('.premium-hero h1')).toBeVisible();
});
test('studio media picker and rich editor persist content',async({page},info)=>{
 test.skip(info.project.name!=='desktop','single writer for settings test');
 await page.goto('/admin');await page.getByLabel('Username').fill(process.env.ADMIN_USERNAME||'admin');await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD);await page.getByRole('button',{name:'Sign in'}).click();await expect(page.getByRole('heading',{name:'Overview',exact:true})).toBeVisible();
 await page.goto('/admin/settings');await page.getByRole('button',{name:'Choose from media'}).first().click();const modal=page.locator('dialog[open]');await expect(modal).toBeVisible();await modal.getByRole('textbox',{name:'Search media'}).fill('giza');await expect(modal.locator('.media-grid button').first()).toBeVisible();await modal.getByRole('button',{name:'Close media library'}).click();await expect(modal).toHaveCount(0);
 await page.goto('/admin/journal');const edit=page.getByRole('link',{name:'Edit',exact:true}).first();await edit.click();const field=page.getByRole('textbox',{name:'Body · EN',exact:true});await expect(field).toBeVisible();const original=await field.innerText();await field.fill(original+'\n\n## Editorial preview');await field.locator('..').getByRole('button',{name:'Preview',exact:true}).click();await expect(page.getByText('Editorial preview',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('status')).toContainText('Changes saved.');
});
