/* Picks 1,2,5,6,7,8,9,10. No AI bullet writer, no cover letter. */
(function(){
const $=id=>document.getElementById(id);
const user=()=>{try{return localStorage.getItem('rb-user')||sessionStorage.getItem('rb-session')||'guest'}catch(e){return'guest'}};
const savedKey=()=>'rb-saved-'+user(), autoKey=()=>'rb-autosave-'+user();
let photoData='';
const origCollect=window.collect, origGenerate=window.generateResume, origDownload=window.downloadResume;
function extra(){return{languages:($('show-languages')&&$('show-languages').checked)?lines($('languages')?$('languages').value:''):[],achievements:($('show-achievements')&&$('show-achievements').checked)?lines($('achievements')?$('achievements').value:''):[],links:($('show-links')&&$('show-links').checked)?lines($('extra-links')?$('extra-links').value:''):[],font:$('resume-font')?$('resume-font').value:'Inter',accent:$('resume-color')?$('resume-color').value:'#0f766e',photo:photoData,
showLanguages:!!($('show-languages')&&$('show-languages').checked),showAchievements:!!($('show-achievements')&&$('show-achievements').checked),showLinks:!!($('show-links')&&$('show-links').checked),
languagesText:$('languages')?$('languages').value:'',achievementsText:$('achievements')?$('achievements').value:'',linksText:$('extra-links')?$('extra-links').value:''}}
window.collect=function(){return Object.assign(origCollect(),extra())};
function extraSections(d){let h='';if(d.languages&&d.languages.length)h+=section('Languages','<ul>'+d.languages.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>');
if(d.achievements&&d.achievements.length)h+=section('Achievements','<ul>'+d.achievements.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>');
if(d.links&&d.links.length)h+=section('Links','<ul>'+d.links.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>');return h}
function applyStyle(d){const out=$('resume-output');if(!out)return;out.style.setProperty('--rb-accent',d.accent||'#0f766e');
const inner=out.firstElementChild;if(inner&&d.font&&d.font!=='Template default')inner.style.fontFamily=d.font+',Inter,system-ui,sans-serif';
out.querySelectorAll('h3').forEach(h=>{h.style.color=d.accent;h.style.borderColor=d.accent})}
function renderNew(d){const contact=[d.phone,d.email,d.address,d.linkedin,d.github].filter(Boolean);
const exp=lines(d.employment).length?section('Experience','<ul>'+lines(d.employment).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'):'';
const proj=d.projects.length?section('Projects',d.projects.map(p=>'<p><strong>'+esc(p.title)+'</strong>'+(p.duration?' ('+esc(p.duration)+')':'')+'</p><ul>'+lines(p.description).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>').join('')):'';
const edu=d.education.length?section('Education',d.education.map(e=>'<p><strong>'+esc(e.type)+'</strong> - '+esc(e.details)+(e.gpa?' | GPA: '+esc(e.gpa):'')+'</p>').join('')):'';
const cert=d.certifications.length?section('Certifications','<ul>'+d.certifications.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'):'';
const sum=d.summary?section('Professional Summary','<p>'+esc(d.summary)+'</p>'):'';
if(d.template==='Photo'){const initials=(d.name||'Your Name').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
return '<div class="ats-resume tpl-photo"><aside class="tpl-photo-side">'+(d.photo?'<img src="'+d.photo+'" alt="Profile photo">':'<div class="photo-placeholder">'+esc(initials)+'</div>')+section('Contact','<ul>'+contact.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>')+section('Skills','<ul>'+d.skills.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>')+cert+'</aside><div class="tpl-photo-main"><h2>'+esc(d.name||'Your Name')+'</h2>'+sum+exp+proj+edu+extraSections(d)+'</div></div>'}
return '<div class="ats-resume tpl-fresher"><div class="tpl-fresher-head"><h2>'+esc(d.name||'Your Name')+'</h2><p class="contact">'+contact.map(esc).join(' | ')+'</p></div>'+sum+section('Skills','<div class="skill-pills">'+d.skills.map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>')+edu+proj+exp+cert+extraSections(d)+'</div>'}
window.generateResume=function(scroll){const d=window.collect();window.lastResume=d;
if(d.template==='Photo'||d.template==='Fresher'){const sc=document.querySelector('.preview-scroll'),st=sc?sc.scrollTop:0;$('resume-output').innerHTML=renderNew(d);if(sc)sc.scrollTop=st}
else{origGenerate(scroll);const inner=$('resume-output').firstElementChild;const ex=extraSections(d);if(inner&&ex)inner.insertAdjacentHTML('beforeend',ex)}
applyStyle(d);autosave(d)};
/* state save/restore */
function snapshot(){const d=window.collect();d._jd=$('job-description')?$('job-description').value:'';return d}
function restore(d){if(!d)return;const set=(id,v)=>{if($(id))$(id).value=v||''};
set('name',d.name);set('phone',d.phone);set('email',d.email);set('address',d.address);set('github',d.github);set('linkedin',d.linkedin);set('summary',d.summary);
set('employment',d.employment);set('employment-start',d.employmentStart);set('employment-end',d.employmentEnd);set('certifications',(d.certifications||[]).join('\n'));set('job-description',d._jd);
educationItems.length=0;(d.education||[]).forEach(e=>educationItems.push(e));renderEducation();
projectItems.length=0;(d.projects||[]).forEach(p=>projectItems.push(p));
$('project-list').innerHTML=projectItems.map(x=>'<div class="project-item"><h4>'+esc(x.title)+'</h4>'+lines(x.description).map(l=>'<p>• '+esc(l)+'</p>').join('')+'</div>').join('');
document.querySelectorAll('#programming-skills input,#hardware-skills input').forEach(i=>i.checked=false);(d.skills||[]).forEach(s=>addSkillValue('programming-skills',s));
if(d.education&&d.education[0]){set('education-type',d.education[0].type);set('education-details',d.education[0].details);set('gpa',d.education[0].gpa);set('education-start',d.education[0].start);set('education-end',d.education[0].end)}
set('languages',d.languagesText||(d.languages||[]).join('\n'));set('achievements',d.achievementsText||(d.achievements||[]).join('\n'));set('extra-links',d.linksText||(d.links||[]).join('\n'));
if($('show-languages'))$('show-languages').checked=d.showLanguages!==false;if($('show-achievements'))$('show-achievements').checked=d.showAchievements!==false;if($('show-links'))$('show-links').checked=d.showLinks!==false;
if($('resume-font')&&d.font)$('resume-font').value=d.font;if($('resume-color')&&d.accent)$('resume-color').value=d.accent;photoData=d.photo||'';
selectTemplate(d.template||'ATS')}
let autoTimer=null,suppressAutosave=false;
function autosave(d){if(suppressAutosave)return;clearTimeout(autoTimer);autoTimer=setTimeout(()=>{try{const s=snapshot();if(s.photo&&s.photo.length>900000)s.photo='';localStorage.setItem(autoKey(),JSON.stringify(s));const n=$('autosave-note');if(n)n.textContent='Auto-saved '+new Date().toLocaleTimeString()}catch(e){}},400)}
/* 1 saved resumes */
function getSaved(){try{return JSON.parse(localStorage.getItem(savedKey())||'[]')}catch(e){return[]}}
function setSaved(a){localStorage.setItem(savedKey(),JSON.stringify(a));renderSaved()}
window.saveResume=function(){const d=snapshot();const title=(d.name||'Untitled resume')+' — '+(d.template||'ATS');const a=getSaved();a.unshift({id:Date.now(),title,updated:new Date().toISOString(),data:d});setSaved(a);alert('Resume saved in My resumes.')};
window.renderSaved=function(){const box=$('saved-list');if(!box)return;const a=getSaved();
box.innerHTML=a.length?a.map((r,i)=>'<div class="saved-item"><div><b>'+esc(r.title)+'</b><small>'+new Date(r.updated).toLocaleString()+'</small></div><div class="saved-actions"><button type="button" onclick="editSaved('+i+')">Edit</button><button type="button" class="btn-ghost" onclick="duplicateSaved('+i+')">Duplicate</button><button type="button" class="btn-ghost" onclick="deleteSaved('+i+')">Delete</button></div></div>').join(''):'<p>No saved resumes yet. Tap Save resume.</p>'};
window.editSaved=i=>{restore(getSaved()[i].data);window.scrollTo({top:0,behavior:'smooth'})};
window.duplicateSaved=i=>{const a=getSaved();const c=JSON.parse(JSON.stringify(a[i]));c.id=Date.now();c.title+=' copy';c.updated=new Date().toISOString();a.unshift(c);setSaved(a)};
window.deleteSaved=i=>{if(!confirm('Delete this saved resume?'))return;const a=getSaved();a.splice(i,1);setSaved(a)};
window.newResume=function(){if(!confirm('Start a new blank resume? Auto-save will be cleared.'))return;localStorage.removeItem(autoKey());location.reload()};

/* Clear all data: inline confirm + undo, no alert. Keeps saved resumes/accounts/appearance. */
const origSkillValues={};['programming-skills','hardware-skills'].forEach(id=>{const el=$(id);origSkillValues[id]=el?[...el.querySelectorAll('input')].map(i=>i.value):[]});
let clearBackup=null,clearConfirmTimer=null;
function showClearBox(msg,mode){const box=$('clear-box');if(!box)return;box.hidden=false;$('clear-msg').textContent=msg;
$('clear-yes').hidden=mode!=='confirm';$('clear-cancel').hidden=mode!=='confirm';$('clear-undo').hidden=mode!=='done'}
window.askClearData=function(){showClearBox('Clear all data? Form, preview and auto-save will reset. Saved resumes and account stay.','confirm');
clearTimeout(clearConfirmTimer);clearConfirmTimer=setTimeout(()=>{const b=$('clear-box');if(b)b.hidden=true},8000);const y=$('clear-yes');if(y)y.focus()};
window.cancelClearData=function(){clearTimeout(clearConfirmTimer);const b=$('clear-box');if(b)b.hidden=true};
window.confirmClearData=function(){clearTimeout(clearConfirmTimer);
clearBackup={data:snapshot(),importText:$('import-text')?$('import-text').value:'',shareLink:$('share-link')?$('share-link').value:''};
suppressAutosave=true;clearTimeout(autoTimer);
try{localStorage.removeItem(autoKey())}catch(e){}
document.querySelectorAll('.frame-data input,.frame-data textarea,.frame-data select').forEach(el=>{
 if(el.type==='checkbox'){el.checked=el.id.startsWith('show-')}
 else if(el.type==='file'){el.value=''}
 else if(el.id==='education-type'){el.value='BTech'}
 else if(el.id==='resume-font'){el.value='Template default'}
 else if(el.id==='resume-color'){el.value='#0f766e'}
 else if(el.id==='template-type'){el.value='ATS'}
 else{el.value=''}});
['programming-skills','hardware-skills'].forEach(id=>{const el=$(id);if(!el)return;
 [...el.querySelectorAll('label')].forEach(l=>{const i=l.querySelector('input');if(i&&!origSkillValues[id].includes(i.value))l.remove();else if(i)i.checked=false})});
educationItems.length=0;projectItems.length=0;renderEducation();
const pl=$('project-list');if(pl)pl.innerHTML='';
photoData='';
['missing-keywords','bullet-warnings'].forEach(id=>{if($(id))$(id).innerHTML=''});
const st=$('import-status');if(st){st.textContent='';st.className='import-status'}
const itb=$('import-text-box');if(itb)itb.hidden=true;
const sb=$('share-box');if(sb)sb.style.display='none';
document.querySelectorAll('.tpl-card').forEach(c=>{const on=c.dataset.template==='ATS';c.classList.toggle('selected',on);c.setAttribute('aria-checked',on?'true':'false')});
const out=$('resume-output');if(out)out.innerHTML='<div class="placeholder"><h3>Your resume will appear here</h3><p>Start typing your name in the Enter your data frame.</p></div>';
window.lastResume=window.collect();
const n=$('autosave-note');if(n)n.textContent='Data cleared. Auto-save is on.';
showClearBox('All data cleared. Saved resumes and account are safe.','done');
setTimeout(()=>{suppressAutosave=false},600);
const nameEl=$('name');if(nameEl)nameEl.focus()};
window.undoClearData=function(){if(!clearBackup)return;suppressAutosave=false;
restore(clearBackup.data);
if($('import-text'))$('import-text').value=clearBackup.importText||'';
if(clearBackup.shareLink&&$('share-link')){$('share-link').value=clearBackup.shareLink;const sb=$('share-box');if(sb)sb.style.display='flex'}
clearBackup=null;const b=$('clear-box');if(b)b.hidden=true;
const n=$('autosave-note');if(n)n.textContent='Clear undone. Your data is back.'};
/* 5 share */
function b64e(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64d(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return decodeURIComponent(escape(atob(s)))}
window.shareResume=function(){const d=snapshot();if(d.photo&&d.photo.length>300000)d.photo='';const url=location.origin+location.pathname+'#share='+b64e(JSON.stringify(d));
const box=$('share-box'),inp=$('share-link');if(box&&inp){box.style.display='flex';inp.value=url;inp.select()}
if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>alert('Share link copied. Anyone with link can view this resume.')).catch(()=>{})};
window.copyShare=function(){const inp=$('share-link');if(inp){inp.select();navigator.clipboard&&navigator.clipboard.writeText(inp.value);alert('Share link copied.')}};
/* 2 import */
function importStatus(msg,kind){const n=$('import-status');if(n){n.textContent=msg;n.className='import-status'+(kind?' import-'+kind:'')}}
function loadScript(urls,globalName,timeoutMs){return new Promise(async(resolve,reject)=>{
  if(window[globalName])return resolve(window[globalName]);
  let lastErr=null;
  for(const url of urls){
    try{await new Promise((res,rej)=>{const s=document.createElement('script');s.src=url;s.async=true;
      const t=setTimeout(()=>rej(new Error('loading timed out')),timeoutMs||45000);
      s.onload=()=>{clearTimeout(t);window[globalName]?res():rej(new Error('library did not start'))};
      s.onerror=()=>{clearTimeout(t);rej(new Error('could not download reader library'))};
      document.head.appendChild(s)});return resolve(window[globalName])}
    catch(e){lastErr=e}
  }
  reject(new Error('Reader library could not load. Check internet and try again. ('+(lastErr&&lastErr.message||'load failed')+')'))})}
async function loadPdfJs(){
  const lib=await loadScript([
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
    'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js'],'pdfjsLib');
  try{lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}catch(e){}
  return lib}
async function pdfText(file){
  const lib=await loadPdfJs();
  const buf=await file.arrayBuffer();
  let pdf;
  try{pdf=await lib.getDocument({data:new Uint8Array(buf)}).promise}
  catch(e){
    if(/password/i.test(e&&e.message||''))throw new Error('This PDF is password protected. Remove the password, or import a photo/text instead.');
    /* worker may fail on some phones: retry with worker from another CDN, then no-worker */
    try{lib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      pdf=await lib.getDocument({data:new Uint8Array(buf.slice(0))}).promise}
    catch(e2){throw new Error('PDF reader failed: '+((e2&&e2.message)||(e&&e.message)||'unknown error'))}
  }
  let out='';
  for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const tc=await page.getTextContent();let lastY=null;
    tc.items.forEach(it=>{if(lastY!==null&&Math.abs(it.transform[5]-lastY)>2)out+='\n';out+=it.str+' ';lastY=it.transform[5]});out+='\n'}
  if(out.replace(/\s/g,'').length>=40)return out;
  /* Scanned / image PDF: render pages and OCR them */
  importStatus('This PDF has no readable text (scanned). Reading it as photo... please wait.');
  let ocr='';
  const pages=Math.min(pdf.numPages,3);
  for(let p=1;p<=pages;p++){
    const page=await pdf.getPage(p);const vp=page.getViewport({scale:2});
    const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));
    if(blob)ocr+=await ocrText(blob,'PDF page '+p+'/'+pages)+'\n';
  }
  if(!ocr.trim())throw new Error('No text found in this PDF. It may be a scanned image with unclear text. Try a clear photo or paste text.');
  return ocr}
function parseImport(text){const set=(id,v)=>{if(v&&$(id))$(id).value=v};const ls=text.split(/\n+/).map(x=>x.trim()).filter(Boolean);
const email=(text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[])[0];set('email',email);
const phone=(text.match(/(\+?\d[\d\s-]{8,}\d)/)||[])[1];set('phone',phone&&phone.trim());
const gh=(text.match(/github\.com\/[\w-]+/i)||[])[0];if(gh)set('github','https://'+gh);
const li=(text.match(/linkedin\.com\/in\/[\w-]+/i)||[])[0];if(li)set('linkedin','https://'+li);
const nameLine=ls.find(l=>/^[A-Za-z][A-Za-z .]{2,40}$/.test(l)&&!/resume|curriculum|summary|skills|education|experience|projects/i.test(l));set('name',nameLine);
const sectionText=(names,next)=>{const low=text.toLowerCase();let start=-1;names.forEach(n=>{const i=low.indexOf(n);if(i>=0&&(start<0||i<start))start=i});if(start<0)return'';
let end=text.length;next.forEach(n=>{const i=low.indexOf(n,start+4);if(i>start&&i<end)end=i});return text.slice(start,end).replace(/^[^:\n]*:?\s*/,'').trim()};
set('summary',sectionText(['professional summary','summary','objective'],['skills','experience','projects','education']).slice(0,600));
set('employment',sectionText(['experience','employment','work history'],['projects','education','skills','certifications']).slice(0,1200));
set('certifications',sectionText(['certifications','certificates'],['languages','achievements','links']).slice(0,600));
set('languages',sectionText(['languages'],['achievements','links','certifications']).slice(0,300));
set('achievements',sectionText(['achievements'],['languages','links']).slice(0,600));
const edu=sectionText(['education'],['skills','projects','experience','certifications']);if(edu)set('education-details',edu.split('\n')[0].slice(0,160));
try{(typeof KEYWORDS!=='undefined'?KEYWORDS:[]).forEach(k=>{if(text.toLowerCase().includes(k.toLowerCase()))addSkillValue('programming-skills',k)})}catch(e){}
try{generateResume(false)}catch(e){}}
async function shrinkImage(file){
  /* Large phone photos can crash OCR on mobile: downscale to max 2000px JPEG */
  try{
    let bmp=null;
    if(window.createImageBitmap){try{bmp=await createImageBitmap(file)}catch(e){}}
    if(!bmp){bmp=await new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);
      img.onload=()=>{URL.revokeObjectURL(u);res(img)};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('photo format not supported by this browser (try JPG/PNG screenshot)'))};img.src=u})}
    const w=bmp.width,h=bmp.height,max=2000;
    if(w<=max&&h<=max&&file.size<4000000)return file;
    const scale=Math.min(1,max/Math.max(w,h));
    const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));
    return blob||file;
  }catch(e){if(/not supported/.test(e.message))throw e;return file}}
async function ocrText(file,label){
  importStatus('Reading '+(label||'photo')+'... first time may take 20-40 seconds. Please wait.');
  const T=await loadScript([
    'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
    'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'],'Tesseract',60000);
  const img=await shrinkImage(file);
  let timer;
  const timeout=new Promise((_,rej)=>{timer=setTimeout(()=>rej(new Error('Photo reading timed out. Try a smaller, clear JPG/PNG photo, or paste text.')),180000)});
  try{
    const r=await Promise.race([T.recognize(img,'eng',{logger:m=>{if(m.status==='recognizing text')importStatus('Reading '+(label||'photo')+'... '+Math.round((m.progress||0)*100)+'%')}}),timeout]);
    const text=r&&r.data?r.data.text:'';
    if(!text.trim())throw new Error('No text found in this photo. Use a clear, straight, full-page photo.');
    return text;
  }finally{clearTimeout(timer)}}
async function docxText(file){
  const M=await loadScript([
    'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
    'https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js'],'mammoth');
  const buf=await file.arrayBuffer();
  const r=await M.extractRawText({arrayBuffer:buf});
  if(!r||!r.value||!r.value.trim())throw new Error('No text found in this Word file.');
  return r.value}
window.toggleImportText=function(){const b=$('import-text-box');if(b){b.hidden=!b.hidden;if(!b.hidden)$('import-text').focus()}};
window.importPastedText=function(){const v=$('import-text')?$('import-text').value.trim():'';if(!v){importStatus('Paste your resume text first.','error');return}
try{parseImport(v);importStatus('Text imported. Please check every field.','success')}catch(e){importStatus('Could not read this text: '+(e.message||e),'error')}};
window.importResume=async function(input){const f=input.files&&input.files[0];if(!f)return;
  let kind='Text';
  try{
    if(f.size===0)throw new Error('This file is empty (0 bytes). Choose the file again.');
    if(f.size>25*1024*1024)throw new Error('File is too large ('+Math.round(f.size/1048576)+' MB). Use a file under 25 MB.');
    /* Detect by file content, not only name/type (phones often give empty type) */
    const head=new Uint8Array(await f.slice(0,8).arrayBuffer());
    const magic=String.fromCharCode.apply(null,[...head]);
    const isPdf=magic.startsWith('%PDF')||/\.pdf$/i.test(f.name)||f.type==='application/pdf';
    const isDocx=/\.docx$/i.test(f.name)||(head[0]===0x50&&head[1]===0x4B&&/word|docx/i.test(f.type+' '+f.name));
    const isImg=/^image\//.test(f.type)||/\.(png|jpe?g|webp|bmp|gif|heic|heif)$/i.test(f.name)||
      (head[0]===0x89&&head[1]===0x50)||(head[0]===0xFF&&head[1]===0xD8)||magic.startsWith('GIF')||magic.startsWith('RIFF');
    let text='';
    if(isPdf){kind='PDF';importStatus('Reading PDF...');text=await pdfText(f)}
    else if(isDocx){kind='Word file';importStatus('Reading Word file...');text=await docxText(f)}
    else if(isImg){kind='Photo';text=await ocrText(f)}
    else if(/\.(doc)$/i.test(f.name))throw new Error('Old .doc files are not supported. Save as PDF or .docx, or paste text.');
    else{kind='Text';importStatus('Reading text file...');text=await f.text();
      if(/[\x00-\x08\x0E-\x1F]/.test(text.slice(0,2000)))throw new Error('This is not a text file. Import PDF, photo, Word (.docx), or paste text.')}
    if(!text||!text.trim())throw new Error('No text found in this file.');
    /* Keep extracted text visible so user can check / re-fill */
    const box=$('import-text-box'),ta=$('import-text');
    if(box&&ta){ta.value=text.trim().slice(0,20000)}
    parseImport(text);
    importStatus(kind+' imported. Please check every field and correct mistakes.','success');
  }catch(e){
    console.error('Import failed',e);
    importStatus('Could not read this file. Reason: '+((e&&e.message)||'unknown error')+' You can also paste resume text with Import Text.','error');
  }
  input.value=''};
/* photo */
document.addEventListener('change',e=>{if(e.target.id==='photo'&&e.target.files[0]){const r=new FileReader();r.onload=()=>{photoData=r.result;generateResume(false)};r.readAsDataURL(e.target.files[0])}});
/* PDF custom when needed */
function hexRgb(h){const n=parseInt((h||'#0f766e').slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
window.downloadResume=function(){const d=window.collect();const needs=d.template==='Photo'||d.template==='Fresher'||extraSections(d)||(d.accent&&d.accent.toLowerCase()!=='#0f766e')||(d.font&&d.font!=='Template default');
if(!needs){origDownload();return}
const JsPDF=window.jspdf&&window.jspdf.jsPDF;if(!JsPDF){alert('PDF library loading. Try again.');return}
const doc=new JsPDF({unit:'pt',format:'a4'});const accent=hexRgb(d.accent);const fontMap={Inter:'helvetica',Arial:'helvetica',Georgia:'times','Times New Roman':'times','Courier New':'courier'};
const font=fontMap[d.font]||'helvetica';let x=48,w=499,y=54;
if(d.template==='Photo'){doc.setFillColor(6,78,59);doc.rect(0,0,185,842,'F');x=212;w=335;
if(d.photo){try{doc.addImage(d.photo,'JPEG',42,44,100,100)}catch(e){}}
doc.setTextColor(255,255,255);doc.setFont(font,'bold');doc.setFontSize(11);doc.text('CONTACT',28,176);doc.setFont(font,'normal');doc.setFontSize(9);
let sy=194;[d.phone,d.email,d.address,d.linkedin,d.github].filter(Boolean).forEach(c=>{doc.splitTextToSize(c,132).forEach(l=>{doc.text(l,28,sy);sy+=12});sy+=4});
doc.setFont(font,'bold');doc.setFontSize(11);doc.text('SKILLS',28,sy+10);sy+=28;doc.setFont(font,'normal');d.skills.forEach(s=>{doc.text('- '+s,28,sy);sy+=13})}
const need=h=>{if(y+h>800){doc.addPage();y=54}};
const text=(s,size,bold,gap,align)=>{doc.setFont(font,bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(20,20,20);doc.splitTextToSize(String(s),w).forEach(l=>{need(size+4);doc.text(l,align==='center'?x+w/2:x,y,{align:align||'left'});y+=size+4});y+=gap||4};
const head=t=>{need(32);y+=8;doc.setFont(font,'bold');doc.setFontSize(12);doc.setTextColor(accent[0],accent[1],accent[2]);doc.text(t.toUpperCase(),d.template==='Fresher'?x+w/2:x,y,{align:d.template==='Fresher'?'center':'left'});y+=5;doc.setDrawColor(accent[0],accent[1],accent[2]);doc.line(x,y,x+w,y);y+=16};
const bullets=a=>a.forEach(b=>{doc.setFont(font,'normal');doc.setFontSize(10.5);doc.setTextColor(20,20,20);doc.splitTextToSize(b,w-14).forEach((l,i)=>{need(15);doc.text((i? '  ':'- ')+l,x,y);y+=14});y+=2});
text(d.name||'Resume',22,true,2,d.template==='Fresher'?'center':'left');
if(d.template!=='Photo')text([d.phone,d.email,d.address,d.linkedin,d.github].filter(Boolean).join(' | '),10,false,6,d.template==='Fresher'?'center':'left');
if(d.summary){head('Professional Summary');text(d.summary,10.5)}
if(d.template!=='Photo'&&d.skills.length){head('Skills');text(d.skills.join(', '),10.5)}
if(d.education.length&&d.template==='Fresher'){head('Education');d.education.forEach(e=>text(e.type+' - '+e.details+(e.gpa?' | GPA: '+e.gpa:''),10.5))}
if(d.projects.length){head('Projects');d.projects.forEach(p=>{text(p.title+(p.duration?' ('+p.duration+')':''),11,true,1);bullets(lines(p.description))})}
if(lines(d.employment).length){head('Experience');bullets(lines(d.employment))}
if(d.education.length&&d.template!=='Fresher'){head('Education');d.education.forEach(e=>text(e.type+' - '+e.details+(e.gpa?' | GPA: '+e.gpa:''),10.5))}
if(d.certifications.length&&d.template!=='Photo'){head('Certifications');bullets(d.certifications)}
if(d.languages.length){head('Languages');bullets(d.languages)}
if(d.achievements.length){head('Achievements');bullets(d.achievements)}
if(d.links.length){head('Links');bullets(d.links)}
doc.save(((d.name||'resume').replace(/[^\w-]+/g,'-')||'resume')+'.pdf')};
/* 10 DOCX via JSZip */
window.downloadDocx=async function(){const d=window.collect();
if(!window.JSZip){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
const xe=s=>esc(s);const P=(t,style,bold,size)=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+'<w:r><w:rPr>'+(bold?'<w:b/>':'')+(size?'<w:sz w:val="'+size+'"/>':'')+'<w:rFonts w:ascii="'+xe(d.font||'Calibri')+'" w:hAnsi="'+xe(d.font||'Calibri')+'"/><w:color w:val="'+(d.accent||'#0f766e').slice(1)+'"/></w:rPr><w:t xml:space="preserve">'+xe(t)+'</w:t></w:r></w:p>';
let body=P(d.name||'Resume','Title',true,44)+P([d.phone,d.email,d.address,d.linkedin,d.github].filter(Boolean).join(' | '),'',false,20);
const sec=(t,items,bul)=>{if(!items||!items.length)return;body+=P(t,'Heading1',true,26);items.forEach(i=>body+=P((bul?'• ':'')+i,'',false,21))};
if(d.summary)sec('Professional Summary',[d.summary]);sec('Skills',[d.skills.join(', ')]);
sec('Experience',lines(d.employment),true);d.projects.forEach(p=>{body+=P('Projects','Heading1',true,26);body+=P(p.title+(p.duration?' ('+p.duration+')':''),'',true,22);lines(p.description).forEach(l=>body+=P('• '+l,'',false,21))});
sec('Education',d.education.map(e=>e.type+' - '+e.details+(e.gpa?' | GPA: '+e.gpa:'')));
sec('Certifications',d.certifications,true);sec('Languages',d.languages,true);sec('Achievements',d.achievements,true);sec('Links',d.links,true);
const zip=new JSZip();
zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
zip.folder('_rels').file('.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
zip.folder('word').file('document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr></w:body></w:document>');
zip.folder('word').file('styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="Heading 1"/><w:basedOn w:val="Normal"/></w:style></w:styles>');
const blob=await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=((d.name||'resume').replace(/[^\w-]+/g,'-')||'resume')+'.docx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
/* init: share view or autosave restore */
document.addEventListener('DOMContentLoaded',()=>{renderSaved();
if(location.hash.startsWith('#share=')){try{const d=JSON.parse(b64d(location.hash.slice(7)));document.body.classList.add('share-view');restore(d);return}catch(e){}}
try{const a=JSON.parse(localStorage.getItem(autoKey())||'null');if(a&&(a.name||a.summary||a.email)){restore(a);const n=$('autosave-note');if(n)n.textContent='Auto-saved data restored.';return}}catch(e){}
generateResume(false)});
})();
