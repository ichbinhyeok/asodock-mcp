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
test('an actual stdio client discovers exactly two tools and refuses an unapproved call',async()=>{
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
    return response({structuredContent:{...scope,source:'Google Play web',leaders:[],checkedAt:'2026-12-28T03:00:00Z',observedDepth:10},content:[]});
  });
  assert.ok(!r.isError);
});
