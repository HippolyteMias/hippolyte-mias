async function loadPortfolio(){const r=await fetch('content.json?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('Contenu introuvable');return r.json()}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function header(a){return '<header class="site-header"><a class="wordmark" href="index.html">HIPPOLYTE MIAS</a><nav>'+[['accueil','index.html'],['photographies','still.html'],['profil','about.html']].map(([n,u])=>'<a class="'+(n===a?'active':'')+'" href="'+u+'">'+n+'</a>').join('')+'<a href="mailto:hippolytemias@gmail.com">Contact</a></nav><button class="menu-toggle">Menu</button></header>'}
function footer(){return '<footer class="footer"><span>© Hippolyte Mias</span><span>Paris, France</span><span class="footer-availability">Disponible pour des projets</span></footer>'}
function favicon(d){let l=document.querySelector('link[rel~="icon"]');if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}l.type='image/png';const icon=(d&&d.favicon)||'assets/my-notion-face-transparent.png';l.href=icon.startsWith('data:')?icon:icon+(icon.includes('?')?'&':'?')+'v=20261202b'}
function renderHome(d){
 const projects=d.projects||[],c=document.querySelector('#content');
 c.innerHTML='<div class="home-layout"><section class="home-projects"><p class="eyebrow">REPORTAGE · DOCUMENTAIRE · PHOTOGRAPHIE</p><div class="home-project-list">'+projects.map((p,i)=>'<a class="home-project-row" href="project.html?slug='+encodeURIComponent(p.slug)+'" data-project-index="'+i+'"><span class="home-project-number">'+String(i+1).padStart(2,'0')+'</span><span class="home-project-copy"><span class="home-project-title">'+esc(p.title)+'</span><span class="home-project-meta">'+esc(p.category)+' · '+esc(p.year)+'</span><span class="home-project-description">'+esc(p.description)+'</span></span><span class="home-project-arrow" aria-hidden="true">↗</span></a>').join('')+'</div><p class="home-hint">Survoler un projet pour découvrir son image.</p></section><aside class="home-preview-wrap" aria-hidden="true"><div class="home-preview"><img class="preview-layer" alt="" hidden><img class="preview-layer" alt="" hidden></div></aside></div>';
 const layers=[...document.querySelectorAll('.preview-layer')],rows=[...document.querySelectorAll('.home-project-row')],list=document.querySelector('.home-project-list');
 let active=0,token=0,hideTimer;
 function hide(){
  const id=++token;
  clearTimeout(hideTimer);
  layers.forEach(img=>img.classList.remove('visible'));
  hideTimer=setTimeout(()=>{if(id===token)layers.forEach(img=>{img.hidden=true;img.removeAttribute('src')})},850);
 }
 function show(p){
  const id=++token;clearTimeout(hideTimer);
  if(!p||!p.poster){hide();return}
  const next=1-active,img=layers[next];
  img.classList.remove('visible');img.hidden=false;
  img.onload=()=>{if(id!==token)return;requestAnimationFrame(()=>{img.classList.add('visible');layers[active].classList.remove('visible');hideTimer=setTimeout(()=>{if(id===token){layers[active].hidden=true;layers[active].removeAttribute('src');active=next}},900)})};
  img.onerror=()=>{if(id===token)img.hidden=true};
  if(img.src!==new URL(p.poster,location.href).href)img.src=p.poster;
 }
 rows.forEach((row,i)=>{
  row.addEventListener('mouseenter',()=>show(projects[i]));
  row.addEventListener('focus',()=>show(projects[i]));
  row.addEventListener('touchstart',()=>show(projects[i]),{passive:true});
 });
 if(list)list.addEventListener('mouseleave',hide);
 c.addEventListener('focusout',e=>{if(!c.contains(e.relatedTarget))hide()});
}
function renderStill(g){const c=document.querySelector('#content');c.classList.add('still-page');if(!g.length){c.innerHTML='<div class="still-empty">La galerie photographique sera bientôt disponible.</div>';return}let n=0;c.innerHTML='<div class="still-viewer"><div class="still-stage"><img id="still-img"></div><div class="still-caption"><span id="still-count"></span><div class="still-controls"><button id="prev">Précédent</button><button id="next">Suivant</button><button id="toggle">Afficher les miniatures</button></div></div><div class="still-thumbs" id="thumbs">'+g.map((x,i)=>'<button data-i="'+i+'"><img src="'+esc(x.src)+'" alt=""></button>').join('')+'</div></div>';const im=document.querySelector('#still-img'),ct=document.querySelector('#still-count'),th=document.querySelector('#thumbs');function show(i){n=(i+g.length)%g.length;im.src=g[n].src;im.alt=g[n].alt||'Photographie';ct.textContent=String(n+1).padStart(2,'0')+' / '+String(g.length).padStart(2,'0');th.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',j===n))}document.querySelector('#prev').onclick=()=>show(n-1);document.querySelector('#next').onclick=()=>show(n+1);document.querySelector('#toggle').onclick=()=>{th.classList.toggle('visible');document.querySelector('#toggle').textContent=th.classList.contains('visible')?'Masquer les miniatures':'Afficher les miniatures'};th.onclick=e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i)};show(0)}
function renderAbout(d){
 const paragraphs=s=>(s||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('');
 const blocks=s=>(s||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 const experience=blocks(d.experience).map(block=>{const a=block.split('\n'),role=a.shift()||'',date=a.shift()||'',desc=a.join(' ');return '<div class="timeline-item"><time>'+esc(date)+'</time><div><h3>'+esc(role)+'</h3><p>'+esc(desc)+'</p></div></div>'}).join('');
 const education=blocks(d.education).map(block=>{const a=block.split('\n'),name=a.shift()||'';return '<div class="timeline-item"><time></time><div><h3>'+esc(name)+'</h3><p>'+esc(a.join('<br>'))+'</p></div></div>'}).join('');
 const awards=(d.distinctions||'').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('');
 const skills=(d.skills||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const socials=[['instagram','IG','Instagram'],['youtube','▶','YouTube'],['linkedin','in','LinkedIn'],['vimeo','v','Vimeo']].map(([key,icon,label])=>d[key]?'<a href="'+esc(/^https?:\/\//i.test(d[key])?d[key]:'https://'+d[key])+'" target="_blank" rel="noreferrer"><span class="brand-icon">'+icon+'</span><span class="social-label">'+label+' ↗</span></a>':'').join('');
 const cv=d.cvUrl?'<a href="'+esc(d.cvUrl)+'"><span class="brand-icon mail">↓</span><span class="social-label">Télécharger le CV ↗</span></a>':'';
 const title=esc(d.role||'Reporter, photographe et réalisateur documentaire').replace(/ · /g,'<br>');
 document.querySelector('#content').innerHTML='<article class="profile-page"><div class="profile-top">'+(d.portrait?'<figure class="profile-portrait"><img src="'+esc(d.portrait)+'" alt="Portrait d’Hippolyte Mias"></figure>':'')+'<header class="profile-intro"><p class="eyebrow">À PROPOS · '+esc(d.location||'')+'</p><h1>'+title+'</h1>'+paragraphs(d.bio)+'<a class="profile-contact" href="mailto:'+esc(d.email||'')+'">Me contacter ↗</a></header></div>'+(experience?'<section class="profile-section"><h2>Expérience</h2><div class="timeline">'+experience+'</div></section>':'')+(education?'<section class="profile-section"><h2>Formation</h2><div class="timeline">'+education+'</div></section>':'')+(awards?'<section class="profile-section"><h2>Prix et distinctions</h2>'+awards+'</section>':'')+(skills.length?'<section class="profile-section"><h2>Compétences</h2><p>'+skills.map(esc).join(' · ')+'</p></section>':'')+(d.additionalProjects?'<section class="profile-section"><h2>Projets complémentaires</h2>'+paragraphs(d.additionalProjects)+'</section>':'')+'<nav class="profile-links">'+socials+cv+'</nav></article>';
}
function renderProject(d){const s=new URLSearchParams(location.search).get('slug'),p=(d.projects||[]).find(x=>x.slug===s),c=document.querySelector('#content');if(!p){c.innerHTML='<a href="index.html">Retour à l’accueil</a>';return}document.title=p.title+' — Hippolyte Mias';const h=p.poster?'<img src="'+esc(p.poster)+'" alt="'+esc(p.title)+'">':p.media?'<iframe src="'+esc(p.media.replace('watch?v=','embed/'))+'" allowfullscreen></iframe>':'<div class="project-no-image"></div>';c.innerHTML='<article class="project-page"><a class="back-link" href="index.html">← Tous les projets</a><header class="project-head"><p class="eyebrow">'+esc(p.category)+' · '+esc(p.year)+'</p><h1>'+esc(p.title)+'</h1><p>'+esc(p.description)+'</p></header><div class="project-hero">'+h+'</div><footer class="project-footer">'+esc(p.credits)+' <a href="mailto:'+esc(d.email)+'">Contact ↗</a></footer></article>'}
(async()=>{try{const d=await loadPortfolio(),p=document.body.dataset.page;favicon(d);document.querySelector('#site-header').innerHTML=header(p==='home'?'accueil':p==='still'?'photographies':p==='about'?'profil':'');document.querySelector('#site-footer').innerHTML=footer();const b=document.querySelector('.menu-toggle');b.onclick=()=>document.querySelector('.site-header nav').classList.toggle('open');if(p==='home')renderHome(d);if(p==='still')renderStill((d.gallery||[]).filter(x=>x.src));if(p==='about')renderAbout(d);if(p==='project')renderProject(d)}catch(e){document.querySelector('#content').textContent='Impossible de charger le portfolio : '+e.message}})();