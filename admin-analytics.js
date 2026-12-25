import {hub} from '/hn-api.js';

/* HORENOVA — private analytics view. Mounted only after verified admin gate.
   Never fetches raw member profiles: the API returns aggregated counts only. */
const WORDS={
 fr:{eyebrow:'HORENOVA · STATISTIQUES PRIVÉES',title:'Audience & inscriptions.',desc:'Les comptes déjà inscrits sont inclus.',reload:'Actualiser ↻',updated:'Dernière vérification',groups:'Comptes inscrits · depuis le début',candidates:'Candidats',recruiters:'Recruteurs',registered:'Total candidats + recruteurs',newVisits:'Suivi HORENOVA · depuis activation',newBrowsers:'Navigateurs uniques estimés',newSessions:'Sessions enregistrées',today:'Sessions aujourd’hui',week:'Sessions sur 7 jours',history:'Évolution des visites',visits:'sessions',empty:'Pas encore de visites enregistrées.',info:'Attention : les visiteurs uniques représentent des navigateurs estimés, pas des personnes identifiées. Le suivi HORENOVA ne contient ni IP, ni nom, ni adresse e-mail.',error:'Statistiques momentanément indisponibles. Seuls les administrateurs peuvent ouvrir ces données.',start:'Début du suivi',loading:'Lecture sécurisée des statistiques…'},
 en:{eyebrow:'HORENOVA · PRIVATE ANALYTICS',title:'Audience & signups.',desc:'Existing registrations are included.',reload:'Refresh ↻',updated:'Last checked',groups:'Registrations · all time',candidates:'Candidates',recruiters:'Recruiters',registered:'Candidate + recruiter total',newVisits:'HORENOVA tracking · since activation',newBrowsers:'Estimated unique browsers',newSessions:'Recorded sessions',today:'Sessions today',week:'Sessions in 7 days',history:'Visits over time',visits:'sessions',empty:'No visits recorded yet.',info:'Note: unique visitors are estimated browsers, not verified people. HORENOVA tracking does not retain IP addresses, names, or emails.',error:'Statistics are temporarily unavailable. Only administrators can access this data.',start:'Tracking started',loading:'Loading secure statistics…'},
 ar:{eyebrow:'هورينوفا · إحصائيات خاصة',title:'الزوار والتسجيلات.',desc:'تشمل الأرقام المسجلين سابقاً.',reload:'تحديث ↻',updated:'آخر تحقق',groups:'الحسابات المسجلة · منذ البداية',candidates:'المرشحون',recruiters:'أصحاب العمل',registered:'مجموع المرشحين وأصحاب العمل',newVisits:'متابعة هورينوفا · منذ التفعيل',newBrowsers:'متصفحات فريدة تقديرية',newSessions:'جلسات مسجلة',today:'جلسات اليوم',week:'جلسات خلال 7 أيام',history:'تطور الزيارات',visits:'جلسة',empty:'لا توجد زيارات مسجلة بعد.',info:'تنبيه: الزوار الفريدون هم تقدير لعدد المتصفحات، وليسوا أشخاصاً تم التحقق من هويتهم. ولا نحفظ عناوين IP أو الأسماء أو البريد الإلكتروني في متابعة هورينوفا.',error:'الإحصائيات غير متاحة مؤقتاً. الوصول مخصص للمسؤولين فقط.',start:'بداية المتابعة',loading:'جارٍ تحميل الإحصائيات الآمنة…'}
};
const one=(root,id)=>root.querySelector('#'+id);
const dateOnly=x=>String(x||'').slice(0,10);
const formatDate=(v,language)=>{const s=dateOnly(v);if(!/^\d{4}-\d\d-\d\d$/.test(s))return '—';return new Intl.DateTimeFormat(language==='ar'?'ar-MA':language==='en'?'en-GB':'fr-MA',{day:'numeric',month:'short',year:'numeric'}).format(new Date(s+'T12:00:00Z'))};
const formatNumber=(n,language)=>new Intl.NumberFormat(language==='ar'?'ar-MA':language==='en'?'en-GB':'fr-MA').format(Number(n||0));

export function mountAdminAnalytics(root,request=hub){
 if(!root||document.getElementById('hnAdminAnalytics'))return;
 const section=document.createElement('section');
 section.className='hn-audience';
 section.id='hnAdminAnalytics';
 section.innerHTML=`<div class="hn-audience-head"><div><span id="haEyebrow"></span><h2 id="haTitle"></h2><p id="haDesc"></p></div><div class="hn-audience-actions"><button type="button" id="haReload"></button><small id="haUpdated"></small></div></div>
 <div class="hn-audience-group"><h3 id="haGroups"></h3><div class="hn-audience-grid three">
 <article class="hn-audience-kpi"><span id="haLCandidates"></span><strong id="haCandidates">—</strong></article>
 <article class="hn-audience-kpi"><span id="haLRecruiters"></span><strong id="haRecruiters">—</strong></article>
 <article class="hn-audience-kpi"><span id="haLRegistered"></span><strong id="haRegistered">—</strong></article>
 </div></div>
 <div class="hn-audience-group"><h3 id="haNewVisits"></h3><div class="hn-audience-grid four">
 <article class="hn-audience-kpi"><span id="haLNewBrowsers"></span><strong id="haNewBrowsers">—</strong></article>
 <article class="hn-audience-kpi"><span id="haLNewSessions"></span><strong id="haNewSessions">—</strong></article>
 <article class="hn-audience-kpi"><span id="haLToday"></span><strong id="haToday">—</strong></article>
 <article class="hn-audience-kpi"><span id="haLWeek"></span><strong id="haWeek">—</strong></article>
 </div><p class="hn-audience-period" id="haStart"></p></div>
 <div class="hn-audience-group"><div class="hn-audience-graph-head"><h3 id="haHistory"></h3></div><div class="hn-audience-chart" role="img" id="haChart" aria-label="Graphique de fréquentation"></div></div>
 <p class="hn-audience-info" id="haInfo"></p><p id="haError" role="status" class="hn-audience-error" hidden></p>`;
 // Place above the two-column admin grid. Otherwise its direct-child
 // light-card CSS would squeeze the metrics into one column and override colors.
 root.before(section);
 let state=null,loading=false;
 const lang=()=>['fr','en','ar'].includes(document.documentElement.lang)?document.documentElement.lang:'fr';
 const say=(id,value)=>{const element=one(section,id);if(element)element.textContent=String(value)};
 const showGraph=()=>{
  const l=lang(),t=WORDS[l],zone=one(section,'haChart'),data=state?.firstParty?.daily;
  zone.replaceChildren();
  if(!data?.length){zone.textContent=t.empty;zone.classList.add('is-empty');return}
  zone.classList.remove('is-empty');
  const max=Math.max(1,...data.map(x=>Number(x.sessions||0)));
  const graph=data.slice(-15);
  for(const item of graph){
   const day=document.createElement('div');day.className='hn-audience-day';
   const count=document.createElement('strong');count.textContent=formatNumber(item.sessions,l);count.title=String(item.sessions)+' '+t.visits;
   const column=document.createElement('div');column.className='hn-audience-column';
   column.style.height=Math.max(2,Math.round(Number(item.sessions||0)/max*120))+'px';
   column.title=formatDate(item.date,l)+' · '+String(item.sessions)+' '+t.visits;
   const label=document.createElement('small');label.textContent=dateOnly(item.date).slice(5);
   day.append(count,column,label);zone.append(day);
  }
 };
 const render=()=>{
  const l=lang(),t=WORDS[l];
  for(const [id,key] of Object.entries({haEyebrow:'eyebrow',haTitle:'title',haDesc:'desc',haReload:'reload',haGroups:'groups',haLCandidates:'candidates',haLRecruiters:'recruiters',haLRegistered:'registered',haNewVisits:'newVisits',haLNewBrowsers:'newBrowsers',haLNewSessions:'newSessions',haLToday:'today',haLWeek:'week',haHistory:'history',haInfo:'info'}))say(id,t[key]);
  if(state){
   say('haCandidates',formatNumber(state.registrations?.candidates,l));
   say('haRecruiters',formatNumber(state.registrations?.recruiters,l));
   say('haRegistered',formatNumber(state.registrations?.total,l));
   say('haNewBrowsers',formatNumber(state.firstParty?.uniqueBrowsers,l));
   say('haNewSessions',formatNumber(state.firstParty?.sessions,l));
   say('haToday',formatNumber(state.firstParty?.todaySessions,l));
   say('haWeek',formatNumber(state.firstParty?.last7Days,l));
   say('haStart',state.firstParty?.firstRecorded?t.start+' · '+formatDate(state.firstParty.firstRecorded,l):t.start);
   say('haUpdated',t.updated+' : '+new Intl.DateTimeFormat(l==='ar'?'ar-MA':l==='en'?'en-GB':'fr-MA',{hour:'2-digit',minute:'2-digit'}).format(new Date()));
  }else say('haUpdated',t.loading);
  showGraph();
 };
 const refresh=async()=>{
  if(loading)return;loading=true;
  const btn=one(section,'haReload'),error=one(section,'haError');
  btn.disabled=true;error.hidden=true;
  try{state=await request('/api/analytics/admin');render();}
  catch(e){error.textContent=WORDS[lang()].error;error.hidden=false;console.warn('HORENOVA analytics unavailable',e?.message||'unknown');}
  finally{loading=false;btn.disabled=false;}
 };
 one(section,'haReload').addEventListener('click',()=>void refresh());
 let observedLanguage=document.documentElement.lang;
 const observer=new MutationObserver(()=>{const next=document.documentElement.lang;if(next===observedLanguage)return;observedLanguage=next;render()});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
 render();
 void refresh();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()});
}
