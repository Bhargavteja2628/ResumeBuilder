const educationItems=[];const projectItems=[];let lastResume=null;
const ACTION_VERBS=['Built','Developed','Created','Improved','Automated','Designed','Implemented','Reduced','Increased','Led','Delivered','Optimized','Engineered','Launched','Managed','Analyzed','Tested','Deployed','Integrated','Achieved'];
const KEYWORDS=['Python','JavaScript','TypeScript','Java','C++','C#','Go','PHP','Ruby','HTML','CSS','React','Angular','Vue','Node.js','Express','Django','Flask','Spring','SQL','MySQL','PostgreSQL','MongoDB','Firebase','Supabase','REST API','GraphQL','Git','GitHub','Docker','Kubernetes','AWS','Azure','GCP','Linux','Machine Learning','Deep Learning','Data Analysis','Pandas','NumPy','scikit-learn','TensorFlow','PyTorch','Excel','Power BI','Tableau','Figma','UI Design','UX Design','Testing','Selenium','Agile','Scrum','Communication','Teamwork','Problem Solving','Data Structures','Algorithms','OOP','DBMS','Operating Systems','Computer Networks','Embedded Systems','Networking','Vercel','Jupyter Notebook','Artificial Intelligence','NLP','Computer Vision','Android','Flutter','React Native','WordPress','SEO','Digital Marketing','Sales','Customer Support'];
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function val(id){const e=document.getElementById(id);return e?e.value.trim():''}
function lines(s){return String(s||'').split(/\n+/).map(x=>x.replace(/^[-•*]\s*/,'').trim()).filter(Boolean)}
function addEducation(){const item={type:val('education-type'),details:val('education-details'),gpa:val('gpa'),start:val('education-start'),end:val('education-end')};if(!item.details){alert('Please enter education details.');return}educationItems.push(item);renderEducation()}
function renderEducation(){document.getElementById('education-list').innerHTML=educationItems.map(e=>`<div><strong>${esc(e.type)}</strong> - ${esc(e.details)}${e.gpa?' | GPA: '+esc(e.gpa):''}${(e.start||e.end)?' | '+esc(e.start)+' - '+esc(e.end||'Present'):''}</div>`).join('')}
function addProject(){const p={title:val('project-title'),description:val('project-description'),duration:val('project-duration')};if(!p.title||!p.description){alert('Please fill project title and description.');return}projectItems.push(p);document.getElementById('project-list').innerHTML=projectItems.map(x=>`<div class="project-item"><h4>${esc(x.title)}</h4>${lines(x.description).map(l=>`<p>• ${esc(l)}</p>`).join('')}${x.duration?`<p><strong>Duration:</strong> ${esc(x.duration)}</p>`:''}</div>`).join('');['project-title','project-description','project-duration'].forEach(id=>document.getElementById(id).value='')}
function addSkill(listId,inputId){const skill=val(inputId);if(!skill){alert('Please enter a skill.');return}addSkillValue(listId,skill);document.getElementById(inputId).value=''}
function addSkillValue(listId,skill){const list=document.getElementById(listId);const existing=[...list.querySelectorAll('input')].find(i=>i.value.toLowerCase()===skill.toLowerCase());if(existing){existing.checked=true;return}const label=document.createElement('label');const cb=document.createElement('input');cb.type='checkbox';cb.value=skill;cb.checked=true;label.appendChild(cb);label.appendChild(document.createTextNode(' '+skill));list.appendChild(label)}
function addProgrammingSkill(){addSkill('programming-skills','custom-programming-skill')}
function addHardwareSkill(){addSkill('hardware-skills','custom-hardware-skill')}
function collect(){const skills=[...document.querySelectorAll('#programming-skills input:checked,#hardware-skills input:checked')].map(i=>i.value);
const education=[...educationItems];const eduDetails=val('education-details');
if(eduDetails&&!education.some(e=>e.details===eduDetails))education.push({type:val('education-type'),details:eduDetails,gpa:val('gpa'),start:val('education-start'),end:val('education-end')});
const projects=[...projectItems];const pTitle=val('project-title'),pDesc=val('project-description');
if((pTitle||pDesc)&&!projects.some(p=>p.title===pTitle&&p.description===pDesc))projects.push({title:pTitle||'Project',description:pDesc,duration:val('project-duration')});
return{template:val('template-type')||'ATS',name:val('name'),phone:val('phone'),email:val('email'),address:val('address'),github:val('github'),linkedin:val('linkedin'),summary:val('summary'),employment:val('employment'),employmentStart:val('employment-start'),employmentEnd:val('employment-end'),certifications:lines(val('certifications')),skills,education,projects}}
function resumeText(d){return[d.name,d.summary,d.employment,d.skills.join(' '),d.certifications.join(' '),d.education.map(e=>e.type+' '+e.details).join(' '),d.projects.map(p=>p.title+' '+p.description).join(' ')].join(' ').toLowerCase()}
function checkKeywords(){const jd=val('job-description');const box=document.getElementById('missing-keywords');if(!jd){box.innerHTML='<div class="warning">Paste a job description first.</div>';return}const jdLow=' '+jd.toLowerCase()+' ';const text=resumeText(collect());const inJd=KEYWORDS.filter(k=>jdLow.includes(k.toLowerCase()));const missing=inJd.filter(k=>!text.includes(k.toLowerCase()));const found=inJd.filter(k=>text.includes(k.toLowerCase()));if(!inJd.length){box.innerHTML='<div class="warning">No known skill keywords found in this job description. Try pasting the full job description.</div>';return}box.innerHTML=(found.length?`<div class="good">Already in your resume: ${found.map(esc).join(', ')}</div>`:'')+(missing.length?`<p><strong>Missing keywords</strong> (add only if you truly know them):</p>`+missing.map(k=>`<span class="keyword-chip">${esc(k)}<button type="button" onclick="addMissingKeyword('${esc(k).replace(/'/g,"\\'")}')">+ Add</button></span>`).join(''):'<div class="good">No missing keywords from this job description. Good!</div>')}
function addMissingKeyword(k){addSkillValue('programming-skills',k);checkKeywords()}
function bulletIssues(){const all=[...lines(val('employment')),...lines(val('project-description')),...projectItems.flatMap(p=>lines(p.description))];return all.map(b=>{const first=b.split(/\s+/)[0].replace(/[^A-Za-z]/g,'');const hasVerb=ACTION_VERBS.some(v=>v.toLowerCase()===first.toLowerCase());const hasNumber=/\d/.test(b);return{b,hasVerb,hasNumber}}).filter(x=>!x.hasVerb||!x.hasNumber)}
function checkBullets(){const box=document.getElementById('bullet-warnings');const issues=bulletIssues();if(!lines(val('employment')).length&&!lines(val('project-description')).length&&!projectItems.length){box.innerHTML='<div class="warning">Write Experience or Project bullets first, then check.</div>';return}box.innerHTML=issues.length?issues.map(x=>`<div class="warning">“${esc(x.b)}” — ${!x.hasVerb?'start with an action verb (Built, Developed, Improved). ':''}${!x.hasNumber?'add a number (users, %, hours, projects).':''}</div>`).join(''):'<div class="good">All bullets start with an action verb and have a number. Good!</div>'}
function improveLine(b){const first=b.split(/\s+/)[0].replace(/[^A-Za-z]/g,'');if(ACTION_VERBS.some(v=>v.toLowerCase()===first.toLowerCase()))return b;const clean=b.charAt(0).toLowerCase()+b.slice(1);return 'Built '+clean}
function improveBullets(){['employment','project-description'].forEach(id=>{const e=document.getElementById(id);if(e&&e.value.trim())e.value=lines(e.value).map(improveLine).join('\n')});checkBullets()}
function section(title,inner){return inner?`<h3>${title}</h3>${inner}`:''}
function selectTemplate(t){const e=document.getElementById('template-type');if(e)e.value=t;document.querySelectorAll('.tpl-card').forEach(c=>{const on=c.dataset.template===t;c.classList.toggle('selected',on);c.setAttribute('aria-checked',on?'true':'false')});generateResume(false)}
function loadSampleJD(){const e=document.getElementById('job-description');if(!e)return;e.value='Python Full Stack Developer / AI Intern\n\nWe are looking for a Python Full Stack Developer Intern with strong skills in Python, JavaScript, HTML, CSS and SQL. You will build web applications using REST API, Git and GitHub, and deploy projects on Vercel.\n\nRequired skills: Python, JavaScript, HTML, CSS, SQL, MySQL, REST API, Git, GitHub, Vercel, Machine Learning, Pandas, NumPy, scikit-learn, Data Analysis, Docker, AWS, Communication, Problem Solving, Data Structures, Algorithms.\n\nGood to have: React, Node.js, MongoDB, Supabase, Testing, Agile.';e.focus()}
function generateResume(scroll){const d=collect();lastResume=d;
const contactParts=[d.phone,d.email,d.address,d.linkedin,d.github].filter(Boolean);
const contact=contactParts.map(esc).join(' | ');
const empLines=lines(d.employment);
const exp=empLines.length?((d.employmentStart||d.employmentEnd)?`<p><strong>${esc(d.employmentStart)} - ${esc(d.employmentEnd||'Present')}</strong></p>`:'')+`<ul>${empLines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:'';
const proj=d.projects.length?d.projects.map(p=>`<p><strong>${esc(p.title)}</strong>${p.duration?' ('+esc(p.duration)+')':''}</p><ul>${lines(p.description).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`).join(''):'';
const edu=d.education.length?d.education.map(e=>`<p><strong>${esc(e.type)}</strong> - ${esc(e.details)}${e.gpa?' | GPA: '+esc(e.gpa):''}${(e.start||e.end)?' | '+esc(e.start)+' - '+esc(e.end||'Present'):''}</p>`).join(''):'';
const summarySec=section('Professional Summary',d.summary?`<p>${esc(d.summary)}</p>`:'');
const skillsSec=section('Skills',d.skills.length?`<p>${d.skills.map(esc).join(', ')}</p>`:'');
const skillsListSec=section('Skills',d.skills.length?`<ul>${d.skills.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:'');
const expSec=section('Experience',exp),projSec=section('Projects',proj),eduSec=section('Education',edu);
const certSec=section('Certifications',d.certifications.length?`<ul>${d.certifications.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:'');
const nameHtml=d.name?`<h2>${esc(d.name)}</h2>`:'';
const contactHtml=contact?`<p class="contact">${contact}</p>`:'';
const contactList=contactParts.length?`<h3>Contact</h3><ul>${contactParts.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:'';
let html='';
if(d.template==='Modern'){
html=`<div class="ats-resume tpl-modern"><aside class="tpl-sidebar">${contactList}${skillsListSec}${certSec}</aside><div class="tpl-main">${nameHtml}${summarySec}${expSec}${projSec}${eduSec}</div></div>`;
}else if(d.template==='Classic'){
html=`<div class="ats-resume tpl-classic"><div class="tpl-center-head">${nameHtml}${contactHtml}</div>${summarySec}${skillsSec}${expSec}${projSec}${eduSec}${certSec}</div>`;
}else if(d.template==='Minimal'){
html=`<div class="ats-resume tpl-minimal"><div class="tpl-min-head"><div>${nameHtml}</div><div class="tpl-min-contact">${contactParts.map(c=>`<div>${esc(c)}</div>`).join('')}</div></div>${summarySec}${skillsSec}${expSec}${projSec}${eduSec}${certSec}</div>`;
}else if(d.template==='Executive'){
const skills2=section('Skills',d.skills.length?`<ul class="tpl-skills2">${d.skills.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:'');
html=`<div class="ats-resume tpl-exec"><div class="tpl-exec-bar"></div>${nameHtml}${contactHtml}${summarySec}${skills2}${expSec}${projSec}${eduSec}${certSec}</div>`;
}else if(d.template==='Elegant'){
html=`<div class="ats-resume tpl-elegant"><div class="tpl-elegant-main">${nameHtml}${summarySec}${expSec}${projSec}</div><aside class="tpl-elegant-side">${contactList}${skillsListSec}${eduSec}${certSec}</aside></div>`;
}else if(d.template==='TechMono'){
html=`<div class="ats-resume tpl-tech"><div class="tpl-tech-head">${nameHtml}${contactHtml}</div>${summarySec}${skillsSec}${expSec}${projSec}${eduSec}${certSec}</div>`;
}else if(d.template==='Split'){
html=`<div class="ats-resume tpl-split"><div class="tpl-split-head"><div>${nameHtml}</div><div class="tpl-split-contact">${contactParts.map(c=>`<div>${esc(c)}</div>`).join('')}</div></div><div class="tpl-split-cols"><div class="tpl-split-left">${skillsListSec}${eduSec}${certSec}</div><div class="tpl-split-right">${summarySec}${expSec}${projSec}</div></div></div>`;
}else{
html=`<div class="ats-resume tpl-ats">${nameHtml}${contactHtml}${summarySec}${skillsSec}${expSec}${projSec}${eduSec}${certSec}</div>`;
}
const _sc=document.querySelector('.preview-scroll');const _st=_sc?_sc.scrollTop:0;
document.getElementById('resume-output').innerHTML=html;
const db=document.getElementById('download-btn');if(db)db.style.display='';if(_sc)_sc.scrollTop=_st}
function downloadResume(){generateResume(false);const d=lastResume;
if(!(d.name||d.email||d.phone||d.summary||d.employment||d.skills.length||d.education.length||d.projects.length||d.certifications.length)){alert('Your resume is empty. Please fill your details or tap Load sample resume first, then download.');window.scrollTo({top:0,behavior:'smooth'});return}const JsPDF=(window.jspdf&&window.jspdf.jsPDF);if(!JsPDF){alert('PDF library loading. Please try again in a few seconds.');return}
const doc=new JsPDF({unit:'pt',format:'a4'});const W=595,H=842;
const contactParts=[d.phone,d.email,d.address,d.linkedin,d.github].filter(Boolean);
// Column writer: selectable text, own x/width/cursor, page-break aware
function writer(x,w,opts){opts=opts||{};let y=opts.y||54;const bottom=opts.bottom||800;
const api={get y(){return y},set y(v){y=v},
need(h){if(y+h>bottom){doc.addPage();if(opts.onPage)opts.onPage();y=opts.topY||54}},
text(s,size,bold,gap,align){doc.setFont(opts.font||'helvetica',bold?'bold':'normal');doc.setFontSize(size);if(opts.color)doc.setTextColor.apply(doc,opts.color);else doc.setTextColor(20,20,20);
doc.splitTextToSize(String(s),w).forEach(l=>{api.need(size+4);const tx=align==='center'?x+w/2:(align==='right'?x+w:x);doc.text(l,tx,y,{align:align||'left'});y+=size+4});y+=(gap==null?4:gap)},
bullet(s,size){size=size||10.5;doc.setFont(opts.font||'helvetica','normal');doc.setFontSize(size);if(opts.color)doc.setTextColor.apply(doc,opts.color);else doc.setTextColor(20,20,20);
doc.splitTextToSize(String(s),w-14).forEach((l,i)=>{api.need(size+4);doc.text((i===0?'- ':'  ')+l,x,y);y+=size+3.5});y+=2},
head(t){api.need(30);y+=8;doc.setFont(opts.font||'helvetica','bold');doc.setFontSize(opts.headSize||12);
const hc=opts.headColor||[15,118,110];doc.setTextColor(hc[0],hc[1],hc[2]);
doc.text(t.toUpperCase(),opts.headAlign==='center'?x+w/2:x,y,{align:opts.headAlign||'left'});y+=5;
doc.setDrawColor(hc[0],hc[1],hc[2]);doc.line(x,y,x+w,y);y+=16;doc.setTextColor(20,20,20)}};return api}
function bodySections(wr,skip){skip=skip||{};
if(!skip.summary&&d.summary){wr.head('Professional Summary');wr.text(d.summary,10.5,false,4)}
if(!skip.skills&&d.skills.length){wr.head('Skills');wr.text(d.skills.join(', '),10.5,false,4)}
if(!skip.experience&&lines(d.employment).length){wr.head('Experience');if(d.employmentStart||d.employmentEnd)wr.text(d.employmentStart+' - '+(d.employmentEnd||'Present'),10.5,true,2);lines(d.employment).forEach(b=>wr.bullet(b))}
if(!skip.projects&&d.projects.length){wr.head('Projects');d.projects.forEach(p=>{wr.text(p.title+(p.duration?' ('+p.duration+')':''),11,true,1);lines(p.description).forEach(b=>wr.bullet(b))})}
if(!skip.education&&d.education.length){wr.head('Education');d.education.forEach(e=>wr.text(e.type+' - '+e.details+(e.gpa?' | GPA: '+e.gpa:'')+((e.start||e.end)?' | '+e.start+' - '+(e.end||'Present'):''),10.5,false,3))}
if(!skip.certifications&&d.certifications.length){wr.head('Certifications');d.certifications.forEach(b=>wr.bullet(b))}}
const tpl=d.template||'ATS';
if(tpl==='Modern'){
const drawSidebar=()=>{doc.setFillColor(19,78,74);doc.rect(0,0,185,H,'F')};
drawSidebar();
const side=writer(28,132,{y:56,topY:56,color:[255,255,255],headColor:[94,234,212],headSize:11,onPage:drawSidebar});
if(contactParts.length){side.head('Contact');contactParts.forEach(c=>side.text(c,9.5,false,3))}
if(d.skills.length){side.head('Skills');d.skills.forEach(s=>side.bullet(s,10))}
if(d.certifications.length){side.head('Certifications');d.certifications.forEach(c=>side.bullet(c,9.5))}
// Main column starts on page 1; if sidebar spilled to later pages, main still begins page 1
doc.setPage(1);
const main=writer(212,335,{y:56,topY:54,onPage:drawSidebar});
if(d.name)main.text(d.name,21,true,4);
bodySections(main,{skills:true,certifications:true});
}else if(tpl==='Classic'){
const wr=writer(56,483,{font:'times',headAlign:'center',headColor:[60,60,60]});
if(d.name)wr.text(d.name,24,true,2,'center');
if(contactParts.length)wr.text(contactParts.join(' | '),10,false,6,'center');
bodySections(wr);
}else if(tpl==='Minimal'){
const wr=writer(42,511,{y:104,headSize:10.5,headColor:[100,116,139]});
if(d.name){doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(20,20,20);doc.text(d.name,42,58)}
doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(71,85,105);
contactParts.slice(0,5).forEach((c,i)=>{doc.text(String(c).slice(0,52),553,44+i*13,{align:'right'})});
doc.setDrawColor(203,213,225);doc.line(42,92,553,92);
bodySections(wr);
}else if(tpl==='Executive'){
doc.setFillColor(6,78,59);doc.rect(0,0,W,14,'F');doc.setFillColor(231,201,138);doc.rect(0,14,W,4,'F');
const wr=writer(48,499,{y:56,headColor:[6,78,59]});
if(d.name)wr.text(d.name,22,true,2);
if(contactParts.length)wr.text(contactParts.join(' | '),10,false,6);
if(d.summary){wr.head('Professional Summary');wr.text(d.summary,10.5,false,4)}
if(d.skills.length){wr.head('Skills');const half=Math.ceil(d.skills.length/2);const y0=wr.y;const L=writer(48,240,{y:y0});const R=writer(308,240,{y:y0});d.skills.slice(0,half).forEach(s=>L.bullet(s,10.5));d.skills.slice(half).forEach(s=>R.bullet(s,10.5));wr.y=Math.max(L.y,R.y)+4}
bodySections(wr,{summary:true,skills:true});
}else if(tpl==='Elegant'){
const drawSide=()=>{doc.setFillColor(246,234,210);doc.rect(398,0,197,H,'F')};drawSide();
const side=writer(422,150,{y:56,topY:56,font:'times',headColor:[146,64,14],headSize:11,onPage:drawSide});
if(contactParts.length){side.head('Contact');contactParts.forEach(c=>side.text(c,9.5,false,3))}
if(d.skills.length){side.head('Skills');d.skills.forEach(s=>side.bullet(s,10))}
if(d.education.length){side.head('Education');d.education.forEach(e=>side.text(e.type+' - '+e.details+(e.gpa?' | GPA: '+e.gpa:''),9.5,false,3))}
if(d.certifications.length){side.head('Certifications');d.certifications.forEach(c=>side.bullet(c,9.5))}
doc.setPage(1);
const main=writer(48,322,{y:56,topY:54,font:'times',headColor:[146,64,14],onPage:drawSide});
if(d.name)main.text(d.name,22,true,6);
bodySections(main,{skills:true,education:true,certifications:true});
}else if(tpl==='TechMono'){
const wr=writer(48,499,{font:'courier',headColor:[6,78,59],headSize:11});
if(d.name)wr.text('> '+d.name,19,true,2);
if(contactParts.length)wr.text(contactParts.join(' | '),9,false,6);
doc.setDrawColor(6,78,59);doc.line(48,wr.y,547,wr.y);wr.y+=10;
bodySections(wr);
}else if(tpl==='Split'){
if(d.name){doc.setFont('helvetica','bold');doc.setFontSize(21);doc.setTextColor(6,78,59);doc.text(d.name,48,58)}
doc.setDrawColor(231,201,138);doc.setFillColor(255,251,240);doc.roundedRect(352,34,195,66,8,8,'FD');
doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(71,85,105);
contactParts.slice(0,4).forEach((c,i)=>doc.text(String(c).slice(0,42),364,52+i*13));
doc.setDrawColor(6,78,59);doc.line(48,112,547,112);
const left=writer(48,168,{y:136,topY:54,headSize:10.5,headColor:[6,78,59]});
if(d.skills.length){left.head('Skills');d.skills.forEach(s=>left.bullet(s,10))}
if(d.education.length){left.head('Education');d.education.forEach(e=>left.text(e.type+' - '+e.details+(e.gpa?' | GPA: '+e.gpa:''),9.5,false,3))}
if(d.certifications.length){left.head('Certifications');d.certifications.forEach(c=>left.bullet(c,9.5))}
doc.setPage(1);
const right=writer(240,307,{y:136,topY:54,headColor:[6,78,59]});
bodySections(right,{skills:true,education:true,certifications:true});
}else{
const wr=writer(48,499,{});
if(d.name)wr.text(d.name,20,true,2);
if(contactParts.length)wr.text(contactParts.join(' | '),10,false,6);
bodySections(wr);
}
doc.setTextColor(20,20,20);
doc.save(((d.name||'resume').replace(/[^\w-]+/g,'-')||'resume')+'.pdf')}


// Live preview: update as user types (new UI)
document.addEventListener('input',function(e){if(e.target.id==='job-description')return;generateResume(false)});
document.addEventListener('change',function(){generateResume(false)});

function loadSampleResume(){const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v};
set('name','Alex Kumar');set('phone','+91 98765 43210');set('email','alex.kumar@example.com');set('address','Bengaluru, India');
set('github','https://github.com/alexkumar');set('linkedin','https://linkedin.com/in/alexkumar');
set('summary','Python Full Stack Developer with experience building web applications using Python, JavaScript, HTML, CSS and SQL. Built 3 live web projects deployed on Vercel.');
set('employment','Python Full Stack Developer Intern - Example Software Solutions\nBuilt web pages and backend features for 5 client projects\nImproved page load time by 30% using optimized SQL queries\nDeveloped a spam email detection model with 97% accuracy');
set('employment-start','2024-11-01');set('employment-end','2025-05-31');
educationItems.length=0;educationItems.push({type:'BTech',details:'B.Tech Computer Science, Example Institute of Technology',gpa:'7.49',start:'2025-07-01',end:'2028-05-31'});renderEducation();
set('education-type','BTech');set('education-details','B.Tech Computer Science, Example Institute of Technology');set('gpa','7.49');set('education-start','2025-07-01');set('education-end','2028-05-31');
projectItems.length=0;projectItems.push({title:'AI Job Feedback',description:'Built a resume vs job match tool showing missing skills and fix lines for 100+ users\nAdded company interview preparation and PDF report download',duration:'Dec 2026'});projectItems.push({title:'ResumeBuilder',description:'Created an ATS single-column resume builder with live preview\nImplemented clean selectable-text PDF download and keyword check',duration:'Dec 2026'});
document.getElementById('project-list').innerHTML=projectItems.map(x=>`<div class="project-item"><h4>${esc(x.title)}</h4>${lines(x.description).map(l=>`<p>• ${esc(l)}</p>`).join('')}${x.duration?`<p><strong>Duration:</strong> ${esc(x.duration)}</p>`:''}</div>`).join('');
set('project-title','');set('project-description','');set('project-duration','');
document.querySelectorAll('#programming-skills input,#hardware-skills input').forEach(i=>i.checked=false);
['Python','JavaScript','HTML','CSS','SQL','Git','GitHub','Machine Learning','Pandas','NumPy','Vercel','REST APIs'].forEach(s=>addSkillValue('programming-skills',s));
set('certifications','Kaggle - Intro to Machine Learning\nKaggle - Intermediate Machine Learning\nHackerRank - Python (Basic)');
selectTemplate('ATS');}
