/* Tout en 0 et 1. Co-créé avec Claude Opus 5.6 */
{
const $=i=>document.getElementById(i), scene=$('scene'), zone=$('zone'), actions=$('actions'), aide=$('aide');
const NOMS={noa:'Noa',bip:'Bip'}, ETAPES=["Se mettre d'accord","Envoyer un dessin","Lire un dessin reçu","Compter avec des lampes","La règle du doublement","Les pixels et les gris","Les couleurs","Les lettres","L'octet et le poids","L'épreuve finale"];
let S={comp:'noa',mode:'seul',voix:true,faits:[],regles:{},tr:{},pret:false};
let tour=0, tr=null, dernier=null;

/* ---------- Dessins ---------- */
const IMG={noa:'jeu-noa.webp?v=1',bip:'jeu-bip.webp?v=1',cabane:'jeu-cabane.webp?v=1',chat:'jeu-chat.webp?v=1',lettre:'jeu-lettre.webp?v=1',marche:'jeu-marche.webp?v=1',perles:'jeu-perles.webp?v=1',tablette:'jeu-tablette.webp?v=1',bergerie:'jeu-bergerie.webp?v=1',mouton:'jeu-mouton.webp?v=1',batterie:'jeu-batterie.webp?v=1',braille:'jeu-braille.webp?v=1',goutte:'jeu-goutte.webp?v=1',banane:'jeu-banane.webp?v=1',clavier:'jeu-clavier.webp?v=1',stockage:'jeu-stockage.webp?v=1',coffre:'jeu-coffre.webp?v=1',fichiers:'jeu-fichiers.webp?v=1',petite:'jeu-petite.webp?v=1'};
const perso=v=>{const p=$('perso');p.hidden=!v;if(v)p.src=IMG[S.comp];};
const entier=p=>`<img src="${IMG[p]}" alt="">`;
const vue=(i,alt='')=>`<img class="vue" src="${IMG[i]}" alt="${alt}">`;
const lampe=on=>`<span class="lam ${on?'on':''}"></span>`, mini=lampe;
const B=s=>[...s.replace(/\D/g,'')].map(Number);
const CHAT=B('10001 11011 11111 10101 01110'), SAPIN=B('00100 01110 11111 00100 00100'), NOTE=B('00110 00101 00100 11100 11100');
const grille=(b,n,o={})=>`<div class="g ${o.c||''}" style="grid-template-columns:repeat(${n},1fr)" ${o.nom?`role="img" aria-label="${o.nom}"`:''}>${b.map((v,i)=>`<span class="${v?'n':''} ${o.ici===i?'ici':''} ${o.faux&&o.faux.includes(i)?'faux':''}"></span>`).join('')}</div>`;

/* ---------- Voix ---------- */
const synth=window.speechSynthesis; let voix=null;
function cherche(){ if(!synth) return; const v=synth.getVoices().filter(x=>/^fr/i.test(x.lang)); voix=v.find(x=>/amélie|audrey|aurélie|google|natural|denise/i.test(x.name))||v[0]||null; }
if(synth){ cherche(); synth.addEventListener?.('voiceschanged',cherche); }
/* ---------- Voix enregistrées, avec la voix de l'appareil en secours ---------- */
const lecteur=new Audio(), clips={}, attente={}; let jeton=0;
const phrases=t=>t.split(/(?<=[.!?…])\s+/).filter(x=>/[\p{L}\d]/u.test(x));
const cle=t=>t.toLowerCase().replace(/bitte/g,'bit').replace(/[^\p{L}\d]+/gu,' ').trim();
/* n1 : accueil et étapes 1 à 3 du narrateur, chargé dès l'ouverture ; n2 : la suite, ensuite. */
const PARTIES={"n1": 3, "n2": 8, "noa": 3, "bip": 3}; /* nombre de fichiers par voix quand elles sont découpées */
const morceau=(r,f)=>fetch(f).then(x=>x.ok?x.json():{}).catch(()=>({})).then(j=>{Object.assign(clips[r.replace(/\d/,'')]??={},j);});
const charge=r=>attente[r]??=Promise.all(PARTIES[r]?Array.from({length:PARTIES[r]},(_,i)=>morceau(r,`voix-${r}-${i+1}.json?v=1`)):[morceau(r,`voix-${r}.json`)]);
charge('n1');
/* Garde la sortie audio éveillée entre les phrases : sinon le navigateur ou l'enceinte mange le premier mot. */
let eveil=null;
const veille=()=>{try{if(!eveil){eveil=new (window.AudioContext||window.webkitAudioContext)();const o=eveil.createOscillator(),g=eveil.createGain();o.frequency.value=30;g.gain.value=.0002;o.connect(g).connect(eveil.destination);o.start();}
  if(S.voix&&!document.hidden)eveil.resume();else eveil.suspend();}catch{}};
document.addEventListener('visibilitychange',()=>{if(eveil)veille();});
const debloque=()=>{veille();lecteur.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';lecteur.play().catch(()=>{});charge('n1').then(()=>charge(S.comp==='bip'?'bip':'noa')).then(()=>charge('n2')).then(()=>charge(S.comp==='bip'?'noa':'bip'));};
const stop=()=>{jeton++;lecteur.pause();synth?.cancel();document.querySelectorAll('.lu,.lue').forEach(e=>e.classList.remove('lu','lue'));};
async function enregistre(txt,qui,pron,liste){ /* vrai si tout est lu avec les voix enregistrées */
  const r=qui==='c'?S.comp:'n', J=jeton;
  const file=[]; let pos=0; for(const p of phrases(pron||txt)){file.push({r,p,pos});pos=(pron?0:txt.indexOf(p,pos)+p.length);}
  (liste||[]).forEach(([t,el],i)=>{if(i&&i===liste.length-1&&el&&el.tagName==='BUTTON')file.push({r:'n',p:'Ou bien',el});phrases(t).forEach(p=>file.push({r:'n',p,el}));});
  const absents=()=>file.filter(f=>!clips[f.r]?.[cle(f.p)]);
  if(absents().length){ let fini=false; charge('n1').then(()=>absents().length?Promise.all([charge('n2'),r==='n'?0:charge(r)]):0).then(()=>{fini=true;});
    const t=Date.now(); while(absents().length&&!fini&&J===jeton&&Date.now()-t<12000) await new Promise(ok=>setTimeout(ok,120)); }
  if(J!==jeton)return true;
  const manque=absents(); if(manque.length){(window.MANQUE??=[]).push(...manque.map(f=>f.r+'|'+f.p));return false;}
  const mots=pron?[]:[...$('texte').querySelectorAll('span')];
  for(const f of file){ if(J!==jeton)return true; f.el?.classList.add('lue');
    await new Promise(ok=>{ lecteur.onended=lecteur.onerror=lecteur.onpause=ok; lecteur.src='data:audio/mpeg;base64,'+clips[f.r][cle(f.p)];
      if(!f.el&&mots.length) lecteur.ontimeupdate=()=>{if(J!==jeton||!lecteur.duration)return;const c=(f.pos?txt.indexOf(f.p,f.pos):txt.indexOf(f.p))+f.p.length*Math.min(.99,Math.max(0,lecteur.currentTime-.35)/Math.max(.2,lecteur.duration-.5));mots.forEach(m=>m.classList.toggle('lu',+m.dataset.i<=c&&c<=+m.dataset.i+m.textContent.length));}; else lecteur.ontimeupdate=null;
      lecteur.play().catch(ok); });
    if(J===jeton){f.el?.classList.remove('lue');mots.forEach(m=>m.classList.remove('lu'));} }
  return true;
}
function parle(txt,qui,pron,liste){
  if(vite) return; stop(); if(!S.voix||!txt) return; const J=jeton;
  setTimeout(async()=>{ if(J!==jeton)return; const l=dernier&&dernier[0]===txt?dernier[3]:liste; if(!await enregistre(txt,qui,pron,l)&&J===jeton) parleAppareil(txt,qui,pron,l); },0);
}
function parleAppareil(txt,qui,pron,liste){
  if(!synth||vite) return; synth.cancel(); document.querySelectorAll('.lu,.lue').forEach(e=>e.classList.remove('lu','lue'));
  if(!S.voix) return;
  const u=new SpeechSynthesisUtterance(pron||txt); u.lang='fr-FR'; if(voix) u.voice=voix;
  u.rate=.92; u.pitch=qui==='c'?(S.comp==='noa'?1.35:.65):1;
  if(!pron&&$('texte').textContent===txt){
    const mots=[...$('texte').querySelectorAll('span')];
    u.onboundary=e=>{ if(e.name&&e.name!=='word') return; mots.forEach(m=>m.classList.toggle('lu',+m.dataset.i<=e.charIndex&&e.charIndex<+m.dataset.i+m.textContent.length)); };
    u.onend=u.onerror=()=>mots.forEach(m=>m.classList.remove('lu'));
  }
  parleAppareil.u=[u]; synth.speak(u); if(liste) lis(liste);
}
/* Lit les réponses à la suite de la question, en entourant celle qui est lue. */
function lis(liste){
  if(!synth||vite||!S.voix) return;
  liste.forEach(([t,el],i)=>{ const u=new SpeechSynthesisUtterance((i&&i===liste.length-1&&el&&el.tagName==='BUTTON'?'Ou bien, ':'')+t); u.lang='fr-FR'; if(voix)u.voice=voix; u.rate=.92;
    if(el){u.onstart=()=>el.classList.add('lue'); u.onend=u.onerror=()=>el.classList.remove('lue');}
    parleAppareil.u.push(u); synth.speak(u); });
}
const annonce=bs=>{const l=bs.filter(b=>b.dataset.lu||b.textContent.trim()).map(b=>[(b.dataset.lu||b.textContent).trim(),b]);
  dernier[3]=l.length?l:[[T(['Touche le dessin que tu choisis.','Touchez le dessin que vous choisissez.'])]]; };
const dit=t=>{aide.innerHTML='<p></p>';aide.firstChild.textContent=t;parle(t,'n');};

/* ---------- Moteur ---------- */
const nom=()=>NOMS[S.comp];
const T=x=>(Array.isArray(x)?x[S.mode==='classe'&&x.length>1?1:0]:x).replaceAll('{c}',nom());
const vide=()=>{zone.innerHTML='';actions.innerHTML='';aide.innerHTML='';};
function dis(qui,x,o={}){
  const t=T(x); if(!o.garde) vide(); else {actions.innerHTML='';aide.innerHTML='';}
  $('portrait').hidden=qui!=='c'; $('portrait').innerHTML=qui==='c'?entier(S.comp):'';
  $('qui').textContent=qui==='c'?nom():''; $('qui').hidden=qui!=='c';
  const p=$('texte'); p.textContent=''; let i=0;
  for(const m of t.split(/(\s+)/)){ if(/\S/.test(m)){const s=document.createElement('span');s.textContent=m;s.dataset.i=i;p.append(s);} else p.append(m); i+=m.length; }
  const c=document.querySelector('.carte'); if(c.getBoundingClientRect().top<0) c.scrollIntoView({block:'start'});
  dernier=[t,qui,o.pron&&T(o.pron)]; parle(...dernier);
}
/* Une promesse abandonnée ne reprend jamais : quitter une étape l'arrête. */
const promesse=f=>{const t=tour;return new Promise(r=>f(v=>{if(t===tour)r(v);}));};
const pause=ms=>vite?Promise.resolve():promesse(r=>setTimeout(r,ms));
/* Navigation : chaque réponse est notée. « Précédent » rejoue l'étape jusqu'à l'écran d'avant,
   sans voix ni animation, et rend la réponse donnée pour qu'on puisse la changer. */
let hist=[],file=[],ancien=[],brouillons={},vite=false,courant=null,alea=0;
const copie=v=>v===undefined?null:JSON.parse(JSON.stringify(v));
function pas(f){
  if(file.length){const v=file.shift();hist.push(copie(v));return Promise.resolve(copie(v));}
  if(vite){vite=false;parle(...dernier);}
  majPrec();
  let fait=false; const t0=tour;
  return promesse(r=>f(v=>{if(fait||t0!==tour)return; fait=true; /* un double appui ne compte qu'une fois */ const k=hist.length; if(k<ancien.length&&JSON.stringify(ancien[k])!==JSON.stringify(copie(v))){ancien=[];for(const q in brouillons)if(+q>k)delete brouillons[q];} hist.push(copie(v)); r(v);}));
}
const garde=v=>{brouillons[hist.length]=copie(v);}, reprend=(v,ok)=>{const b=brouillons[hist.length];return b!=null&&ok(b)?copie(b):v;};
function joue(f){hist=[];file=[];ancien=[];brouillons={};vite=false;alea=Math.floor(Math.random()*3);courant=f;f();}
function precedent(){ if(!courant)return; if(!hist.length){if(courant!==accueil)carteVallee();return;}
  ancien=hist.concat(ancien.slice(hist.length)); file=hist.slice(0,-1); hist=[]; vite=true; courant(); }
const majPrec=()=>{$('prec').hidden=!courant||(courant===accueil&&!hist.length);};
function bouton(txt,f,c='',ou=actions){const b=document.createElement('button');b.type='button';b.className='b '+c;b.innerHTML=txt;b.onclick=()=>f(b);ou.append(b);return b;}
const suite=(t='Continuer')=>pas(r=>{bouton(t,()=>r(1),'fort');});
function indice(x,pron){ aide.innerHTML=''; bouton('Un indice',()=>{ if(tr)tr.indices++; aide.innerHTML='<p></p>'; aide.firstChild.textContent=T(x); parle(T(x),'n',pron); },'petit',aide); }
function ardoise(boutons){
  if(S.mode!=='classe') return; const n=document.createElement('div'); n.className='note';
  n.innerHTML="<p>Réfléchissez avec votre voisin ou votre voisine, puis écrivez votre réponse sur l'ardoise.</p>"; zone.prepend(n);
  boutons.forEach(b=>b.disabled=true);
  bouton('On a écrit nos réponses',()=>{boutons.forEach(b=>b.disabled=false);n.remove();},'fort',n);
}
const choix=(opts,o={})=>pas(r=>{const d=document.createElement('div');d.className=o.c||'choix';zone.append(d);
  const bs=opts.map((t,i)=>bouton(t,()=>r(i),'',d)); if(o.lu)bs.forEach((b,i)=>b.dataset.lu=o.lu[i]); annonce(bs); if(o.ardoise) ardoise(bs);});
const accord=(a,b)=>{$('accord').hidden=false;$('accord').innerHTML=`<span>${mini(true)} ${a}</span><span>${mini(false)} ${b}</span>`;};
const moi=on=>scene.classList.toggle('moi',!!on), lui=on=>scene.classList.toggle('lui',!!on);
async function envoi(){scene.classList.remove('envoi');void scene.getBoundingClientRect();scene.classList.add('envoi');await pause(850);scene.classList.remove('envoi');}
async function lumieres(b){for(const v of b.slice(0,8)){moi(v);await pause(90);}moi(0);await envoi();}
const regleLampe=(init,ard)=>pas(r=>{let on=reprend(init,x=>typeof x==='boolean');const d=document.createElement('div');d.className='ligne';zone.append(d);
  const l=document.createElement('button');l.type='button';l.className='lampion';d.append(l);
  const maj=()=>{l.innerHTML=lampe(on)+(on?'Allumée':'Éteinte');l.setAttribute('aria-pressed',on);moi(on);};
  l.onclick=()=>{on=!on;garde(on);maj();};maj(); const e=bouton('Envoyer',()=>r(on),'fort',d); if(ard)ardoise([e]);});

/* Coder un dessin case par case */
const code=(modele,n,b0=[],faux=[])=>pas(r=>{
  const N=modele.length, b=reprend([...b0],x=>x.length<=N), l=N/n; let marque=[...faux];
  const d=document.createElement('div'); zone.append(d);
  const maj=()=>{
    const i=b.length; let s='';
    for(let y=0;y<l;y++){s+=`<div><i>${y+1}</i>`;for(let x=0;x<n;x++){const k=y*n+x;s+=k<i?`<button type="button" data-k="${k}" class="${marque.includes(k)?'faux':''}" aria-label="Signal ${x+1} de la ligne ${y+1}, lampe ${b[k]?'allumée':'éteinte'}">${lampe(b[k])}</button>`:'<u></u>';}s+='</div>';}
    d.innerHTML=`<div class="deux"><div class="bloc"><h2>${S.mode==='classe'?'Votre':'Ton'} dessin</h2>${grille(modele,n,{ici:i<N?i:-1,nom:'Dessin à envoyer'})}</div><div class="bloc"><h2>${S.mode==='classe'?'Vos':'Tes'} signaux</h2><div class="sig">${s}</div></div></div>`;
    d.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const k=+e.dataset.k;b[k]=1-b[k];garde(b);marque=marque.filter(q=>q!==k);maj();d.querySelector(`[data-k="${k}"]`).focus();});
    on.hidden=off.hidden=i>=N; ret.hidden=!i||i>=N; env.hidden=i<N; if(note.hidden&&i>=N&&!b0.length) parle(note.textContent,'n'); note.hidden=i<N;
  };
  const met=v=>{if(b.length<N){b.push(v);garde(b);moi(v);maj();}};
  const on=bouton(mini(true)+' Allumée',()=>met(1)), off=bouton(mini(false)+' Éteinte',()=>met(0));
  for(const x of [on,off]) x.style.cssText='display:flex;align-items:center;gap:8px';
  const ret=bouton('Effacer le dernier signal',()=>{b.pop();garde(b);moi(0);maj();},'petit');
  const note=document.createElement('p');note.textContent=T(['Touche un signal si tu veux le changer.','Touchez un signal si vous voulez le changer.']);note.style.flexBasis='100%';actions.append(note);
  note.hidden=true; const env=bouton('Envoyer',()=>r(b),'fort'); maj();
});
/* Colorier une grille */
const colorie=(n,l,o={})=>pas(r=>{
  const b=reprend(o.init?[...o.init]:Array(n*l).fill(0),x=>x.length===n*l); let faux=o.faux||[];
  const d=document.createElement('div');d.className='deux';zone.append(d);
  if(o.bits){let s='';for(let y=0;y<l;y++)s+=`<div class="${o.ligne===y?'ici':''}"><i>${y+1}</i>${o.bits.slice(y*n,y*n+n).join('')}</div>`;d.innerHTML=`<div class="bloc"><h2>Les bits de ${nom()}</h2><div class="bits">${s}</div></div>`;}
  const g=document.createElement('div');g.className='g tap';g.style.gridTemplateColumns=`repeat(${n},1fr)`;d.append(g);
  b.forEach((_,i)=>{const e=document.createElement('button');e.type='button';const y=Math.floor(i/n),dort=o.ligne!=null&&y!==o.ligne;e.disabled=dort;
    const maj=()=>{e.className=(b[i]?'n ':'')+(faux.includes(i)?'faux ':'')+(dort?'loin':'');e.setAttribute('aria-label',`Ligne ${y+1}, case ${i%n+1}, ${b[i]?'allumée':'éteinte'}`);};
    e.onclick=()=>{b[i]=1-b[i];garde(b);faux=faux.filter(k=>k!==i);maj();};maj();g.append(e);});
  const f=bouton(o.fini||"J'ai fini",()=>{ if(o.nonVide&&!b.some(Boolean)){dit(T(['Allume au moins une case.','Allumez au moins une case.']));return;} r(b); },'fort'); if(o.ard)ardoise([f]);
});
/* Une question, deux réponses à toucher */
async function question(x,opts,bon,oui,non,images){
  dis('n',x);
  for(let k=0;;k++){ const p=await choix(opts,{c:images?'vues deuxvues':'choix',ardoise:k===0});
    if(p===bon) break; dis('n',non); }
  dis('n',oui); if(images) zone.innerHTML=`<div style="max-width:170px">${opts[bon]}</div>`; await suite();
}
const ecarts=(a,b)=>a.map((v,i)=>v===b[i]?-1:i).filter(i=>i>=0);
async function recoit(b,n){ /* le complice dessine ce qu'il reçoit */
  const d=document.createElement('div');d.className='bloc';zone.append(d);
  for(let i=1;i<=b.length;i++){d.innerHTML=`<h2>Ce que ${nom()} reçoit</h2>`+grille(b.map((v,k)=>k<i?v:0),n,{ici:i<b.length?i:-1});lui(b[i-1]);await pause(45);} lui(0);
}
async function regle(n,txt,pron){
  S.regles[n]=txt; $('accord').hidden=true; dis('n',['Cette règle entre dans ton carnet.','Cette règle entre dans votre carnet.'],{pron:(S.mode==='classe'?'Cette règle entre dans votre carnet. ':'Cette règle entre dans ton carnet. ')+(pron||txt)});
  zone.innerHTML='<div class="regle"><b></b><span></span></div>'; zone.querySelector('b').textContent=ETAPES[n-1]; zone.querySelector('span').textContent=txt; await suite();
}
async function objet(txt,svg,pron){ dis('n',txt,{pron}); zone.innerHTML=`<div class="objet">${svg}</div>`; await suite(); }
function debut(n){ tour++; document.body.classList.add('jeu'); vide(); $('accord').hidden=true; scene.classList.remove('moi','lui','envoi'); perso(1);
  $('pas').hidden=false; $('pas').innerHTML=`Étape ${n} sur 10<span> · ${ETAPES[n-1]}</span>`; $('bcarte').hidden=$('bcarnet').hidden=false;
  if(!vite||!S.tr[n]) S.tr[n]={t0:Date.now(),indices:0,essais:0,premier:null,duree:null}; tr=S.tr[n]; }
function fini(n){ tr.duree=Date.now()-tr.t0; if(!S.faits.includes(n))S.faits.push(n); carteVallee(); }

const REGLES=["Une lampe a deux états, allumée ou éteinte. Un code ne marche que si les deux ont choisi le même sens.","Une image est une grille de cases. Chaque case devient un signal. On envoie toujours les cases dans le même ordre.","Pour lire un code, on utilise le même sens et le même ordre que la personne qui l'a écrit. 1 et 0 s'appellent des bits.","Les lampes valent 1, 2, 4 et 8. Chaque valeur est le double de la précédente. On additionne les valeurs des lampes allumées.","Chaque lampe ajoutée double le nombre de messages possibles : 2, 4, 8, 16, et ainsi de suite.","Une photo est une grille de pixels. Plus on met de bits par pixel, plus on a de nuances : 1 bit pour 2 nuances, 2 bits pour 4, 3 bits pour 8.","Un pixel de couleur est fait de trois lumières, rouge, verte et bleue. Il faut trois grilles, donc trois fois plus de bits qu'en noir et blanc.","Une table commune donne un nombre à chaque lettre. Avec 8 bits, on a 256 signes possibles. Un é ou un emoji demande plusieurs paquets.","Un bit est une lampe. Un octet est un paquet de 8 bits et mesure le poids d'un fichier. 1 Ko vaut 1000 octets, 1 Mo vaut 1000 Ko et 1 Go vaut 1000 Mo.","Les mêmes bits peuvent être un nombre, une lettre, une image ou un son. La règle de lecture décide. Sur un ordinateur, la fin du nom du fichier indique cette règle."];
/* ---------- Étape 1 ---------- */
async function etape1(){
  debut(1); lui(1);
  dis('c','Coucou ! Demain, on se voit à la cabane ? Réponds-moi avec ta lampe.'); zone.innerHTML=vue('cabane','La cabane dans un arbre'); await suite(); lui(0);
  dis('n',["Tu veux répondre oui. Touche ta lampe pour l'allumer ou l'éteindre, puis envoie.","Vous voulez répondre oui. Touchez la lampe pour l'allumer ou l'éteindre, puis envoyez."]);
  const e=await regleLampe(false); await envoi();
  dis('c',(e?'Ta lampe est allumée. Mais allumée,':'Ta lampe est éteinte. Mais éteinte,')+" ça veut dire oui ou non ? On ne s'est jamais mis d'accord. Je pense que ça veut dire non, alors je reste chez moi demain."); await suite();
  dis('n',"Avant d'envoyer, il faut choisir ensemble ce que veut dire une lampe allumée. Pour nous deux, une lampe allumée veut dire…");
  const conv=await choix(['oui','non'])===0; accord(conv?'veut dire oui':'veut dire non',conv?'veut dire non':'veut dire oui');
  dis('n',["Si tu allumes ta lampe maintenant, que va comprendre {c} ?","Si vous allumez votre lampe maintenant, que va comprendre {c} ?"]);
  const p=await choix(['oui','non'],{ardoise:1}); const sens=conv?'oui':'non';
  dis('n',((p===0)===conv?"C'est bien ça.":'Regarde ce qui est noté sous le texte.')+` Pour nous deux, une lampe allumée veut dire ${sens}.`); await suite();
  let init=!conv;
  dis('n',['Tu veux toujours répondre oui à {c}. Règle ta lampe, puis envoie.','Vous voulez toujours répondre oui à {c}. Réglez la lampe, puis envoyez.']);
  for(;;){ indice(['Regarde ce que vous avez choisi ensemble pour une lampe allumée.','Regardez ce que vous avez choisi ensemble pour une lampe allumée.']);
    const x=await regleLampe(init); tr.essais++; await envoi(); if(x===conv) break;
    dis('c',`J'ai vu ta lampe ${x?'allumée':'éteinte'}, alors j'ai compris non et je reste chez moi. Tu voulais dire oui ?`); init=x; }
  dis('c',"J'ai compris oui. À demain à la cabane !"); await suite();
  await question('Pourquoi est-ce que ça a marché cette fois ?',["On s'est mis d'accord avant.",'La lampe éclaire plus fort.'],0,
    "Oui. {c} et toi, vous donnez maintenant le même sens à la lampe.".replace('{c} et toi, vous donnez',S.mode==='classe'?'{c} et la classe donnent':'{c} et toi, vous donnez'),"La lampe éclaire comme avant. Qu'est-ce qui a changé depuis le premier message ?");
  dis('c',"Il pleut chez moi. Est-ce qu'il pleut aussi chez toi ?"); await suite();
  dis('n',['Chez toi, il fait beau. Réponds avec ta lampe.','Chez vous, il fait beau. Répondez avec la lampe.']); init=conv;
  for(let k=0;;k++){ const x=await regleLampe(init,k===0); if(k===0)tr.premier??=x!==conv; await envoi(); if(x!==conv) break;
    dis('c',`J'ai vu ta lampe ${x?'allumée':'éteinte'}, alors j'ai compris oui. Je croyais qu'il pleuvait aussi chez toi. Tu voulais dire non ?`); init=x; }
  dis('c',"J'ai compris non. Tu as de la chance, moi je sors avec mes bottes."); await suite(); moi(0);
  await regle(1,'Une lampe a deux états, allumée ou éteinte. Un code ne marche que si les deux ont choisi le même sens.');
  await objet(["Regarde le bouton marche et arrêt d'une tablette ou d'un ordinateur. Son dessin est fait d'un 1, le trait, et d'un 0, le rond.","Regardez le bouton marche et arrêt d'une tablette ou d'un ordinateur. Son dessin est fait d'un 1, le trait, et d'un 0, le rond."],
    vue('marche','Le symbole marche et arrêt en papier découpé'),
    "Le bouton marche et arrêt d'une tablette ou d'un ordinateur a un dessin fait d'un un, le trait, et d'un zéro, le rond.");
  dis('c',"Maintenant, on peut se répondre oui ou non. Demain, j'aimerais voir un dessin."); await suite('Revenir à la carte'); fini(1);
}

/* ---------- Étape 2 ---------- */
async function boucle(modele,n,phrase,o){ /* coder, envoyer, comparer, corriger */
  let b=[],faux=[],ratés=0,juste1=null;
  dis('n',phrase); if(o.ard)ardoise([]);
  for(;;){
    if(o.indice) indice(o.indice);
    b=await code(modele,n,b,faux); moi(0); tr.essais++;
    if(o.predire&&juste1===null){
      const autres=[b.map(v=>1-v), b.map((_,i)=>b[(modele.length/n-1-Math.floor(i/n))*n+i%n])];
      if(!ecarts(autres[1],b).length) autres[1]=b.map((v,i)=>i%n===0?1-v:v);
      const pos=alea, l=[...autres]; l.splice(pos,0,b);
      dis('n',["Avant d'envoyer, regarde tes signaux. Quel dessin va recevoir {c} ?","Avant d'envoyer, regardez vos signaux. Quel dessin va recevoir {c} ?"]);
      const s=document.createElement('div'); s.className='sig'; s.style.marginBottom='16px';
      for(let y=0;y<modele.length/n;y++) s.innerHTML+=`<div><i>${y+1}</i>${b.slice(y*n,y*n+n).map(v=>`<u style="box-shadow:none">${lampe(v)}</u>`).join('')}</div>`; zone.append(s);
      const p=await choix(l.map((g,i)=>`${grille(g,n,{nom:'Dessin '+'ABC'[i]})}`),{ardoise:1,c:'vues'});
      dis('n',p===pos?["C'est aussi ce que montrent tes signaux. Regarde ce que {c} reçoit.","C'est aussi ce que montrent vos signaux. Regardez ce que {c} reçoit."]:["{c} allume une case pour chaque lampe allumée. Regarde ce que cela donne.","{c} allume une case pour chaque lampe allumée. Regardez ce que cela donne."]);
    } else dis('n','{c} suit les signaux, case par case.');
    await lumieres(b); await recoit(b,n); faux=ecarts(b,modele); if(juste1===null) juste1=!faux.length;
    if(!faux.length){ await suite(); return juste1; }
    ratés++; const y=Math.floor(faux[0]/n);
    await suite();
    if(ratés===2&&o.petit){
      dis('n',[`Essayons avec une seule ligne de cinq cases, la ligne ${y+1}.`,`Essayons avec une seule ligne de cinq cases, la ligne ${y+1}.`]);
      let L=[],f=[]; for(;;){ L=await code(modele.slice(y*n,y*n+n),n,L,f); f=ecarts(L,modele.slice(y*n,y*n+n)); if(!f.length)break; dis('n','Une case jaune demande une lampe allumée. Compare les signaux entourés avec le dessin.'); }
      b=[...b.slice(0,y*n),...L,...b.slice(y*n+n)]; faux=ecarts(b,modele);
      dis('n',faux.length?['Cette ligne est juste. Corrige maintenant les autres signaux entourés.','Cette ligne est juste. Corrigez maintenant les autres signaux entourés.']:['Cette ligne est juste. Renvoie le dessin entier.','Cette ligne est juste. Renvoyez le dessin entier.']);
    } else dis('c',`J'ai suivi tes signaux, case par case, et le dessin n'est pas pareil que le tien. Regarde la ligne ${y+1}.`);
  }
}
async function etape2(){
  debut(2);
  dis('c',"J'aimerais voir ton chat. Tu peux m'envoyer son dessin avec ta lampe ?"); zone.innerHTML=vue('chat',"Un chat noir sur le rebord d'une fenêtre"); await suite();
  dis('n',"Pour un dessin, mettons-nous d'accord. Une lampe allumée, c'est une case jaune. Une lampe éteinte, c'est une case noire."); accord('case jaune','case noire'); await suite();
  await boucle(CHAT,5,['Voici ton dessin. Regarde la case entourée et choisis ta lampe, allumée ou éteinte. On avance ligne par ligne, depuis le haut à gauche.','Voici votre dessin. Regardez la case entourée et choisissez la lampe, allumée ou éteinte. On avance ligne par ligne, depuis le haut à gauche.'],
    {predire:1,petit:1,indice:["Lis ton dessin ligne par ligne. Une case jaune, c'est une lampe allumée.","Lisez votre dessin ligne par ligne. Une case jaune, c'est une lampe allumée."]});
  dis('c','Ton chat est arrivé, avec ses deux oreilles.'); zone.innerHTML=grille(CHAT,5,{nom:'Le chat'}); await suite();
  await question(['Imagine que tu envoies les cases dans un autre ordre, sans prévenir {c}. Quel dessin va arriver ?','Imaginez que vous envoyez les cases dans un autre ordre, sans prévenir {c}. Quel dessin va arriver ?'],
    [grille(CHAT,5,{nom:'Le chat'}),grille(CHAT.map((_,i)=>CHAT[i%5*5+Math.floor(i/5)]),5,{nom:'Un dessin tout mélangé'})],1,
    "Oui, le dessin arrive mélangé. {c} range les cases dans l'ordre habituel, ligne par ligne.","{c} range les cases ligne par ligne, comme d'habitude. Si l'ordre change, est-ce que le chat reste entier ?",true);
  dis('n',['Dessine ce que tu veux dans cette petite grille. Ensuite, tu enverras ton dessin.','Dessinez ce que vous voulez dans cette petite grille. Ensuite, vous enverrez votre dessin.']);
  const mien=await colorie(4,4,{nonVide:1});
  const net=await boucle(mien,4,['Envoie maintenant ton dessin à {c}, case par case.','Envoyez maintenant votre dessin à {c}, case par case.'],{}); tr.premier??=net;
  dis('c',"Je l'ai reçu en entier, je l'accroche dans ma chambre."); zone.innerHTML=grille(mien,4,{nom:'Le dessin reçu'}); await suite();
  await regle(2,'Une image est une grille de cases. Chaque case devient un signal. On envoie toujours les cases dans le même ordre.');
  await objet(['Les perles à repasser marchent comme ta grille. Chaque perle est une case, et le modèle se lit ligne par ligne.','Les perles à repasser marchent comme votre grille. Chaque perle est une case, et le modèle se lit ligne par ligne.'],
    vue('perles',"Une tête d'animal en perles à repasser, posées sur une plaque"));
  dis('c',"Demain, c'est moi qui t'envoie un dessin. Tu devras deviner ce que c'est."); await suite('Revenir à la carte'); fini(2);
}

/* ---------- Étape 3 ---------- */
const QR='1111111011110110001111111,1000001000011110001000001,1011101001010110101011101,1011101000110100101011101,1011101000111110101011101,1000001001010110001000001,1111111010101010101111111,0000000011001110000000000,1101101001001011101000001,0110110000100011000111100,0010101011001001111011001,1001110110000011101001111,1010001001100011111101011,1100110010101111100111000,1101001100100101101110101,1000100110101010101101111,1011011000011111111111111,0000000011110000100011011,1111111001001110101010101,1000001000010100100011000,1011101010010101111111011,1011101010101111111000111,1011101000010101010110011,1000001011111100000101111,1111111011011100111101001'.split(',');
async function etape3(){
  debut(3); lui(1);
  dis('c',"Ce soir, je t'envoie un dessin. Je ne te dis pas ce que c'est."); zone.innerHTML=vue('lettre',"Une enveloppe ouverte à côté d'une lanterne allumée"); await suite(); lui(0);
  dis('n',"Écrire allumé et éteint, c'est long. Écrivons 1 pour allumé et 0 pour éteint. Chaque 0 ou 1 s'appelle un bit.",{pron:"Écrire allumé et éteint, c'est long. Écrivons un pour allumé, et zéro pour éteint. Chaque zéro ou un s'appelle un bitte."});
  accord('1, case jaune','0, case noire'); await suite();
  let b=Array(25).fill(0),faux=[],r=0;
  dis('n',['Commence par la première ligne de bits. Le premier bit donne la première case, le deuxième bit la deuxième case, et ainsi de suite. Touche une case pour l\'allumer.','Commencez par la première ligne de bits. Le premier bit donne la première case, le deuxième bit la deuxième case, et ainsi de suite. Touchez une case pour l\'allumer.'],{pron:['Commence par la première ligne de bittes. Le premier bitte donne la première case, le deuxième bitte la deuxième case, et ainsi de suite. Touche une case pour l\'allumer.','Commencez par la première ligne de bittes. Le premier bitte donne la première case, le deuxième bitte la deuxième case, et ainsi de suite. Touchez une case pour l\'allumer.']});
  for(;;){ b=await colorie(5,5,{bits:SAPIN,ligne:0,init:b,faux,fini:'Vérifier la ligne'}); tr.essais++; faux=ecarts(b,SAPIN).filter(i=>i<5); if(!faux.length)break;
    r++; dis('n',r<2?'La case qui clignote ne correspond pas à son bit. Un 1 donne une case jaune.':'Faisons la première ligne ensemble : 0, 0, 1, 0, 0. Seule la case du milieu est jaune.',{pron:r<2?'La case qui clignote ne correspond pas à son bitte. Un un donne une case jaune.':'Faisons la première ligne ensemble. Zéro, zéro, un, zéro, zéro. Seule la case du milieu est jaune.'}); }
  dis('n',["Après la première ligne, que va montrer le dessin, d'après toi ?","Après la première ligne, que va montrer le dessin, d'après vous ?"]);
  const p=await choix(['un sapin','une maison','un bateau'],{ardoise:1});
  dis('n',["Pour le savoir, allume les cases des autres lignes d'après les bits.","Pour le savoir, allumez les cases des autres lignes d'après les bits."],{pron:["Pour le savoir, allume les cases des autres lignes d'après les bittes.","Pour le savoir, allumez les cases des autres lignes d'après les bittes."]}); faux=[]; r=0;
  for(;;){ indice(['Lis une ligne de bits à la fois, de gauche à droite, comme une ligne de la grille.','Lisez une ligne de bits à la fois, de gauche à droite, comme une ligne de la grille.'],'Une ligne de bittes à la fois, de gauche à droite, comme une ligne de la grille.');
    b=await colorie(5,5,{bits:SAPIN,init:b,faux}); tr.essais++; faux=ecarts(b,SAPIN); if(!faux.length)break;
    dis('c',`Ton dessin et le mien ne sont pas pareils. Les cases différentes clignotent. Relis la ligne ${Math.floor(faux[0]/5)+1}.`); }
  dis('c',(p===0?"Oui, c'est un sapin, comme tu l'avais prévu.":"C'est un sapin. Avec une seule ligne, on ne pouvait pas encore le savoir.")+' Tu as lu mes bits dans le bon ordre.',{pron:"C'est un sapin. Tu as lu mes bittes dans le bon ordre."}); zone.innerHTML=grille(SAPIN,5,{nom:'Un sapin'}); await suite();
  $('accord').hidden=true;
  await question(['Imagine que tu te trompes de sens, avec 1 pour une case noire. Quel dessin vas-tu obtenir ?','Imaginez que vous vous trompez de sens, avec 1 pour une case noire. Quel dessin allez-vous obtenir ?'],
    [grille(SAPIN.map(v=>1-v),5,{nom:'Un sapin noir sur fond jaune'}),grille(SAPIN,5,{nom:'Un sapin jaune sur fond noir'})],0,
    "Oui, les cases jaunes et noires sont échangées. Il faut lire avec le même sens que {c}.",["Avec ce sens, chaque 1 donne une case noire. Regarde la première ligne : 0, 0, 1, 0, 0.","Avec ce sens, chaque 1 donne une case noire. Regardez la première ligne : 0, 0, 1, 0, 0."],true);
  $('accord').hidden=false;
  dis('n',['Voici un deuxième dessin de {c}. Lis-le sans aide.','Voici un deuxième dessin de {c}. Lisez-le sans aide.']); faux=[]; b=null;
  for(let k=0;;k++){ b=await colorie(5,5,{bits:NOTE,init:b,faux,ard:k===0}); faux=ecarts(b,NOTE); if(k===0)tr.premier??=!faux.length; if(!faux.length)break;
    dis('c',`Ton dessin et le mien ne sont pas pareils. Les cases différentes clignotent. Relis la ligne ${Math.floor(faux[0]/5)+1}.`); }
  dis('c',"C'est une note de musique. J'aime chanter le soir, quand la vallée est calme."); zone.innerHTML=grille(NOTE,5,{nom:'Une note de musique'}); await suite();
  await regle(3,"Pour lire un code, on utilise le même sens et le même ordre que la personne qui l'a écrit. 1 et 0 s'appellent des bits.","Pour lire un code, on utilise le même sens et le même ordre que la personne qui l'a écrit. Un et zéro s'appellent des bittes.");
  await objet("Le QR code est un dessin de cases noires et blanches. Le téléphone le lit case par case, avec des règles convenues à l'avance.",
    `<svg viewBox="-3 -3 31 31" shape-rendering="crispEdges" role="img" aria-label="Un QR code"><rect x="-3" y="-3" width="31" height="31" fill="#fff"/><path fill="#1c1528" d="${QR.map((l,y)=>[...l].map((c,x)=>c==='1'?`M${x} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg><p style="flex:1 1 220px">${T(['Celui-ci contient un message de {c}. Tu peux le lire avec un téléphone.','Celui-ci contient un message de {c}. Vous pouvez le lire avec un téléphone.'])}</p>`,"Le cu erre code est un dessin de cases noires et blanches. Le téléphone le lit case par case, avec des règles convenues à l'avance. "+T(['Celui-ci contient un message de {c}. Tu peux le lire avec un téléphone.','Celui-ci contient un message de {c}. Vous pouvez le lire avec un téléphone.']));
  dis('c','Tu sais maintenant envoyer et lire un dessin. La suite demande plus de lampes.'); await suite('Revenir à la carte'); fini(3);
}

/* ---------- Outils des étapes 4 à 10 ---------- */
const lus=c=>[...c].map(x=>x==='1'?'un':'zéro').join(' ');
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const ajoute=h=>{const d=document.createElement('div');d.innerHTML=h;zone.append(d);return d;};
async function Q(o){
  for(let k=0;;k++){
    if(k===0||o.avant){ if(k===0)dis('n',o.x,{pron:o.pron}); if(o.avant)ajoute(o.avant); }
    const p=await choix(o.opts,{c:o.c,lu:o.lu,ardoise:k===0});
    if(o.premier&&k===0) tr.premier??=p===o.bon;
    if(p===o.bon) break; dis('n',typeof o.non==='function'?o.non(p):o.non);
  }
  dis('n',o.oui,{pron:o.ouiPron}); if(o.apres)ajoute(o.apres); await suite();
}
const rangee=(vals,o={})=>pas(r=>{
  const b=reprend(o.init?[...o.init]:vals.map(()=>0),x=>x.length===vals.length), d=document.createElement('div'); d.className='rangee'+(vals.length>4?' huit':''); zone.append(d);
  vals.forEach((v,i)=>{const e=document.createElement('button');e.type='button';const maj=()=>{e.innerHTML=(o.sansValeur?'':`<span>${v}</span>`)+lampe(b[i])+(o.bits?`<span>${b[i]}</span>`:'');e.setAttribute('aria-pressed',!!b[i]);e.setAttribute('aria-label',`Lampe ${o.sansValeur?i+1:'qui vaut '+v}, ${b[i]?'allumée':'éteinte'}`);};
    e.onclick=()=>{b[i]=1-b[i];garde(b);moi(b[i]);maj();};maj();d.append(e);});
  const f=bouton(o.fini||'Envoyer',()=>r(b),'fort'); if(o.ard)ardoise([f]);
});
const moutons=n=>`<div class="moutons" role="img" aria-label="${n} mouton${n>1?'s':''}">${`<img src="${IMG.mouton}" alt="">`.repeat(n)}</div>`;
const compte=(b,vals)=>{const on=vals.filter((_,i)=>b[i]),s=on.reduce((a,v)=>a+v,0);return [s,!on.length?"Aucune lampe n'est allumée, alors je compte 0.":on.length===1?`Ta lampe ${s} est allumée, alors je compte ${s}.`:`Tes lampes ${liste(on)} sont allumées. ${liste(on)} font ${s}.`];};
const combos=(n,neuf)=>`<div class="combos">${Array.from({length:2**n},(_,k)=>`<span class="m ${neuf&&k>=2**(n-1)?'neuf':''}">${[...k.toString(2).padStart(n,'0')].map(x=>lampe(+x)).join('')}</span>`).join('')}</div>`;
const grilleC=(cols,n,o={})=>`<div class="gc" style="grid-template-columns:repeat(${n},1fr);${o.w?`--w:${o.w}`:''}" ${o.nom?`role="img" aria-label="${o.nom}"`:''}>${cols.map((c,i)=>`<span style="background:${c}" class="${o.ici===i?'ici':''} ${o.faux&&o.faux.includes(i)?'faux':''}"></span>`).join('')}</div>`;
async function recoitC(cols,n){const d=ajoute('');for(let i=1;i<=cols.length;i++){d.innerHTML=`<div class="bloc"><h2>Ce que ${nom()} reçoit</h2>${grilleC(cols.map((c,k)=>k<i?c:'#fffdf9'),n)}</div>`;lui(i%2);await pause(90);}lui(0);}

/* ---------- Étape 4 : compter ---------- */
const V4=[8,4,2,1];
async function envoieNombre(cible,o={}){
  let init=null,ratés=0,juste=null,x=o.x;
  for(;;){
    dis('n',x); ajoute(moutons(cible)); indice(['Commence par la plus grande lampe qui ne dépasse pas ton nombre.','Commencez par la plus grande lampe qui ne dépasse pas votre nombre.']);
    const b=await rangee(V4,{init,ard:o.ard&&juste===null}); tr.essais++; init=b; const [s,txt]=compte(b,V4);
    if(o.predire&&juste===null){
      const nb=b.filter(Boolean).length, l=[...new Set([nb,s,s+2])].sort((a,z)=>a-z), bon=l.indexOf(s);
      dis('n',["Avant d'envoyer, regarde tes lampes. Combien de moutons va compter {c} ?","Avant d'envoyer, regardez vos lampes. Combien de moutons va compter {c} ?"]);
      ajoute(`<div class="pastilles">${V4.map((v,i)=>`<span>${v} ${lampe(b[i])}</span>`).join('')}</div><br>`);
      const p=await choix(l.map(String),{ardoise:1});
      dis('n',p===bon?'{c} compte la même chose. Voici les moutons.':'{c} additionne les valeurs des lampes allumées. Voici les moutons.');
    } else dis('n','{c} regarde les lampes et additionne leurs valeurs.');
    await envoi(); if(juste===null)juste=s===cible;
    const e=Math.abs(s-cible), m=e>1?'moutons':'mouton';
    dis('c',txt+' '+(e===0?'Le compte est bon.':s>cible?`Il y a ${e} ${m} de trop dans l'enclos.`:`Il manque ${e} ${m} dans l'enclos.`)); ajoute(moutons(s)); await suite();
    if(!e) return juste; ratés++;
    if(ratés===2&&!o.petit){ await envoieNombre(2,{petit:1,x:['Essaie avec 2 moutons. Cherche la lampe qui vaut 2.','Essayez avec 2 moutons. Cherchez la lampe qui vaut 2.']}); init=null; }
    x=[`Il y a ${cible} moutons. Change les lampes, puis envoie de nouveau.`,`Il y a ${cible} moutons. Changez les lampes, puis envoyez de nouveau.`];
  }
}
async function etape4(){
  debut(4);
  dis('c',"Ce soir, des moutons rentrent à la bergerie. J'aimerais savoir combien. Avec une seule lampe, tu ne peux envoyer que 0 ou 1.",{pron:"Ce soir, des moutons rentrent à la bergerie. J'aimerais savoir combien. Avec une seule lampe, tu ne peux envoyer que zéro ou un."}); ajoute(vue('bergerie','Des moutons rentrent dans une bergerie éclairée')); await suite();
  await envoieNombre(5,{predire:1,x:['Voici quatre lampes. Chaque lampe allumée ajoute la valeur écrite au-dessus. Il y a 5 moutons. Allume les lampes pour envoyer 5.','Voici quatre lampes. Chaque lampe allumée ajoute la valeur écrite au-dessus. Il y a 5 moutons. Allumez les lampes pour envoyer 5.']});
  await Q({x:'Les lampes valent 1, 2, 4 et 8. On en ajoute une plus grande. Combien vaut-elle ?',opts:['9','16'],bon:1,oui:'Oui, 16. Chaque lampe vaut le double de la précédente.',non:'De 1 à 2, de 2 à 4, puis de 4 à 8, que se passe-t-il à chaque fois ?'});
  const j=await envoieNombre(13,{ard:1,x:['Maintenant, 13 moutons sont rentrés. Envoie 13.','Maintenant, 13 moutons sont rentrés. Envoyez 13.']}); tr.premier??=j;
  await regle(4,REGLES[3]);
  await objet(['Ton téléphone garde le pourcentage de sa batterie avec des bits, de la même manière.','Votre téléphone garde le pourcentage de sa batterie avec des bits, de la même manière.'],vue('batterie',"Un téléphone en papier qui montre sa batterie"),"Un téléphone garde le pourcentage de sa batterie avec des bittes, de la même manière.");
  dis('c',"Avec quatre lampes, on compte jusqu'à 15. Combien de messages différents peut-on envoyer avec des lampes ? On le cherche demain."); await suite('Revenir à la carte'); fini(4);
}

/* ---------- Étape 5 : le doublement ---------- */
const collecte=()=>pas(r=>{
  const notes=reprend([],Array.isArray), b=[0,0], d=ajoute('<div class="rangee"></div><p style="margin-top:14px;font-weight:600"></p><div class="combos"></div>'), [R,P,C]=d.children;
  const maj=()=>{R.innerHTML='';b.forEach((v,i)=>{const e=document.createElement('button');e.type='button';e.innerHTML=lampe(v)+(v?'Allumée':'Éteinte');e.setAttribute('aria-pressed',!!v);e.onclick=()=>{b[i]=1-b[i];maj();};R.append(e);});
    P.textContent=`Messages notés : ${notes.length}`; C.innerHTML=notes.map(m=>`<span class="m">${[...m].map(x=>lampe(+x)).join('')}</span>`).join('');};
  bouton('Noter ce message',()=>{const m=b.join('');if(notes.includes(m)){dit(T(['Ce message est déjà noté. Change une lampe.','Ce message est déjà noté. Changez une lampe.']));return;}notes.push(m);garde(notes);aide.innerHTML='';maj();},'fort');
  bouton("J'ai tout trouvé",()=>{if(notes.length<4)dit(T(["Il en manque encore. Essaie de changer une seule lampe à la fois.","Il en manque encore. Essayez de changer une seule lampe à la fois."]));else r(notes);}); maj();
});
async function etape5(){
  debut(5);
  dis('c',"J'aimerais t'envoyer plus de messages différents. Avec une lampe, il y en a deux, allumée ou éteinte. Et avec deux lampes ?"); ajoute(combos(1)); await suite();
  dis('n',['Trouve tous les messages différents avec deux lampes. Règle les lampes, puis note chaque message.','Trouvez tous les messages différents avec deux lampes. Réglez les lampes, puis notez chaque message.']); await collecte();
  dis('n','Il y a quatre messages différents avec deux lampes.'); ajoute(combos(2)); await suite();
  await Q({x:'Et avec trois lampes, combien de messages différents ?',opts:['6','8','9'],bon:1,avant:combos(2),apres:combos(3,1),
    oui:'Oui, huit. On retrouve les quatre messages avec la nouvelle lampe éteinte, puis les mêmes quatre avec la nouvelle lampe allumée.',
    non:['Prends les quatre messages. Ajoute devant une lampe éteinte. Recommence avec une lampe allumée. Combien cela en fait-il ?','Prenez les quatre messages. Ajoutez devant une lampe éteinte. Recommencez avec une lampe allumée. Combien cela en fait-il ?']});
  await Q({x:'Avec trois lampes, on a 8 messages. Et avec une lampe de plus ?',opts:['9','16'],bon:1,oui:'Oui, 16. Une lampe de plus double le nombre de messages.',non:'Chaque message existe avec la nouvelle lampe éteinte, et aussi avec la nouvelle lampe allumée.'});
  await Q({premier:1,x:'Combien de messages différents peut-on envoyer avec six lampes ?',opts:['12','36','64'],bon:2,oui:'Oui, 64. On double à chaque lampe : 2, 4, 8, 16, 32, puis 64.',non:'Avec quatre lampes, on a 16 messages. On double pour la cinquième lampe, puis encore pour la sixième.'});
  await regle(5,REGLES[4]);
  await objet('Le braille a six points, en relief ou plats. Avec six points, on trouve 64 combinaisons, en comptant la case vide. Les personnes aveugles les lisent du bout des doigts.',vue('braille','Un doigt touche les points en relief du braille'));
  dis('c',"Je voudrais t'envoyer une vraie photo, avec du gris. Il nous faudra plus d'une lampe par case."); await suite('Revenir à la carte'); fini(5);
}

/* ---------- Étape 6 : pixels et gris ---------- */
const GRIS=['#17121a','#6a626c','#b9b1b9','#ffffff'], NGRIS=['noir','gris foncé','gris clair','blanc'], CG=['00','01','10','11'];
const tableGris=()=>{$('accord').hidden=false;$('accord').innerHTML=CG.map((c,i)=>`<span><i style="width:24px;height:24px;border-radius:5px;border:2px solid #7d6577;background:${GRIS[i]}"></i>${c}</span>`).join('');};
const loupe=()=>pas(r=>{
  const c=document.createElement('canvas');c.className='photo';c.width=420;c.height=280;zone.append(c);const x=c.getContext('2d'),im=new Image();let z=0;
  const niveaux=[420,200,100,48].map(w=>[w,218-w/2,142-w/3]);
  const p=document.createElement('canvas');p.width=105;p.height=70;
  const maj=()=>{x.imageSmoothingEnabled=false;x.filter='grayscale(1)';if(!z){x.imageSmoothingEnabled=true;x.drawImage(im,0,0,420,280);return;}
    p.getContext('2d').drawImage(im,0,0,105,70);const [w,X,Y]=niveaux[z],k=w/4;x.fillRect(0,0,420,280);x.drawImage(p,X/4,Y/4,k,k*2/3,0,0,420,280);
    if(z===3){x.filter='none';x.strokeStyle='#7d657799';x.lineWidth=1;for(let q=0;q<=12;q++){x.strokeRect(q*35-.5,-1,35,282);x.strokeRect(-1,q*35-.5,422,35);}}};
  im.onload=maj;im.src=IMG.cabane;
  const b=bouton('Approcher la loupe',()=>{if(z>2)return;z++;maj();if(z===3){dis('n',"De tout près, la photo est une grille de petits carrés. Chaque carré s'appelle un pixel.",{garde:1});bouton('Continuer',()=>r(1),'fort');}},'fort');
});
const codePaquets=(modele,n,b0=[],faux=[])=>pas(r=>{
  const N=modele.length,b=reprend([...b0],x=>x.length<=N);let marque=[...faux];const d=ajoute('');
  const maj=()=>{const i=b.length;d.innerHTML=`<div class="deux"><div class="bloc"><h2>L'image de ${nom()}</h2>${grilleC(modele.map(v=>GRIS[v]),n,{ici:i<N?i:-1,nom:'Image à coder'})}</div><div class="bloc"><h2>Les paquets</h2><div class="gc" style="grid-template-columns:repeat(${n},1fr)">${modele.map((_,k)=>k<i?`<button type="button" data-k="${k}" class="${marque.includes(k)?'faux':''}" aria-label="Paquet ${k+1}, ${CG[b[k]]}">${CG[b[k]]}</button>`:'<span></span>').join('')}</div></div></div>`;
    d.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const k=+e.dataset.k;b[k]=(b[k]+1)%4;garde(b);marque=marque.filter(q=>q!==k);maj();});
    bs.forEach(e=>e.hidden=i>=N);ret.hidden=!i||i>=N;note.hidden=env.hidden=i<N;};
  const bs=CG.map((c,v)=>bouton(c,()=>{if(b.length<N){b.push(v);garde(b);maj();}})); const ret=bouton('Effacer le dernier paquet',()=>{b.pop();garde(b);maj();},'petit');
  const note=document.createElement('p');note.textContent=T(['Touche un paquet si tu veux le changer.','Touchez un paquet si vous voulez le changer.']);note.style.flexBasis='100%';actions.append(note);
  const env=bouton('Envoyer',()=>r(b),'fort');maj();
});
async function etape6(){
  debut(6);
  dis('c',"Voici une photo de notre cabane. Elle a du gris, pas seulement du noir et du blanc. Comment te l'envoyer ?"); await loupe();
  await Q({x:'Avec un bit par pixel, on a deux nuances, le noir et le blanc. Et avec deux bits par pixel, combien de nuances ?',pron:'Avec un bitte par pixel, on a deux nuances, le noir et le blanc. Et avec deux bittes par pixel, combien de nuances ?',opts:['3','4'],bon:1,
    oui:'Oui, quatre. Chaque bit de plus double le nombre de nuances. Voici notre tableau.',ouiPron:'Oui, quatre. Chaque bitte de plus double le nombre de nuances. Voici notre tableau. Zéro zéro pour noir, zéro un pour gris foncé, un zéro pour gris clair, un un pour blanc.',non:'Repense à la règle du doublement. Avec une lampe, on a deux messages. Et avec deux lampes ?',
    apres:`<div class="pastilles">${CG.map((c,i)=>`<span><i style="background:${GRIS[i]}"></i>${c}, ${NGRIS[i]}</span>`).join('')}</div>`});
  const M=[0,2,0,2,3,2,1,1,1]; let b=[],f=[]; tableGris();
  dis('n',['Voici un petit morceau de la photo. Donne à chaque pixel son paquet de deux bits.','Voici un petit morceau de la photo. Donnez à chaque pixel son paquet de deux bits.'],{pron:['Voici un petit morceau de la photo. Donne à chaque pixel son paquet de deux bittes.','Voici un petit morceau de la photo. Donnez à chaque pixel son paquet de deux bittes.']});
  for(;;){ indice(['Cherche le gris du pixel entouré dans le tableau, puis touche son paquet.','Cherchez le gris du pixel entouré dans le tableau, puis touchez son paquet.']);
    b=await codePaquets(M,3,b,f); tr.essais++; dis('n','{c} lit les paquets et retrouve chaque gris dans le tableau.'); await envoi(); await recoitC(b.map(v=>GRIS[v]),3); await suite(); f=ecarts(b,M); if(!f.length)break;
    const k=f[0],t=`Chez moi, le pixel ${k%3+1} de la ligne ${Math.floor(k/3)+1} est ${NGRIS[b[k]]}. `;
    dis('c',t+`Tu as envoyé ${CG[b[k]]}. Pour ${NGRIS[M[k]]}, il faut ${CG[M[k]]}.`,{pron:"Chez moi, un pixel n'a pas le bon gris. "+`Tu as envoyé ${lus(CG[b[k]])}. Pour ${NGRIS[M[k]]}, il faut ${lus(CG[M[k]])}.`}); }
  dis('c',"C'est la lanterne de la cabane. Elle est arrivée avec tous ses gris."); ajoute(grilleC(M.map(v=>GRIS[v]),3)); await suite(); $('accord').hidden=true;
  await Q({x:'Laquelle de ces deux images demande le plus de bits par pixel ?',pron:'Laquelle de ces deux images demande le plus de bittes par pixel ?',c:'vues deuxvues',lu:['La première, en noir et blanc','La deuxième, avec des gris'],
    opts:[grilleC(M.map(v=>GRIS[v>1?3:0]),3,{nom:'Image en noir et blanc'}),grilleC(M.map(v=>GRIS[v]),3,{nom:'Image avec des gris'})],bon:1,oui:"Oui. Il faut plus de bits pour choisir entre quatre nuances qu'entre deux.",ouiPron:"Oui. Il faut plus de bittes pour choisir entre quatre nuances qu'entre deux.",non:'Compte les nuances de chaque image. Laquelle en a le plus ?'});
  await Q({premier:1,x:['Voici un pixel gris clair. Quel est son paquet ? Réponds sans regarder le tableau.','Voici un pixel gris clair. Quel est son paquet ? Répondez sans regarder le tableau.'],avant:`<div style="width:90px;height:90px;border-radius:10px;border:3px solid #7d6577;background:${GRIS[2]};margin-bottom:14px"></div>`,opts:CG,lu:CG.map(lus),bon:2,
    oui:'Oui. Plus le nombre est grand, plus le pixel est lumineux.',non:'Le noir est tout en bas avec 00, le blanc tout en haut avec 11. Le gris clair est juste avant le blanc.'});
  await regle(6,REGLES[5],REGLES[5].replaceAll('bits','bittes').replace('1 bit','un bitte'));
  await objet(["Pose une petite goutte d'eau sur l'écran d'un téléphone. Elle grossit comme une loupe, et tu verras les pixels. Essuie l'écran ensuite.","Posez une petite goutte d'eau sur l'écran d'un téléphone. Elle grossit comme une loupe, et vous verrez les pixels. Essuyez l'écran ensuite."],vue('goutte',"Une goutte d'eau sur un écran montre des traits rouges, verts et bleus"));
  dis('c',"Dans la goutte, j'ai vu des points rouges, verts et bleus. On en parle demain."); await suite('Revenir à la carte'); fini(6);
}

/* ---------- Étape 7 : couleurs ---------- */
const CO=['#17121a','#2f6bff','#22c55e','#35d8e8','#ff4545','#ef4fd8','#ffd23d','#ffffff'], NCO=['noir','bleu','vert','bleu clair','rouge','magenta','jaune','blanc'], idx=v=>v[0]*4+v[1]*2+v[2];
const LUM=[['Rouge','#ff4545'],['Vert','#22c55e'],['Bleu','#2f6bff']];
const melange=(o={})=>pas(r=>{const v=reprend([0,0,0],x=>x.length===3);const d=ajoute('<div class="ligne"><div class="inter"></div><div class="disque"></div></div>'),I=d.querySelector('.inter'),D=d.querySelector('.disque');
  const maj=()=>{I.innerHTML='';LUM.forEach(([t,k],i)=>{const e=document.createElement('button');e.type='button';e.style.setProperty('--k',k);e.textContent=t;e.setAttribute('aria-pressed',!!v[i]);e.onclick=()=>{v[i]=1-v[i];garde(v);maj();};I.append(e);});D.style.background=o.cache?'#7d6577':CO[idx(v)];D.textContent=o.cache?'?':'';};
  maj();const f=bouton(o.fini||'Envoyer',()=>r(v),'fort');if(o.ard)ardoise([f]);});
const troisGrilles=(modele,g0,faux=[])=>pas(r=>{const g=reprend(g0,x=>x.length===3);const d=ajoute(`<div class="bloc"><h2>L'image de ${nom()}</h2>${grilleC(modele.map(k=>CO[k]),3,{w:'120px',nom:'Un soleil jaune dans un ciel bleu, au-dessus de l\'herbe verte'})}</div><div class="trois"></div>`),Z=d.lastChild;d.className='sept';
  LUM.forEach(([t,k],c)=>{const e=document.createElement('div');e.innerHTML=`<h2>${t}</h2><div class="gc" style="grid-template-columns:repeat(3,1fr)"></div>`;Z.append(e);g[c].forEach((_,i)=>{const q=document.createElement('button');q.type='button';let m=faux.some(([a,b])=>a===c&&b===i);const maj=()=>{q.style.background=g[c][i]?k:'#2b1f30';q.className=m?'faux':'';q.setAttribute('aria-label',`Grille ${t}, ligne ${Math.floor(i/3)+1}, case ${i%3+1}, ${g[c][i]?'allumée':'éteinte'}`);};q.onclick=()=>{g[c][i]=1-g[c][i];m=false;garde(g);maj();};maj();e.lastChild.append(q);});});
  bouton('Envoyer',()=>r(g),'fort');});
async function etape7(){
  debut(7);
  dis('c',"Une photo tout en gris, c'est un peu triste. J'aimerais t'envoyer des couleurs."); await suite();
  dis('n',['Regarde dans la goutte. Chaque pixel est fait de trois petites lumières, une rouge, une verte et une bleue.','Regardez dans la goutte. Chaque pixel est fait de trois petites lumières, une rouge, une verte et une bleue.']); ajoute(vue('goutte',"La goutte d'eau montre les trois lumières")); await suite();
  dis('n',"On allume la lumière rouge et la verte, mais pas la bleue. Quelle couleur va-t-on voir ?"); await choix(['Orange','Jaune','Marron'],{ardoise:1});
  let x=["Vérifie avec les interrupteurs. Allume la lumière rouge et la verte.","Vérifiez avec les interrupteurs. Allumez la lumière rouge et la verte."];
  for(;;){dis('n',x);const v=await melange({fini:"C'est fait"});if(idx(v)===6)break;x=`Pour l'instant, on voit du ${NCO[idx(v)]}. Il faut le rouge et le vert allumés, et le bleu éteint.`;}
  dis('n','On voit du jaune. La lumière ne se mélange pas comme la peinture.'); ajoute(`<div class="disque" style="background:${CO[6]}"></div>`); await suite();
  const M=[1,1,1,1,6,1,2,2,2]; let g=[0,1,2].map(()=>Array(9).fill(0)),f=[];
  dis('n',["Voici une image en couleurs et trois grilles, une par lumière. Dans chaque grille, allume les cases où cette lumière doit briller. Le jaune demande du rouge et du vert.","Voici une image en couleurs et trois grilles, une par lumière. Dans chaque grille, allumez les cases où cette lumière doit briller. Le jaune demande du rouge et du vert."]);
  for(;;){ indice(["Occupe-toi d'une seule grille à la fois. Pour chaque case, demande-toi si cette lumière doit briller.","Occupez-vous d'une seule grille à la fois. Pour chaque case, demandez-vous si cette lumière doit briller."]);
    g=await troisGrilles(M,g,f); tr.essais++; const R=M.map((_,i)=>idx([g[0][i],g[1][i],g[2][i]])); dis('n','{c} pose les trois grilles les unes sur les autres.'); await envoi(); await recoitC(R.map(k=>CO[k]),3); await suite();
    f=[];M.forEach((m,i)=>[4,2,1].forEach((p,c)=>{if(!!(m&p)!==!!g[c][i])f.push([c,i]);})); if(!f.length)break;
    const [c,i]=f[0]; dis('c',`Chez moi, la case ${i%3+1} de la ligne ${Math.floor(i/3)+1} est de couleur ${NCO[R[i]]}. Elle devrait être de couleur ${NCO[M[i]]}. Regarde ta grille ${['rouge','verte','bleue'][c]}.`,{pron:`Chez moi, une case n'a pas la bonne couleur. Regarde ta grille ${['rouge','verte','bleue'][c]}.`}); }
  dis('c','Un soleil dans un ciel bleu, au-dessus de l\'herbe. Toutes les couleurs sont là.'); ajoute(grilleC(M.map(k=>CO[k]),3)); await suite();
  await Q({x:'Avec trois lumières, allumées ou éteintes, combien de couleurs peut-on faire ?',opts:['3','6','8'],bon:2,oui:'Oui, huit, comme avec trois lampes. Le noir et le blanc comptent aussi.',non:'Trois lumières, ce sont trois lampes. Combien de messages différents avait-on avec trois lampes ?',
    apres:`<div class="pastilles">${CO.map((c,i)=>`<span><i style="background:${c}"></i>${NCO[i]}</span>`).join('')}</div>`});
  await Q({x:'Voici la même image en noir et blanc, puis en couleurs. Laquelle a le code le plus long ?',c:'vues deuxvues',lu:['La première, en noir et blanc','La deuxième, en couleurs'],bon:1,opts:[grilleC(M.map(k=>k===6?'#fff':'#17121a'),3,{nom:'Image en noir et blanc'}),grilleC(M.map(k=>CO[k]),3,{nom:'Image en couleurs'})],
    oui:"Oui. Il faut trois grilles au lieu d'une, donc trois fois plus de bits.",ouiPron:"Oui. Il faut trois grilles au lieu d'une, donc trois fois plus de bittes.",non:'Combien de grilles faut-il pour chaque image ?'});
  let ok=true; for(const [k,t] of [[7,'blanc'],[5,'magenta, un rose très vif fait avec deux lumières']]){ let y=[`Fais un pixel ${t}. Le résultat s'affichera après l'envoi.`,`Faites un pixel ${t}. Le résultat s'affichera après l'envoi.`];
    for(let q=0;;q++){ dis('n',y); ajoute(`<div class="pastilles" style="margin:0 0 14px"><span><i style="background:${CO[k]}"></i>${NCO[k]}</span></div>`); const v=await melange({cache:1,ard:q===0}); if(idx(v)===k)break; ok=false; y=`Ces lumières donnent du ${NCO[idx(v)]}. Il faut du ${NCO[k]}. ${T(['Essaie encore.','Essayez encore.'])}`; } }
  tr.premier??=ok; dis('n','Le blanc demande les trois lumières. Le magenta demande le rouge et le bleu.'); ajoute(`<div class="ligne"><div class="disque" style="background:${CO[7]}"></div><div class="disque" style="background:${CO[5]}"></div></div>`); await suite();
  await regle(7,REGLES[6],REGLES[6].replace('bits','bittes'));
  await objet("Sur un écran, le jaune d'une banane est fait de rouge et de vert, sans bleu. Les vrais écrans règlent chaque lumière sur 256 niveaux, ce qui donne plus de 16 millions de couleurs.",vue('banane','Une banane sur une tablette, éclairée en rouge et en vert'));
  dis('c',"Maintenant, je voudrais t'écrire un mot. Avec des lampes, comment faire ?"); await suite('Revenir à la carte'); fini(7);
}

/* ---------- Étape 8 : lettres ---------- */
const AZ=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], bin=n=>n.toString(2).padStart(8,'0'), codeL=l=>bin(l.charCodeAt(0));
const tableAZ=ici=>`<div class="abc">${AZ.map(l=>`<span class="${l===ici?'ici':''}"><b>${l}</b>${codeL(l)}</span>`).join('')}</div>`;
const tuiles=n=>pas(r=>{const m=[];const d=ajoute(n>1?'<p class="gros" style="margin-bottom:12px"></p><div class="tuiles"></div>':'<div class="tuiles"></div>'),G=n>1?d.firstChild:null,L=d.lastChild;const maj=()=>{if(G)G.textContent=Array.from({length:n},(_,i)=>m[i]||'_').join(' ');if(f)f.hidden=m.length<n;};let f=null;
  AZ.forEach(l=>{const e=document.createElement('button');e.type='button';e.textContent=l;e.onclick=()=>{if(n===1)return r(l);if(m.length<n){m.push(l);maj();}};L.append(e);});
  if(n>1){f=bouton('Vérifier',()=>r(m.join('')),'fort');bouton('Effacer la dernière lettre',()=>{m.pop();maj();},'petit');ajoute(tableAZ());} maj();});
const octets=t=>[...t].map(c=>[c,[...new TextEncoder().encode(c)].map(bin)]);
const paquets=t=>`<div class="paquets">${octets(t).map(([c,p])=>`<div><b>${c.replace(/[<&]/g,'?')}</b>${p.map(q=>`<span>${q}</span>`).join('')}</div>`).join('')}</div>`;
const saisie=(o={})=>pas(r=>{const i=document.createElement('input');i.id='mot';i.maxLength=o.max||12;i.style.textTransform='none';i.autocomplete='off';i.setAttribute('aria-label',o.nom||'Mot');i.value=reprend('',x=>typeof x==='string');i.oninput=()=>garde(i.value);zone.append(i);const va=()=>{const t=i.value.trim();if(!t){dit(T(['Écris au moins une lettre.','Écrivez au moins une lettre.']));return;}r(t);};i.onkeydown=e=>{if(e.key==='Enter')va();};bouton('Envoyer',va,'fort');});
async function etape8(){
  debut(8);
  dis('c',"J'aimerais t'écrire mon prénom. Mais comment envoyer une lettre avec des lampes ?"); await suite();
  dis('n',"Il faut un accord, comme pour la lampe. Les téléphones et les ordinateurs utilisent une table. Chaque lettre y a son nombre, écrit avec 8 bits.",{pron:"Il faut un accord, comme pour la lampe. Les téléphones et les ordinateurs utilisent une table. Chaque lettre y a son nombre, écrit avec huit bittes."}); ajoute(tableAZ()); await suite();
  await Q({x:'Avec 6 lampes, on avait 64 messages. Et avec 8 lampes ?',opts:['66','128','256'],bon:2,oui:"Oui, 256. C'est assez pour les majuscules, les minuscules, les chiffres et la ponctuation.",non:'On double pour la septième lampe, puis encore pour la huitième.'});
  dis('n',['Choisis la première lettre de ton prénom.','Choisissez la première lettre d\'un prénom de la classe.']); const l=await tuiles(1); let init=null;
  let px=["Recopie le code de ta lettre sur les huit lampes. Un, c'est une lampe allumée.","Recopiez le code de cette lettre sur les huit lampes. Un, c'est une lampe allumée."];
  let x=[`Recopie le code de la lettre ${l} sur les huit lampes. 1, c'est une lampe allumée.`,`Recopiez le code de la lettre ${l} sur les huit lampes. 1, c'est une lampe allumée.`];
  for(;;){ dis('n',x,{pron:px}); ajoute(`<p class="gros" style="margin-bottom:14px">${l} ${codeL(l)}</p>`); const b=await rangee(Array(8).fill(0),{sansValeur:1,bits:1,init}); tr.essais++; init=b; await lumieres(b);
    const n=parseInt(b.join(''),2), c=String.fromCharCode(n); if(c===l)break; const k=ecarts(b,[...codeL(l)].map(Number))[0]; px=(AZ.includes(c)?'{c} a lu une autre lettre. ':'{c} ne trouve pas ce code parmi les lettres. ')+T([`Regarde la lampe ${k+1} en partant de la gauche.`,`Regardez la lampe ${k+1} en partant de la gauche.`]);
    x=(AZ.includes(c)?`{c} a lu la lettre ${c}. `:"{c} ne trouve pas ce code parmi les lettres. ")+T([`Regarde la lampe ${k+1} en partant de la gauche.`,`Regardez la lampe ${k+1} en partant de la gauche.`]); }
  dis('c',`J'ai lu la lettre ${l}. Elle est arrivée avec huit lampes.`,{pron:"J'ai lu ta lettre. Elle est arrivée avec huit lampes."}); ajoute(`<p class="gros">${l}</p>`); await suite();
  dis('n',["Une lettre demande déjà huit lampes. L'ordinateur va coder le reste pour toi. Écris ton prénom ou un autre mot.","Une lettre demande déjà huit lampes. L'ordinateur va coder le reste. Écrivez un prénom ou un autre mot."]); const mot=await saisie({nom:'Prénom ou mot'}); await envoi();
  const total=octets(mot).reduce((a,[,p])=>a+p.length,0); dis('c',`J'ai reçu ${mot}, en ${total} paquet${total>1?'s':''} de 8 bits.`,{pron:"J'ai reçu ton mot. Voici ses paquets de huit bittes."}); ajoute(paquets(mot)); await suite();
  await Q({x:"Dans cette table, le é prend deux paquets. Combien de paquets faut-il pour écrire Noé ?",opts:['3','4'],bon:1,oui:'Oui, quatre. Un pour le N, un pour le o et deux pour le é. Un emoji en prend souvent quatre à lui seul.',non:'Compte un paquet pour N, un pour o, et deux pour le é.',apres:paquets('Noé')});
  await Q({x:['Imagine que {c} utilise une autre table que toi. Est-ce que ton prénom arrive juste ?','Imaginez que {c} utilise une autre table que vous. Est-ce que le prénom arrive juste ?'],opts:['Oui','Non'],bon:1,oui:"Non, en effet. {c} trouverait d'autres lettres. Il faut la même table des deux côtés.",non:'Avec une autre table, le même nombre peut désigner une autre lettre.'});
  for(let k=0;;k++){ if(k===0)dis('c',"À toi de lire. J'ai écrit un mot en trois paquets."); ajoute(`<div class="paquets" style="margin-bottom:14px">${[...'OUI'].map((c,i)=>`<div><b>${i+1}</b><span>${codeL(c)}</span></div>`).join('')}</div>`); const m=await tuiles(3); if(k===0)tr.premier??=m==='OUI'; if(m==='OUI')break;
    const i=[...'OUI'].findIndex((c,q)=>c!==m[q]); dis('n',[`Le paquet ${i+1} ne donne pas la lettre ${m[i]}. Compare son code avec la table, bit par bit.`,`Le paquet ${i+1} ne donne pas la lettre ${m[i]}. Comparez son code avec la table, bit par bit.`],{pron:[`Le paquet ${i+1} ne donne pas cette lettre. Compare son code avec la table, bitte par bitte.`,`Le paquet ${i+1} ne donne pas cette lettre. Comparez son code avec la table, bitte par bitte.`]}); }
  dis('c',"Oui ! C'était ma réponse à ta première question, avec beaucoup plus de lampes."); ajoute('<p class="gros">OUI</p>'); await suite();
  await regle(8,REGLES[7],REGLES[7].replace('8 bits','huit bittes'));
  await objet(['Quand tu tapes un message sur un téléphone, une lettre simple devient un paquet de 8 bits, et un é en devient deux.','Quand vous tapez un message sur un téléphone, une lettre simple devient un paquet de 8 bits, et un é en devient deux.'],vue('clavier',"Des lanternes sortent d'un téléphone quand on écrit un message"),'Quand on tape un message sur un téléphone, une lettre simple devient un paquet de huit bittes, et un é en devient deux.');
  dis('c',"Mon téléphone dit que sa mémoire est pleine. Tu m'aides demain à comprendre pourquoi ?"); await suite('Revenir à la carte'); fini(8);
}

/* ---------- Étape 9 : le poids ---------- */
const FICH=[['Une vidéo de 700 Mo',700,'#e2606a'],['50 photos de 3 Mo',150,'#ffcf5c'],['1000 messages de 1 Ko',1,'#2f7f8c']];
const jauge=(l,max=1000)=>`<div class="jauge" role="img" aria-label="Place occupée">${l.map(([t,v,c])=>`<i style="width:${Math.max(.8,v/max*100)}%;background:${c}"></i>`).join('')}</div>`;
const ranger=()=>pas(r=>{const mis=reprend([],Array.isArray),d=ajoute('');const maj=()=>{const s=mis.reduce((a,i)=>a+FICH[i][1],0);d.innerHTML=jauge(mis.map(i=>FICH[i]))+`<p style="margin-bottom:12px;font-weight:600">Occupé : ${s} Mo sur 1000 Mo</p><div class="choix"></div>`;FICH.forEach((f,i)=>{bouton(f[0],()=>{mis.push(i);garde(mis);maj();},'',d.lastChild).disabled=mis.includes(i);});fin.hidden=mis.length<3;};const fin=bouton('Continuer',()=>r(mis),'fort');maj();});
async function etape9(){
  debut(9);
  dis('c',"Mon téléphone affiche stockage plein. J'ai pourtant seulement des messages, des photos et quelques vidéos."); ajoute(vue('stockage','Un téléphone ouvert qui déborde de photos, de lettres et de films')); await suite();
  await Q({x:'Voici trois barres, pour un message, une photo et une minute de vidéo. Laquelle est la photo ?',c:'choix barres',opts:[['A',1],['B',100],['C',9]].map(([a,w])=>`Barre ${a}<i style="width:${w}%"></i>`),lu:['La barre A','La barre B','La barre C'],bon:2,oui:"Oui. La vidéo est bien plus longue, parce qu'elle contient des centaines d'images.",non:p=>p===0?'Cette barre est la plus petite. Un message contient seulement quelques lettres.':"Cette barre est la plus grande. C'est la vidéo, qui contient des centaines d'images."});
  dis('n',"Un paquet de 8 bits s'appelle un octet. L'octet mesure la taille d'un fichier, comme le mètre mesure une longueur. Une lettre simple prend 1 octet.",{pron:"Un paquet de huit bittes s'appelle un octet. L'octet mesure la taille d'un fichier, comme le mètre mesure une longueur. Une lettre simple prend un octet."}); ajoute(`<div class="combos"><span class="m">${[...codeL('A')].map(x=>lampe(+x)).join('')}</span></div><p><b>8 bits = 1 octet</b></p>`); await suite();
  await Q({x:"Combien d'octets faut-il pour le mot OUI ?",opts:['3 octets','24 octets'],bon:0,oui:'Oui, 3 octets, un par lettre. Cela fait 24 bits.',ouiPron:'Oui, trois octets, un par lettre. Cela fait vingt-quatre bittes.',non:'24, c\'est le nombre de bits. Combien de paquets de 8 bits y a-t-il ?',apres:paquets('OUI')});
  dis('n','Pour les gros fichiers, on compte par mille. 1 Ko vaut 1000 octets. 1 Mo vaut 1000 Ko. 1 Go vaut 1000 Mo.',{pron:'Pour les gros fichiers, on compte par mille. Un kilo-octet vaut mille octets. Un mégaoctet vaut mille kilo-octets. Un gigaoctet vaut mille mégaoctets.'});
  ajoute('<div class="paquets"><div><b>1 octet</b><span>une lettre</span></div><div><b>1 Ko</b><span>1000 octets, un message</span></div><div><b>1 Mo</b><span>1000 Ko, une petite photo</span></div><div><b>1 Go</b><span>1000 Mo, un film</span></div></div>'); await suite();
  dis('n',["Mon téléphone a 1 Go de libre, soit 1000 Mo. D'après toi, est-ce que tout va rentrer ?","Il y a 1 Go de libre, soit 1000 Mo. D'après vous, est-ce que tout va rentrer ?"].map(t=>t.replace('Mon téléphone a','Le téléphone de {c} a')),{pron:"Le téléphone de {c} a un gigaoctet de libre, soit mille mégaoctets. Est-ce que tout va rentrer ? Une vidéo de sept cents mégaoctets, cinquante photos de trois mégaoctets et mille messages d'un kilo-octet."});
  ajoute(`<div class="paquets" style="margin-bottom:14px">${FICH.map(f=>`<div>${f[0]}</div>`).join('')}</div>`); await choix(['Oui','Non'],{ardoise:1});
  dis('n',['Vérifie. Touche chaque fichier pour le ranger dans le téléphone.','Vérifiez. Touchez chaque fichier pour le ranger dans le téléphone.']); await ranger();
  dis('n','Tout rentre. Il reste 149 Mo de libre. La vidéo prend presque toute la place, et les mille messages presque rien.',{pron:'Tout rentre. Il reste cent quarante-neuf mégaoctets de libre. La vidéo prend presque toute la place, et les mille messages presque rien.'}); ajoute(jauge(FICH)); await suite();
  await Q({premier:1,x:"{c} ajoute une deuxième vidéo de 700 Mo. Est-ce que tout rentre encore ?",pron:"{c} ajoute une deuxième vidéo de sept cents mégaoctets. Est-ce que tout rentre encore ?",opts:['Oui','Non'],bon:1,avant:jauge(FICH),oui:'Non, en effet. Il reste 149 Mo, et la vidéo en demande 700.',ouiPron:'Non, en effet. Il reste cent quarante-neuf mégaoctets, et la vidéo en demande sept cents.',non:'Compare la place qui reste, 149 Mo, avec la taille de la vidéo, 700 Mo.'});
  await regle(9,REGLES[8],"Un bitte est une lampe. Un octet est un paquet de huit bittes et mesure le poids d'un fichier. Un kilo-octet vaut mille octets, un mégaoctet mille kilo-octets et un gigaoctet mille mégaoctets.");
  dis('n',["Dans les réglages d'un téléphone, la page Stockage montre ce qui prend le plus de place. Ce sont souvent les vidéos. Tu peux aussi calculer le poids d'une photo.","Dans les réglages d'un téléphone, la page Stockage montre ce qui prend le plus de place. Ce sont souvent les vidéos. Vous pouvez aussi calculer le poids d'une photo."]); ajoute(vue('stockage'));
  const plus=await pas(r=>{bouton('Continuer',()=>r(0),'fort');bouton('Aller plus loin',()=>r(1));});
  if(plus){
    await Q({x:"Cette photo a 100 pixels de large et 100 de haut. Sur un vrai écran, chaque lumière peut briller plus ou moins fort. Il faut 1 octet par lumière, donc 3 par pixel. Combien d'octets en tout ?",avant:`<img src="${IMG.petite}" alt="Une petite photo de la cabane" width="100" height="100" style="border-radius:8px;margin-bottom:12px">`,opts:['300','10 000','30 000'],bon:2,oui:'Oui, 30 000 octets, soit 30 Ko. 100 fois 100 pixels, fois 3 octets.',ouiPron:'Oui, trente mille octets, soit trente kilo-octets. Cent fois cent pixels, fois trois octets.',non:"100 lignes de 100 pixels font 10 000 pixels. Combien d'octets pour chaque pixel ?"});
    dis('n',"Pourtant, le fichier de cette photo pèse environ 4 Ko. Le téléphone la compresse, ce qui veut dire qu'il trouve une façon plus courte de l'écrire.",{pron:"Pourtant, le fichier de cette photo pèse environ quatre kilo-octets. Le téléphone la compresse, ce qui veut dire qu'il trouve une façon plus courte de l'écrire."}); ajoute(`<div class="paquets"><div><b>30 Ko</b><span>sans compression</span></div><div><b>4 Ko</b><span>avec compression</span></div></div>`); await suite();
    dis('n',"Certains ordinateurs comptent 1024 octets dans un kilo. 1024, c'est 1 doublé dix fois, d'après la règle du doublement."); await suite();
  }
  dis('c',"Il reste une dernière épreuve. J'ai trouvé un message étrange, et j'ai besoin de toi."); await suite('Revenir à la carte'); fini(9);
}

/* ---------- Étape 10 : épreuve finale ---------- */
const V8=[128,64,32,16,8,4,2,1], MYS=B('01000001');
const mystere=()=>`<div class="rangee huit" style="margin-bottom:14px">${V8.map((v,i)=>`<button type="button" disabled aria-pressed="${!!MYS[i]}" style="color:inherit"><span>${v}</span>${lampe(MYS[i])}<span>${MYS[i]}</span></button>`).join('')}</div>`;
async function etape10(){
  debut(10);
  dis('c',"J'ai trouvé un vieux message dans un coffre, au bord de la rivière. Il contient seulement huit bits. Tu m'aides à le lire ?",{pron:"J'ai trouvé un vieux message dans un coffre, au bord de la rivière. Il contient seulement huit bittes. Tu m'aides à le lire ?"}); ajoute(vue('coffre','Un coffre ouvert et lumineux au bord de la rivière')); await suite();
  await Q({x:["Lis d'abord ces bits comme un nombre. Quel nombre trouves-tu ?","Lisez d'abord ces bits comme un nombre. Quel nombre trouvez-vous ?"],pron:["Lis d'abord ces bittes comme un nombre. Quel nombre trouves-tu ?","Lisez d'abord ces bittes comme un nombre. Quel nombre trouvez-vous ?"],avant:mystere(),opts:['2','65','127'],bon:1,oui:'Oui, 65. La lampe 64 et la lampe 1 sont allumées.',non:'Additionne seulement les valeurs des lampes allumées.'});
  await Q({x:'On lit maintenant les mêmes bits comme une lettre. Dans la table, quelle lettre porte le nombre 65 ?',pron:'On lit maintenant les mêmes bittes comme une lettre. Dans la table, quelle lettre porte le nombre soixante-cinq ?',avant:'<div class="pastilles" style="margin:0 0 14px"><span>65 : A</span><span>66 : B</span><span>67 : C</span><span>68 : D</span></div>',opts:['A','B','D'],bon:0,oui:'Oui, un A majuscule. Ce sont pourtant les mêmes huit bits.',ouiPron:'Oui, un A majuscule. Ce sont pourtant les mêmes huit bittes.',non:'Cherche 65 dans la table.'});
  dis('n',["Et si c'était une ligne d'image ? Allume les pixels d'après les bits, avec 1 pour allumé.","Et si c'était une ligne d'image ? Allumez les pixels d'après les bits, avec 1 pour allumé."]); let b=null,f=[];
  for(;;){ ajoute('<p class="gros" style="margin-bottom:14px">01000001</p>'); b=await colorie(8,1,{init:b,faux:f}); f=ecarts(b,MYS); if(!f.length)break; dis('n','Un pixel ne correspond pas à son bit. Il clignote.'); }
  dis('n','Une ligne de huit pixels, avec un pixel allumé à la deuxième place et un autre tout au bout.'); ajoute(grille(MYS,8,{c:'tap'})); await suite();
  await Q({x:'Alors, ce message est un nombre, une lettre ou une image ?',c:'choix',opts:['Un nombre','Une lettre','Une image','On ne peut pas savoir'],bon:3,oui:'Oui. Les mêmes bits donnent 65, la lettre A ou une ligne d\'image. Tout dépend de la règle avec laquelle on les lit.',ouiPron:'Oui. Les mêmes bittes donnent soixante-cinq, la lettre A ou une ligne d\'image. Tout dépend de la règle avec laquelle on les lit.',
    non:p=>T([`On peut le lire comme ${['un nombre','une lettre','une image'][p]}, c'est vrai. Mais tu viens de le lire de trois façons. Est-ce qu'une seule est la bonne ?`,`On peut le lire comme ${['un nombre','une lettre','une image'][p]}, c'est vrai. Mais vous venez de le lire de trois façons. Est-ce qu'une seule est la bonne ?`])});
  await Q({x:'{c} reçoit huit bits sans explication. Que doit-on lui dire pour que la lecture soit juste ?',pron:'{c} reçoit huit bittes sans explication. Que doit-on lui dire pour que la lecture soit juste ?',opts:['La règle de lecture','La couleur de la lampe'],bon:0,oui:"Oui. C'est comme au tout début, quand il fallait se mettre d'accord sur la lampe.",non:"Avec une lampe d'une autre couleur, allumée et éteinte se liraient pareil."});
  const F=['vacances.jpg','liste.txt','chanson.mp3'],FL=['vacances point j p g','liste point t x t','chanson point m p trois'];
  await Q({premier:1,x:"Voici trois fichiers d'ordinateur. Lequel contient une photo ?",opts:F,lu:FL,bon:0,oui:"Oui. La fin du nom, jpg, annonce une image. L'ordinateur sait avec quelle règle lire les bits.",ouiPron:"Oui. La fin du nom, j p g, annonce une image. L'ordinateur sait avec quelle règle lire les bittes.",non:p=>p===1?'La fin txt annonce un texte.':'La fin mp3 annonce un son.'});
  await Q({x:'Et lequel contient un son ?',opts:F,lu:FL,bon:2,oui:'Oui, mp3 annonce un son. Et txt annonce un texte.',ouiPron:'Oui, m p trois annonce un son. Et t x t annonce un texte.',non:'Repense à la musique que l\'on écoute sur un téléphone.'});
  dis('c',"Envoie-moi un dernier message, ce que tu veux. Choisis d'abord son étiquette, pour que je sache comment le lire."); const e=await choix(['Texte','Nombre','Image']); let bits,vu;
  if(e===0){dis('n',['Écris ton message.','Écrivez votre message.']);const m=await saisie({max:16,nom:'Message'});bits=octets(m).flatMap(([,p])=>p);vu=`<p class="gros" style="letter-spacing:0">${m.replace(/[<&]/g,'?')}</p>`;}
  else if(e===1){dis('n',['Allume les lampes pour écrire ton nombre.','Allumez les lampes pour écrire votre nombre.']);const n=await rangee(V8,{bits:1});bits=[n.join('')];vu=`<p class="gros">${compte(n,V8)[0]}</p>`;}
  else{dis('n',['Allume les cases de ton dessin.','Allumez les cases de votre dessin.']);const g=await colorie(5,5,{nonVide:1,fini:'Envoyer'});bits=[0,1,2,3,4].map(y=>g.slice(y*5,y*5+5).join(''));vu=grille(g,5);}
  await envoi(); dis('c',`J'ai lu l'étiquette ${['texte','nombre','image'][e]}, puis tes bits. Voici ce que j'ai reçu.`,{pron:`J'ai lu l'étiquette ${['texte','nombre','image'][e]}, puis tes bittes. Voici ce que j'ai reçu.`}); ajoute(vu+`<p style="margin-top:14px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere">${bits.join(' ')}</p>`); await suite();
  await regle(10,REGLES[9],REGLES[9].replace('mêmes bits','mêmes bittes'));
  await objet(['Ouvre un dossier sur un ordinateur. La fin du nom de chaque fichier indique la règle qui sert à lire ses bits.','Ouvrez un dossier sur un ordinateur. La fin du nom de chaque fichier indique la règle qui sert à lire ses bits.'],vue('fichiers','Un dossier avec une photo, un texte et une note de musique'),'Dans un dossier d\'ordinateur, la fin du nom de chaque fichier indique la règle qui sert à lire ses bittes.');
  lui(1);moi(1); dis('c',"Au début, on ne savait même pas se dire oui. Ce soir, on s'envoie des dessins, des couleurs et des mots, avec des lampes qui s'allument et s'éteignent."); await suite();
  dis('n','Un téléphone lit et envoie des bits de la même manière, des milliards de fois par seconde.',{pron:'Un téléphone lit et envoie des bittes de la même manière, des milliards de fois par seconde.'}); ajoute(vue('tablette',"La tablette du début, remplie de petites lumières")); await suite('Terminer'); fini(10);
}

/* ---------- Carte, carnet, accueil ---------- */
const MOTS='LUNE PONT CHAT LOUP NEIGE ROBOT PLUIE SAPIN TIGRE FUSEE LIVRE PIANO MELON HIBOU TRAIN CABANE TORTUE CERISE VIOLON FLEUR CANARD ORANGE'.split(' ');
const suivante=()=>{for(let n=1;n<=10;n++)if(!S.faits.includes(n))return n;return 11;};
const codeReprise=()=>MOTS[(S.comp==='bip'?11:0)+suivante()-1];
const LANCE=[etape1,etape2,etape3,etape4,etape5,etape6,etape7,etape8,etape9,etape10], VIG=['cabane','chat','lettre','bergerie','braille','goutte','banane','clavier','stockage','coffre'];
function carteVallee(){
  tour++; courant=null; vite=false; file=[]; majPrec(); document.body.classList.remove('jeu'); S.pret=true; tr=null; $('accord').hidden=true; $('pas').hidden=true; perso(1); scene.classList.remove('moi','lui','envoi');
  $('bcarte').hidden=true; $('bcarnet').hidden=$('bvoix').hidden=false;
  const tout=S.faits.length===10, sv=suivante();
  dis('n',tout?['Tu as terminé les dix étapes. Repense à la question du début. Comment une tablette peut-elle envoyer une photo ? Explique-le à quelqu\'un.','Vous avez terminé les dix étapes. Repensez à la question du début. Comment une tablette peut-elle envoyer une photo ? Expliquez-le avec vos mots.']:sv===4&&S.faits.length===3?['Le niveau 1 est terminé. Au niveau 2, les messages deviennent plus grands, et il faut plus de lampes.']:['Voici la carte de la vallée. Choisis une étape.','Voici la carte de la vallée. Choisissez une étape.']);
  if(sv<11&&sv>1){const q=ajoute('');q.style.marginBottom='14px';bouton(`Continuer avec l'étape ${sv}`,()=>joue(LANCE[sv-1]),'fort',q);}
  const d=document.createElement('div');d.className='etapes';zone.append(d);
  ETAPES.forEach((t,i)=>{if(i===0||i===3){const h=document.createElement('h2');h.textContent=i?'Niveau 2':'Niveau 1';d.append(h);}
    const n=i+1,ok=S.faits.includes(n),ouv=S.mode==='classe'||n===1||S.faits.includes(n-1)||ok;const b=document.createElement('button');b.type='button';b.disabled=!ouv;
    b.innerHTML=`<img src="${IMG[VIG[i]]}" alt=""><span>${n}. ${t}<small>${ok?'Terminée':ouv?'À faire':"S'ouvre après l'étape "+i}</small></span>`+lampe(ok);b.onclick=()=>joue(LANCE[i]);b.dataset.lu=t;d.append(b);});
  if(!tout&&S.mode!=='classe') annonce([d.querySelectorAll('button')[sv-1]]);
  if(S.faits.length){const p=document.createElement('p');p.className='code';p.innerHTML=T(['Pour continuer plus tard, note ce code : ','Pour continuer plus tard, notez ce code : '])+`<b>${codeReprise()}</b>`;zone.append(p);}
  bouton('Changer de complice ou de façon de jouer',()=>joue(reglages),'petit');
  if(S.voix&&(!synth||synth.getVoices().length&&!voix)){const p=document.createElement('p');p.className='note';p.style.margin='16px 0 0';p.textContent="Cet appareil n'a pas de voix française. Les textes se lisent à l'écran.";zone.append(p);}
  const x=document.createElement('details'); const f=v=>v==null?'pas encore':v;
  x.innerHTML=`<summary>Pour l'enseignant·e</summary><p>Ces traces restent sur cet appareil et s'effacent quand la page se ferme.</p>
  <table><thead><tr><th>Étape</th><th>Durée</th><th>Indices</th><th>Cas nouveau réussi du premier coup</th></tr></thead><tbody>${ETAPES.map((_,i)=>{const n=i+1,t=S.tr[n];return `<tr><td>${n}</td><td>${t&&t.duree?Math.max(1,Math.round(t.duree/60000))+' min':'pas terminée'}</td><td>${t?t.indices:'0'}</td><td>${f(t&&t.premier!=null?(t.premier?'oui':'non'):null)}</td></tr>`;}).join('')}</tbody></table>
  <p>Pendant l'essai, regardez :</p><ul><li>où l'enfant s'arrête ou demande de l'aide ;</li><li>s'il ou elle écoute la voix, lit le texte ou passe directement à l'action ;</li><li>comment il ou elle explique, avec ses mots, pourquoi le premier message n'a pas marché.</li></ul>`;
  bouton('Recommencer pour un autre enfant',()=>{S={comp:'noa',mode:'seul',voix:true,faits:[],regles:{},tr:{},pret:false};joue(accueil);},'',x); zone.append(x);
}
function carnet(){
  tour++; courant=null; vite=false; majPrec(); $('accord').hidden=true; $('pas').hidden=true; tr=null; $('bcarte').hidden=true;
  const k=Object.keys(S.regles); dis('n',k.length?['Voici les règles de ton carnet.','Voici les règles de votre carnet.']:['Ton carnet est encore vide. Chaque étape terminée y ajoute une règle.','Votre carnet est encore vide. Chaque étape terminée y ajoute une règle.']);
  k.forEach(n=>{const d=document.createElement('div');d.className='regle';d.style.marginBottom='12px';d.innerHTML='<b></b><span></span>';d.firstChild.textContent=ETAPES[n-1];d.lastChild.textContent=S.regles[n];zone.append(d);});
  if(k.length){dernier[3]=k.map(n=>[S.regles[n].replace('1 et 0','Un et zéro').replace('des bits','des bittes'),zone.children[k.indexOf(n)]]);}
  bouton('Revenir à la carte',carteVallee,'fort');
}
async function reglages(){ tour++; vide(); await complice(); await mode(); }
const ecranTitre=()=>pas(r=>{ document.body.classList.add('accueil'); $('titre').hidden=false; dernier=['','n']; stop();
  const f=v=>()=>{ debloque(); if(synth)synth.speak(new SpeechSynthesisUtterance('')); /* débloque le son pendant le toucher */ r(v); };
  $('go').onclick=f(0); $('goclasse').onclick=f(1); $('gocode').onclick=f(2); });
async function accueil(){
  tour++; vide(); document.body.classList.remove('jeu'); $('pas').hidden=true; $('accord').hidden=true; $('bcarte').hidden=$('bcarnet').hidden=true; perso(0); moi(1); lui(1);
  const v=await ecranTitre(); $('titre').hidden=true; document.body.classList.remove('accueil');
  S.mode=v===1?'classe':'seul'; document.body.classList.toggle('classe',v===1); majVoix(); scrollTo(0,0);
  if(v===2){ dis('n','Écris le code que tu avais noté.');
    const m=await pas(r=>{const i=document.createElement('input');i.id='code';i.setAttribute('aria-label','Code');i.autocomplete='off';zone.append(i);
      const va=()=>{const k=MOTS.indexOf(i.value.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));if(k<0){dit('Ce code ne marche pas. Vérifie chaque lettre.');return;}r(k);};
      i.onkeydown=e=>{if(e.key==='Enter')va();};bouton('Continuer',va,'fort');bouton('Commencer sans code',()=>r(-1),'petit');});
    if(m>=0){S.comp=m>10?'bip':'noa';S.faits=Array.from({length:m%11},(_,i)=>i+1);S.faits.forEach(n=>S.regles[n]=REGLES[n-1]);carteVallee();return;}
  }
  await intro(); await complice(); carteVallee();
}
/* Mise en projet : l'histoire, le lien avec les appareils, ce qu'on va apprendre, à quoi cela sert */
async function intro(){
  const suivant=(t='Continuer')=>pas(r=>{bouton(t,()=>r(1),'fort');bouton("Passer l'introduction",()=>r(2),'petit');});
  dis('n',["Bienvenue dans la vallée. Tu habites d'un côté, et ton complice habite de l'autre. Le soir, vous voulez vous parler, mais il n'y a qu'une lampe de chaque côté.","Bienvenue dans la vallée. Vous habitez d'un côté, et votre complice habite de l'autre. Le soir, vous voulez vous parler, mais il n'y a qu'une lampe de chaque côté."]);
  if(await suivant()===2) return;
  document.body.classList.add('jeu');
  dis('n',"Dans une tablette ou un téléphone, c'est un peu pareil. À l'intérieur, il y a des milliards de minuscules interrupteurs. Chacun est allumé ou éteint.");
  zone.innerHTML=vue('tablette',"Une tablette en papier, remplie de petites fenêtres allumées ou éteintes. Une photo, une lettre et une note de musique en sortent"); if(await suivant()===2) return;
  dis('n',["Pourtant, la tablette montre des photos, envoie des messages et joue de la musique. Comment fait-elle ? Dis ton idée à voix haute, ou garde-la dans ta tête.","Pourtant, la tablette montre des photos, envoie des messages et joue de la musique. Comment fait-elle ? Partagez vos idées, sans chercher tout de suite la bonne réponse."]);
  zone.innerHTML=vue('tablette'); if(await suivant(T(["J'ai une idée",'Nous avons des idées']))===2) return;
  dis('n',['Pour le découvrir, tu vas apprendre trois choses.','Pour le découvrir, vous allez apprendre trois choses.']);
  const but=[['cabane',['Te mettre d\'accord avec ton complice','Vous mettre d\'accord avec votre complice']],['chat','Envoyer des dessins, des nombres et des mots'],['stockage','Comprendre pourquoi une vidéo prend tant de place']];
  const d=document.createElement('div');d.className='etapes buts';d.innerHTML=but.map(([i,t])=>`<div><img src="${IMG[i]}" alt=""><span>${T(t)}</span></div>`).join('');zone.append(d);
  const p=pas(r=>{dernier[3]=[...d.children].map(e=>[e.textContent,e]);bouton('Continuer',()=>r(1),'fort');bouton("Passer l'introduction",()=>r(2),'petit');});
  if(await p===2) return;
  dis('n',["À la fin, tu pourras expliquer comment une photo voyage d'un téléphone à un autre. Tu pourras aussi inventer tes propres codes secrets. Ta mission commence ce soir, avec une seule lampe.","À la fin, vous pourrez expliquer comment une photo voyage d'un téléphone à un autre. Vous pourrez aussi inventer vos propres codes secrets. Votre mission commence ce soir, avec une seule lampe."]);
  zone.innerHTML=vue('lettre'); await suite(T(['Choisir mon complice','Choisir notre complice']));
}
async function complice(){
  moi(0);lui(0);perso(0);document.body.classList.remove('jeu');
  dis('n',['Qui sera ton complice ?','Qui sera votre complice ?']); S.comp=await choix([entier('noa')+'Noa',entier('bip')+'Bip'],{c:'duo'})?'bip':'noa'; perso(1); lui(1);
  dis('c',S.comp==='noa'?"Moi, c'est Noa. J'habite la maison au bord de la forêt, de l'autre côté de la vallée.":"Moi, c'est Bip. Je suis un petit robot, et je fais exactement ce qu'on me dit."); await suite();
}
async function mode(){ dis('n','Tu joues sur ton appareil, ou avec ta classe au tableau ?');
  S.mode=await choix(['Je joue sur mon appareil','On joue en classe'])?'classe':'seul'; document.body.classList.toggle('classe',S.mode==='classe'); carteVallee(); }
function majVoix(){ $('bvoix').textContent=S.voix?'Voix oui':'Voix non'; $('bvoix').setAttribute('aria-pressed',S.voix); $('bvoix').hidden=false; }
$('bvoix').onclick=()=>{S.voix=!S.voix;majVoix();if(S.voix&&dernier)parle(...dernier);else stop();};
$('relire').onclick=()=>{if(!dernier)return;const v=S.voix;S.voix=true;parle(...dernier);setTimeout(()=>{S.voix=v;},0);};
$('prec').onclick=precedent; $('bcarte').onclick=carteVallee; $('bcarnet').onclick=carnet;
const cadre=()=>{const W=scene.clientWidth,H=scene.clientHeight,w=Math.max(W,H*16/9),h=w*9/16,t=scene.querySelector('.toile');t.style.width=w+'px';t.style.height=h+'px';t.style.top=Math.min(0,Math.max(H-h,H/2-h*(W/H>6?.565:.585)))+'px';};new ResizeObserver(cadre).observe(scene);cadre();
addEventListener('pagehide',stop);
const lance=d=>{ if(d&&d.pret){S={...S,...d};document.body.classList.toggle('classe',S.mode==='classe');majVoix();carteVallee();} else joue(accueil); };
const hot=window.claude?.hot; hot?.snapshot(()=>S); hot?.ready?hot.ready(lance):lance(hot?.data);
}
