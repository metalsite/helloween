(function(){
'use strict';
var albums=window.HELLOWEEN_ALBUMS||[], videos=window.HELLOWEEN_VIDEOS||[];
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* ---------- discography render ---------- */
var coversEl=document.getElementById('covers-grid'), albumsEl=document.getElementById('albums');
var flat=[]; // playable tracks in order
albums.forEach(function(a,ai){a.tracks.forEach(function(t,ti){if(t.audio)flat.push({ai:ai,ti:ti});});});
function trackKey(ai,ti){return ai+':'+ti;}
coversEl.innerHTML=albums.map(function(a,ai){
 return '<button type="button" class="cover-card" data-era="'+a.era+'" data-goto="album-'+a.slug+'" aria-label="Ver tracklist de '+esc(a.title)+' ('+a.year+')">'
 +'<img src="'+a.cover+'" alt="Capa do álbum '+esc(a.title)+'" loading="lazy">'
 +'<span class="cover-meta"><strong>'+esc(a.title)+'</strong><span>'+a.year+' · '+esc(a.era_label)+(a.covers_album?' · covers':'')+'</span></span></button>';
}).join('');
albumsEl.innerHTML=albums.map(function(a,ai){
 var withAudio=a.tracks.filter(function(t){return t.audio;}).length;
 var videoOnly=a.tracks.filter(function(t){return !t.audio&&t.video;}).length;
 var uncovered=a.tracks.length-withAudio-videoOnly;
 var hasSegment=a.tracks.some(function(t){return t.audio&&typeof t.start==='number';});
 var note;
 if(withAudio===a.tracks.length)note='Todas as faixas com áudio no player do topo.';
 else if(withAudio>0)note=withAudio+' de '+a.tracks.length+' faixas no player do topo (Archive.org); as outras '+videoOnly+' tocam pelo áudio/vídeo oficial do YouTube incorporado na própria faixa (▶).';
 else note='Sem MP3 por faixa no Archive.org: as '+videoOnly+' faixas tocam pelo áudio/vídeo oficial do YouTube incorporado na própria faixa (▶).';
 if(uncovered>0)note+=' '+uncovered+' faixa(s) sem fonte oficial confirmada seguem como “Áudio indisponível”.';
 if(hasSegment&&withAudio>0)note+=' Algumas faixas disponíveis tocam no trecho correspondente do arquivo do álbum no Archive.org.';
 var tracks=a.tracks.map(function(t,ti){
  var play=t.audio?'<button type="button" class="track-play" data-play="'+trackKey(ai,ti)+'" aria-label="Tocar '+esc(t.title)+' de '+esc(a.title)+'">▶</button>'
                    :(t.video?'':'<span class="no-audio" title="Sem fonte de áudio confirmada">Áudio indisponível</span>');
  var vid='';
  if(t.video){
   var vt=t.video_type||'Videoclipe oficial';
   var chip=vt==='Áudio oficial'?'▶ áudio oficial':vt==='Lyric video oficial'?'▶ lyric video':vt==='Track video oficial'?'▶ track video':'▶ clipe';
   vid='<button type="button" class="video-btn'+(vt==='Áudio oficial'?' audio-official':'')+'" data-video="'+t.video+'" data-video-title="'+esc(t.title)+'" aria-label="Ouvir '+esc(t.title)+' — '+esc(vt.toLowerCase())+' do YouTube incorporado na página">'+chip+'</button>';
  }
  return '<li class="track" id="track-'+ai+'-'+ti+'"><span class="track-num">'+(ti+1)+'</span>'+play
   +'<span class="track-name">'+esc(t.title)+'</span>'+vid+'<span class="track-dur">'+esc(t.dur)+'</span></li>'
   +'<li class="video-slot" id="slot-'+ai+'-'+ti+'" hidden></li>';
 }).join('');
 return '<article class="album" id="album-'+a.slug+'" data-era="'+a.era+'">'
  +'<div class="album-head"><img class="album-cover" src="'+a.cover+'" alt="Capa do álbum '+esc(a.title)+'" loading="lazy">'
  +'<div><h3>'+esc(a.title)+'</h3><p class="album-meta">'+a.year+' · '+esc(a.label)+' · '+esc(a.era_label)+(a.covers_album?' · álbum de covers':'')+'</p>'
  +'<p class="album-highlight">'+esc(a.highlight)+'</p><p class="audio-note">'+note+'</p></div></div>'
  +'<ol class="tracklist">'+tracks+'</ol></article>';
}).join('');
/* filters */
document.querySelectorAll('.filter-btn').forEach(function(btn){
 btn.addEventListener('click',function(){
  document.querySelectorAll('.filter-btn').forEach(function(b){b.setAttribute('aria-pressed','false');});
  btn.setAttribute('aria-pressed','true');
  var f=btn.getAttribute('data-filter');
  document.querySelectorAll('.cover-card,.album').forEach(function(el){
   el.style.display=(f==='all'||el.getAttribute('data-era')===f)?'':'none';
  });
 });
});
/* cover click -> scroll to tracklist */
coversEl.addEventListener('click',function(e){
 var card=e.target.closest('[data-goto]'); if(!card)return;
 var target=document.getElementById(card.getAttribute('data-goto')); if(!target)return;
 target.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
 target.classList.add('highlight');
 setTimeout(function(){target.classList.remove('highlight');},2600);
});
/* ---------- videos render ---------- */
var coverByAlbum={}; albums.forEach(function(a){coverByAlbum[a.title.toLowerCase()]=a.cover;});
function coverFor(v){
 var name=v.album.split(' · ')[0].toLowerCase();
 if(coverByAlbum[name])return coverByAlbum[name];
 if(name.indexOf('keeper of the seven keys part i')===0)return coverByAlbum['keeper of the seven keys, part i'];
 if(name.indexOf('keeper of the seven keys part ii')===0)return coverByAlbum['keeper of the seven keys, part ii'];
 if(name==='helloween')return coverByAlbum['helloween'];
 return 'assets/img/gallery/live-pumpkin.jpg';
}
document.getElementById('videos-grid').innerHTML=videos.map(function(v){
 return '<button type="button" class="video-card" data-video="'+v.id+'" data-video-title="'+esc(v.title)+'" data-video-stage="1" aria-label="Assistir: '+esc(v.title)+' ('+esc(v.type)+')">'
 +'<span class="video-thumb"><img src="'+coverFor(v)+'" alt="" loading="lazy"></span>'
 +'<span class="video-meta"><strong>'+esc(v.title)+'</strong><span>'+esc(v.type)+' · '+esc(v.album)+'</span></span></button>';
}).join('');
/* ---------- player ---------- */
var audio=document.getElementById('audio');
var btnPlay=document.getElementById('btn-play'),btnPrev=document.getElementById('btn-prev'),btnNext=document.getElementById('btn-next');
var progress=document.getElementById('progress'),volume=document.getElementById('volume');
var elTrack=document.getElementById('player-track'),elAlbum=document.getElementById('player-album'),elCover=document.getElementById('player-cover');
var elCur=document.getElementById('time-current'),elDur=document.getElementById('time-duration');
var current=-1; // index in flat
var segStart=0,segEnd=null,segAdvanced=false;
var pageTitle=document.title;
/* Faixa de abertura escolhida: toca na primeira interação genérica do visitante. */
var introIndex=flat.findIndex(function(f){return albums[f.ai].tracks[f.ti].title==='Eagle Fly Free';});
var introPending=introIndex>=0;
function fmt(s){if(!isFinite(s)||s<0)return'0:00';s=Math.floor(s);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}
function segDur(){return segEnd!=null?segEnd-segStart:(audio.duration||0);}
function markPlaying(){
 document.querySelectorAll('.track.playing').forEach(function(el){el.classList.remove('playing');});
 document.querySelectorAll('[data-play]').forEach(function(b){b.textContent='▶';});
 if(current>=0){
  var f=flat[current],li=document.getElementById('track-'+f.ai+'-'+f.ti);
  if(li){li.classList.add('playing');var b=li.querySelector('[data-play]');if(b)b.textContent=audio.paused?'▶':'❚❚';}
  document.title=(audio.paused?'':'▶ ')+albums[f.ai].tracks[f.ti].title+' — Helloween';
 }else document.title=pageTitle;
 btnPlay.textContent=audio.paused?'▶':'❚❚';
 btnPlay.setAttribute('aria-label',audio.paused?'Tocar':'Pausar');
}
function load(idx,autoplay,preload){
 if(idx<0||idx>=flat.length)return null;
 current=idx;var f=flat[idx],a=albums[f.ai],t=a.tracks[f.ti];
 segStart=typeof t.start==='number'?t.start:0;
 segEnd=typeof t.end==='number'?t.end:null;
 segAdvanced=false;
 audio.preload=preload||'auto';audio.src=t.audio;
 elTrack.textContent=t.title;elAlbum.textContent=a.title+' · '+a.year;elCover.src=a.cover;elCover.alt='Capa de '+a.title;
 progress.value=0;elCur.textContent='0:00';elDur.textContent=t.dur||'0:00';
 var p=null;
 if(autoplay){p=audio.play();if(p&&p.catch)p.catch(function(){});}
 markPlaying();
 return p;
}
function toggleTrack(ai,ti){
 var idx=flat.findIndex(function(f){return f.ai===ai&&f.ti===ti;});
 if(idx<0)return;
 if(idx===current){if(audio.paused){if(audio.error)load(idx,true);else audio.play();}else{audio.pause();}markPlaying();}
 else load(idx,true);
}
function playIntro(reloaded){
 var p=(audio.error&&!reloaded)?load(introIndex,true):audio.play();
 if(p&&p.catch)p.catch(function(err){
  if(current!==introIndex||!audio.paused)return;
  /* Pré-carga falhou: recarrega a faixa uma vez, ainda nesta interação. */
  if(err&&err.name==='NotSupportedError'&&!reloaded){playIntro(true);return;}
  /* Se o navegador ainda barrar o som, tenta de novo na próxima interação. */
  if(err&&err.name==='NotAllowedError')introPending=true;
 });
 markPlaying();
}
function startIntroOnFirstInteraction(e){
 if(!introPending)return;
 introPending=false; /* uma única vez por visita, mesmo se pausar depois */
 var target=e.target;
 /* Play de outra faixa, vídeo ou controle do player: a escolha do visitante manda. */
 if(target&&target.closest&&target.closest('[data-play],[data-video],.player button,.player input,.player label'))return;
 if(current!==introIndex||!audio.paused)return;
 playIntro(false);
}
document.addEventListener('pointerdown',startIntroOnFirstInteraction,true);
document.addEventListener('click',startIntroOnFirstInteraction);
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-play]');
 if(b){var p=b.getAttribute('data-play').split(':');toggleTrack(+p[0],+p[1]);return;}
 var vb=e.target.closest('[data-video]');
 if(vb){openVideo(vb);}
});
/* preload on hover/touch */
document.addEventListener('pointerover',function(e){
 var b=e.target.closest&&e.target.closest('[data-play]');if(!b)return;
 var p=b.getAttribute('data-play').split(':'),t=albums[+p[0]].tracks[+p[1]];
 if(t.audio&&!b.dataset.preloaded){b.dataset.preloaded='1';var l=document.createElement('link');l.rel='preload';l.as='audio';l.href=t.audio;document.head.appendChild(l);}
});
btnPlay.addEventListener('click',function(){
 if(current<0){load(introIndex>=0?introIndex:0,true);return;}
 if(audio.paused){if(audio.error)load(current,true);else audio.play();}else audio.pause();markPlaying();
});
btnNext.addEventListener('click',function(){if(current<flat.length-1)load(current+1,true);});
btnPrev.addEventListener('click',function(){
 if(audio.currentTime-segStart>4){audio.currentTime=segStart;return;}
 if(current>0)load(current-1,true);
});
audio.addEventListener('play',function(){introPending=false;markPlaying();});
audio.addEventListener('pause',markPlaying);
function advance(){
 if(segAdvanced)return;segAdvanced=true;
 if(current<flat.length-1)load(current+1,true);else markPlaying();
}
audio.addEventListener('ended',advance);
audio.addEventListener('loadedmetadata',function(){
 elDur.textContent=fmt(segDur());
 if(segEnd!=null&&(audio.currentTime<segStart-1||audio.currentTime>segEnd)){
  try{audio.currentTime=segStart;}catch(e){}
 }
});
audio.addEventListener('timeupdate',function(){
 if(segEnd!=null&&audio.currentTime>=segEnd-0.2){advance();return;}
 var elapsed=Math.max(0,audio.currentTime-segStart),dur=segDur();
 elCur.textContent=fmt(elapsed);
 if(dur)progress.value=Math.round(Math.min(1,elapsed/dur)*1000);
});
progress.addEventListener('input',function(){
 var dur=segDur();
 if(dur){audio.currentTime=segStart+progress.value/1000*dur;elCur.textContent=fmt(audio.currentTime-segStart);}
});
volume.addEventListener('input',function(){audio.volume=volume.value/100;});
audio.volume=volume.value/100;
/* keyboard: space handled by buttons natively; arrows on progress native */
/* ---------- embedded official videos ---------- */
var openSlot=null;
function closeVideo(){
 if(openSlot){openSlot.innerHTML='';openSlot.hidden=true;openSlot=null;}
 var stage=document.getElementById('video-stage');stage.innerHTML='';stage.hidden=true;
}
function videoHTML(id,title){
 return '<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" title="Vídeo oficial: '+esc(title)+'" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>'
 +'<button type="button" class="video-close">Fechar vídeo ✕</button>';
}
function openVideo(btn){
 var id=btn.getAttribute('data-video'),title=btn.getAttribute('data-video-title');
 if(!audio.paused)audio.pause();
 closeVideo();
 if(btn.hasAttribute('data-video-stage')){
  var stage=document.getElementById('video-stage');
  stage.innerHTML='<h3 class="metal">'+esc(title)+'</h3>'+videoHTML(id,title);
  stage.hidden=false;openSlot=null;
  stage.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
 }else{
  var li=btn.closest('.track');var slot=li?li.nextElementSibling:null;
  if(slot&&slot.classList.contains('video-slot')){
   slot.innerHTML=videoHTML(id,title);slot.hidden=false;openSlot=slot;
   slot.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
  }
 }
 var close=document.querySelector('.video-close');
 if(close)close.addEventListener('click',closeVideo);
 markPlaying();
}
/* ---------- gallery lightbox ---------- */
var lightbox=document.getElementById('lightbox'),lbImg=document.getElementById('lightbox-img'),lbCap=document.getElementById('lightbox-caption');
document.querySelectorAll('[data-lightbox]').forEach(function(btn){
 btn.addEventListener('click',function(){
  lbImg.src=btn.getAttribute('data-lightbox');lbImg.alt=btn.getAttribute('data-caption')||'';
  lbCap.textContent=btn.getAttribute('data-caption')||'';
  lightbox.classList.add('open');
 });
});
function closeLB(){lightbox.classList.remove('open');}
document.getElementById('lightbox-close').addEventListener('click',closeLB);
lightbox.addEventListener('click',function(e){if(e.target===lightbox)closeLB();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeLB();closeVideo();}});
/* Eagle Fly Free já entra selecionada (pausada) no player, com capa e destaque. */
if(introIndex>=0)load(introIndex,false,'metadata');else markPlaying();
})();
/* ---------- botão voltar ao topo (abóbora) ---------- */
(function(){
 var btn=document.getElementById('back-to-top');
 if(!btn)return;
 var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function toggle(){
  var show=window.scrollY>400;
  if(show&&btn.hidden){btn.hidden=false;requestAnimationFrame(function(){btn.classList.add('show');});}
  else if(!show){btn.classList.remove('show');btn.hidden=true;}
 }
 window.addEventListener('scroll',toggle,{passive:true});
 toggle();
 btn.addEventListener('click',function(){
  window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
 });
})();
