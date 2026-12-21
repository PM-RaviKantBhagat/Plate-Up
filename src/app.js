{
const SB_URL='https://ctiwgbsvsuceqcvwhdmv.supabase.co';
const SB_KEY='sb_publishable_GXY8bYXlaconML1lJKxovQ_I7O9trEd';
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
const P={'arrow-left':'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>','arrow-right':'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>','chevron-right':'<path d="m9 18 6-6-6-6"/>','plus':'<path d="M5 12h14"/><path d="M12 5v14"/>','x':'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>','check':'<path d="M20 6 9 17l-5-5"/>','clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>','sparkles':'<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>','shuffle':'<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>','heart':'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>','play':'<polygon points="6 3 20 12 6 21 6 3"/>','pause':'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>','share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const CATS=[['vegetables','🥬','Fruit & veg'],['dairy_eggs','🥛','Dairy & eggs'],['proteins','🍗','Proteins'],['grains_staples','🍚','Grains & staples'],['pantry','🫙','Pantry & sauces']];
const NONVEG=new Set(['chicken','fish','beef','pork','lamb','prawns','bacon','sausage','ham','tuna','turkey','fish-sauce']);
const EGGY=new Set(['eggs','mayonnaise']);
const DIETS=[['veg','🥦','Vegetarian','No meat, fish or eggs'],['egg','🥚','Eggetarian','Vegetarian plus eggs'],['nonveg','🍗','Non-vegetarian','Everything']];
const STARTER=['onion','tomato','potato','garlic','ginger','eggs','paneer','chicken','rice','atta','pasta','bread','curd','milk','spinach','capsicum'];
const MEALS=[['breakfast','🌅','Breakfast'],['lunch','☀️','Lunch'],['dinner','🌙','Dinner']];
const mealNow=()=>{const h=new Date().getHours();return h<11?'breakfast':h<16?'lunch':'dinner'};
const mealName=m=>(MEALS.find(x=>x[0]===m)||MEALS[2])[2].toLowerCase();
const AI_ON=false; // switch on once ANTHROPIC_API_KEY is set in Supabase
const DECK_MAX=15;
const DAYS=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const root=$('#screen');
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const anonId=(()=>{let a=store.get('pu_anon',null);if(!a){a='g-'+Math.random().toString(36).slice(2,12);store.set('pu_anon',a)}return a})();
let MOODS=[],ING=[],DISHES=[],IB={},DB={},MB={},ALIAS={},dataLoaded=false,installEvt=null;
const S={screen:'boot',user:null,guest:false,prefs:{},kitchen:[],draft:[],hint:'',saveErr:'',saving:false,session:null,showHidden:false,showSkipped:false,pick:null,authMode:'in',authMsg:'',authOk:false,authBusy:false,bootErr:false,meal:mealNow(),cuisine:'all',recipe:null,ret:'home',cook:null,ob:null,ud:{},plan:null,aiBusy:false,aiMsg:'',videoResults:[],videoLoading:false,videoError:'',videoId:null};

// ---------- data ----------
async function loadData(){
  const [m,i,d,di]=await Promise.all([
    sb.from('moods').select('id,name,emoji,descriptor').order('sort_order'),
    sb.from('ingredients').select('id,name,category,aliases').order('sort_order'),
    sb.from('dishes').select('id,mood_id,name,emoji,cuisine,time_min,steps,tags').order('sort_order'),
    sb.from('dish_ingredients').select('dish_id,ingredient_id')]);
  const err=m.error||i.error||d.error||di.error;if(err)throw err;
  MOODS=m.data;ING=i.data;IB={};ALIAS={};
  ING.forEach(x=>{IB[x.id]=x;ALIAS[x.name.toLowerCase()]=x.id;ALIAS[x.id.replace(/-/g,' ')]=x.id;(x.aliases||[]).forEach(a=>ALIAS[a.toLowerCase()]=x.id)});
  const ord={};ING.forEach((x,n)=>ord[x.id]=n);
  const by={};di.data.forEach(r=>(by[r.dish_id]=by[r.dish_id]||[]).push(r.ingredient_id));
  DISHES=d.data.map(x=>{const ings=(by[x.id]||[]).sort((a,b)=>ord[a]-ord[b]);return{id:x.id,moodId:x.mood_id,name:x.name,emoji:x.emoji,cuisine:x.cuisine||'',time:x.time_min,steps:x.steps||[],tags:x.tags||[],ings,diet:ings.some(z=>NONVEG.has(z))?'nonveg':ings.some(z=>EGGY.has(z))?'egg':'veg'}});
  DB={};DISHES.forEach(x=>DB[x.id]=x);MB={};MOODS.forEach(x=>MB[x.id]=x);dataLoaded=true;
}
async function loadKitchen(){
  if(S.guest){S.kitchen=store.get('pu_guest_kitchen',[]).filter(k=>!k.ingredientId||IB[k.ingredientId]);return}
  const {data,error}=await sb.from('kitchen_items').select('id,ingredient_id,custom_name').order('created_at');
  if(error)throw error;
  S.kitchen=data.map(r=>({id:r.id,ingredientId:r.ingredient_id,customName:r.custom_name}));
}
async function saveKitchen(next){
  if(S.guest){S.kitchen=next.map(k=>({...k,id:k.id.startsWith('new-')?'g'+k.id.slice(3):k.id}));store.set('pu_guest_kitchen',S.kitchen);return}
  const keep=new Set(next.map(k=>k.id));
  const del=S.kitchen.filter(k=>!keep.has(k.id)).map(k=>k.id);
  const ins=next.filter(k=>k.id.startsWith('new-')).map(k=>k.ingredientId?{ingredient_id:k.ingredientId}:{custom_name:k.customName});
  if(del.length){const {error}=await sb.from('kitchen_items').delete().in('id',del);if(error)throw error}
  if(ins.length){const {error}=await sb.from('kitchen_items').insert(ins);if(error)throw error}
  await loadKitchen();
}
async function loadUD(){
  S.ud={};if(S.guest)return;
  const {data}=await sb.from('user_dishes').select('dish_id,dish_name,favorite,cooked_count,last_cooked,rating');
  (data||[]).forEach(r=>S.ud[r.dish_id]=r);
}
async function setUD(dishId,name,patch){
  if(S.guest){needAccount('save favourites and ratings');return false}
  const cur=S.ud[dishId]||{dish_id:dishId,dish_name:name,favorite:false,cooked_count:0,last_cooked:null,rating:null};
  const row={...cur,...patch,dish_id:dishId,dish_name:name,updated_at:new Date().toISOString()};
  S.ud[dishId]=row;
  const {error}=await sb.from('user_dishes').upsert(row);
  if(error){toast("Couldn't save that. Try again.");return false}
  return true;
}
function log(name,dish,meta){try{sb.rpc('log_event',{p_name:name,p_dish:dish||null,p_anon:S.user?null:anonId,p_meta:meta||null}).then(()=>{},()=>{})}catch(e){}}
window.addEventListener('error',e=>log('error',null,{m:String(e.message||'').slice(0,200),s:String(e.filename||'').slice(-60),l:e.lineno}));
window.addEventListener('unhandledrejection',e=>log('error',null,{m:String(e.reason&&e.reason.message||e.reason||'').slice(0,200)}));

// ---------- prefs ----------
const prefs=()=>S.prefs;
function loadPrefs(){
  const m=S.user&&S.user.user_metadata||{};
  S.prefs=S.guest?store.get('pu_guest_prefs',{}):{diet:m.diet,goal:m.goal,meals:m.meals,onboarded:m.onboarded};
}
async function savePrefs(p){
  S.prefs={...S.prefs,...p};
  if(S.guest){store.set('pu_guest_prefs',S.prefs);return}
  const {data}=await sb.auth.updateUser({data:p});if(data&&data.user)S.user=data.user;
}

// ---------- helpers ----------
const uid=()=>'new-'+Math.random().toString(36).slice(2,10);
const has=(list,iid)=>list.some(k=>k.ingredientId===iid);
const kname=k=>k.ingredientId?(IB[k.ingredientId]||{}).name||k.ingredientId:k.customName;
function resolve(raw){
  const t=raw.trim().toLowerCase().replace(/\s+/g,' ');if(!t)return null;
  for(const c of [t,t.replace(/ies$/,'y'),t.replace(/es$/,''),t.replace(/s$/,'')])if(ALIAS[c])return ALIAS[c];
  return null;
}
const dietOk=d=>{const p=prefs().diet||'nonveg';return p==='nonveg'||(p==='egg'&&d.diet!=='nonveg')||(p==='veg'&&d.diet==='veg')};
const inMood=(d,m)=>d.moodId===m||d.tags.includes(m);
function match(d,list){const have=d.ings.filter(i=>has(list,i));return{have:have.length,total:d.ings.length,ratio:d.ings.length?have.length/d.ings.length:0,missing:d.ings.filter(i=>!has(list,i)).map(i=>(IB[i]||{name:i}).name.toLowerCase())}}
const mealOk=(d,meal)=>meal==='breakfast'?d.tags.includes('breakfast'):!d.tags.includes('bfonly');
function pool(moodId,meal){meal=meal||S.meal;const base=DISHES.filter(d=>dietOk(d)&&mealOk(d,meal)),m=base.filter(d=>inMood(d,moodId));return meal==='breakfast'&&m.length<4?base:m}
function lineup(moodId){
  const ds=pool(moodId).filter(d=>S.cuisine==='all'||d.cuisine===S.cuisine).map((d,i)=>({d,m:match(d,S.kitchen),i}));
  if(!S.kitchen.length)return{visible:ds,hidden:[]};
  ds.sort((a,b)=>b.m.ratio-a.m.ratio||b.m.have-a.m.have||a.i-b.i);
  return{visible:ds.filter(x=>x.m.ratio>=.5),hidden:ds.filter(x=>x.m.ratio<.5)};
}
const rows=()=>S.session?S.session.rows:[];
const pending=()=>rows().filter(r=>r.decision===null);
const by=d=>rows().filter(r=>r.decision===d);
const firstName=()=>{const m=S.user&&S.user.user_metadata||{};return String(m.full_name||m.name||'').trim().split(/\s+/)[0]||''};
const dishFor=r=>r.dishId?DB[r.dishId]:null;
const nameFor=r=>r.customName??dishFor(r)?.name??'';
function addRow(dishId,customName){S.session.rows.push({id:uid(),dishId,customName,position:S.session.rows.length,decision:null})}
function rebuildRows(){const custom=S.session.rows.filter(r=>!r.dishId);S.session.rows=[];const L=lineup(S.session.moodId);(S.showHidden?[...L.visible,...L.hidden]:L.visible).forEach(x=>addRow(x.d.id,null));custom.forEach(r=>{r.position=S.session.rows.length;S.session.rows.push(r)})}
function badge(r,verbose){const d=dishFor(r);if(!d)return'<span class="badge yours">Yours</span>';if(!S.kitchen.length)return'';const m=match(d,S.kitchen);return`<span class="badge ${m.ratio===1?'full':'partial'}">${verbose?`You have ${m.have} of ${m.total}`:`${m.have}/${m.total}${m.ratio===1?' ✓':''}`}</span>`}
function ingChips(d,onlyOwned){if(!d)return'<span class="custom-note">A little something of your own.</span>';return`<div class="chips">${d.ings.filter(i=>!onlyOwned||has(S.kitchen,i)).map(i=>{const o=has(S.kitchen,i);return`<span class="ingredient ${o?'owned':'missing'}">${esc((IB[i]||{name:i}).name)}${o?' ✓':''}</span>`}).join('')}</div>`}
const back=(title,act)=>`<header class="screen-header"><button class="icon-button" aria-label="Back" data-act="${act}">${ic('arrow-left')}</button><span>${title}</span><span class="header-spacer"></span></header>`;
const moodChip=()=>{const m=MB[S.session.moodId],ml=MEALS.find(x=>x[0]===S.meal);return`<span class="mood-chip ${esc(m.id)}">${esc(m.emoji)} ${esc(m.name)}</span> <span class="mood-chip" style="background:var(--card);border:1px solid var(--border)">${ml[1]} ${ml[2]}</span>`};
const yt=name=>'https://www.youtube.com/results?search_query='+encodeURIComponent(name+' recipe');
const mins=t=>t?(t>=60?`${Math.floor(t/60)} h${t%60?' '+t%60+' min':''}`:`${t} min`):'';
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const COPY='<p class="copyright">© 2026 <a href="https://www.linkedin.com/in/ravikantbhagat/" target="_blank" rel="noopener noreferrer">Ravi Kant Bhagat</a> · <a href="https://firstbeamlabs.online/" target="_blank" rel="noopener noreferrer">Firstbeam Labs</a>.<br>All rights reserved. <a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a></p>';
const TERMS_V=1;
const LEGAL=`<a href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a> and <a href="/terms.html" target="_blank" rel="noopener">Terms</a>`;
const hasConsent=u=>{const m=u&&u.user_metadata||{};return m.adult===true&&Number(m.terms_v)>=TERMS_V};
const dock=h=>`<div class="dock">${h}</div>`;
let toastT;function toast(msg){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;document.querySelectorAll('.toast').forEach(x=>x.remove());document.body.appendChild(t);clearTimeout(toastT);toastT=setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),200)},2600)}
function needAccount(what){toast(`Create a free account to ${what}.`)}
function parseTimer(s){const h=s.match(/(\d+(?:\.\d+)?|½|1½)\s*(?:to\s*\d+\s*)?hours?/i);if(h){const v=h[1]==='½'?.5:h[1]==='1½'?1.5:parseFloat(h[1]);return Math.round(v*60)}const m=s.match(/(\d+)\s*(?:to\s*(\d+)\s*)?(?:minutes?|mins?)\b/i);return m?parseInt(m[2]||m[1],10):0}


// ---------- recipe helpers ----------
const escRe=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function recIngs(r){if(r.dish)return r.dish.ings.map(i=>{const x=IB[i]||{name:i,aliases:[]};return{id:i,name:x.name,terms:[x.name,...(x.aliases||[])].map(t=>t.toLowerCase()),have:has(S.kitchen,i)}});
  if(r.ai)return[...r.ai.uses.map(n=>({name:n,have:true})),...r.ai.also_need.map(n=>({name:n,have:false}))].map(x=>({...x,terms:[x.name.toLowerCase()]}));return[]}
function mentions(t,x){const l=t.toLowerCase();return x.terms.some(w=>w.length>2&&new RegExp(`\\b${escRe(w)}(e?s)?\\b`).test(l))}
const TIME_RE=/\b(?:about |around )?\d+(?:\.\d+)?(?:\s*(?:to|-|–)\s*\d+)?\s*(?:minutes?|mins?|hours?|hrs?|seconds?|secs?)\b/gi;
function hl(t,r){let h=esc(t);const terms=[...new Set(recIngs(r).flatMap(x=>x.terms).filter(w=>w.length>2))].sort((a,b)=>b.length-a.length);
  if(terms.length){const re=new RegExp(`\\b(${terms.map(w=>escRe(esc(w))).join('|')})(e?s)?\\b`,'gi');h=h.replace(re,'<mark class="ing">$&</mark>')}
  return h.replace(TIME_RE,'<span class="tchip">⏱ $&</span>')}
const ACTS=[[/\b(rinse|wash|drain|soak)/i,'💧'],[/\b(blend|grind|pur[eé]e|mash)/i,'🌀'],[/\b(chop|slice|dice|grate|cut|mince|peel)/i,'🔪'],[/\b(bake|roast|grill|toast|oven)/i,'♨️'],[/\b(boil|simmer|pressure|steam|poach)/i,'🫕'],[/\b(fry|saut[eé]|temper|heat|warm|sear|cook|brown|melt|bubble)/i,'🍳'],[/\b(add|season|pour|build|layer|assemble|fill|stuff|slide|roll|wrap|coat|dip)/i,'🥣'],[/\b(whisk|mix|stir|knead|combine|beat|toss|fold|spread)/i,'🥄'],[/\b(marinate|(?<!the )rest\b|set aside|chill|refrigerate|leave)/i,'⏳'],[/\b(serve|garnish|finish|top|sprinkle|plate)/i,'✨']];
function actIcon(t){let best=null,bi=1e9;for(const[re,e]of ACTS){const m=t.match(re);if(m&&m.index<bi){bi=m.index;best=e}}return best||'👩‍🍳'}
function level(r){const n=(r.dish?r.dish.steps:r.ai?r.ai.steps:[]).length,t=r.time||0;return t>45||n>=6?['🔥','Involved']:t<=20&&n<=4?['🌱','Easy']:['👍','Medium']}
let speakOk='speechSynthesis' in window;
function say(t){if(!speakOk)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-IN';u.rate=.95;speechSynthesis.speak(u)}catch(e){}}
function cookAfter(){const c=S.cook;if(!c||c.done)return;const steps=S.recipe.dish?S.recipe.dish.steps:S.recipe.ai.steps;
  if(c.voice&&c.spoke!==c.i){c.spoke=c.i;say(c.i<0?'Gather your ingredients. '+recIngs(S.recipe).map(x=>x.name).join(', '):`Step ${c.i+1}. ${steps[c.i]}`)}
  const st=$('.ck-stage');if(!st)return;let sx=null,sy=0;
  st.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;sx=e.clientX;sy=e.clientY});
  st.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.3){const b=$(`[data-act=${dx<0?'cooknext':'cookprev'}]`);b&&b.click()}});
}
// ---------- views ----------
const V={
boot:()=>S.bootErr?`<div class="burst-emoji">🍽️</div><p class="muted-text">Couldn't load dishes. Check your connection.</p><button class="text-button" data-act="retry">Retry</button>`:`<div class="brand"><span class="brand-icon">🍽️</span> PlateUp</div><div class="skel"><i></i><i></i><i></i><i></i></div>`,
auth:()=>`<div class="brand"><span class="brand-icon">🍽️</span> PlateUp</div>
<div class="home-intro"><div class="eyebrow">BREAKFAST · LUNCH · DINNER</div><h1>What should<br>I cook today<span class="teal-text">?</span></h1><p>${S.authMode==='up'?'Create an account to save your kitchen, favourites and meal plans.':'Pick your goal. We suggest meals, what to buy, and walk you through cooking, step by step.'}</p></div>
<form class="auth-card" id="authf" novalidate>
<button type="button" class="google-btn" data-act="google" ${S.authBusy?'disabled':''}>${GLOGO} Continue with Google</button>
<p class="legal">By continuing, you confirm you're 18 or older and agree to our ${LEGAL}.</p>
<div class="or">or use email</div>
${S.authMode==='up'?'<label>Name<input id="aname" type="text" autocomplete="name" maxlength="60" required></label>':''}
<label>Email<input id="aemail" type="email" autocomplete="email" required></label>
<label>Password<input id="apass" type="password" autocomplete="${S.authMode==='up'?'new-password':'current-password'}" minlength="6" required></label>
${S.authMode==='up'?`<label class="check"><input id="aadult" type="checkbox"> <span>I'm 18 or older and I agree to the ${LEGAL}.</span></label>`:''}
<p class="auth-msg${S.authOk?' ok':''}" role="alert">${esc(S.authMsg)}</p>
<button class="primary-button" ${S.authBusy?'disabled':''}>${S.authBusy?(S.authMode==='up'?'Creating account…':'Signing in…'):(S.authMode==='up'?'Create account':'Sign in')} ${ic('arrow-right')}</button>
<button type="button" class="text-button" data-act="authmode">${S.authMode==='up'?'Already have an account? Sign in':'New here? Create an account'}</button>
</form>
<div class="or" style="margin:18px 0 12px">or</div>
<button class="guest-btn" data-act="guest">👀 Just look around first</button>
<p class="legal" style="margin-top:8px">Browsing as a guest also means you're 18+ and accept our ${LEGAL}.</p>
${COPY}`,
consent:()=>`<div class="brand"><span class="brand-icon">🍽️</span> PlateUp</div>
<div class="home-intro"><div class="eyebrow">ONE QUICK THING</div><h1>Before you<br>start cooking<span class="teal-text">.</span></h1><p>PlateUp is for adults. Please confirm and accept our policies to continue.</p></div>
<div class="auth-card"><label class="check"><input id="cadult" type="checkbox"> <span>I'm 18 or older and I agree to the ${LEGAL}.</span></label>
<p class="auth-msg" role="alert">${esc(S.authMsg)}</p>
<button class="primary-button" data-act="accept" ${S.authBusy?'disabled':''}>${S.authBusy?'Saving…':'Continue'} ${ic('arrow-right')}</button>
<button class="text-button" data-act="signout">Not now, sign out</button></div>${COPY}`,
onboard:()=>{const o=S.ob;const N=o.edit?3:4,st=Math.min(o.step,N-1);const prog=`<div class="ob-progress">${Array.from({length:N},(_,i)=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`,lbl=`STEP ${st+1} OF ${N}`;
  if(o.step===0)return`${prog}<div class="page-heading"><div class="eyebrow">${lbl}</div><h1>How do you eat?</h1><p>We'll only show dishes that fit.</p></div><div class="choice-list">${DIETS.map(([id,e,n,s])=>`<button class="choice ${o.diet===id?'on':''}" data-act="obdiet" data-id="${id}"><big>${e}</big><div><strong>${n}</strong><span>${s}</span></div></button>`).join('')}</div>`;
  if(o.step===1)return`${prog}<div class="page-heading"><div class="eyebrow">${lbl}</div><h1>What's your goal<br>right now?</h1><p>We'll suggest meals and groceries for it. You can switch any time.</p></div><div class="choice-list">${MOODS.map(m=>`<button class="choice ${esc(m.id)} ${o.goal===m.id?'on':''}" data-act="obgoal" data-id="${esc(m.id)}"><big>${esc(m.emoji)}</big><div><strong>${esc(m.name)}</strong><span>${esc(m.descriptor)}</span></div></button>`).join('')}</div>${dock(`<button class="text-button" data-act="obback">Back</button>`)}`;
  if(o.step===2)return`${prog}<div class="page-heading"><div class="eyebrow">${lbl}</div><h1>Which meals do<br>you cook at home?</h1><p>Pick all that apply.</p></div><div class="choice-list">${MEALS.map(([id,e,n])=>`<button class="choice ${o.meals.includes(id)?'on':''}" data-act="obmeal" data-id="${id}" aria-pressed="${o.meals.includes(id)}"><big>${e}</big><div><strong>${n}</strong><span>${o.meals.includes(id)?'✓ Selected':'Tap to add'}</span></div></button>`).join('')}</div>
  ${dock(`<button class="primary-button" data-act="obmeals" ${o.meals.length&&!S.saving?'':'disabled'}>${S.saving?'Saving…':`Continue ${ic('arrow-right')}`}</button><button class="text-button" data-act="obback">Back</button>`)}`;
  if(o.step===3)return`${prog}<div class="page-heading"><div class="eyebrow">${lbl}</div><h1>Got groceries<br>at home?</h1><p>Either way, we've got you.</p></div><div class="choice-list">
  <button class="choice" data-act="obplan"><big>🛒</big><div><strong>No, tell me what to buy</strong><span>A week of ${esc(MB[o.goal]?MB[o.goal].name.toLowerCase():'')} meals and a shopping list for it</span></div></button>
  <button class="choice" data-act="obhave"><big>🧊</big><div><strong>Yes, show me what I can cook</strong><span>Tap what's in your kitchen</span></div></button></div>
  ${dock(`<button class="text-button" data-act="obback">Back</button>`)}`;
  return`${prog}<div class="page-heading"><div class="eyebrow">${lbl}</div><h1>What's in your<br>kitchen?</h1><p>Tap a few, or add ingredients below to improve your matches.</p></div><div class="chips">${STARTER.filter(i=>IB[i]&&(o.diet==='nonveg'||!NONVEG.has(i))&&!(o.diet==='veg'&&EGGY.has(i))).map(i=>{const on=has(S.draft,i);return`<button class="ingredient toggle ${on?'owned':'off'}" aria-pressed="${on}" data-act="toggle" data-id="${esc(i)}">${on?'✓ ':''}${esc(IB[i].name)}</button>`}).join('')}</div>
  <div class="section-label" style="margin-top:24px"><h2>Add more ingredients</h2></div><div class="input-box"><input id="obaddin" type="text" aria-label="Add more ingredients" placeholder="e.g. mushrooms, lentils, carrots"><button class="add-button" aria-label="Add ingredients" data-act="obaddings">${ic('plus')}</button></div><p class="muted-text" style="margin:8px 0 0">Separate multiple ingredients with commas. Ingredients in PlateUp's list improve recipe matching.</p>${S.hint?`<p class="hint" role="status">${esc(S.hint)}</p>`:''}<div class="chips selected-chips">${S.draft.filter(k=>!k.ingredientId).map(k=>`<button class="ingredient owned removable" data-act="rm" data-id="${esc(k.id)}" aria-label="Remove ${esc(kname(k))}">${esc(kname(k))}${ic('x')}</button>`).join('')}</div>
  ${dock(`<button class="primary-button" data-act="obdone" ${S.saving?'disabled':''}>${S.saving?'Saving…':`Show me meals ${ic('arrow-right')}`}</button><button class="text-button" data-act="obback">Back</button>`)}`},
home:()=>{const k=S.kitchen,dl=DIETS.find(x=>x[0]===(prefs().diet||'nonveg'));return`<div class="brand"><span class="brand-icon">🍽️</span> PlateUp <button class="diet-pill" data-act="prefs" aria-label="Change diet and goal">${dl[1]} ${dl[2].split('-')[0]}</button>${S.guest?'<button class="signout" data-act="signin">Sign in</button>':'<button class="signout" data-act="signout">Sign out</button>'}</div>
<div class="home-intro"><div class="eyebrow">${firstName()?esc('HI '+firstName().toUpperCase()+' · '):''}LESS THINKING. MORE EATING.</div><h1>What's for<br>${mealName(S.meal)}<span class="teal-text">?</span></h1><p>Pick a meal and a mood. We'll match it to your kitchen.</p></div>
<div class="seg" style="grid-template-columns:1fr 1fr 1fr;margin:-8px 0 18px" role="group" aria-label="Meal">${MEALS.map(([id,e,n])=>`<button class="${S.meal===id?'on':''}" data-act="meal" data-id="${id}">${e} ${n}</button>`).join('')}</div>
${S.guest?`<div class="guest-banner">👀 <span>You're browsing as a guest. Your kitchen is saved on this device only.</span><button data-act="signin">Sign up</button></div>`:''}
<button class="kitchen-card" data-act="edit" style="margin-top:${S.guest?14:0}px"><div class="kitchen-card-heading"><span><span class="kitchen-emoji">🧊</span> ${k.length?`Your kitchen · ${k.length} item${k.length===1?'':'s'}`:'Your kitchen is empty'}</span><span class="edit-link">${k.length?'Edit':ic('plus')}</span></div>${k.length?`<div class="chips kitchen-preview">${k.slice(0,4).map(x=>`<span class="ingredient owned">${esc(kname(x))}</span>`).join('')}${k.length>4?`<span class="ingredient extra">+${k.length-4}</span>`:''}</div>`:`<p class="sample-note">Add what's in your kitchen for better matches</p><span class="ingredient owned">+ Add items</span>`}</button>
<div class="quick-links"><button class="quick-link" data-act="planner"><strong>🛒 Plan meals + groceries</strong><span>For your goal, a week or a month</span></button><button class="quick-link" data-act="favs"><strong>♥ Favourites</strong><span>${Object.values(S.ud).filter(r=>r.favorite).length} saved · ${Object.values(S.ud).reduce((a,r)=>a+(r.cooked_count||0),0)} cooked</span></button></div>
<div class="section-label"><h2>What are you in the mood for?</h2></div>
<div class="mood-list">${MOODS.map(m=>`<button class="mood-card ${esc(m.id)}" data-act="mood" data-id="${esc(m.id)}"><span class="mood-art">${esc(m.emoji)}</span><span class="mood-copy"><strong>${esc(m.name)}</strong><span>${esc(m.descriptor)} · ${pool(m.id).length} dishes</span></span>${ic('chevron-right')}</button>`).join('')}</div>
${installEvt?'<button class="install" data-act="install">📲 Install PlateUp on this phone</button>':''}
<div class="home-footer">${ic('sparkles')}<span>A good meal starts with what you have.</span></div><div class="home-bottom"><span>YOUR KITCHEN. YOUR CALL.</span><span>✦</span></div>${COPY}${S.guest?'':'<p class="legal"><button class="text-button danger" style="margin:0 auto;font-size:12px" data-act="delask">Delete my account</button></p>'}`},
kitchen:()=>`${back('My Kitchen','home')}<div class="page-heading"><h1>Good things<br>in your kitchen.</h1><p>Add what you bought this week, or paste your grocery list.</p></div>
<div class="input-box"><textarea id="addin" aria-label="Type an ingredient or paste your grocery list" placeholder="e.g. 1 kg potatoes, paneer, aubergine, courgette…"></textarea><button class="add-button" aria-label="Add ingredients" data-act="addings">${ic('plus')}</button></div>${S.hint?`<p class="hint" role="status">${esc(S.hint)}</p>`:''}
<div class="input-box single" style="margin-top:12px"><input id="ksearch" type="search" aria-label="Search ingredients" placeholder="🔍 Search ingredients" value="${esc(S.ksearch||'')}"></div>
<div class="selected-heading"><h2>Selected <span>· ${S.draft.length} item${S.draft.length===1?'':'s'}</span></h2></div>
<div class="chips selected-chips">${S.draft.map(k=>`<button class="ingredient owned removable" data-act="rm" data-id="${esc(k.id)}" aria-label="Remove ${esc(kname(k))}">${esc(kname(k))}${ic('x')}</button>`).join('')}${S.draft.length?'':'<p class="muted-text">Your kitchen is a fresh slate. Add a few favourites below.</p>'}</div>
${CATS.map(([c,e,n])=>{const q=(S.ksearch||'').trim().toLowerCase();const list=ING.filter(i=>i.category===c&&(!q||i.name.toLowerCase().includes(q)||(i.aliases||[]).some(a=>a.includes(q)))).sort((a,b)=>q?0:(STARTER.includes(b.id)-STARTER.includes(a.id)));return list.length?`<section class="category"><h2>${e} ${n}</h2><div class="chips">${list.map(i=>{const on=has(S.draft,i.id);return`<button class="ingredient toggle ${on?'owned':'off'}" aria-pressed="${on}" data-act="toggle" data-id="${esc(i.id)}">${on?'✓ ':''}${esc(i.name)}</button>`}).join('')}</div></section>`:''}).join('')||'<p class="muted-text" style="margin-top:16px">No ingredient by that name. Type it in the box above to add it anyway.</p>'}
<p class="pantry-note">Always assumed: salt, pepper, oil, sugar, vinegar, everyday spices, dried herbs, stock cubes, green chilli, coriander, curry leaves, mustard seeds and chilli flakes.</p>
<button class="clear-button" data-act="clear">Clear kitchen</button>
${dock(`${S.saveErr?`<p class="err" role="alert">${esc(S.saveErr)}</p>`:''}<button class="primary-button" data-act="save" ${S.saving?'disabled':''}>${S.saving?'Saving…':`Save kitchen ${ic('check')}`}</button>`)}`,
matches:()=>{const L=lineup(S.session.moodId),n=rows().length,cu=[...new Set(pool(S.session.moodId).map(d=>d.cuisine))].sort((a,b)=>pool(S.session.moodId).filter(d=>d.cuisine===b).length-pool(S.session.moodId).filter(d=>d.cuisine===a).length).slice(0,14);return`${back('Your Matches','home')}<div class="page-heading">${moodChip()}<h1>Here's what<br>you can make<span class="teal-text">.</span></h1><p>${n} ${S.kitchen.length?`dish${n===1?'':'es'}, best matches first. Tap one for the recipe.`:`dish${n===1?'':'es'}. Add your kitchen to sort them by what you have.`}</p></div>
<div class="chip-row" role="group" aria-label="Cuisine">${['all',...cu].map(c=>`<button class="fchip ${S.cuisine===c?'on':''}" data-act="cuisine" data-id="${esc(c)}">${c==='all'?'All cuisines':esc(c)}</button>`).join('')}</div>
<div class="match-list">${rows().map(r=>{const d=dishFor(r),m=d?match(d,S.kitchen):null;return`<button class="dish-row" data-act="recipe" data-id="${esc(r.dishId||'')}" data-name="${esc(nameFor(r))}"><span class="dish-emoji">${esc(d?.emoji??'🍽️')}</span><div class="dish-copy"><h3>${esc(nameFor(r))}</h3><p>${!d?'Added by you':`<span class="meta">${esc(d.cuisine)}${d.time?' · '+mins(d.time):''}</span>${S.kitchen.length?' · '+(m.missing.length?esc('Missing: '+m.missing.slice(0,3).join(', ')+(m.missing.length>3?'…':'')):'All in your kitchen'):''}`}</p></div>${badge(r)}</button>`}).join('')}</div>
${!L.visible.length?'<div class="empty-card">Nothing here is at least half in your kitchen. Show the hidden dishes, or try another cuisine.</div>':''}
${L.hidden.length?`<button class="hidden-toggle" data-act="hidden">${L.hidden.length} dish${L.hidden.length===1?'':'es'} ${S.showHidden?'shown':'hidden (you have less than half)'} <strong>· ${S.showHidden?'Hide':'Show'}</strong></button>`:''}
${AI_ON?`<div class="ai-card"><p><strong>✨ Nothing feels right?</strong> Our AI chef can invent a meal from exactly what's in your kitchen.</p>${S.aiMsg?`<p class="err" role="alert">${esc(S.aiMsg)}</p>`:''}<button class="primary-button" data-act="ai" ${S.aiBusy?'disabled':''}>${S.aiBusy?'Cooking up an idea…':'✨ Make me something'}</button></div>`:''}
<div class="add-dish-section"><h2>Have something else in mind?</h2><div class="input-box single"><input id="ownin" maxlength="60" aria-label="Add your own dish" placeholder="Add your own dish"><button class="add-button" aria-label="Add dish" data-act="own">${ic('plus')}</button></div><p class="muted-text">Your favourites deserve a spot, too.</p></div>
${dock(`<button class="primary-button" data-act="start" ${n?'':'disabled'}>Swipe your top ${Math.min(n,DECK_MAX)} ${ic('arrow-right')}</button>`)}`},
recipe:()=>{const r=S.recipe,d=r.dish,ud=S.ud[r.id]||{},m=d?match(d,S.kitchen):null;
  const steps=d?d.steps:r.ai?r.ai.steps:[];const ings=recIngs(r);const have=ings.filter(x=>x.have).length;
  return`${back(r.ai?'AI recipe':'Recipe','goback')}<div class="rx-hero">${r.ai?'<span class="ai-label">✨ MADE BY AI · CHECK BEFORE COOKING</span>':''}<div class="rx-plate"><span class="rx-emoji">${esc(r.emoji)}</span></div><div class="eyebrow">${esc((r.cuisine||'Home style').toUpperCase())}${ud.cooked_count?` · COOKED ${ud.cooked_count}×`:''}</div><h1>${esc(r.name)}</h1></div>
<div class="rx-stats">${r.time?`<div><b>⏱</b><strong>${mins(r.time)}</strong><span>Total time</span></div>`:''}<div><b>🥘</b><strong>${steps.length||'–'}</strong><span>Steps</span></div><div><b>🧺</b><strong>${ings.length||'–'}</strong><span>Ingredients</span></div><div><b>${level(r)[0]}</b><strong>${level(r)[1]}</strong><span>Level</span></div></div>
${ings.length?`<section class="rsec"><div class="rx-head"><h2>Ingredients</h2>${S.kitchen.length||r.ai?`<span class="rx-have">${have} of ${ings.length} at home</span>`:''}</div>${S.kitchen.length||r.ai?`<div class="rx-bar"><i style="width:${Math.round(have/ings.length*100)}%"></i></div>`:''}
<ul class="rx-ings">${ings.map(x=>`<li class="${x.have?'have':'need'}"><span class="rx-dot">${x.have?'✓':''}</span><span>${esc(x.name)}</span>${x.have?'':'<small>To buy</small>'}</li>`).join('')}</ul><p class="pantry-short">Plus everyday pantry basics like salt, oil and spices.</p></section>`:''}
<p class="allergy">⚠️ <span>Always check every ingredient for allergies and dietary needs before you cook.</span></p>
${steps.length?`<section class="rsec"><div class="rx-head"><h2>Method</h2><span class="rx-have">${steps.length} steps</span></div><ol class="rx-steps">${steps.map((t,i)=>`<li><span class="rx-num">${i+1}</span><div class="rx-step"><span class="rx-act">${actIcon(t)}</span><p>${hl(t,r)}</p></div></li>`).join('')}</ol></section>`:`<div class="empty-state"><big>🎬</big>We don't have written steps for this one yet. Watch a video to cook it.</div>`}
<div class="row-btns"><button class="sec-button yt" data-act="video" ${S.videoLoading?'disabled':''}>${ic('play')} ${S.videoLoading?'Finding videos…':'Watch recipe video'}</button><button class="sec-button ${ud.favorite?'on':''}" data-act="fav">${ic('heart')} ${ud.favorite?'Saved':'Save'}</button></div>
${S.videoError?'<p class="hint" role="status">'+esc(S.videoError)+'</p>':''}
${S.videoId?'<section class="rsec video-player" aria-label="Recipe video"><div class="video-head"><h2>Now playing</h2><button class="text-button" data-act="closevideo">Back to recipe</button></div><div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(S.videoId)+'?autoplay=1&rel=0" title="Recipe video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div></section>':''}
${S.videoResults.length?'<section class="rsec"><h2>Recipe videos</h2><div class="video-results">'+S.videoResults.map(v=>'<button class="video-result '+(S.videoId===v.id?'active':'')+'" data-act="playvideo" data-id="'+esc(v.id)+'"><img src="'+esc(v.thumbnail)+'" alt="" loading="lazy"><span><strong>'+esc(v.title)+'</strong><small>'+esc(v.channel)+'</small></span>'+ic('play')+'</button>').join('')+'</div><a class="report" href="'+yt(r.name)+'" target="_blank" rel="noopener">See more on YouTube ↗</a></section>':''}
<a class="report" href="mailto:ravikantbhagat997@gmail.com?subject=${encodeURIComponent('PlateUp: problem with '+r.name)}&body=${encodeURIComponent('Recipe: '+r.name+' ('+(r.id||'custom')+')\nWhat is wrong:\n')}" data-act="report">Report a problem with this recipe</a>
${dock(steps.length?`<button class="primary-button" data-act="cookstart">👩‍🍳 Start cooking <small class="pb-sub">${steps.length} steps · hands-free</small></button>`:`<button class="primary-button" data-act="video" ${S.videoLoading?'disabled':''}>${ic('play')} ${S.videoLoading?'Finding videos…':'Find a recipe video'}</button>`)}`},
cook:()=>{const c=S.cook,r=S.recipe,steps=r.dish?r.dish.steps:r.ai.steps,n=steps.length,ings=recIngs(r);
  if(c.done){const conf=c.confetti?(c.confetti=false,`<div class="confetti" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="--x:${(i*37%100)}%;--d:${(i%7)*60}ms;--r:${(i*53%360)}deg;--c:${['#136f63','#f2b84b','#e8735a','#7fb77e','#6c8fd6'][i%5]}"></i>`).join('')}</div>`):'';
    return`${conf}<div class="summary-brand">🍽️ PlateUp</div><div class="celebration"><div class="burst-emoji">${esc(r.emoji)}</div><h1>You cooked it!</h1><p>${esc(r.name)} · ${n} steps done${c.started?` in ${Math.max(1,Math.round((Date.now()-c.started)/60000))} min`:''}</p></div><p class="muted-text" style="text-align:center;margin-bottom:12px">How did it turn out?</p><div class="rate"><button data-act="rate" data-v="1" class="${c.rating===1?'on':''}" aria-label="Loved it">😋<small>Loved it</small></button><button data-act="rate" data-v="-1" class="${c.rating===-1?'on':''}" aria-label="Not great">😕<small>Not great</small></button></div><p class="muted-text" style="text-align:center">Your rating helps us suggest better meals for you.</p>${dock(`<button class="primary-button" data-act="cookfinish">Done ${ic('check')}</button>`)}`}
  const anim=c.anim?` in-${c.anim}`:'';c.anim=null;
  const seg=`<div class="ck-prog" aria-hidden="true">${ings.length?`<i class="${c.i>=0?'on':'cur'}"></i>`:''}${steps.map((_,i)=>`<i class="${i<c.i?'on':i===c.i?'cur':''}"></i>`).join('')}</div>`;
  const left=c.timer?Math.max(0,Math.ceil((c.timer.end-Date.now())/1000)):null,fmt=v=>`${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`;
  const head=`<header class="screen-header ck-header"><button class="icon-button" aria-label="Leave cook mode" data-act="cookexit">${ic('x')}</button><span>${esc(r.name)}</span><button class="icon-button ck-voice ${c.voice?'on':''}" aria-pressed="${!!c.voice}" aria-label="Read steps aloud" data-act="cookvoice">${c.voice?'🔊':'🔈'}</button></header>${seg}`;
  const pill=c.timer&&c.timer.step!==c.i?`<button class="ck-pill ${left===0?'done':''}" data-act="cookgoto" data-id="${c.timer.step}">⏱ <b id="tleft">${left===0?'Time!':fmt(left)}</b><span>Step ${c.timer.step+1} timer</span></button>`:'';
  if(c.i<0)return`${head}${pill}<div class="ck-stage${anim}"><div class="ck-card"><div class="ck-icon">🧺</div><div class="eyebrow">GET READY</div><h2 class="ck-title">Gather everything first</h2><p class="ck-sub">Tap each item as you put it on the counter.</p><ul class="ck-gather">${ings.map(x=>{const g=c.got[x.name];return`<li><button class="${g?'got':''}" data-act="cookgot" data-id="${esc(x.name)}" aria-pressed="${!!g}"><span class="rx-dot">${g?'✓':''}</span>${esc(x.name)}${x.have?'':'<small>Not in your kitchen</small>'}</button></li>`}).join('')}</ul><p class="pantry-short">Plus salt, oil and your usual spices.</p></div></div>
<div class="cook-nav ck-nav"><button class="sec-button" data-act="cookexit">${ic('arrow-left')} Recipe</button><button class="primary-button" data-act="cooknext">${Object.values(c.got).filter(Boolean).length>=ings.length?"All set, let's cook":'Start step 1'} ${ic('arrow-right')}</button></div>`;
  const s=steps[c.i],t=parseTimer(s),used=ings.filter(x=>mentions(s,x));
  const R=52,C=2*Math.PI*R,onHere=c.timer&&c.timer.step===c.i,frac=onHere?left/(c.timer.m*60):1;
  const timerUI=onHere?`<div class="ck-timer ${left===0?'done':''}" role="timer" aria-live="polite"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" class="trk"/><circle id="tring" cx="60" cy="60" r="${R}" class="arc" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C*(1-frac)).toFixed(1)}" data-c="${C.toFixed(1)}" data-total="${c.timer.m*60}"/></svg><div class="ck-tread"><b id="tleft">${left===0?'Time!':fmt(left)}</b><button class="text-button" data-act="timerstop">${left===0?'OK':'Stop'}</button></div></div>`:t?`<button class="ck-tbtn" data-act="timer" data-m="${t}">⏱ Start ${mins(t)} timer</button>`:'';
  return`${head}${pill}<div class="ck-stage${anim}"><div class="ck-card"><div class="ck-icon">${actIcon(s)}</div><div class="eyebrow">STEP ${c.i+1} OF ${n}</div><p class="ck-text">${hl(s,r)}</p>${used.length?`<div class="ck-uses"><span>You'll use</span>${used.map(x=>`<em>${esc(x.name)}</em>`).join('')}</div>`:''}${timerUI}</div>
${c.i<n-1?`<div class="ck-next"><span>Up next</span><p>${esc(steps[c.i+1])}</p></div>`:`<div class="ck-next last"><span>Last step</span><p>Almost there. Plate it up! 🍽️</p></div>`}</div>
<div class="cook-nav ck-nav"><button class="sec-button" data-act="cookprev">${ic('arrow-left')} Back</button><button class="primary-button" data-act="cooknext">${c.i===n-1?`I'm done 🎉`:`Next step ${ic('arrow-right')}`}</button></div>
<p class="deck-hint" style="margin-top:12px">Swipe to move between steps · Screen stays on</p>`},
favs:()=>{const list=Object.values(S.ud).filter(r=>r.favorite||r.cooked_count).sort((a,b)=>(b.favorite-a.favorite)||((b.cooked_count||0)-(a.cooked_count||0)));
  return`${back('Favourites','home')}<div class="page-heading"><h1>Your go-to<br>meals.</h1><p>Saved dishes and everything you've cooked.</p></div>
  ${S.guest?`<div class="empty-state"><big>♥</big>Create a free account to save favourites and track what you've cooked.<br><br><button class="primary-button" data-act="signin">Create account</button></div>`:list.length?`<div class="match-list">${list.map(u=>{const d=DB[u.dish_id];return`<button class="dish-row" data-act="recipe" data-id="${esc(d?u.dish_id:'')}" data-name="${esc(u.dish_name||'')}"><span class="dish-emoji">${esc(d?.emoji??'🍽️')}</span><div class="dish-copy"><h3>${esc(d?.name||u.dish_name)}</h3><p>${u.favorite?'♥ Saved':''}${u.favorite&&u.cooked_count?' · ':''}${u.cooked_count?`Cooked ${u.cooked_count}×`:''}${u.rating===1?' · 😋':u.rating===-1?' · 😕':''}</p></div></button>`}).join('')}</div>`:`<div class="empty-state"><big>♥</big>Nothing saved yet. Tap <strong>Save</strong> on any recipe, or finish one in Cook mode.</div>`}`},
planner:()=>{const p=S.planCfg;return`${back('Plan meals + groceries','home')}<div class="page-heading"><h1>Plan for<br>your goal.</h1><p>We'll plan your meals and build the shopping list. Items already in your kitchen are ticked off.</p></div>
<section class="rsec"><h2>Your goal</h2><div class="chip-row" style="flex-wrap:wrap">${MOODS.map(m=>`<button class="fchip ${p.goal===m.id?'on':''}" data-act="plgoal" data-id="${esc(m.id)}">${esc(m.emoji)} ${esc(m.name)}</button>`).join('')}</div></section>
<section class="rsec"><h2>Which meals?</h2><div class="chip-row" style="flex-wrap:wrap">${MEALS.map(([id,e,n])=>`<button class="fchip ${p.meals.includes(id)?'on':''}" data-act="plmeal" data-id="${id}" aria-pressed="${p.meals.includes(id)}">${e} ${n}</button>`).join('')}</div></section>
<section class="rsec"><h2>How long?</h2><div class="seg"><button class="${p.len===7?'on':''}" data-act="pllen" data-v="7">1 week</button><button class="${p.len===28?'on':''}" data-act="pllen" data-v="28">1 month</button></div></section>
<p class="muted-text" style="margin-top:14px">Diet: ${esc(DIETS.find(x=>x[0]===(prefs().diet||'nonveg'))[2])}. <button class="text-button" style="display:inline;min-height:0;padding:0" data-act="prefs">Change</button></p>
${dock(`<button class="primary-button" data-act="plmake" ${p.meals.length?'':'disabled'}>Build my plan ${ic('arrow-right')}</button>`)}`},
plan:()=>{const pl=S.plan,w=pl.week,days=pl.days.slice(w*7,w*7+7),ds=days.flatMap(d=>pl.meals.map(m=>d[m]).filter(Boolean)),list=shopList(ds);
  const groups=CATS.map(([c,e,n])=>[n,list.filter(x=>(IB[x.id]||{}).category===c)]).filter(g=>g[1].length);
  const need=list.filter(x=>!x.have).length,one=pl.meals.length===1?mealName(pl.meals[0]):'meals';
  return`${back('Your plan',S.planRet==='home'?'home':'planner')}<div class="page-heading"><span class="mood-chip ${esc(pl.goal)}">${esc(MB[pl.goal].emoji)} ${esc(MB[pl.goal].name)}</span><h1>${pl.days.length===7?'Your week':'Your month'}<br>of ${one}.</h1><p>${need} item${need===1?'':'s'} to buy${pl.days.length>7?' this week':''}. Tap a dish for its recipe.</p></div>
${pl.days.length>7?`<div class="week-tabs">${[0,1,2,3].map(i=>`<button class="fchip ${w===i?'on':''}" data-act="plweek" data-v="${i}">Week ${i+1}</button>`).join('')}</div>`:''}
<section class="summary-card later-card"><div class="summary-title"><h2>🛒 Shopping list</h2><span class="count later-count">${need} to buy</span></div>
${groups.map(([n,items])=>`<div class="shop-group"><h3>${esc(n.toUpperCase())}</h3>${items.map(x=>`<label class="shop-item ${x.have?'have':''}"><input type="checkbox" data-act="plcheck" data-id="${esc(x.id)}" ${x.have||pl.got[x.id]?'checked':''} ${x.have?'disabled':''}><span>${esc(x.name)}</span><small>${x.have?'in kitchen':`${x.n} dish${x.n===1?'':'es'}`}</small></label>`).join('')}</div>`).join('')}
<p class="pantry-short" style="margin-top:12px">Pantry basics (oil, salt, spices) not listed.</p></section>
<section class="summary-card"><div class="summary-title"><h2>${ic('clock')} Your meals</h2><button class="text-button" style="min-height:30px;padding:0" data-act="plmake">${ic('shuffle')} Reshuffle</button></div>${days.map((d,i)=>`<div class="plan-day" style="align-items:flex-start"><span class="d" style="padding-top:9px">${DAYS[i]}</span><div style="flex:1">${pl.meals.map(m=>d[m]?`<button data-act="recipe" data-id="${esc(d[m].id)}" data-ret="plan" style="width:100%">${pl.meals.length>1?`<small style="width:62px;color:var(--muted-foreground);font-weight:500">${MEALS.find(x=>x[0]===m)[2]}</small>`:''}<span>${esc(d[m].emoji)}</span>${esc(d[m].name)}</button>`:'').join('')}</div></div>`).join('')}</section>
${dock(`<button class="primary-button" data-act="plshare">${ic('share')} Share list (WhatsApp)</button><button class="text-button" data-act="plbought">✓ I bought the ticked items, add to my kitchen</button>`)}`},
deck:()=>{const all=rows(),done=all.length-pending().length,p=pending().slice(0,3);return`<header class="deck-header"><button class="icon-button" aria-label="Close swipe deck" data-act="home">${ic('x')}</button><div class="progress-wrap"><span>${Math.min(done+1,all.length)} of ${all.length}</span><div class="progress"><div style="width:${all.length?done/all.length*100:0}%"></div></div></div>${moodChip()}</header>
<div class="skip-caption">↑ Not for me</div>
<div class="deck-stack" id="deck">${p.map((r,i)=>({r,i})).reverse().map(({r,i})=>{const d=dishFor(r),top=i===0;return`<div class="swipe-card${top?' top-card':''}" style="transform:${top?'none':`translateY(${i*13}px) scale(${1-i*.05})`};z-index:${3-i}"><div class="swipe-art ${esc(S.session.moodId)}"><div class="card-badge">${badge(r,true)}</div><span class="big">${esc(d?.emoji??'🍽️')}</span>${top?'<div class="stamp tonight-stamp">YES!</div><div class="stamp later-stamp">LATER</div><div class="stamp nope-stamp">NOPE</div>':''}</div><div class="swipe-content"><div class="eyebrow">${d?esc(d.cuisine.toUpperCase())+(d.time?' · '+mins(d.time).toUpperCase():''):'ON THE MENU'}</div><h2>${esc(nameFor(r))}</h2>${ingChips(d)}${d?'':'<span class="badge yours">Yours</span>'}<p class="pantry-short">${d?'Just add your everyday pantry basics.':'Made your way. No rules here.'}</p></div></div>`}).join('')}</div>
<div class="direction-labels"><span>← Maybe later</span><span>Cook it ✓ →</span></div>
<div class="decision-buttons"><button class="round-action later-action" aria-label="Maybe later" data-act="decide" data-d="later">${ic('clock')}</button><button class="round-action skip-action" aria-label="Not for me" data-act="decide" data-d="skip">${ic('x')}</button><button class="round-action tonight-action" aria-label="Cook it" data-act="decide" data-d="tonight">${ic('check')}</button></div>
<p class="deck-hint">Swipe a little. Decide a lot.</p>`},
summary:()=>{const t=by('tonight'),l=by('later'),s=by('skip');return`<div class="summary-brand">🍽️ PlateUp</div><div class="celebration"><div class="burst-emoji">🍽️</div><span class="spark s1">✦</span><span class="spark s2">✧</span><span class="spark s3">✦</span><h1>${MEALS.find(x=>x[0]===S.meal)[2]}, decided.</h1><p>Here's how you sorted your options. Tap any dish for its recipe.</p></div>
<section class="summary-card"><div class="summary-title"><h2>${ic('check')} Your shortlist</h2><span class="count tonight-count">${t.length}</span></div>${t.map(r=>{const d=dishFor(r),m=d?match(d,S.kitchen):null;return`<button class="shortlist-row" style="width:100%;text-align:left" data-act="recipe" data-id="${esc(r.dishId||'')}" data-name="${esc(nameFor(r))}" data-ret="summary"><span class="dish-emoji">${esc(d?.emoji??'🍽️')}</span><div class="dish-copy"><h3>${esc(nameFor(r))}</h3><p class="${m&&m.missing.length?'need-text':'ready-text'}">${!d?'Your own dish':m.missing.length?esc('Need: '+m.missing.join(', ')):'Ready to cook'}</p></div>${badge(r)}</button>`}).join('')}${t.length?'':'<p class="muted-text">Nothing shortlisted yet.</p>'}</section>
<section class="summary-card later-card"><div class="summary-title"><h2>${ic('clock')} Maybe later</h2><span class="count later-count">${l.length}</span></div><div class="chips">${l.map(r=>`<span class="summary-pill later-pill">${esc(dishFor(r)?.emoji??'🍽️')} ${esc(nameFor(r))}</span>`).join('')}</div>${l.length?'':'<p class="muted-text">Nothing saved for later.</p>'}</section>
<section class="summary-card skipped-card"><div class="summary-title"><h2>${ic('x')} Not for me <span class="skip-count">· ${s.length}</span></h2>${s.length?`<button class="text-button" data-act="skipped">${S.showSkipped?'Hide':'Show'}</button>`:''}</div>${S.showSkipped&&s.length?`<div class="chips">${s.map(r=>`<span class="summary-pill skip-pill">${esc(dishFor(r)?.emoji??'🍽️')} ${esc(nameFor(r))}</span>`).join('')}</div>`:''}</section>
${dock(`<button class="primary-button" data-act="summary">${t.length>1?'🎲 Pick one for me':t.length===1?esc(`Let's cook ${nameFor(t[0])}`):'Swipe again'}</button><button class="text-button" data-act="home">Start over</button>`)}`},
pick:()=>{const r=S.pick,d=dishFor(r),miss=d?match(d,S.kitchen).missing:[];return`${back('Your pick','tosummary')}<div class="pick-label">For ${mealName(S.meal)} you're making</div><div class="pick-burst"><span class="spark s1">✦</span><span class="spark s2">✧</span><article class="pick-card">${badge(r,true)}<div class="pick-emoji">${esc(d?.emoji??'🍽️')}</div><h1>${esc(nameFor(r))}</h1>${ingChips(d,true)}</article></div>
${d?(miss.length?`<p class="grab-note">📝 <span><strong>Grab on the way:</strong> ${esc(miss.join(', '))}</span></p>`:`<p class="ready-note">${ic('check')} You've got everything you need.</p>`):''}
${dock(`<button class="primary-button" data-act="recipe" data-id="${esc(r.dishId||'')}" data-name="${esc(nameFor(r))}" data-ret="pick">👩‍🍳 See recipe &amp; cook</button>${by('tonight').length>1?`<button class="text-button" data-act="reroll">${ic('shuffle')} Reroll</button>`:''}<button class="back-summary" data-act="tosummary">Back to summary</button>`)}`},
deleteacct:()=>`${back('Delete account','home')}<div class="page-heading"><h1>Delete your<br>account?</h1><p>This permanently deletes your PlateUp account, your saved kitchen, favourites and usage details. It can't be undone.</p></div>
<div class="auth-card"><p class="auth-msg" role="alert">${esc(S.authMsg)}</p>
<button class="primary-button" style="background:var(--ant-error)" data-act="delgo" ${S.authBusy?'disabled':''}>${S.authBusy?'Deleting…':'Yes, delete my account'}</button>
<button class="text-button" data-act="home">Keep my account</button></div>`
};
let tick;
function render(){root.className=`screen screen-${S.screen}`;root.innerHTML=V[S.screen]();markJust();if(S.screen==='deck')bindDrag();if(S.screen==='cook')cookAfter();clearInterval(tick);if(S.screen==='cook'&&S.cook&&S.cook.timer)tick=setInterval(timerTick,500)}
let enterT;function go(s){S.screen=s;window.scrollTo(0,0);root.style.animation='none';void root.offsetWidth;root.style.animation='';root.dataset.enter='1';clearTimeout(enterT);enterT=setTimeout(()=>{delete root.dataset.enter},650);render()}
let obT;function obNext(n){clearTimeout(obT);obT=setTimeout(()=>{S.ob.step=n;go(S.screen)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:180)}
let justTap=null;function markJust(){if(!justTap)return;const{a,id}=justTap;justTap=null;if(root.dataset.enter)return;const el=[...root.querySelectorAll(`[data-act="${a}"]`)].find(x=>x.dataset.id===id);if(el){el.classList.remove('just');void el.offsetWidth;el.classList.add('just')}}
function home(){S.session=null;S.pick=null;S.showSkipped=false;S.aiMsg='';go('home')}
function pickOne(){const t=by('tonight').filter(r=>r!==S.pick);const pool2=t.length?t:by('tonight');S.pick=pool2[Math.floor(Math.random()*pool2.length)];go('pick')}
function openRecipe(id,name,ret){
  const d=id?DB[id]:null;
  S.recipe=d?{id,dish:d,name:d.name,emoji:d.emoji,cuisine:d.cuisine,time:d.time}:{id:'custom:'+name.toLowerCase().slice(0,60),dish:null,name,emoji:'🍽️',cuisine:'',time:null};
  S.ret=ret||S.screen;go('recipe');log('recipe_opened',d?id:null);
}

// ---------- cook mode ----------
let wake=null;
async function wakeOn(){try{if('wakeLock' in navigator)wake=await navigator.wakeLock.request('screen')}catch(e){}}
function wakeOff(){try{wake&&wake.release()}catch(e){}wake=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.screen==='cook')wakeOn()});
function beep(){try{const a=new(window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.2,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+.3);o.start(a.currentTime+t);o.stop(a.currentTime+t+.3)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}}
function timerTick(){const c=S.cook;if(!c||!c.timer)return;const left=Math.max(0,Math.ceil((c.timer.end-Date.now())/1000));const el=$('#tleft');if(left===0&&!c.timer.rang){c.timer.rang=true;beep();if(c.voice)say(`Time is up for step ${c.timer.step+1}.`);render();return}if(el&&left>0)el.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;const rg=$('#tring');if(rg)rg.style.strokeDashoffset=(rg.dataset.c*(1-left/rg.dataset.total)).toFixed(1)}

// ---------- swipe deck ----------
let busy=false;
function decide(dir){
  if(busy)return;const r=pending()[0];if(!r)return;busy=true;
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const c=$('#deck .top-card'),nx=$('#deck .swipe-card:not(.top-card):nth-last-child(2)');
  const tx={tonight:'translate(130%,30px) rotate(24deg)',later:'translate(-130%,30px) rotate(-24deg)',skip:'translate(0,-120%) rotate(-3deg)'}[dir];
  if(c){c.classList.remove('drag','snap');c.classList.add('flying');c.style.transform=tx}
  if(nx){nx.classList.remove('snap');nx.style.transform='none'}
  if(dir==='tonight')log('tonight_chosen',r.dishId);
  setTimeout(()=>{r.decision=dir;busy=false;pending().length?render():go('summary')},rm?0:240);
}
function bindDrag(){
  const c=$('#deck .top-card');if(!c)return;let sx,sy,dx=0,dy=0,on=false,lx=0,lt=0,vx=0,vy=0,ly=0;
  const nx=$('#deck .swipe-card:not(.top-card):nth-last-child(2)'),nxBase=nx?nx.style.transform:'';
  const st={r:c.querySelector('.tonight-stamp'),l:c.querySelector('.later-stamp'),u:c.querySelector('.nope-stamp')};
  const follow=p=>{if(nx)nx.style.transform=`translateY(${13*(1-p)}px) scale(${.95+.05*p})`};
  c.addEventListener('pointerdown',e=>{if(busy||on)return;on=true;sx=e.clientX;sy=e.clientY;dx=dy=vx=vy=0;lx=sx;ly=sy;lt=performance.now();c.setPointerCapture(e.pointerId);c.classList.remove('snap');c.classList.add('drag');if(nx){nx.classList.remove('snap');nx.style.transition='none'}});
  c.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-sx;dy=e.clientY-sy;const now=performance.now(),dt=Math.max(now-lt,1);vx=.8*((e.clientX-lx)/dt)+.2*vx;vy=.8*((e.clientY-ly)/dt)+.2*vy;lx=e.clientX;ly=e.clientY;lt=now;
    const ddy=dy>0?dy*.35:dy;c.style.transform=`translate(${dx}px,${ddy}px) rotate(${dx/16}deg)`;
    const pr=Math.min(Math.max(dx,0)/100,1),pl=Math.min(Math.max(-dx,0)/100,1),pu=Math.abs(dx)<80?Math.min(Math.max(-dy,0)/100,1):0;
    st.r.style.opacity=pr;st.l.style.opacity=pl;st.u.style.opacity=pu;
    st.r.style.scale=.8+.2*pr;st.l.style.scale=.8+.2*pl;st.u.style.scale=.8+.2*pu;
    follow(Math.min(Math.hypot(dx,dy)/140,1))});
  const end=()=>{if(!on)return;on=false;if(nx)nx.style.transition='';
    const fast=Math.abs(vx)>.55&&Math.abs(dx)>30,up=vy<-.55&&dy<-30&&Math.abs(dx)<80;
    if(dx>100||(fast&&dx>0))decide('tonight');else if(dx<-100||(fast&&dx<0))decide('later');else if((dy<-100&&Math.abs(dx)<80)||up)decide('skip');
    else{c.classList.remove('drag');c.classList.add('snap');c.style.transform='none';if(nx){nx.classList.add('snap');nx.style.transform=nxBase}Object.values(st).forEach(s=>{s.style.opacity=0;s.style.scale=''})}};
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
}
document.addEventListener('input',e=>{if(e.target.id==='ksearch'){S.ksearch=e.target.value;const pos=e.target.selectionStart;render();const k=$('#ksearch');if(k){k.focus();k.setSelectionRange(pos,pos)}}});
document.addEventListener('keydown',e=>{
  if(S.screen==='deck'){const k={ArrowRight:'tonight',ArrowLeft:'later',ArrowUp:'skip'}[e.key];if(k){e.preventDefault();decide(k)}}
  if(S.screen==='cook'&&!S.cook.done){if(e.key==='ArrowRight'){e.preventDefault();$('[data-act=cooknext]')&&$('[data-act=cooknext]').click()}if(e.key==='ArrowLeft'&&S.cook.i>0){e.preventDefault();$('[data-act=cookprev]').click()}}
  if(e.key==='Enter'&&!e.shiftKey&&['addin','obaddin'].includes(e.target.id)){e.preventDefault();addIngs(e.target.id)}
  if(e.key==='Enter'&&e.target.id==='ownin'){e.preventDefault();addOwn()}
});
function addIngs(inputId='addin'){
  const box=$('#'+inputId),val=box.value;
  const parts=val.split(/[\n,;]+/).map(s=>s.replace(/\b\d+(\.\d+)?\s*(kg|g|gm|gms|grams?|ml|l|litres?|liters?|lbs?|oz|pcs|pc|packets?|packs?|dozen|bunch|cans?|tins?|x)\b/gi,'').replace(/^[\s\-\*•\d.)x]+/,'').replace(/\s+/g,' ').trim().slice(0,60)).filter(Boolean);
  if(!parts.length){S.hint='Type an ingredient first, or paste a list separated by commas or new lines.';render();return}
  let added=0,custom=0;
  parts.forEach(p=>{const iid=resolve(p);
    if(iid){if(!has(S.draft,iid)){S.draft.push({id:uid(),ingredientId:iid,customName:null});added++}}
    else if(!S.draft.some(k=>k.customName&&k.customName.toLowerCase()===p.toLowerCase())){S.draft.push({id:uid(),ingredientId:null,customName:p.charAt(0).toUpperCase()+p.slice(1)});custom++}});
  S.hint=(added||custom)?`Added ${added+custom}.`+(custom?` ${custom} not in our recipe list yet, so ${custom===1?"it won't":"they won't"} count toward matches.`:''):'These items are already in your kitchen.';
  render();const next=$('#'+inputId);if(next)next.focus();
}
function addOwn(){const v=$('#ownin').value.trim();if(!v)return;addRow(null,v);render();$('#ownin').focus()}
function friendly(e){
  const m=(e&&e.message||'').toLowerCase();
  if(m.includes('invalid login'))return'Wrong email or password.';
  if(m.includes('already registered')||m.includes('already been registered'))return'That email already has an account. Sign in instead.';
  if(m.includes('email not confirmed'))return'Confirm your email first, then sign in.';
  if(m.includes('password'))return'Password needs at least 6 characters.';
  if(m.includes('valid email')||m.includes('invalid email'))return'Enter a valid email address.';
  if(m.includes('rate limit'))return'Too many tries. Wait a minute and try again.';
  if(m.includes('fetch')||m.includes('network'))return"Can't reach the server. Check your connection.";
  return e&&e.message?e.message:'Something went wrong. Try again.';
}

// ---------- planner ----------
function makePlan(goal,len,meals){
  meals=(meals&&meals.length?meals:['dinner']);
  const score=d=>match(d,S.kitchen).ratio*2+(S.ud[d.id]&&S.ud[d.id].rating===1?1:0)-(S.ud[d.id]&&S.ud[d.id].rating===-1?3:0)+Math.random()*1.5;
  const days=Array.from({length:len},()=>({}));let any=false;
  for(const meal of MEALS.map(x=>x[0]).filter(m=>meals.includes(m))){
    const cands=pool(goal,meal);if(!cands.length)continue;any=true;
    const used=[];let bag=[];
    for(let i=0;i<len;i++){
      if(!bag.length)bag=cands.slice().sort((a,b)=>score(b)-score(a));
      const taken=new Set(Object.values(days[i]).map(d=>d.id));
      let k=bag.findIndex(d=>!taken.has(d.id)&&!used.slice(-2).some(x=>x.cuisine===d.cuisine)&&!used.slice(-6).includes(d));
      if(k<0)k=bag.findIndex(d=>!taken.has(d.id));if(k<0)k=0;
      const d=bag.splice(k,1)[0];days[i][meal]=d;used.push(d);
    }
  }
  return any?{goal,meals,days,week:0,got:{}}:null;
}
function shopList(ds){const c={};ds.forEach(d=>d.ings.forEach(i=>{c[i]=(c[i]||0)+1}));return Object.keys(c).map(id=>({id,name:(IB[id]||{name:id}).name,n:c[id],have:has(S.kitchen,id)})).sort((a,b)=>a.have-b.have||b.n-a.n)}

// ---------- AI ----------
async function askAI(){
  if(S.guest){needAccount('use the AI chef');return}
  const names=S.kitchen.map(kname).filter(Boolean);
  if(!names.length){S.aiMsg='Add a few things to your kitchen first, then ask the AI chef.';render();return}
  S.aiBusy=true;S.aiMsg='';render();
  try{
    const {data:{session}}=await sb.auth.getSession();
    const r=await fetch(SB_URL+'/functions/v1/ai-recipe',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+(session&&session.access_token||'')},body:JSON.stringify({ingredients:names,mood:S.session&&S.session.moodId,meal:S.meal,diet:prefs().diet||'nonveg'})});
    const j=await r.json().catch(()=>({}));
    S.aiBusy=false;
    if(!r.ok){S.aiMsg=j.error==='not_configured'?'The AI chef is coming very soon. Try a recipe above for now.':j.error==='limit'?`You've used today's ${j.limit} AI recipes. Come back tomorrow!`:j.error==='signin'?'Please sign in again to use the AI chef.':"The AI chef couldn't think of something right now. Try again in a minute.";render();return}
    const a=j.recipe;log('ai_recipe',null,{cached:!!j.cached});
    S.recipe={id:'ai:'+a.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60),dish:null,ai:a,name:a.name,emoji:a.emoji,cuisine:a.cuisine,time:a.time_min};S.ret='matches';go('recipe');
  }catch(e){S.aiBusy=false;S.aiMsg="Can't reach the AI chef. Check your connection.";render()}
}

// ---------- auth ----------
document.addEventListener('submit',async e=>{
  if(e.target.id!=='authf')return;e.preventDefault();
  const email=$('#aemail').value.trim(),password=$('#apass').value,name=$('#aname')?$('#aname').value.trim():'';
  const adult=$('#aadult')?$('#aadult').checked:false;
  const refill=()=>{$('#aemail').value=email;$('#apass').value=password;if($('#aname'))$('#aname').value=name;if($('#aadult'))$('#aadult').checked=adult};
  const fail=msg=>{S.authMsg=msg;S.authOk=false;S.authBusy=false;render();refill()};
  if(S.authMode==='up'&&!name)return fail('Enter your name.');
  if(S.authMode==='up'&&!adult)return fail('Please confirm you are 18 or older and accept the Privacy Policy and Terms.');
  if(!/^\S+@\S+\.\S+$/.test(email))return fail('Enter a valid email address.');
  if(password.length<6)return fail('Password needs at least 6 characters.');
  S.authMsg='';S.authBusy=true;render();refill();
  try{
    if(S.authMode==='up'){
      const gp=store.get('pu_guest_prefs',{});
      const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin,data:{full_name:name,adult:true,terms_v:TERMS_V,terms_at:new Date().toISOString(),...(gp.onboarded?{diet:gp.diet,goal:gp.goal,meals:gp.meals,onboarded:true}:{})}}});if(error)throw error;
      if(data.user&&data.user.identities&&data.user.identities.length===0)return fail('That email already has an account. Sign in instead.');
      if(data.user&&!data.session){S.authBusy=false;S.authOk=true;S.authMsg='Check your email to confirm your account, then sign in.';S.authMode='in';render();$('#aemail').value=email;return}
    }else{const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error}
    S.authBusy=false;
  }catch(x){fail(friendly(x))}
});

// ---------- clicks ----------
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;if(id!==undefined)justTap={a,id};
  switch(a){
    case 'retry':enter(S.user);break;
    case 'authmode':S.authMode=S.authMode==='up'?'in':'up';S.authMsg='';S.authOk=false;render();break;
    case 'guest':S.guest=true;store.set('pu_guest',true);enter(null);break;
    case 'signin':S.guest=false;store.set('pu_guest',false);S.authMode='up';S.authMsg='';resetState();go('auth');break;
    case 'signout':await sb.auth.signOut();break;
    case 'accept':{if(!$('#cadult').checked){S.authMsg='Please tick the box to continue.';render();break}
      S.authBusy=true;S.authMsg='';render();
      const {data,error}=await sb.auth.updateUser({data:{adult:true,terms_v:TERMS_V,terms_at:new Date().toISOString()}});
      S.authBusy=false;if(error){S.authMsg=friendly(error);render();break}
      enter(data.user);break}
    case 'prefs':S.ob={step:0,diet:prefs().diet,goal:prefs().goal,meals:(prefs().meals||['lunch','dinner']).slice(),edit:true};S.draft=S.kitchen.map(k=>({...k}));go('onboard');break;
    case 'obdiet':S.ob.diet=id;render();obNext(1);break;
    case 'obgoal':S.ob.goal=id;render();obNext(2);break;
    case 'obmeal':S.ob.meals=S.ob.meals.includes(id)?S.ob.meals.filter(x=>x!==id):[...S.ob.meals,id];render();break;
    case 'obmeals':if(S.ob.edit){S.saving=true;render();await savePrefs({diet:S.ob.diet,goal:S.ob.goal,meals:S.ob.meals,onboarded:true});S.saving=false;toast('Preferences saved');home();break}S.ob.step=3;go(S.screen);break;
    case 'obback':S.ob.step=S.ob.step===4?3:Math.max(0,S.ob.step-1);go(S.screen);break;
    case 'obhave':S.ob.step=4;go(S.screen);break;
    case 'obplan':{S.saving=true;render();try{await savePrefs({diet:S.ob.diet,goal:S.ob.goal,meals:S.ob.meals,onboarded:true});log('onboarded',null,{diet:S.ob.diet,goal:S.ob.goal,path:'plan'})}catch(x){}S.saving=false;
      S.planCfg={goal:S.ob.goal,len:7,meals:S.ob.meals.slice()};const p=makePlan(S.planCfg.goal,7,S.planCfg.meals);if(p){S.plan=p;log('plan_created',null,{goal:p.goal,len:7,from:'onboarding'});S.planRet='home';go('plan')}else home();break}
    case 'obdone':S.saving=true;render();try{await savePrefs({diet:S.ob.diet,goal:S.ob.goal,meals:S.ob.meals,onboarded:true});if(S.draft.length)await saveKitchen(S.draft);log('onboarded',null,{diet:S.ob.diet,goal:S.ob.goal,path:'kitchen'});if(S.draft.length)log('kitchen_saved')}catch(x){}S.saving=false;home();break;
    case 'delask':S.authMsg='';S.authBusy=false;go('deleteacct');break;
    case 'delgo':{S.authBusy=true;S.authMsg='';render();
      const {error}=await sb.rpc('delete_my_account');
      if(error){S.authBusy=false;S.authMsg=/admin/i.test(error.message)?'The owner account can\'t be deleted from the app.':friendly(error);render();break}
      startMsg='Your account and data have been deleted.';await sb.auth.signOut({scope:'local'});break}
    case 'google':{S.authBusy=true;S.authMsg='';render();const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error){S.authBusy=false;S.authMsg=friendly(error);render()}break}
    case 'edit':S.draft=S.kitchen.map(k=>({...k}));S.hint='';S.saveErr='';S.ksearch='';go('kitchen');break;
    case 'home':home();break;
    case 'goback':if(V[S.ret]&&!['recipe','cook','boot'].includes(S.ret)&&(S.ret!=='matches'||S.session)&&(S.ret!=='pick'||S.pick)&&(S.ret!=='plan'||S.plan)&&(S.ret!=='summary'||S.session))go(S.ret);else home();break;
    case 'toggle':S.draft=has(S.draft,id)?S.draft.filter(k=>k.ingredientId!==id):[...S.draft,{id:uid(),ingredientId:id,customName:null}];render();break;
    case 'rm':S.draft=S.draft.filter(k=>k.id!==id);render();break;
    case 'addings':addIngs();break;
    case 'obaddings':addIngs('obaddin');break;
    case 'clear':S.draft=[];S.hint='Kitchen cleared. Tap Save kitchen to keep it empty.';render();break;
    case 'save':S.saving=true;S.saveErr='';render();
      try{await saveKitchen(S.draft);S.saving=false;log('kitchen_saved');toast('Kitchen saved');go('home')}
      catch(x){S.saving=false;S.saveErr="Couldn't save your kitchen. Try again.";render()}
      break;
    case 'meal':S.meal=id;render();break;
    case 'mood':b.style.transform='scale(1.02)';log('mood_picked',null,{mood:id});setTimeout(()=>{S.session={id:uid(),moodId:id,rows:[]};S.showHidden=false;S.cuisine='all';S.aiMsg='';rebuildRows();go('matches')},150);break;
    case 'cuisine':S.cuisine=id;rebuildRows();render();break;
    case 'hidden':S.showHidden=!S.showHidden;rebuildRows();render();break;
    case 'own':addOwn();break;
    case 'start':{const own=rows().filter(r=>!r.dishId),dishes=rows().filter(r=>r.dishId);S.session.rows=[...own,...dishes.slice(0,DECK_MAX-own.length)].slice(0,Math.max(DECK_MAX,own.length));S.session.rows.forEach((r,i)=>{r.decision=null;r.position=i});log('swipe_started',null,{n:rows().length});go('deck');break}
    case 'decide':decide(b.dataset.d);break;
    case 'skipped':S.showSkipped=!S.showSkipped;render();break;
    case 'summary':if(by('tonight').length){S.pick=null;pickOne()}else{rows().forEach(r=>{if(r.decision!=='skip')r.decision=null});if(!pending().length)rows().forEach(r=>r.decision=null);go('deck')}break;
    case 'reroll':pickOne();break;
    case 'tosummary':go('summary');break;
    case 'recipe':openRecipe(id||null,b.dataset.name||'',b.dataset.ret||S.screen);break;
    case 'video':{
      if(S.videoLoading)break;
      S.videoLoading=true;S.videoError='';S.videoResults=[];S.videoId=null;render();
      try{
        const res=await fetch('/api/youtube-search?q='+encodeURIComponent(S.recipe.name+' recipe'));
        const data=await res.json().catch(()=>({}));
        if(!res.ok)throw new Error(data.error||'Could not find recipe videos.');
        S.videoResults=data.items||[];
        if(!S.videoResults.length)S.videoError='No embeddable videos found. Try opening YouTube to search manually.';
        else S.videoId=S.videoResults[0].id;
        log('video_opened',S.recipe&&S.recipe.dish?S.recipe.id:null,{count:S.videoResults.length});
      }catch(err){S.videoError=err.message==='not_configured'?'YouTube search is not configured yet.':err.message||'Could not load videos. Please try again.'}
      S.videoLoading=false;render();break;
    }
    case 'playvideo':S.videoId=id;render();break;
    case 'closevideo':S.videoId=null;render();break;
    case 'report':log('report_problem',S.recipe&&S.recipe.dish?S.recipe.id:null);break;
    case 'fav':{const r=S.recipe,now=!(S.ud[r.id]||{}).favorite;if(await setUD(r.id,r.name,{favorite:now})){log('favorited',r.dish?r.id:null);toast(now?'Saved to favourites':'Removed from favourites');render()}break}
    case 'ai':askAI();break;
    case 'cookstart':S.cook={i:recIngs(S.recipe).length?-1:0,timer:null,done:false,rating:null,got:{},voice:S.cookVoice||false,spoke:null,anim:null,started:Date.now()};log('cook_started',S.recipe.dish?S.recipe.id:null);wakeOn();go('cook');break;
    case 'cooknext':{const n=(S.recipe.dish?S.recipe.dish.steps:S.recipe.ai.steps).length;if(S.cook.i<n-1){S.cook.i++;S.cook.anim='next';render();window.scrollTo(0,0)}else{S.cook.done=true;S.cook.confetti=true;S.cook.timer=null;try{speechSynthesis.cancel()}catch(e){}if(S.cook.voice)say('Well done! You cooked it.');log('cooked',S.recipe.dish?S.recipe.id:null);if(!S.guest){const r=S.recipe,cur=S.ud[r.id]||{};setUD(r.id,r.name,{cooked_count:(cur.cooked_count||0)+1,last_cooked:new Date().toISOString()})}go('cook')}break}
    case 'cookprev':if(S.cook.i>(recIngs(S.recipe).length?-1:0)){S.cook.i--;S.cook.anim='prev';render();window.scrollTo(0,0)}break;
    case 'cookgot':S.cook.got[id]=!S.cook.got[id];render();break;
    case 'cookgoto':S.cook.anim=+id>S.cook.i?'next':'prev';S.cook.i=+id;render();break;
    case 'cookvoice':S.cook.voice=!S.cook.voice;S.cookVoice=S.cook.voice;S.cook.spoke=null;if(!S.cook.voice){try{speechSynthesis.cancel()}catch(e){}}if(S.cook.voice&&!speakOk)toast('Read aloud is not supported on this browser.');render();break;
    case 'cookexit':wakeOff();try{speechSynthesis.cancel()}catch(e){}S.cook=null;go('recipe');break;
    case 'timer':{const mm=parseInt(b.dataset.m,10);S.cook.timer={end:Date.now()+mm*60000,rang:false,m:mm,step:S.cook.i};render();break}
    case 'timerstop':S.cook.timer=null;render();break;
    case 'rate':{const v=parseInt(b.dataset.v,10);S.cook.rating=v;render();if(S.guest){needAccount('save ratings');break}const r=S.recipe;await setUD(r.id,r.name,{rating:v});log('rated',r.dish?r.id:null,{v});break}
    case 'cookfinish':wakeOff();S.cook=null;toast('Nice cooking! 🎉');home();break;
    case 'favs':go('favs');break;
    case 'planner':S.planCfg={goal:prefs().goal||'healthy',len:7,meals:(prefs().meals||['lunch','dinner']).slice()};go('planner');break;
    case 'plmeal':S.planCfg.meals=S.planCfg.meals.includes(id)?S.planCfg.meals.filter(x=>x!==id):[...S.planCfg.meals,id];render();break;
    case 'plgoal':S.planCfg.goal=id;render();break;
    case 'pllen':S.planCfg.len=parseInt(b.dataset.v,10);render();break;
    case 'plmake':{const p=makePlan(S.planCfg.goal,S.planCfg.len,S.planCfg.meals);if(!p){toast('No dishes for that goal and diet yet.');break}S.plan=p;log('plan_created',null,{goal:p.goal,len:p.days.length});S.planRet='planner';go('plan');break}
    case 'plweek':S.plan.week=parseInt(b.dataset.v,10);render();break;
    case 'plcheck':S.plan.got[id]=b.checked;break;
    case 'plshare':{const pl=S.plan,days=pl.days.slice(pl.week*7,pl.week*7+7),ds=days.flatMap(d=>pl.meals.map(m=>d[m]).filter(Boolean)),list=shopList(ds).filter(x=>!x.have);
      const txt=`🛒 PlateUp shopping list (${MB[pl.goal].name}${pl.days.length>7?', week '+(pl.week+1):''})\n\n`+list.map(x=>'• '+x.name).join('\n')+`\n\n🍽️ Meals:\n`+days.map((d,i)=>DAYS[i]+': '+pl.meals.filter(m=>d[m]).map(m=>(pl.meals.length>1?MEALS.find(x=>x[0]===m)[1]+' ':'')+d[m].name).join(' · ')).join('\n')+`\n\nMade with PlateUp · ${location.origin}`;
      log('plan_shared');
      if(navigator.share){try{await navigator.share({title:'PlateUp shopping list',text:txt})}catch(x){}}else window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank','noopener');break}
    case 'plbought':{const ids=Object.keys(S.plan.got).filter(k=>S.plan.got[k]&&!has(S.kitchen,k));if(!ids.length){toast('Tick the items you bought first.');break}
      try{await saveKitchen([...S.kitchen,...ids.map(i=>({id:uid(),ingredientId:i,customName:null}))]);S.plan.got={};toast(`Added ${ids.length} item${ids.length===1?'':'s'} to your kitchen`);log('kitchen_saved');render()}catch(x){toast("Couldn't update your kitchen.")}break}
    case 'install':if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(x){}installEvt=null;render()}break;
  }
});

// ---------- startup ----------
function resetState(){S.kitchen=[];S.draft=[];S.session=null;S.pick=null;S.hint='';S.saveErr='';S.showHidden=false;S.showSkipped=false;S.ud={};S.recipe=null;S.cook=null;S.plan=null;S.aiMsg=''}
function recordVisit(){if(S.guest)return;fetch('/api/geo').then(r=>r.ok?r.json():{}).catch(()=>({})).then(g=>sb.rpc('record_visit',{p_country:g.country||null,p_region:g.region||null,p_city:g.city||null})).catch(()=>{})}
async function enter(u){
  S.user=u;resetState();S.bootErr=false;S.authMsg='';S.authBusy=false;
  if(u&&!hasConsent(u)){go('consent');return}
  go('boot');const me=u?u.id:'guest';
  try{
    if(!dataLoaded)await loadData();
    loadPrefs();
    if(u){ // carry a guest kitchen over to a new account
      await loadKitchen();
      const gk=store.get('pu_guest_kitchen',[]);
      if(!S.kitchen.length&&gk.length){try{await saveKitchen(gk.map(k=>({...k,id:uid()})))}catch(x){}store.set('pu_guest_kitchen',[])}
      const gp=store.get('pu_guest_prefs',{});
      if(!prefs().onboarded&&gp.onboarded){await savePrefs({diet:gp.diet,goal:gp.goal,meals:gp.meals,onboarded:true})}
      await loadUD();
    }else await loadKitchen();
    if(me!==(S.user?S.user.id:'guest'))return;
    log('app_open');
    if(!prefs().onboarded){S.ob={step:0,diet:null,goal:null,meals:['lunch','dinner']};S.draft=S.kitchen.map(k=>({...k}));go('onboard')}else go('home');
    recordVisit();
  }catch(e){S.bootErr=true;render()}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(S.screen==='home')render()});
window.addEventListener('appinstalled',()=>{installEvt=null;if(S.screen==='home')render()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
let startMsg='';
{const h=new URLSearchParams(location.hash.slice(1));const ed=h.get('error_description');if(ed){startMsg=/expired|invalid/i.test(ed)?'That link has expired or was already used. Sign in below.':/provider is not enabled|Unsupported provider/i.test(ed)?'Google sign-in is being set up. Use email for now.':/exchange external code|server_error/i.test(ed)?'Google sign-in didn\'t finish. Please try again.':ed.replace(/\+/g,' ');history.replaceState(null,'',location.pathname)}}
let curUser=null;
sb.auth.onAuthStateChange((ev,sess)=>{
  const u=sess&&sess.user||null;
  if(u&&(!curUser||curUser.id!==u.id)){curUser=u;S.guest=false;store.set('pu_guest',false);setTimeout(()=>enter(u),0)}
  else if(!u){curUser=null;S.user=null;resetState();S.authBusy=false;
    if(store.get('pu_guest',false)&&!startMsg){S.guest=true;setTimeout(()=>enter(null),0);return}
    S.guest=false;S.authMode='in';S.authMsg=startMsg;startMsg='';S.authOk=false;go('auth')}
});
}
