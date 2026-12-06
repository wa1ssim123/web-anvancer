/* HORENOVA Wardrobe / interactive hospitality showroom
   New isolated HORENOVA studio concept garment renders; 3D-like motion is a CSS simulation, not a mesh. */
(function(){
'use strict';
const root=document.getElementById('hx-showroom');if(!root)return;
const products=[
 {
  "id": "service-apron",
  "cat": "SERVICE WEAR",
  "name": "Tablier de service Colours",
  "short": "Tablier de service",
  "image": "https://www.vkf-renzel.nl/out/pictures/generated/product/1/624_624_75/r4606023-01.jpg",
  "desc": "Tablier PR150 à bavette, tour de cou réglable et liens à la taille. Photos de la même référence commerciale.",
  "sizes": [
   "TU"
  ],
  "colors": [
   [
    "Noir",
    "#191b20",
    "https://www.vkf-renzel.nl/out/pictures/generated/product/1/624_624_75/r4606023-01.jpg"
   ],
   [
    "Anthracite",
    "#44484c",
    "https://cdn.ecommercedns.uk/files/0/247540/4/19751734/pr150-cha-front.jpg"
   ],
   [
    "Marron",
    "#604436",
    "https://workuniformcompany.co.uk/cdn/shop/files/colours-bib-apron-brown_1800x1800.jpg?v=1768300817"
   ]
  ],
  "ref": "Premier Workwear · PR150",
  "source": "https://www.premierworkwear.com/en-gb/catalogue/product/pr150-colours-collection-bib-apron",
  "verifiedReference": true
 },
 {
  "id": "barista-apron",
  "cat": "BARISTA WEAR",
  "name": "Tablier barista Cross Back",
  "short": "Tablier barista",
  "image": "https://cdn.ecommercedns.uk/files/6/263846/2/43335012/pr129-black-ft.jpg",
  "desc": "Tablier PR129 à bretelles croisées et boucle métallique, poche centrale avec emplacement pour stylo. Photos de la même référence commerciale.",
  "sizes": [
   "TU"
  ],
  "colors": [
   [
    "Noir",
    "#151718",
    "https://cdn.ecommercedns.uk/files/6/263846/2/43335012/pr129-black-ft.jpg"
   ],
   [
    "Kaki",
    "#b6a58d",
    "https://orderuniform.co.uk/uploaded/products/xl/pr129-kha-front.jpg"
   ],
   [
    "Denim gris",
    "#777f82",
    "https://uniforms-uk.com/cdn/shop/products/pr129_greydenim_ft_1024x.jpg?v=1646303188"
   ]
  ],
  "ref": "Premier Workwear · PR129",
  "source": "https://www.premierworkwear.com/en-gb/catalogue/product/pr129-cross-back-barista-bib-apron",
  "verifiedReference": true
 },
 {
  "id": "chef-jacket",
  "cat": "CHEF WEAR",
  "name": "Veste de chef Springfield",
  "short": "Veste de chef Springfield",
  "image": "https://i5.walmartimages.com/seo/Chef-Works-Men-s-Springfield-Chef-Coat-White-X-Large_1ac38c85-ea5d-4dfc-bd62-a7a5cefc3c5e.d9f254c5b77b1e5eec2a1eb51aec15b9.jpeg",
  "desc": "Veste de chef Springfield BCSZ009, manches courtes, col officier, fermeture zippée et panneaux latéraux ventilés. Photos de la même référence commerciale.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL",
   "XXL",
   "3XL"
  ],
  "colors": [
   [
    "Blanc",
    "#f8f5ef",
    "https://i5.walmartimages.com/seo/Chef-Works-Men-s-Springfield-Chef-Coat-White-X-Large_1ac38c85-ea5d-4dfc-bd62-a7a5cefc3c5e.d9f254c5b77b1e5eec2a1eb51aec15b9.jpeg"
   ],
   [
    "Noir",
    "#151618",
    "https://cdn11.bigcommerce.com/s-tkty0giyo1/images/stencil/1280x1280/products/390910/536340/21801370__67169.1742302749.jpg?c=1"
   ],
   [
    "Gris",
    "#99999d",
    "https://i5.walmartimages.com/seo/Chef-Works-Men-s-Springfield-Chef-Coat-Grey-Small_3959cd46-b0b0-49e6-8a57-5f78c50a381e.d128d9840676cd435e09ef5922ac7e0f.png"
   ]
  ],
  "ref": "Chef Works · BCSZ009",
  "source": "https://chefworks.com.au/products/springfield-mens-zipper-chef-jacket",
  "verifiedReference": true
 },
 {
  "id": "service-vest",
  "cat": "SERVICE WEAR",
  "name": "Service Vest",
  "short": "Gilet de service",
  "image": "https://static.wixstatic.com/media/d0158d_078d4431c60a4ce89aeca764edcb176e~mv2.png",
  "desc": "Gilet formel avec chemise blanche et cravate noire, inspiré du service hôtelier. Concept HORENOVA.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL"
  ],
  "colors": [
   [
    "Noir",
    "#1c1d22",
    "https://static.wixstatic.com/media/d0158d_078d4431c60a4ce89aeca764edcb176e~mv2.png",
    false
   ]
  ],
  "verifiedReference": false
 },
 {
  "id": "housekeeping-tunic",
  "cat": "HOUSEKEEPING",
  "name": "Housekeeping Tunic",
  "short": "Tunique housekeeping",
  "image": "https://static.wixstatic.com/media/d0158d_705b282295e84c89bf7c530bf67a4bc1~mv2.png",
  "desc": "Tunique professionnelle grise et poches contrastées pour les métiers de l’étage. Concept HORENOVA.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL"
  ],
  "colors": [
   [
    "Gris",
    "#777f82",
    "https://static.wixstatic.com/media/d0158d_705b282295e84c89bf7c530bf67a4bc1~mv2.png",
    false
   ]
  ],
  "verifiedReference": false
 },
 {
  "id": "housekeeping-jacket",
  "cat": "HOUSEKEEPING",
  "name": "Veste & tunique d’entretien — Studio Bleu",
  "short": "Veste & tunique entretien",
  "image": "https://static.wixstatic.com/media/d0158d_e888c13a6f594cc3a178074107517dcf~mv2.webp",
  "desc": "Concept de veste professionnelle bleu profond et tunique d’entretien sable, avec poches utilitaires. Visuel de collection pour les métiers du ménage et de l’étage. Tailles, fabrication et disponibilité à confirmer.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL",
   "XXL"
  ],
  "colors": [
   [
    "Bleu pétrole",
    "#214a5f",
    "https://static.wixstatic.com/media/d0158d_e888c13a6f594cc3a178074107517dcf~mv2.webp",
    false
   ]
  ],
  "verifiedReference": false
 },
 {
  "id": "housekeeping-duo",
  "cat": "HOUSEKEEPING",
  "name": "Collection Entretien — Duo Hôtel",
  "short": "Duo hôtellerie & étage",
  "image": "https://static.wixstatic.com/media/d0158d_70ce8fe6b2844f1e8e887314d4f80ab5~mv2.webp",
  "desc": "Propositions de tenues pour agents de ménage, femmes et valets de chambre : veste bleu pétrole et tunique beige contrastée. Concept visuel HORENOVA, sans disponibilité commerciale confirmée.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL",
   "XXL"
  ],
  "colors": [
   [
    "Bleu pétrole",
    "#214a5f",
    "https://static.wixstatic.com/media/d0158d_70ce8fe6b2844f1e8e887314d4f80ab5~mv2.webp",
    false
   ]
  ],
  "verifiedReference": false
 },
 {
  "id": "reception-blazer",
  "cat": "RECEPTION",
  "name": "Reception Blazer",
  "short": "Blazer de réception",
  "image": "https://static.wixstatic.com/media/d0158d_00a5e380f3c240ebbb411a0585e262bc~mv2.png",
  "desc": "Blazer noir avec finitions contrastées, pour les métiers de l’accueil. Concept HORENOVA.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL"
  ],
  "colors": [
   [
    "Noir",
    "#17191a",
    "https://static.wixstatic.com/media/d0158d_00a5e380f3c240ebbb411a0585e262bc~mv2.png",
    false
   ]
  ],
  "verifiedReference": false
 },
 {
  "id": "hotel-polo",
  "cat": "HOSPITALITY",
  "name": "Hospitality Polo",
  "short": "Polo hospitality",
  "image": "https://static.wixstatic.com/media/d0158d_7d8857fd321548cdb069c428da8feb24~mv2.png",
  "desc": "Polo de service ivoire avec col et revers contrastés. Concept HORENOVA.",
  "sizes": [
   "XS",
   "S",
   "M",
   "L",
   "XL",
   "XXL"
  ],
  "colors": [
   [
    "Ivoire",
    "#efeee8",
    "https://static.wixstatic.com/media/d0158d_7d8857fd321548cdb069c428da8feb24~mv2.png",
    false
   ]
  ],
  "verifiedReference": false
 }
];
root.style.setProperty('--hn-garment-count',String(products.length));
const KEY='horenova-wardrobe-2026-catalogue-v2';
const state={index:2,color:0,face:'front',size:null,qty:1,step:0,modal:false};
let cart=[];
try{const old=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(old)){cart=old.filter(i=>products.some(p=>p.id===i.id)&&Number.isInteger(i.qty)&&i.qty>0).slice(0,70)}}catch{}
const $=s=>root.querySelector(s);
const els=s=>Array.from(root.querySelectorAll(s));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const item=()=>products[state.index];
const color=()=>item().colors[state.color];
const qtyTotal=()=>cart.reduce((n,c)=>n+c.qty,0);
const arrow='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const icons={
eye:'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
rotate:'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 11a9 9 0 0 0-15-6L3 8m0-5v5h5M3 13a9 9 0 0 0 15 6l3-3m0 5v-5h-5"/></svg>',
zoom:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch{}}
function swatches(action){return item().colors.map((c,i)=>'<button type="button" '+action+'="'+i+'" aria-label="'+safe(c[0])+'" aria-pressed="'+(state.color===i)+'" class="hx26-swatch'+(state.color===i?' active':'')+'" style="--sw:'+c[1]+'"><span></span></button>').join('')}
function stage(){
return '<section class="hx26-hero" aria-label="Showroom de mode professionnelle HORENOVA">'
+'<div class="hx26-halo"></div>'
+'<header class="hx26-header"><nav class="hx26-menu"><a href="#hx-showroom" aria-current="page">SHOP</a><a href="#products">COLLECTIONS</a><a href="/academy.html">ABOUT</a></nav><div class="hx26-brand" aria-label="HORENOVA SHOP"><strong>HORENOVA</strong><span>SHOP</span></div><nav class="hx26-menu-right"><a href="#products" aria-label="Chercher des articles">⌕ <span>SEARCH</span></a><a href="/account.html">♙ <span>ACCOUNT</span></a><button type="button" data-hx26="cart">♧ <span>CART (<b data-hx26-count>0</b>)</span></button></nav></header>'
+'<div class="hx26-layout"><div class="hx26-showcase"><div class="hx26-rack" tabindex="0" aria-label="Penderie interactive : flèches gauche et droite pour choisir un vêtement"><div class="hx26-rail"></div><div class="hx26-items">'
+products.map((p,i)=>'<button type="button" data-hx26-item="'+i+'" class="hx26-slot'+(i===state.index?' is-selected':'')+'" style="--idx:'+i+'" aria-label="'+safe(p.short)+'"><span class="hx26-sway">'+(p.id==='housekeeping-jacket'||p.id==='housekeeping-duo'?'<span class="hx26-added-hanger" aria-hidden="true"></span>':'')+'<img loading="eager" decoding="async" src="'+p.image+'" alt="'+safe(p.short)+'" draggable="false"></span><span class="hx26-item-label">'+safe(p.short)+'</span></button>').join('')
+'</div><div class="hx26-actions"><button type="button" data-hx26="view" aria-label="Voir le vêtement">'+icons.eye+'</button><button type="button" data-hx26="rotate" aria-label="Tourner le vêtement">'+icons.rotate+'</button><button type="button" data-hx26="zoom" aria-label="Agrandir le vêtement">'+icons.zoom+'</button></div></div>'
+'<div class="hx26-floor"><button type="button" data-hx26="prev" aria-label="Article précédent">‹</button><div class="hx26-pagination"><span data-hx26-position>03 / 09</span><div class="hx26-dots">'+products.map((p,i)=>'<button type="button" data-hx26-dot="'+i+'" aria-label="Afficher '+safe(p.short)+'" class="'+(i===state.index?'is-current':'')+'"></button>').join('')+'</div></div><button type="button" data-hx26="next" aria-label="Article suivant">›</button></div>'
+'<button type="button" class="hx26-collection" data-hx26="collection">SEE COLLECTION '+arrow+'</button></div>'
+'<aside class="hx26-card"><div class="hx26-card-top"><span data-hx26-cat></span><button type="button" data-hx26="save" aria-label="Ajouter à ma sélection">♡</button></div><h1 data-hx26-name></h1><p class="hx26-price">PRIX SUR DEMANDE</p><p class="hx26-desc" data-hx26-desc></p><a data-hx26-source hidden target="_blank" rel="noopener noreferrer" style="display:inline-block;color:#d7ad6e;font-size:12px;margin-bottom:8px"></a><div class="hx26-line"></div><div class="hx26-option-heading">COLORIS <span data-hx26-color-name></span></div><div class="hx26-swatches" data-hx26-swatches></div><div class="hx26-line"></div><div class="hx26-option-heading">VIEW <small>Vue de face</small></div><div class="hx26-side"><button type="button" data-hx26-face="front">◫ Front</button><button type="button" data-hx26-face="back" disabled title="Aucune photographie de dos vérifiée">Dos indisponible</button></div><button type="button" class="hx26-view-btn" data-hx26="view">VIEW PRODUCT '+arrow+'</button><div class="hx26-benefits"><span>✧<small>HOSPITALITY<br>WEAR</small></span><span>◇<small>STUDIO<br>PREVIEW</small></span><span>⌑<small>SIZE<br>SELECTION</small></span></div></aside></div>'
+'<div class="hx26-bottom-note">CATALOGUE · PHOTOS DE RÉFÉRENCE OU CONCEPT IDENTIFIÉ · PRIX ET STOCKS À CONFIRMER</div>'
+'<div class="hx26-ticker"><div>NEW ARRIVALS&nbsp; ✦ &nbsp; HOSPITALITY ESSENTIALS&nbsp; ✦ &nbsp; CHEF WEAR&nbsp; ✦ &nbsp; BARISTA WEAR&nbsp; ✦ &nbsp; SERVICE UNIFORMS&nbsp; ✦ &nbsp; HOUSEKEEPING WEAR&nbsp; ✦ &nbsp; LIMITED RELEASES&nbsp; ✦ &nbsp;</div></div></section>';
}
root.innerHTML=stage();
const overlay=document.createElement('div');overlay.className='hx26-overlay';overlay.id='hx26-overlay';overlay.hidden=true;document.body.appendChild(overlay);
function render(){
 const p=item();
 els('.hx26-slot').forEach((el,i)=>{
   const n=products.length,offset=((i-state.index+Math.floor(n/2)+n)%n)-Math.floor(n/2);
   el.style.setProperty('--hx-offset',offset);el.style.setProperty('--hx-distance',Math.abs(offset));
   el.classList.toggle('is-near',Math.abs(offset)===1);el.classList.toggle('is-far',Math.abs(offset)===2);el.classList.toggle('is-away',Math.abs(offset)>2);
   el.tabIndex=Math.abs(offset)>1?-1:0;el.setAttribute('aria-hidden',String(Math.abs(offset)>2));
   el.classList.toggle('is-selected',i===state.index);
   el.setAttribute('aria-pressed',String(i===state.index));
   const img=el.querySelector('img'),src=i===state.index?color()[2]:products[i].colors[0][2];if(img.getAttribute('src')!==src)img.setAttribute('src',src);img.alt=products[i].short+(i===state.index?' — '+color()[0]:'');
   el.classList.toggle('is-back',i===state.index&&state.face==='back');
 });
 els('[data-hx26-dot]').forEach((el,i)=>el.classList.toggle('is-current',i===state.index));
 const tools=$('.hx26-actions');if(tools)tools.style.left='50%';
 const pos=$('[data-hx26-position]');
 if(pos)pos.textContent=String(state.index+1).padStart(2,'0')+' / '+String(products.length).padStart(2,'0');
 $('[data-hx26-cat]').textContent=p.cat+'  /  HORENOVA EDITION';
 $('[data-hx26-name]').textContent=p.name;
 $('[data-hx26-desc]').textContent=p.desc;const info=$('[data-hx26-source]');if(info){info.hidden=!p.source;info.href=p.source||'#';info.textContent=p.ref||'';}const rotate=$('[data-hx26="rotate"]');if(rotate){rotate.disabled=true;rotate.title='Vue de dos non photographiée';}
 $('[data-hx26-color-name]').textContent=color()[0];
 $('[data-hx26-swatches]').innerHTML=swatches('data-hx26-color');
 els('[data-hx26-face]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hx26Face===state.face)));
 els('[data-hx26-count]').forEach(e=>e.textContent=String(qtyTotal()));
 const favorite=$('[data-hx26="save"]');if(favorite)favorite.textContent=cart.some(v=>v.id===p.id)?'♥':'♡';
}
function select(i){const next=(i+products.length)%products.length;if(next===state.index)return;state.index=next;state.color=0;state.face='front';state.size=null;state.qty=1;render();}
function flip(){state.face='front';render();}
function open(step=0){state.step=step;state.modal=true;overlay.hidden=false;document.body.classList.add('hx26-dialog-open');drawDialog();overlay.querySelector('button[data-hx26-close]')?.focus();}
function close(){state.modal=false;overlay.hidden=true;document.body.classList.remove('hx26-dialog-open');const b=$('.hx26-slot.is-selected');if(b)b.focus();}
function picture(){const p=item(),src=color()[2];return '<div class="hx26-dialog-photo'+(state.face==='back'?' is-back':'')+'" style="pointer-events:none!important"><div class="hx26-dialog-orbit"></div><img src="'+safe(src)+'" alt="'+safe(p.name+' — '+color()[0])+'" style="pointer-events:none!important" draggable="false"></div>';}
function drawDialog(){
 const p=item();let content='';
 if(state.step===2){
   content='<small>HORENOVA / MA SÉLECTION</small><h2>Votre sélection.</h2><p>Préparation d’une demande de devis. Aucune commande n’est envoyée et aucun paiement n’est demandé.</p><div class="hx26-cart-lines">'
   +(cart.length?cart.map((v,i)=>{const x=products.find(p=>p.id===v.id);return '<div class="hx26-cart-item"><img src="'+safe((x.colors.find(c=>c[0]===v.color)||x.colors[0])[2])+'" alt=""><div><strong>'+safe(x.name)+'</strong><small>'+safe(v.color)+' · '+safe(v.size)+' · ×'+v.qty+'</small></div><button type="button" data-hx26-remove="'+i+'" aria-label="Retirer">×</button></div>'}).join(''):'<p>Aucun article sélectionné.</p>')+'</div>'
   +'<button type="button" class="hx26-dialog-cta" data-hx26-step="export" '+(!cart.length?'disabled':'')+'>TÉLÉCHARGER MA DEMANDE '+arrow+'</button>'
   +'<button type="button" class="hx26-dialog-secondary" data-hx26-step="0">CONTINUER LE SHOPPING</button>';
 }else{
  content='<small>'+safe(p.cat)+' / HORENOVA STUDIO</small><h2>'+safe(p.name)+'</h2><p>'+safe(p.desc)+'</p>'+(p.source?'<p><a href="'+safe(p.source)+'" target="_blank" rel="noopener noreferrer" style="color:#d7ad6e">'+safe(p.ref)+'</a></p>':'')
  +'<div class="hx26-progress"><span class="'+(state.step===0?'on':'')+'">01 · COLORIS</span><span class="'+(state.step===1?'on':'')+'">02 · TAILLE</span><span>03 · DEMANDE</span></div>'
  +(state.step===0?'<label class="hx26-dialog-label">COLORIS · <strong>'+safe(color()[0])+'</strong></label><div class="hx26-dialog-swatches">'+swatches('data-hx26-color')+'</div><p class="hx26-disclaimer">'+(p.verifiedReference?'Photos de la même référence. Approvisionnement et teinte à confirmer.':'Modèle conceptuel : seul le coloris illustré est proposé.')+'</p><button type="button" class="hx26-dialog-cta" data-hx26-step="1">CHOISIR LA TAILLE '+arrow+'</button>':
  '<label class="hx26-dialog-label">TAILLE SOUHAITÉE</label><div class="hx26-dialog-sizes">'+p.sizes.map(s=>'<button type="button" data-hx26-size="'+safe(s)+'" aria-pressed="'+(state.size===s)+'">'+safe(s)+'</button>').join('')+'</div><label class="hx26-dialog-label">QUANTITÉ</label><div class="hx26-quantity"><button type="button" data-hx26-qty="-1" aria-label="Diminuer">−</button><span>'+state.qty+'</span><button type="button" data-hx26-qty="1" aria-label="Augmenter">+</button></div><button type="button" class="hx26-dialog-cta" data-hx26-step="add" '+(!state.size?'disabled':'')+'>AJOUTER À MA SÉLECTION '+arrow+'</button><button type="button" class="hx26-dialog-secondary" data-hx26-step="0">← RETOUR AUX COLORIS</button>');
 }
 overlay.innerHTML='<div class="hx26-overlay-bg" data-hx26-close></div><section class="hx26-dialog" role="dialog" aria-modal="true" aria-label="HORENOVA produit" tabindex="-1"><button type="button" data-hx26-close class="hx26-x" aria-label="Fermer">×</button>'
 +(state.step===2?'': '<div class="hx26-dialog-left"><small>HORENOVA / ATELIER PREMIUM</small>'+picture()+'<div class="hx26-dialog-faces"><button type="button" data-hx26-face="front" aria-pressed="'+(state.face==='front')+'">FRONT</button><button type="button" data-hx26-face="back" disabled>Dos indisponible</button></div></div>')
 +'<div class="hx26-dialog-right'+(state.step===2?' hx26-dialog-cart':'')+'">'+content+'</div></section>';
}
function add(){
 if(!state.size)return;
 const p=item(),name=color()[0];
 const line=cart.find(v=>v.id===p.id&&v.color===name&&v.size===state.size);
 if(line)line.qty=Math.min(99,line.qty+state.qty);
 else cart.push({id:p.id,size:state.size,color:name,qty:state.qty});
 persist();render();state.step=2;drawDialog();
}
function exportCart(){
 if(!cart.length)return;
 const lines=['HORENOVA — DEMANDE DE DEVIS','Date : '+new Date().toLocaleDateString('fr-MA'),'Sélection sans prix ni stock confirmés.',''];
 cart.forEach(v=>{const p=products.find(x=>x.id===v.id);lines.push(p.name+' | '+v.color+' | '+v.size+' | Quantité : '+v.qty);});
 lines.push('','Références et approvisionnement à confirmer : aucune commande ou transaction confirmée.');
 const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='horenova-demande-uniformes.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
root.addEventListener('click',event=>{
 const c=event.target.closest('button');if(!c)return;
 if(c.hasAttribute('data-hx26-item')){const i=Number(c.dataset.hx26Item);if(state.index!==i){select(i);return;}open(0);return;}
 if(c.hasAttribute('data-hx26-dot')){select(Number(c.dataset.hx26Dot));return;}
 if(c.hasAttribute('data-hx26-color')){state.color=Number(c.dataset.hx26Color);render();return;}
 if(c.hasAttribute('data-hx26-face')){state.face='front';render();return;}
 const op=c.dataset.hx26;
 if(op==='prev'||op==='next'){select(state.index+(op==='next'?1:-1));return;}
 if(op==='rotate'){flip();return;}
 if(op==='view'||op==='zoom'){open(0);return;}
 if(op==='cart'){open(2);return;}
 if(op==='collection'){document.getElementById('products')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(op==='save'){open(1);return;}
});
// Hover adds depth only: selection moves by explicit click, arrow, swipe or keyboard.
overlay.addEventListener('click',event=>{
 const b=event.target.closest('button');if(event.target.hasAttribute('data-hx26-close')||b?.hasAttribute('data-hx26-close')){close();return;}
 if(!b)return;
 if(b.hasAttribute('data-hx26-face')){state.face='front';render();drawDialog();return;}
 if(b.hasAttribute('data-hx26-color')){state.color=Number(b.dataset.hx26Color);render();drawDialog();return;}
 if(b.hasAttribute('data-hx26-size')){state.size=b.dataset.hx26Size;drawDialog();return;}
 if(b.hasAttribute('data-hx26-qty')){state.qty=Math.max(1,Math.min(99,state.qty+Number(b.dataset.hx26Qty)));drawDialog();return;}
 if(b.hasAttribute('data-hx26-remove')){cart.splice(Number(b.dataset.hx26Remove),1);persist();render();drawDialog();return;}
 if(b.hasAttribute('data-hx26-step')){
   const action=b.dataset.hx26Step;
   if(action==='add'){add();return;}
   if(action==='export'){exportCart();return;}
   state.step=Number(action);drawDialog();return;
 }
});
let touchStart=0,touchY=0;
$('.hx26-rack')?.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0]?.clientX||0;touchY=e.changedTouches[0]?.clientY||0;},{passive:true});
$('.hx26-rack')?.addEventListener('touchend',e=>{const dx=(e.changedTouches[0]?.clientX||0)-touchStart;const dy=(e.changedTouches[0]?.clientY||0)-touchY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.35)select(state.index+(dx<0?1:-1));},{passive:true});
document.addEventListener('keydown',e=>{
 if(state.modal){if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const cs=Array.from(overlay.querySelectorAll('button:not([disabled]),a[href]')).filter(c=>c.getClientRects().length);if(!cs.length)return;const n=cs.indexOf(document.activeElement);if(e.shiftKey&&(n<=0)){e.preventDefault();cs[cs.length-1].focus();}else if(!e.shiftKey&&n===cs.length-1){e.preventDefault();cs[0].focus();}}return;}
 if(document.activeElement?.closest('#hx-showroom')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(state.index+(e.key==='ArrowRight'?1:-1));}
});
function openById(id){const i=products.findIndex(p=>p.id===id);if(i>=0){select(i);open(0)}}

// Desktop pointer depth: refined tilt follows the highlighted product without distorting it.
// Motion is optional and respects prefers-reduced-motion.
const hx26Motion=window.matchMedia('(prefers-reduced-motion:reduce)');
const hx26Hover=window.matchMedia('(hover:hover) and (pointer:fine)');
const rackForMotion=$('.hx26-rack');
if(rackForMotion){
 rackForMotion.addEventListener('pointermove',event=>{
  if(!hx26Hover.matches||hx26Motion.matches)return;
  const el=$('.hx26-slot.is-selected');if(!el)return;
  const bounds=el.getBoundingClientRect(),normalized=Math.max(-1,Math.min(1,(event.clientX-(bounds.left+bounds.width/2))/Math.max(1,bounds.width/2)));
  root.style.setProperty('--hx26-motion-tilt',(normalized*5.5).toFixed(2)+'deg');
  root.style.setProperty('--hx26-motion-shift',(-Math.abs(normalized)*3).toFixed(2)+'px');
 },{passive:true});
 rackForMotion.addEventListener('pointerleave',()=>{root.style.setProperty('--hx26-motion-tilt','0deg');root.style.setProperty('--hx26-motion-shift','0px')},{passive:true});
}

window.HORENOVA_SHOWROOM={open:openById,getSelection:()=>cart.map(x=>({...x})),products:products.map(p=>({id:p.id,name:p.name}))};
render();
})();