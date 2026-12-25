import { subscribeMember, getMemberState, logout } from "/js/hn/member-store.js";
import { queryItems, insertItem, patchItemFields } from "/js/hn/items.js";
import "/member-navigation.js?v=r8";

export const DEMO_ACCOUNTS={};
export const MEDIA={"onboarding_ar": "/assets/video-onboarding-ar.mp4", "onboarding_fr": "/assets/video-onboarding-fr.mp4", "onboarding_en": "/assets/video-onboarding-en.mp4", "academy_service": "/assets/video-academy-service.mp4", "academy_barista": "/assets/video-academy-barista.mp4", "academy_cuisine": "/assets/video-academy-cuisine.mp4", "academy_hygiene": "/assets/video-academy-hygiene.mp4"};
const DEMO_KEY='mihna-demo-session-v1';
export const getDemoSession=()=>null;
export function clearDemoSession(){try{localStorage.removeItem(DEMO_KEY)}catch{}}
export function demoLogin(){return null;}

const VERIFIED_ADMIN_MEMBER_IDS=new Set(['d0158d67-a1cc-4b65-b3d3-67e20c84fdb3','d9be4582-6401-48d6-b68c-77c6e268d3bd','9f0ec78b-0150-4be9-9daf-8b874a7caa18','854202b1-66c0-4c31-9dff-862bda95f9b0','1711eb68-181b-465c-95ef-3d78b25fdd14']);
// Read role records belonging to the authenticated Wix member only.
async function ownRoleQuery(){const owner=getMemberState().member?.id;if(!owner)return {items:[]};return queryItems('AccountRoles',{filters:[{field:'_owner',op:'eq',value:owner}],limit:1})}
// Historical roles were backfilled once from Wix. Every newly verified member
// is synchronized without allowing a caller to claim a role on the API.
function syncVerifiedRole(memberId,force=false){
 if(!memberId)return;
 const key='horenova-role-metrics-v1:'+memberId;
 try{
  const last=Number(sessionStorage.getItem(key)||0);
  if(!force&&last>0&&Date.now()-last<6*60*60*1000)return;
  sessionStorage.setItem(key,String(Date.now()));
 }catch{/* Session storage is optional. */}
 void import('/hn-api.js').then(({hub})=>hub('/api/analytics/role-sync',{method:'POST'}))
  .catch(()=>{try{sessionStorage.removeItem(key)}catch{}});
}
export async function getRole(){
 const st=getMemberState();
 if(st.loading)await new Promise(r=>{const u=subscribeMember(s=>{if(!s.loading){u();r()}})});
 const cur=getMemberState();
 if(!cur.loggedIn||!cur.member?.id)return null;
 if(VERIFIED_ADMIN_MEMBER_IDS.has(cur.member.id))return 'admin';
 try{const {hub}=await import('/hn-api.js');const me=await hub('/api/me');if(me.role==='manager')return 'manager';if(me.role==='candidate'||me.role==='recruiter'){syncVerifiedRole(cur.member.id);return me.role;}}catch{/* Fall back to existing verified Wix role for normal accounts. */}
 try{
  const p=await ownRoleQuery(),role=p.items[0]?.role||null;
  if(role==='admin'||role==='manager')return null;
  if(role==='candidate'||role==='recruiter')syncVerifiedRole(cur.member.id);
  return role;
 }catch{return null}
}
export async function ensureRole(role,locale='fr'){
 if(!['candidate','recruiter'].includes(role))throw new Error('Rôle non autorisé pour une inscription publique.');
 const q=await ownRoleQuery(),memberId=getMemberState().member?.id;
 if(q.items[0]){
  if(q.items[0].role==='admin')return q.items[0];
  if(q.items[0].role!==role){
   await patchItemFields('AccountRoles',q.items[0]._id,{role,locale});
   syncVerifiedRole(memberId,true);
   return {...q.items[0],role,locale};
  }
  syncVerifiedRole(memberId);
  return q.items[0];
 }
 const inserted=await insertItem('AccountRoles',{role,onboardingDone:false,locale});
 syncVerifiedRole(memberId,true);
 return inserted;
}
export async function roleRecord(){if(getDemoSession())return null;try{return (await ownRoleQuery()).items[0]||null}catch{return null}}
export async function requireRole(allowed,redirect=true){const d=getDemoSession();if(d){if(allowed.includes(d.role))return {demo:true,role:d.role,member:{displayName:d.name,loginEmail:d.email}};if(redirect)location.replace('/account.html');return null}const st=getMemberState();if(st.loading)await new Promise(r=>{const u=subscribeMember(s=>{if(!s.loading){u();r()}})});const cur=getMemberState();if(!cur.loggedIn){if(redirect)location.replace('/login.html?returnTo='+encodeURIComponent(location.pathname+location.search));return null}const role=await getRole();if(!allowed.includes(role)){if(redirect)location.replace('/account.html');return null}return {demo:false,role,member:cur.member}}

const I18N={
 fr:{'nav.home':'Accueil','nav.matches':'Matchs','nav.matchesShort':'Matchs','nav.jobs':'Emplois','nav.shifts':'Shifts','nav.shiftsShort':'Shifts','nav.talents':'Talents','nav.academy':'Academy','nav.shop':'Shop','nav.explore':'Explore','nav.login':'Connexion','nav.account':'MON COMPTE','nav.accountShort':'Mon espace','nav.recruit':'Je recrute','nav.universe':'Univers','footer.tag':'Le nouvel écosystème de l’hospitalité au Maroc — travailler, apprendre, s’équiper, gérer et explorer.','auth.signin':'Se connecter','auth.signup':'Créer mon compte','auth.email':'E-mail','auth.password':'Mot de passe','auth.candidate':'Je cherche un travail','auth.recruiter':'Je recrute','common.continue':'Continuer','common.save':'Enregistrer','common.logout':'Déconnexion'},
 en:{'nav.home':'Home','nav.matches':'Matches','nav.matchesShort':'Matches','nav.jobs':'Jobs','nav.shifts':'Shifts','nav.shiftsShort':'Shifts','nav.talents':'Talent','nav.academy':'Academy','nav.shop':'Shop','nav.explore':'Explore','nav.login':'Sign in','nav.account':'MY ACCOUNT','nav.accountShort':'My account','nav.recruit':'I’m hiring','nav.universe':'Universe','footer.tag':'Morocco’s hospitality ecosystem — work, learn, equip, manage and explore.','auth.signin':'Sign in','auth.signup':'Create my account','auth.email':'Email','auth.password':'Password','auth.candidate':'I’m looking for work','auth.recruiter':'I’m hiring','common.continue':'Continue','common.save':'Save','common.logout':'Log out'},
 ar:{'nav.home':'الرئيسية','nav.matches':'المطابقات','nav.matchesShort':'مطابقات','nav.jobs':'الوظائف','nav.shifts':'الشيفتات','nav.shiftsShort':'شيفتات','nav.talents':'المواهب','nav.academy':'الأكاديمية','nav.shop':'المتجر','nav.explore':'استكشف','nav.login':'تسجيل الدخول','nav.account':'حسابي','nav.accountShort':'حسابي','nav.recruit':'أبحث عن موظفين','nav.universe':'العالم','footer.tag':'منظومة الضيافة في المغرب — عمل، تعلم، تجهيز، إدارة واستكشاف.','auth.signin':'تسجيل الدخول','auth.signup':'إنشاء حساب','auth.email':'البريد الإلكتروني','auth.password':'كلمة المرور','auth.candidate':'أبحث عن عمل','auth.recruiter':'أبحث عن موظفين','common.continue':'متابعة','common.save':'حفظ','common.logout':'تسجيل الخروج'}
};

const LEGACY={
 en:{'Les emplois.':'Jobs.','Les shifts.':'Shifts.','Les talents.':'Talent.','Votre agenda':'Your schedule','Voir le shift ↗':'View shift','Voir l’offre ↗':'View job','Mes matchs.':'My matches.','Vos matchs.':'Your matches.','Mon espace.':'My account.','Favoris':'Favorites','Voir mes favoris':'View favorites','Aucun match pour le moment.':'No matches right now.','Pas de shift ce jour.':'No shift on this day.','Essayez une autre date.':'Try another date.','Je recrute.':'I’m hiring.','Publiez simplement.':'Publish simply.','Bientôt disponible':'Coming soon','Prix à configurer par l’administration.':'Price to be configured by admin.','Ajouter à ma liste':'Add to my list'},
 ar:{'Les emplois.':'الوظائف.','Les shifts.':'الشيفتات.','Les talents.':'المواهب.','Votre agenda':'جدولك','Voir le shift ↗':'عرض الشيفت','Voir l’offre ↗':'عرض الوظيفة','Mes matchs.':'مطابقاتي.','Vos matchs.':'مطابقاتك.','Mon espace.':'حسابي.','Favoris':'المفضلة','Voir mes favoris':'عرض المفضلة','Aucun match pour le moment.':'لا توجد مطابقات حالياً.','Pas de shift ce jour.':'لا توجد شيفتات في هذا اليوم.','Essayez une autre date.':'جرّب تاريخاً آخر.','Je recrute.':'أبحث عن موظفين.','Publiez simplement.':'انشر بسهولة.','Bientôt disponible':'قريباً','Prix à configurer par l’administration.':'السعر يحدده المشرف.','Ajouter à ma liste':'أضف إلى قائمتي'}
};
function translateLegacy(lang){if(lang==='fr')return;const map=LEGACY[lang]||{};const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const n of nodes){if(n.parentElement?.closest('script,style'))continue;const raw=n.nodeValue,trim=raw.trim();if(map[trim])n.nodeValue=raw.replace(trim,map[trim])}}

export function currentLang(){return localStorage.getItem('mihna-lang')||'fr'}
export function setLang(lang){localStorage.setItem('mihna-lang',lang);location.reload()}
export function applyLanguage(lang=currentLang()){if(document.documentElement.lang!==lang)document.documentElement.lang=lang;const dir=lang==='ar'?'rtl':'ltr';if(document.documentElement.dir!==dir)document.documentElement.dir=dir;document.body?.classList.toggle('rtl',lang==='ar');document.querySelectorAll('[data-i18n]').forEach(el=>{const v=I18N[lang]?.[el.dataset.i18n];if(v&&el.textContent!==v)el.textContent=v});document.querySelectorAll('[data-fr][data-en][data-ar]').forEach(el=>{const next=el.dataset[lang]||el.dataset.fr;if(el.innerHTML!==next)el.innerHTML=next});document.querySelectorAll('.lang-switch button').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));translateLegacy(lang);}
function injectLang(){const html='<div class="lang-switch"><button data-lang="fr">FR</button><button data-lang="ar">ع</button><button data-lang="en">EN</button></div>';for(const id of ['langMount','mobileLangMount']){const m=document.getElementById(id);if(m)m.innerHTML=html}document.querySelectorAll('.lang-switch button').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));applyLanguage()}
// Authenticated role-specific navigation. Never infer a role from URL/localStorage.
const HN_ROLE_NAV={
  candidate:{
    fr:[['Mon espace','/account.html','♙'],['Offres','/jobs.html','⌕'],['Shifts','/shifts.html','◷'],['Mes annonces','/candidate-offers.html','＋'],['Messages','/conversations.html','✉'],['Academy','/academy.html','✦'],['Shop','/shop.html','◇'],['Explore','/explore.html','◉'],['Mes matchs','/matches.html','★'],['Assistance','/support.html','✉']],
    ar:[['حسابي','/account.html','♙'],['الوظائف','/jobs.html','⌕'],['المهام','/shifts.html','◷'],['إعلاناتي','/candidate-offers.html','＋'],['الرسائل','/conversations.html','✉'],['الأكاديمية','/academy.html','✦'],['المتجر','/shop.html','◇'],['استكشف','/explore.html','◉'],['مطابقاتي','/matches.html','★'],['الدعم','/support.html','✉']],
    en:[['My account','/account.html','♙'],['Jobs','/jobs.html','⌕'],['Shifts','/shifts.html','◷'],['My listings','/candidate-offers.html','＋'],['Messages','/conversations.html','✉'],['Academy','/academy.html','✦'],['Shop','/shop.html','◇'],['Explore','/explore.html','◉'],['Matches','/matches.html','★'],['Support','/support.html','✉']]
  },
  recruiter:{
    fr:[['Tableau de bord','/account.html','⌂'],['Annonces & shifts','/recruit.html','▣'],['Talents','/candidate-offers.html','★'],['Candidatures','/account.html#recruitment','◷'],['Chat','/conversations.html','✉'],['Shop','/shop.html','◇'],['Explore','/explore.html','◉'],['Assistance','/support.html','✉']],
    ar:[['لوحة التحكم','/account.html','⌂'],['الوظائف والمهمات','/recruit.html','▣'],['المواهب','/candidate-offers.html','★'],['الترشيحات','/account.html#recruitment','◷'],['المحادثات','/conversations.html','✉'],['المتجر','/shop.html','◇'],['استكشف','/explore.html','◉'],['الدعم','/support.html','✉']],
    en:[['Dashboard','/account.html','⌂'],['Jobs & shifts','/recruit.html','▣'],['Talents','/candidate-offers.html','★'],['Applications','/account.html#recruitment','◷'],['Chat','/conversations.html','✉'],['Shop','/shop.html','◇'],['Explore','/explore.html','◉'],['Support','/support.html','✉']]
  },
  admin:{
    fr:[['Administration','/admin.html','⌂'],['Demandes','/admin.html#adminRecruiterRequests','▣'],['Offres candidats','/admin.html#hnCandidateOffersAdmin','＋'],['Chat','/conversations.html','✉'],['Explore','/explore.html','◉'],['Assistance','/support.html','✉'],['Profil','/account.html','♙']],
    ar:[['الإدارة','/admin.html','⌂'],['طلبات التوظيف','/admin.html#adminRecruiterRequests','▣'],['إعلانات المرشحين','/admin.html#hnCandidateOffersAdmin','＋'],['المحادثات','/conversations.html','✉'],['استكشف','/explore.html','◉'],['الدعم','/support.html','✉'],['الملف الشخصي','/account.html','♙']],
    en:[['Admin','/admin.html','⌂'],['Requests','/admin.html#adminRecruiterRequests','▣'],['Candidate listings','/admin.html#hnCandidateOffersAdmin','＋'],['Chat','/conversations.html','✉'],['Explore','/explore.html','◉'],['Support','/support.html','✉'],['Profile','/account.html','♙']]
  }
};
const HN_ICON_SVG={
'\u2679':'','♙':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.8"/><path d="M5 19.5c1.2-3.2 3.9-4.8 7-4.8s5.8 1.6 7 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
'⌕':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
'◷':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
'＋':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
'✉':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 7.5L12 13l7.5-5.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
'✦':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
'◇':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 10.5V6.8a3.5 3.5 0 0 1 7 0v3.7" stroke="currentColor" stroke-width="1.8"/></svg>',
'◉':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
'★':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4l2.3 4.9 5.4.7-3.9 3.7 1 5.3L12 16.2 7.2 18.6l1-5.3-3.9-3.7 5.4-.7L12 4z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
'⌂':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 11L12 4.5 19.5 11M6.5 9.5V19h11V9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'▣':'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/></svg>'};
for(const __lists of Object.values(HN_ROLE_NAV))for(const __list of Object.values(__lists))for(const __item of __list){if(HN_ICON_SVG[__item[2]])__item[2]=HN_ICON_SVG[__item[2]];}
let hnRoleNavRequest=0;
function roleNavMarkup(links,variant,role=''){
  // Keep the phone dock strictly on one row. Every link still exists in the main menu.
  if(variant==='dock'){
    const lang=['fr','en','ar'].includes(currentLang())?currentLang():'fr';
    const short={
      admin:{fr:['Admin','Demandes','Candidats','Chat','Profil'],en:['Admin','Requests','Candidates','Chat','Profile'],ar:['إدارة','طلبات','مرشحون','دردشة','الملف الشخصي']},
      recruiter:{fr:['Accueil','Annonces','Talents','Dossiers','Chat'],en:['Home','Jobs','Talents','Cases','Chat'],ar:['الرئيسية','إعلانات','مواهب','ملفات','دردشة']},
      candidate:{fr:['Profil','Offres','Shifts','Publier','Chat'],en:['Profile','Jobs','Shifts','Post','Chat'],ar:['حسابي','وظائف','مهمات','انشر','رسائل']}
    };
    const dockLinks=role==='admin'?[...links.slice(0,4),links[links.length-1]]:links.slice(0,5);
    return dockLinks.map(([label,href,icon],i)=>{
      if(role==='admin'&&location.pathname==='/admin.html'&&href==='/admin.html')href='#hnDashboardTop';
      const display=short[role]?.[lang]?.[i]||label;
      const active=(new URL(href,location.origin)).pathname===location.pathname && (i===0||!href.includes('#'));
      return '<a href="'+href+'" aria-label="'+label.replace(/"/g,'&quot;')+'"'+(active?' class="active"':'')+'><b aria-hidden="true">'+icon+'</b><span>'+display+'</span></a>';
    }).join('');
  }
  if(variant==='mobile'){
    const items=links.map(([label,href])=>'<a href="'+href+'">'+label+' <span>↗</span></a>').join('');
    // Public Explore tools must remain accessible from every logged-in role.
    const tourist='<div class="hn15-tourist-title">HORENOVA EXPLORE · GUIDES & TOURISME</div>'+
      '<div class="hn15-tourist-grid">'+
      '<a href="/explore-guide.html">Guide séjour</a>'+
      '<a href="/explore-safety.html">Sécurité / anti-arnaques</a>'+
      '<a href="/explore-prices.html">Vérifier un prix</a>'+
      '<a href="/explore-itinerary.html">Itinéraire</a>'+
      '<a href="/explore-experiences.html">Expériences</a>'+
      '<a href="/explore-help.html">Assistance</a></div>';
    return items+tourist;
  }
  return links.map(([label,href])=>'<a href="'+href+'">'+label+'</a>').join('');
}
async function installMemberRoleNavigation(session){
  const ticket=++hnRoleNavRequest;
  if(!session?.loggedIn||!session?.member?.id){if(!session?.loading){delete document.body.dataset.memberRole;delete document.body.dataset.hnNavKey;}return;}
  const role=await getRole();
  if(ticket!==hnRoleNavRequest||getMemberState().member?.id!==session.member.id)return;
  if(role==='manager'){document.body.dataset.memberRole=role;document.dispatchEvent(new Event('hn-role-navigation-ready'));return;}
  if(!['candidate','recruiter','admin'].includes(role))return; // Each verified role sees only relevant navigation.
  const links=HN_ROLE_NAV[role][['fr','en','ar'].includes(currentLang())?currentLang():'fr'];
  const top=document.querySelector('.hn12-nav');
  const navKey=role+':'+currentLang();
  if(document.body.dataset.hnNavKey===navKey)return;
  document.body.dataset.hnNavKey=navKey;
  const dock=document.querySelector('.hn12-dock');
  const mobile=document.getElementById('mobileMenu');
  if(top){top.innerHTML=roleNavMarkup(links,'top');top.dataset.roleNavigation=role;}
  if(dock){dock.innerHTML=roleNavMarkup(links,'dock',role);dock.dataset.roleNavigation=role;document.dispatchEvent(new Event('hn-dock-updated'));}
  if(mobile){mobile.innerHTML=roleNavMarkup(links,'mobile');mobile.dataset.roleNavigation=role;}
  document.body.dataset.memberRole=role;
   document.dispatchEvent(new Event('hn-role-navigation-ready'));
}
function renderSession(s){void installMemberRoleNavigation(s).catch(e=>console.warn('Navigation du rôle momentanément indisponible.',e));const d=getDemoSession();document.querySelectorAll('[data-session-link]').forEach(el=>{if(d){el.href='/account.html';if(el.classList.contains('space-btn'))el.textContent=d.role==='admin'?'Admin Horenova':d.role==='recruiter'?'Espace recruteur':'Mon espace'}else if(s.loading){if(el.classList.contains('space-btn'))el.textContent='…'}else if(s.loggedIn){el.href='/account.html';if(el.classList.contains('space-btn'))el.textContent=s.member?.displayName||s.member?.firstName||'Mon espace'}else{el.href='/login.html';if(el.classList.contains('space-btn'))el.setAttribute('data-i18n','nav.login')}});applyLanguage()}

function initArtSystem(){
  const raw=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'').replace(/[^a-z0-9-]/gi,'-').toLowerCase();
  const slug=raw||'index';
  // Standalone support has its own layout and does NOT load the legacy art
  // stylesheet. Injecting art-whisk/chefhat/coffee/zellige here produced four
  // full-size SVG images above the header on iPhone. Never do so on support.
  if(['admin','account','recruit'].includes(slug)||slug==='support'||slug==='candidate-offers'||slug==='manager'||slug==='professional-reviews'||slug==='tech'||slug.startsWith('tech-')||document.body.classList.contains('hn-support-page')||document.body.classList.contains('tech-page')||document.body.hasAttribute('data-no-legacy-art')){
    document.querySelector('.mihna-art-canvas')?.remove();
    document.body.classList.remove('mihna-art-app','mihna-page-support','mihna-page-'+slug);
    document.querySelectorAll('[data-art-reveal]').forEach(el=>{el.removeAttribute('data-art-reveal');el.classList.add('art-visible')});
    return;
  }
  document.body.classList.add('mihna-art-app','mihna-page-'+slug);
  if(!document.body.dataset.page && slug!=='index') document.body.dataset.page=slug;
  if(slug!=='index' && !document.querySelector('.mihna-art-canvas')){
    const art=document.createElement('div');
    art.className='mihna-art-canvas';
    art.setAttribute('aria-hidden','true');
    art.innerHTML=`<img class="art-sketch sketch-a" src="/assets/art-whisk.svg" alt=""><img class="art-sketch sketch-b" src="/assets/art-chefhat.svg" alt=""><img class="art-sketch sketch-c" src="/assets/art-coffee.svg" alt=""><img class="art-sketch sketch-d" src="/assets/art-zellige.svg" alt=""><div class="art-glow glow-a"></div><div class="art-glow glow-b"></div>`;
    document.body.prepend(art);
  }
  document.querySelectorAll('main > section').forEach((el,i)=>{
    if(i>0 && !el.hasAttribute('data-art-reveal')) el.setAttribute('data-art-reveal','');
  });
  const reveal=[...document.querySelectorAll('[data-art-reveal]')];
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('art-visible');io.unobserve(e.target)}}),{threshold:.08});
    reveal.forEach(x=>io.observe(x));
  } else reveal.forEach(x=>x.classList.add('art-visible'));
}
function init(){if(document.documentElement.dataset.hnGlobalInit)return;document.documentElement.dataset.hnGlobalInit='r8';initArtSystem();injectLang();const menu=document.getElementById('menuBtn'),panel=document.getElementById('mobileMenu');if(menu&&panel&&!menu.dataset.bound&&!document.querySelector('script[src*="mobile-nav-v15.js"]')){menu.dataset.bound='legacy';menu.onclick=()=>{panel.hidden=!panel.hidden;menu.textContent=panel.hidden?'☰':'×'}}renderSession(getMemberState());subscribeMember(renderSession);document.addEventListener('click',async e=>{
 const button=e.target?.closest?.('[data-global-logout]');
 if(!button)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(document.documentElement.dataset.hnSigningOut)return;
 document.documentElement.dataset.hnSigningOut='1';
 button.disabled=true;button.setAttribute('aria-busy','true');
 button.textContent=currentLang()==='ar'?'جار تسجيل الخروج…':currentLang()==='en'?'Signing out…':'Déconnexion…';
 try{localStorage.removeItem('horenova-session-hint-v1')}catch{}
 try{clearDemoSession();await logout('/enter.html?mode=signin');}
 catch{
  try{const {clearTokens}=await import('/js/hn/client.js');clearTokens()}catch{}
  location.replace('/enter.html?mode=signin');
 }
},true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
const mo=new MutationObserver(()=>{const l=currentLang();if(l!=='fr')translateLegacy(l)});if(document.body)mo.observe(document.body,{childList:true,subtree:true});else document.addEventListener('DOMContentLoaded',()=>mo.observe(document.body,{childList:true,subtree:true}));
