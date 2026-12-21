const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const origin=process.env.PROD_TEST_ORIGIN||'http://127.0.0.1:18738',root=origin+'/hw-site-drawing/',oldFiles=process.env.PROD_174_FILES;if(!oldFiles)throw Error('Set PROD_174_FILES to extracted production v1.74 checkout');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),records=[],calls=[];
const meta={id:'trial_fixture',name:'架空のお試し現場',hwSurvey06:{N21:'32.1'},hwGuide:{checks:{kit:'done'},notes:{kit:'持ち物確認'},extra:{preNote:'試験'},step:0}};
const body=JSON.stringify({schema:'HWGenchoDrawProject',status:'draft',meta,drawing:{extent:20,objects:[],doors:[],walls:[],nextId:100,projectMeta:meta}});
records.push({f:{id:'trial_1',name:'draft.json',size:Buffer.byteLength(body),createdTime:'2026-12-22T00:00:00Z',appProperties:{layout:'hw-field-draft-stg-1',project:hash(meta.id),digest:hash(body),label:meta.name}},body});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
const ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,serviceWorkers:'block'});
await ctx.addInitScript(()=>{const t=setInterval(()=>{if(window.__cocomiOpening){window.__cocomiOpening.skip();clearInterval(t)}},50)});
let old=true;await ctx.route(origin+'/hw-site-drawing/**',r=>{if(!old)return r.continue();const path=new URL(r.request().url()).pathname.slice('/hw-site-drawing/'.length)||'index.html';const f=oldFiles+'/'+path;return fs.existsSync(f)?r.fulfill({path:f}):r.continue()});
await ctx.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:`window.google={accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient:(c)=>({requestAccessToken:()=>c.callback({access_token:'fixture',expires_in:3600})})}}};`}));
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS'};await ctx.route('https://openidconnect.googleapis.com/v1/userinfo',r=>r.fulfill({json:{email:'test@example.invalid',email_verified:true},headers:cors}));
await ctx.route('https://www.googleapis.com/**',r=>{
const u=new URL(r.request().url()),m=r.request().method();if(m==='OPTIONS')return r.fulfill({status:204,headers:cors});
if(m==='POST'){const raw=r.request().postData(),boundary=r.request().headers()['content-type'].split('boundary=')[1],parts=raw.split('--'+boundary),md=JSON.parse(parts[1].split('\r\n\r\n')[1].trim()),payload=parts[2].split('\r\n\r\n')[1].trim();assert.deepEqual(md.parents,['appDataFolder']);assert.equal(md.appProperties.layout,'hw-field-draft-prod-1');const f={id:'prod_1',name:md.name,size:Buffer.byteLength(payload),createdTime:new Date().toISOString(),appProperties:md.appProperties};records.push({f,body:payload});return r.fulfill({json:f,headers:cors});}
if(u.searchParams.get('alt')==='media')return r.fulfill({body:records.find(x=>x.f.id===u.pathname.split('/').at(-1)).body,contentType:'application/json',headers:cors});
const q=u.searchParams.get('q');calls.push(q);assert.equal(u.searchParams.get('spaces'),'appDataFolder');return r.fulfill({json:{files:records.filter(x=>q.includes(x.f.appProperties.layout)).map(x=>x.f)},headers:cors});
});
const p=await ctx.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>console.error(e.message));await p.goto(root);await p.locator('#homeNew').click();
const menu=()=>p.locator('#projectMenu').evaluate(x=>x.open=true);
await menu();await p.locator('#projectName').fill('既存の本番現場');await p.locator('#openSurvey').click();await p.locator('#survey_E11').fill('既存の本番現場');await p.locator('#survey_N21').fill('12.6');await p.locator('#surveyClose').click();await p.locator('#surveyDialog').waitFor({state:'hidden'});
old=false;await p.reload();await p.locator('#homeContinue').click();await menu();assert.equal(await p.locator('#projectName').inputValue(),'既存の本番現場');
await p.locator('#openGuide').click();await p.locator('#guideDialog').waitFor();await p.locator('#guideToSurvey').click();await p.locator('#surveyDialog').waitFor();assert.equal(await p.locator('#survey_N21').inputValue(),'12.6');await p.locator('#surveyClose').click();await p.locator('#surveyDialog').waitFor({state:'hidden'});
await menu();await p.locator('#openHwSync').click();await p.locator('#hwSyncSetup').evaluate(x=>x.open=true);await p.locator('#hwSyncClient').fill('12345678-fixturetest.apps.googleusercontent.com');await p.locator('#hwSyncConnect').click();await p.getByText('接続先：test@example.invalid').waitFor();
await p.locator('#hwSyncList').click();await p.getByText('このアプリの控えはまだありません',{exact:false}).waitFor();assert.ok(calls.at(-1).includes('hw-field-draft-prod-1'));
await p.locator('#hwTrialTransfer summary').click();await p.locator('#hwTrialList').click();await p.getByText('架空のお試し現場',{exact:true}).waitFor();assert.ok(calls.at(-1).includes('hw-field-draft-stg-1'));
p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'この版を本番へコピー'}).click();await p.locator('#hwSync').waitFor({state:'hidden'});
await menu();await p.locator('#openGuide').click();assert.equal(await p.locator('#guideCheck_kit').inputValue(),'done');await p.locator('#guideToSurvey').click();await p.locator('#surveyDialog').waitFor();assert.equal(await p.locator('#survey_N21').inputValue(),'32.1');await p.locator('#surveyClose').click();await p.locator('#surveyDialog').waitFor({state:'hidden'});
await menu();await p.locator('#openHwSync').click();await p.locator('#hwSyncPush').click();await p.getByText('Driveに保存しました',{exact:false}).waitFor();assert.notEqual(JSON.parse(records[1].body).meta.id,'trial_fixture');assert.equal(records[0].body,body);
await p.locator('#hwSyncClose').click();await menu();await p.locator('#showSaves').click();await p.locator('.savedProjectTitle').filter({hasText:'既存の本番現場'}).first().waitFor();
console.log('PASS v1.74 production draft retained, production guide enabled, explicit staging copy has new ID, prod Drive marker unchanged');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
