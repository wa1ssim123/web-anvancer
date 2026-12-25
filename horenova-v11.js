import { getMemberState, subscribeMember, logout } from '/js/hn/member-store.js';

const PAGE={
  jobs:{ey:'OPPORTUNITÉS',title:'Trouver le bon poste.',em:'Sans perdre l’humain.',copy:'Des offres dans la restauration, le café, l’hôtellerie et le tourisme. Moins de bruit, plus de contexte.',img:'/assets/chef-action.jpg',meta:['CDI & CDD','Casablanca → Maroc','Matching intelligent']},
  shifts:{ey:'MISSIONS FLEXIBLES',title:'Quelques heures.',em:'Une vraie chance.',copy:'Des shifts courts, clairs et rémunérés pour travailler quand vous êtes disponible.',img:'/assets/barista.jpg',meta:['Temps partiel','Planning rapide','Paiement affiché']},
  talents:{ey:'PROFILS & RÉPUTATION',title:'Le talent se voit.',em:'Il se construit aussi.',copy:'Profils, langues, notes, vidéo privée et quiz métier : beaucoup plus qu’un CV.',img:'/assets/chef-kitchen.jpg',meta:['Notes & avis','Langues /5','Vidéo confidentielle']},
  matches:{ey:'MATCHING',title:'Moins de hasard.',em:'Plus de sens.',copy:'Horenova rapproche le métier, la ville, la disponibilité et les préférences pour faire émerger les bons matchs.',img:'/assets/restaurant.jpg',meta:['Métier','Ville','Disponibilité']},
  academy:{ey:'HORENOVA ACADEMY',title:'Apprendre le geste.',em:'Comprendre le métier.',copy:'Des formats courts et visuels pour progresser dans les métiers de l’hospitalité.',img:'/assets/training.jpg',meta:['Cuisine','Service','Barista']},
  shop:{ey:'HORENOVA SHOP',title:'Les bons outils.',em:'Le bon geste.',copy:'Tenues, accessoires et équipement professionnel pensés pour les métiers de terrain.',img:'/assets/workwear.jpg',meta:['Cuisine','Café','Service']},
  business:{ey:'HORENOVA BUSINESS',title:'Piloter mieux.',em:'Décider plus vite.',copy:'Un cockpit pour la caisse, le stock, les achats, les recettes, les équipes et les analyses.',img:'/assets/restaurant.jpg',meta:['POS','Stocks','Analytics']},
  explore:{ey:'HORENOVA EXPLORE',title:'Le Maroc se vit.',em:'Il ne se feuillette pas.',copy:'Guides, gastronomie, itinéraires et expériences locales autour d’une hospitalité plus humaine.',img:'/assets/morocco.jpg',meta:['Guides','Expériences','Itinéraires']},
  account:{ey:'VOTRE ESPACE',title:'Votre parcours.',em:'Votre rythme.',copy:'Retrouvez vos candidatures, vos matchs, vos progrès et vos outils au même endroit.',img:'/assets/chef-kitchen.jpg',meta:['Profil','Candidatures','Progression']},
  admin:{ey:'CONTROL ROOM',title:'Voir l’ensemble.',em:'Agir précisément.',copy:'La console Horenova pour surveiller les comptes, les contenus, les offres et la qualité de la plateforme.',img:'/assets/restaurant.jpg',meta:['Utilisateurs','Contenus','Pilotage']},
  candidate_setup:{ey:'PROFIL CANDIDAT',title:'Montrez le métier.',em:'Pas seulement le CV.',copy:'Votre profil rassemble votre métier, vos langues, votre vidéo privée et vos bases techniques.',img:'/assets/chef-action.jpg',meta:['Vidéo privée','Langues /5','Quiz métier']},
  recruiter_setup:{ey:'PROFIL RECRUTEUR',title:'Présentez le lieu.',em:'Attirez le bon talent.',copy:'Un établissement clair inspire davantage confiance et reçoit de meilleures candidatures.',img:'/assets/restaurant.jpg',meta:['Établissement','Ville','Besoins']},
  quiz:{ey:'QUIZ MÉTIER',title:'Quelques questions.',em:'Un signal utile.',copy:'Un test court pour vérifier les bases et orienter vers les formations pertinentes.',img:'/assets/training.jpg',meta:['5 questions','Score','Orientation Academy']},
  apply:{ey:'CANDIDATURE',title:'Envoyer moins.',em:'Envoyer mieux.',copy:'Horenova vérifie votre profil, votre vidéo et votre quiz avant d’envoyer votre candidature.',img:'/assets/chef-kitchen.jpg',meta:['Profil','Vidéo','Quiz']},
  recruit:{ey:'ESPACE RECRUTEUR',title:'Publier vite.',em:'Recruter mieux.',copy:'Créez une offre ou un shift puis suivez les candidatures dans un espace unique.',img:'/assets/restaurant.jpg',meta:['Offres','Shifts','Candidatures']},
  favorites:{ey:'SÉLECTION',title:'Gardez ce qui compte.',em:'Revenez-y vite.',copy:'Vos opportunités et profils enregistrés restent à portée de main.',img:'/assets/barista.jpg',meta:['Offres','Talents','Shifts']},
  boost:{ey:'VISIBILITÉ',title:'Être vu.',em:'Sans tricher.',copy:'La mise en avant sponsorisée augmente la visibilité mais ne modifie jamais les notes.',img:'/assets/chef-action.jpg',meta:['4 h','12 h','24 h']},
  trip:{ey:'CARNET DE VOYAGE',title:'Composer le Maroc.',em:'À votre façon.',copy:'Construisez une inspiration de voyage avec les lieux, le rythme et les expériences qui vous ressemblent.',img:'/assets/desert.jpg',meta:['Médina','Océan','Désert']},
  job:{ey:'OFFRE',title:'Une opportunité.',em:'Tous les détails.',copy:'Découvrez le poste, le lieu et les conditions avant de décider de postuler.',img:'/assets/chef-action.jpg',meta:['Métier','Lieu','Rémunération']},
  talent:{ey:'PROFIL TALENT',title:'Une personne.',em:'Pas une fiche.',copy:'Découvrez le métier, la réputation et les éléments publics du profil.',img:'/assets/chef-kitchen.jpg',meta:['Note','Langues','Expérience']},
  onboarding:{ey:'BIENVENUE',title:'Comprendre Horenova.',em:'Avant de commencer.',copy:'Un passage rapide pour découvrir comment la plateforme peut vous aider.',img:'/assets/morocco.jpg',meta:['Trouver','Apprendre','Évoluer']},
  profile:{ey:'PROFIL',title:'Votre identité pro.',em:'Toujours à jour.',copy:'Modifiez votre présentation et les informations qui aident Horenova à mieux vous représenter.',img:'/assets/chef-kitchen.jpg',meta:['Profil','Langues','Métier']}
};

const slug=()=> (location.pathname.split('/').pop()||'index.html').replace('.html','').replace(/-/g,'_');
const esc=s=>String(s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function replaceBrand(){
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const n of nodes){if(n.parentElement?.closest('script,style'))continue;n.nodeValue=n.nodeValue.replace(/HORENOVA/g,'HORENOVA').replace(/Horenova/g,'Horenova').replace(/mihna(?=\s+explore)/gi,'Horenova')}
  document.title=document.title.replace(/Horenova/gi,'Horenova');
}
function header(){
  const s=slug();
  const el=document.createElement('header');el.className='hn-shell';
  const nav=[['jobs','Emplois'],['shifts','Shifts'],['talents','Talents'],['academy','Academy'],['shop','Shop'],['explore','Explore']];
  el.innerHTML=`<a class="hn-brand" href="/account.html"><img src="/assets/horenova-logo-wide.png" alt=""><span><strong>Horenova<i>.</i></strong><small>hospitality universe</small></span></a><nav class="hn-nav">${nav.map(([k,l])=>`<a class="${s===k?'active':''}" href="/${k}.html">${l}</a>`).join('')}</nav><div class="hn-shell-actions"><div class="hn-lang"><button data-hn-lang="fr">FR</button><button data-hn-lang="ar">AR</button><button data-hn-lang="en">EN</button></div><a class="hn-account" href="/account.html">Mon espace</a><button class="hn-menu" type="button">☰</button></div>`;
  document.body.prepend(el);
  const panel=document.createElement('div');panel.className='hn-mobile-panel';panel.innerHTML=nav.map(([k,l])=>`<a href="/${k}.html">${l}</a>`).join('')+'<a href="/account.html">Mon espace</a><a href="/recruit.html">Je recrute</a><div class="hn-lang"><button data-hn-lang="fr">FR</button><button data-hn-lang="ar">AR</button><button data-hn-lang="en">EN</button></div>';document.body.append(panel);
  el.querySelector('.hn-menu').onclick=()=>panel.classList.toggle('open');
  const lang=localStorage.getItem('mihna-lang')||'fr';document.querySelectorAll('[data-hn-lang]').forEach(b=>{b.classList.toggle('active',b.dataset.hnLang===lang);b.onclick=()=>{localStorage.setItem('mihna-lang',b.dataset.hnLang);location.reload()}})
}
function masthead(){
  const s=slug(),p=PAGE[s];if(!p)return;const main=document.querySelector('main');if(!main)return;
  const el=document.createElement('section');el.className='hn-masthead';el.innerHTML=`<div class="hn-mast-bg"><img src="${p.img}" alt=""></div><div class="hn-mast-copy"><div class="hn-eyebrow">${p.ey}</div><h1>${p.title}<br><em>${p.em}</em></h1><p>${p.copy}</p><div class="hn-mast-meta">${p.meta.map(x=>`<span>${x}</span>`).join('')}</div></div><div class="hn-mast-art"><div class="hn-orbit"><img src="/assets/horenova-logo-wide.png" alt=""><b></b><b></b><b></b></div></div>`;main.prepend(el)
}
function dock(){
 const s=slug();const items=[['jobs','⌕','Offres'],['shifts','◷','Shifts'],['academy','✦','Academy'],['shop','⌑','Shop'],['account','♙','Profil']];const d=document.createElement('nav');d.className='hn-dock';d.innerHTML=items.map(([k,i,l])=>`<a class="${s===k?'active':''}" href="/${k}.html"><b>${i}</b><span>${l}</span></a>`).join('');document.body.append(d)
}
function transition(){const t=document.createElement('div');t.className='hn-transition';document.body.append(t);document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target==='_blank')return;let u;try{u=new URL(a.href,location.href)}catch{return}if(u.origin!==location.origin||u.pathname===location.pathname)return;e.preventDefault();t.classList.add('on');setTimeout(()=>location.assign(u.href),420)})}
function cursor(){if(matchMedia('(pointer:coarse)').matches)return;const c=document.createElement('div');c.className='hn-cursor';document.body.append(c);addEventListener('pointermove',e=>{c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'});document.addEventListener('pointerover',e=>c.classList.toggle('big',!!e.target.closest('a,button')))}
function reveal(){document.querySelectorAll('main > section:not(.hn-masthead), main article, main .job-card-page, main .shift-card-v3, main .talent-card-v3').forEach(el=>{el.style.opacity='0';el.style.transform='translateY(20px)';el.style.transition='opacity .65s ease,transform .65s ease'});const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.style.opacity='1';x.target.style.transform='none';io.unobserve(x.target)}}),{threshold:.06});document.querySelectorAll('main > section:not(.hn-masthead), main article, main .job-card-page, main .shift-card-v3, main .talent-card-v3').forEach(x=>io.observe(x))}
async function init(){document.body.classList.add('hn-app','hn-page-'+slug());replaceBrand();header();masthead();dock();transition();cursor();reveal()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
