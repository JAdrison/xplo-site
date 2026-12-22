const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function track(event,info={}) {
 const detail={event:'concierge_'+event,...info};
 if(Array.isArray(window.dataLayer)) window.dataLayer.push(detail);
 window.dispatchEvent(new CustomEvent('concierge',{detail}));
}
all('.talk').forEach(x=>x.addEventListener('click',()=>track('whatsapp',{position:x.dataset.place})));
const menuButton=$('.menu-icon'),menu=$('#menu');
function toggleMenu(state=false){menuButton.setAttribute('aria-expanded',state);menu.classList.toggle('open',state)}
menuButton.addEventListener('click',()=>{
 const showMenu=!menu.classList.contains('open');
 toggleMenu(showMenu);
 if(showMenu)menu.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('focusin',e=>{
 if(menu.classList.contains('open')&&!$('.head').contains(e.target))toggleMenu();
});
matchMedia('(min-width:768px)').addEventListener('change',()=>toggleMenu());
if(location.protocol==='file:'){
 $('.parent').href='https://www.xplo.com.br/';
 $('footer a[href="/#privacidade"]').href='https://www.xplo.com.br/#privacidade';
}
document.addEventListener('click',e=>{if(!menuButton.contains(e.target))toggleMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){toggleMenu();menuButton.focus()}});
function onScroll(){
 document.body.classList.toggle('moved',scrollY>24);
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
const box=$('.sample'),slot=$('#slot'),act=$('#act'),msg=$('#status');
const kinds=all('.places button');
const scenarios={
 pousada:{q:'Tem uma suíte de ',end:'sexta a domingo?',detail:'A Suíte Piscina já tem reserva. Veja o valor das duas noites na Jardim para a Ana.',rows:['Suítes','Piscina','Jardim','Vista Mar'],unit:'Suíte Jardim',guests:2,rate:390},
 casa:{q:'Dá pra alugar ',end:'a casa toda?',detail:'São seis pessoas de sexta a domingo. Outro grupo chega no domingo. Confira se as duas noites estão livres.',rows:['Imóvel','','Casa',''],unit:'Casa inteira',guests:6,rate:1200},
 hotel:{q:'Tem um quarto para ',end:'três pessoas?',detail:'O quarto 202 tem uma cama de casal e uma de solteiro. Veja se a Ana pode ficar lá de sexta a domingo.',rows:['Quartos','201','202','203'],unit:'Quarto 202',guests:3,rate:460}
};
let kind='pousada',state=0;
const brl=n=>'R$ '+n.toLocaleString('pt-BR');
const actions=['Consultar disponibilidade','Simular reserva direta','Recomeçar simulação'];
function paintDemo(){
 const {rate,unit,guests}=scenarios[kind];
 box.dataset.step=state;
 slot.textContent=['Ver valor','2 noites','Ana Costa'][state];
 slot.setAttribute('aria-label',(state===0?'Ver valor':actions[state])+' · '+unit);
 msg.querySelector('strong').textContent=['Pedido da Ana',unit+' disponível','Reserva direta confirmada'][state];
 msg.querySelector('small').textContent=['12 a 14 de fevereiro · '+guests+' pessoas','2 noites × '+brl(rate)+' = '+brl(rate*2),'Sinal de '+brl(rate)+' · Saldo de '+brl(rate)][state];
 act.firstChild.textContent=actions[state]+' ';
}
function advance(event){
 state=(state+1)%3;
 paintDemo();
 // Em telas baixas, mantenha o resultado e a próxima ação visíveis.
 if(event.currentTarget===slot && matchMedia('(max-width:767px)').matches){
  const delta=act.getBoundingClientRect().bottom+16-innerHeight;
  const room=slot.getBoundingClientRect().top-$('.head').getBoundingClientRect().bottom-8;
  if(delta>0 && room>0)scrollBy({top:Math.min(delta,room),behavior:reduced.matches?'instant':'smooth'});
 }
 track('simulacao',{step:state,kind});
 if(!reduced.matches){slot.animate([{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:300});msg.animate([{opacity:.25},{opacity:1}],{duration:300})}
}
act.addEventListener('click',advance);slot.addEventListener('click',advance);
// A seleção acompanha o botão ativo. As três simulações usam o mesmo intervalo de noites.
function choose(btn){
 const delta=kinds.indexOf(btn)-kinds.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 if(!delta)return;
 kind=btn.dataset.kind;state=0;
 const example=scenarios[kind];
 $('.places').style.setProperty('--step',kinds.indexOf(btn));
 kinds.forEach(k=>k.setAttribute('aria-pressed',k===btn));
 box.dataset.kind=kind;
 all('.unit').forEach((n,i)=>n.textContent=example.rows[i]);
 $('#question').firstChild.textContent='“'+example.q;
 $('#question em').textContent=example.end+'”';
 $('#scenario').textContent=example.detail;
 paintDemo();
 track('hospedagem',{kind});
 if(!reduced.matches)for(const n of [box,$('#question'),$('#scenario')])n.animate([{opacity:.4,transform:'translateX('+Math.sign(delta)*12+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
}
kinds.forEach((btn,i)=>{
 btn.onclick=()=>choose(btn);
 btn.onkeydown=e=>{
   const index={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];
   if(index===undefined)return;
   e.preventDefault();kinds[index].focus();choose(kinds[index])
 };
});
$('.hub').addEventListener('click',()=>{choose(kinds[0]);state=0;paintDemo()});
paintDemo();
const alt={inicio:'Visão geral da Pousada das Palmas com a ocupação do mês e o resumo financeiro.',depois:'Mapa do dia 12 ao dia 14 com a reserva da Ana na Suíte Jardim 105.',oferta:'Motor de reservas em beta com duas opções de quartos e seus valores.',relatorio:'Relatórios com o valor das estadias, caixa, saldo estimado e ocupação.'}
const shot=$('#screen'),tabs=all('.choices button');
tabs.forEach(tab=>{tab.onclick=()=>{
 const id=tab.dataset.screen;
 const direction=tabs.indexOf(tab)-tabs.findIndex(t=>t.getAttribute('aria-expanded')==='true');
 tabs.forEach(t=>t.setAttribute('aria-expanded',t===tab));
 shot.src='midia/'+id+'.webp'; shot.alt=alt[id];
 if(direction && !reduced.matches)shot.animate([{opacity:.6,transform:'translateX('+Math.sign(direction)*18+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
 track('tela',{name:id})
}});
const dialog=$('#media'),viewer=$('#viewer');
const filmStage=$('.film-stage'), cover=$('.film-cover');
cover.addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 const film=document.createElement('video');
 film.controls=true;
 film.playsInline=true;
 film.poster='midia/filme-capa.jpg';
 film.src=cover.href;
 film.setAttribute('aria-label','Conheça o Concierge. Demonstração com dados fictícios e narração por IA.');
 const cc=document.createElement('track');
 cc.kind='captions';cc.label='Português';cc.srclang='pt-BR';cc.src='midia/filme.vtt';cc.default=true;
 film.append(cc);
 film.addEventListener('playing',()=>track('video_iniciado',{name:'filme',position:'inicio'}),{once:true});
 film.addEventListener('ended',()=>{
  track('video_completo',{name:'filme',position:'inicio'});
  if(!document.fullscreenElement && !film.webkitDisplayingFullscreen){
   const focused=document.activeElement===film;
   filmStage.replaceChildren(cover);
   if(focused)cover.focus({preventScroll:true});
  }
 });
 film.addEventListener('error',()=>{
  const fallback=document.createElement('a');
  fallback.href=cover.href;fallback.textContent='Abrir vídeo da apresentação';
  filmStage.replaceChildren(fallback);
 });
 filmStage.replaceChildren(film);
 film.focus({preventScroll:true});
 film.play().catch(()=>{ /* Os controles nativos continuam disponíveis. */ });
});
function show(title,note,picture=false){
 filmStage.querySelector('video')?.pause();
 $('#modalTitle').textContent=title;$('#note').textContent=note;dialog.classList.toggle('pic',picture);dialog.showModal();dialog.scrollTop=0;viewer.scrollTop=0;viewer.scrollLeft=0;
}
function zoom(){
 const img=new Image();img.src=shot.src;img.alt=shot.alt;viewer.replaceChildren(img);
 show($('.choices [aria-expanded=true] span').firstChild.textContent,'Dados fictícios. Toque na imagem para aproximar.',true);
 function enlarge(){
  img.classList.toggle('big');if(img.classList.contains('big')){viewer.scrollLeft=Math.min(315,(1400-viewer.clientWidth)/2);viewer.scrollTop=90}
 }
 img.tabIndex=0;img.role='button';img.setAttribute('aria-label','Alternar ampliação da tela');img.onclick=enlarge;img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge()}}
}
$('.screen').onclick=zoom;$('#zoom').onclick=zoom;
const videos={reserva:'Do WhatsApp ao mapa de reservas',gestao:'O que entrou e o que falta receber?'};
all('button[data-video]').forEach(b=>b.onclick=()=>{
 const key=b.dataset.video;
 const video=document.createElement('video');
 video.addEventListener('error',()=>{
  if(!video.isConnected||!video.hasAttribute('src'))return;
  const download=document.createElement('a');
  download.className='button sand';
  download.href='midia/'+key+'.mp4';download.textContent='Abrir o arquivo de vídeo';
  download.target='_blank';download.rel='noopener';
  viewer.replaceChildren(download);
  $('#note').textContent='Não foi possível reproduzir neste navegador.';
 });
 video.src='midia/'+key+'.mp4';video.controls=true;video.playsInline=true;video.setAttribute('aria-label',videos[key]);
 const cc=document.createElement('track');cc.kind='captions';cc.label='Português';cc.srclang='pt-BR';cc.src='midia/'+key+'.vtt';cc.default=true;video.append(cc);
 viewer.replaceChildren(video);
 show(videos[key],'Simulação com dados fictícios e narração por IA.');
 const text=$('#mobile-caption'), mobile=matchMedia('(max-width: 767px) and (orientation:portrait)');
 const refresh=()=>{if(!video.isConnected)return; text.hidden=cc.track.mode!=='hidden'||!mobile.matches;text.textContent=cc.track.activeCues?.[0]?.text||''};
 const sizing=()=>{cc.track.mode=mobile.matches&&!document.fullscreenElement&&!video.webkitDisplayingFullscreen?'hidden':'showing';refresh()};
 cc.track.addEventListener('cuechange',refresh);cc.addEventListener('load',sizing);
 const events=new AbortController(), options={signal:events.signal};
 mobile.addEventListener('change',sizing,options);document.addEventListener('fullscreenchange',sizing,options);
 video.addEventListener('webkitbeginfullscreen',sizing);video.addEventListener('webkitendfullscreen',sizing);
 video.textTracks.addEventListener('change',refresh);
 dialog.addEventListener('close',()=>{events.abort();text.hidden=true;text.textContent=''}, {once:true});
 sizing();
 video.addEventListener('playing',()=>track('video_iniciado',{name:key}),{once:true});
 video.onended=()=>track('video_completo',{name:key});
 if(b.dataset.start)video.currentTime=Number(b.dataset.start);
 video.play().catch(()=>{});
});
$('#exit').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
dialog.onclose=()=>{const vid=viewer.querySelector('video');if(vid){vid.pause();vid.removeAttribute('src');vid.load()}viewer.replaceChildren()};
const nodeInfo={
 booking:['Booking.com','Calendário iCal','Consulte no mapa as noites reservadas na Booking.com. É preciso conectar o calendário de cada anúncio compatível. A atualização pode levar horas, então confira a última vaga no canal.','Ver no mapa','#como-funciona'],
 airbnb:['Airbnb','Calendário iCal','Quando uma reserva direta entra no Concierge, o Airbnb pode bloquear as datas ao consultar o calendário conectado. A atualização pode levar horas. A troca inclui datas, sem preços ou mensagens.','Ver no mapa','#como-funciona'],
 site:['Site próprio','Planejado','A ideia é que o hóspede consulte as datas livres e reserve pelo site da hospedagem. Hoje, a equipe consulta a agenda no Concierge e pode fechar a reserva por telefone ou WhatsApp.','Ver como funciona hoje','#como-funciona'],
 motor:['Motor de reservas','Beta na recepção','A recepção informa as datas e quantas pessoas vão se hospedar. O Concierge mostra as acomodações disponíveis durante toda a estadia e o valor total. A equipe confere os dados antes de registrar a reserva.','Ver a tela do motor','#por-dentro','oferta'],
 relatorio:['Relatórios','Ocupação e caixa','Compare o valor das estadias com o que entrou no caixa. Consulte o saldo estimado por reserva e baixe o relatório do período.','Ver a tela de relatórios','#por-dentro','relatorio'],
 ia:['Atendimento com IA','Planejado','A proposta é ajudar a equipe a responder dúvidas sobre a hospedagem e consultar a agenda durante a conversa. O atendimento automático ainda está em planejamento.','Conhecer o plano atual','#plano']
};
const info=$('#connection'),jump=info.querySelector('a');
all('[data-node]').forEach(link=>{
 link.onclick=()=>{
  const key=link.dataset.node;
  filmStage.querySelector("video")?.pause();
  const [title,status,copy,label,href,screen]=nodeInfo[key];
  $('#nodeTitle').textContent=title;
  $('#nodeStatus').textContent=status;
  $('#nodeExplanation').textContent=copy;
  jump.firstElementChild.textContent=label;
  jump.href=href;
  jump.onclick=()=>{
   info.close();
   if(screen) $('.choices [data-screen="'+screen+'"]').click();
  };
  info.showModal();
  track('recurso',{name:key});
 };
});
info.querySelector('button').onclick=()=>info.close();
info.addEventListener('click',event=>{
 if(event.target!==info)return;
 const r=info.getBoundingClientRect();
 if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)info.close();
});
