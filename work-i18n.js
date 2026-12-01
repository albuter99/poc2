/* MDM PoC2: traduction d'affichage uniquement. Les valeurs métier restent en français. */
(function(){
  "use strict";
  const LANGUAGE_CODES={
    Allemand:"de",Anglais:"en",Bulgare:"bg",Croate:"hr",Danois:"da",Espagnol:"es",
    Estonien:"et",Finnois:"fi",Français:"fr",Grec:"el",Hongrois:"hu",Irlandais:"ga",
    Italien:"it",Letton:"lv",Lituanien:"lt",Maltais:"mt",Néerlandais:"nl",
    Polonais:"pl",Portugais:"pt",Roumain:"ro",Slovaque:"sk",Slovène:"sl",
    Suédois:"sv",Tchèque:"cs"
  };
  const n=value=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g," ").trim();
  let activeName="Français",code="fr",dictionary=new Map(),normalizedDictionary=new Map(),terms=new Map(),reverse=new Map(),aiReverse=new Map();
  let refresh=()=>{},version=0,request=0,baseKeys=null,baseCatalog=null;
  const cache=new Map(),lastText=new WeakMap(),lastAttr=new WeakMap();
  const skipSelector=".term-wrap,.suggestion,.review-check-term-text,.review-line-text,.file-name,.multilingual-preview-term span.preview-term-value,.free-text,.review-output-line,.suggestion-column button,.dropdown";
  function cleanString(value){
    const text=String(value??"");
    const a=text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return a ? {start:a[1],core:a[2],end:a[3]} : {start:"",core:text,end:""};
  }
  function ui(value){
    if(code==="fr")return String(value??"");
    const {start,core,end}=cleanString(value);
    if(!core)return String(value??"");
    const exact=dictionary.get(core)||normalizedDictionary.get(n(core));
    if(exact)return start+exact+end;
    const num=core.match(/^(Ligne|Maillon) (\d+)$/);
    if(num)return start+(dictionary.get(num[1])||num[1])+" "+num[2]+end;
    const count=core.match(/^(\d+) (lignes?|suggestions? IA|à vérifier|confirmés?|chaînes? protégées?)$/i);
    if(count){
      const simple=count[2].replace(/s$/,"");
      const translated=dictionary.get(simple)||dictionary.get(count[2]);
      if(translated)return start+count[1]+" "+translated+end;
    }
    const names=Object.keys(LANGUAGE_CODES);
    if(names.includes(core)){
      try{const dn=new Intl.DisplayNames([code],{type:"language"});return start+dn.of(LANGUAGE_CODES[core])+end;}catch(e){}
    }
    let composite=core,updated=false;
    const keys=[...dictionary.keys()].filter(k=>k.length>=4).sort((a,b)=>b.length-a.length);
    // Construction de libellés composés (variantes d'apostrophe incluses).
    for(const key of keys){
      const variants=[key,key.replace(/'/g,"’"),key.replace(/’/g,"'")];
      for(const form of new Set(variants)){
        if(!composite.includes(form))continue;
        composite=composite.split(form).join(dictionary.get(key));
        updated=true;
      }
    }
    return start+(updated?composite:core)+end;
  }
  function workLabel(value){
    const text=String(value??"");
    if(code==="fr"||!terms.size)return text;
    const record=terms.get(n(text));
    return record?.label||(/\*\s*$/.test(text)?ui(text):text);
  }
  function canonicalLabel(value){
    const text=String(value??"");
    if(code==="fr"||!reverse.size)return text;
    return reverse.get(n(text))||aiReverse.get(n(text))||text;
  }
  function candidates(query){
    if(code==="fr"||!terms.size)return [];
    const key=n(query);
    if(!key)return [];
    return [...terms.entries()]
      .map(([_,record],i)=>({term:record.fr,label:record.label,rank:n(record.label)===key?0:n(record.label).startsWith(key)?1:n(record.label).includes(key)?2:99,i}))
      .filter(x=>x.rank<99).sort((a,b)=>a.rank-b.rank||a.i-b.i)
      .slice(0,3).map(x=>({term:x.term,approx:false}));
  }
  function translateChain(value){
    return String(value??"").split(/\s+-\s+/).map(workLabel).join(" - ");
  }
  function skipNode(node){
    const p=node.parentElement;
    if(!p||["SCRIPT","STYLE","TEXTAREA","OPTION"].includes(p.tagName))return true;
    return !!p.closest?.(skipSelector);
  }
  function translateTextNode(node){
    if(skipNode(node))return;
    const current=node.nodeValue||"";
    let memo=lastText.get(node);
    if(!memo){memo={original:current,last:current};lastText.set(node,memo);}
    else if(current!==memo.last){memo.original=current;}
    const translated=ui(memo.original);
    if(current!==translated)node.nodeValue=translated;
    memo.last=translated;
  }
  function translateAttribute(element,name){
    if(element.closest?.(skipSelector))return;
    if(!element.hasAttribute(name))return;
    const current=element.getAttribute(name);
    let attrs=lastAttr.get(element);
    if(!attrs){attrs=new Map();lastAttr.set(element,attrs);}
    let memo=attrs.get(name);
    if(!memo){memo={original:current,last:current};attrs.set(name,memo);}
    else if(current!==memo.last){memo.original=current;}
    const translated=ui(memo.original);
    if(current!==translated)element.setAttribute(name,translated);
    memo.last=translated;
  }
  function apply(root=document.body){
    if(!root||!document.createTreeWalker)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode())translateTextNode(node);
    const elements=root.querySelectorAll?.("[placeholder],[title],[aria-label]")||[];
    for(const el of elements)for(const attr of ["placeholder","title","aria-label"])translateAttribute(el,attr);
    // Les valeurs restent les constantes françaises attendues par la logique métier.
    const options=root.querySelectorAll?.("select option")||[];
    for(const el of options){
      const text=el.textContent;
      // Toujours retraduire le texte FR original, jamais une ancienne traduction.
      if(el.dataset.frOriginal===undefined)el.dataset.frOriginal=text;
      const source=el.value&&LANGUAGE_CODES[el.value]?el.value:el.dataset.frOriginal;
      const translated=ui(source);
      if(text!==translated)el.textContent=translated;
    }
    if(document.documentElement)document.documentElement.lang=code;
  }
  function registerRefresh(cb){refresh=typeof cb==="function"?cb:()=>{};}
  async function setLanguage(name){
    activeName=LANGUAGE_CODES[name]?name:"Français";
    code=LANGUAGE_CODES[activeName];
    const epoch=++request;
    if(code==="fr"){dictionary=new Map();normalizedDictionary=new Map();terms=new Map();reverse=new Map();aiReverse=new Map();apply();refresh();return;}
    try{
      if(!baseKeys){
        const r=await fetch("./ui/base.json");
        if(!r.ok)throw Error("ui source");
        const d=await r.json();if(!Array.isArray(d.keys))throw Error("ui source schema");
        baseKeys=d.keys;
      }
      if(!baseCatalog){
        const r=await fetch("./translations/index.json");
        if(!r.ok)throw Error("terms source");
        const d=await r.json();if(!Array.isArray(d.terms)||d.terms.length!==47)throw Error("terms source schema");
        baseCatalog=d.terms;
      }
      if(!cache.has(code)){
        const [u,t]=await Promise.all([fetch("./ui/"+code+".json"),fetch("./translations/"+code+".json")]);
        if(!u.ok||!t.ok)throw Error("dictionary missing");
        const [uiData,termData]=await Promise.all([u.json(),t.json()]);
        if(uiData.language!==code||termData.language!==code||!Array.isArray(uiData.values)||uiData.values.length!==baseKeys.length)throw Error("dictionary schema");
        cache.set(code,{uiData,termData});
      }
      if(epoch!==request)return;
      const entry=cache.get(code);
      dictionary=new Map(baseKeys.map((key,i)=>[key,entry.uiData.values[i]]).filter(item=>!!item[1]));
      normalizedDictionary=new Map([...dictionary].map(([key,value])=>[n(key),value]));
      terms=new Map();reverse=new Map();aiReverse=new Map();
      for(const key of baseKeys.filter(item=>/\*\s*$/.test(item)&&!item.startsWith('Suggestion')&&!item.startsWith('*'))){
        const translated=dictionary.get(key);if(translated)aiReverse.set(n(translated),key);
      }
      for(const row of baseCatalog){
        const value=entry.termData.translations?.[row.id];
        if(!value)continue;
        terms.set(n(row.fr),{fr:row.fr,label:value,id:row.id});
        reverse.set(n(value),row.fr);
      }
      version++;apply();refresh();
    }catch(error){
      if(epoch!==request)return;
      // Une traduction absente ne doit jamais interrompre le travail d'indexation.
      dictionary=new Map();normalizedDictionary=new Map();terms=new Map();reverse=new Map();aiReverse=new Map();apply();refresh();
      console.warn("MDM: traduction non disponible pour "+activeName,error);
    }
  }
  let pending=false;
  if(typeof MutationObserver!=="undefined"){
    const observer=new MutationObserver(()=>{
      if(pending)return;
      pending=true;
      queueMicrotask(()=>{pending=false;apply();});
    });
    if(document.body)observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:false});
  }
  window.MDM_I18N={setLanguage,registerRefresh,ui,workLabel,canonicalLabel,translateChain,candidates,apply,
    get language(){return activeName;},get code(){return code;},get version(){return version;}};
})();