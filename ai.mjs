// The server owner controls the destination and model. User input contains editorial text only.
export function modelSettings(env=process.env){
 if(!env.FAMILY_AI_MODEL)throw new Error('No model configured. Set FAMILY_AI_MODEL on your server or choose My AI chat.');
 const remote=env.FAMILY_AI_URL;
 return {model:env.FAMILY_AI_MODEL,provider:remote?new URL(remote).hostname:'Ollama on the family server',remote};
}
export async function generate(prompt,env=process.env,request=fetch){
 const {remote,model}=modelSettings(env);
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>85000)throw Error('The brief must be between 1 and 85,000 characters.');
 const url=remote?new URL(remote):new URL('http://127.0.0.1:11434/api/chat');
 if(remote&&url.protocol!=='https:')throw Error('Hosted model endpoints require HTTPS.');
 const headers={'Content-Type':'application/json'};
 if(remote&&env.FAMILY_AI_KEY)headers.Authorization='Bearer '+env.FAMILY_AI_KEY;
 const messages=[{role:'user',content:prompt}];
 const response=await request(url,{method:'POST',redirect:'error',headers,signal:AbortSignal.timeout(120000),body:JSON.stringify(remote?{model,messages,stream:false}:{model,messages,stream:false,format:'json'})});
 if(!response.ok)throw Error('Model returned HTTP '+response.status+'. Check the model, credentials and available quota.');
 const data=await response.json(),content=remote?data.choices?.[0]?.message?.content:data.message?.content;
 if(typeof content!=='string'||!content.trim())throw Error('The model returned an empty answer.');
 return content;
}
