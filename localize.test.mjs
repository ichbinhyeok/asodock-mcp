import test from 'node:test';
import assert from 'node:assert/strict';
import {lookup} from './mcp.mjs';
const args={store:'ios',baseCountry:'US',country:'JP',topic:'a topic',localKeyword:'日本語',appId:'123456',mode:'public',confirmPublic:true};
test('three search scopes are opt-in and never send an ID or draft',async()=>{
  let calls=[];
  const run=(change={})=>lookup({name:'compare_localized_keyword_results',arguments:{...args,...change}},(url,opts)=>{
    calls.push(JSON.parse(opts.body).params);
    return Response.json({jsonrpc:'2.0',id:1,result:{isError:true,structuredContent:{status:429,retryAfterSeconds:60}}});
  });
  for(const change of [{mode:undefined},{confirmPublic:false},{topic:''},{draft:'private'},{mode:'saved'}])
    assert.ok((await run(change)).isError);
  assert.equal(calls.length,0);
  const data=(await run()).structuredContent;
  assert.deepEqual(calls,[{name:'search_public_keyword_ranks',arguments:{store:'ios',country:'US',keyword:'a topic',resultLimit:30}}]);
  assert.equal(data.status,'partial');
  assert.equal(data.observations[0].retryAfterSeconds,60);
  assert.equal(data.phrases.sharedTopTen,null);
});
test('standalone search validates the return limit and leaves empty results unobserved',async()=>{
  let count=0;
  const run=resultLimit=>lookup({name:'search_public_keyword_ranks',arguments:{store:'ios',country:'JP',keyword:'日本語',resultLimit,confirmPublic:true}},(url,opts)=>{
    count++;
    assert.equal(JSON.parse(opts.body).params.arguments.resultLimit,30);
    return Response.json({jsonrpc:'2.0',id:1,result:{structuredContent:{store:'ios',country:'JP',keyword:'日本語',leaders:[],observedDepth:0}}});
  });
  for(const limit of [0,31,30])assert.ok((await run(limit)).isError);
  assert.equal(count,1);
});
