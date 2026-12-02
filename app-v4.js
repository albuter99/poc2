/* MDM, preuve de concept autonome. Aucune connexion au référentiel MDM.
   Les affaires et toutes les suggestions sont des données de démonstration.
   Le fichier choisi n'est ni lu ni transmis. */
(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  const unique = items => [...new Set(items.filter(Boolean))];
  const I18N=window.MDM_I18N||{setLanguage:async()=>{},registerRefresh:()=>{},workLabel:x=>x,canonicalLabel:x=>x,translateChain:x=>x,candidates:()=>[],ui:x=>x,apply:()=>{},code:'fr'};
  const metaText = value => I18N.workText(value);
  const choose = (list, value, label='Sélectionner…') => `<option value="" ${!value?'selected':''}>${esc(metaText(label))}</option>` + list.map(x=>`<option value="${esc(x)}" ${x===value?'selected':''}>${esc(metaText(x))}</option>`).join('');
  const LANGUAGES = [
    'Allemand','Anglais','Bulgare','Croate','Danois','Espagnol','Estonien','Finnois',
    'Français','Grec','Hongrois','Irlandais','Italien','Letton','Lituanien','Maltais',
    'Néerlandais','Polonais','Portugais','Roumain','Slovaque','Slovène','Suédois','Tchèque'
  ];
  // Les 24 langues officielles de l'Union européenne.
  const PREVIEW_LANGUAGE_CODES = {
    'Allemand':'de','Anglais':'en','Bulgare':'bg','Croate':'hr','Danois':'da',
    'Espagnol':'es','Estonien':'et','Finnois':'fi','Français':'fr','Grec':'el',
    'Hongrois':'hu','Irlandais':'ga','Italien':'it','Letton':'lv','Lituanien':'lt',
    'Maltais':'mt','Néerlandais':'nl','Polonais':'pl','Portugais':'pt',
    'Roumain':'ro','Slovaque':'sk','Slovène':'sl','Suédois':'sv','Tchèque':'cs'
  };
  const INDEXATION_TYPES = [
    'Indicateurs (Préexamen)',
    'Descripteurs (Préexamen)',
    "Mots-clés (Acte Introdutif de l'Instance)",
    "Objet (Acte Introdutif de l'Instance)",
    'Indicateurs (Premier contrôle du Pourvoi)',
    'Descripteurs (Premier contrôle du Pourvoi)',
    "Indicateurs (Demande d'admission du Pourvoi)",
    'Indicateurs (Conclusions/Prise de position de l’AG)',
    'Indicateurs (Arrêt/Ordonnance/Avis)',
    'Chaine de mots-clés (Sommaire/Résumé)'
  ];
  const MULTILINE_TYPES = new Set([INDEXATION_TYPES[1],INDEXATION_TYPES[5],INDEXATION_TYPES[9]]);
  const MATIERE_TYPES = new Set([INDEXATION_TYPES[4],INDEXATION_TYPES[5],INDEXATION_TYPES[6],INDEXATION_TYPES[7],INDEXATION_TYPES[8],INDEXATION_TYPES[9]]);
  const DOCUMENT_TYPES = [
    'Demande de décision préjudicielle (DDP)', "Demande d'avis", 'Requête en pourvoi', 'Requête',
    "Conclusions de l'AG", "Prise de position de l'AG", 'Arrêt','Ordonnance','Avis'
  ];
  const JURIDICTIONS = ['Cour','Tribunal','Guichet Unique'];
  const FORCED_DOCUMENT = new Map([
    [INDEXATION_TYPES[0], DOCUMENT_TYPES[0]], [INDEXATION_TYPES[1], DOCUMENT_TYPES[0]],
    [INDEXATION_TYPES[4], DOCUMENT_TYPES[2]], [INDEXATION_TYPES[5], DOCUMENT_TYPES[2]],
    [INDEXATION_TYPES[6], DOCUMENT_TYPES[2]]
  ]);
  // Trois types autorisés uniquement pour Sommaire/Résumé, autres correspondances à confirmer.
  const RESTRICTED_DOCUMENT = new Map([[INDEXATION_TYPES[9],['Arrêt','Ordonnance','Avis']]]);
  const AFFAIRES = [
    {id:'DEMO-C-101/26',jurisdiction:'Cour',year:'2026',order:'101',archetype:'Renvoi préjudiciel',publishedId:'C-101/26',usual:'Affaire de démonstration A',matter:'Marché intérieur'},
    {id:'DEMO-C-238/25',jurisdiction:'Cour',year:'2025',order:'238',archetype:'Pourvoi',publishedId:'C-238/25 P',usual:'Affaire de démonstration B',matter:'Droit institutionnel'},
    {id:'DEMO-C-417/26',jurisdiction:'Cour',year:'2026',order:'417',archetype:'Demande d’avis',publishedId:'C-417/26',usual:'Affaire de démonstration C',matter:'Relations extérieures'},
    {id:'DEMO-T-089/24',jurisdiction:'Tribunal',year:'2024',order:'89',archetype:'Recours direct',publishedId:'T-89/24',usual:'Affaire de démonstration D',matter:'Propriété intellectuelle'},
    {id:'DEMO-T-156/25',jurisdiction:'Tribunal',year:'2025',order:'156',archetype:'Recours direct',publishedId:'T-156/25',usual:'Affaire de démonstration E',matter:'Droit de la concurrence'},
    {id:'DEMO-GU-014/26',jurisdiction:'Guichet Unique',year:'2026',order:'14',archetype:'Procédure à préciser',publishedId:'GU-14/26',usual:'Affaire de démonstration F',matter:'Matière non précisée'}
  ];
  const TERM_POOLS = {
    indicateurs:["Droit de l'Union européenne",'Recours en annulation','Recevabilité','Intérêt à agir','Renvoi préjudiciel','Compétence juridictionnelle','Interprétation','Principe de proportionnalité','Délai de recours',"Obligation de motivation",'Protection juridictionnelle effective','Contrôle juridictionnel','Liberté de prestation de services','Droits fondamentaux',"Application du droit de l'Union",'Champ d’application du règlement','Conditions de recevabilité','Décision attaquée','Juridiction de renvoi','Marché intérieur','Mesures provisoires','Contrôle de légalité','Responsabilité des États membres'],
    descripteurs:["Droit de l'Union européenne",'Annulation','Conditions de recevabilité','Intérêt à agir','Acte attaqué','Moyens du recours','Examen des moyens','Contrôle juridictionnel','Proportionnalité','Compétence','Sécurité juridique','Égalité de traitement','Protection des données','Application du règlement','Règles de preuve','Droits de la défense','Légalité de la décision','Effet direct','Procédure devant le Tribunal'],
    mots:["Droit de l'Union européenne",'Renvoi préjudiciel','Interprétation','Marché intérieur','Libre circulation','Droit de la concurrence','Protection du consommateur','Propriété intellectuelle',"Marque de l'Union européenne",'Procédure juridictionnelle','Recevabilité','Contrôle juridictionnel','Motivation de la décision','Recours','Droit de l’environnement']
  };
  const AI_TERMS = ['Nouvelle articulation des moyens *','Contrôle spécifique des conséquences juridiques *','Qualification inédite de la procédure *','Nouvelle approche de recevabilité *','Critère juridique complémentaire proposé *'];
  const LINK_FOLLOW = {
    'Recours en annulation':['Recevabilité','Intérêt à agir','Délai de recours'],
    'Recevabilité':['Intérêt à agir','Conditions de recevabilité','Compétence juridictionnelle'],
    'Annulation':['Conditions de recevabilité','Examen des moyens','Intérêt à agir'],
    'Renvoi préjudiciel':['Interprétation',"Droit de l'Union européenne",'Juridiction de renvoi'],
    'Contrôle juridictionnel':['Proportionnalité','Obligation de motivation','Droits fondamentaux'],
    'Interprétation':['Application du règlement','Effet direct','Champ d’application du règlement']
  };
  const REFERENCE_CHAINS = [
    ["Droit de l'Union européenne",'Recours en annulation','Recevabilité'],
    ['Renvoi préjudiciel','Interprétation','Compétence juridictionnelle'],
    ['Acte attaqué','Annulation','Examen des moyens'],
    ['Marché intérieur','Libre circulation','Proportionnalité'],
    ['Contrôle juridictionnel','Obligation de motivation','Droits fondamentaux'],
    ['Protection des données','Droits de la défense','Contrôle de légalité']
  ];
  const HISTORICAL_CHAINS = [
    ['Recours en annulation','Recevabilité','Intérêt à agir'],
    ["Droit de l'Union européenne",'Renvoi préjudiciel','Interprétation'],
    ['Acte attaqué','Moyens du recours','Contrôle juridictionnel'],
    ['Marché intérieur','Proportionnalité','Sécurité juridique'],
    ['Protection juridictionnelle effective','Conditions de recevabilité','Délai de recours'],
    ['Libre circulation','Application du règlement','Droits fondamentaux']
  ];
  function dayLocal() {
    const d=new Date();const n=x=>String(x).padStart(2,'0');
    return `${d.getFullYear()}-${n(d.getMonth()+1)}-${n(d.getDate())}`;
  }
  function defaultData(){return {format:'terms',lines:[[]],locks:[null],activeLine:0};}
  function newState(){return {step:0,maxStep:1,kind:'new',indexationType:'',workLanguage:'Français',jurisdiction:'',documentType:'',affaire:'',fileName:'',date:dayLocal(),year:'',order:'',archetype:'',publishedId:'',usual:'',matter:'',indexation:defaultData(),ruleOverrides:[],termApprovals:{},status:'',seed:Math.floor(Math.random()*99999)};}
  let state=newState();
  const CASE_FIELDS=['year','order','archetype','publishedId','usual','matter'];
  const emptyCaseFilters=()=>Object.fromEntries(CASE_FIELDS.map(key=>[key,'']));
  let caseFilters=emptyCaseFilters();
  // Historique local des modifications de l'éditeur, indépendant des brouillons MDM.
  const undoStack=[], redoStack=[];
  let typingSnapshot=null;
  let pendingRule=null;
  function historySnapshot(){
    const data=state.indexation;
    return JSON.stringify(data.format==='text'
      ? {format:'text',text:data.text||''}
      : {format:'terms',lines:(data.lines||[]).map(line=>[...line]),locks:(data.locks||[]).map(lock=>lock?[...lock]:null)});
  }
  function updateHistoryButtons(){
    const undo=$('[data-action="history-undo"]'),redo=$('[data-action="history-redo"]');
    if(undo)undo.disabled=!undoStack.length && (typingSnapshot===null || typingSnapshot===historySnapshot());
    if(redo)redo.disabled=!redoStack.length;
  }
  function saveHistory(before){
    if(before===historySnapshot())return;
    if(undoStack[undoStack.length-1]!==before)undoStack.push(before);
    if(undoStack.length>60)undoStack.shift();
    redoStack.length=0;
    updateHistoryButtons();
  }
  function startTyping(){if(typingSnapshot===null)typingSnapshot=historySnapshot();}
  function finishTyping(){const previous=typingSnapshot;typingSnapshot=null;if(previous!==null)saveHistory(previous);}
  function beforeEdit(){
    finishTyping();
    const current=historySnapshot();
    if(undoStack[undoStack.length-1]!==current)undoStack.push(current);
    if(undoStack.length>60)undoStack.shift();
    redoStack.length=0;
    updateHistoryButtons();
  }
  function resetEditHistory(){typingSnapshot=null;undoStack.length=0;redoStack.length=0;updateHistoryButtons();}
  function restoreHistory(snapshot){
    const data=JSON.parse(snapshot);
    const currentLine=state.indexation.activeLine||0;
    state.indexation=data.format==='text'
      ? {format:'text',text:data.text||''}
      : {format:'terms',lines:data.lines,locks:data.locks||data.lines.map(()=>null),activeLine:Math.min(currentLine,Math.max(0,data.lines.length-1))};
    renderEditorPage();
  }
  function historyUndo(){
    finishTyping();
    if(!undoStack.length)return;
    const current=historySnapshot(), previous=undoStack.pop();
    redoStack.push(current);restoreHistory(previous);
  }
  function historyRedo(){
    finishTyping();
    if(!redoStack.length)return;
    const current=historySnapshot(),next=redoStack.pop();
    undoStack.push(current);restoreHistory(next);
  }


  // R01 : une chaîne de référence conserve ses maillons initiaux et leur position.
  // Les maillons ajoutés ensuite sont libres. Un forçage est explicite et tracé.
  const R01_LABEL="R01 · Ordre des maillons de référence";
  const R01_TEXT="Les maillons provenant d'une chaîne de référence restent fixes, dans leur ordre et à leur position d'origine. Les maillons ajoutés après cette chaîne peuvent être modifiés et réordonnés librement.";
  function ensureLocks(){
    const d=state.indexation;
    if(d.format!=='terms')return [];
    if(!Array.isArray(d.locks))d.locks=d.lines.map(()=>null);
    while(d.locks.length<d.lines.length)d.locks.push(null);
    return d.locks;
  }
  function fixedPrefix(line){return ensureLocks()[line]||null;}
  function referenceInvariant(term){return capitalizeMaillon(String(term??'').trim());}
  function violatesReference(line,next){
    const fixed=fixedPrefix(line);
    return !!fixed&&fixed.some((term,i)=>referenceInvariant(next[i])!==referenceInvariant(term));
  }
  function ruleIssues(){
    if(isFreeText())return [];
    return state.indexation.lines.flatMap((terms,i)=>violatesReference(i,terms)?[i]:[]);
  }
  const ruleDialog=document.createElement('div');
  ruleDialog.id='ruleDialog';ruleDialog.className='retro-rule-backdrop';ruleDialog.hidden=true;
  ruleDialog.innerHTML='<div class="retro-rule-window" role="alertdialog" aria-modal="true" aria-labelledby="ruleDialogTitle" aria-describedby="ruleDialogText">'+
    '<div class="retro-rule-title"><span>🚩 Règle R01</span><button type="button" class="retro-rule-close" data-action="rule-respect" aria-label="Fermer">×</button></div>'+
    '<div class="retro-rule-body"><span class="retro-rule-warning" aria-hidden="true">!</span>'+
      '<div><strong id="ruleDialogTitle">Modification d’une chaîne de référence</strong>'+
      '<p id="ruleDialogText">Cette action modifie les maillons fixes d’une chaîne de référence et ne respecte pas la règle R01 de modification. Souhaitez-vous respecter la règle de modification ou ne pas la respecter ?</p></div>'+
    '</div><div class="retro-rule-actions">'+
      '<button type="button" class="retro-rule-respect" data-action="rule-respect">Respecter la règle de modification</button>'+
      '<button type="button" class="retro-rule-force" data-action="rule-force">Ne pas respecter la règle de modification</button>'+
    '</div></div>';
  document.body.appendChild(ruleDialog);
  function closeRuleDialog(){ruleDialog.hidden=true;pendingRule=null;}
  function guardedAction(line,proposed,apply,reason='modification'){
    if(violatesReference(line,proposed)){
      pendingRule={apply,line,reason};
      ruleDialog.hidden=false;
      $('[data-action="rule-respect"]',ruleDialog)?.focus();
      return false;
    }
    apply();return true;
  }
  function forcePendingRule(){
    if(!pendingRule)return;
    const {apply,line,reason}=pendingRule;
    closeRuleDialog();
    apply();
    state.ruleOverrides??=[];
    state.ruleOverrides.push({line,reason,at:new Date().toISOString()});
    toast('Règle R01 non respectée. L’exception est signalée dans la révision.');
  }
  function listRules(){
    const locked=ensureLocks().filter(Boolean).length;
    showModal('🚩 Règles d’indexation',
      R01_LABEL+'\n'+R01_TEXT+'\n\n'+
      (locked?locked+' chaîne(s) de référence protégée(s) dans le résultat.':'Aucune chaîne de référence protégée dans le résultat actuel.'));
  }

  let toastTimer=null;
  let dragInfo=null;
  let modalAction=null;

  const view=$('#view'), footer=$('#footerActions'), fileInput=$('#fileInput'), dialog=$('#confirmationDialog');
  function toast(message){const el=$('#toast');clearTimeout(toastTimer);el.textContent=message;el.classList.add('visible');toastTimer=setTimeout(()=>el.classList.remove('visible'),3600);}
  function currentCase(){return AFFAIRES.find(a=>a.id===state.affaire);}
  // Filtrage progressif. Même avec 50 000 affaires, seules les 25 premières
  // correspondances sont rendues dans le select; les données réelles nécessiteront
  // un endpoint de recherche côté serveur.
  const MAX_CASE_RESULTS=25;
  function caseMatches(){
    return AFFAIRES.filter(a=>(!state.jurisdiction||a.jurisdiction===state.jurisdiction)
      && CASE_FIELDS.every(key=>!caseFilters[key]||(norm(a[key]).includes(norm(caseFilters[key]))||norm(caseMetaValue(key,a[key])).includes(norm(caseFilters[key])))));
  }
  function possibleCases(){
    const hasFilter=CASE_FIELDS.some(key=>caseFilters[key]?.trim());
    if(!hasFilter && AFFAIRES.length>MAX_CASE_RESULTS && !state.affaire)return [];
    const matches=caseMatches().slice(0,MAX_CASE_RESULTS);
    const chosen=currentCase();
    if(chosen&&!matches.some(a=>a.id===chosen.id))matches.unshift(chosen);
    return matches;
  }
  function refreshCaseChoices(){
    const selector=$('#affaire');
    if(!selector)return;
    selector.innerHTML=choose(possibleCases().map(a=>a.id),state.affaire,
      CASE_FIELDS.some(key=>caseFilters[key])?'Sélectionner une affaire…':'Sélectionner…');
  }
  function filterCaseField(key,value){
    if(!CASE_FIELDS.includes(key))return;
    if(state.affaire){
      state.affaire='';
      updateCase();
      caseFilters=emptyCaseFilters();
      document.querySelectorAll('input[data-case-filter]').forEach(input=>{
        if(input.dataset.caseFilter!==key)input.value='';
      });
    }
    caseFilters[key]=value;
    refreshCaseChoices();
  }
  function hasMatter(){return MATIERE_TYPES.has(state.indexationType);}
  function canMultipleLines(){return MULTILINE_TYPES.has(state.indexationType);}
  function isFreeText(){return state.indexationType===INDEXATION_TYPES[3];}
  function allowedDocs(){return FORCED_DOCUMENT.has(state.indexationType)?[FORCED_DOCUMENT.get(state.indexationType)]:RESTRICTED_DOCUMENT.get(state.indexationType)||DOCUMENT_TYPES;}
  function docLocked(){return !!state.indexationType && !!FORCED_DOCUMENT.has(state.indexationType);}
  function poolKind(){return state.indexationType.startsWith('Descripteurs')?'descripteurs':state.indexationType.includes('Mots-clés')||state.indexationType.startsWith('Chaine')?'mots':'indicateurs';}
  function pool(){return TERM_POOLS[poolKind()];}
  function getLine(line){return state.indexation.lines[line]||[];}
  function activeLine(){return getLine(state.indexation.activeLine||0);}
  function hashText(value){let h=11;for(const c of String(value))h=(h*31+c.charCodeAt(0))>>>0;return h;}
  function rotate(a,offset){return a.length?[...a.slice(offset%a.length),...a.slice(0,offset%a.length)]:[];}
  function updateCase(){const a=currentCase();Object.assign(state,{
    year:a?.year||'',order:a?.order||'',archetype:a?.archetype||'',publishedId:a?.publishedId||'',usual:a?.usual||'',matter:a?.matter||''
  });}
  function updateType(){resetEditHistory();const allowed=allowedDocs();if(!allowed.includes(state.documentType))state.documentType=docLocked()?allowed[0]:'';state.indexation=isFreeText()?{format:'text',text:''}:defaultData();state.seed=Math.floor(Math.random()*99999);}
  function clearFile(){state.fileName='';fileInput.value='';}
  function clearWork(){closeRuleDialog();resetEditHistory();caseFilters=emptyCaseFilters();state=newState();void I18N.setLanguage('Français');clearFile();dialog.hidden=true;render();view.scrollTop=0;}
  function saveSnapshot(status){
    try {
      const previous=JSON.parse(localStorage.getItem('mdm-poc2-work-snapshots-v1')||'[]');
      const copy=JSON.parse(JSON.stringify({...state,status,savedAt:new Date().toISOString()}));
      const rows=Array.isArray(previous)?previous:[];
      rows.unshift(copy);localStorage.setItem('mdm-poc2-work-snapshots-v1',JSON.stringify(rows.slice(0,15)));
      return true;
    }catch(e){toast('Stockage local indisponible. Aucun enregistrement MDM.');return false;}
  }
  function showModal(title,detail,callback){$('#confirmationTitle').textContent=title;$('#confirmationMessage').textContent=detail;modalAction=callback||null;dialog.hidden=false;$('#confirmationOk').focus();}
  $('#confirmationOk').addEventListener('click',()=>{dialog.hidden=true;const f=modalAction;modalAction=null;if(f)f();});
  function startWork(){clearWork();state.step=1;render();view.scrollTop=0;}
  function navigate(target){
    if(target===0){state.step=0;render();view.scrollTop=0;return;}
    if(target===1&&state.step===0){startWork();return;}
    if(target<1||target>state.maxStep)return;
    if(target===3&&state.step!==3){if(!resultText()){toast('Saisissez un résultat avant la révision.');return;}normalizeBeforeReview();}
    state.step=target;render();view.scrollTop=0;
  }
  function checkMeta(){
    if(!state.indexationType){toast("Sélectionnez le type d'indexation.");return false;}
    if(!state.jurisdiction){toast('Sélectionnez une juridiction.');return false;}
    if(!state.documentType){toast('Sélectionnez le type de document.');return false;}
    if(!allowedDocs().includes(state.documentType)){toast('Ce type de document ne correspond pas au type d’indexation.');return false;}
    return true;
  }
  function advanceTo(target){if(target===2&&!checkMeta())return;if(target===3&&!resultText()){toast("Saisissez le résultat d'indexation avant la révision.");return;}if(target===3)normalizeBeforeReview();state.maxStep=Math.max(state.maxStep,target);state.step=target;render();view.scrollTop=0;}
  function renderChrome(){
    const crumbs=[{label:"Travail d'indexation",step:0}];
    if(state.step>=1)crumbs.push({label:'Nouvelle indexation',step:1});
    if(state.step>=2)crumbs.push({label:'Indexation',step:2});
    if(state.step>=3)crumbs.push({label:'Révision',step:3});
    $('#breadcrumbs').innerHTML=crumbs.map((o,i)=>(i?'<span class="crumb-sep">›</span>':'')+`<button type="button" class="crumb-link ${o.step===state.step?'crumb-current':''}" data-nav-step="${o.step}" ${o.step===state.step?'aria-current="step"':''}>${esc(o.label)}</button>`).join('');
    $$('.numbered-step').forEach(b=>{const n=Number(b.dataset.step);b.disabled=state.step===0||n>state.maxStep;b.classList.toggle('active',n===state.step);b.classList.toggle('disabled',b.disabled);});
    $('.menu-choice:not(:disabled)')?.classList.toggle('active',state.step===1);
  }
  function actionButton(label,act,primary=false){return `<button type="button" class="${primary?'primary-btn':'plain-btn'}" data-action="${act}">${label}</button>`;}
  function footerSet(left,mid,right){footer.classList.add('spaced');footer.innerHTML=`<div class="left-actions">${left||''}</div><div class="middle-actions">${mid||''}</div><div class="right-actions">${right||''}</div>`;}
  function render(){renderChrome();if(state.step===0)renderHome();else if(state.step===1)renderForm();else if(state.step===2)renderEditorPage();else renderReview();I18N.apply();}
  function renderHome(){
    view.innerHTML=`<div class="page-head"><h1>Travail d'indexation</h1><p>Choisissez une opération.</p></div>
      <div class="home-choice-grid">
        <button class="home-tile" data-action="new-work" type="button"><span class="home-illustration">＋</span><strong>Nouvelle indexation</strong><p>Créer un nouveau travail d'indexation et renseigner les métadonnées.</p></button>
        <button class="home-tile" type="button" disabled title="Non disponible dans la PoC"><span class="home-illustration">✎</span><strong>Modifier une indexation</strong><p>Fonctionnalité prévue, pas encore développée.</p></button>
      </div>`;
    footer.classList.remove('spaced');footer.innerHTML='';
  }
  const metaRow=(label,id,field,extra='')=>`<label for="${id}">${esc(metaText(label.split(" <span")[0]))}${label.includes(" <span")?" <span class=\"required\">*</span>":""}</label>${field}${extra}`;
  function caseMetaValue(key,value){return ['archetype','matter'].includes(key)?(I18N.workLabel(value)!==value?I18N.workLabel(value):metaText(value)):value;}
  function caseSection(){
    const data=[['Année','year'],['Ordre','order'],['Archétype procédural','archetype'],['Id Publié','publishedId'],['Nom usuel','usual']];
    if(hasMatter())data.push(['Matière','matter']);
    return data.map(([label,key])=>metaRow(label,'case-'+key,`<input id="case-${key}" data-case-filter="${key}" value="${esc(state.affaire?caseMetaValue(key,state[key]):caseFilters[key])}" autocomplete="off" placeholder="${esc(metaText('Filtrer les affaires…'))}">`)).join('');
  }
  function renderForm(){
    const c=allowedDocs();
    view.innerHTML=`<div class="page-head"><h1>Travail d'indexation</h1><p>Renseignez les métadonnées, puis sélectionnez le document.</p></div>
      <div class="work-layout progressive-work-layout">
          <section class="card progressive-meta-card"><div class="card-head">${esc(metaText("Métadonnées du travail d'indexation"))}</div><div class="card-body"><div class="form-grid">
            ${metaRow("Type d'indexation <span class='required'>*</span>",'indexationType',`<select id="indexationType" data-meta="indexationType">${choose(INDEXATION_TYPES,state.indexationType)}</select>`)}
            ${metaRow("Langue du travail d'indexation",'workLanguage',`<select id="workLanguage" data-meta="workLanguage">${choose(LANGUAGES,state.workLanguage)}</select>`)}
            ${metaRow("Juridiction <span class='required'>*</span>",'jurisdiction',`<select id="jurisdiction" data-meta="jurisdiction">${choose(JURIDICTIONS,state.jurisdiction)}</select>`)}
          </div></div></section>
          <section class="card progressive-meta-card"><div class="card-head">${esc(metaText("Métadonnées du document"))}</div><div class="card-body"><div class="form-grid">
            ${metaRow("Type de document <span class='required'>*</span>",'documentType',`<select id="documentType" data-meta="documentType" ${docLocked()?'disabled':''}>${choose(c,state.documentType)}</select>`)}
          </div>
        <div class="file-row progressive-document-upload" id="fileDropZone"><button type="button" class="outline-btn" data-action="attach-file">📎 &nbsp;${esc(metaText('Sélectionner le fichier…'))}</button>
        <div class="file-name ${state.fileName?'':'empty'}"><span>${esc(state.fileName||metaText('Aucun fichier sélectionné'))}</span>${state.fileName?'<button type="button" class="tiny-icon-btn" data-action="remove-file" aria-label="Retirer le fichier">×</button>':''}</div></div>
          </div></section>
        <section class="card progressive-meta-card"><div class="card-head">${esc(metaText("Métadonnées de l'affaire"))}</div><div class="card-body"><div class="form-grid">
          ${metaRow('Affaire','affaire',`<select id="affaire" data-meta="affaire">${choose(possibleCases().map(a=>a.id),state.affaire)}</select>`)}
          ${caseSection()}
        </div></div></section>
      </div>
`;
    footerSet(actionButton('Annuler','cancel'),'',actionButton('Suivant','next-form',true));
  }
  function summaryCards(){
    const kv=(rows)=>`<dl class="facts">${rows.filter(x=>x[1]!==undefined).map(([k,v])=>`<dt>${esc(metaText(k))}</dt><dd>${esc(k==="Fichier"||k==="Affaire"||k==="Id Publié"||k==="Nom usuel"?v||"–":k==="Matière"||k==="Archétype procédural"?caseMetaValue(k==="Matière"?"matter":"archetype",v||"–"):metaText(v||"–"))}</dd>`).join('')}</dl>`;
    return `<section class="card"><div class="card-head">${esc(metaText("Métadonnées du travail d'indexation"))}</div>${kv([["Type d'indexation",state.indexationType],["Langue du travail d'indexation",state.workLanguage]])}</section>
      <section class="card"><div class="card-head">${esc(metaText("Métadonnées du document"))}</div>${kv([['Type de document',state.documentType],['Fichier',state.fileName]])}</section>
      <section class="card"><div class="card-head">${esc(metaText("Métadonnées de l'affaire"))}</div>${kv([['Juridiction',state.jurisdiction],['Affaire',state.affaire],['Année',state.year],['Ordre',state.order],['Archétype procédural',state.archetype],['Id Publié',state.publishedId],['Nom usuel',state.usual],...(hasMatter()?[['Matière',state.matter]]:[])])}</section>`;
  }

  // Classification de démonstration selon l'appartenance à une chaîne de référence.
  // Aucun rattachement au vrai référentiel MDM n'est vérifié.
  const REFERENCE_TERM_SET=new Set(REFERENCE_CHAINS.flat().map(norm));
  const DEMO_TERM_SET=new Set([
    ...Object.values(TERM_POOLS).flat(),...REFERENCE_CHAINS.flat(),...HISTORICAL_CHAINS.flat()
  ].map(norm));
  function termKind(term){
    const val=String(term||'').trim();
    if(!val)return '';
    if(/\*\s*$/.test(val))return 'ia';
    const key=norm(val);
    if(!DEMO_TERM_SET.has(key))return 'new';
    return REFERENCE_TERM_SET.has(key)?'reference':'existing';
  }
  function termKindLabel(kind){
    return kind==='ia'?'Suggestion intelligente (*) : simulée'
      :kind==='reference'?'Terme de chaîne de référence (exemples PoC)'
      :kind==='existing'?'Terme existant hors chaîne de référence (exemples PoC)'
      :'Nouveau terme à vérifier (référentiel MDM non connecté)';
  }
  function approxDistance(a,b,limit=2){
    if(Math.abs(a.length-b.length)>limit)return limit+1;
    let prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const next=[i];let min=i;
      for(let j=1;j<=b.length;j++){
        const cost=a[i-1]===b[j-1]?0:1;
        const value=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+cost);
        next[j]=value;min=Math.min(min,value);
      }
      if(min>limit)return limit+1;
      prev=next;
    }
    return prev[b.length];
  }
  function demoSearch(query){
    const q=norm(query);
    if(!q)return nextTerms().map(term=>({term,approx:false}));
    const candidates=unique([...pool(),...REFERENCE_CHAINS.flat(),...HISTORICAL_CHAINS.flat(),...AI_TERMS]);
    const ranked=candidates.map((term,index)=>{
      const target=norm(term.replace(/\s*\*$/,''));
      let rank=target===q?0:target.startsWith(q)?1:target.includes(q)?2:99;
      if(rank===99&&q.length>=4){
        const limit=q.length>8?2:1;
        const words=target.split(/[\s'’\-]+/).filter(Boolean);
        const distance=Math.min(approxDistance(q,target,limit),...words.map(word=>approxDistance(q,word,limit)));
        if(distance<=limit)rank=3+distance;
      }
      return {term,rank,index,approx:rank>=3&&rank<99};
    }).filter(item=>item.rank!==99);
    return ranked.sort((a,b)=>a.rank-b.rank||a.index-b.index).slice(0,3);
  }


  // Correcteur orthographique natif. La PoC n'appelle pas de service externe; les paramètres du navigateur déterminent la confidentialité de la correction.
  const SPELLING_LANG = {
    'Allemand':'de','Anglais':'en','Bulgare':'bg','Croate':'hr','Danois':'da',
    'Espagnol':'es','Estonien':'et','Finnois':'fi','Français':'fr','Grec':'el',
    'Hongrois':'hu','Irlandais':'ga','Italien':'it','Letton':'lv','Lituanien':'lt',
    'Maltais':'mt','Néerlandais':'nl','Polonais':'pl','Portugais':'pt',
    'Roumain':'ro','Slovaque':'sk','Slovène':'sl','Suédois':'sv','Tchèque':'cs'
  };
  function spellingLanguage(){return SPELLING_LANG[state.workLanguage]||'fr';}
  // Majuscule de la première lettre de chaque maillon; ne modifie pas le reste.
  function capitalizeMaillon(value){
    return String(value??'').replace(/^(\s*["'«“‘(\[]*\s*)(\p{L})/u,
      (_,before,letter)=>before+letter.toLocaleUpperCase(spellingLanguage()));
  }
  function normalizeBeforeReview(){
    if(isFreeText())return;
    const normalized=state.indexation.lines.map(line=>line.map(capitalizeMaillon));
    if(JSON.stringify(normalized)===JSON.stringify(state.indexation.lines))return;
    beforeEdit();
    state.indexation.lines=normalized;
  }

  function termChip(line,index,value,isEmpty=false){
    return `<div class="term-wrap" data-drag-line="${line}" data-drag-index="${index}">
      ${index?'<span class="term-divider">-</span>':''}
      <div class="term-chip ${isEmpty?'input-empty':'term-kind-'+termKind(value)} ${!isEmpty&&index<(fixedPrefix(line)?.length||0)?'reference-fixed':''}" title="${esc(index<(fixedPrefix(line)?.length||0)?'R01 : maillon fixe de chaîne de référence':isEmpty?'':termKindLabel(termKind(value)))}">
        ${isEmpty?'':`<button type="button" class="drag-handle" draggable="true" aria-label="Déplacer le maillon ${index+1}" title="Cliquer-glisser pour réordonner">⠿</button>`}
        <textarea rows="2" data-term-line="${line}" data-term-index="${index}" aria-label="Ligne ${line+1}, maillon ${index+1}" autocomplete="off" spellcheck="true" lang="${esc(spellingLanguage())}" autocapitalize="sentences" title="Orthographe : clic droit pour les corrections du navigateur" placeholder="${isEmpty?'Terme suivant…':''}">${esc(isEmpty?'':I18N.workLabel(value))}</textarea>
        ${isEmpty?'':`<button type="button" class="remove-term" data-action="remove-term" data-line="${line}" data-index="${index}" title="Supprimer ce terme" aria-label="Supprimer le terme">×</button>`}
      </div><div class="dropdown" hidden></div></div>`;
  }
  function renderLine(lineIndex,terms){
    const title=canMultipleLines()?`<div class="editor-line-head"><span class="line-number">Ligne ${lineIndex+1}</span><div class="line-actions">${lineIndex>0?`<button type="button" data-action="remove-line" data-line="${lineIndex}">Supprimer la ligne</button>`:''}</div></div>`:'';
    return `<div class="editor-line" data-line="${lineIndex}">${title}<div class="chip-list">${terms.map((t,i)=>termChip(lineIndex,i,t)).join('')}${termChip(lineIndex,terms.length,'',true)}</div></div>`;
  }
  function ruleStatusHint(){
    if(isFreeText())return '';
    const n=ensureLocks().filter(Boolean).length;
    const broken=ruleIssues().length;
    return n?'<span class="rule-status '+(broken?'rule-status-broken':'')+'" title="R01 : maillons de référence protégés">'+(broken?'R01 · Règle forcée':'R01 · '+n+' chaîne(s) protégée(s)')+'</span>':'';
  }
  function renderMiddle(){
    const data=state.indexation;
    const body=data.format==='text'
      ? `<textarea class="free-text" id="freeText" data-free-text spellcheck="true" lang="${esc(spellingLanguage())}" autocapitalize="sentences" placeholder="Saisissez l'objet ou choisissez une proposition de texte…">${esc(data.text)}</textarea><p class="editor-hint">Texte libre : une seule réponse finale.</p>`
      : `<div>${data.lines.map((line,i)=>renderLine(i,line)).join('')}${canMultipleLines()?'<button type="button" class="line-add" data-action="add-line">+ Ajouter une ligne</button>':''}<p class="editor-hint"><kbd>Tab</kbd> ou <kbd>Entrée</kbd> crée le maillon suivant. Déplacez les maillons par cliquer-glisser. Le résultat peut être long.</p><div class="term-legend"><span class="legend-reference">Terme de chaîne de référence</span><span class="legend-existing">Terme existant (hors chaîne de référence)</span><span class="legend-new">Nouveau terme</span><span class="legend-ia">Suggestion IA *</span><small>Catégories basées sur les exemples de la PoC, sans référentiel MDM.</small></div></div>`;
    return `<section class="card type-editor type-editor-active"><div class="card-head type-editor-head"><span>${esc(state.indexationType)} <small class="editing-badge">En cours</small> ${ruleStatusHint()}</span><div class="edit-header-actions"><button type="button" class="rules-flag-btn" data-action="rules-list" title="Afficher les règles d’indexation">🚩 Règles</button><button class="plain-btn history-btn" type="button" data-action="history-undo" title="Annuler (Ctrl+Z)" ${undoStack.length?'':'disabled'}>↶ Annuler</button><button class="plain-btn history-btn" type="button" data-action="history-redo" title="Rétablir (Ctrl+Y)" ${redoStack.length?'':'disabled'}>↷ Rétablir</button><button class="tiny-icon-btn" type="button" data-action="clear-result" title="Effacer l'indexation">×</button></div></div><div class="editor-area">${body}</div></section>`;
  }
  function nextTerms(line=state.indexation.activeLine,position=null){
    const arr=getLine(line).filter(x=>x.trim());const idx=position===null?arr.length:position;
    const last=arr[Math.max(0,idx-1)]||'';
    const known=arr.map(norm);const source=pool();
    const offset=hashText(`${state.indexationType}|${state.affaire}|${state.seed}|${line}|${idx}|${last}`);
    const first=(LINK_FOLLOW[last]||[]).filter(x=>source.includes(x)&&!known.includes(norm(x)));
    const rest=rotate(source,offset%source.length).filter(x=>!known.includes(norm(x)));
    const ai=AI_TERMS[(offset+idx)%AI_TERMS.length];
    return unique([...first,...rest].slice(0,2).concat([ai])).slice(0,3);
  }
  function chainSamples(bank){
    const shift=hashText(`${state.indexationType}|${state.affaire}|${state.seed}|${state.indexation.activeLine}`);
    return rotate(bank,shift%bank.length).slice(0,3).map(arr=>arr.join(' - '));
  }
  function renderSuggestions(){
    const data=state.indexation;
    const ctx=`<div class="suggest-context">Type : <strong>${esc(state.indexationType)}</strong><br><small>Exemples simulés, sans moteur d'IA connecté</small></div>`;
    const renderBtns=(values,action,source='')=>values.map(text=>`<button class="suggestion ${text.endsWith('*')?'ai-suggestion':''}" type="button" data-action="${action}" data-source="${esc(source)}" data-value="${esc(text)}">${esc(action==='apply-chain'?I18N.translateChain(text):isFreeText()?I18N.workText(text):I18N.workLabel(text))}</button>`).join('');
    if(data.format==='text'){
      const texts=["Objet de la demande relatif à l'interprétation du droit de l'Union.","Examen de la recevabilité du recours dans le contexte de l'affaire.","Question concernant le champ d'application d'un acte de l'Union."];
      const phrases=['Recevabilité du recours','Interprétation du droit de l’Union','Approche complémentaire suggérée par l’IA *'];
      return `<div class="suggest-body">${ctx}<h3>Terme</h3>${renderBtns(phrases,'add-suggested-term')}
        <div class="suggest-sep"></div><h3>Chaîne de référence</h3><p class="muted-hint">Non applicable au champ Objet (texte libre).</p>
        <div class="suggest-sep"></div><h3>Chaîne d'indexation</h3>${renderBtns(texts,'apply-text')}
        <p class="muted-hint">* Suggestion intelligente (IA), à vérifier.</p></div>`;
    }
    return `<div class="suggest-body">${ctx}<h3>Terme</h3>${renderBtns(nextTerms(),'add-suggested-term')}<div class="suggest-sep"></div><h3>Chaîne de référence</h3>${renderBtns(chainSamples(REFERENCE_CHAINS),'apply-chain','Chaîne de référence')}<div class="suggest-sep"></div><h3>Chaîne d'indexation</h3>${renderBtns(chainSamples(HISTORICAL_CHAINS),'apply-chain',"Chaîne d'indexation")}<p class="muted-hint">* Suggestion intelligente (IA). Les nouveaux termes nécessitent une vérification.</p></div>`;
  }

  // Aperçu multilingue autonome : aucun changement dans les maillons ni dans MDM.
  const previewLayer=document.createElement('div');
  previewLayer.id='multilingualPreview';
  previewLayer.className='multilingual-preview-layer';
  previewLayer.hidden=true;
  let previewSelection='Anglais';
  let previewCatalog=null;
  const previewCache=new Map();
  let previewRequest=0;
  previewLayer.innerHTML='<button class="multilingual-preview-shade" type="button" data-action="preview-close" aria-label="Fermer l’aperçu"></button>'+
    '<aside class="multilingual-preview-panel" role="dialog" aria-modal="true" aria-labelledby="multilingualPreviewTitle">'+
      '<header class="multilingual-preview-header"><div class="multilingual-preview-headline">'+
        '<span class="multilingual-preview-symbol" aria-hidden="true">文/A</span>'+
        '<div><h2 id="multilingualPreviewTitle">Aperçu multilingue</h2><small>Chaîne d’indexation · Lecture seule</small></div></div>'+
        '<button type="button" class="multilingual-preview-close" data-action="preview-close" aria-label="Fermer">×</button>'+
      '</header>'+
      '<div class="multilingual-preview-controls">'+
        '<label for="multilingualPreviewLanguage">Langue de prévisualisation</label>'+
        '<div class="multilingual-preview-picker"><select id="multilingualPreviewLanguage" data-preview-lang>'+
          LANGUAGES.map(name=>'<option value="'+esc(name)+'" '+(name===previewSelection?'selected':'')+'>'+esc(name)+'</option>').join('')+
        '</select><button type="button" class="multilingual-preview-show" data-action="preview-show">Afficher</button></div>'+
      '</div>'+
      '<div class="multilingual-preview-result" id="multilingualPreviewResult" aria-live="polite"></div>'+
      '<footer class="multilingual-preview-footer">Traductions proposées pour la PoC, non validées. Le résultat d’indexation reste inchangé.</footer>'+
    '</aside>';
  document.body.appendChild(previewLayer);
  function openMultilingualPreview(){
    if(state.step!==2)return;
    previewLayer.hidden=false;
    const select=$('#multilingualPreviewLanguage',previewLayer);
    select.value=previewSelection;
    $('#multilingualPreviewResult',previewLayer).innerHTML='<p class="multilingual-preview-placeholder">Sélectionnez une langue, puis cliquez sur « Afficher » pour visualiser chaque maillon.</p>';
    select.focus();
  }
  function closeMultilingualPreview(){
    previewRequest++;
    previewLayer.hidden=true;
    $('[data-action="preview-open"]')?.focus();
  }
  function previewResultLines(){
    if(isFreeText()){
      const text=String(state.indexation.text||'').trim();
      return text?[[text]]:[];
    }
    return state.indexation.lines
      .map(line=>line.map(term=>String(term||'').trim()).filter(Boolean))
      .filter(line=>line.length);
  }
  function previewTranslation(term,language,data){
    // L'aperçu de la langue de travail est identique à ce que l'indexeur saisit.
    if(language===I18N.code)return I18N.workLabel(term);
    if(isFreeText())return null;
    const kind=termKind(term);
    // Un nouveau terme dans une langue ne devient pas automatiquement traduit.
    if(kind==='new'||kind==='ia')return null;
    if(language==='fr')return term;
    const record=previewCatalog?.terms.find(entry=>norm(entry.fr)===norm(term));
    if(!record)return null;
    const value=data?.translations?.[record.id];
    return typeof value==='string'&&value.trim()?value.trim():null;
  }
  function renderMultilingualPreview(language,code,data){
    const lines=previewResultLines();
    if(!lines.length)return '<p class="multilingual-preview-placeholder">Aucun résultat d’indexation à prévisualiser.</p>';
    const heading='<div class="multilingual-preview-result-head"><strong>Chaîne d’indexation</strong>'+
      '<span class="multilingual-preview-badge">'+esc(language)+'</span></div>'+
      '<div class="multilingual-preview-columns"><span>Français (original)</span><span>'+esc(language)+' (aperçu)</span></div>';
    const body=lines.map((terms,lineIndex)=>{
      const label=lines.length>1?'<div class="multilingual-preview-line-label">Ligne '+(lineIndex+1)+'</div>':'';
      return label+terms.map((term,index)=>{
        const translated=previewTranslation(term,code,data);
        const frenchOriginal=(isFreeText()&&I18N.code!=='fr')||(termKind(term)==='new'&&I18N.code!=='fr')?null:term;
        return '<div class="multilingual-preview-pair">'+
          '<div class="multilingual-preview-term '+(frenchOriginal===null?'multilingual-preview-missing':'')+'"><small>Maillon '+(index+1)+'</small><span class="preview-term-value" lang="fr">'+(frenchOriginal===null?'Sans traduction':esc(frenchOriginal))+'</span></div>'+
          '<div class="multilingual-preview-term '+(translated===null?'multilingual-preview-missing':'')+'">'+
            '<small>'+(translated===null?'Non disponible':code==='fr'?'Texte original':'Traduction proposée')+'</small>'+
            '<span '+(translated===null?'':'class="preview-term-value" ')+'lang="'+esc(code)+'">'+(translated===null?'Sans traduction':esc(translated))+'</span></div>'+
        '</div>';
      }).join('');
    }).join('');
    return heading+body;
  }
  async function displayMultilingualPreview(){
    const language=previewSelection,code=PREVIEW_LANGUAGE_CODES[language];
    if(!code)return;
    const sequence=++previewRequest;
    const content=$('#multilingualPreviewResult',previewLayer);
    content.innerHTML='<p class="multilingual-preview-placeholder">Chargement des traductions…</p>';
    try{
      let dictionary=null;
      if(code!=='fr'){
        if(!previewCatalog){
          const response=await fetch('./translations/index.json');
          if(!response.ok)throw Error('catalogue');
          const payload=await response.json();
          if(payload.schema!=='poc2-translations-v1'||!Array.isArray(payload.terms)||payload.terms.length!==47)throw Error('catalogue invalide');
          previewCatalog=payload;
        }
        if(!previewCache.has(code)){
          const response=await fetch('./translations/'+code+'.json');
          if(!response.ok)throw Error('langue non disponible');
          const payload=await response.json();
          if(payload.schema!=='poc2-translations-v1'||payload.language!==code||!payload.translations)throw Error('traductions invalides');
          previewCache.set(code,payload);
        }
        dictionary=previewCache.get(code);
      }
      if(previewLayer.hidden||sequence!==previewRequest||language!==previewSelection)return;
      content.innerHTML=renderMultilingualPreview(language,code,dictionary);
    }catch(error){
      if(previewLayer.hidden||sequence!==previewRequest)return;
      content.innerHTML='<p class="multilingual-preview-error">Impossible de charger les traductions de cette langue. Vérifiez la connexion, puis réessayez.</p>';
    }
  }

  function renderEditorPage(){
    view.innerHTML=`<div class="page-head multilingual-preview-page-head"><div><h1>Indexation</h1><p>Construisez le résultat terme par terme, ou choisissez une suggestion.</p></div><button type="button" class="multilingual-preview-open" data-action="preview-open" title="Afficher la chaîne dans une autre langue"><span aria-hidden="true">文/A</span> Aperçu multilingue</button></div>
    <div class="edit-grid suggestions-below progressive-editor"><div class="edit-left progressive-metadata">${summaryCards()}</div><div class="edit-main progressive-work-zone">${renderMiddle()}</div>
    <div class="edit-right progressive-suggestions-zone"><section class="card"><div class="card-head">Suggestions</div><div id="recommendationsContent">${renderSuggestions()}</div></section></div></div>`;
    positionSuggestionColumns();
    footerSet(actionButton('Précédent','previous'),actionButton('Sauvegarder (brouillon)','save-draft'),actionButton('Suivant','next-review',true));
    resizeTerms();updateHistoryButtons();
  }
  function resultLines(){if(isFreeText())return [state.indexation.text.trim()].filter(Boolean);return state.indexation.lines.map(arr=>arr.map(x=>x.trim()).filter(Boolean).join(' - ')).filter(Boolean);}
  function resultText(){return resultLines().join('\n');}
  function hasAi(){return isFreeText()?state.indexation.text.includes('*'):state.indexation.lines.flat().some(term=>termKind(term)==='ia');}
  function newTerms(){if(isFreeText())return [];return unique(state.indexation.lines.flat().map(x=>x.trim()).filter(x=>termKind(x)==='new'));}

  // Les listes sont repliées par défaut et référencent un maillon précis.
  function reviewEntries(kind){
    if(isFreeText()){
      return kind==='ia' && hasAi() ? [{term:state.indexation.text.trim(),line:0,index:-1}] : [];
    }
    return state.indexation.lines.flatMap((terms,line)=>
      terms.map((term,index)=>({term,line,index})).filter(item=>termKind(item.term)===kind));
  }
  function reviewStatus(kind,items){
    const count=items.length;
    const pending=items.filter(item=>!state.termApprovals?.[kind+':'+item.term.trim()]).length;
    const empty=kind==='new'?'Aucun terme nouveau':'Aucune suggestion IA';
    const small=!count?empty:pending?pending+' à vérifier':count+' confirmé'+(count>1?'s':'');
    return {count,pending,small,label:!count?'OK':pending?'À vérifier':'Conforme'};
  }
  function reviewCheck(kind,items){
    const heading=kind==='new'?'Nouveau terme':'Suggestion intelligente (*)';
    const {count,pending,small,label}=reviewStatus(kind,items);
    const empty=kind==='new'?'Aucun nouveau terme détecté dans les exemples de la PoC.'
      :'Aucune suggestion IA retenue dans le résultat.';
    const list=count?items.map(item=>{
      const location=item.index<0?'Texte libre':canMultipleLines()
        ?'Ligne '+(item.line+1)+' · Maillon '+(item.index+1):'Maillon '+(item.index+1);
      const approvalKey=kind+':'+item.term.trim();
      return '<div class="review-check-term">' +
        '<input type="checkbox" class="review-term-approve" data-term-approval="'+esc(approvalKey)+'" '+
        (state.termApprovals?.[approvalKey]?'checked':'')+
        ' aria-label="Confirmer le terme : '+esc(item.term)+'" title="Confirmer ce terme">' +
        '<div class="review-check-term-copy"><span class="review-check-term-text" title="'+esc(I18N.workLabel(item.term))+'">'+esc(I18N.workLabel(item.term))+'</span>' +
        '<small>'+location+'</small></div>' +
        '<button type="button" class="review-edit-term" data-action="review-edit-term" data-line="'+item.line+
        '" data-index="'+item.index+'" aria-label="Modifier le maillon : '+esc(item.term)+
        '" title="Revenir au maillon et le modifier">✎ Modifier</button></div>';
    }).join(''):'<p class="review-no-terms">'+empty+'</p>';
    return '<details class="review-check-detail" data-review-kind="'+kind+'">' +
      '<summary class="review-check-row" aria-label="'+heading+' : afficher les détails">' +
        '<span class="check-dot '+(pending?'review-caution':'')+'" data-review-dot>'+(pending?'!':'✓')+'</span>' +
        '<span class="review-check-copy"><strong>'+heading+'</strong><small data-review-small>'+small+'</small></span>' +
        '<span class="review-check-state '+(pending?'needs-review':'')+'" data-review-state>'+label+'</span>' +
        '<span class="review-check-chevron" aria-hidden="true">⌄</span>' +
      '</summary><div class="review-check-expanded">'+list+'</div></details>';
  }
  function editTermFromReview(line,index){
    if(state.step!==3)return;
    const free=isFreeText();
    if(!free && (!Number.isInteger(line)||!Number.isInteger(index)||line<0||index<0||!getLine(line)[index]))return;
    state.indexation.activeLine=free?0:line;
    navigate(2);
    const input=free?$('[data-free-text]'):
      $('[data-term-line="'+line+'"][data-term-index="'+index+'"]');
    if(!input)return;
    input.focus();
    input.select();
    input.closest('.term-chip')?.classList.add('review-focus-highlight');
    input.scrollIntoView?.({block:'center',inline:'nearest'});
  }


  // Confirmation obligatoire des termes nouveaux ou proposés par l'IA.
  function approvalItems(){
    const items=[...reviewEntries('new').map(x=>({...x,kind:'new'})),
      ...reviewEntries('ia').map(x=>({...x,kind:'ia'}))];
    const seen=new Set();
    return items.filter(item=>{
      item.key=item.kind+':'+item.term.trim();
      if(seen.has(item.key))return false;
      seen.add(item.key);return true;
    });
  }
  function pendingApprovals(){
    return approvalItems().filter(item=>!state.termApprovals?.[item.key]);
  }
  function updateApprovalUI(){
    const remaining=pendingApprovals().length;
    const save=$('[data-action="final-save"]');
    if(save){
      save.disabled=remaining>0;
      save.title=remaining?'Confirmez les nouveaux termes et les suggestions IA avant de sauvegarder.':'';
    }
    // Mettre à jour uniquement les indicateurs : les listes ouvertes restent ouvertes.
    for(const kind of ['new','ia']){
      const details=$('[data-review-kind="'+kind+'"]');
      if(!details)continue;
      const {pending,small,label}=reviewStatus(kind,reviewEntries(kind));
      const dot=$('[data-review-dot]',details);
      const summary=$('[data-review-small]',details);
      const status=$('[data-review-state]',details);
      if(dot){dot.textContent=pending?'!':'✓';dot.classList.toggle('review-caution',pending>0);}
      if(summary)summary.textContent=small;
      if(status){status.textContent=label;status.classList.toggle('needs-review',pending>0);}
    }
  }
  function ruleReviewRow(){
    if(isFreeText()||!ensureLocks().some(Boolean)&&!state.ruleOverrides?.length)return '';
    const issues=ruleIssues();
    const forced=state.ruleOverrides?.length||0;
    return '<div class="review-rule-row '+(issues.length?'rule-not-compliant':'')+'">'+
      '<span>🚩 R01 · Chaînes de référence</span><strong>'+
      (issues.length?'Non conforme ('+issues.length+')':forced?'Exception(s) forcée(s) : '+forced:'Conforme')+
      '</strong></div>';
  }

  function renderReview(){
    const freshEntries=reviewEntries('new');const aiEntries=reviewEntries('ia');const lines=resultLines();
    // Identiques aux cartes d'Indexation : titres, paires label/valeur et ordre.
    const reviewCards=summaryCards();
    view.innerHTML=`<div class="review-screen progressive-review">
      <div class="page-head review-heading"><h1>Révision</h1><p>Contrôlez le résultat avant la sauvegarde.</p></div>
      <div class="review-metadata-grid progressive-metadata">${reviewCards}</div>
      <div class="review-main-grid progressive-review-content">
        <section class="card review-result-card">
          <div class="card-head review-main-heading"><span>Résultat d'indexation</span><span class="review-small-count">${lines.length} ${lines.length===1?'ligne':'lignes'}</span></div>
          <div class="review-output-body">
          ${lines.length?lines.map((line,i)=>`<div class="review-output-line">${canMultipleLines()?`<span class="review-line-number">${i+1}</span>`:''}<div class="review-line-text">${esc(isFreeText()?line:I18N.translateChain(line))}</div></div>`).join(''):'<p class="review-empty">Aucun résultat renseigné.</p>'}
          </div>
        </section>
        <section class="card review-checks-card">
          <div class="card-head">Vérifications</div>
          <div class="review-checks-body">
            ${reviewCheck('new',freshEntries)}
            ${reviewCheck('ia',aiEntries)}
            ${ruleReviewRow()}
          </div>
          <div class="review-check-footnote">Contrôles sur vocabulaire fictif. Référentiel MDM non connecté.</div>
        </section>
      </div>
    </div>`;
    footerSet(actionButton('Précédent','previous'),actionButton('Sauvegarder','final-save',true),'');
    updateApprovalUI();
  }
  // Présentation uniquement : les trois familles de suggestions sous la chaîne.
  // Les boutons gardent exactement les actions déjà utilisées par la PoC.
  function positionSuggestionColumns(){
    const body=$('#recommendationsContent .suggest-body');
    if(!body)return;
    const nodes=[...body.children];
    const context=nodes.find(node=>node.classList.contains('suggest-context'));
    const names=['Terme','Chaîne de référence',"Chaîne d'indexation"];
    const groups=names.map(name=>{
      const section=document.createElement('section');
      section.className='suggestion-column';
      section.setAttribute('aria-label',name);
      return section;
    });
    let current=-1;
    for(const node of nodes){
      if(node===context||node.classList.contains('suggest-sep'))continue;
      if(node.tagName==='H3')current+=1;
      if(current>=0&&current<groups.length)groups[current].appendChild(node);
    }
    const grid=document.createElement('div');
    grid.className='suggestion-columns';
    groups.forEach(group=>grid.appendChild(group));
    body.replaceChildren();
    body.classList.add('suggestions-horizontal');
    if(context)body.appendChild(context);
    body.appendChild(grid);
  }
  function refreshSuggestions(){const e=$('#recommendationsContent');if(e){e.innerHTML=renderSuggestions();positionSuggestionColumns();}}
  function sizeTerm(input){if(!input)return;const chip=input.closest('.term-chip');if(!chip)return;const lines=String(input.value||'').split('\n');const n=Math.max(...lines.map(x=>x.length),11);chip.style.width=Math.min(355,Math.max(150,100+n*5.2))+'px';input.style.height='auto';input.style.height=Math.max(48,input.scrollHeight+4)+'px';}
  function resizeTerms(){$$('textarea[data-term-line]').forEach(sizeTerm);}
  function focusTerm(line,index){const input=$(`[data-term-line="${line}"][data-term-index="${index}"]`);if(input){input.focus();input.setSelectionRange(input.value.length,input.value.length);}}
  function showDropdown(input){const wrap=input.closest('.term-wrap');if(!wrap)return;$$('.dropdown').forEach(x=>{if(x!==$('.dropdown',wrap))x.hidden=true;});const drop=$('.dropdown',wrap);if(!drop)return;
    const line=Number(input.dataset.termLine), idx=Number(input.dataset.termIndex), typed=norm(input.value);
    const matches=typed?(I18N.candidates(input.value).length?I18N.candidates(input.value):demoSearch(I18N.canonicalLabel(input.value))):nextTerms(line,idx).map(term=>({term,approx:false}));
    const terms=matches.map(item=>item.term);
    drop.innerHTML=matches.map(({term,approx})=>`<button type="button" class="${term.endsWith('*')?'ai-option':''}" data-action="insert-term" data-line="${line}" data-index="${idx}" data-value="${esc(term)}">${esc(I18N.workLabel(term))}${approx?'<small class="approx-hint">≈ Correction proposée</small>':''}</button>`).join('');
    drop.hidden=!matches.length;
    sizeTerm(input);
    // Un menu de prédiction flottant reste accessible sans agrandir la chaîne.
    if(terms.length && window.matchMedia('(min-width:811px) and (min-height:510px)').matches){
      const r=input.getBoundingClientRect();
      const width=Math.min(330,Math.max(235,drop.scrollWidth));
      const left=Math.max(8,Math.min(r.left,window.innerWidth-width-9));
      const menuHeight=Math.min(drop.scrollHeight,265);
      const below=window.innerHeight-40-r.bottom;
      const above=r.top-72;
      const top=(below<menuHeight+7 && above>below) ? Math.max(73,r.top-menuHeight-5) : r.bottom+5;
      drop.style.left=left+'px';
      drop.style.top=top+'px';
      drop.style.width=width+'px';
    } else {
      drop.style.left='';drop.style.top='';drop.style.width='';
    }
  }
  function commitTerm(line,index,value){
    const arr=getLine(line), val=I18N.canonicalLabel(value.trim());
    if(!val && index>=(fixedPrefix(line)?.length||0))return;
    finishTyping();
    const next=[...arr];
    if(val)next[index]=val;
    else next.splice(index,1);
    if(JSON.stringify(next)===JSON.stringify(arr)){renderEditorPage();focusTerm(line,index+1);return;}
    guardedAction(line,next,()=>{
      beforeEdit();state.indexation.lines[line]=next;state.indexation.activeLine=line;
      renderEditorPage();focusTerm(line,val?index+1:index);
    },'modification du maillon '+(index+1));
  }
  function insertSuggestion(text){beforeEdit();if(isFreeText()){state.indexation.text=(state.indexation.text+' '+I18N.workText(text)).trim();renderEditorPage();return;}
    const d=state.indexation;const arr=activeLine();arr.push(text);renderEditorPage();focusTerm(d.activeLine,arr.length);}
  function replaceLineFromChain(text,source=''){
    if(isFreeText()){beforeEdit();state.indexation.text=text;renderEditorPage();return;}
    const i=state.indexation.activeLine, terms=text.split(/\s+-\s+/).filter(Boolean);
    const isReference=source==='Chaîne de référence';
    // Choisir une autre suggestion remplace la sélection précédente.
    // R01 protège les modifications manuelles, pas le choix d'une nouvelle chaîne.
    beforeEdit();
    state.indexation.lines[i]=terms;
    ensureLocks()[i]=isReference?[...terms]:null;
    state.ruleOverrides=(state.ruleOverrides||[]).filter(item=>item.line!==i);
    renderEditorPage();
    toast(isReference
      ? 'Chaîne de référence sélectionnée : ses maillons sont fixés.'
      : 'Chaîne d’indexation sélectionnée. Les maillons sont modifiables.');
  }
  function setMeta(key,value){
    if(!['indexationType','workLanguage','jurisdiction','documentType','affaire'].includes(key))return;
    if(key==='indexationType'){state[key]=value;updateType();if(!hasMatter())caseFilters.matter='';}
    else if(key==='jurisdiction'){state[key]=value;if(state.affaire&&currentCase()?.jurisdiction!==value){state.affaire='';updateCase();}caseFilters=emptyCaseFilters();}
    else if(key==='affaire'){state.affaire=value;updateCase();caseFilters=emptyCaseFilters();}
    else if(key==='workLanguage'){state.workLanguage=value;void I18N.setLanguage(value);}
    else state[key]=value;
    render();
  }
  function attachFile(file){if(!file)return;state.fileName=file.name;render();toast('Fichier sélectionné pour la démonstration. Il ne sera pas lu ni transmis.');}
  function saveDraft(){if(saveSnapshot('brouillon')){state.status='brouillon';showModal('Brouillon sauvegardé',"Le travail d’indexation est enregistré dans ce navigateur à titre de démonstration. Il reste en attente de validation et n'est pas actif. La fonction « Modifier une indexation » n’est pas encore disponible.");}}
  function saveFinal(){if(!resultText()){toast('Résultat vide. Revenez à Indexation.');return;}if(pendingApprovals().length){toast('Confirmez chaque nouveau terme et suggestion IA avant de sauvegarder.');return;}if(saveSnapshot('sauvegardé')){const flagged=hasAi()||newTerms().length>0;showModal('Travail sauvegardé',flagged?"Travail sauvegardé pour cette simulation. Termes concernés confirmés. Aucun enregistrement dans MDM.":"Travail sauvegardé pour cette simulation. Aucun enregistrement dans MDM.",()=>clearWork());}}

  // Navigation et actions d'édition.
  document.addEventListener('click',event=>{
    const nav=event.target.closest('[data-nav-step]');if(nav){navigate(Number(nav.dataset.navStep));return;}
    const step=event.target.closest('button[data-step]');if(step){navigate(Number(step.dataset.step));return;}
    const element=event.target.closest('[data-action]');if(!element){if(!event.target.closest('.term-wrap'))$$('.dropdown').forEach(d=>d.hidden=true);return;}
    const act=element.dataset.action;const l=Number(element.dataset.line),idx=Number(element.dataset.index);const value=element.dataset.value;
    if(state.step===2)finishTyping();
    switch(act){
      case 'home':navigate(0);break;
      case 'new-work':startWork();break;
      case 'cancel':clearWork();break;
      case 'next-form':advanceTo(2);break;
      case 'previous':navigate(state.step-1);break;
      case 'next-review':advanceTo(3);break;
      case 'review-edit-term':editTermFromReview(l,idx);break;
      case 'attach-file':fileInput.click();break;
      case 'remove-file':clearFile();render();toast('Fichier retiré. Les métadonnées restent inchangées.');break;
      case 'save-draft':saveDraft();break;
      case 'final-save':saveFinal();break;
      case 'history-undo':historyUndo();break;
      case 'history-redo':historyRedo();break;
      case 'rules-list':listRules();break;
      case 'preview-open':openMultilingualPreview();break;
      case 'preview-show':void displayMultilingualPreview();break;
      case 'preview-close':closeMultilingualPreview();break;
      case 'rule-respect':closeRuleDialog();renderEditorPage();break;
      case 'rule-force':forcePendingRule();break;
      case 'clear-result':{
        const clear=()=>{beforeEdit();state.indexation=isFreeText()?{format:'text',text:''}:defaultData();renderEditorPage();};
        const lockedLine=ensureLocks().findIndex(lock=>!!lock);
        if(lockedLine>=0)guardedAction(lockedLine,[],clear,'effacement de la chaîne');
        else clear();
        break;
      }
      case 'add-line':if(canMultipleLines()){beforeEdit();const locks=ensureLocks();state.indexation.lines.push([]);locks.push(null);state.indexation.activeLine=state.indexation.lines.length-1;renderEditorPage();focusTerm(state.indexation.activeLine,0);}break;
      case 'remove-line':if(canMultipleLines()&&state.indexation.lines.length>1){
        guardedAction(l,[],()=>{
          beforeEdit();state.indexation.lines.splice(l,1);ensureLocks().splice(l,1);
          state.indexation.activeLine=Math.max(0,Math.min(state.indexation.activeLine,state.indexation.lines.length-1));renderEditorPage();
        },'suppression de ligne');
      }break;
      case 'remove-term':{
        const next=[...getLine(l)];next.splice(idx,1);
        guardedAction(l,next,()=>{
          beforeEdit();state.indexation.lines[l]=next;state.indexation.activeLine=l;renderEditorPage();
        },'suppression du maillon '+(idx+1));
        break;
      }
      case 'insert-term':{
        const next=[...getLine(l)];next[idx]=value;
        guardedAction(l,next,()=>{
          beforeEdit();state.indexation.lines[l]=next;state.indexation.activeLine=l;renderEditorPage();focusTerm(l,idx+1);
        },'remplacement du maillon '+(idx+1));
        break;
      }
      case 'add-suggested-term':insertSuggestion(value);break;
      case 'apply-chain':replaceLineFromChain(value,element.dataset.source);break;
      case 'apply-text':replaceLineFromChain(I18N.workText(value));break;
    }
  });
  document.addEventListener('change',event=>{
    const e=event.target;
    if(e.dataset.termApproval!==undefined){
      state.termApprovals??={};
      state.termApprovals[e.dataset.termApproval]=e.checked;
      document.querySelectorAll('input[data-term-approval]').forEach(box=>{
        if(box.dataset.termApproval===e.dataset.termApproval)box.checked=e.checked;
      });
      updateApprovalUI();
      return;
    }
    if(e.dataset.previewLang!==undefined){previewSelection=e.value;return;}
    if(e.dataset.meta)setMeta(e.dataset.meta,e.value);
  });
  document.addEventListener('input',event=>{
    const e=event.target;
    if(e.dataset.caseFilter!==undefined){filterCaseField(e.dataset.caseFilter,e.value);return;}
    if(e.dataset.termLine!==undefined){
      startTyping();const line=Number(e.dataset.termLine),i=Number(e.dataset.termIndex);
      if(i>=(fixedPrefix(line)?.length||0))getLine(line)[i]=I18N.canonicalLabel(e.value);
      state.indexation.activeLine=line;showDropdown(e);refreshSuggestions();updateHistoryButtons();
    }
    if(e.matches('[data-free-text]')){startTyping();state.indexation.text=e.value;updateHistoryButtons();}
  });
  document.addEventListener('focusin',event=>{const e=event.target;if(e.dataset.termLine!==undefined){state.indexation.activeLine=Number(e.dataset.termLine);startTyping();showDropdown(e);refreshSuggestions();}if(e.matches('[data-free-text]'))startTyping();});
  document.addEventListener('focusout',event=>{
    const e=event.target;
    if(e.dataset.termLine!==undefined){
      const line=Number(e.dataset.termLine),index=Number(e.dataset.termIndex);
      if(index<(fixedPrefix(line)?.length||0)&&I18N.canonicalLabel(e.value)!==getLine(line)[index]){
        commitTerm(line,index,e.value);
        return;
      }
      finishTyping();
    }
    if(e.matches('[data-free-text]'))finishTyping();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!previewLayer.hidden){event.preventDefault();closeMultilingualPreview();return;}
    if(event.key==='Escape'&&!ruleDialog.hidden){event.preventDefault();closeRuleDialog();renderEditorPage();return;}
    if(state.step===2&&(event.ctrlKey||event.metaKey)&&!event.altKey){
      const key=event.key.toLowerCase();
      if(key==='z'||key==='y'){
        event.preventDefault();
        if(key==='y'||event.shiftKey)historyRedo();else historyUndo();
        return;
      }
    }
    const e=event.target;
    if(e.dataset.termLine!==undefined){
      const l=Number(e.dataset.termLine),i=Number(e.dataset.termIndex);
      if(event.key==='Escape')$$('.dropdown').forEach(d=>d.hidden=true);
      if(event.key==='Enter'||event.key==='Tab'){event.preventDefault();if(e.value.trim())commitTerm(l,i,e.value);else focusTerm(l,i+1);}
      if(event.key==='Backspace'&&!e.value&&i===getLine(l).length&&i>0){
        event.preventDefault();const next=[...getLine(l)];next.splice(i-1,1);
        guardedAction(l,next,()=>{beforeEdit();state.indexation.lines[l]=next;renderEditorPage();focusTerm(l,i-1);},'suppression du maillon');
      }
    }
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='s'&&state.step===2){event.preventDefault();saveDraft();}
  });
  fileInput.addEventListener('change',e=>{const file=e.target.files?.[0];attachFile(file);fileInput.value='';});
  document.addEventListener('dragover',e=>{if(e.target.closest('#fileDropZone')||e.target.closest('.term-wrap[data-drag-index]')){e.preventDefault();e.dataTransfer.dropEffect='move';}});
  document.addEventListener('drop',e=>{
    if(e.target.closest('#fileDropZone')){e.preventDefault();attachFile(e.dataTransfer?.files?.[0]);return;}
    const item=e.target.closest('.term-wrap[data-drag-index]');if(!item||!dragInfo)return;
    e.preventDefault();const destLine=Number(item.dataset.dragLine),destIndex=Number(item.dataset.dragIndex);
    if(destLine===dragInfo.line&&destIndex!==dragInfo.index){
      const next=[...getLine(destLine)];
      const [moved]=next.splice(dragInfo.index,1);
      next.splice(Math.min(destIndex,next.length),0,moved);
      guardedAction(destLine,next,()=>{
        beforeEdit();state.indexation.lines[destLine]=next;state.indexation.activeLine=destLine;
        renderEditorPage();toast('Ordre des maillons mis à jour.');
      },'déplacement du maillon '+(dragInfo.index+1));
    }
    dragInfo=null;$$('.drop-target').forEach(n=>n.classList.remove('drop-target'));
  });
  document.addEventListener('dragstart',e=>{
    const handle=e.target.closest('.drag-handle');if(!handle)return;
    const wrap=handle.closest('.term-wrap');dragInfo={line:Number(wrap.dataset.dragLine),index:Number(wrap.dataset.dragIndex)};
    e.dataTransfer.setData('text/plain',`${dragInfo.line}:${dragInfo.index}`);e.dataTransfer.effectAllowed='move';
  });
  document.addEventListener('dragenter',e=>{if(dragInfo){const wrap=e.target.closest('.term-wrap[data-drag-index]');if(wrap&&Number(wrap.dataset.dragLine)===dragInfo.line)wrap.classList.add('drop-target');}});
  document.addEventListener('dragleave',e=>{const wrap=e.target.closest('.term-wrap.drop-target');if(wrap&&!wrap.contains(e.relatedTarget))wrap.classList.remove('drop-target');});
  document.addEventListener('dragend',()=>{dragInfo=null;$$('.drop-target').forEach(n=>n.classList.remove('drop-target'));});
  // Le menu flottant n'est pas laissé à une ancienne position si un panneau défile.
  document.addEventListener('scroll',e=>{
    if(e.target.closest?.('.edit-grid.suggestions-below')){
      $$('.dropdown').forEach(d=>d.hidden=true);
    }
  },true);
  I18N.registerRefresh(()=>{if(state.workLanguage===I18N.language)render();});
  render();
})();