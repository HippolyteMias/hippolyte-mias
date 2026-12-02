(() => {
  const root = document.getElementById('editor-app');
  const status = document.getElementById('editor-status');
  const KEY = 'hippoPortfolioDraftV2';
  const CV_KEY = 'hippoPortfolioCvFileV1';
  let data = null, tab = 'projects', selected = 0, dirty = false;
  const $ = (s, el=root) => el.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const say = s => { status.textContent = s; };
  const blankProject = () => ({slug:'nouveau-projet',title:'Nouveau projet',client:'',category:'Documentary',type:'',year:'',status:'In development',description:'',credits:'',media:'',poster:''});
  const normalize = d => ({
    name:d.name||'Hippolyte Mias', portrait:d.portrait||'', favicon:d.favicon||'assets/favicon.svg', role:d.role||'', location:d.location||'', email:d.email||'',
    instagram:d.instagram||'', youtube:d.youtube||'', linkedin:d.linkedin||'', vimeo:d.vimeo||'', bio:d.bio||'', education:d.education||'', experience:d.experience||'', distinctions:d.distinctions||'Médiatiks 2025 — Prix Média innovant et engagé\\nMédiatiks 2024 — Prix Coup de cœur du jury\\nEloquentia 2023 — Meilleur orateur de promotion', skills:d.skills||'Reportage de terrain\\nPhotographie documentaire\\nRéalisation vidéo\\nCaptation\\nInterview\\nEnquête journalistique\\nMontage vidéo\\nDirection de rédaction\\nRéseaux sociaux\\nProduction de contenus multimédias', additionalProjects:d.additionalProjects||'Conception et réalisation de deux expositions photographiques au lycée, autour de travaux documentaires et de regards photographiques personnels.', cvUrl:d.cvUrl||'',
    projects:Array.isArray(d.projects)?d.projects:[], gallery:Array.isArray(d.gallery)?d.gallery:[]
  });
  async function init(){
    try {
      const r=await fetch('content.json?editor='+Date.now(), {cache:'no-store'});
      if(!r.ok) throw new Error('HTTP '+r.status);
      data=normalize(await r.json());
      const saved=localStorage.getItem(KEY);
      if(saved && confirm('Un brouillon local existe. Veux-tu le reprendre plutôt que la dernière version publiée ?')) data=normalize(JSON.parse(saved));
      render();
    } catch(e) { root.innerHTML='<p class="error">Impossible de charger content.json : '+esc(e.message)+'</p>'; }
  }
  function persist(){ if(!data)return; localStorage.setItem(KEY,JSON.stringify(data)); dirty=true; say('Brouillon enregistré automatiquement sur cet appareil.'); }
  function imagePicker(key,label,value,kind,help=''){\n    const preview=value?'<img src="'+esc(value)+'" alt="">':'<span>Aucune image sélectionnée</span>';\n    return '<div class="image-picker"><div class="image-picker-preview">'+preview+'</div><div class="image-picker-controls"><label class="field"><span>'+label+'</span><input type="file" accept="image/*" data-image-key="'+key+'" data-image-kind="'+kind+'"><small>'+help+'</small></label>'+(value?'<button type="button" data-clear-image="'+key+'" data-image-kind="'+kind+'">Retirer l’image</button>':'')+'</div></div>';\n  }\n  function field(key,label,value,large=false,help=''){
    return '<label class="field"><span>'+label+'</span>'+(large?'<textarea data-key="'+key+'">'+esc(value)+'</textarea>':'<input data-key="'+key+'" value="'+esc(value)+'">')+(help?'<small>'+help+'</small>':'')+'</label>';
  }
  function nav(){
    return '<div class="tabs">'+[['profile','Profil'],['projects','Projets'],['gallery','Photographies'],['cv','CV'],['publish','Enregistrer / publier']].map(([k,v])=>'<button type="button" data-tab="'+k+'" class="'+(tab===k?'active':'')+'">'+v+'</button>').join('')+'</div>';
  }
  function render(){
    root.innerHTML=nav()+'<section class="workspace">'+(tab==='profile'?profile():tab==='projects'?projects():tab==='gallery'?gallery():tab==='cv'?cv():publish())+'</section>';
    root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;render()}));
  }
  function profile(){
    return '<h1>Profil</h1><p class="intro">Ces informations alimentent la page About et les liens du portfolio.</p>'+
      field('name','Nom',data.name)+imagePicker('portrait','Photo de profil',data.portrait,'profile','Choisis une photo sur ton ordinateur. Elle sera intégrée au contenu exporté. Image verticale recommandée.')+imagePicker('favicon','Icône du site (favicon)',data.favicon,'favicon','Choisis une image carrée depuis ton ordinateur. PNG, JPG, SVG ou ICO.')+field('role','Fonction',data.role)+field('location','Localisation',data.location)+field('email','E-mail',data.email)+
      field('instagram','Lien Instagram',data.instagram)+field('youtube','Lien YouTube',data.youtube)+field('linkedin','Lien LinkedIn',data.linkedin,false,'URL complète de ton profil LinkedIn.')+field('vimeo','Lien Vimeo',data.vimeo,false,'URL complète de ton profil Vimeo.')+field('bio','Biographie',data.bio,true)+
      field('education','Formation',data.education,true)+field('experience','Expérience',data.experience,true)+field('distinctions','Prix et distinctions',data.distinctions,true,'Une distinction par ligne.')+field('skills','Compétences',data.skills,true,'Une compétence par ligne.')+field('additionalProjects','Projets complémentaires',data.additionalProjects,true,'Expositions, réalisations ou autres projets à faire apparaître sur la page About.');
  }
  function projects(){
    const list=data.projects.map((p,i)=>'<button type="button" class="item '+(selected===i?'chosen':'')+'" data-select-project="'+i+'"><span>'+esc(p.title||'Sans titre')+'</span><small>'+esc(p.year||'')+'</small></button>').join('');
    const p=data.projects[selected];
    const form=p?'<div class="edit-form"><h2>Modifier le projet</h2>'+field('title','Titre',p.title)+field('slug','Identifiant URL (slug)',p.slug)+field('client','Client / contexte',p.client)+field('category','Catégorie',p.category)+field('type','Type de projet',p.type)+field('year','Année',p.year)+field('status','Statut',p.status)+imagePicker('poster','Image de couverture',p.poster,'project','Sélectionne directement une image depuis ton ordinateur. Elle sera intégrée au fichier content.json exporté.')+field('media','Lien vidéo (facultatif)',p.media)+field('description','Description',p.description,true)+field('credits','Crédits',p.credits,true)+
      (p.poster?'<div class="preview"><img src="'+esc(p.poster)+'" alt="Aperçu de la couverture"><small>Aperçu de la couverture</small></div>':'')+
      '<button type="button" class="danger" data-delete-project="'+selected+'">Supprimer ce projet</button></div>':'<p class="empty">Aucun projet sélectionné.</p>';
    return '<h1>Projets</h1><p class="intro">Sélectionne un projet à gauche pour modifier tous ses champs. Les changements sont enregistrés automatiquement dans ton brouillon local.</p><div class="split"><div class="item-list">'+list+'<button type="button" class="add" data-add-project>+ Ajouter un projet</button></div>'+form+'</div>';
  }
  function gallery(){
    const list=data.gallery.map((g,i)=>'<article class="photo-edit"><div class="photo-preview">'+(g.src?'<img src="'+esc(g.src)+'" alt="">':'<span>Aperçu indisponible</span>')+'</div><div class="photo-fields">'+field('src','Chemin de la photo',g.src,false,'Exemple : assets/images/photo-01.jpg')+field('alt','Légende / texte alternatif',g.alt)+ '<button type="button" class="danger" data-delete-photo="'+i+'">Supprimer cette photo</button></div></article>').join('');
    return '<h1>Photographies — Still</h1><p class="intro">Ajoute ici les photos qui apparaîtront dans la galerie Still. Dépose d’abord les fichiers dans le dossier <b>assets/images/</b> du dépôt GitHub, puis indique leur chemin relatif ci-dessous.</p>'+list+'<button type="button" class="add" data-add-photo>+ Ajouter une photographie</button>';
  }
  function cv(){
    const saved=localStorage.getItem(CV_KEY);
    return '<h1>CV — fichier PDF</h1><p class="intro">Choisis ton CV au format PDF. L’éditeur en gardera une copie dans ce navigateur et pourra la télécharger sous le nom <b>cv.pdf</b>. Pour le rendre disponible à tous, il faudra ensuite déposer ce fichier dans le dossier <b>assets/</b> du dépôt GitHub.</p>'+
      '<label class="field"><span>Fichier PDF à utiliser</span><input id="cv-file" type="file" accept="application/pdf,.pdf"><small>'+(saved?'Un PDF est actuellement enregistré dans ce navigateur.':'Aucun PDF enregistré pour le moment.')+' Taille conseillée : moins de 4 Mo.</small></label>'+
      '<div class="actions"><button type="button" class="primary" data-download-cv '+(saved?'':'disabled')+'>Télécharger le fichier sous cv.pdf</button><button type="button" data-remove-cv '+(saved?'':'disabled')+'>Retirer la copie locale</button></div>'+
      field('cvUrl','Chemin du CV sur le site',data.cvUrl,false,'Après avoir ajouté le PDF dans GitHub, indique son chemin. Exemple : assets/cv.pdf.')+
      '<div class="steps"><p><b>1.</b> Sélectionne ton CV PDF ci-dessus.</p><p><b>2.</b> Télécharge-le sous le nom <b>cv.pdf</b>.</p><p><b>3.</b> Ouvre le dossier <a href="https://github.com/HippolyteMias/hippolyte-mias/tree/main/assets" target="_blank" rel="noreferrer">assets sur GitHub ↗</a> et ajoute/remplace le fichier <b>cv.pdf</b>.</p><p><b>4.</b> Renseigne <b>assets/cv.pdf</b> dans le champ « Chemin du CV », puis exporte et republie <b>content.json</b> comme d’habitude.</p></div>'+
      '<p class="warning">La sélection du fichier prépare le PDF, mais ne le publie pas automatiquement sur GitHub. Le site affichera le lien de téléchargement dès que le chemin du fichier sera renseigné.</p>';
  }
  function publish(){
    return '<h1>Enregistrer et publier</h1><p class="intro">Ton brouillon est sauvegardé automatiquement dans ce navigateur. Pour le publier, télécharge le fichier JSON puis remplace <b>content.json</b> dans GitHub.</p><div class="steps"><p><b>1.</b> Télécharge le fichier ci-dessous.</p><p><b>2.</b> Ouvre <a href="https://github.com/HippolyteMias/hippolyte-mias/blob/main/content.json" target="_blank" rel="noreferrer">content.json sur GitHub ↗</a>.</p><p><b>3.</b> Clique sur le crayon, remplace tout le contenu par celui du fichier téléchargé, puis valide avec <b>Commit changes</b>.</p></div><div class="actions"><button type="button" class="primary" data-export>Télécharger content.json</button><button type="button" data-import>Importer un fichier JSON</button><button type="button" data-reset>Recharger la version publiée</button></div><input id="json-file" type="file" accept=".json,application/json" hidden><p class="warning">L’éditeur ne publie pas directement sur GitHub : cela nécessiterait une authentification sécurisée. Il ne te demandera jamais de mot de passe ni de token.</p>';
  }
  root.addEventListener('input',e=>{
    const el=e.target.closest('[data-key]'); if(!el||!data)return;
    const key=el.dataset.key;
    if(tab==='projects' && data.projects[selected]) data.projects[selected][key]=el.value;
    else if(tab==='gallery'){const card=el.closest('.photo-edit');const i=[...root.querySelectorAll('.photo-edit')].indexOf(card);if(i>=0)data.gallery[i][key]=el.value;}
    else data[key]=el.value;
    persist();
    if(tab==='projects' && key==='poster'){const preview=$('.preview img');if(preview)preview.src=el.value;}
  });
  root.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.selectProject!==undefined){selected=Number(b.dataset.selectProject);render();return;}
    if(b.hasAttribute('data-add-project')){data.projects.push(blankProject());selected=data.projects.length-1;persist();render();return;}
    if(b.dataset.deleteProject!==undefined){if(confirm('Supprimer ce projet ?')){data.projects.splice(Number(b.dataset.deleteProject),1);selected=Math.max(0,Math.min(selected,data.projects.length-1));persist();render();}return;}
    if(b.hasAttribute('data-add-photo')){data.gallery.push({src:'',alt:''});persist();render();return;}\n    if(b.dataset.clearImage){const k=b.dataset.clearImage,kind=b.dataset.imageKind;if(kind==='profile'||kind==='favicon')data[k]='';else if(kind==='project'&&data.projects[selected])data.projects[selected][k]='';else if(kind==='gallery'){const card=b.closest('.photo-edit');const i=[...root.querySelectorAll('.photo-edit')].indexOf(card);if(i>=0)data.gallery[i][k]='';}persist();render();return;}
    if(b.dataset.deletePhoto!==undefined){if(confirm('Supprimer cette photographie ?')){data.gallery.splice(Number(b.dataset.deletePhoto),1);persist();render();}return;}
    if(b.hasAttribute('data-download-cv')){const saved=localStorage.getItem(CV_KEY);if(!saved){say('Aucun PDF sélectionné.');return;}const a=document.createElement('a');a.href=saved;a.download='cv.pdf';a.click();say('CV téléchargé sous cv.pdf.');return;}
    if(b.hasAttribute('data-remove-cv')){localStorage.removeItem(CV_KEY);render();say('Copie locale du CV retirée.');return;}
    if(b.hasAttribute('data-export')){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='content.json';a.click();URL.revokeObjectURL(url);dirty=false;say('content.json téléchargé.');return;}
    if(b.hasAttribute('data-import')){$('#json-file').click();return;}
    if(b.hasAttribute('data-reset')){if(confirm('Remplacer ton brouillon par la version actuellement publiée ?')){localStorage.removeItem(KEY);location.reload();}return;}
  });
  root.addEventListener('change',e=>{
    if(e.target.id==='cv-file' && e.target.files[0]){
      const file=e.target.files[0];
      if(file.type!=='application/pdf' && !file.name.toLowerCase().endsWith('.pdf')){alert('Choisis un fichier PDF.');e.target.value='';return;}
      if(file.size>4*1024*1024){alert('Le PDF dépasse 4 Mo. Réduis sa taille avant de le sélectionner.');e.target.value='';return;}
      const reader=new FileReader();reader.onload=()=>{try{localStorage.setItem(CV_KEY,reader.result);render();say('CV enregistré dans ce navigateur. Télécharge-le sous cv.pdf pour le publier sur GitHub.');}catch(err){alert('Impossible de conserver ce PDF dans le navigateur. Essaie un fichier plus léger.');}};reader.readAsDataURL(file);return;
    }
    if(e.target.id!=='json-file'||!e.target.files[0])return;
    const reader=new FileReader();reader.onload=()=>{try{data=normalize(JSON.parse(reader.result));selected=0;persist();tab='projects';render();say('Fichier importé.');}catch(err){alert('Ce fichier JSON est invalide.');}};reader.readAsText(e.target.files[0]);
  });
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
  init();
})();