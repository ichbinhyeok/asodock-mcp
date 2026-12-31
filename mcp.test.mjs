import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { lookup,tools,doctor } from './mcp.mjs';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('examples/daily-planner.json','utf8'));
const args = {appUrl:data.appUrl+'?ref=discard',country:'us',keyword:'daily planner',confirmPublic:true};
const compare = (change={},request=()=>{throw new Error('unexpected request')}) =>
  lookup({name:tools[0].name,arguments:{...args,...change}},request);
const response = result=>Response.json({id:1,jsonrpc:'2.0',result});
test('an actual stdio client discovers exactly five tools and refuses an unapproved call',async()=>{
  const client=new Client({name:'test',version:'1.0.0'});
  try {
    await client.connect(new StdioClientTransport({command:process.execPath,args:['mcp.mjs']}));
    assert.deepEqual((await client.listTools()).tools.map(t=>t.name),tools.map(t=>t.name));
    const result = await client.callTool({name:tools[0].name,arguments:{...args,confirmPublic:false}});
    assert.ok(result.isError); assert.match(result.content[0].text,/No lookup/);
  }finally { await client.close(); }
});
test('refuse extra and invalid input without sending it',async()=>{
  let calls=0;
  for (const change of [{draft:'secret'},{country:'USA'},{appUrl:'https://other.example/app/id123'},
    {confirmPublic:'yes'},{keyword:'two\nlines'}]) {
    assert.ok((await compare(change,()=>calls++)).isError);
  }
  assert.equal(calls,0);
});
test('one scope in, unedited structured result out',async()=>{
  const result = await compare({},async(url,options)=>{
    assert.equal(url,'https://asodock.com/mcp/public');
    assert.deepEqual(JSON.parse(options.body).params.arguments,{appUrl:data.appUrl,country:'US',keyword:'daily planner'});
    return response({structuredContent:data,content:[{type:'text',text:JSON.stringify(data)}]});
  });
  assert.deepEqual(result.structuredContent,data);
  assert.ok(!result.isError);
});
test('retry hint, scope mismatch and bad evidence stay errors',async()=>{
  const limit=await compare({},async()=>new Response('',{status:429,headers:{'Retry-After':'73'}}));
  assert.ok(limit.isError);assert.match(limit.content[0].text,/73/);
  for(const invalid of [{...data,id:'111'}, {...data,country:'CA'}, {...data,observations:[{...data.observations[0],rank:11}]}])
    assert.ok((await compare({},async()=>response({structuredContent:invalid,content:[]}))).isError);
});
test('doctor is read-only discovery, with no app or query',async()=>{
  const result=await doctor(async(url,options)=>{
    assert.equal(JSON.parse(options.body).method,'tools/list');
    assert.deepEqual(JSON.parse(options.body).params,{});
    return response({tools});
  });
  assert.equal(result.rankRequests,0);
});
test('search shares only the store, query and country',async()=>{
  const scope={store:'android',country:'US',keyword:'private calendar'};
  const r=await lookup({name:tools[1].name,arguments:{...scope,confirmPublic:true}},async(url,options)=>{
    assert.deepEqual(JSON.parse(options.body).params.arguments,scope);
    return response({structuredContent:{...scope,source:'Google Play web',leaders:[{id:'org.example.calendar',rank:1}],checkedAt:'2026-12-28T03:00:00Z',observedDepth:10},content:[]});
  });
  assert.ok(!r.isError);
});
test('saved scope checks reject invalid input without a request',async()=>{
 let calls=0;
 const bad=async(i,args)=>assert.equal((await lookup({name:tools[i].name,arguments:args},()=>{calls++})).isError,true);
 const args={store:'ios',appId:'1499198946',country:'US',confirmPublic:true};
 for(const extra of [{appId:'org.foo'},{store:'android'},{confirmPublic:false},{country:'GB'},{appId:'https://example.org'},{token:'private'}])
   await bad(2,{...args,...extra});
 await bad(3,{keyword:' a',country:'US',confirmPublic:true});
 assert.equal(calls,0);
 assert.equal(tools.length,5);
});
const readSample=async(i,argumentsIn,output)=>lookup({name:tools[i].name,arguments:{...argumentsIn,confirmPublic:true}},async(url,init)=>{
 assert.deepEqual(JSON.parse(init.body).params.arguments,argumentsIn);
 return response({structuredContent:output});
});
test('saved evidence requires the exact app, dated source and a matching checker link',async()=>{
 const input={store:'ios',appId:'1499198946',country:'US'};
 const term={source:'Apple App Store web',keyword:'daily planner',rank:1,depth:10,checkedAt:'2026-12-29T04:47:39.372Z',
   recheckUrl:'https://asodock.com/tools/app-store-keyword-rank-checker?app=https%3A%2F%2Fapps.apple.com%2Fus%2Fapp%2Fid1499198946&country=US&keyword=daily+planner'};
 const data={...input,status:'observed',basis:'saved-sample',terms:[term]};
 assert.deepEqual((await readSample(2,input,data)).structuredContent,data);
 for(const changes of [{rank:11},{source:''},{checkedAt:null},{recheckUrl:'https://example.org'},{keyword:'calendar'}])
   assert.equal((await readSample(2,input,{...data,terms:[{...term,...changes}]})).isError,true);
 for(const changes of [{appId:'123456'},{status:'outside-sample'},{basis:'live'}])
   assert.equal((await readSample(2,input,{...data,...changes})).isError,true);
 const absent={...data,status:'outside-sample',terms:[]};
 assert.deepEqual((await readSample(2,input,absent)).structuredContent,absent);
});
test('web and catalog sources remain distinct with consistent leader evidence',async()=>{
 const input={country:'US',keyword:'chord finder'};
 const row=(source,appId)=>({source,depth:1,checkedAt:'2026-12-29T04:49:56Z',leaders:[{appId,rank:1}]});
 const data={...input,store:'ios',basis:'saved-sample',status:'observed',sameLeader:false,
   sources:[row('Apple App Store web','379856345'),row('iTunes Search','1446177109')]};
 assert.deepEqual((await readSample(3,input,data)).structuredContent,data);
 for(const changes of [{keyword:'other'},{sameLeader:true},{sources:data.sources.slice().reverse()}])
   assert.equal((await readSample(3,input,{...data,...changes})).isError,true);
});
test('saved localization preserves the exact pair and rejects invented ranks and unsafe links',async()=>{
 const input={store:'ios',country:'KR',topic:'habit tracker',appId:'1438388363'};
 const data={
   "country": "KR",
   "store": "ios",
   "topic": "habit tracker",
   "basis": "saved-sample",
   "sameLeader": false,
   "sharedTopTen": 0,
   "observations": [
     {
       "source": "Apple App Store web",
       "sourceUrl": "https://apps.apple.com/kr/iphone/search?term=habit+tracker",
       "language": "ko",
       "keyword": "habit tracker",
       "checkedAt": "2026-12-29T12:33:45.825Z",
       "depth": 12,
       "appId": "1438388363",
       "rank": 1,
       "status": "observed",
       "leaders": [
         {
           "appId": "1438388363",
           "title": "Habit Tracker",
           "rank": 1
         },
         {
           "appId": "6443918070",
           "title": "HabitKit: 습관 트래커 & 루틴 체크",
           "rank": 2
         },
         {
           "appId": "1518956326",
           "title": "마이루틴: 루틴 습관 투두 플래너・ADHD 하루 계획표",
           "rank": 3
         },
         {
           "appId": "1456241316",
           "title": "데이스탬프 - 좋은 습관, 루틴 쉽게 만들기",
           "rank": 4
         },
         {
           "appId": "6737768320",
           "title": "데일리",
           "rank": 5
         }
       ],
       "recheckUrl": "https://asodock.com/tools/app-store-keyword-rank-checker?country=KR&keyword=habit+tracker&via=mcp_localization&app=https%3A%2F%2Fapps.apple.com%2Fkr%2Fapp%2Fid1438388363"
     },
     {
       "source": "Apple App Store web",
       "sourceUrl": "https://apps.apple.com/kr/iphone/search?term=%EC%8A%B5%EA%B4%80+%EA%B4%80%EB%A6%AC",
       "language": "ko",
       "keyword": "습관 관리",
       "checkedAt": "2026-12-29T12:33:48.913Z",
       "depth": 12,
       "appId": "1438388363",
       "rank": null,
       "status": "outside-observed-depth",
       "leaders": [
         {
           "appId": "1542510906",
           "title": "오늘의목표 - 목표 습관 루틴 챌린지 관리",
           "rank": 1
         },
         {
           "appId": "6476824223",
           "title": "HelloHabit - 습관 트래커",
           "rank": 2
         },
         {
           "appId": "1638253339",
           "title": "에이헬스 - 구 머니워크, 돈이 되는 건강 습관",
           "rank": 3
         },
         {
           "appId": "6463494452",
           "title": "마이턴: 보드게임 같은 루틴관리, 습관, 투두",
           "rank": 4
         },
         {
           "appId": "1514915737",
           "title": "Awesome Habits: 습관 트래커",
           "rank": 5
         }
       ],
       "recheckUrl": "https://asodock.com/tools/app-store-keyword-rank-checker?country=KR&keyword=%EC%8A%B5%EA%B4%80+%EA%B4%80%EB%A6%AC&via=mcp_localization&app=https%3A%2F%2Fapps.apple.com%2Fkr%2Fapp%2Fid1438388363"
     }
   ],
   "report": "https://asodock.com/guides/markets/south-korea-keyword-localization",
   "limitation": "Two historical web searches for related wording. Missing IDs are outside the checked depth. This comparison does not measure demand or the effect of an edit."
 };
 assert.deepEqual((await readSample(4,input,data)).structuredContent,data);
 for(const change of [{topic:'x'},{country:'US'},{appId:'org.app'},{confirmPublic:false},{confirmPublic:'true'},{keyword:'x'}]){
   let calls=0;
   const result=await lookup({name:tools[4].name,arguments:{...input,confirmPublic:true,...change}},()=>{calls++});
   assert.equal(result.isError,true);assert.equal(calls,0);
 }
 for(const change of [{sourceUrl:'https://example.com'},{keyword:'x'},{depth:1},{rank:0},{rank:2,status:'observed'},{language:'ja'},{recheckUrl:'https://example.com'}]){
   const bad=structuredClone(data);Object.assign(bad.observations[1],change);
   assert.equal((await readSample(4,input,bad)).isError,true);
 }
 for(const change of [{basis:'live'},{sharedTopTen:11},{sameLeader:true},{observations:data.observations.slice().reverse()}])
   assert.equal((await readSample(4,input,{...data,...change})).isError,true);
 delete input.appId;
 for(const r of data.observations){
   delete r.rank;delete r.status;delete r.appId;r.recheckUrl=r.recheckUrl.split('&app=')[0];
 }
 assert.deepEqual((await readSample(4,input,data)).structuredContent,data);
});
test('Google Play may report de for a request with hl=de-DE',async()=>{
 const input={store:'android',topic:'habit tracker',country:'DE'};
 const observations=['habit tracker','Gewohnheitstracker'].map(keyword=>({
   language:'de',keyword,depth:12,source:'Google Play web · de-DE',checkedAt:'2026-12-29T12:33:00Z',
   sourceUrl:'https://play.google.com/store/search?'+new URLSearchParams({q:keyword,c:'apps',hl:'de-DE',gl:'DE'}),
   recheckUrl:'https://asodock.com/tools/google-play-keyword-rank-checker?'+new URLSearchParams({country:'DE',keyword,via:'mcp_localization'}),
   leaders:Array.from({length:5},(_,i)=>({rank:i+1,appId:'org.example.app'+i,title:'App '+i}))
 }));
 const data={...input,observations,basis:'saved-sample',sharedTopTen:7,sameLeader:true,
  report:'https://asodock.com/guides/markets/germany-keyword-localization'};
 assert.deepEqual((await readSample(4,input,data)).structuredContent,data);
 observations[0].sourceUrl=observations[0].sourceUrl.replace('de-DE','de-AT');
 assert.equal((await readSample(4,input,data)).isError,true);
});

test('link-only input sends one canonical URL and requires evidence for inferred phrases',async()=>{
  const discovery={candidates:[{keyword:data.observations[0].keyword,field:'title',evidence:'Daily Planner'}]};
  const send=async(url,options)=>{
    assert.deepEqual(JSON.parse(options.body).params.arguments,{appUrl:data.appUrl,country:'US'});
    return response({structuredContent:{...data,discovery}});
  };
  const input={name:tools[0].name,arguments:{appUrl:args.appUrl,confirmPublic:true}};
  assert.ok(!(await lookup(input,send)).isError);
  discovery.candidates[0].evidence='';
  assert.ok((await lookup(input,send)).isError);
});

test('reject crossed observation rows, stale approvals and changed retry scopes without dropping a valid retry',async()=>{
  let calls=0;
  const notBefore = new Date(Date.now()+90_000).toISOString();
  const resume = {notBefore,tool:tools[0].name,arguments:{appUrl:data.appUrl,country:'US',keyword:'daily planner',continuation:'retry'}};
  const deferred = {...data,observations:[{...data.observations[0],rank:null,dataStatus:'deferred'}],resume};
  const stub=payload=>async (url,opts)=>{
    calls++;
    assert.equal(Object.hasOwn(JSON.parse(opts.body).params.arguments,'notBefore'),false);
    return response({structuredContent:payload,content:[]});
  };
  const premature=await compare({continuation:'retry',notBefore},stub(data));
  assert.ok(premature.isError);
  assert.equal(calls,0);
  const retry=await compare({continuation:'retry',notBefore:'2020-01-01T00:00:00Z'},stub(data));
  assert.equal(retry.structuredContent.id,data.id);
  const valid=await compare({},stub(deferred));
  assert.deepEqual(valid.structuredContent.resume,resume);
  for(const extra of [{country:'CA'},{id:'999999'},{store:'android'}]){
    const crossed=await compare({},stub({...data,observations:[{...data.observations[0],...extra}]}));
    assert.ok(crossed.isError && !crossed.structuredContent);
  }
  for(const extra of [{country:'CA'},{keyword:'private'},{token:'secret'},{appUrl:'https://example.org'}]){
    const crossed=await compare({},stub({...deferred,resume:{...resume,arguments:{...resume.arguments,...extra}}}));
    assert.ok(crossed.isError && !crossed.structuredContent);
  }
});

test('only validated retained evidence survives a deferred check',async()=>{
  const prior=data.observations[0];
  const payload=retained=>async()=>response({structuredContent:{...data,observations:[{...prior,rank:null,dataStatus:'deferred',fallback:'retained',retained}]}});
  assert.equal((await compare({},payload(prior))).structuredContent.observations[0].retained.rank,1);
  for(const extra of [{country:'KR'},{id:'7777777'},{keyword:'other'},{observedDepth:0}]){
    assert.equal((await compare({},payload({...prior,...extra}))).structuredContent,undefined);
  }
});
test('an explicit Play language is canonicalized, scoped and checked',async()=>{
  const appUrl='https://play.google.com/store/apps/details?id=org.example.test&gl=BR&hl=pt_BR&ref=omit';
  const reply=locale=>async (url,opts)=>{
    assert.equal(JSON.parse(opts.body).params.arguments.appUrl,'https://play.google.com/store/apps/details?id=org.example.test&gl=BR&hl=pt-BR');
    const scope={store:'android',id:'org.example.test',country:'BR'};
    return response({structuredContent:{...scope,observations:[{...data.observations[0],...scope,locale,appUrl}]}});
  };
  assert.ok((await compare({appUrl,country:'BR'},reply('pt-BR'))).structuredContent);
  assert.ok((await compare({appUrl,country:'BR'},reply('en-US'))).isError);
});
