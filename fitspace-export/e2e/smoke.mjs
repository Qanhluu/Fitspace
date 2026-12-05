import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const root=resolve('public');
const contentTypes={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',png:'image/png'};
const server=createServer(async (req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path.startsWith('/api/')){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({signedIn:false,emailAuth:false,configured:false}));return;}
  const file=resolve(root,path==='/'?'index.html':'.'+path);
  if(!file.startsWith(root+'/')){res.writeHead(404).end();return;}
  try{
    const data=await readFile(file);
    res.setHeader('Content-Type',contentTypes[file.split('.').at(-1)]??'application/octet-stream');
    res.end(data);
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try {
  browser=await chromium.launch();
  for(const [width,locale] of [[390,'vi-VN'],[1440,'en-US']]) {
    const context=await browser.newContext({viewport:{width,height:900},locale,acceptDownloads:true});
    try {
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      const vi=locale.startsWith('vi');
      await page.goto(origin+'/#help');
      const search=page.locator('#main input[type=search]');
      await search.fill(vi?'tang ta':'progressive overload');
      await page.getByRole('button',{name:vi?/Tăng tải tự động/:/Auto Progressive Overload/}).first().click();
      assert.ok(await page.locator('.help-steps').isVisible());
      await page.goto(origin+'/#workouts');
      await page.locator('#routine-list [data-action="new"]').click();
      await page.locator('#routine-form [name=name]').fill('E2E training');
      await page.locator('#routine-form [data-action="routineAdd"]').click();
      await page.locator('#routine-form button[type=submit],#routine-form button.accent').last().click();
      const custom=page.locator('.routine').filter({hasText:'E2E training'});
      await custom.waitFor();
      await custom.locator('[data-action^="edit:"]').click();
      await page.locator('#routine-form [name=name]').fill('E2E edited');
      await page.locator('#routine-form button.accent').last().click();
      await page.locator('.routine').filter({hasText:'E2E edited'}).locator('[data-action^="start:"]').click();
      const weight=page.locator('#workout-form [data-set$=":weight"]').first();
      const reps=page.locator('#workout-form [data-set$=":reps"]').first();
      await weight.fill('20');await reps.fill('8');
      await page.locator('#workout-form [data-help-topic="workout"]').click();
      await page.locator('.help-dialog button').first().click();
      assert.equal(await weight.inputValue(),'20');
      await page.locator('#workout-form [data-complete]').first().check();
      assert.ok(await page.locator('#rest-timer-slot').innerText());
      await page.reload();
      await page.locator('[data-action="resume"]').first().click();
      assert.equal(await page.locator('#workout-form [data-set$=":weight"]').first().inputValue(),'20');
      await page.locator('.workout-finish').click();
      assert.ok(await page.getByRole('dialog').isVisible());
      await page.locator('#modal [data-action="close"]').first().click();
      await page.goto(origin+'/#progress');
      assert.ok((await page.locator('#main').innerText()).includes('E2E edited'));
      await page.goto(origin+'/#workouts');
      await page.locator('.routine').filter({hasText:'E2E edited'}).locator('[data-action^="edit:"]').click();
      page.once('dialog',dialog=>dialog.accept());
      await page.locator('#routine-form [data-action^="delete:"]').click();
      assert.equal(await page.locator('.routine').filter({hasText:'E2E edited'}).count(),0);
      await page.goto(origin+'/#progress');
      assert.ok((await page.locator('#main').innerText()).includes('E2E edited'));
      await page.goto(origin+'/#nutrition');
      const meal=page.locator('#nutrition-meal');
      await meal.locator('[name=meal]').fill('E2E rice');
      await meal.locator('[name=amount]').fill('150');
      await meal.locator('[name=kcal100]').fill('120');
      await meal.locator('button[type=submit]').click();
      assert.match(await page.locator('#main').innerText(),/E2E rice/);
      await page.goto(origin+'/#profile');
      const downloadPromise=page.waitForEvent('download');
      await page.locator('[data-action="exportPersonalData"]').click();
      assert.equal((await downloadPromise).suggestedFilename(),'fitspace-personal-data.json');
      await page.evaluate(()=>navigator.serviceWorker.ready);
      await context.setOffline(true);
      await page.reload();
      await page.locator('[href="#help"]').first().click();
      await page.locator('#main input[type=search]').waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      await context.setOffline(false);
      assert.deepEqual(errors,[]);
      console.log('PASS guest E2E',width,locale);
    } finally {await context.close();}
  }
} finally {await browser?.close();await new Promise(resolve=>server.close(resolve));}
