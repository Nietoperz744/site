import './style.css';

const $ = (s, root = document) => root.querySelector(s);
const state = { year: new Date().getFullYear(), slide: 0, data: null, mode: 'demo', token: null, busy: false };
const slides = ['intro', 'overview', 'rhythm', 'documents', 'genres', 'patterns', 'personality', 'final'];

const demo = {
  user: 'Alex',
  docs: [
    { id:'1', name:'The big project', created:'2026-01-08T10:12:00Z', modified:'2026-12-04T20:41:00Z', revisions:38, words:4820, category:'Fiction / storytelling', url:'#' },
    { id:'2', name:'Untitled document', created:'2026-02-14T18:20:00Z', modified:'2026-02-14T18:51:00Z', revisions:2, words:124, category:'Other / mixed', url:'#' },
    { id:'3', name:'Worldbuilding notes', created:'2026-03-03T22:10:00Z', modified:'2026-11-29T23:15:00Z', revisions:24, words:3160, category:'Horror / dark fiction', url:'#' },
    { id:'4', name:'School stuff', created:'2026-04-19T08:03:00Z', modified:'2026-10-12T16:30:00Z', revisions:17, words:2110, category:'School essays', url:'#' },
    { id:'5', name:'Shopping list', created:'2026-06-02T12:00:00Z', modified:'2026-06-02T12:06:00Z', revisions:1, words:42, category:'Other / mixed', url:'#' },
    { id:'6', name:'Game design document', created:'2026-07-11T21:15:00Z', modified:'2026-12-10T00:22:00Z', revisions:51, words:6230, category:'Work / planning', url:'#' },
    { id:'7', name:'Ideas', created:'2026-09-01T19:00:00Z', modified:'2026-12-01T21:08:00Z', revisions:29, words:1780, category:'Study notes', url:'#' },
    { id:'8', name:'Meeting notes', created:'2026-11-20T09:00:00Z', modified:'2026-11-20T09:40:00Z', revisions:4, words:390, category:'Work / planning', url:'#' }
  ],
  activity: Array.from({length: 186}, (_,i) => {
    const d = new Date(Date.UTC(2026, Math.floor(i/16), 1 + (i*7)%27, 8 + (i*13)%16));
    return { time:d.toISOString(), type:'edit' };
  })
};

function escapeHTML(s='') { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function fmt(n) { return new Intl.NumberFormat().format(n); }
function yearData(data, year) {
  // Drive exposes only the latest modifiedTime. Count Docs created or last modified
  // in the selected year; do not pretend to know intermediate historical edits.
  const activityDocIds = new Set(data.activity.filter(a=>new Date(a.time).getFullYear()===year).map(a=>a.docId).filter(Boolean));
  const docs = data.docs.filter(d => new Date(d.created).getFullYear() === year || new Date(d.modified).getFullYear() === year || activityDocIds.has(d.id));
  const created = docs.filter(d => new Date(d.created).getFullYear() === year);
  const edited = docs.filter(d => new Date(d.modified).getFullYear() === year);
  const events = data.activity.filter(a => new Date(a.time).getFullYear() === year);
  const monthCounts = Array(12).fill(0), weekdayCounts = Array(7).fill(0), hourCounts = Array(24).fill(0);
  events.forEach(a => { const d = new Date(a.time); monthCounts[d.getMonth()]++; weekdayCounts[d.getDay()]++; hourCounts[d.getHours()]++; });
  const hasActivity = events.length > 0;
  const peakMonth = monthCounts.indexOf(Math.max(...monthCounts));
  const peakDay = weekdayCounts.indexOf(Math.max(...weekdayCounts));
  const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
  const totalWords = docs.reduce((sum,d) => sum + (d.words || 0), 0);
  const classified = docs.filter(d=>d.category);
  const categories = classified.reduce((acc,d) => { acc[d.category]=(acc[d.category]||0)+1; return acc; },{});
  const categoryLeaders = Object.entries(categories).sort((a,b)=>b[1]-a[1]);
  const comeback = [...docs].filter(d=>new Date(d.created).getFullYear()<year && new Date(d.modified).getFullYear()===year)
    .sort((a,b)=>new Date(a.created)-new Date(b.created))[0] || null;
  const forgotten = [...data.docs].filter(d=>new Date(d.created).getFullYear()<year && new Date(d.modified).getFullYear()<year)
    .sort((a,b)=>new Date(a.modified)-new Date(b.modified))[0] || null;
  const longestRunning = [...docs].sort((a,b)=>
    (new Date(b.modified)-new Date(b.created))-(new Date(a.modified)-new Date(a.created)))[0] || null;
  const longest = [...docs].filter(d=>d.words>0).sort((a,b)=>b.words-a.words)[0] || null;
  const totalRevisions = docs.reduce((sum,d) => sum + (d.revisions || 0), 0);
  const top = [...docs].filter(d=>d.revisions>0).sort((a,b)=>(b.revisions||0)-(a.revisions||0)).slice(0,3);
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const hour = peakHour % 12 || 12;
  const personality = !hasActivity ? 'NOT ENOUGH ACTIVITY DATA' :
    peakHour >= 20 || peakHour < 5 ? 'THE NIGHT OWL' :
    peakDay === 0 || peakDay === 6 ? 'THE WEEKEND WARRIOR' :
    totalRevisions / Math.max(docs.filter(d=>d.revisions>0).length,1) > 15 ? 'THE PERFECTIONIST' : 'THE STEADY BUILDER';
  return { docs, created, edited, events, monthCounts, peakMonth:monthNames[peakMonth], peakDay:dayNames[peakDay],
    peakHour:hour + (peakHour >= 12 ? ' PM' : ' AM'), totalWords, totalRevisions, top, categories:categoryLeaders,
    comeback, forgotten, longestRunning, longest, busiest:Math.max(...monthCounts), personality, hasActivity, sampledDocs:docs.filter(d=>d.sampled).length };
}
function render() {
  const app = $('#app');
  app.innerHTML = `
    <header class="topbar"><a class="brand" href="#" aria-label="Docs Wrapped home"><span class="brand-mark">d.</span><span>docs<span class="brand-light">wrapped</span></span></a><div class="top-meta"><span class="live-dot"></span><span>YOUR YEAR IN REVIEW</span><button class="year-select" id="yearBtn">${state.year} <span>⌄</span></button></div></header>
    <main>
      <section class="hero" id="hero">
        <div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div><div class="hero-sticker">A YEAR<br>WELL<br>WRITTEN ↗</div>
        <div class="hero-copy"><p class="eyebrow"><span class="eyebrow-line"></span> THE GOOGLE DOCS RECAP</p><h1>Your year,<br><em>written.</em></h1><p class="hero-sub">The late nights. The big ideas. The documents you forgot existed. Let's look back at ${state.year}.</p>
        <div class="hero-actions"><button class="primary-btn" id="startBtn">Unwrap my year <span>↗</span></button><button class="text-btn" id="connectBtn"><span class="google-g">G</span> Connect Google</button></div><p class="privacy-note">↳ Private by design. Your documents stay yours.</p></div>
        <div class="hero-art"><div class="paper paper-back"></div><div class="paper paper-mid"><div class="paper-lines"></div><div class="paper-highlight"></div></div><div class="paper paper-front"><div class="doc-top"><span class="doc-icon">▤</span><span>Untitled document</span><span class="doc-dots">•••</span></div><div class="doc-title">A little bit<br>of everything<span class="cursor"></span></div><div class="doc-line w80"></div><div class="doc-line w60"></div><div class="doc-line w90"></div><div class="doc-line w45"></div><div class="doc-highlight">great ideas start somewhere</div><div class="doc-line w70"></div><div class="doc-line w55"></div></div><div class="art-spark spark-a">✳</div><div class="art-spark spark-b">✳</div><div class="art-number">№ 0${state.year.toString().slice(-2)}</div></div>
      </section>
      <section class="connect-strip"><div><span class="strip-icon">✳</span><div><strong>Not just a document count.</strong><p>Real patterns, unexpected stats, and a little personality.</p></div></div><span class="strip-right">SCROLL TO EXPLORE ↓</span></section>
      <section class="preview-section"><div class="section-kicker">A SNEAK PEEK <span>✳</span></div><div class="preview-grid"><article class="preview-card preview-lime"><span class="card-index">01 / THE OVERVIEW</span><div class="preview-big">2,408</div><div class="preview-label">WORDS IN YOUR WORLD</div><div class="preview-foot">Every idea counts <span>↗</span></div></article><article class="preview-card preview-lilac"><span class="card-index">02 / YOUR RHYTHM</span><div class="rhythm-bars">${Array.from({length:18},(_,i)=>`<i style="height:${20+((i*37)%70)}%"></i>`).join('')}</div><div class="preview-big small">IN YOUR<br>OWN TIME.</div><div class="preview-foot">Find your flow <span>↗</span></div></article><article class="preview-card preview-orange"><span class="card-index">03 / YOUR TYPE</span><div class="type-star">✳</div><div class="preview-big type-text">THE<br>IDEA<br>MACHINE.</div><div class="preview-foot">There's a pattern here <span>↗</span></div></article></div></section>
      <footer><span class="brand"><span class="brand-mark">d.</span> docs<span class="brand-light">wrapped</span></span><span>MADE FOR THE THINGS YOU MAKE.</span><span>NOT AFFILIATED WITH GOOGLE.</span></footer>
    </main>
    <div class="toast" id="toast" role="status"></div>
    <div class="modal-backdrop" id="modal" hidden><div class="modal"><button class="modal-close" id="closeModal">×</button><p class="eyebrow">CONNECT YOUR ACCOUNT</p><h2>Your docs.<br><em>Your story.</em></h2><p>Sign in with Google to analyse your document metadata and activity. We never edit or share your files.</p><label for="clientId">Google OAuth Client ID</label><input id="clientId" placeholder="xxxx.apps.googleusercontent.com" autocomplete="off"><p class="modal-hint">You'll need to create an OAuth client in Google Cloud and enable Drive API, Drive Activity API and Docs API. Your client ID is stored only in this browser.</p><button class="primary-btn full" id="googleAuth">Continue with Google ↗</button><button class="text-btn demo-link" id="demoBtn">Just explore the demo instead</button></div></div>
    <div class="story" id="story" hidden><div class="story-top"><button class="story-close" id="storyClose">×</button><div class="story-progress" id="progress"></div><span class="story-count" id="storyCount"></span></div><div class="story-content" id="storyContent"></div><div class="story-controls"><button class="story-prev" id="prevSlide">←</button><button class="story-next" id="nextSlide">NEXT <span>→</span></button></div></div>
  `;
  $('#startBtn').onclick = () => { if (!state.data) { state.data = demo; state.mode='demo'; } openStory(); };
  $('#connectBtn').onclick = () => $('#modal').hidden = false;
  $('#closeModal').onclick = () => $('#modal').hidden = true;
  $('#demoBtn').onclick = () => { state.data=demo; state.mode='demo'; $('#modal').hidden=true; openStory(); };
  $('#yearBtn').onclick = async () => {
    const y=prompt('Which year would you like to unwrap?', state.year);
    if (!y || !/^20\\d{2}$/.test(y)) return;
    if (!state.token) return toast('Connect Google to choose a year. Demo data is fixed to 2026.');
    const previousYear=state.year;
    state.year=Number(y);
    try { state.data=await loadGoogleData(state.token); state.mode='google'; render(); }
    catch(e) { state.year=previousYear; toast('Could not load that year: '+e.message); }
  };
  $('#googleAuth').onclick = connectGoogle;
  $('#storyClose').onclick = () => { $('#story').hidden=true; document.body.classList.remove('story-open'); };
  $('#prevSlide').onclick = () => changeSlide(-1);
  $('#nextSlide').onclick = () => changeSlide(1);
}

function toast(msg) { const el=$('#toast'); el.textContent=msg; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),4000); }
async function connectGoogle() {
  const clientId=$('#clientId').value.trim();
  if (!clientId) return toast('Add your Google OAuth Client ID first.');
  if (!window.google?.accounts?.oauth2) return toast('Google sign-in is still loading. Try again in a moment.');
  localStorage.setItem('docswrapped-client-id',clientId);
  state.busy=true; $('#googleAuth').textContent='CONNECTING…';
  const client=google.accounts.oauth2.initTokenClient({
    client_id:clientId,
    scope:'https://www.googleapis.com/auth/drive.metadata.readonly https://www.googleapis.com/auth/drive.activity.readonly https://www.googleapis.com/auth/documents.readonly',
    callback: async response => {
      if (response.error) { toast('Google sign-in failed: '+response.error); $('#googleAuth').textContent='Continue with Google ↗'; return; }
      state.token=response.access_token;
      try { state.data=await loadGoogleData(state.token); state.mode='google'; $('#modal').hidden=true; openStory(); }
      catch(e) { toast('Could not read your Docs: '+e.message); }
      $('#googleAuth').textContent='Continue with Google ↗';
    }
  });
  client.requestAccessToken({prompt:'consent'});
}
async function api(url, token, options={}) {
  const r=await fetch(url,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...(options.headers||{})}});
  if (!r.ok) { const body=await r.json().catch(()=>({})); throw new Error(body.error?.message||('Google API returned '+r.status)); }
  return r.json();
}
async function loadGoogleData(token) {
  toast('Finding your documents…');
  let files=[], pageToken;
  do {
    const p=new URLSearchParams({q:"mimeType='application/vnd.google-apps.document' and trashed=false",pageSize:'1000',orderBy:'modifiedTime desc',fields:'nextPageToken,files(id,name,createdTime,modifiedTime,webViewLink,mimeType)'});
    if(pageToken) p.set('pageToken',pageToken);
    const res=await api('https://www.googleapis.com/drive/v3/files?'+p,token);
    files.push(...(res.files||[])); pageToken=res.nextPageToken;
  } while(pageToken && files.length<5000);
  const start=new Date(state.year,0,1).toISOString(), end=new Date(state.year+1,0,1).toISOString();
  let activityItems=[], activityPage;
  try {
    do {
      const page=await api('https://driveactivity.googleapis.com/v2/activity:query',token,{method:'POST',body:JSON.stringify({pageSize:1000,pageToken:activityPage,filter:`time >= "${start}" AND time < "${end}"`,consolidationStrategy:{none:{}}})});
      activityItems.push(...(page.activities||[]));
      activityPage=page.nextPageToken;
    } while(activityPage && activityItems.length<5000);
  } catch { activityItems=[]; }
  const docs=files.map(f=>({id:f.id,name:f.name,created:f.createdTime,modified:f.modifiedTime,revisions:0,words:0,url:f.webViewLink}));
  const activityDocIds=new Set(activityItems.flatMap(a=>(a.targets||[]).map(t=>(t.driveItem?.name||'').split('/').pop())));
  const relevant=docs.filter(d=>new Date(d.created).getFullYear()===state.year || new Date(d.modified).getFullYear()===state.year || activityDocIds.has(d.id)).slice(0,40);
  toast('Reading document details…');
  for(let i=0;i<relevant.length;i+=5) await Promise.all(relevant.slice(i,i+5).map(async d=>{
    try {
      const doc=await api('https://docs.googleapis.com/v1/documents/'+d.id,token);
      const plainText=extractText(doc.body?.content||[]);
      d.words=countWordsFromText(plainText);
      d.category=classifyDocument(plainText,d.name);
      d.sampled=true;
    } catch {}
    try {
      let revisions=[], revisionPage;
      do {
        const query=new URLSearchParams({pageSize:'1000',fields:'nextPageToken,revisions(id,modifiedTime)'});
        if(revisionPage) query.set('pageToken',revisionPage);
        const rev=await api('https://www.googleapis.com/drive/v3/files/'+d.id+'/revisions?'+query,token);
        revisions.push(...(rev.revisions||[])); revisionPage=rev.nextPageToken;
      } while(revisionPage && revisions.length<5000);
      d.revisions=revisions.filter(r=>new Date(r.modifiedTime).getFullYear()===state.year).length;
    } catch {}
  }));
  const docIds=new Set(docs.map(d=>d.id));
  const events=activityItems.flatMap(a=>{
    const time=a.timestamp||a.timeRange?.endTime;
    if(!time) return [];
    return (a.targets||[]).map(t=>(t.driveItem?.name||'').split('/').pop())
      .filter(id=>docIds.has(id)).map(docId=>({time,type:'edit',docId}));
  });
  return {user:'there',docs,activity:events};
}
function extractText(nodes) {
  let text='';
  const walk=items=>items.forEach(n=>{
    if(n.paragraph) n.paragraph.elements?.forEach(e=>{if(e.textRun?.content) text+=e.textRun.content+' ';});
    if(n.table) n.table.tableRows?.forEach(r=>r.tableCells?.forEach(c=>walk(c.content||[])));
    if(n.tableOfContents) walk(n.tableOfContents.content||[]);
  });
  walk(nodes); return text;
}
function countWordsFromText(text) { return (text.trim().match(/\S+/g)||[]).length; }
function classifyDocument(text, title='') {
  const sample=(title+' '+text.slice(0,18000)).toLowerCase();
  const groups={
    'Horror / dark fiction':['horror','nightmare','blood','scream','haunted','corpse','murder','fear','terror','darkness','monster','ghost','killer','death','suspense','koszmar','krew','krzyk','duch','morderstwo','zabójca','śmierć','groza','potwór','nawiedzony'],
    'Fiction / storytelling':['chapter','character','protagonist','dialogue','once upon','scene','plot','story','narrator','worldbuilding','fiction','rozdział','bohater','dialog','fabuła','opowiadanie','powieść','scena','narracja','świat przedstawiony'],
    'School essays':['introduction','conclusion','thesis','bibliography','references','in conclusion','therefore','essay','analysis','argument','according to','rozprawka','wypracowanie','wstęp','zakończenie','teza','argumentacja','bibliografia','źródła','wnioski','po pierwsze'],
    'Study notes':['definition','formula','summary','exam','homework','lesson','notes','chapter notes','revision','key terms','notatki','sprawdzian','egzamin','zadanie domowe','lekcja','definicja','wzór','podsumowanie','kartkówka'],
    'Work / planning':['meeting','agenda','project','deadline','objectives','roadmap','action items','budget','strategy','spotkanie','termin','harmonogram','budżet','cele','zadania','plan projektu']
  };
  const scores=Object.entries(groups).map(([label,words])=>({
    label,
    score:words.reduce((total,word)=>total+(sample.match(new RegExp('\\b'+word+'\\b','g'))||[]).length,0)
  })).sort((a,b)=>b.score-a.score);
  if(!scores[0]?.score) return 'Other / mixed';
  return scores[0].label;
}
function openStory() { state.slide=0; $('#story').hidden=false; document.body.classList.add('story-open'); renderSlide(); }
function changeSlide(n) { state.slide=Math.max(0,Math.min(slides.length-1,state.slide+n)); renderSlide(); }
function renderSlide() {
  const d=yearData(state.data,state.year), content=$('#storyContent');
  $('#progress').innerHTML=slides.map((_,i)=>`<i class="${i<=state.slide?'done':''}"></i>`).join('');
  $('#storyCount').textContent=`${String(state.slide+1).padStart(2,'0')} / 08`;
  $('#prevSlide').disabled=state.slide===0;
  $('#nextSlide').innerHTML=state.slide===slides.length-1?'REPLAY ↻':'NEXT <span>→</span>';
  const last=state.slide===slides.length-1;
  const screens=[
    `<div class="story-kicker">DOCS WRAPPED <span>✳</span> ${state.year}${state.mode==='demo'?' · DEMO DATA':''}</div><div class="story-center"><p class="story-overline">HEY ${escapeHTML(state.data.user||'THERE')},</p><h2>YOUR YEAR<br>WAS <em>WRITTEN.</em></h2><p class="story-small">A look at the Docs you made, changed and filled with ideas.</p><div class="story-orb"></div></div><div class="story-foot">LET'S TAKE A LOOK ↗</div>`,
    `<div class="story-kicker">01 — THE BIG PICTURE</div><div class="story-center"><p class="story-overline">YOU CREATED</p><div class="story-number">${fmt(d.created.length)}</div><h2>NEW DOCS.<br><em>NEW IDEAS.</em></h2><p class="story-small">You touched ${fmt(d.docs.length)} Docs this year. ${fmt(d.edited.length)} had a latest modification date in ${state.year}.</p></div><div class="story-foot">GOOGLE DOCS ONLY.</div>`,
    `<div class="story-kicker">02 — YOUR RHYTHM</div><div class="story-center"><p class="story-overline">${d.hasActivity?'YOUR MOST ACTIVE MONTH':'ACTIVITY DATA UNAVAILABLE'}</p><h2 class="story-month">${d.hasActivity?d.peakMonth.toUpperCase():'NO DATA'}${d.hasActivity?'<span>✳</span>':''}</h2><p class="story-large">Your year had a rhythm.</p><div class="month-bars">${d.monthCounts.map((v,i)=>`<div><i style="height:${Math.max(6,v/Math.max(d.busiest,1)*100)}%"></i><small>${'JFMAMJJASOND'[i]}</small></div>`).join('')}</div><p class="story-small">${fmt(d.events.length)} activity events returned by Google.</p></div><div class="story-foot">${d.hasActivity?'BUSIEST DAY: '+d.peakDay.toUpperCase()+' · '+d.peakHour:'Google returned no activity timestamps for this year.'}</div>`,
    `<div class="story-kicker">03 — THE MAIN CHARACTERS</div><div class="story-center"><p class="story-overline">YOUR MOST REVISED DOCS</p><h2>THE <em>HEAVY</em><br>ROTATION.</h2><div class="top-docs">${d.top.length?d.top.map((doc,i)=>`<div class="top-doc"><b>0${i+1}</b><span>${escapeHTML(doc.name)}</span><small>${fmt(doc.revisions)} visible revisions</small></div>`).join(''):'<p>No revision records were available for the sampled Docs.</p>'}</div></div><div class="story-foot">REVISIONS ARE NOT THE SAME AS KEYSTROKES.</div>`,
    `<div class="story-kicker">04 — WHAT YOU WRITE</div><div class="story-center"><p class="story-overline">A ROUGH CONTENT BREAKDOWN</p><h2>YOUR<br><em>UNIVERSE.</em></h2><div class="category-list">${d.categories.length?d.categories.slice(0,6).map(([name,count])=>`<div><span>${escapeHTML(name)}</span><b>${fmt(count)}</b></div>`).join(''):'<p>Not enough document text was available to classify.</p>'}</div><p class="story-small">Keyword-based estimates from ${fmt(d.sampledDocs)} Docs. One best-fit label per Doc.</p></div><div class="story-foot">TEXT ANALYSIS RUNS LOCALLY IN YOUR BROWSER.</div>`,
    `<div class="story-kicker">05 — THE LITTLE DETAILS</div><div class="story-center"><p class="story-overline">YOUR YEAR HAD A FEW PLOT TWISTS</p><h2>THE<br><em>PATTERNS.</em></h2><div class="pattern-list"><div><small>LONGEST DOC IN THE SAMPLE</small><b>${escapeHTML(d.longest?.name||'Not available')}</b><span>${fmt(d.longest?.words||0)} words in its current snapshot</span></div><div><small>COMEBACK DOC</small><b>${escapeHTML(d.comeback?.name||'No clear comeback found')}</b><span>${d.comeback?'Created before '+state.year+' and last modified during '+state.year+'.':'No older Doc with a latest modification in this year was found.'}</span></div><div><small>LONGEST-RUNNING DOC</small><b>${escapeHTML(d.longestRunning?.name||'Not available')}</b><span>${d.longestRunning?Math.max(0,Math.round((new Date(d.longestRunning.modified)-new Date(d.longestRunning.created))/86400000))+' days between creation and latest edit':'No date range available'}</span></div><div><small>LEFT IN THE ARCHIVE</small><b>${escapeHTML(d.forgotten?.name||'Nothing obvious')}</b><span>${d.forgotten?'Last modified '+new Date(d.forgotten.modified).toLocaleDateString():'No older untouched Docs found'}</span></div><div><small>AVERAGE VISIBLE REVISIONS</small><b>${d.docs.filter(doc=>doc.revisions>0).length?(d.totalRevisions/d.docs.filter(doc=>doc.revisions>0).length).toFixed(1):'—'}</b><span>Across Docs with revision data available</span></div></div></div><div class="story-foot">CURRENT WORD COUNTS, NOT HISTORICAL WORD TOTALS.</div>`,
    `<div class="story-kicker">06 — YOUR WRITING PERSONALITY</div><div class="story-center"><p class="story-overline">BASED ON YOUR ACTIVITY PATTERNS</p><div class="personality-symbol">✳</div><h2 class="personality-title">${d.personality.split(' ').map(escapeHTML).join('<br>')}</h2><p class="story-small">${d.hasActivity?'Your activity leaned toward '+d.peakDay+'s, around '+d.peakHour+'.':'There was not enough activity data to make a useful guess.'}</p></div><div class="story-foot">A PLAYFUL LABEL, NOT A SCIENTIFIC PROFILE.</div>`,
    `<div class="story-kicker">THAT'S A WRAP <span>✳</span></div><div class="story-center"><p class="story-overline">YOUR ${state.year}, IN A FEW NUMBERS</p><div class="final-stats"><div><b>${fmt(d.created.length)}</b><span>NEW DOCS</span></div><div><b>${fmt(d.totalWords)}</b><span>CURRENT WORDS IN SAMPLE</span></div><div><b>${fmt(d.totalRevisions)}</b><span>VISIBLE REVISIONS</span></div></div><h2>KEEP<br><em>WRITING.</em></h2><p class="story-small">The next chapter is yours.</p></div><div class="story-foot"><button class="share-btn" id="shareBtn">COPY MY RECAP ↗</button><span>DOCS WRAPPED · ${state.year}</span></div>`
  ];
  content.className='story-content slide-'+state.slide;
  content.innerHTML=screens[state.slide];
  if(last) $('#shareBtn').onclick=()=>{ const summary=`My ${state.year} Docs Wrapped: ${d.created.length} new Docs, ${d.docs.length} Docs created or last modified this year, ${d.totalWords.toLocaleString()} current words in the sample, ${d.totalRevisions} visible revisions. Most common content: ${d.categories[0]?.[0]||'unknown'}. Writing personality: ${d.personality}. #DocsWrapped`; navigator.clipboard.writeText(summary).then(()=>toast('Recap copied!')).catch(()=>toast('Could not access clipboard.')); };
}
render();
const savedClient=localStorage.getItem('docswrapped-client-id');
if(savedClient) { const input=$('#clientId'); if(input) input.value=savedClient; }
window.addEventListener('keydown',e=>{ if($('#story')&&!$('#story').hidden){if(e.key==='ArrowRight')changeSlide(1);if(e.key==='ArrowLeft')changeSlide(-1);if(e.key==='Escape'){$('#story').hidden=true;document.body.classList.remove('story-open');}} });
