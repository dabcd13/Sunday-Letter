import {modelSettings,generate} from './ai.mjs';
import http from 'node:http';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
const check=(ok,code,msg)=>{if(!ok)throw Object.assign(Error(msg),{code})};
const str=(x,max)=>typeof x==='string'&&x.length<=max;
const photo=x=>x===''||str(x,6500000)&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x);
const sound=x=>x===''||str(x,5500000)&&/^data:audio\/[a-zA-Z0-9.+-]+;base64,[a-zA-Z0-9+/=]+$/.test(x);
function story(s){return s&&str(s.id,80)&&str(s.title,120)&&s.title.trim()&&str(s.author,80)&&s.author.trim()&&str(s.text,8000)&&photo(s.photo)&&sound(s.audio)}
function validBoard(b){return b===undefined||b&&str(b.title,120)&&Array.isArray(b.scenes)&&b.scenes.length>0&&b.scenes.length<=6&&b.scenes.every(s=>s&&str(s.storyId,80)&&str(s.heading,120)&&str(s.caption,600))}
function issue(i){return i&&str(i.id,80)&&str(i.title,100)&&str(i.family,80)&&str(i.intro,1500)&&/^20\d\d-(0[1-9]|1[0-2])$/.test(i.month)&&Array.isArray(i.stories)&&i.stories.every(story)&&validBoard(i.board)}
export function server(dir,key){
 let queue=Promise.resolve();
 async function state(){try{return JSON.parse(await readFile(join(dir,'family.json'),'utf8'))}catch(e){if(e.code==='ENOENT')return {revision:0,issues:[],links:[]};throw e}}
 function change(action){const job=queue.then(async()=>{const s=await state(),result=action(s);const data=JSON.stringify(s);check(Buffer.byteLength(data)<160000000,413,'Family storage limit reached');await mkdir(dir,{recursive:true,mode:0o700});await writeFile(join(dir,'family.tmp'),data,{mode:0o600});await rename(join(dir,'family.tmp'),join(dir,'family.json'));return result});queue=job.catch(()=>{});return job}
 return http.createServer(async(req,res)=>{
  const path=req.url,method=req.method;
  res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
  try{
   if(path==='/'&&method==='GET'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(await readFile(new URL('./web/index.html',import.meta.url)));return}
   res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
   if(method==='OPTIONS')return reply(200,{});
   const invite=path.match(/^\/api\/invite\/([0-9a-f]{40})$/);
   if(!invite){const received=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+key);check(received.length===expected.length&&timingSafeEqual(received,expected),401,'Check your editor key')}
   let body;
   if(['PUT','POST'].includes(method)){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;check(size<=(invite?12500000:60000000),413,'Request too large');chunks.push(chunk)}try{body=JSON.parse(Buffer.concat(chunks))}catch{check(false,400,'Invalid document')}}
   if(path==='/api/ai'){
    try {
     if(method==='GET'){const {provider,model}=modelSettings();return reply(200,{provider,model})}
     if(method==='POST')return reply(200,{content:await generate(body?.prompt)});
    } catch(e){return reply(422,{error:e.message})}
   }
   if(invite){
    const lookup=s=>{const l=s.links.find(x=>x.token===invite[1]);check(l,404,'This invitation has expired or was revoked');return l};
    if(method==='GET'){const l=lookup(await state());check(!l.response,410,'This invitation already has a reply');return reply(200,{kind:l.kind,payload:l.payload})}
    if(method==='POST'){check(story(body),400,'Invalid story');return reply(200,await change(s=>{const l=lookup(s);check(l.kind==='guest'&&!l.response,409,'This invitation cannot receive another reply');l.response=body;return {accepted:true}}))}
   }
   if(path==='/api/family'){
    if(method==='GET'){const {issues,revision}=await state();return reply(200,{issues,revision})}
    if(method==='PUT'){check(Array.isArray(body?.issues)&&body.issues.every(issue),400,'Invalid issue');return reply(200,await change(s=>{check(s.revision===body.revision,409,'Server drafts changed. Export local keepsakes before downloading the newer copy.');s.issues=body.issues;return {revision:++s.revision}}))}
   }
   if(path==='/api/links'){
    if(method==='GET')return reply(200,{links:(await state()).links.map(({payload,...l})=>l)});
    if(method==='POST'){check(str(body?.issue,80)&&(body.kind==='read'?issue(body.payload):body.kind==='guest'&&str(body.payload?.prompt,200)&&photo(body.payload?.photo)),400,'Invalid invitation');return reply(201,await change(s=>{const token=randomBytes(20).toString('hex');s.links.push({token,issue:body.issue,kind:body.kind,payload:body.payload});return {token}}))}
   }
   const revoke=path.match(/^\/api\/links\/([a-f0-9]{40})$/);
   if(revoke&&method==='DELETE')return reply(200,await change(s=>{s.links=s.links.filter(x=>x.token!==revoke[1]);return {revoked:true}}));
   reply(404,{error:'Unknown route'});
  }catch(e){reply(typeof e.code==='number'?e.code:500,{error:typeof e.code==='number'?e.message:'Unable to access family storage'})}
 });
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){const key=process.env.FAMILY_KEY||randomBytes(24).toString('hex'),port=Number(process.env.PORT||4174),host=process.env.FAMILY_HOST||'127.0.0.1';server(resolve('.family'),key).listen(port,host,()=>console.log('Open http://'+host+':'+port+'\nPrivate editor key: '+key))}
