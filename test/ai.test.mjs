import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,modelSettings} from '../ai.mjs';
test('local and hosted adapters use configured destination and matching response format',async()=>{
 for(const remote of [false,true]){
  const env={FAMILY_AI_MODEL:'demo',FAMILY_AI_KEY:'test',...(remote?{FAMILY_AI_URL:'https://example.org/v1/chat/completions'}:{})};
  const output=await generate('Test brief',env,async(url,opts)=>{
   assert.equal(url.hostname,remote?'example.org':'127.0.0.1');
   assert.equal(opts.headers.Authorization,remote?'Bearer test':undefined);
   assert.deepEqual(JSON.parse(opts.body).messages,[{role:'user',content:'Test brief'}]);
   return Response.json(remote?{choices:[{message:{content:'ok'}}]}:{message:{content:'ok'}})
  });assert.equal(output,'ok')
 }
 assert.throws(()=>modelSettings({}),/No model/);
 await assert.rejects(generate('test',{FAMILY_AI_MODEL:'m',FAMILY_AI_URL:'http://example.org'}),/HTTPS/);
});
