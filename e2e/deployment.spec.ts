import { test,expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve,sep,extname } from 'node:path';
test('repository subpath serves relative assets and refreshes hash routes',async({page})=>{
 const root=resolve('dist');
 const prefix='/a-very-gen-z-christmas/';
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url??'/', 'http://localhost');
   if(!url.pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
   const file=resolve(root,decodeURIComponent(url.pathname.slice(prefix.length))||'index.html');
   if(!file.startsWith(root+sep)){res.writeHead(403);res.end();return;}
   const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2'};
   const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Connection':'close'});res.end(data);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise<void>(done=>server.listen(0,'127.0.0.1',done));
 const address=server.address();if(!address||typeof address==='string')throw Error('No local test port');
 const failures:string[]=[];page.on('pageerror',e=>failures.push(e.message));page.on('response',r=>{if(r.status()>=400)failures.push(`${r.status()} ${r.url()}`);});
 try{
  await page.goto(`http://127.0.0.1:${address.port}${prefix}#/dictionary`);
  await expect(page.getByRole('heading',{name:'Slay',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Next',exact:false}).click();
  await page.reload();await expect(page.getByRole('heading',{name:'Ate',exact:true})).toBeVisible();
  await expect(page.locator('.example')).toHaveCSS('background-color','rgb(223, 255, 26)');
  expect(failures).toEqual([]);
 }finally{await new Promise<void>((done,reject)=>server.close(error=>error?reject(error):done()));}
});
test('skip link preserves routing and narrow/tablet layouts do not overflow',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#/dictionary');
 await page.getByRole('link',{name:'Skip to content'}).focus();await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();await page.keyboard.press('Enter');
 await expect(page.locator('main')).toBeFocused();await expect(page).toHaveURL(/#\/dictionary$/);
 for(const width of [320,768,1024]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);}
});

