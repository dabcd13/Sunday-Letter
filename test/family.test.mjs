import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {server} from '../server.mjs';
test('private drafts, stale revision, guest approval boundary and revocation',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'sunday-')),app=server(dir,'editor');
 await new Promise(ok=>app.listen(0,'127.0.0.1',ok));
 const root='http://127.0.0.1:'+app.address().port;
 const req=(path,method='GET',body,auth=true)=>fetch(root+path,{method,headers:auth?{Authorization:'Bearer editor'}:{},body:body?JSON.stringify(body):undefined});
 const draft={id:'issue',month:'2026-12',family:'Test',title:'December',intro:'',stories:[]};
 try{
 assert.equal((await req('/api/family','GET',null,false)).status,401);
 assert.equal((await req('/api/family','PUT',{issues:[draft],revision:0})).status,200);
 assert.equal((await req('/api/family','PUT',{issues:[],revision:0})).status,409);
 const {token}=await (await req('/api/links','POST',{issue:'issue',kind:'guest',payload:{prompt:'Tell us a story',photo:''}})).json();
 const path='/api/invite/'+token;
 const reply={id:'s',title:'Morning',author:'Gran',text:'Coffee.',photo:'',audio:''};
 assert.equal((await req(path,'GET',null,false)).status,200);
 assert.equal((await req(path,'POST',reply,false)).status,200);
 assert.equal((await req(path,'POST',reply,false)).status,409);
 assert.equal((await (await req('/api/family')).json()).issues[0].stories.length,0);
 assert.equal((await (await req('/api/links')).json()).links[0].response.title,'Morning');
 const reader=await (await req('/api/links','POST',{issue:'issue',kind:'read',payload:draft})).json();
 assert.equal((await req('/api/invite/'+reader.token,'POST',reply,false)).status,409);
 assert.equal((await req('/api/links/'+reader.token,'DELETE')).status,200);
 assert.equal((await req('/api/invite/'+reader.token,'GET',null,false)).status,404);
 }finally{await new Promise(ok=>app.close(ok));await rm(dir,{recursive:true,force:true})}
});
