import { queryItems } from "/js/hn/items.js";
// Public listings come only from the CMS's published Jobs or HORENOVA-approved central requests.
// Recruitment contact information, private videos, and candidate details must never be exposed here.
const safeText=value=>String(value??"").replace(/[&<>"']/g,char=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
// Display-only normalization of raw job titles arriving from unmoderated data:
// collapses whitespace, fixes spacing around commas, drops stray trailing
// commas, capitalizes the first letter and corrects a small set of known
// misspellings seen in production data ("reuneur ,debarasseur",
// "serveur ,commis ,", "femme de menage"). The source records must still be
// corrected in the admin; this only protects the public display.
const TITLE_WORD_FIXES={'reuneur':'Runner','menage':'ménage','debarasseur':'débarasseur','debarasseuse':'débarasseuse'};
const cleanTitle=raw=>{
  let t=String(raw??'').replace(/\s+/g,' ').trim().replace(/\s*,\s*/g,', ').replace(/[\s,;]+$/,'').trim();
  if(!t)return 'Offre HORENOVA';
  t=t.split(' ').map(w=>{
    const m=w.match(/^(.*?)([^\p{L}-]*)$/u);
    const core=m?m[1]:w,tail=m?m[2]:'';
    const fix=TITLE_WORD_FIXES[core.toLowerCase()];
    return (fix||core)+tail;
  }).join(' ');
  return safeText(t.charAt(0).toUpperCase()+t.slice(1));
};
const SITE_MEDIA="/assets/";
const apiBase="https://horenova-hub-api.onrender.com";
const imageForRole=role=>role==="Barista"?SITE_MEDIA+"barista.jpg":
  role==="Chef de cuisine"?SITE_MEDIA+"chef-action.jpg":SITE_MEDIA+"restaurant.jpg";
function offsetForShift(schedule){
  const match=String(schedule||"").match(/\b\d{4}-\d{2}-\d{2}\b/);
  if(!match)return null; // Undated shifts remain available only in the all-shifts view.
  const [y,m,d]=match[0].split('-').map(Number),now=new Date();
  return Math.round((Date.UTC(y,m-1,d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
}
const normalizeJob=j=>{
  const role=safeText(j.jobRole||j.role||'Serveur');
  const kind=j.kind==='shift'?'shift':'job';
  const schedule=safeText(j.scheduleText||'');
  return {
    id:safeText(j.id||j._id),kind,title:cleanTitle(j.title),
    business:safeText(j.businessName||j.business||'Employeur vérifié · HORENOVA'),
    businessType:safeText(j.businessType||''),workplaceAddress:safeText(j.workplaceAddress||''),
    contractType:safeText(j.contractType||''),requirements:safeText(j.requirements||''),
    openings:Number(j.openings)||1,startDate:safeText(j.startDate||''),
    role,city:safeText(j.city||'Maroc'),pay:safeText(j.salaryText||'À convenir'),
    period:kind==='shift'?'/ shift':'/ mois',
    time:schedule,dateOffset:kind==='shift'?offsetForShift([j.scheduleText,j.startDate].filter(Boolean).join(' ')):0,
    img:/^\/api\/jobs\/public\/[0-9a-f-]+\/workplace-photo$/i.test(j.photoUrl||'')
      ?apiBase+j.photoUrl:imageForRole(j.jobRole||j.role),
    hasWorkplacePhoto:!!j.hasWorkplacePhoto,
    details:safeText(j.description||''),sponsored:false,live:true,approved:true
  };
};
async function centralVacancies(){
  const response=await fetch(apiBase+"/api/jobs/public",{method:"GET",mode:"cors",cache:"no-store"});
  if(!response.ok)throw Error("Offres centrales indisponibles ("+response.status+")");
  const data=await response.json();
  return Array.isArray(data.items)?data.items:[];
}
// National public talents: query CMS with server-side role/city filters and pagination.
// No private candidate fields are ever read by anonymous visitors.
const TALENT_PAGE_SIZE=60;
const talentPaging={skip:0,hasNext:true,loading:false,generation:0};
window.HORENOVA_TALENTS_HAS_NEXT=false;
window.HORENOVA_TALENTS_LOADING=false;
window.HORENOVA_LIVE_TALENTS=[];
const talentQueryFilters=()=>{
  const role=document.getElementById('talentRoleFilter')?.value.trim()||'';
  const city=document.getElementById('talentCityFilter')?.value.trim()||'';
  return [
    ...(role&&role!=='all'?[{field:'jobFamily',op:'eq',value:role}]:[]),
    ...(city&&city!=='all'?[{field:'city',op:'eq',value:city}]:[])
  ];
};
function showPublicTalents(){
  if(typeof window.renderTalents==='function')window.renderTalents();
  if(typeof window.renderTalentDetail==='function')window.renderTalentDetail();
}
async function loadPublicTalents(reset=false){
  if(reset){
    talentPaging.generation++;
    talentPaging.skip=0;
    talentPaging.hasNext=true;
    window.HORENOVA_LIVE_TALENTS=[];
  }else if(talentPaging.loading||!talentPaging.hasNext)return;
  const currentGeneration=talentPaging.generation;
  talentPaging.loading=true;
  window.HORENOVA_TALENTS_LOADING=true;
  window.HORENOVA_TALENTS_ERROR=false;
  showPublicTalents();
  try{
    const page=await queryItems('CandidatePublicProfiles',{
      filters:talentQueryFilters(),sort:[{field:'_createdDate',direction:'desc'}],
      skip:talentPaging.skip,limit:TALENT_PAGE_SIZE
    });
    if(currentGeneration!==talentPaging.generation)return;
    talentPaging.skip+=page.items.length;
    talentPaging.hasNext=!!page.hasNext&&page.items.length>0;
    window.HORENOVA_TALENTS_HAS_NEXT=talentPaging.hasNext;
    const previous=new Set(window.HORENOVA_LIVE_TALENTS.map(x=>x.id));
    const next=(page.items||[]).filter(p=>!previous.has(safeText(p._id))).map(p=>({
      id:safeText(p._id),
      name:safeText(p.displayName&&!['Talent HORENOVA','Talent Horenova','Profil confidentiel'].includes(String(p.displayName))?String(p.displayName):'Profil confidentiel'),
      role:safeText(p.jobFamily||'Hospitalité'),
      city:safeText(p.city||''),
      languages:safeText(p.languageSummary||''),
      rating:0,reviews:0,sponsored:false,
      bio:safeText(p.displayName&&!['Talent HORENOVA','Talent Horenova','Profil confidentiel'].includes(String(p.displayName))&&p.bio?String(p.bio):'Identité protégée · prise de contact exclusivement par HORENOVA.'),
      live:true
    }));
    window.HORENOVA_LIVE_TALENTS=[...window.HORENOVA_LIVE_TALENTS,...next];
  }catch(error){
    if(currentGeneration===talentPaging.generation){
      window.HORENOVA_TALENTS_ERROR=true;
      console.warn('Horenova public talents unavailable',error);
    }
  }finally{
    if(currentGeneration===talentPaging.generation){
      talentPaging.loading=false;
      window.HORENOVA_TALENTS_LOADING=false;
      showPublicTalents();
    }
  }
}
window.HORENOVA_SEARCH_TALENTS=()=>loadPublicTalents(true);
window.HORENOVA_LOAD_MORE_TALENTS=()=>loadPublicTalents(false);
// --- Résilience de l'affichage des offres (couche présentation uniquement) ---
// Le serveur d'offres peut mettre plusieurs secondes à se réveiller (démarrage
// à froid mesuré à ~16 s). Pour que la page Emploi ne paraisse jamais vide à
// tort : (1) les dernières offres récupérées sont mises en cache sur l'appareil
// et affichées immédiatement, (2) l'état HORENOVA_JOBS_LOADING permet aux pages
// d'afficher un chargement explicite plutôt qu'un faux « aucune offre »,
// (3) en cas d'échec total des deux sources, un nouvel essai automatique a
// lieu après quelques secondes (3 tentatives maximum).
const JOBS_CACHE_KEY='hn-jobs-cache-v1';
try{
  const cached=JSON.parse(localStorage.getItem(JOBS_CACHE_KEY)||'null');
  if(cached&&Array.isArray(cached.jobs)&&cached.jobs.length)window.HORENOVA_LIVE_JOBS=cached.jobs;
}catch(e){}
window.HORENOVA_JOBS_LOADING=true;
function renderLiveJobs(){
  for(const fn of ['renderJobsPage','renderShifts','renderMatch','renderJobDetail','renderFavorites']){
    if(typeof window[fn]==='function')window[fn]();
  }
}
async function loadJobs(attempt){
  const jobsResults=await Promise.allSettled([
    queryItems('Jobs',{filters:[{field:'active',op:'eq',value:true}],sort:[{field:'_createdDate',direction:'desc'}],limit:100}),
    centralVacancies()
  ]);
  const cmsJobs=jobsResults[0].status==='fulfilled'?jobsResults[0].value.items||[]:[];
  const central=jobsResults[1].status==='fulfilled'?jobsResults[1].value:[];
  if(jobsResults[0].status==='rejected')console.warn('Horenova jobs unavailable',jobsResults[0].reason);
  if(jobsResults[1].status==='rejected')console.warn('Horenova approved recruiter requests unavailable',jobsResults[1].reason);
  const anySuccess=jobsResults.some(r=>r.status==='fulfilled');
  if(!anySuccess&&attempt<3){
    renderLiveJobs(); // Affiche l'état de chargement (ou le cache) pendant l'attente.
    setTimeout(()=>loadJobs(attempt+1),attempt===1?4000:8000);
    return;
  }
  const records=[
    ...cmsJobs.map(j=>({id:j._id,...j})),
    ...central
  ];
  const unique=new Map();
  for(const item of records){
    const j=normalizeJob(item);
    if(!j.id)continue;
    if(j.kind==='shift' && j.dateOffset<0)continue; // Do not advertise past shifts.
    unique.set(j.id,j);
  }
  window.HORENOVA_LIVE_JOBS=[...unique.values()];
  if(window.HORENOVA_LIVE_JOBS.length){
    try{localStorage.setItem(JOBS_CACHE_KEY,JSON.stringify({at:Date.now(),jobs:window.HORENOVA_LIVE_JOBS}))}catch(e){}
  }
  window.HORENOVA_JOBS_LOADING=false;
  renderLiveJobs();
}
window.addEventListener('load',async()=>{
  loadJobs(1);
  await loadPublicTalents(true);
});