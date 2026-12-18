import { test,expect } from '@playwright/test';
import { quiz } from '../src/data/quiz';
const navigate=async(page:import('@playwright/test').Page,name:string)=>{const menu=page.getByRole('button',{name:'Open navigation'});if(await menu.isVisible())await menu.click();await page.getByRole('navigation').getByRole('link',{name,exact:true}).click();};
test('gift, shared selection, bilingual search, reading and favorites survive refresh',async({page},testInfo)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('GEN Z');
 await page.screenshot({path:`test-results/${testInfo.project.name}-cover.png`,fullPage:true,animations:'disabled'});
 await page.getByRole('button',{name:'Unwrap your gift'}).click();await expect(page.getByRole('heading',{name:'Merry Christmas to our favorite boss!'})).toBeVisible();
 await page.getByRole('link',{name:'Open the dictionary'}).click();await expect(page.getByRole('heading',{name:'Slay',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Save Slay to favorites'}).click();
 await page.getByRole('button',{name:'Next',exact:false}).click();await expect(page.getByRole('heading',{name:'Ate',exact:true})).toBeVisible();
 await page.reload();await expect(page.getByRole('heading',{name:'Ate',exact:true})).toBeVisible();
 await page.getByRole('tab',{name:'Chapters',exact:true}).click();await page.locator('.category-heading').first().click();await expect(page.locator('.explore-entry.selected')).toContainText('Ate');await page.getByRole('tab',{name:'Search',exact:true}).click();
 await page.getByRole('searchbox').fill('ابدعتي');await expect(page.locator('.explore-entry')).toHaveCount(1);await expect(page.locator('.explore-entry')).toContainText('Slay');
 await page.getByRole('searchbox').fill('greatest of all time');await expect(page.locator('.explore-entry').first()).toContainText('GOAT');
 await page.getByRole('searchbox').fill('');await page.getByRole('tab',{name:'Chapters',exact:true}).click();await page.getByRole('button',{name:'Collapse all'}).click();await expect(page.locator('.explore-entry')).toHaveCount(0);
 await page.getByRole('button',{name:'Expand all',exact:true}).click();await expect(page.locator('.expanded-content')).toHaveCount(165);
 await page.getByRole('tab',{name:'Book Mode',exact:true}).click();await expect(page.getByRole('heading',{name:'Ate',exact:true})).toBeVisible();
 await page.screenshot({path:`test-results/${testInfo.project.name}-book.png`,fullPage:true,animations:'disabled'});
 if(testInfo.project.name==='desktop'){await page.locator('main').focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('heading',{name:'Left no crumbs',exact:true})).toBeVisible();await page.keyboard.press('ArrowLeft');await expect(page.getByRole('heading',{name:'Ate',exact:true})).toBeVisible();}
 else{await page.locator('.book-entry').evaluate(el=>{el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,changedTouches:[new Touch({identifier:0,target:el,clientX:300,clientY:300})]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[new Touch({identifier:0,target:el,clientX:80,clientY:310})]}));});await expect(page.getByRole('heading',{name:'Left no crumbs',exact:true})).toBeVisible();}
 await navigate(page,'Favorites');await expect(page.locator('.favorite-row')).toContainText('Slay');await page.locator('.favorite-row>button').first().click();await expect(page.getByRole('heading',{name:'Slay',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Surprise me'}).click();await expect(page.getByRole('heading',{name:'Slay',exact:true})).not.toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('translator, final exam, persisted feedback, certificate and closing',async({page},testInfo)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/#/translator');
 await page.locator('#phrase').selectOption('1');await expect(page.locator('.genz-half')).toContainText('Besties, lock in.');
 await page.screenshot({path:`test-results/${testInfo.project.name}-translator.png`,fullPage:true,animations:'disabled'});
 await navigate(page,'Final exam');await page.getByRole('button',{name:"Let's do this"}).click();
 for(let i=0;i<quiz.length;i++){
  await page.locator('.quiz-option').nth(quiz[i].answer).click();await expect(page.getByRole('status')).toContainText('Ate. No crumbs.');
  if(i===2){await page.reload();await expect(page.getByRole('status')).toContainText('Ate. No crumbs.');}
  await page.getByRole('button',{name:i===quiz.length-1?'See my results':'Next question'}).click();
 }
 await expect(page.getByRole('heading',{name:'Certified Slay Queen'})).toBeVisible();await page.getByRole('textbox',{name:'Your name on the certificate'}).fill('Our Favorite Boss');
 await expect(page.locator('.certificate-name')).toHaveText('Our Favorite Boss');await page.reload();await expect(page.locator('.certificate-name')).toHaveText('Our Favorite Boss');
 await page.screenshot({path:`test-results/${testInfo.project.name}-certificate.png`,fullPage:true,animations:'disabled'});
 await page.emulateMedia({media:'print'});await expect(page.locator('.certificate')).toBeVisible();await expect(page.locator('.site-header')).toBeHidden();await page.emulateMedia({media:'screen'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);expect(errors).toEqual([]);
 await page.getByRole('button',{name:'Try again'}).click();await expect(page.locator('.quiz-status')).toContainText('Question 1 / 10');
});
test('corrupt and unavailable storage are handled without breaking the app',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('genz-selected','"missing"');localStorage.setItem('genz-favorites','{broken');localStorage.setItem('genz-mode','"invalid"');localStorage.setItem('genz-quiz-v1','{}');});
 await page.goto('/#/dictionary');await expect(page.getByRole('heading',{name:'Slay',exact:true})).toBeVisible();
 await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('blocked');};Storage.prototype.getItem=()=>{throw Error('blocked');};});
 await page.reload();await expect(page.getByText('Your browser isn’t allowing local saves.',{exact:false})).toBeVisible();await page.getByRole('button',{name:'Next',exact:false}).click();await expect(page.getByRole('heading',{name:'Ate',exact:true})).toBeVisible();
});
test('long entries and expanded emoji remain within viewport',async({page},testInfo)=>{
 await page.goto('/#/dictionary');await page.getByRole('tab',{name:'Search',exact:true}).click();await page.getByRole('searchbox').fill("Meeting that could've been an email");await page.locator('.entry-expander').click();await page.getByRole('button',{name:'Read in Book Mode'}).click();
 await expect(page.locator('.entry-word')).toContainText("Meeting that could've been an email");expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 await page.screenshot({path:`test-results/${testInfo.project.name}-long-entry.png`,fullPage:true,animations:'disabled'});
 await page.getByRole('tab',{name:'Search',exact:true}).click();await page.getByRole('searchbox').fill('stunned stare');await page.locator('.entry-expander').click();
 await expect(page.locator('.expanded-content .arabic')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});


