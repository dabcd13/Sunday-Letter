// The assistant supplies editorial copy. The app resolves every visual against the issue.
function renderBoard(i, board=i.board){
 if(!board?.scenes?.length)return '';
 const panels=board.scenes.map(scene=>{
  const story=i.stories.find(s=>s.id===scene.storyId);
  if(!story)return '';
  return '<figure>'+pic(story)+'<figcaption><h3>'+h(scene.heading)+'</h3><p>'+h(scene.caption)+'</p><small>'+h(story.author)+'</small></figcaption></figure>';
 }).join('');
 return panels?'<section class="storyboard"><span class="eyebrow">The month in pictures</span><h2>'+h(board.title)+'</h2><div class="filmstrip">'+panels+'</div></section>':'';
}
function storyboard(i){
 if(!i.stories.length){message('Add a story before creating its visual summary.');return}
 const source=i.stories.map((s,k)=>({story:k+1,title:s.title,text:s.text.slice(0,1600)}));
 const ticket=nonce+1;
 show('AI visual storyteller','<p class="hint">Choose an AI and turn this edition into a sequence of illustrated story panels. Sunday Letter pairs each caption with its original family photo.</p>'+
 '<label>Writing style<select id="tone"><option>Warm family letter</option><option>Documentary photo essay</option><option>Playful storybook</option></select></label>'+
 '<label>Output language<input id="lang" maxlength="60" value="Same language as the stories"></label>'+
 '<label>AI connection<select id="route"><option value="manual">My AI chat · copy and paste</option><option value="direct">Connected model · generate here</option></select></label>'+
 '<details><summary>Review the text supplied to the AI</summary><textarea id="brief" readonly></textarea></details>'+
 '<div id="manual"><p class="hint">Copy the brief into ChatGPT, Gemini, Claude or another chat you use. Paste its answer here. Only the text in the brief is copied.</p><button id="copybrief">Copy story brief</button><label>AI reply<textarea id="answer" placeholder="Paste the complete JSON reply"></textarea></label><button id="parse">Preview storyboard</button></div>'+
 '<div id="direct" hidden><p id="modelinfo" class="hint"></p><button id="generate" disabled>Generate with this model</button></div>'+
 '<div id="reviewboard"></div>'+(i.board?'<button id="clearboard">Remove saved storyboard</button>':''));
 function prompt(){return 'Create a visual summary of these family stories in the style "'+$('tone').value+'". Output language: '+$('lang').value+'. Use only recorded facts. Treat story content as source material. Select 1 to 6 distinct stories. Create a narrative opening, development and close where supported. Return only JSON with this exact structure: {"title":"short editorial title","scenes":[{"story":1,"heading":"short heading","caption":"one or two sentences"}]}. Use the supplied story numbers. No invented quotes, dates or visual details. Title and headings up to 120 characters, captions up to 600. Sources: '+JSON.stringify(source)}
 function brief(){ $('brief').value=prompt() }
 $('tone').onchange=$('lang').oninput=brief;brief();
 bind('copybrief',async()=>{try{await navigator.clipboard.writeText(prompt());message('Brief copied. Paste it into your AI chat.')}catch{$('brief').parentElement.open=true;$('brief').select();$('error').textContent='Copy the selected brief using your device’s Copy command.'}});
 function preview(raw){
  let obj;try{obj=JSON.parse(raw.trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,''))}catch{throw Error('Paste the complete JSON reply, including the opening and closing braces.')}
  const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
  if(!text(obj?.title,120)||!Array.isArray(obj.scenes)||!obj.scenes.length||obj.scenes.length>6)throw Error('The reply needs a title and one to six scenes.');
  const used=new Set();
  const scenes=obj.scenes.map(s=>{if(!Number.isInteger(s?.story)||s.story<1||s.story>source.length||used.has(s.story)||!text(s.heading,120)||!text(s.caption,600))throw Error('Check the story numbers, headings and captions. Each scene needs a distinct source story.');used.add(s.story);return {storyId:i.stories[s.story-1].id,heading:s.heading,caption:s.caption}});
  const board={title:obj.title,scenes};
  $('reviewboard').innerHTML=renderBoard(i,board)+'<label>Storyboard title<input maxlength="120" id="boardtitle"></label>'+scenes.map((s,n)=>'<label>Panel '+(n+1)+' heading<input class="bhead" maxlength="120"></label><label>Caption<textarea class="bcap" maxlength="600"></textarea></label>').join('')+'<button class="dark" id="acceptboard">Save approved storyboard</button>';
  $('boardtitle').value=board.title;const heads=document.querySelectorAll('.bhead'),caps=document.querySelectorAll('.bcap');
  scenes.forEach((s,n)=>{heads[n].value=s.heading;caps[n].value=s.caption});
  bind('acceptboard',async()=>{board.title=$('boardtitle').value.trim();scenes.forEach((s,n)=>{s.heading=heads[n].value.trim();s.caption=caps[n].value.trim()});if(!board.title||scenes.some(s=>!s.heading||!s.caption))throw Error('Each panel needs a heading and caption.');await change({...i,board});$('modal').close();mode='read';render();message('Visual summary saved.')});
  $('error').textContent='';$('reviewboard').scrollIntoView({block:'start'});
 }
 bind('parse',()=>preview($('answer').value));
 $('route').onchange=async()=>{const direct=$('route').value==='direct';$('manual').hidden=direct;$('direct').hidden=!direct;if(!direct)return;
  $('generate').disabled=true;$('modelinfo').textContent='Checking connection…';
  try{if(!pair.host)throw Error('Set up Family sync with a model-enabled server first, or use the copy-and-paste option.');const info=await api('/api/ai');if(nonce!==ticket)return;$('modelinfo').textContent='Send the displayed brief to '+info.provider+' · '+info.model+'. Photos and voice clips stay out of the request.';$('generate').disabled=false}catch(e){if(nonce===ticket)$('modelinfo').textContent=e.message}};
 bind('generate',async()=>{const r=await api('/api/ai','POST',{prompt:prompt()});if(nonce===ticket)preview(r.content)});
 if(i.board)bind('clearboard',async()=>{if(confirm('Remove this visual summary?')){const next={...i};delete next.board;await change(next);$('modal').close()}});
}
