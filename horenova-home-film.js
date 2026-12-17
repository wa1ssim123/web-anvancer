/* Seamless silent cinematic intro. Videos are visual backgrounds, not players.
 * Do not cut to a second source until it has actually begun playing.
 * Browsers may refuse autoplay in low power/data saver modes: animated poster fallback.
 */
(()=>{
 'use strict';
 const intro=document.querySelector('.hn-intro');
 const film=intro?.querySelector('.hn-intro-film');
 const clips=[...(film?.querySelectorAll('.hn-film-clip')||[])];
 if(!intro||!film||clips.length!==2)return;

 // Safari's automatic text sizing or "Request Desktop Website" can leave the
 // intro wordmark wider than the visible viewport. Fit the actual glyph bounds.
 const introHeading=intro.querySelector('.hn-intro-inner h1');
 function fitIntroHeading(){
  if(!introHeading)return;
  const visualWidth=window.visualViewport?.width||window.innerWidth;
  const available=Math.max(180,Math.min(visualWidth,intro.clientWidth||visualWidth)-32);
  let size=Math.min(76,Math.max(30,available*.152));
  const range=document.createRange();
  range.selectNodeContents(introHeading);
  for(let i=0;i<25;i++){
   introHeading.style.setProperty('font-size',size+'px','important');
   if(range.getBoundingClientRect().width <= available)break;
   size-=2;
   if(size<=26)break;
  }
 }
 fitIntroHeading();
 window.addEventListener('resize',fitIntroHeading,{passive:true});
 window.visualViewport?.addEventListener('resize',fitIntroHeading,{passive:true});

 // iOS Low Power Mode can draw an unavoidable native play triangle over an
 // unplayed video, even with controls=false. On iPhone/iPad use the genuine
 // moving-frame WebP (from both source videos) instead of video DOM elements.
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||
   (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(ios){
  // Keep the original desktop cinematic code below untouched. Safari can
  // prohibit muted autoplay (notably in Low Power Mode), so never run the
  // costly full-frame animated WebP fallback on mobile devices.
  clips.forEach(video=>{video.pause();video.remove();});
  film.classList.add('hn-ios-loop-active');
  const cover=film.querySelector('.hn-ios-motion');
  if(cover){
   cover.src='/assets/horenova-mobile-tourism-poster.jpg';
   cover.removeAttribute('srcset');
   cover.hidden=false;
  }
  const movie=document.createElement('video');
  movie.className='hn-ios-native-hq hn-ios-native-premium';
  movie.setAttribute('muted','');
  movie.setAttribute('playsinline','');
  movie.setAttribute('webkit-playsinline','');
  movie.setAttribute('aria-hidden','true');
  movie.setAttribute('disableremoteplayback','');
  movie.muted=true;
  movie.defaultMuted=true;
  movie.autoplay=true;
  movie.setAttribute('autoplay','');
  movie.loop=true;
  movie.playsInline=true;
  movie.controls=false;
  movie.disablePictureInPicture=true;
  movie.disableRemotePlayback=true;
  movie.preload='auto';
  movie.poster='/assets/horenova-mobile-tourism-poster.jpg';
  movie.src='/assets/horenova-mobile-cinema-1080p30.mp4';
  movie.removeAttribute('controls');
  film.append(movie);
  let closed=false,requesting=false,started=false;
  const reveal=()=>{
   if(closed||movie.paused||movie.readyState<2)return;
   started=true;
   film.classList.add('hn-ios-native-playing');
   movie.classList.add('is-playing-hq');
  };
  const requestPlay=()=>{
   if(closed)return;
   // Do not await fetch, load or any timer before invoking play().
   try{
    const promise=movie.play();
    requesting=true;
    Promise.resolve(promise).then(()=>{
     requesting=false;
     if(movie.paused)return;
     reveal();
    }).catch(()=>{
     requesting=false;
     film.classList.remove('hn-ios-native-playing');
     movie.classList.remove('is-playing-hq');

    });
   }catch(error){requesting=false;}
  };
  movie.addEventListener('playing',reveal);
  movie.addEventListener('canplay',()=>{if(!movie.paused)reveal();else if(!started&&!requesting)requestPlay();});
  movie.addEventListener('pause',()=>{
   if(closed)return;
   started=false;
   film.classList.remove('hn-ios-native-playing');
   movie.classList.remove('is-playing-hq');
  });
  movie.addEventListener('error',()=>{
   if(closed)return;
   film.classList.remove('hn-ios-native-playing');
   movie.classList.remove('is-playing-hq');

  });
  // A tap anywhere on the cinematic screen may also unlock playback.
  intro.addEventListener('touchend',event=>{
   if(!started&&!closed&&!event.target.closest('button'))requestPlay();
  },{passive:true});
  intro.addEventListener('pointerdown',event=>{
   if(!started&&!closed&&!event.target.closest('button'))requestPlay();
  },{passive:true});
  // Autoplay silently; if Safari blocks it (e.g. Low Power Mode), keep the animated poster without any HD activation button.
  requestPlay();
  intro.querySelector('.hn-intro-inner>button')?.addEventListener('click',()=>{
   closed=true;
   setTimeout(()=>{
    movie.pause();
    movie.removeAttribute('src');
    movie.remove();
   },1000);
  },{once:true});
  window.addEventListener('pageshow',()=>{if(!closed&&!requesting)requestPlay()});
  document.addEventListener('visibilitychange',()=>{
   if(closed)return;
   if(document.hidden){
    movie.pause();
   }else if(!requesting){
    requestPlay();
   }
  });
  return;
 }

 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
 const desktop=window.matchMedia('(min-width: 1180px)').matches;
 const quality=desktop&&!connection?.saveData&&(!connection?.effectiveType||/4g/i.test(connection.effectiveType))?'4k':'1080';
 let active=0,closed=false,switching=false,cycle=null;

 function clearCycle(){clearTimeout(cycle);cycle=null;}
 function prepare(video){
  video.muted=true;video.defaultMuted=true;
  video.autoplay=false;video.removeAttribute('autoplay');video.loop=true;video.playsInline=true;video.controls=false;
  video.disablePictureInPicture=true;video.disableRemotePlayback=true;
  video.setAttribute('muted','');video.setAttribute('playsinline','');
  video.setAttribute('webkit-playsinline','');video.setAttribute('disablepictureinpicture','');
  video.setAttribute('disableremoteplayback','');video.removeAttribute('controls');
  video.preload='auto';
  // La source n'est posée que si elle manque : jamais détruite, pour que le
  // retour sur la page (bouton retour, bfcache) reparte instantanément.
  if(!video.getAttribute('src')){
   video.src=video.dataset[quality]||video.dataset['1080'];
   video.load();
  }
 }
 function playClip(video){
  prepare(video);
  try{
   const p=video.play();
   if(p&&p.catch)p.catch(()=>{});
  }catch(error){}
 }
 function schedule(delay=7600){
  clearCycle();
  if(closed||document.hidden||reduced)return;
  cycle=setTimeout(switchClip,delay);
 }
 function switchClip(){
  if(closed||document.hidden||reduced||switching)return;
  const old=clips[active],nextIndex=1-active,next=clips[nextIndex];
  switching=true;
  let begun=false;
  const begin=()=>{
   if(begun)return;begun=true;
   next.removeEventListener('playing',begin);
   if(closed||document.hidden){switching=false;return;}
   next.classList.add('is-active');
   old.classList.remove('is-active');
   active=nextIndex;
   setTimeout(()=>{if(!closed)old.pause();},1600);
   switching=false;
   schedule(7600);
  };
  next.addEventListener('playing',begin);
  playClip(next);
  setTimeout(()=>{if(!next.paused)begin();},60);
  // Si le clip suivant ne démarre pas, on garde l'actuel et on réessaie plus tard.
  setTimeout(()=>{
   next.removeEventListener('playing',begin);
   if(switching&&active!==nextIndex){switching=false;schedule(3000);}
  },4000);
 }
 function ensureCurrent(){
  if(closed||document.hidden||reduced)return;
  const current=clips[active];
  prepare(current);
  if(current.paused)playClip(current);
  film.classList.add('is-media-playing');
  if(!cycle&&!switching)schedule();
 }
 function stop(){
  // On ne détruit JAMAIS la source : au retour, le film repart sans écran noir.
  closed=true;clearCycle();
  clips.forEach(video=>video.pause());
 }
 clips.forEach(video=>{
  video.addEventListener('pause',()=>{
   if(closed||document.hidden||switching||video!==clips[active])return;
   // Micro-pause (buffering, économie d'énergie) : relance douce, le clip
   // actif reste visible — plus aucun clignotement noir.
   setTimeout(()=>{if(!closed&&!document.hidden&&video===clips[active]&&video.paused)playClip(video);},700);
  });
  video.addEventListener('error',()=>{
   if(video===clips[active])setTimeout(ensureCurrent,1500);
  });
 });
 if(!reduced)ensureCurrent();
 intro.querySelector('button')?.addEventListener('click',()=>{setTimeout(stop,1100)},{once:true});
 document.addEventListener('visibilitychange',()=>{
  if(reduced)return;
  if(document.hidden){
   clearCycle();
   clips.forEach(video=>video.pause());
  }else if(!closed){
   ensureCurrent();
  }
 });
 window.addEventListener('pageshow',()=>{
  if(reduced)return;
  // Retour sur la page : si l'intro est de nouveau visible, le film repart.
  if(!intro.classList.contains('gone')){closed=false;ensureCurrent();}
 });
 // Autoplay may be rejected in low-power modes. Retry only following a genuine gesture.
 const retryAfterGesture=()=>{if(!closed&&!document.hidden&&!reduced)ensureCurrent()};
 document.addEventListener('pointerdown',retryAfterGesture,{passive:true});
 document.addEventListener('keydown',retryAfterGesture);
})();
