const MODE='admin';const DEMO=false;
'use strict';
/* =====================================================================
   KinApp — prototype Front-end (données de démonstration, aucune API)
   Couche d'accès données isolée : DB (en mémoire) -> remplaçable par TanStack Query + API.
   ===================================================================== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=(p='id')=>p+'_'+Math.random().toString(36).slice(2,9);
function mkRng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
let RND=mkRng(7);
const rnd=()=>RND();
const rint=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const pick=a=>a[Math.floor(rnd()*a.length)];
const sum=(a,f)=>a.reduce((s,x)=>s+(f?f(x):x),0);
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- dates ---------- */
const ymd=d=>{d=d instanceof Date?d:new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const today=()=>ymd(new Date());
const addD=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return ymd(x)};
const diffD=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);
const mKey=d=>String(d).slice(0,7);
function monthsBack(n){const out=[];const t=new Date();t.setDate(1);for(let i=n-1;i>=0;i--){const x=new Date(t.getFullYear(),t.getMonth()-i,1);out.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'))}return out}
const MONTHS_FR=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'],MONTHS_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mLabel=k=>{const m=+k.slice(5,7)-1;return (S.lang==='en'?MONTHS_EN:MONTHS_FR)[m]+' '+k.slice(2,4)};

/* ---------- i18n : paires [fr,en] ou objets {fr,en,xx} -> prêt pour d'autres langues ---------- */
const T={};
const lb=x=>Array.isArray(x)?(x[S.lang==='en'?1:0]!=null?x[S.lang==='en'?1:0]:x[0]):(x&&typeof x==='object'?(x[S.lang]!=null?x[S.lang]:x.fr):x==null?'':x);
const t=k=>T[k]?lb(T[k]):k;
Object.assign(T,{
 save:['Enregistrer','Save'],cancel:['Annuler','Cancel'],close:['Fermer','Close'],edit:['Modifier','Edit'],del:['Supprimer','Delete'],view:['Consulter','View'],
 create:['Créer','Create'],validate:['Valider','Validate'],export:['Exporter','Export'],print:['Imprimer','Print'],add:['Ajouter','Add'],new:['Nouveau','New'],
 search:['Rechercher','Search'],all:['Tous','All'],actions:['Actions','Actions'],status:['Statut','Status'],yes:['Oui','Yes'],no:['Non','No'],confirm:['Confirmer','Confirm'],
 loading:['Chargement…','Loading…'],none:['Aucun résultat','No results'],empty:['Rien à afficher pour le moment','Nothing to show yet'],
 reqf:['Ce champ est obligatoire','This field is required'],invalid:['Valeur invalide','Invalid value'],
 total:['Total','Total'],date:['Date','Date'],name:['Nom','Name'],notes:['Notes','Notes'],ref:['Référence','Reference'],
 page:['Page','Page'],of:['sur','of'],rows:['lignes','rows'],prev:['Précédent','Previous'],next:['Suivant','Next'],
 demo:['Données de démonstration : rien n’est enregistré sur un serveur.','Demo data: nothing is saved on a server.'],
 noperm:['Vous n’avez pas la permission d’effectuer cette action.','You do not have permission for this action.'],
 unsaved:['Modifications non enregistrées','Unsaved changes'],unsavedT:['Fermer sans enregistrer ? Les données saisies seront perdues.','Close without saving? Entered data will be lost.'],
 saving:['Enregistrement…','Saving…'],back:['Retour','Back'],more:['Plus','More'],open:['Ouvrir','Open'],
 light:['Clair','Light'],dark:['Sombre','Dark'],auto:['Automatique','Automatic'],
 sub:['Sous-total','Subtotal'],tax:['Taxe','Tax'],disc:['Remise','Discount'],qty:['Qté','Qty'],price:['Prix','Price'],
});

/* ---------- icônes (style Lucide, tracés intégrés) ---------- */
const ICONS={
 plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',
 menu:'<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
 pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
 eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
 download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
 monitor:'<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
 dash:'<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
 cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
 box:'<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
 file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
 chart:'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
 sliders:'<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
 bank:'<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
 brief:'<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
 folder:'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
 building:'<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
 warn:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
 okc:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
 xc:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
 phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
 mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
 paperclip:'<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
 headset:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
 camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
 key:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
 user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 dots:'<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
 panel:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
 msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
 archive:'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
 card:'<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
 copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
 grip:'<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
 up:'<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',dn:'<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
 undo:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
 filter:'<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
 qr:'<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
 send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
 bot:'<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
 trend:'<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
 upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
 pause:'<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
 play:'<polygon points="6 3 20 12 6 21 6 3"/>',
 map:'<path d="M14.1 4.4 9 2 3 5v15l6-3 6 3 6-3V2l-6 3Z"/><path d="M9 2v15"/><path d="M15 5v15"/>',
 clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
 tag:'<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2 2 0 0 0 2.82 0l7.17-7.17a2 2 0 0 0 0-2.82Z"/><circle cx="7.5" cy="7.5" r=".5"/>',
};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;

/* ---------- état global ---------- */
const S={
  lang:'fr',theme:'auto',collapsed:false,route:'dashboard',stage:'login',user:null,pending:null,authMsg:'',
  companyId:null,roleId:null,simRole:null,
  prefs:{dateFmt:'DD/MM/YYYY',numFmt:'auto',realtime:true},
  ui:{loading:false,dd:null,open:{},mnav:false,chat:false,nf:{cat:'all',prio:'all',when:'all',tab:'all'},sq:'',smod:'all',shist:[]},
  modal:null,confirm:null,toasts:[],tbl:{},ctx:{}
};
const PLATFORM={};
const DB={};
const RES={};          // configs de ressources
const RES_ORDER=[];
const VIEWS={};        // vues spécialisées : id -> fonction(...) => html
const AFTER={};        // post-rendu (graphiques)
const ACT={};          // actions déclenchées par data-act
const curCompany=()=>PLATFORM.companies&&PLATFORM.companies.find(c=>c.id===S.companyId);
const curDB=()=>DB[S.companyId];
const numLoc=()=>S.prefs.numFmt==='en'?'en-US':S.prefs.numFmt==='fr'?'fr-FR':(S.lang==='en'?'en-US':'fr-FR');
const curCode=()=>{const c=curCompany();return c?c.currency:'USD'};
const _decC={};
const decOf=cur=>{if(cur==='XOF'||cur==='CDF'||cur==='XAF')return 0;if(cur in _decC)return _decC[cur];let d=2;try{d=new Intl.NumberFormat('en',{style:'currency',currency:cur}).resolvedOptions().maximumFractionDigits}catch(e){}return _decC[cur]=d};
function money(n,cur){cur=cur||curCode();const d=decOf(cur);n=Number(n)||0;try{return new Intl.NumberFormat(numLoc(),{style:'currency',currency:cur,minimumFractionDigits:d,maximumFractionDigits:d}).format(n)}catch(e){return n.toFixed(d)+' '+cur}}
function fmtNum(n,d=0){try{return new Intl.NumberFormat(numLoc(),{maximumFractionDigits:d,minimumFractionDigits:d}).format(Number(n)||0)}catch(e){return String(n)}}
function fmtDate(d){if(!d)return '—';try{if(typeof dayjs!=='undefined')return dayjs(d).format(S.prefs.dateFmt)}catch(e){}const x=String(d).slice(0,10).split('-');return x[2]+'/'+x[1]+'/'+x[0]}
function fmtDT(d){if(!d)return '—';try{if(typeof dayjs!=='undefined'){const c=curCompany();let x=dayjs(d);if(c&&c.tz&&x.tz)x=x.tz(c.tz);return x.format(S.prefs.dateFmt+' HH:mm')}}catch(e){}return String(d).replace('T',' ').slice(0,16)}
const fmtPct=n=>fmtNum(n,1)+' %';
const initials=n=>String(n||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();

/* ---------- RBAC centralisé (le Back-end devra revérifier chaque opération) ---------- */
const MODS=[['dashboard',['Tableau de bord','Dashboard']],['sales',['Ventes','Sales']],['purchases',['Achats','Purchases']],['stock',['Stocks','Stock']],['contacts',['Clients et fournisseurs','Customers & suppliers']],['accounting',['Comptabilité et finances','Accounting & finance']],['hr',['Ressources humaines et paie','HR & payroll']],['delivery',['Livraisons et transport','Delivery & transport']],['documents',['Documents','Documents']],['reports',['Rapports','Reports']],['settings',['Paramètres','Settings']]];
const ACTS=['view','create','edit','validate','delete','export','print'];
const ACT_LB={view:['Consulter','View'],create:['Créer','Create'],edit:['Modifier','Edit'],validate:['Valider','Validate'],delete:['Supprimer','Delete'],export:['Exporter','Export'],print:['Imprimer','Print']};
function defaultRoles(){
  const A=ACTS.slice(),V=['view'],VEP=['view','export','print'];
  const mk=(id,n,perms)=>({id,name:n,system:true,perms:Object.assign(Object.fromEntries(MODS.map(m=>[m[0],[]])),perms)});
  const allp=Object.fromEntries(MODS.map(m=>[m[0],A]));
  const R=[
   mk('owner',['Propriétaire','Owner'],allp),
   mk('admin',['Administrateur','Administrator'],allp),
   mk('accountant',['Comptable','Accountant'],{dashboard:VEP,sales:VEP,purchases:VEP,contacts:V,accounting:A,hr:V,documents:VEP,reports:A,settings:V,delivery:V,stock:V}),
   mk('cashier',['Caissier','Cashier'],{dashboard:V,sales:['view','create','print'],contacts:['view','create'],stock:V,documents:['view','print']}),
   mk('seller',['Vendeur','Seller'],{dashboard:V,sales:['view','create','edit','print'],contacts:['view','create','edit'],stock:V,documents:V,delivery:V}),
   mk('stockmgr',['Gestionnaire de stock','Stock manager'],{dashboard:V,stock:A,purchases:['view','create','edit','print'],contacts:V,delivery:['view','create','edit'],reports:['view','export'],documents:V}),
   mk('auditor',['Auditeur','Auditor'],Object.fromEntries(MODS.map(m=>[m[0],VEP])))
  ];
  R.find(x=>x.id==='cashier').feats=['pos','invoice-new','my-day'];
  return R;
}
function curRole(){const d=curDB();return d&&d.roles.find(r=>r.id===S.roleId)}
function can(mod,act='view'){
  if(!S.user)return false;
  if(S.user.agent)return false;
  if(S.user.central)return mod==='admin'||mod==='account'||mod==='help';
  if(mod==='account'||mod==='help')return true;
  const r=curRole();if(!(r&&r.perms[mod]&&r.perms[mod].includes(act)))return false;
  if(r.feats){const fm=roleMods(r);if(!fm||!fm.has(mod))return false}
  if(roMode()&&!['view','export','print'].includes(act))return mod==='settings'&&act==='edit'&&S.route==='set-subscription';
  return true;
}
function roMode(){const c=curCompany();return !!c&&(c.status==='expired'||c.status==='suspended'||(c.status==='trial'&&c.end<today()))}
function guard(mod,act){if(can(mod,act))return true;toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return false}

/* ---------- notifications visuelles (type Sonner) ---------- */
function toast(type,title,desc,ms=3800){
  const id=uid('t');S.toasts.push({id,type,title,desc});renderToasts();
  setTimeout(()=>{S.toasts=S.toasts.filter(x=>x.id!==id);renderToasts()},ms);
}
function renderToasts(){
  const el=document.getElementById('toast-root');if(!el)return;
  const icn={success:'okc',error:'xc',warning:'warn',info:'info'};
  el.innerHTML=S.toasts.map(x=>`<div class="toast ${x.type}" role="status">${ic(icn[x.type]||'info')}<div><div class="tt">${esc(x.title)}</div>${x.desc?`<div class="td">${esc(x.desc)}</div>`:''}</div></div>`).join('');
}
/* ---------- confirmation avant opération sensible ---------- */
function confirmDlg(o){S.confirm=Object.assign({typed:''},o);renderConfirm()}
function renderConfirm(){
  const el=document.getElementById('confirm-root');if(!el)return;const c=S.confirm;
  if(!c){el.innerHTML='';return}
  el.innerHTML=`<div class="ovl top" data-act="cf-bg"><div class="modal s" role="alertdialog" aria-modal="true">
   <div class="modal-h"><span class="${c.danger?'bd red':'bd orange'}" style="padding:2px 8px">${ic(c.danger?'warn':'info','s')}</span><h3>${esc(lb(c.title))}</h3></div>
   <div class="modal-b col"><p>${lb(c.text)}</p>${c.typed?`<div class="fld"><label class="l" for="cf-typed">${esc(lb(['Tapez','Type']))} « ${esc(c.typed)} » ${esc(lb(['pour confirmer','to confirm']))}</label><input id="cf-typed" class="inp" autocomplete="off"></div>`:''}</div>
   <div class="modal-f"><button class="btn" data-act="cf-no">${t('cancel')}</button><button class="btn ${c.danger?'dng':'pri'}" id="cf-yes" data-act="cf-yes" ${c.typed?'disabled':''}>${esc(lb(c.yes||T.confirm))}</button></div></div></div>`;
  const ti=document.getElementById('cf-typed');
  if(ti){ti.addEventListener('input',()=>{document.getElementById('cf-yes').disabled=ti.value.trim()!==c.typed});ti.focus()}
}
ACT['cf-no']=()=>{S.confirm=null;renderConfirm()};
ACT['cf-bg']=(el,e)=>{if(e.target===el)ACT['cf-no']()};
ACT['cf-yes']=()=>{const c=S.confirm;S.confirm=null;renderConfirm();if(c&&c.onYes)c.onYes()};

/* ---------- jeux de noms pour les données fictives ---------- */
const POOL={
 first:['Patrick','Grâce','Dieudonné','Nadège','Jean-Pierre','Sarah','Fabrice','Mireille','Christian','Esther','Gédéon','Léa','Trésor','Annie','Blaise','Rachel','Hervé','Prisca','Samuel','Naomie'],
 last:['Mbuyi','Ilunga','Tshibanda','Kabongo','Mukendi','Lukusa','Ngoy','Kasongo','Mwamba','Banza','Kalala','Nsimba','Makiese','Bakala','Kitenge','Mutombo','Kayembe','Ntumba','Mpoyi','Luyeye'],
 firstCI:['Aya','Koffi','Awa','Yao','Mariam','Serge','Fatou','Lazare','Adjoua','Ibrahim','Estelle','Kouadio','Nadia','Désiré','Salimata','Brice'],
 lastCI:['Kouassi','Koné','Traoré','Bamba','Ouattara','Diabaté','Yao','Konan','Coulibaly','Soro','Touré','Gnagne'],
 biz:['Pharmacie Mama Yemo','Restaurant Le Cinquantenaire','Ets Kabeya et Fils','Hôtel Sunrise','Quincaillerie du Peuple','Cyber Espace Gombe','Librairie Moderne','Salon Beauté Divine','Garage Express Limete','École Les Aigles','Supermarché Bon Marché','Boulangerie Saint-Michel','Clinique Espoir','Imprimerie Nouvelle Ère','Agence Horizon','Boutique Elikya','Dépôt Central Matete','Maison du Sourire','Cantine Les Délices','Atelier Couture Divine'],
 bizCI:['Maquis du Plateau','Pharmacie Les Lagunes','Superette Cocody','Hôtel Ivoire Sud','Quincaillerie Treichville','Boulangerie Yopougon','Clinique Sainte-Anne','Librairie Adjamé','Salon Prestige','Garage Marcory','École Les Palmiers','Traiteur Abobo'],
 sup:['Brasimba Distribution','AgroCongo Import','Papeterie Générale','TechnoSolar Import','HygiPlus Afrique','Transafrica Logistics','Minoterie du Centre','OilPalm Trading','ElectroMarché','Emballages du Fleuve'],
 city:['Kinshasa','Gombe','Limete','Lemba','Matete','Ngaliema','Kintambo','Bandalungwa']
};
const CATS=[['bev',['Boissons','Beverages']],['groc',['Épicerie','Groceries']],['hyg',['Hygiène','Hygiene']],['stat',['Papeterie','Stationery']],['elec',['Électronique','Electronics']],['serv',['Services','Services']]];
const CATALOG=[
 ['Eau minérale 1,5 L','bev','btl',1.2,0.8,16,80,1],['Jus d’orange 1 L','bev','btl',2.4,1.6,16,40,1],['Soda cola 33 cl','bev','btl',0.8,0.5,16,120,1],['Bière locale 65 cl','bev','btl',1.6,1.1,16,100,1],['Lait UHT 1 L','bev','btl',1.9,1.4,16,50,1],
 ['Riz long grain 25 kg','groc','sac',24,19,0,20,0],['Huile végétale 5 L','groc','btl',11,8.5,16,25,0],['Sucre 1 kg','groc','pqt',1.7,1.2,0,60,0],['Farine de maïs 25 kg','groc','sac',19,14.5,0,20,0],['Sel fin 1 kg','groc','pqt',0.6,0.35,0,60,0],['Tomate concentrée 400 g','groc','bte',1.5,1,16,40,1],['Spaghetti 500 g','groc','pqt',1.3,0.9,16,50,0],
 ['Savon de toilette','hyg','pce',0.9,0.55,16,100,0],['Détergent 1 kg','hyg','pqt',3.4,2.4,16,40,0],['Papier hygiénique x12','hyg','pqt',5.5,3.9,16,30,0],['Dentifrice 100 ml','hyg','pce',1.8,1.1,16,60,0],
 ['Rame papier A4','stat','rame',5.2,3.8,16,30,0],['Cahier 96 pages','stat','pce',1.1,0.65,16,100,0],['Stylos bille x50','stat','bte',7,4.8,16,20,0],['Cartouche d’encre noire','stat','pce',24,17,16,10,0],
 ['Chargeur USB-C 20 W','elec','pce',12,7.5,16,15,0],['Écouteurs filaires','elec','pce',6,3.4,16,25,0],['Ampoule LED 9 W','elec','pce',2.5,1.5,16,60,0],['Multiprise 5 prises','elec','pce',9,6,16,20,0],['Lampe solaire 10 W','elec','pce',18,12,16,12,0],
 ['Livraison express','serv','svc',5,0,16,0,0],['Installation sur site','serv','svc',30,0,16,0,0],['Maintenance mensuelle','serv','svc',45,0,16,0,0],['Formation utilisateur (2 h)','serv','svc',40,0,16,0,0]
];
/* options select usuelles */
const PAY_METHODS=[['cash',['Espèces','Cash']],['mobile',['Mobile Money','Mobile Money']],['card',['Carte bancaire','Bank card']],['bank',['Virement bancaire','Bank transfer']]];
const pmLabel=v=>lb((PAY_METHODS.find(x=>x[0]===v)||[0,[v,v]])[1]);

/* =====================================================================
   Pays, monnaies et fuseaux du monde entier (Afrique en premier, puis Europe, Amériques, Asie, Océanie).
   Les noms de pays et de monnaies viennent du navigateur (Intl.DisplayNames), en français et en anglais.
   Chaque ligne : code ISO du pays | monnaie ISO 4217 | fuseau horaire IANA | continent | TVA standard (%) si connue.
   ===================================================================== */
const WORLD_RAW=`DZ|DZD|Africa/Algiers|AF|19
AO|AOA|Africa/Luanda|AF|14
BJ|XOF|Africa/Porto-Novo|AF|18
BW|BWP|Africa/Gaborone|AF|14
BF|XOF|Africa/Ouagadougou|AF|18
BI|BIF|Africa/Bujumbura|AF|18
CV|CVE|Atlantic/Cape_Verde|AF|15
CM|XAF|Africa/Douala|AF|19.25
CF|XAF|Africa/Bangui|AF|19
TD|XAF|Africa/Ndjamena|AF|18
KM|KMF|Indian/Comoro|AF|10
CG|XAF|Africa/Brazzaville|AF|18
CD|USD|Africa/Kinshasa|AF|16
CI|XOF|Africa/Abidjan|AF|18
DJ|DJF|Africa/Djibouti|AF|10
EG|EGP|Africa/Cairo|AF|14
GQ|XAF|Africa/Malabo|AF|15
ER|ERN|Africa/Asmara|AF|
SZ|SZL|Africa/Mbabane|AF|15
ET|ETB|Africa/Addis_Ababa|AF|15
GA|XAF|Africa/Libreville|AF|18
GM|GMD|Africa/Banjul|AF|15
GH|GHS|Africa/Accra|AF|15
GN|GNF|Africa/Conakry|AF|18
GW|XOF|Africa/Bissau|AF|15
KE|KES|Africa/Nairobi|AF|16
LS|LSL|Africa/Maseru|AF|15
LR|LRD|Africa/Monrovia|AF|10
LY|LYD|Africa/Tripoli|AF|
MG|MGA|Indian/Antananarivo|AF|20
MW|MWK|Africa/Blantyre|AF|16.5
ML|XOF|Africa/Bamako|AF|18
MR|MRU|Africa/Nouakchott|AF|16
MU|MUR|Indian/Mauritius|AF|15
MA|MAD|Africa/Casablanca|AF|20
MZ|MZN|Africa/Maputo|AF|16
NA|NAD|Africa/Windhoek|AF|15
NE|XOF|Africa/Niamey|AF|19
NG|NGN|Africa/Lagos|AF|7.5
RW|RWF|Africa/Kigali|AF|18
ST|STN|Africa/Sao_Tome|AF|15
SN|XOF|Africa/Dakar|AF|18
SC|SCR|Indian/Mahe|AF|15
SL|SLE|Africa/Freetown|AF|15
SO|SOS|Africa/Mogadishu|AF|
ZA|ZAR|Africa/Johannesburg|AF|15
SS|SSP|Africa/Juba|AF|18
SD|SDG|Africa/Khartoum|AF|17
TZ|TZS|Africa/Dar_es_Salaam|AF|18
TG|XOF|Africa/Lome|AF|18
TN|TND|Africa/Tunis|AF|19
UG|UGX|Africa/Kampala|AF|18
ZM|ZMW|Africa/Lusaka|AF|16
ZW|ZWG|Africa/Harare|AF|15
AL|ALL|Europe/Tirane|EU|20
AD|EUR|Europe/Andorra|EU|4.5
AT|EUR|Europe/Vienna|EU|20
BY|BYN|Europe/Minsk|EU|20
BE|EUR|Europe/Brussels|EU|21
BA|BAM|Europe/Sarajevo|EU|17
BG|EUR|Europe/Sofia|EU|20
HR|EUR|Europe/Zagreb|EU|25
CY|EUR|Asia/Nicosia|EU|19
CZ|CZK|Europe/Prague|EU|21
DK|DKK|Europe/Copenhagen|EU|25
EE|EUR|Europe/Tallinn|EU|24
FI|EUR|Europe/Helsinki|EU|25.5
FR|EUR|Europe/Paris|EU|20
DE|EUR|Europe/Berlin|EU|19
GR|EUR|Europe/Athens|EU|24
HU|HUF|Europe/Budapest|EU|27
IS|ISK|Atlantic/Reykjavik|EU|24
IE|EUR|Europe/Dublin|EU|23
IT|EUR|Europe/Rome|EU|22
LV|EUR|Europe/Riga|EU|21
LI|CHF|Europe/Vaduz|EU|8.1
LT|EUR|Europe/Vilnius|EU|21
LU|EUR|Europe/Luxembourg|EU|17
MT|EUR|Europe/Malta|EU|18
MD|MDL|Europe/Chisinau|EU|20
MC|EUR|Europe/Monaco|EU|20
ME|EUR|Europe/Podgorica|EU|21
NL|EUR|Europe/Amsterdam|EU|21
MK|MKD|Europe/Skopje|EU|18
NO|NOK|Europe/Oslo|EU|25
PL|PLN|Europe/Warsaw|EU|23
PT|EUR|Europe/Lisbon|EU|23
RO|RON|Europe/Bucharest|EU|21
RU|RUB|Europe/Moscow|EU|22
SM|EUR|Europe/San_Marino|EU|
RS|RSD|Europe/Belgrade|EU|20
SK|EUR|Europe/Bratislava|EU|23
SI|EUR|Europe/Ljubljana|EU|22
ES|EUR|Europe/Madrid|EU|21
SE|SEK|Europe/Stockholm|EU|25
CH|CHF|Europe/Zurich|EU|8.1
UA|UAH|Europe/Kyiv|EU|20
GB|GBP|Europe/London|EU|20
VA|EUR|Europe/Vatican|EU|
XK|EUR|Europe/Belgrade|EU|18
AG|XCD|America/Antigua|AM|15
AR|ARS|America/Argentina/Buenos_Aires|AM|21
BS|BSD|America/Nassau|AM|10
BB|BBD|America/Barbados|AM|17.5
BZ|BZD|America/Belize|AM|12.5
BO|BOB|America/La_Paz|AM|13
BR|BRL|America/Sao_Paulo|AM|
CA|CAD|America/Toronto|AM|5
CL|CLP|America/Santiago|AM|19
CO|COP|America/Bogota|AM|19
CR|CRC|America/Costa_Rica|AM|13
CU|CUP|America/Havana|AM|
DM|XCD|America/Dominica|AM|15
DO|DOP|America/Santo_Domingo|AM|18
EC|USD|America/Guayaquil|AM|15
SV|USD|America/El_Salvador|AM|13
GD|XCD|America/Grenada|AM|15
GT|GTQ|America/Guatemala|AM|12
GY|GYD|America/Guyana|AM|14
HT|HTG|America/Port-au-Prince|AM|10
HN|HNL|America/Tegucigalpa|AM|15
JM|JMD|America/Jamaica|AM|15
MX|MXN|America/Mexico_City|AM|16
NI|NIO|America/Managua|AM|15
PA|PAB|America/Panama|AM|7
PY|PYG|America/Asuncion|AM|10
PE|PEN|America/Lima|AM|18
KN|XCD|America/St_Kitts|AM|17
LC|XCD|America/St_Lucia|AM|12.5
VC|XCD|America/St_Vincent|AM|16
SR|SRD|America/Paramaribo|AM|
TT|TTD|America/Port_of_Spain|AM|12.5
US|USD|America/New_York|AM|0
UY|UYU|America/Montevideo|AM|22
VE|VES|America/Caracas|AM|16
AF|AFN|Asia/Kabul|AS|
AM|AMD|Asia/Yerevan|AS|20
AZ|AZN|Asia/Baku|AS|18
BH|BHD|Asia/Bahrain|AS|10
BD|BDT|Asia/Dhaka|AS|15
BT|BTN|Asia/Thimphu|AS|
BN|BND|Asia/Brunei|AS|
KH|KHR|Asia/Phnom_Penh|AS|10
CN|CNY|Asia/Shanghai|AS|13
GE|GEL|Asia/Tbilisi|AS|18
IN|INR|Asia/Kolkata|AS|18
ID|IDR|Asia/Jakarta|AS|11
IR|IRR|Asia/Tehran|AS|10
IQ|IQD|Asia/Baghdad|AS|
IL|ILS|Asia/Jerusalem|AS|18
JP|JPY|Asia/Tokyo|AS|10
JO|JOD|Asia/Amman|AS|16
KZ|KZT|Asia/Almaty|AS|16
KW|KWD|Asia/Kuwait|AS|
KG|KGS|Asia/Bishkek|AS|12
LA|LAK|Asia/Vientiane|AS|10
LB|LBP|Asia/Beirut|AS|11
MY|MYR|Asia/Kuala_Lumpur|AS|
MV|MVR|Indian/Maldives|AS|
MN|MNT|Asia/Ulaanbaatar|AS|10
MM|MMK|Asia/Yangon|AS|
NP|NPR|Asia/Kathmandu|AS|13
KP|KPW|Asia/Pyongyang|AS|
OM|OMR|Asia/Muscat|AS|5
PK|PKR|Asia/Karachi|AS|18
PH|PHP|Asia/Manila|AS|12
QA|QAR|Asia/Qatar|AS|
SA|SAR|Asia/Riyadh|AS|15
SG|SGD|Asia/Singapore|AS|9
KR|KRW|Asia/Seoul|AS|10
LK|LKR|Asia/Colombo|AS|18
SY|SYP|Asia/Damascus|AS|
TJ|TJS|Asia/Dushanbe|AS|15
TH|THB|Asia/Bangkok|AS|7
TL|USD|Asia/Dili|AS|
TR|TRY|Europe/Istanbul|AS|20
TM|TMT|Asia/Ashgabat|AS|
AE|AED|Asia/Dubai|AS|5
UZ|UZS|Asia/Tashkent|AS|12
VN|VND|Asia/Ho_Chi_Minh|AS|10
YE|YER|Asia/Aden|AS|
PS|ILS|Asia/Gaza|AS|
TW|TWD|Asia/Taipei|AS|5
HK|HKD|Asia/Hong_Kong|AS|
MO|MOP|Asia/Macau|AS|
AU|AUD|Australia/Sydney|OC|10
FJ|FJD|Pacific/Fiji|OC|15
KI|AUD|Pacific/Tarawa|OC|
MH|USD|Pacific/Majuro|OC|
FM|USD|Pacific/Pohnpei|OC|
NR|AUD|Pacific/Nauru|OC|
NZ|NZD|Pacific/Auckland|OC|15
PW|USD|Pacific/Palau|OC|
PG|PGK|Pacific/Port_Moresby|OC|10
WS|WST|Pacific/Apia|OC|15
SB|SBD|Pacific/Guadalcanal|OC|
TO|TOP|Pacific/Tongatapu|OC|15
TV|AUD|Pacific/Funafuti|OC|
VU|VUV|Pacific/Efate|OC|12.5`;
const WORLD_CONT={AF:['Afrique','Africa'],EU:['Europe','Europe'],AM:['Amériques','Americas'],AS:['Asie','Asia'],OC:['Océanie','Oceania']};
const WORLD=(()=>{
  const dn=(l,t)=>{try{return new Intl.DisplayNames([l],{type:t})}catch(e){return null}};
  const rf=dn('fr','region'),re=dn('en','region');
  const FR_FIX={CD:'RDC',XK:'Kosovo'},EN_FIX={CD:'DR Congo',XK:'Kosovo'};
  const order={AF:0,EU:1,AM:2,AS:3,OC:4};
  const out=WORLD_RAW.split('\n').map(l=>{const p=l.split('|');const cc=p[0];
    let fr=FR_FIX[cc]||(rf&&rf.of(cc))||cc,en=EN_FIX[cc]||(re&&re.of(cc))||cc;if(fr===cc&&en!==cc)fr=en;
    return {cc,cur:p[1],tz:p[2],ct:p[3],vat:p[4]===''||p[4]==null?null:+p[4],fr,en}});
  out.sort((a,b)=>order[a.ct]-order[b.ct]||a.fr.localeCompare(b.fr,'fr'));
  return out;
})();
const WORLD_BY_CC={};WORLD.forEach(w=>{WORLD_BY_CC[w.cc]=w});
const WORLD_BY_NAME={};WORLD.forEach(w=>{WORLD_BY_NAME[w.fr]=w;WORLD_BY_NAME[w.en]=w});
/* ancien format conservé : [nom français, monnaie, fuseau, code ISO, nom anglais] */
const COUNTRIES=WORLD.map(w=>[w.fr,w.cur,w.tz,w.cc,w.en]);
const countryOpts=()=>WORLD.map(w=>[w.fr,[w.fr,w.en]]);
/* monnaies : toutes celles utilisées par les pays ci-dessus (+ quelques monnaies de référence) */
const CUR_FIRST=['USD','CDF','EUR','XOF','XAF','GBP'];
const CUR_DN={fr:(()=>{try{return new Intl.DisplayNames(['fr'],{type:'currency'})}catch(e){return null}})(),en:(()=>{try{return new Intl.DisplayNames(['en'],{type:'currency'})}catch(e){return null}})()};
const CUR_CODES=(()=>{const s=new Set(CUR_FIRST);WORLD.forEach(w=>s.add(w.cur));['CNY','JPY','CHF','CAD','AUD','INR','AED','SAR','TRY','BRL','MXN','RUB'].forEach(c=>s.add(c));
  const rest=[...s].filter(c=>!CUR_FIRST.includes(c)).sort();return CUR_FIRST.concat(rest)})();
const curName=(c,lang)=>{const d=CUR_DN[lang==='en'?'en':'fr'];let n='';try{n=d?d.of(c):''}catch(e){}if(c==='CDF'&&lang!=='en')return 'Franc congolais';if(c==='XOF'&&lang!=='en')return 'Franc CFA (BCEAO)';if(c==='XAF'&&lang!=='en')return 'Franc CFA (BEAC)';if(c==='XOF')return 'West African CFA franc';if(c==='XAF')return 'Central African CFA franc';n=n&&n!==c?n:c;return n.charAt(0).toUpperCase()+n.slice(1)};
const _symC={};
const curSymbol=c=>{if(c in _symC)return _symC[c];let s=c;try{const p=new Intl.NumberFormat('fr',{style:'currency',currency:c,currencyDisplay:'narrowSymbol'}).formatToParts(0).find(x=>x.type==='currency');if(p&&p.value)s=p.value}catch(e){}return _symC[c]=s};
const curOpts=()=>CUR_CODES.map(c=>[c,[c+' — '+curName(c,'fr'),c+' — '+curName(c,'en')]]);
/* monnaie secondaire proposée à la création d'une entreprise */
const defSecCur=(cur,cc)=>{if(cc==='CD'&&cur==='USD')return ['CDF'];const w=WORLD_BY_CC[cc];const loc=w&&w.cur;if(cur!=='USD')return ['USD'];return loc&&loc!=='USD'?[loc]:['EUR']};


/* =====================================================================
   Plateforme (administration centrale), registre de ressources, calculs métier
   ===================================================================== */
const CROLES={
 super:{n:['Super administrateur','Super administrator'],pages:'*'},
 subs:{n:['Responsable des abonnements','Subscriptions manager'],pages:['adm-dashboard','adm-subs','adm-plans','adm-quotas','adm-pay','adm-trials','adm-stats']},
 acct:{n:['Comptable central','Central accountant'],pages:['adm-dashboard','adm-pay','adm-subs','adm-stats']},
 support:{n:['Support technique','Technical support'],pages:['adm-dashboard','adm-support','adm-monitor','adm-companies']},
 cmgr:{n:['Gestionnaire des entreprises','Companies manager'],pages:['adm-dashboard','adm-companies','adm-trials','adm-stats']}
};
const ADM_WRITE={companies:['super','cmgr'],cusers:['super'],subs:['super','subs'],plans:['super','subs'],pay:['super','subs','acct'],tickets:['super','support'],audit:[]};
function canAdminPage(id){const u=S.user;if(!u||!u.central)return false;const r=CROLES[u.crole];return !!r&&(r.pages==='*'||r.pages.includes(id))}
function adminCan(k,act){const u=S.user;if(!u||!u.central)return false;if(act==='view'||act==='export'||act==='print')return true;return (ADM_WRITE[k]||ADM_WRITE[(RES[k]||{}).wkey]||[]).includes(u.crole)}
const ROLE_DISC={owner:100,admin:50,accountant:0,cashier:5,seller:10,stockmgr:0,auditor:0};

function initPlatform(){
  RND=mkRng(2026);const T0=today();
  PLATFORM.users=[
   {id:'u1',name:'Patrick Mbuyi',email:'patrick@demo.kinapp',phone:'+243810000001',twofa:false,mem:{c1:'owner',c2:'accountant',c3:'auditor'}},
   {id:'u2',name:'Chantal Ilunga',email:'chantal@demo.kinapp',phone:'+243810000002',twofa:false,mem:{c1:'cashier'}},
   {id:'u3',name:'Joël Tshibanda',email:'joel@demo.kinapp',phone:'+243810000003',twofa:true,mem:{c1:'stockmgr',c2:'seller'}}
  ];
  PLATFORM.cusers=[
   {id:'u9',name:'Équipe KinApp',email:'admin@kinapp.demo',phone:'+243810000099',crole:'super',central:true,twofa:true,status:'active',last:addD(T0,0)},
   {id:'u8',name:'Support KinApp',email:'support@kinapp.demo',phone:'+243810000098',crole:'support',central:true,twofa:false,status:'active',last:addD(T0,-1)},
   {id:'u81',name:'Constant Kabeya',email:'constant@kinapp.demo',phone:'+243810000081',crole:'support',central:true,twofa:false,status:'active',last:addD(T0,0)},
   {id:'u82',name:'Grâce Mukendi',email:'grace@kinapp.demo',phone:'+243810000082',crole:'support',central:true,twofa:false,status:'active',last:addD(T0,0)},
   {id:'u83',name:'Merveille Lutumba',email:'merveille@kinapp.demo',phone:'+243810000083',crole:'support',central:true,twofa:false,status:'active',last:addD(T0,-1)},
   {id:'u84',name:'Esther Bokolo',email:'esther@kinapp.demo',phone:'+243810000084',crole:'support',central:true,twofa:false,status:'active',last:addD(T0,-2)},
   {id:'u7',name:'Aline Mavungu',email:'aline@kinapp.demo',phone:'+243810000097',crole:'subs',central:true,twofa:true,status:'active',last:addD(T0,-2)},
   {id:'u6',name:'Rodrigue Mpia',email:'rodrigue@kinapp.demo',phone:'+243810000096',crole:'acct',central:true,twofa:true,status:'active',last:addD(T0,-3)},
   {id:'u5',name:'Elsie Nzuzi',email:'elsie@kinapp.demo',phone:'+243810000095',crole:'cmgr',central:true,twofa:false,status:'suspended',last:addD(T0,-30)}
  ];
  PLATFORM.plans=[
   {id:'starter',name:'Starter',priceM:15,priceY:150,users:3,storage:5,docs:300,api:2000,active:true,desc:'Petits commerces'},
   {id:'pro',name:'Pro',priceM:39,priceY:390,users:10,storage:25,docs:2000,api:20000,active:true,desc:'PME en croissance'},
   {id:'business',name:'Business',priceM:99,priceY:990,users:40,storage:100,docs:10000,api:100000,active:true,desc:'Organisations multi-équipes'}
  ];
  const C=(id,name,legal,country,cc,currency,tz,plan,cycle,status,dEnd,users,stor,docs,api,owner)=>({id,name,legal,country,cc,currency,tz,plan,cycle,status,start:addD(T0,-200),end:addD(T0,dEnd),trialEnd:status==='trial'?addD(T0,dEnd):'',users,storage:stor,docs,api,owner,ownerEmail:owner.toLowerCase().replace(/[^a-z]+/g,'.')+'@exemple.cd',city:''});
  PLATFORM.companies=[
   Object.assign(C('c1','Boutique Centrale Kinshasa','SARL','RDC','CD','USD','Africa/Kinshasa','pro','monthly','active',23,6,8.4,1240,9100,'Patrick Mbuyi'),{city:'Kinshasa',cur2:['CDF']}),
   Object.assign(C('c2','Lemba Distribution','SAS','RDC','CD','USD','Africa/Kinshasa','starter','monthly','trial',4,3,1.1,120,600,'Marie Kabasele'),{city:'Kinshasa',cur2:['CDF']}),
   Object.assign(C('c3','Abidjan Fresh','SA','Côte d’Ivoire','CI','XOF','Africa/Abidjan','starter','annual','expired',-6,2,2.7,210,900,'Yao Koffi'),{city:'Abidjan',cur2:['USD']}),
   C('c4','Pharmacie Nouvelle Espérance','SARL','RDC','CD','USD','Africa/Kinshasa','pro','annual','active',140,5,6.2,890,7300,'Dr Esther Kalala'),
   C('c5','Transports Kasaï Express','SARL','RDC','CD','USD','Africa/Lubumbashi','business','monthly','active',12,18,41,5400,48000,'Gédéon Mukendi'),
   C('c6','Atelier Couture Divine','Ets','RDC','CD','CDF','Africa/Kinshasa','starter','monthly','pending',0,1,0,0,0,'Annie Ngoy'),
   C('c7','Boulangerie Saint-Michel','SARL','RDC','CD','USD','Africa/Kinshasa','starter','monthly','suspended',-40,3,1.9,260,1200,'Blaise Kitenge'),
   C('c8','Maison Teranga','SARL','Sénégal','SN','XOF','Africa/Dakar','pro','monthly','active',9,7,5.5,700,6400,'Awa Diop'),
   C('c9','Savana Retail','Ltd','Kenya','KE','KES','Africa/Nairobi','business','annual','active',200,22,63,7200,52000,'Wanjiru Otieno'),
   C('c10','Cabinet Horizon Conseil','SARL','Cameroun','CM','XAF','Africa/Douala','pro','annual','active',77,4,3.3,410,3100,'Samuel Etoa')
  ];
  PLATFORM.subs=PLATFORM.companies.filter(c=>c.status!=='pending').map((c,i)=>({id:'s'+(i+1),company:c.id,plan:c.plan,cycle:c.cycle,start:c.start,end:c.end,status:c.status==='trial'?'trial':c.status==='expired'||c.status==='suspended'?(c.status==='expired'?'expired':'suspended'):'active',amount:(PLATFORM.plans.find(p=>p.id===c.plan)||{})[c.cycle==='annual'?'priceY':'priceM']}));
  const meth=['mobile','card','bank'];
  PLATFORM.pay=PLATFORM.companies.filter(c=>c.status!=='pending').slice(0,9).flatMap((c,i)=>[0,1].map(j=>({id:'p'+i+j,company:c.id,plan:c.plan,cycle:c.cycle,method:meth[(i+j)%3],ref:'REF-'+(48210+i*7+j),amount:(PLATFORM.plans.find(p=>p.id===c.plan)||{})[c.cycle==='annual'?'priceY':'priceM'],date:addD(T0,-(j*30+i*3)),status:'validated',proof:'justificatif-'+(i+1)+(j?'b':'a')+'.pdf'})));
  PLATFORM.pay.push({id:'pp1',company:'c2',plan:'pro',cycle:'monthly',method:'mobile',ref:'MM-77310921',amount:39,date:addD(T0,-1),status:'pending',proof:'capture-mobile-money.png'},
                    {id:'pp2',company:'c3',plan:'starter',cycle:'annual',method:'bank',ref:'VIR-CI-20931',amount:150,date:addD(T0,-2),status:'pending',proof:'avis-virement.pdf'},
                    {id:'pp3',company:'c8',plan:'pro',cycle:'monthly',method:'card',ref:'CB-5521',amount:39,date:addD(T0,-3),status:'rejected',proof:'recu-cb.pdf'});
  PLATFORM.tickets=[
   {id:'t1',number:'SUP-1042',company:'c1',subject:'Impossible d’imprimer un reçu',prio:'normal',status:'open',date:addD(T0,-1),owner:'Support KinApp'},
   {id:'t2',number:'SUP-1041',company:'c5',subject:'Demande d’augmentation de quota API',prio:'high',status:'open',date:addD(T0,-2),owner:'Aline Mavungu'},
   {id:'t3',number:'SUP-1037',company:'c8',subject:'Question sur la clôture d’exercice',prio:'low',status:'closed',date:addD(T0,-9),owner:'Support KinApp'},
   {id:'t4',number:'SUP-1030',company:'c3',subject:'Renouvellement et accès aux archives',prio:'high',status:'pending',date:addD(T0,-4),owner:'Aline Mavungu'}
  ];
  PLATFORM.audit=[
   {id:'a1',ts:addD(T0,0)+'T08:12',who:'Équipe KinApp',txt:'Création de l’espace « Cabinet Horizon Conseil » (essai 7 jours activé)',ip:'41.243.x.x',sens:true},
   {id:'a2',ts:addD(T0,-1)+'T15:40',who:'Aline Mavungu',txt:'Validation du paiement REF-48210 (Mobile Money)',ip:'41.243.x.x',sens:true},
   {id:'a3',ts:addD(T0,-2)+'T10:03',who:'Équipe KinApp',txt:'Suspension de « Boulangerie Saint-Michel » (impayé)',ip:'41.243.x.x',sens:true},
   {id:'a4',ts:addD(T0,-3)+'T09:30',who:'Support KinApp',txt:'Consultation des informations techniques de « Lemba Distribution »',ip:'102.68.x.x',sens:false},
   {id:'a5',ts:addD(T0,-5)+'T17:21',who:'Équipe KinApp',txt:'Modification du forfait Pro (quota stockage 25 Go)',ip:'41.243.x.x',sens:true}
  ];
  PLATFORM.fx=[{d:addD(T0,-180),from:'USD',to:'CDF',rate:2700},{d:addD(T0,-90),from:'USD',to:'CDF',rate:2780},{d:addD(T0,-10),from:'USD',to:'CDF',rate:2830},{d:addD(T0,-90),from:'USD',to:'XOF',rate:600},{d:addD(T0,-10),from:'USD',to:'XOF',rate:612}];
  PLATFORM.sessionsLog=[];
}
function findAccount(login){
  const q=String(login||'').trim().toLowerCase();const digits=q.replace(/\D/g,'');
  return PLATFORM.users.concat(PLATFORM.cusers).find(u=>u.email.toLowerCase()===q||(digits.length>=8&&u.phone.replace(/\D/g,'')===digits));
}
const userById=id=>PLATFORM.users.concat(PLATFORM.cusers).find(u=>u.id===id);
const userCompanies=u=>Object.keys(u.mem||{}).map(id=>PLATFORM.companies.find(c=>c.id===id)).filter(Boolean);

/* ---------- registre de ressources ---------- */
function def(key,o){
  o.key=key;o.fields=(o.fields||[]).map(f=>Array.isArray(f)?Object.assign({k:f[0],type:f[1],label:f[2]},f[3]||{}):f);
  RES[key]=o;RES_ORDER.push(key);return o;
}
function store(k){
  const r=RES[k];if(!r)return[];
  if(r.scope==='platform')return PLATFORM[r.pkey||k]||(PLATFORM[r.pkey||k]=[]);
  const d=curDB();if(!d)return[];const sk=r.skey||k;return d[sk]||(d[sk]=[]);
}
/* alias : même magasin de données, autre vue (filtre, champs, titre) */
function alias(key,base,over){
  const b=RES[base];return def(key,Object.assign({},b,over||{},{skey:b.skey||base,noSeed:true,seed:null,fields:(over&&over.fields)||b.fields}));
}
const getRec=(k,id)=>store(k).find(r=>r.id===id);
function labelOf(k,r){if(!r)return '—';const c=RES[k];if(c&&c.labelOf)return c.labelOf(r);return r.name?lb(r.name):(r.number||r.id)}
const refOpts=k=>store(k).map(r=>[r.id,labelOf(k,r)]);
const refLabel=(k,id)=>{const r=getRec(k,id);return r?labelOf(k,r):(id?'—':'')};
function nextNum(k){
  const r=RES[k];const p=r.num||k.slice(0,3).toUpperCase();const yr=new Date().getFullYear();let mx=0;
  store(k).forEach(x=>{const m=String(x.number||'').match(/(\d+)$/);if(m)mx=Math.max(mx,+m[1])});
  return p+'-'+yr+'-'+String(mx+1).padStart(4,'0');
}
const nowISO=()=>new Date().toISOString().slice(0,16);
function logAct(txt,mod){
  const who=S.user?S.user.name:'—';
  if(S.user&&S.user.central){PLATFORM.audit.unshift({id:uid('a'),ts:nowISO(),who,txt,ip:'41.243.x.x',sens:/suspen|paiement|cr[ée]ation|forfait|quota/i.test(txt)});return}
  const d=curDB();if(d)d.activity.unshift({id:uid('ac'),ts:nowISO(),who,whoId:S.user?S.user.id:null,txt,mod:mod||'system'});
}
function addHist(rec,txt){if(!rec.hist)rec.hist=[];rec.hist.unshift({ts:nowISO(),who:S.user?S.user.name:'—',txt})}
/* permission d'une ressource (module + sous-règles abonnement expiré) */
function rcan(k,act){const r=RES[k];if(!r)return false;if(r.scope==='platform')return adminCan(k,act);return can(r.mod,act)}

/* ---------- Stocks : CUMP (méthode unique) ---------- */
function stockMap(db){
  db=db||curDB();const key=db.movements.length+':'+(db._mvv||0);
  if(db._sm&&db._smk===key)return db._sm;
  const mv=db.movements.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.ts||0)-(b.ts||0));
  const m={};
  for(const x of mv){
    const s=m[x.pid]||(m[x.pid]={qty:0,cump:0,cogs:0,inQ:0,outQ:0,last:''});
    if(x.dir==='in'){const c=x.cost!=null?x.cost:s.cump;const nq=s.qty+x.qty;s.cump=nq>0?(s.qty*s.cump+x.qty*c)/nq:c;s.qty=nq;s.inQ+=x.qty}
    else{s.cogs+=x.qty*s.cump;s.qty-=x.qty;s.outQ+=x.qty}
    s.last=x.date;
  }
  db._sm=m;db._smk=key;return m;
}
function stockOf(pid,db){const s=stockMap(db)[pid];return s?s.qty:0}
function cumpOf(p,db){const s=stockMap(db)[p.id];return s&&s.cump>0?s.cump:(p.cost||0)}
function stockState(p,db){if(p.type==='service')return 'na';const q=stockOf(p.id,db);return q<=0?'out':q<=(p.minStock||0)?'low':'ok'}
function marginPct(p,price,db){const c=cumpOf(p,db);price=price==null?p.price:price;const rt=+p.tax||0;const ht=rt>0?price*100/(100+rt):price;return ht>0?(ht-c)/ht*100:0}
function addMove(db,o){db.movements.push(Object.assign({id:uid('mv'),ts:Date.now()+db.movements.length,user:S.user?S.user.name:'—'},o))}

/* ---------- documents à lignes ---------- */
/* Vente : le prix saisi est TTC (la TVA est déjà dans le prix). La TVA est extraite ligne par ligne :
   TVA = net TTC × taux / (100 + taux) ; HT = TTC − TVA ; le total TTC reste la somme des prix choisis.
   Achat : le coût saisi est HT, la TVA s'ajoute (récupérable). */
const lineNet=l=>{const g=(+l.qty||0)*(+l.price||0);return g-g*((+l.disc||0)/100)};
const lineVat=l=>{const rt=+l.tax||0;return rt>0?r2(lineNet(l)*rt/(100+rt)):0};
function docTotals(rec,mode){
  const L=rec.lines||[];let sub=0,tax=0,disc=0;
  if(mode==='sale'){
    let total=0;L.forEach(l=>{const g=(+l.qty||0)*(+l.price||0);disc+=g*((+l.disc||0)/100);total+=lineNet(l);tax+=lineVat(l)});
    total=r2(total);tax=r2(tax);return {sub:r2(total-tax),disc:r2(disc),tax,total};
  }
  if(mode==='buy'){
    L.forEach(l=>{const g=(+l.qty||0)*(+l.price||0);const d=g*((+l.disc||0)/100);const n=g-d;sub+=n;disc+=d;tax+=n*((+l.tax||0)/100)});
  }
  return {sub:r2(sub),disc:r2(disc),tax:r2(tax),total:r2(sub+tax)};
}
function finalizeDoc(rec,cfg){
  if(!cfg||!cfg.lines)return rec;const mode=cfg.lines.mode;
  if(mode==='sale'||mode==='buy'){const t=docTotals(rec,mode);rec.sub=t.sub;rec.disc=t.disc;rec.taxAmt=t.tax;rec.total=t.total}
  if(cfg.balance||(cfg.lines&&cfg.lines.balance)){rec.paid=rec.paid||0;rec.advance=rec.advance||0;rec.balance=r2(Math.max(0,(rec.total||0)-rec.paid-rec.advance))}
  return rec;
}

/* ---------- paramètres par défaut d'une entreprise ---------- */
function defaultSettings(co){
  return {
   company:{name:co.name,legal:co.legal,rccm:'CD/KIN/RCCM/'+(20+co.id.length)+'-B-'+(1000+co.id.charCodeAt(1)),idnat:'01-'+(500+co.id.charCodeAt(1))+'-N'+(12000+co.id.charCodeAt(1)),taxId:'A'+(1900000+co.id.charCodeAt(1)*37)+'K',address:'Av. du Commerce 24, '+(co.city||'Kinshasa'),city:co.city||'Kinshasa',country:co.country,phone:'+243 81 000 00'+(10+co.id.charCodeAt(1)%80),email:'contact@'+co.name.toLowerCase().replace(/[^a-z]+/g,'')+'.cd',website:'www.'+co.name.toLowerCase().replace(/[^a-z]+/g,'')+'.cd'},
   fiscal:{taxName:'TVA',vatRate:((WORLD_BY_CC[co.cc]||{}).vat!=null?WORLD_BY_CC[co.cc].vat:(co.cc==='CI'?18:16)),regime:'normal',taxId:'—'},
   accounting:{referential:co.cc==='CI'?'SYSCOHADA révisé (choix de l’entreprise)':'Plan comptable personnalisé',fiscalStart:'01-01',periods:'monthly',lockPast:true,decimals:decOf(co.currency)},
   payroll:{socialEmp:5,socialCo:13,incomeTax:10,overtime:150,workDays:26,country:co.country},
   branding:{logo:null,signature:null,stamp:null,color:'#2563EB',header:co.name+' — '+(co.city||''),footer:'Merci de votre confiance. Document généré par KinApp.',tplVersion:3,tplDate:addD(today(),-40)},
   retention:{alertDays:90},
   sec:{idle:30,maxAttempts:5,force2fa:false},
   notifPrefs:{sales:{app:true,mail:false},stock:{app:true,mail:true},finance:{app:true,mail:true},hr:{app:true,mail:false},subscription:{app:true,mail:true},system:{app:true,mail:false}},
   loyalty:{earn:1,per:10,rewardPts:100,rewardValue:5},
   blockExpired:true,defaultDash:null,dateFmt:'DD/MM/YYYY',numFmt:'auto'
  };
}

/* ---------- construction d'une base d'entreprise (données fictives isolées) ---------- */
function ensureDB(cid){
  if(DB[cid])return DB[cid];
  if(LIVE)return null;
  const co=PLATFORM.companies.find(c=>c.id===cid);if(!co)return null;
  RND=mkRng(cid.split('').reduce((s,ch)=>s*31+ch.charCodeAt(0),17));
  const db={settings:defaultSettings(co),activity:[],notifs:[],_mvv:0};
  DB[cid]=db;
  const sc=co.currency==='XOF'||co.currency==='XAF'?600:co.currency==='CDF'?2800:co.currency==='KES'?130:1;
  const cx={co,sc,ci:co.cc==='CI'};db.cid=cid;db.sc=sc;
  RES_ORDER.forEach(k=>{const r=RES[k];if(r.scope==='platform'||r.noSeed)return;db[k]=r.seed?r.seed(db,cx):[]});
  finalizeSeed(db,cx);
  return db;
}


/* =====================================================================
   Moteur de listes, fiches, export — générique pour toutes les ressources
   ===================================================================== */
const modLabel=r=>r.scope==='platform'?['Administration centrale','Central administration']:((MODS.find(m=>m[0]===r.mod)||[0,['','']])[1]);
const badge=(color,text)=>`<span class="bd ${color}">${esc(text)}</span>`;
function optsOf(f,k){
  if(f.type==='status')return Object.entries((RES[k]||{}).st||{}).map(([c,v])=>[c,[v[0],v[1]]]);
  if(f.ref)return refOpts(f.ref);
  const o=f.opts;return typeof o==='function'?o():(o||[]);
}
const optLabel=(f,v,k)=>{const o=optsOf(f,k).find(x=>String(x[0])===String(v));return o?lb(o[1]):v};
const statusBadge=(k,v)=>{const s=((RES[k]||{}).st||{})[v];return s?badge(s[2],lb(s)):esc(v)};
function fmtVal(f,v,rec,k){
  if(v==null||v===''||(Array.isArray(v)&&!v.length))return '<span class="muted">—</span>';
  switch(f.type){
   case 'money':return money(v,rec&&rec.cur);
   case 'number':return fmtNum(v,f.dec||0)+(f.unit?' '+esc(f.unit):'');
   case 'pct':return fmtPct(v);
   case 'date':return fmtDate(v);
   case 'datetime':return fmtDT(v);
   case 'switch':return v?badge('green',lb(T.yes)):badge('gray',lb(T.no));
   case 'status':return statusBadge(k,v);
   case 'select':{const o=optsOf(f,k).find(x=>String(x[0])===String(v));return esc(o?lb(o[1]):v)}
   case 'ref':return esc(refLabel(f.ref,v));
   case 'multi':return esc((v||[]).map(x=>optLabel(f,x,k)).join(', '));
   case 'file':return esc(v);
  }
  return esc(lb(v));
}
function plainVal(k,c,rec){
  const db=curDB()||{};
  if(c.plain)return c.plain(rec,db);
  if(c.render&&!c.k)return String(c.render(rec,db)).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
  const f=RES[k].fields.find(x=>x.k===c.k);const v=rec[c.k];
  if(v==null)return c.render?String(c.render(rec,db)).replace(/<[^>]+>/g,'').trim():'';
  if(!f)return c.render?String(c.render(rec,db)).replace(/<[^>]+>/g,'').trim():String(lb(v));
  switch(f.type){case 'money':case 'number':case 'pct':return String(v);case 'select':case 'status':return String(optLabel(f,v,k));case 'ref':return refLabel(f.ref,v);case 'multi':return (v||[]).map(x=>optLabel(f,x,k)).join(' | ');case 'switch':return v?'oui':'non'}
  return String(lb(v));
}
function colsOf(k){
  const r=RES[k];
  return (r.cols||r.fields.filter(f=>f.type!=='lines'&&f.type!=='textarea').slice(0,6).map(f=>f.k)).map(c=>{
    if(typeof c==='string'){const f=r.fields.find(x=>x.k===c)||{label:c,type:'text'};return{k:c,label:f.label,num:['money','number','pct'].includes(f.type)}}
    return Object.assign({label:(r.fields.find(x=>x.k===c.k)||{}).label||c.k||''},c);
  });
}
const tblState=k=>S.tbl[k]||(S.tbl[k]={q:'',f:{},sort:null,dir:1,page:1,size:10});
function haystack(k,rec){
  const r=RES[k];let s='';
  r.fields.forEach(f=>{const v=rec[f.k];if(v==null||typeof v==='object'&&!Array.isArray(v))return;
    if(f.type==='ref')s+=' '+refLabel(f.ref,v);else if(f.type==='select'||f.type==='status')s+=' '+optLabel(f,v,k);else if(['text','textarea','email','tel','number','money'].includes(f.type)||!f.type)s+=' '+lb(v);});
  if(rec.number)s+=' '+rec.number;
  return s.toLowerCase();
}
function listRows(k){
  const r=RES[k],st=tblState(k);let rows=store(k).slice();
  if(r.base)rows=rows.filter(r.base);
  const q=st.q.trim().toLowerCase();
  if(q)rows=rows.filter(x=>haystack(k,x).includes(q));
  Object.entries(st.f).forEach(([fk,fv])=>{if(fv&&fv!=='all')rows=rows.filter(x=>(r.filterFn&&r.filterFn[fk]?r.filterFn[fk](x,fv):String(x[fk])===fv))});
  if(st.sort){
    const c=colsOf(k).find(x=>(x.k||x.id)===st.sort);
    const get=x=>c&&c.sortv?c.sortv(x,curDB()):x[st.sort];
    rows.sort((a,b)=>{let va=get(a),vb=get(b);if(typeof va==='string')va=va.toLowerCase();if(typeof vb==='string')vb=vb.toLowerCase();return (va>vb?1:va<vb?-1:0)*st.dir});
  }else if(r.sort){rows.sort(r.sort)}else{rows.sort((a,b)=>String(b.date||b.createdAt||'').localeCompare(String(a.date||a.createdAt||'')))}
  return rows;
}
function primaryAction(k,rec){
  const r=RES[k];return (r.acts||[]).find(a=>a.primary&&(!a.when||a.when(rec))&&(!a.perm||rcan(k,a.perm)));
}
const canEditRec=(k,rec)=>{const r=RES[k];return !r.ro&&(!r.editable||r.editable(rec))};
const canDelRec=(k,rec)=>{const r=RES[k];return !r.ro&&!r.noDel&&(!r.deletable||r.deletable(rec))};
function rowActs(k,rec){
  let h='';const pa=primaryAction(k,rec);
  if(pa)h+=`<button class="btn sm" data-act="ra" data-k="${k}" data-id="${rec.id}" data-a="${pa.id}">${esc(lb(pa.label))}</button> `;
  h+=`<button class="iconbtn" title="${esc(lb(T.view))}" aria-label="${esc(lb(T.view))}" data-act="view" data-k="${k}" data-id="${rec.id}">${ic('eye','s')}</button>`;
  if(rcan(k,'edit')&&canEditRec(k,rec))h+=`<button class="iconbtn" title="${esc(lb(T.edit))}" aria-label="${esc(lb(T.edit))}" data-act="edit" data-k="${k}" data-id="${rec.id}">${ic('pencil','s')}</button>`;
  if(rcan(k,'delete')&&canDelRec(k,rec))h+=`<button class="iconbtn" title="${esc(lb(T.del))}" aria-label="${esc(lb(T.del))}" data-act="del" data-k="${k}" data-id="${rec.id}">${ic('trash','s')}</button>`;
  return h;
}
function listBodyHtml(k){
  const r=RES[k],st=tblState(k),rows=listRows(k),cols=colsOf(k);
  const pages=Math.max(1,Math.ceil(rows.length/st.size));if(st.page>pages)st.page=pages;
  const slice=rows.slice((st.page-1)*st.size,st.page*st.size);
  if(!rows.length){
    const filtered=st.q||Object.values(st.f).some(v=>v&&v!=='all');
    return `<div class="empty"><div class="ic">${ic(filtered?'search':'folder','l')}</div><h3>${esc(lb(filtered?T.none:(r.emptyT||T.empty)))}</h3><p class="sm">${esc(lb(filtered?['Modifiez votre recherche ou vos filtres.','Try changing your search or filters.']:(r.emptyD||['Aucune donnée enregistrée pour l’instant.','No data recorded yet.'])))}</p>${!filtered&&!r.ro&&rcan(k,'create')?`<p style="margin-top:12px"><button class="btn pri" data-act="new" data-k="${k}">${ic('plus','s')} ${esc(lb(T.new))}</button></p>`:''}</div>`;
  }
  const th=cols.map(c=>{const key=c.k||c.id;const s=c.sort!==false&&key;const on=st.sort===key;
    return `<th class="${c.num?'num':''} ${s?'s':''} ${c.cls||''}" ${s?`data-act="sort" data-k="${k}" data-c="${key}"`:''}>${esc(lb(c.label))}${on?(st.dir>0?' ↑':' ↓'):''}</th>`}).join('');
  const body=slice.map(rec=>{
    const tds=cols.map((c,i)=>{let h=cellHtml(k,c,rec);if(i===0&&!c.nolink)h=`<button class="lnk" data-act="view" data-k="${k}" data-id="${rec.id}">${h}</button>`;return `<td class="${c.num?'num':''} ${c.cls||''}">${h}</td>`}).join('');
    return `<tr>${tds}<td class="num" style="white-space:nowrap">${rowActs(k,rec)}</td></tr>`}).join('');
  const pager=`<div class="pager"><span class="muted">${rows.length} ${esc(lb(['résultat(s)','result(s)']))}</span><span class="sp"></span>
    <button class="btn sm" data-act="pg" data-k="${k}" data-p="${st.page-1}" ${st.page<=1?'disabled':''}>${ic('left','s')}</button>
    <span>${esc(lb(T.page))} ${st.page} ${esc(lb(T.of))} ${pages}</span>
    <button class="btn sm" data-act="pg" data-k="${k}" data-p="${st.page+1}" ${st.page>=pages?'disabled':''}>${ic('right','s')}</button></div>`;
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${th}<th class="num">${esc(lb(T.actions))}</th></tr></thead><tbody>${body}</tbody></table></div>${pager}`;
}
function cellHtml(k,c,rec){
  if(c.render)return c.render(rec,curDB()||{});
  const f=RES[k].fields.find(x=>x.k===c.k);return fmtVal(f||{type:'text',k:c.k},rec[c.k],rec,k);
}
function filtersHtml(k){
  const r=RES[k],st=tblState(k);
  const fl=r.filters||(r.st?['status']:[]);
  return fl.map(fk=>{
    const f=r.fields.find(x=>x.k===fk);if(!f)return '';
    const opts=optsOf(f,k);
    return `<select class="sel" data-tf="${k}" data-fk="${fk}" aria-label="${esc(lb(f.label))}"><option value="all">${esc(lb(f.label))} : ${esc(lb(T.all))}</option>${opts.map(o=>`<option value="${esc(o[0])}" ${st.f[fk]===String(o[0])?'selected':''}>${esc(lb(o[1]))}</option>`).join('')}</select>`;
  }).join('');
}
const kpiRow=a=>a&&a.length?`<div class="grid g4" style="margin-bottom:14px">${a.map(x=>`<div class="card kpi"><div class="k">${esc(lb(x.k))}</div><div class="v">${x.v}</div>${x.d?`<div class="d ${x.tone||''}">${x.d}</div>`:''}</div>`).join('')}</div>`:'';
function listPage(k){
  const r=RES[k],st=tblState(k);
  const btn=[];
  if(rcan(k,'export'))btn.push(`<button class="btn" data-act="exp" data-k="${k}">${ic('download','s')} ${esc(lb(T.export))}</button>`);
  if(rcan(k,'print'))btn.push(`<button class="btn" data-act="prtl" data-k="${k}">${ic('printer','s')} ${esc(lb(T.print))}</button>`);
  if(r.toolbar)btn.push(r.toolbar(k));
  if(!r.ro&&!r.noNew&&rcan(k,r.createPerm||'create'))btn.push(`<button class="btn pri" data-act="new" data-k="${k}">${ic('plus','s')} ${esc(lb(r.newLabel||T.new))}</button>`);
  const lock=(!r.ro&&!rcan(k,'create')&&rcan(k,'view')&&S.user&&!S.user.central&&curCompany()&&curCompany().status==='expired')?`<div class="alert warn" style="margin-bottom:12px">${ic('lock','s')}<div>${esc(lb(['Abonnement expiré : l’entreprise est en lecture seule. Renouvelez l’abonnement pour créer ou modifier des données.','Subscription expired: the company is read-only. Renew to create or edit data.']))}</div></div>`:'';
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(modLabel(r)))}</div><h1>${esc(lb(r.title))}</h1>${r.sub?`<div class="sub">${lb(r.sub)}</div>`:''}</div><div class="sp"></div><div class="row">${btn.join('')}</div></div>${lock}`
   +(r.kpis?kpiRow(r.kpis(curDB(),k)):'')+(r.extra?r.extra(k):'')
   +`<div class="card"><div class="tbl-tools"><div class="searchbox" style="max-width:280px"><span style="position:absolute;left:10px;top:9px;color:var(--muted)">${ic('search','s')}</span><input class="inp" style="padding-left:32px;min-height:36px" data-tq="${k}" value="${esc(st.q)}" placeholder="${esc(lb(T.search))}…" aria-label="${esc(lb(T.search))}"></div>${filtersHtml(k)}</div><div id="tb-${k}">${listBodyHtml(k)}</div></div>`;
}
function refreshBody(k){const el=document.getElementById('tb-'+k);if(el)el.innerHTML=listBodyHtml(k)}
/* ---------- fiches (consultation) ---------- */
function histHtml(rec){
  if(!rec.hist||!rec.hist.length)return '';
  return `<h3 style="margin:18px 0 8px">${esc(lb(['Historique des modifications','Change history']))}</h3><div>${rec.hist.slice(0,8).map(h=>`<div class="list-line"><span class="muted xs" style="min-width:120px">${esc(fmtDT(h.ts))}</span><span class="sm">${esc(h.who)}</span><span class="sm muted">${esc(h.txt)}</span></div>`).join('')}</div>`;
}
function viewBody(k,rec){
  const r=RES[k];
  if(r.sheet!==false&&r.lines&&r.lines.sheet!==false)return sheetHtml(k,rec)+(r.related?r.related(rec,curDB()):'')+histHtml(rec);
  const rows=r.fields.filter(f=>f.type!=='lines'&&!f.hideView&&(!f.showIf||f.showIf(rec))).map(f=>`<dt>${esc(lb(f.label))}</dt><dd>${fmtVal(f,rec[f.k],rec,k)}</dd>`).join('');
  return `<dl class="kv">${rows}</dl>${r.related?r.related(rec,curDB()):''}${histHtml(rec)}`;
}
function openView(k,id){
  const rec=getRec(k,id);if(!rec)return;
  S.modal={type:'view',k,id};renderModal();
}
function viewModalHtml(m){
  const k=m.k,r=RES[k],rec=getRec(k,m.id);
  if(!rec)return '';
  const acts=(r.acts||[]).filter(a=>(!a.when||a.when(rec))&&(!a.perm||rcan(k,a.perm))).map(a=>`<button class="btn ${a.tone||''}" data-act="ra" data-k="${k}" data-id="${rec.id}" data-a="${a.id}">${a.icon?ic(a.icon,'s')+' ':''}${esc(lb(a.label))}</button>`).join('');
  const prt=r.lines&&rcan(k,'print')?`<button class="btn" data-act="sheetprt" data-k="${k}" data-id="${rec.id}">${ic('printer','s')} ${esc(lb(T.print))}</button>`:'';
  const exp=r.lines&&rcan(k,'export')?`<button class="btn" data-act="sheetexp" data-k="${k}" data-id="${rec.id}">${ic('download','s')} PDF</button>`:'';
  const ed=rcan(k,'edit')&&canEditRec(k,rec)?`<button class="btn" data-act="edit" data-k="${k}" data-id="${rec.id}">${ic('pencil','s')} ${esc(lb(T.edit))}</button>`:'';
  return `<div class="ovl" data-act="mbg"><div class="modal ${r.lines?'xl':''}" role="dialog" aria-modal="true">
   <div class="modal-h"><h2>${esc(lb(r.single||r.title))} — ${esc(labelOf(k,rec))}</h2><span class="sp"></span><button class="iconbtn" aria-label="${esc(lb(T.close))}" data-act="m-close">${ic('x')}</button></div>
   <div class="modal-b">${viewBody(k,rec)}</div>
   <div class="modal-f">${acts}${ed}${prt}${exp}<button class="btn" data-act="m-close">${esc(lb(T.close))}</button></div></div></div>`;
}
/* ---------- document imprimable (gabarit entreprise, jamais modifié rétroactivement) ---------- */
function sheetHtml(k,rec,opt){
  opt=opt||{};const r=RES[k],db=curDB(),s=db.settings,b=s.branding,co=s.company;
  const cfg=r.lines,mode=cfg.mode;const party=cfg.party?(rec[cfg.partyKey||'party']):null;
  const pr=party?getRec(cfg.party,party):null;
  const L=(rec.lines||[]);const tot=(mode==='sale'||mode==='buy')?docTotals(rec,mode):null;
  const cols=mode==='sale'?[['prod',['Désignation','Item']],['qty',['Qté','Qty']],['price',['P.U. TTC','Unit price incl. tax']],['disc',['Rem. %','Disc. %']],['tax',['TVA incl. %','Tax incl. %']],['amt',['Montant TTC','Amount incl. tax']]]:mode==='buy'?[['prod',['Désignation','Item']],['qty',['Qté','Qty']],['price',['P.U.','Unit price']],['tax',['Tax %','Tax %']],['amt',['Montant','Amount']]]:mode==='inv'?[['prod',['Désignation','Item']],['sys',['Théorique','System']],['cnt',['Compté','Counted']],['gap',['Écart','Gap']]]:[['prod',['Désignation','Item']],['qty',['Qté','Qty']]];
  const td=(c,l)=>{const p=getRec('products',l.pid);switch(c){
    case 'prod':return esc(p?p.name:(l.label||'—'));case 'qty':return fmtNum(l.qty,2);case 'price':return money(l.price,rec.cur);case 'disc':return fmtNum(l.disc||0,1);case 'tax':return fmtNum(l.tax||0,1);
    case 'amt':return money((l.qty||0)*(l.price||0)*(1-(l.disc||0)/100),rec.cur);case 'sys':return fmtNum(l.sys||0,2);case 'cnt':return fmtNum(l.cnt||0,2);case 'gap':return fmtNum((l.cnt||0)-(l.sys||0),2)}return ''};
  const addr=co.address+' — '+co.city;
  return `<div class="sheet">
   <div class="wm">${esc(lb(['DONNÉES DE<br>DÉMONSTRATION','DEMO<br>DATA'])).replace(/&lt;br&gt;/g,'<br>')}</div>
   <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;border-bottom:3px solid ${esc(b.color)};padding-bottom:12px">
     ${b.logo?`<img src="${b.logo}" alt="Logo" style="height:48px;max-width:140px;object-fit:contain">`:`<div class="logo" style="background:${esc(b.color)}">${esc(initials(co.name).slice(0,1))}</div>`}
     <div style="flex:1;min-width:180px"><b style="font-size:15px">${esc(co.name)} ${esc(co.legal)}</b><div style="color:#555;font-size:12px">${esc(addr)}<br>${esc(co.phone)} · ${esc(co.email)}<br>RCCM ${esc(co.rccm)} · ID NAT ${esc(co.idnat)} · N° impôt ${esc(co.taxId)}</div></div>
     <div style="text-align:right"><h2 style="font-size:20px;text-transform:uppercase">${esc(lb(r.single||r.title))}</h2><b>${esc(rec.number||'')}</b><div style="color:#555;font-size:12px">${esc(lb(T.date))} : ${esc(fmtDate(rec.date))}${rec.due?`<br>${esc(lb(['Échéance','Due']))} : ${esc(fmtDate(rec.due))}`:''}</div></div>
   </div>
   ${pr?`<div style="margin-top:14px"><div style="color:#666;font-size:11px;text-transform:uppercase;letter-spacing:.05em">${esc(lb(cfg.party==='customers'?['Client','Customer']:['Fournisseur','Supplier']))}</div><b>${esc(pr.name)}</b><div style="color:#555;font-size:12px">${esc(pr.address||'')} ${esc(pr.phone||'')}</div></div>`:''}
   <table><thead><tr>${cols.map(c=>`<th class="${['qty','price','disc','tax','amt','sys','cnt','gap'].includes(c[0])?'r':''}">${esc(lb(c[1]))}</th>`).join('')}</tr></thead>
   <tbody>${L.map(l=>`<tr>${cols.map(c=>`<td class="${['qty','price','disc','tax','amt','sys','cnt','gap'].includes(c[0])?'r':''}">${td(c[0],l)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}" style="color:#888">—</td></tr>`}</tbody></table>
   ${tot?`<div style="margin-left:auto;width:min(300px,100%);margin-top:12px">
     ${mode==='sale'?`${tot.disc?`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>${esc(lb(['Remises incluses','Discounts included']))}</span><span>${money(tot.disc,rec.cur)}</span></div>`:''}
     <div style="display:flex;justify-content:space-between;padding:7px 0;border-top:2px solid #111;font-weight:700;font-size:15px"><span>${esc(lb(['Total TTC','Total incl. tax']))}</span><span>${money(tot.total,rec.cur)}</span></div>
     <div style="display:flex;justify-content:space-between;padding:2px 0;color:#555;font-size:12px"><span>${esc(lb(['dont ','of which '])+vatLabel(L,db))}</span><span>${money(tot.tax,rec.cur)}</span></div>
     <div style="display:flex;justify-content:space-between;padding:2px 0;color:#555;font-size:12px"><span>${esc(lb(['Montant HT','Amount excl. tax']))}</span><span>${money(tot.sub,rec.cur)}</span></div>`:`
     <div style="display:flex;justify-content:space-between;padding:3px 0"><span>${esc(lb(T.sub))}</span><span>${money(tot.sub,rec.cur)}</span></div>
     ${tot.disc?`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>${esc(lb(['Remises incluses','Discounts included']))}</span><span>${money(tot.disc,rec.cur)}</span></div>`:''}
     <div style="display:flex;justify-content:space-between;padding:3px 0"><span>${esc(s.fiscal.taxName)}</span><span>${money(tot.tax,rec.cur)}</span></div>
     <div style="display:flex;justify-content:space-between;padding:7px 0;border-top:2px solid #111;font-weight:700;font-size:15px"><span>${esc(lb(T.total))}</span><span>${money(tot.total,rec.cur)}</span></div>`}
     ${rec.paid?`<div style="display:flex;justify-content:space-between;padding:3px 0;color:#15803d"><span>${esc(lb(['Déjà réglé','Already paid']))}</span><span>− ${money(rec.paid,rec.cur)}</span></div>`:''}
     ${rec.advance?`<div style="display:flex;justify-content:space-between;padding:3px 0;color:#15803d"><span>${esc(lb(['Avance déduite','Advance deducted']))}</span><span>− ${money(rec.advance,rec.cur)}</span></div>`:''}
     ${cfg.balance?`<div style="display:flex;justify-content:space-between;padding:3px 0;font-weight:700"><span>${esc(lb(['Solde à payer','Balance due']))}</span><span>${money(rec.balance||0,rec.cur)}</span></div>`:''}
   </div>`:''}
   ${rec.notes?`<p style="margin-top:14px;color:#444"><b>${esc(lb(T.notes))} :</b> ${esc(rec.notes)}</p>`:''}
   <div style="display:flex;gap:24px;justify-content:flex-end;margin-top:22px;min-height:54px">${b.signature?`<img src="${b.signature}" alt="Signature" style="height:54px;object-fit:contain">`:''}${b.stamp?`<img src="${b.stamp}" alt="Cachet" style="height:64px;object-fit:contain">`:''}</div>
   <div style="margin-top:14px;padding-top:8px;border-top:1px solid #e4e8ef;color:#666;font-size:11.5px">${esc(b.footer)} · ${esc(lb(['Modèle','Template']))} v${esc(rec.tplVer||b.tplVersion)}</div>
  </div>`;
}
/* ---------- export / impression simulés (téléchargements bloqués dans le prototype) ---------- */
function csvEscape(v){v=String(v==null?'':v);return /[",;\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function openExportData(title,headers,rows,note){
  const csv=[headers.map(csvEscape).join(';')].concat(rows.map(r=>r.map(csvEscape).join(';'))).join('\n');
  S.modal={type:'export',title,csv,count:rows.length,note};renderModal();
}
function exportModalHtml(m){
  return `<div class="ovl" data-act="mbg"><div class="modal xl" role="dialog" aria-modal="true"><div class="modal-h"><h2>${esc(lb(T.export))} — ${esc(lb(m.title))}</h2><span class="sp"></span><button class="iconbtn" data-act="m-close" aria-label="${esc(lb(T.close))}">${ic('x')}</button></div>
   <div class="modal-b col"><div class="alert info">${ic('info','s')}<div>${esc(lb(['Dans ce prototype, les téléchargements de fichiers sont désactivés. Copiez le CSV ci-dessous ; les exports PDF et Excel seront générés par le Back-end.','In this prototype, file downloads are disabled. Copy the CSV below; PDF and Excel exports will be produced by the Back-end.']))}</div></div>
   ${m.note?`<p class="sm muted">${lb(m.note)}</p>`:''}
   <textarea id="csv-out" class="txt" readonly style="min-height:240px;font-family:ui-monospace,Menlo,monospace;font-size:12px">${esc(m.csv)}</textarea><p class="sm muted">${m.count} ${esc(lb(T.rows))}</p></div>
   <div class="modal-f"><button class="btn" data-act="csvcopy">${ic('copy','s')} ${esc(lb(['Copier le CSV','Copy CSV']))}</button><button class="btn" data-act="fakeexp" data-a="PDF">PDF</button><button class="btn" data-act="fakeexp" data-a="Excel">Excel</button><button class="btn pri" data-act="m-close">${esc(lb(T.close))}</button></div></div></div>`;
}
function openExport(k){
  if(!rcan(k,'export')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return}
  const cols=colsOf(k),rows=listRows(k);
  openExportData(RES[k].title,cols.map(c=>lb(c.label)),rows.map(x=>cols.map(c=>plainVal(k,c,x))));
}
function openPrintList(k){
  const cols=colsOf(k),rows=listRows(k).slice(0,60);
  S.modal={type:'printl',title:RES[k].title,html:`<div class="sheet"><div class="wm">${esc(lb(['DÉMO','DEMO']))}</div><h2>${esc(lb(RES[k].title))}</h2><div style="color:#555;font-size:12px">${esc(curCompany()?curCompany().name:'KinApp')} · ${esc(fmtDate(today()))}</div><table><thead><tr>${cols.map(c=>`<th>${esc(lb(c.label))}</th>`).join('')}</tr></thead><tbody>${rows.map(x=>`<tr>${cols.map(c=>`<td>${esc(plainVal(k,c,x))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`};
  renderModal();
}
function printModalHtml(m){
  return `<div class="ovl" data-act="mbg"><div class="modal xl" role="dialog" aria-modal="true"><div class="modal-h"><h2>${esc(lb(['Aperçu avant impression','Print preview']))}</h2><span class="sp"></span><button class="iconbtn" data-act="m-close" aria-label="${esc(lb(T.close))}">${ic('x')}</button></div><div class="modal-b">${m.html}</div><div class="modal-f"><span class="sm muted">${esc(lb(['L’impression système est indisponible dans l’aperçu.','System printing is unavailable in the preview.']))}</span><button class="btn" data-act="prt-go">${ic('printer','s')} ${esc(lb(T.print))}</button><button class="btn pri" data-act="m-close">${esc(lb(T.close))}</button></div></div></div>`;
}
/* ---------- actions génériques de liste ---------- */
ACT.view=el=>openView(el.dataset.k,el.dataset.id);
ACT.new=el=>openForm(el.dataset.k,null);
ACT.edit=el=>openForm(el.dataset.k,el.dataset.id);
ACT.sort=el=>{const st=tblState(el.dataset.k),c=el.dataset.c;if(st.sort===c)st.dir*=-1;else{st.sort=c;st.dir=1}refreshBody(el.dataset.k)};
ACT.pg=el=>{const st=tblState(el.dataset.k);st.page=Math.max(1,+el.dataset.p);refreshBody(el.dataset.k)};
ACT.exp=el=>openExport(el.dataset.k);
ACT.prtl=el=>openPrintList(el.dataset.k);
ACT.sheetprt=el=>{const k=el.dataset.k,rec=getRec(k,el.dataset.id);S.modal={type:'printl',title:RES[k].title,html:sheetHtml(k,rec)};renderModal()};
ACT.sheetexp=el=>{toast('info',lb(['Export PDF simulé','Simulated PDF export']),lb(['Le fichier réel sera généré par le Back-end.','The real file will be generated by the Back-end.']))};
ACT.fakeexp=el=>toast('info',lb(['Export '+el.dataset.a+' simulé','Simulated '+el.dataset.a+' export']),lb(['Le fichier réel sera généré par le Back-end.','The real file will be generated by the Back-end.']));
ACT.csvcopy=()=>{const ta=document.getElementById('csv-out');if(!ta)return;ta.select();try{navigator.clipboard.writeText(ta.value).then(()=>toast('success',lb(['CSV copié','CSV copied']))).catch(()=>toast('info',lb(['Texte sélectionné : copiez avec Ctrl+C','Text selected: copy with Ctrl+C'])))}catch(e){toast('info',lb(['Texte sélectionné : copiez avec Ctrl+C','Text selected: copy with Ctrl+C']))}};
ACT.del=el=>{
  const k=el.dataset.k,rec=getRec(k,el.dataset.id);if(!rec)return;
  confirmDlg({title:['Supprimer cet élément ?','Delete this item?'],text:esc(labelOf(k,rec))+' — '+lb(['Cette action est définitive dans la session de démonstration.','This action is final in the demo session.']),danger:true,yes:T.del,onYes:()=>{
    const a=store(k);const i=a.findIndex(x=>x.id===rec.id);if(i>=0)a.splice(i,1);
    if(k==='movements'){curDB()._mvv=(curDB()._mvv||0)+1}
    logAct(lb(RES[k].single||RES[k].title)+' supprimé : '+labelOf(k,rec),RES[k].mod);
    toast('success',lb(['Élément supprimé','Item deleted']),labelOf(k,rec));afterMutation(k);}});
};
ACT.ra=el=>{
  const k=el.dataset.k,rec=getRec(k,el.dataset.id),a=(RES[k].acts||[]).find(x=>x.id===el.dataset.a);if(!rec||!a)return;
  if(a.perm&&!rcan(k,a.perm)){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return}
  const go=()=>{const d0=curDB(),n0=d0&&d0.activity?d0.activity.length:0;const res=a.run(rec,curDB(),k);if(res!==false){if(d0&&d0.activity&&d0.activity.length===n0&&RES[k]&&RES[k].mod!=='platform')logAct(lb(a.label)+' : '+labelOf(k,rec),RES[k].mod);afterMutation(k)}};
  if(a.confirm)confirmDlg(Object.assign({yes:a.label,onYes:go},a.confirm));else go();
};
function afterMutation(k){
  if(S.modal&&S.modal.type==='view'&&!getRec(S.modal.k,S.modal.id))S.modal=null;
  renderMain(true);renderModal();renderTopbar&&renderTopbar();
  if(typeof lvSoon==='function'&&LIVE)lvSoon();
}
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.tq){const st=tblState(el.dataset.tq);st.q=el.value;st.page=1;refreshBody(el.dataset.tq)}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.tf){const st=tblState(el.dataset.tf);st.f[el.dataset.fk]=el.value;st.page=1;refreshBody(el.dataset.tf)}});


/* =====================================================================
   Formulaires (validation équivalente Zod), éditeur de lignes, modales
   Règle : après une création enregistrée, le formulaire RESTE OUVERT et est réinitialisé.
   ===================================================================== */
const cloneV=v=>JSON.parse(JSON.stringify(v));
const normField=f=>Array.isArray(f)?Object.assign({k:f[0],type:f[1],label:f[2]},f[3]||{}):f;
function fieldDefault(f,k){
  if(f.def!==undefined)return typeof f.def==='function'?f.def():f.def;
  switch(f.type){case 'switch':return false;case 'multi':return [];case 'status':{const o=optsOf(f,k);return o.length?o[0][0]:''}default:return ''}
}
function blankLine(cfg){return cfg.mode==='acc'?{acct:'',debit:'',credit:''}:cfg.mode==='inv'?{pid:'',sys:0,cnt:''}:cfg.mode==='sale'?{pid:'',qty:1,price:'',disc:0,tax:0}:cfg.mode==='buy'?{pid:'',qty:1,price:'',tax:0}:{pid:'',qty:1}}
function formDefaults(k,fields){
  const r=RES[k]||{};const v={};
  (fields||r.fields||[]).forEach(f=>{if(f.type==='lines')return;v[f.k]=fieldDefault(f,k)});
  if(r.num)v.number=nextNum(k);
  if(r.lines)v.lines=[blankLine(r.lines)];
  if(r.defaults)Object.assign(v,r.defaults(curDB()));
  return v;
}
const roleMaxDisc=()=>{const r=curRole();return r&&r.maxDisc!=null?r.maxDisc:100};
function openForm(k,id){
  const r=RES[k];
  if(id){if(!rcan(k,'edit')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return}}
  else if(!rcan(k,r.createPerm||'create')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return}
  if(!id&&r.newRoute){navigate(r.newRoute);return}
  const rec=id?getRec(k,id):null;if(id&&!rec)return;
  S.modal={type:'form',k,id:id||null,fields:r.fields,values:rec?cloneV(rec):formDefaults(k),errors:{},dirty:false,submitting:false,flash:false,focusFirst:true};
  if(rec&&r.lines&&!S.modal.values.lines)S.modal.values.lines=[blankLine(r.lines)];
  renderModal();
}
function openMini(o){
  const fields=o.fields.map(normField);
  const values={};fields.forEach(f=>{values[f.k]=fieldDefault(f,null)});Object.assign(values,o.values||{});
  S.modal={type:'form',mini:o,k:null,id:null,fields,values,errors:{},dirty:false,submitting:false,flash:false,focusFirst:true};
  renderModal();
}
function fieldHtml(f,m){
  if(f.showIf&&!f.showIf(m.values))return '';
  if(f.createOnly&&m.id)return '';
  if(f.type==='html')return `<div class="fld full">${lb(f.label)?`<span class="l">${esc(lb(f.label))}</span>`:''}${f.render(m.values)}</div>`;
  const v=m.values[f.k],e=m.errors[f.k],id='f-'+f.k;
  const dis=(f.ro||(m.id&&f.roEdit)||(m.resupply&&m.k&&!(RES[m.k].resupplyKeys||[]).includes(f.k)))?'disabled':'';
  let labTxt=lb(f.label);if(f.type==='money')labTxt+=' ('+curCode()+')';if(f.type==='pct')labTxt+=' (%)';
  const lab=`<label class="l" for="${id}">${esc(labTxt)}${f.req?'<span class="req"> *</span>':''}</label>`;
  let inp='';const T_=f.type;
  const ph=f.ph?` placeholder="${esc(lb(f.ph))}"`:'';
  if(T_==='textarea')inp=`<textarea id="${id}" class="txt" data-f="${f.k}" ${dis}${ph}>${esc(v)}</textarea>`;
  else if(T_==='select'||T_==='status'||(T_==='ref'&&optsOf(f,m.k).length<=8)){
    const o=optsOf(f,m.k);
    inp=`<select id="${id}" class="sel" data-f="${f.k}" ${dis}><option value="">—</option>${o.map(x=>`<option value="${esc(x[0])}" ${String(v)===String(x[0])?'selected':''}>${esc(lb(x[1]))}</option>`).join('')}</select>`;
  }else if(T_==='ref'){
    const o=optsOf(f,m.k);
    inp=`<input id="${id}" class="inp" list="dl-${f.k}" data-f="${f.k}" data-ref="${f.ref}" value="${esc(v?refLabel(f.ref,v):(m['_t_'+f.k]||''))}" autocomplete="off" placeholder="${esc(lb(['Rechercher dans la liste…','Search the list…']))}" ${dis}><datalist id="dl-${f.k}">${o.map(x=>`<option value="${esc(x[1])}"></option>`).join('')}</datalist>`;
  }else if(T_==='multi'){
    inp=`<div class="chips" id="${id}">${optsOf(f,m.k).map(x=>`<label class="chk chip ${(v||[]).includes(x[0])?'on':''}"><input type="checkbox" data-f="${f.k}" value="${esc(x[0])}" ${(v||[]).includes(x[0])?'checked':''}>${esc(lb(x[1]))}</label>`).join('')}</div>`;
  }else if(T_==='switch'){
    inp=`<label class="sw"><input id="${id}" type="checkbox" data-f="${f.k}" ${v?'checked':''} ${dis}><span>${esc(labTxt)}</span></label>`;
  }else if(T_==='file'){
    inp=`<input id="${id}" class="inp" type="file" data-file="${f.k}" accept="${esc(f.accept||'')}">${v?`<div class="hint">${ic('file','s')} ${esc(v)}</div>`:''}`;
  }else if(['number','money','pct'].includes(T_)){
    inp=`<input id="${id}" class="inp tnum" type="number" step="${f.step||(T_==='money'?(decOf(curCode())?'0.01':'1'):'any')}" ${f.min!=null?`min="${f.min}"`:''} value="${v===''||v==null?'':esc(v)}" data-f="${f.k}" inputmode="decimal" ${dis}${ph}>`;
  }else{
    const ty=['email','tel','date','time','password','datetime-local'].includes(T_)?T_:'text';
    inp=`<input id="${id}" class="inp" type="${ty}" value="${esc(v)}" data-f="${f.k}" ${dis}${ph} ${f.maxLen?`maxlength="${f.maxLen}"`:''}>`;
  }
  const hint=f.hintFn?f.hintFn(m.values):f.hint;
  return `<div class="fld ${e?'err':''} ${f.full||T_==='textarea'?'full':''}">${T_==='switch'?'':lab}${inp}${e?`<div class="em" role="alert">${esc(e)}</div>`:(hint?`<div class="hint">${lb(hint)}</div>`:'')}</div>`;
}
/* ---------- éditeur de lignes (devis, factures, bons, inventaires…) ---------- */
function partyTier(m){const cfg=RES[m.k].lines;if(cfg.party!=='customers')return 'retail';const c=getRec('customers',m.values[cfg.partyKey]);return c&&c.tier?c.tier:'retail'}
function priceFor(p,tier){return tier==='wholesale'?(p.priceW||p.price):tier==='pro'?(p.priceP||p.price):p.price}
function fillLine(L,p,m){
  const mode=RES[m.k].lines.mode;
  if(mode==='sale'){L.price=priceFor(p,partyTier(m));L.tax=p.tax||0;const cu=getRec('customers',m.values[RES[m.k].lines.partyKey||'customer']);if(cu&&cu.discount&&!(+L.disc))L.disc=Math.min(cu.discount,roleMaxDisc())}
  else if(mode==='buy'){L.price=p.cost||0;L.tax=p.tax||0}
  else if(mode==='inv'){L.sys=stockOf(p.id)}
}
function linesHtml(m){
  const r=RES[m.k],cfg=r.lines,mode=cfg.mode,L=m.values.lines||[];
  const prods=store('products').filter(p=>mode==='inv'?p.type!=='service':(cfg.stockOnly?p.type!=='service':true));
  const C=mode==='acc'?['acct','debit','credit']:mode==='sale'?['prod','qty','price','disc','tax','mg','amt']:mode==='buy'?['prod','qty','price','tax','amt']:mode==='inv'?['prod','sys','cnt','gap']:['prod','qty'];
  const H={prod:['Produit / service','Product / service'],qty:['Qté','Qty'],price:mode==='buy'?['Coût unit. HT','Unit cost excl. tax']:['Prix unit. TTC','Unit price incl. tax'],disc:['Rem. %','Disc. %'],tax:mode==='buy'?['Taxe %','Tax %']:['TVA incl. %','Tax incl. %'],mg:['Marge','Margin'],amt:['Montant','Amount'],sys:['Théorique','System'],cnt:['Compté','Counted'],gap:['Écart','Gap'],acct:['Compte','Account'],debit:['Débit','Debit'],credit:['Crédit','Credit']};
  const row=(l,i)=>{
    const p=getRec('products',l.pid);
    const cells=C.map(c=>{
      const id=`ln-${i}-${c}`;
      switch(c){
       case 'acct':return `<td style="min-width:240px"><select id="${id}" class="sel" data-ln="${i}:acct"><option value="">—</option>${store('accounts').filter(a=>a.active!==false).sort((a,b)=>String(a.code).localeCompare(String(b.code))).map(x=>`<option value="${esc(x.code)}" ${l.acct===x.code?'selected':''}>${esc(x.code+' — '+lb(x.name))}</option>`).join('')}</select></td>`;
       case 'prod':return `<td style="min-width:200px"><select id="${id}" class="sel" data-ln="${i}:pid"><option value="">—</option>${prods.map(x=>`<option value="${esc(x.id)}" ${l.pid===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></td>`;
       case 'qty':case 'price':case 'disc':case 'tax':case 'cnt':case 'debit':case 'credit':return `<td style="min-width:${c==='price'?110:84}px"><input id="${id}" class="inp tnum" type="number" step="any" min="0" value="${l[c]===''||l[c]==null?'':esc(l[c])}" data-ln="${i}:${c}"></td>`;
       case 'sys':return `<td class="num tnum">${fmtNum(l.sys||0,2)}</td>`;
       case 'gap':return `<td class="num tnum" id="ln-gap-${i}">${fmtNum((+l.cnt||0)-(+l.sys||0),2)}</td>`;
       case 'mg':{if(!p||p.type==='service'||!l.price)return `<td class="num muted">—</td>`;const mg=marginPct(p,+l.price);return `<td class="num tnum" id="ln-mg-${i}"><span class="bd ${mg<0?'red':mg<10?'orange':'green'}">${fmtNum(mg,0)} %</span></td>`}
       case 'amt':return `<td class="num tnum" id="ln-amt-${i}">${lnAmtHtml(l,mode,m.values.cur)}</td>`;
      }
    }).join('');
    return `<tr>${cells}<td class="num"><button type="button" class="iconbtn" aria-label="${esc(lb(T.del))}" data-act="ln-del" data-i="${i}" ${L.length<=1?'disabled':''}>${ic('trash','s')}</button></td></tr>`;
  };
  const t_=(mode==='sale'||mode==='buy')?docTotals(m.values,mode):null;
  return `<div class="full" style="grid-column:1/-1"><div class="row" style="margin:6px 0 8px"><h3>${esc(lb(cfg.title||['Lignes','Lines']))}</h3><span class="sp"></span><button type="button" class="btn sm" data-act="ln-add">${ic('plus','s')} ${esc(lb(['Ajouter une ligne','Add a line']))}</button></div>
   <div class="tbl-wrap card"><table class="tbl lines"><thead><tr>${C.map(c=>`<th class="${['qty','price','disc','tax','amt','sys','cnt','gap','mg','debit','credit'].includes(c)?'num':''}">${esc(lb(H[c]))}</th>`).join('')}<th></th></tr></thead><tbody>${L.map(row).join('')}</tbody></table></div>
   ${m.errors._lines?`<div class="em" style="color:var(--red-text);margin-top:6px" role="alert">${esc(m.errors._lines)}</div>`:''}
   ${t_||mode==='acc'?`<div class="tot" id="tot-box" style="margin-top:12px">${totBoxInner(m.values,mode)}</div>`:''}</div>`;
}
function lnAmtHtml(l,mode,cur){const n=(+l.qty||0)*(+l.price||0)*(1-(+l.disc||0)/100);return money(n,cur)+(mode==='sale'&&(+l.tax)>0?`<div class="xs muted">${esc(lb(['dont TVA ','of which tax ']))}${money(lineVat(l),cur)}</div>`:'')}
function totBoxInner(v,mode){if(mode==='acc'){const d=sum(v.lines||[],l=>+l.debit||0),c=sum(v.lines||[],l=>+l.credit||0);return `<div><span>${esc(lb(['Total débit','Total debit']))}</span><span class="tnum">${fmtNum(d,2)}</span></div><div><span>${esc(lb(['Total crédit','Total credit']))}</span><span class="tnum">${fmtNum(c,2)}</span></div><div class="g" style="color:var(${Math.abs(d-c)<0.005&&d>0?'--green-text':'--red-text'})"><span>${esc(lb(['Écart','Difference']))}</span><span class="tnum">${fmtNum(d-c,2)}</span></div>`}const t_=docTotals(v,mode);if(mode==='sale')return (t_.disc?`<div><span>${esc(lb(['Remises incluses','Discounts included']))}</span><span class="tnum">${money(t_.disc,v.cur)}</span></div>`:'')+saleTotHtml(t_,v.lines,curDB(),v.cur);return `<div><span>${esc(lb(T.sub))}</span><span class="tnum">${money(t_.sub,v.cur)}</span></div>${t_.disc?`<div><span>${esc(lb(['Remises incluses','Discounts included']))}</span><span class="tnum">${money(t_.disc,v.cur)}</span></div>`:''}<div><span>${esc(curDB().settings.fiscal.taxName)}</span><span class="tnum">${money(t_.tax,v.cur)}</span></div><div class="g"><span>${esc(lb(T.total))}</span><span class="tnum">${money(t_.total,v.cur)}</span></div>`}
function liveTotals(m){
  const mode=RES[m.k].lines.mode;const b=document.getElementById('tot-box');if(b)b.innerHTML=totBoxInner(m.values,mode);
  (m.values.lines||[]).forEach((l,i)=>{const a=document.getElementById('ln-amt-'+i);if(a)a.innerHTML=lnAmtHtml(l,(RES[m.k]&&RES[m.k].lines||{}).mode,m.values.cur);
    const g=document.getElementById('ln-gap-'+i);if(g)g.textContent=fmtNum((+l.cnt||0)-(+l.sys||0),2)});
}
function formModalHtml(m){
  const r=m.k?RES[m.k]:null;
  const title=m.mini?lb(m.mini.title):(m.resupply?lb(['Réapprovisionner un produit existant','Restock an existing product']):m.id?lb(T.edit)+' : '+labelOf(m.k,getRec(m.k,m.id)):lb(r.newLabel||T.new)+' — '+lb(r.single||r.title));
  const flds=m.fields.filter(f=>f.type!=='lines').map(f=>fieldHtml(f,m)).join('');
  const dem=(!m.mini&&!LIVE)?`<span class="sm muted" style="margin-right:auto">${ic('info','s')} ${esc(lb(['Donnée de démonstration : non persistée côté serveur','Demo data: not persisted on a server']))}</span>`:'';
  const saveLbl=m.mini?(m.mini.submitLabel||T.confirm):(m.resupply?['Enregistrer l’achat','Save purchase']:T.save);
  return `<div class="ovl"><form id="mform" novalidate class="modal ${r&&r.lines?'w':(m.mini&&m.mini.size)||''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
   <div class="modal-h"><h2>${esc(title)}</h2><span class="sp"></span><button type="button" class="iconbtn" aria-label="${esc(lb(T.close))}" data-act="m-close">${ic('x')}</button></div>
   <div class="modal-b col">
    ${m.flash?`<div class="alert ok" role="status">${ic('okc','s')}<div><b>${esc(lb(m.id?['Modifications enregistrées.','Changes saved.']:['Enregistré avec succès.','Saved successfully.']))}</b> ${esc(lb(m.id?['Les données saisies sont conservées.','Your data is kept in the form.']:['Le formulaire est prêt : vous pouvez saisir un nouvel élément.','The form is ready: you can enter a new item.']))}</div></div>`:''}
    ${m.mini&&m.mini.note?`<p class="sm muted">${lb(m.mini.note)}</p>`:''}
    <div class="fg">${flds}${r&&r.lines?linesHtml(m):''}</div></div>
   <div class="modal-f">${dem}<button type="button" class="btn" data-act="m-close">${esc(lb(m.dirty?T.cancel:T.close))}</button><button type="submit" class="btn pri" ${m.submitting?'disabled':''}>${m.submitting?'<span class="spin"></span> '+esc(lb(T.saving)):ic('check','s')+' '+esc(lb(saveLbl))}</button></div></form></div>`;
}
/* ---------- validation ---------- */
function validateField(f,v,m){
  const empty=v===''||v==null||(Array.isArray(v)&&!v.length)||(typeof v==='number'&&isNaN(v));
  if(f.req&&empty)return lb(T.reqf);if(empty)return null;
  if(f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return lb(['Adresse e-mail invalide','Invalid e-mail address']);
  if(f.type==='tel'&&String(v).replace(/\D/g,'').length<8)return lb(['Numéro invalide (8 chiffres minimum)','Invalid number (8 digits minimum)']);
  if(['number','money','pct'].includes(f.type)){
    if(typeof v!=='number'||isNaN(v))return lb(T.invalid);
    const mn=typeof f.min==='function'?f.min(m.values):f.min,mx=typeof f.max==='function'?f.max(m.values):f.max;
    if(mn!=null&&v<mn)return lb(['Valeur minimale : ','Minimum value: '])+fmtNum(mn,2);
    if(mx!=null&&v>mx)return lb(['Valeur maximale : ','Maximum value: '])+fmtNum(mx,2);
    if(f.type==='pct'&&(v<0||v>100))return lb(['Entre 0 et 100 %','Between 0 and 100 %']);
  }
  if(typeof v==='string'){
    if(f.minLen&&v.trim().length<f.minLen)return lb(['Minimum ','At least '])+f.minLen+lb([' caractères',' characters']);
    if(f.pattern&&!f.pattern.test(v))return lb(f.patternMsg||T.invalid);
  }
  if(f.unique&&m.k){const dup=store(m.k).find(x=>x.id!==m.id&&String(x[f.k]).toLowerCase()===String(v).toLowerCase());if(dup)return lb(['Cette valeur existe déjà','This value already exists'])}
  if(f.check){const x=f.check(v,m.values,m);if(x)return lb(x)}
  return null;
}
function validateForm(m){
  const e={};
  m.fields.forEach(f=>{if(f.type==='lines'||(f.showIf&&!f.showIf(m.values)))return;if(m.resupply&&m.k&&!(RES[m.k].resupplyKeys||[]).includes(f.k))return;const x=validateField(f,m.values[f.k],m);if(x)e[f.k]=x});
  const r=m.k?RES[m.k]:null;
  if(r&&r.lines){
    const cfg=r.lines,L=m.values.lines||[];const used=L.filter(l=>l.pid||l.acct);
    if(cfg.mode==='acc'){const d=sum(used,l=>+l.debit||0),c=sum(used,l=>+l.credit||0);
      if(used.length<2||used.some(l=>!l.acct))e._lines=lb(['Une écriture comporte au moins deux lignes, chacune avec un compte.','An entry needs at least two lines, each with an account.']);
      else if(Math.abs(d-c)>0.005||d<=0)e._lines=lb(['Écriture déséquilibrée : le total des débits doit égaler le total des crédits (partie double).','Unbalanced entry: total debits must equal total credits (double entry).']);
    }else if(!used.length)e._lines=lb(['Ajoutez au moins une ligne avec un produit ou service.','Add at least one line with a product or service.']);
    else if(cfg.mode==='inv'&&used.some(l=>l.cnt===''||l.cnt==null))e._lines=lb(['Saisissez la quantité comptée pour chaque ligne.','Enter the counted quantity on every line.']);
    else if(cfg.mode!=='inv'&&used.some(l=>!(+l.qty>0)))e._lines=lb(['Chaque ligne doit avoir une quantité supérieure à 0.','Each line needs a quantity above 0.']);
    else if((cfg.mode==='sale')&&used.some(l=>(+l.disc||0)>roleMaxDisc()))e._lines=lb(['Remise supérieure à la limite autorisée pour votre rôle (','Discount above the limit allowed for your role ('])+roleMaxDisc()+' %).';
    else if(cfg.mode==='sale'&&cfg.stockCheck&&used.some(l=>{const p=getRec('products',l.pid);return p&&p.type!=='service'&&(+l.qty)>stockOf(p.id)&&m.values.status!=='draft'&&false}))e._lines='';
  }
  if(r&&r.validate){const x=r.validate(m.values,m);if(x)Object.assign(e,x)}
  if(m.mini&&m.mini.validate){const x=m.mini.validate(m.values,m);if(x)Object.assign(e,x)}
  Object.keys(e).forEach(k=>{if(e[k]==='')delete e[k]});
  return e;
}
function cleanValues(m){
  const v={};
  Object.entries(m.values).forEach(([k,x])=>{v[k]=typeof x==='string'?x.trim():(Array.isArray(x)?cloneV(x):x)});
  m.fields.forEach(f=>{if(f.type==='html')delete v[f.k]});
  if(v.lines)v.lines=v.lines.filter(l=>l.pid||l.acct).map(l=>{const o={};Object.entries(l).forEach(([k,x])=>{o[k]=(k==='pid'||k==='acct'||x==='')?x:(isNaN(+x)?x:+x)});return o});
  return v;
}
function savedMessage(r){
  const s=lb(r.single||r.title);
  return lb([s+(r.fem?' enregistrée':' enregistré')+' avec succès',s+' saved successfully']);
}
function submitForm(){
  const m=S.modal;if(!m||m.type!=='form'||m.submitting)return;
  const errs=validateForm(m);m.errors=errs;
  if(Object.keys(errs).length){
    renderModal();toast('error',lb(['Erreur de validation','Validation error']),lb(['Corrigez les champs signalés en rouge.','Fix the fields marked in red.']));
    const first=document.querySelector('#modal-root .fld.err .inp, #modal-root .fld.err .sel, #modal-root .fld.err .txt');if(first)first.focus();return;
  }
  m.submitting=true;renderModal();           // protection contre les doubles soumissions
  setTimeout(()=>doSave(m),550);
}
function doSave(m){
  if(S.modal!==m)return;
  if(m.mini){
    const ok=m.mini.onSubmit(cleanValues(m),m);m.submitting=false;
    if(ok===false){renderModal();return}
    if(m.mini.keepOpen){m.dirty=false;m.flash=true;renderModal();afterMutation(m.mini.k);return}
    S.modal=null;renderModal();afterMutation(m.mini.k);return;
  }
  if(m.resupply&&RES[m.k].resupply){RES[m.k].resupply(m,cleanValues(m));return}
  const r=RES[m.k],vals=cleanValues(m),mode=m.id?'edit':'create';let rec;
  if(m.id){rec=getRec(m.k,m.id);Object.assign(rec,vals)}
  else{rec=Object.assign({id:uid(m.k.slice(0,3)),createdAt:today()},vals);store(m.k).unshift(rec)}
  if(r.lines){finalizeDoc(rec,r);if(mode==='create')rec.tplVer=curDB().settings.branding.tplVersion}
  if(r.hist!==false)addHist(rec,lb(mode==='create'?['Création','Creation']:['Modification','Modification']));
  if(r.afterSave)r.afterSave(rec,mode,curDB(),m);
  logAct(lb(mode==='create'?['Création : ','Created: ']:['Modification : ','Updated: '])+lb(r.single||r.title)+' '+labelOf(m.k,rec),r.mod);
  toast('success',savedMessage(r),labelOf(m.k,rec));
  if(r.lines&&r.lines.mode==='sale'){const warn=(rec.lines||[]).some(l=>{const p=getRec('products',l.pid);return p&&p.type!=='service'&&(+l.price)<cumpOf(p,curDB())});if(warn)setTimeout(()=>toast('warning',lb(['Marge négative détectée','Negative margin detected']),lb(['Au moins une ligne est vendue sous le CUMP.','At least one line is sold below the weighted average cost.'])),350)}
  m.submitting=false;m.dirty=false;m.flash=true;
  if(mode==='create'){m.values=formDefaults(m.k);m.errors={};m.focusFirst=true}      // champs réinitialisés, formulaire ouvert
  renderModal();afterMutation(m.k);
}
/* ---------- événements de saisie ---------- */
function handleFormInput(el,commit){
  const m=S.modal;if(!m||m.type!=='form'||!el.closest||!el.closest('#modal-root'))return;
  if(el.dataset.f){
    const f=m.fields.find(x=>x.k===el.dataset.f);if(!f)return;let v;
    if(f.type==='switch')v=el.checked;
    else if(f.type==='multi')v=$$('input[data-f="'+f.k+'"]:checked',document.getElementById('modal-root')).map(x=>x.value);
    else if(f.type==='ref'&&el.tagName==='INPUT'){
      if(!commit)return;
      const txt=el.value.trim().toLowerCase();const hit=optsOf(f,m.k).find(o=>String(o[1]).toLowerCase()===txt);
      v=hit?hit[0]:'';m['_t_'+f.k]=hit?'':el.value;
      if(!hit&&txt){m.errors[f.k]=lb(['Sélectionnez une valeur de la liste','Select a value from the list'])}
    }
    else if(['number','money','pct'].includes(f.type))v=el.value===''?'':parseFloat(el.value);
    else v=el.value;
    m.values[f.k]=v;m.dirty=true;m.flash=false;
    if(f.onChange)f.onChange(m.values,v,m);
    if(commit){if(v!==''&&!(f.type==='ref'&&!v))delete m.errors[f.k];renderModal()}
    return;
  }
  if(el.dataset.ln){
    const [i,col]=el.dataset.ln.split(':');const L=m.values.lines[+i];if(!L)return;
    if(col==='pid'){L.pid=el.value;const p=getRec('products',el.value);if(p)fillLine(L,p,m)}
    else if(col==='acct')L.acct=el.value;
    else L[col]=el.value===''?'':parseFloat(el.value);
    m.dirty=true;m.flash=false;delete m.errors._lines;
    if(commit||col==='pid')renderModal();else liveTotals(m);
    return;
  }
}
document.addEventListener('input',e=>handleFormInput(e.target,false));
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset&&el.dataset.file&&S.modal&&S.modal.type==='form'){
    const f=el.files&&el.files[0];const fld=S.modal.fields.find(x=>x.k===el.dataset.file);if(!f)return;
    const ext=(f.name.split('.').pop()||'').toLowerCase();const okx=(fld.accept||'').split(',').map(s=>s.replace('.','').trim().toLowerCase()).filter(Boolean);
    if(okx.length&&!okx.includes(ext)){S.modal.errors[fld.k]=lb(['Format non pris en charge. Formats acceptés : ','Unsupported format. Accepted: '])+okx.join(', ');renderModal();return}
    S.modal.values[fld.k]=f.name;S.modal.values[fld.k+'Size']=f.size;S.modal.values[fld.k+'Type']=ext;S.modal.dirty=true;delete S.modal.errors[fld.k];
    if(f.type&&f.type.indexOf('image/')===0){try{S.modal.values[fld.k+'Url']=URL.createObjectURL(f)}catch(x){}}
    renderModal();return;
  }
  handleFormInput(el,true);
});
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='mform'){e.preventDefault();submitForm()}});
ACT['ln-add']=()=>{const m=S.modal;if(!m||!m.k)return;m.values.lines.push(blankLine(RES[m.k].lines));m.dirty=true;renderModal()};
ACT['ln-del']=el=>{const m=S.modal;if(!m||!m.k)return;if(m.values.lines.length>1){m.values.lines.splice(+el.dataset.i,1);m.dirty=true;renderModal()}};
/* ---------- infrastructure des modales ---------- */
function customModalHtml(m){
  return `<div class="ovl" data-act="mbg"><div class="modal ${m.size||''}" role="dialog" aria-modal="true" aria-label="${esc(lb(m.title))}"><div class="modal-h"><h2>${esc(lb(m.title))}</h2><span class="sp"></span><button class="iconbtn" data-act="m-close" aria-label="${esc(lb(T.close))}">${ic('x')}</button></div><div class="modal-b">${m.body()}</div><div class="modal-f">${m.foot?m.foot():''}<button class="btn" data-act="m-close">${esc(lb(T.close))}</button></div></div></div>`;
}
function openCustom(o){S.modal=Object.assign({type:'custom'},o);renderModal()}
function renderModal(){
  const root=document.getElementById('modal-root');if(!root)return;const m=S.modal;
  if(!m){root.innerHTML='';document.body.style.overflow='';return}
  const ae=document.activeElement;const aid=ae&&root.contains(ae)&&ae.id?ae.id:null;let ss=null,se=null;try{ss=ae.selectionStart;se=ae.selectionEnd}catch(e){}
  const old=root.querySelector('.ovl');const sc=old?old.scrollTop:0;
  const html=m.type==='form'?formModalHtml(m):m.type==='view'?viewModalHtml(m):m.type==='export'?exportModalHtml(m):m.type==='printl'?printModalHtml(m):m.type==='custom'?customModalHtml(m):'';
  root.innerHTML=html;document.body.style.overflow='hidden';
  const nw=root.querySelector('.ovl');if(nw)nw.scrollTop=sc;
  if(m.focusFirst){m.focusFirst=false;const f=root.querySelector('.inp:not([disabled]):not([type=file]),.sel:not([disabled]),.txt');if(f){try{f.focus()}catch(e){}}return}
  if(aid){const n=document.getElementById(aid);if(n){n.focus();try{if(ss!=null&&n.setSelectionRange&&n.type!=='number'&&n.type!=='date')n.setSelectionRange(ss,se)}catch(e){}}}
}
ACT['m-close']=()=>{
  const m=S.modal;if(!m)return;
  if(m.type==='form'&&m.dirty){confirmDlg({title:T.unsaved,text:T.unsavedT,danger:true,yes:['Fermer sans enregistrer','Close without saving'],onYes:()=>{S.modal=null;renderModal()}});return}
  S.modal=null;renderModal();
};
ACT.mbg=(el,e)=>{if(e.target!==el)return;const m=S.modal;if(m&&m.type==='form')return;ACT['m-close']()};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(S.confirm){ACT['cf-no']();return}
  if(S.modal){ACT['m-close']();return}
  if(typeof closeDropdowns==='function')closeDropdowns();
});
/* ---------- paiement (ventes / achats) ---------- */
function openPayment(k,rec,kind){
  const payKey=kind==='in'?'payments':'spayments',partyKey=kind==='in'?'customer':'supplier';
  const bal=rec.balance!=null?rec.balance:Math.max(0,(rec.total||0)-(rec.paid||0));
  if(bal<=0){toast('info',lb(['Déjà soldé','Already settled']));return}
  const reg=kind==='in'&&typeof posReg==='function'?posReg():null;
  if(kind==='in'&&!reg){toast('error',lb(['Aucune caisse ouverte','No open register']),lb(['L’argent encaissé va à la caisse : ouvrez d’abord votre caisse (Commerce et caisse › Caisses).','Collected money goes to the register: open your register first (Retail & POS › Registers).']));return}
  openMini({title:['Enregistrer un paiement','Record a payment'],submitLabel:['Enregistrer le paiement','Record payment'],note:[`Document ${esc(rec.number)} — solde dû : <b>${money(bal,rec.cur)}</b>`+(reg?` · l’argent va à la caisse <b>${esc(reg.number)}</b>`:''),`Document ${esc(rec.number)} — balance due: <b>${money(bal,rec.cur)}</b>`+(reg?` · the money goes to register <b>${esc(reg.number)}</b>`:'')],
   fields:[['amount','money',['Montant reçu','Amount'],{req:1,min:0.01,max:()=>bal,def:bal}],['method','select',['Moyen de paiement','Payment method'],{req:1,opts:PAY_METHODS,def:'cash'}],['date','date',['Date','Date'],{req:1,def:today()}],['ref','text',['Référence (facultatif)','Reference (optional)'],{ph:['N° de transaction, de reçu…','Transaction or receipt no.']}]],
   onSubmit:v=>{
     const p={id:uid('pay'),number:nextNum(payKey),date:v.date,doc:rec.id,docNo:rec.number,party:rec[partyKey],amount:v.amount,method:v.method,ref:v.ref,createdAt:today()};if(kind==='in'&&reg)p.session=reg.id;p.by=S.user.id;
     store(payKey).unshift(p);if(typeof postPay==='function')postPay(curDB(),p,kind);
     rec.paid=r2((rec.paid||0)+v.amount);rec.balance=r2(Math.max(0,(rec.total||0)-rec.paid-(rec.advance||0)));
     rec.status=rec.balance<=0.001?'paid':'partial';
     addHist(rec,lb(['Paiement enregistré : ','Payment recorded: '])+money(v.amount,rec.cur));
     logAct(lb(['Paiement ','Payment '])+p.number+' — '+money(v.amount,rec.cur),kind==='in'?'sales':'purchases');
     toast('success',lb(kind==='in'?['Paiement reçu','Payment received']:['Paiement enregistré','Payment recorded']),money(v.amount,rec.cur)+' · '+pmLabel(v.method));
     return true;
   }});
}


/* =====================================================================
   Ressources — base : rôles, utilisateurs, catalogue, stocks, clients, fournisseurs
   ===================================================================== */
const rr=(cx,v)=>cx.sc>1?Math.round(v/5)*5:r2(v);
const sprice=(cx,v)=>cx.sc>1?Math.round(v*cx.sc/5)*5:r2(v);
/* prix de vente TTC : le prix catalogue HT est majoré de la TVA puis arrondi à un montant commercial */
const tprice=(cx,v,taxed,vr)=>{const t=taxed?v*(1+vr/100):v;return cx.sc>1?Math.round(t*cx.sc/50)*50:Math.round(t*20)/20};
const dateAgo=n=>addD(today(),-n);
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\.+|\.+$/g,'');
const person=cx=>pick(cx.ci?POOL.firstCI:POOL.first)+' '+pick(cx.ci?POOL.lastCI:POOL.last);
const phoneOf=cx=>(cx.ci?'+225 07 ':'+243 81 ')+rint(100,999)+' '+rint(100,999);
function ean13(n12){let s=0;for(let i=0;i<12;i++)s+=(+n12[i])*(i%2?3:1);return n12+String((10-s%10)%10)}
const eanOf=i=>ean13('600'+String(100000000+i*7919).slice(0,9));
const ST_ACTIVE={active:['Actif','Active','green'],inactive:['Inactif','Inactive','gray'],blocked:['Bloqué','Blocked','red']};
const UNIT_MAP={btl:'u_pce',sac:'u_ctn',pqt:'u_pqt',bte:'u_bte',pce:'u_pce',rame:'u_pqt',svc:'u_unit'};
const TIERS=[['retail',['Détail','Retail']],['wholesale',['Gros','Wholesale']],['pro',['Professionnel','Professional']]];
const stockBadge=(p,db)=>{const q=stockOf(p.id,db),s=stockState(p,db);return badge(s==='out'?'red':s==='low'?'orange':'green',fmtNum(q))};
const ZERO=()=>Object.fromEntries(MODS.map(m=>[m[0],[]]));

def('roles',{mod:'settings',title:['Rôles','Roles'],single:['Rôle','Role'],sub:['Rôles prédéfinis et rôles personnalisés. La matrice des permissions se règle dans « Permissions ».','Predefined and custom roles. Edit the matrix under “Permissions”.'],
 fields:[['name','text',['Nom du rôle','Role name'],{req:1,minLen:3}],['maxDisc','pct',['Remise maximale autorisée','Maximum discount allowed'],{def:0,hint:['Limite appliquée en facturation et au point de vente.','Applied in invoicing and at the point of sale.']}],['copy','select',['Copier les fonctionnalités de','Copy features from'],{opts:()=>store('roles').map(r=>[r.id,r.name]),hint:['Laissez vide pour un rôle sans aucune fonctionnalité : vous les cocherez ensuite dans Permissions.','Leave empty for a role with no feature: you will tick them afterwards in Permissions.']}]],
 cols:[{k:'name',label:['Rôle','Role'],render:r=>`<b>${esc(lb(r.name))}</b>`,sortv:r=>lb(r.name)},{id:'type',label:['Type','Type'],render:r=>r.system?badge('blue',lb(['Prédéfini','Predefined'])):badge('orange',lb(['Personnalisé','Custom']))},{k:'maxDisc',label:['Remise max.','Max. discount']},{id:'mods',label:['Fonctionnalités','Features'],render:r=>roleFeatIds(r).length+' / '+featFlat().length}],
 acts:[{id:'cfg',label:['Choisir les fonctionnalités','Choose features'],perm:'edit',icon:'sliders',when:r=>!r.system,run:r=>{S.ctx.pm={role:r.id};navigate('set-perms');return false}}],
 editable:r=>!r.system,deletable:r=>!r.system&&!store('members').some(m=>m.role===r.id),hist:false,noNew:false,
 sort:(a,b)=>(b.system?1:0)-(a.system?1:0),
 afterSave:(rec,mode,db,m)=>{if(mode==='create'){const src=getRec('roles',m.values.copy);rec.system=false;rec.perms=src?cloneV(src.perms):ZERO();rec.feats=src?roleFeatIds(src).slice():[];S.ctx.pm={role:rec.id};toast('info',lb(['Rôle créé','Role created']),lb(['Cochez ses fonctionnalités dans Paramètres › Permissions.','Tick its features in Settings › Permissions.']))}delete rec.copy},
 seed:(db)=>{const r=defaultRoles().map(x=>Object.assign(x,{maxDisc:ROLE_DISC[x.id]}));r.push({id:'custom1',name:'Responsable boutique',system:false,maxDisc:15,perms:Object.assign(ZERO(),{dashboard:['view'],sales:['view','create','edit','validate','print'],stock:['view','create','edit'],contacts:['view','create','edit'],reports:['view','export'],documents:['view']})});return r}});

def('members',{mod:'settings',title:['Utilisateurs','Users'],single:['Utilisateur','User'],
 sub:['Chaque utilisateur peut avoir un rôle différent dans chacune de ses entreprises.','Each user can have a different role in each of their companies.'],
 st:{active:['Actif','Active','green'],disabled:['Désactivé','Disabled','gray'],suspended:['Suspendu','Suspended','orange']},
 fields:[['name','text',['Nom complet','Full name'],{req:1,minLen:3}],['email','email',['Adresse e-mail','E-mail'],{req:1,unique:1}],['phone','tel',['Téléphone','Phone']],['role','ref',['Rôle','Role'],{req:1,ref:'roles'}],['rolePreview','html',['Fonctionnalités accordées par ce rôle','Features granted by this role'],{render:v=>rolePreviewHtml(v.role),hideView:true}],['status','status',['Statut','Status'],{}]],
 validate:(v,m)=>{if(m&&m.id)return null;return quotaFull()?{role:quotaMsg()}:null},
 cols:['name','email',{k:'role',label:['Rôle','Role'],render:r=>esc(refLabel('roles',r.role))},{k:'status',label:['Statut','Status'],render:r=>statusBadge('members',r.status)},{k:'last',label:['Dernière connexion','Last sign-in'],render:r=>fmtDate(r.last)}],
 deletable:r=>r.role!=='owner',
 acts:[{id:'suspend',label:['Suspendre','Suspend'],perm:'edit',when:r=>r.status==='active'&&r.role!=='owner',confirm:{title:['Suspendre cet utilisateur ?','Suspend this user?'],text:['Il ne pourra plus se connecter à cette entreprise.','They will no longer be able to sign in to this company.']},run:r=>{r.status='suspended';addHist(r,'Suspendu');logAct('Utilisateur suspendu : '+r.name,'settings');toast('warning',lb(['Utilisateur suspendu','User suspended']),r.name)}},
       {id:'react',label:['Réactiver','Reactivate'],perm:'edit',when:r=>r.status!=='active',run:r=>{if(quotaFull()){toast('error',lb(['Quota atteint','Quota reached']),quotaMsg());return false}r.status='active';addHist(r,'Réactivé');toast('success',lb(['Utilisateur réactivé','User reactivated']),r.name)}}],
 seed:(db,cx)=>{const co=cx.co;const out=PLATFORM.users.filter(u=>u.mem&&u.mem[co.id]).map(u=>({id:'m_'+u.id,uid:u.id,name:u.name,email:u.email,phone:u.phone,role:u.mem[co.id],status:'active',last:dateAgo(rint(0,3))}));
  [['seller','Sarah'],['admin','Gédéon'],['accountant','Rachel']].forEach((x,i)=>{const n=person(cx);out.push({id:'mx'+i,name:n,email:slug(n)+'@exemple.cd',phone:phoneOf(cx),role:x[0],status:i===2?'disabled':'active',last:dateAgo(rint(2,40))})});return out}});

def('categories',{mod:'stock',title:['Catégories','Categories'],single:['Catégorie','Category'],fem:true,
 fields:[['name','text',['Nom','Name'],{req:1,minLen:2,unique:1}],['parent','ref',['Catégorie parente','Parent category'],{ref:'categories'}],['color','select',['Couleur','Color'],{opts:[['blue',['Bleu','Blue']],['green',['Vert','Green']],['orange',['Orange','Orange']],['gray',['Gris','Gray']]],def:'blue'}]],
 cols:[{k:'name',label:['Catégorie','Category'],render:r=>`<b>${esc(lb(r.name))}</b>`,sortv:r=>lb(r.name)},{k:'parent',label:['Parente','Parent'],render:r=>esc(refLabel('categories',r.parent)||'—')},{id:'cnt',label:['Produits','Products'],num:true,render:r=>store('products').filter(p=>p.cat===r.id).length,sortv:r=>store('products').filter(p=>p.cat===r.id).length}],
 deletable:r=>!store('products').some(p=>p.cat===r.id),hist:false,
 seed:()=>CATS.map(c=>({id:'cat_'+c[0],name:c[1],color:pick(['blue','green','orange','gray'])}))});

def('units',{mod:'stock',title:['Unités de mesure','Units of measure'],single:['Unité','Unit'],fem:true,
 sub:['Unités standard fournies ; chaque entreprise peut créer les siennes et configurer les conversions compatibles par produit.','Standard units provided; each company can add its own and configure compatible conversions per product.'],
 fields:[['name','text',['Nom','Name'],{req:1,unique:1}],['symbol','text',['Symbole','Symbol'],{req:1,maxLen:6}],['kind','select',['Type','Type'],{req:1,opts:[['count',['Comptage','Count']],['weight',['Poids','Weight']],['volume',['Volume','Volume']],['length',['Longueur','Length']],['area',['Surface','Area']]],def:'count'}],['base','ref',['Unité de base','Base unit'],{ref:'units'}],['factor','number',['Facteur de conversion','Conversion factor'],{min:0,hint:['Ex. : 1 kg = 1000 g → facteur 1000 pour « g » rapporté à « kg ».','E.g. 1 kg = 1000 g → factor 1000.']}]],
 cols:[{k:'name',label:['Unité','Unit'],render:r=>`<b>${esc(lb(r.name))}</b>`,sortv:r=>lb(r.name)},'symbol','kind',{k:'system',label:['Origine','Origin'],render:r=>r.system?badge('blue',lb(['Standard','Standard'])):badge('orange',lb(['Personnalisée','Custom']))}],
 editable:r=>!r.system,deletable:r=>!r.system,hist:false,sort:(a,b)=>(b.system?1:0)-(a.system?1:0),
 seed:()=>[['pce','Pièce','pce','count'],['unit','Unité','u','count'],['dz','Douzaine','dz','count'],['ctn','Carton','ctn','count'],['bte','Boîte','bte','count'],['pqt','Paquet','pqt','count'],['sach','Sachet','sach','count'],['kg','Kilogramme','kg','weight'],['g','Gramme','g','weight'],['t','Tonne','t','weight'],['l','Litre','l','volume'],['ml','Millilitre','ml','volume'],['m','Mètre','m','length'],['cm','Centimètre','cm','length'],['km','Kilomètre','km','length'],['m2','Mètre carré','m²','area']].map(x=>({id:'u_'+x[0],name:x[1],symbol:x[2],kind:x[3],system:true}))});

def('suppliers',{mod:'contacts',title:['Fournisseurs','Suppliers'],single:['Fournisseur','Supplier'],num:'FRN',
 sub:['Fiches fournisseurs, évaluations internes et favoris.','Supplier records, internal ratings and favorites.'],
 st:{active:['Actif','Active','green'],watch:['Sous surveillance','Under watch','orange'],blocked:['Bloqué','Blocked','red']},
 fields:[['name','text',['Raison sociale','Company name'],{req:1,minLen:2,unique:1}],['contact','text',['Personne de contact','Contact person'],{}],['phone','tel',['Téléphone','Phone'],{req:1}],['email','email',['E-mail','E-mail']],['address','text',['Adresse','Address'],{full:1}],['taxId','text',['N° fiscal','Tax ID']],['terms','select',['Conditions de paiement','Payment terms'],{opts:[['cash',['Comptant','Cash']],['15',['15 jours','15 days']],['30',['30 jours','30 days']],['45',['45 jours','45 days']]],def:'30'}],['rating','select',['Évaluation interne','Internal rating'],{opts:[['5','★★★★★'],['4','★★★★☆'],['3','★★★☆☆'],['2','★★☆☆☆'],['1','★☆☆☆☆']],def:'4'}],['favorite','switch',['Fournisseur favori','Favorite supplier'],{}],['status','status',['Statut','Status'],{}],['notes','textarea',['Notes','Notes'],{}]],
 cols:[{k:'name',label:['Fournisseur','Supplier'],render:r=>`<b>${esc(r.name)}</b>${r.favorite?` <span style="color:var(--orange)">${ic('star','s')}</span>`:''}<div class="xs muted">${esc(r.contact||'')}</div>`},'phone',{k:'terms',label:['Paiement','Terms'],render:r=>r.terms==='cash'?lb(['Comptant','Cash']):r.terms+' '+lb(['j','d'])},{k:'rating',label:['Note','Rating'],render:r=>'★'.repeat(+r.rating||0)+'<span class="muted">'+'★'.repeat(5-(+r.rating||0))+'</span>'},{id:'due',label:['Dette','Owed'],num:true,render:r=>money(sum(store('sinvoices').filter(i=>i.supplier===r.id&&!['draft','cancelled'].includes(i.status)),i=>i.balance||0)),sortv:r=>sum(store('sinvoices').filter(i=>i.supplier===r.id),i=>i.balance||0)},{k:'status',label:['Statut','Status'],render:r=>statusBadge('suppliers',r.status)}],
 filters:['status'],
 acts:[{id:'fav',label:['Favori','Favorite'],perm:'edit',icon:'star',run:r=>{r.favorite=!r.favorite;toast('success',r.favorite?lb(['Ajouté aux favoris','Added to favorites']):lb(['Retiré des favoris','Removed from favorites']),r.name)}}],
 related:(r,db)=>{const po=store('porders').filter(x=>x.supplier===r.id).slice(0,4);return `<h3 style="margin:16px 0 6px">${esc(lb(['Commandes récentes','Recent orders']))}</h3>${po.length?po.map(x=>`<div class="list-line"><b>${esc(x.number)}</b><span class="muted sm">${fmtDate(x.date)}</span><span class="sp"></span>${money(x.total)}</div>`).join(''):`<p class="muted sm">${esc(lb(T.empty))}</p>`}`},
 seed:(db,cx)=>POOL.sup.slice(0,8).map((n,i)=>({id:'su'+i,number:'FRN-'+(100+i),name:n,contact:person(cx),phone:phoneOf(cx),email:'ventes@'+slug(n).replace(/\./g,'')+'.com',address:rint(1,90)+' bd '+pick(['du 30 Juin','Lumumba','du Port','Industriel']),taxId:'F'+(4000000+i*977)+'Z',terms:pick(['cash','15','30','30','45']),rating:String(rint(3,5)),favorite:i<2,status:i===6?'watch':'active',notes:'',createdAt:dateAgo(rint(100,500)),hist:[]}))});

def('customers',{mod:'contacts',title:['Clients','Customers'],single:['Client','Customer'],num:'CLI',
 sub:['Fiches clients, conditions commerciales, segmentation et relevés.','Customer records, commercial terms, segmentation and statements.'],
 st:ST_ACTIVE,
 fields:[['name','text',['Nom / raison sociale','Name / company'],{req:1,minLen:2,hint:['Deux clients peuvent porter le même nom si leur téléphone est différent.','Two customers can share a name if their phone numbers differ.']}],['type','select',['Type de client','Customer type'],{req:1,opts:[['individual',['Particulier','Individual']],['company',['Professionnel','Business']]],def:'individual'}],['tier','select',['Grille tarifaire','Price tier'],{opts:TIERS,def:'retail'}],['phone','tel',['Téléphone','Phone'],{req:1}],['email','email',['E-mail','E-mail'],{showIf:v=>v.type==='company',hint:['Facultatif pour les particuliers.','Optional for individuals.']}],['taxId','text',['N° fiscal / RCCM','Tax ID / registration'],{showIf:v=>v.type==='company'}],['address','text',['Adresse','Address'],{full:1}],['city','text',['Ville','City']],['segment','select',['Segment','Segment'],{opts:[['vip','VIP'],['regular',['Régulier','Regular']],['occasional',['Occasionnel','Occasional']],['prospect',['Prospect','Prospect']]],def:'regular'}],['creditLimit','money',['Plafond de crédit','Credit limit'],{min:0,def:0}],['discount','pct',['Remise permanente','Permanent discount'],{def:0}],['status','status',['Statut','Status'],{}],['notes','textarea',['Notes et conditions particulières','Notes and special terms'],{}]],
 cols:[{k:'name',label:['Client','Customer'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.phone||'')}</div>`},{k:'type',label:['Type','Type'],render:r=>r.type==='company'?lb(['Pro','Business']):lb(['Particulier','Individual'])},{k:'tier',label:['Tarif','Tier'],render:r=>esc(lb((TIERS.find(t=>t[0]===r.tier)||[0,['—','—']])[1]))},{k:'segment',label:['Segment','Segment'],render:r=>r.segment==='vip'?badge('orange','VIP'):esc(r.segment||'')},{id:'bal',label:['Solde dû','Balance due'],num:true,sortv:r=>sum(store('invoices').filter(i=>i.customer===r.id),i=>i.balance||0),render:r=>{const b=sum(store('invoices').filter(i=>i.customer===r.id&&!['draft','cancelled'].includes(i.status)),i=>i.balance||0);return b>0?`<b>${money(b)}</b>`:'<span class="muted">—</span>'}},{k:'status',label:['Statut','Status'],render:r=>statusBadge('customers',r.status)}],
 filters:['status','tier','segment'],
 validate:(v,m)=>{const d=v.name&&v.phone?custDup(v.name,v.phone,m&&m.id):null;return d?{phone:lb(['Le client « '+d.name+' » ('+d.number+') existe déjà avec ce téléphone.','Customer “'+d.name+'” ('+d.number+') already exists with this phone.'])}:null},
 acts:[{id:'statement',label:['Relevé client','Statement'],perm:'view',icon:'file',run:r=>{openStatement(r.id);return false}}],
 related:(r,db)=>{const inv=store('invoices').filter(i=>i.customer===r.id);const bal=sum(inv.filter(i=>!['draft','cancelled'].includes(i.status)),i=>i.balance||0);return `<div class="grid g3" style="margin-top:16px"><div class="card kpi"><div class="k">${esc(lb(['Total facturé','Total invoiced']))}</div><div class="v">${money(sum(inv.filter(i=>!['draft','cancelled'].includes(i.status)),i=>i.total||0))}</div></div><div class="card kpi"><div class="k">${esc(lb(['Solde dû','Balance due']))}</div><div class="v">${money(bal)}</div></div><div class="card kpi"><div class="k">${esc(lb(['Factures / devis','Invoices / quotes']))}</div><div class="v">${inv.length} / ${store('quotes').filter(q=>q.customer===r.id).length}</div></div></div>`},
 seed:(db,cx)=>{const biz=cx.ci?POOL.bizCI:POOL.biz;const out=[];for(let i=0;i<16;i++){const comp=i<10;const name=comp?biz[i%biz.length]:person(cx);
  out.push({id:'cu'+i,number:'CLI-'+(100+i),name,type:comp?'company':'individual',tier:comp?pick(['wholesale','pro','retail']):'retail',phone:phoneOf(cx),email:comp?slug(name).replace(/\./g,'')+'@mail.cd':'',taxId:comp?'A'+rint(1000000,9999999)+'B':'',address:rint(1,120)+' av. '+pick(['de la Libération','du Commerce','Kasa-Vubu','des Écoles','du Port']),city:cx.ci?'Abidjan':pick(POOL.city),segment:pick(['regular','regular','vip','occasional']),creditLimit:sprice(cx,pick([0,200,500,1000,2000])),discount:pick([0,0,2,5]),status:i===13?'blocked':'active',notes:'',createdAt:dateAgo(rint(30,400)),hist:[]})}return out}});
function openStatement(cid){
  const c=getRec('customers',cid);if(!c)return;
  const inv=store('invoices').filter(i=>i.customer===cid&&!['draft','cancelled'].includes(i.status)).sort((a,b)=>a.date.localeCompare(b.date));
  const pay=store('payments').filter(p=>p.party===cid);
  openCustom({title:['Relevé client','Customer statement'],size:'xl',body:()=>`<h3>${esc(c.name)}</h3><p class="muted sm">${esc(lb(['Période : 12 derniers mois — document de démonstration','Period: last 12 months — demo document']))}</p>
   <div class="tbl-wrap card" style="margin-top:10px"><table class="tbl"><thead><tr><th>${esc(lb(T.date))}</th><th>${esc(lb(T.ref))}</th><th class="num">${esc(lb(['Facturé','Billed']))}</th><th class="num">${esc(lb(['Réglé','Paid']))}</th><th class="num">${esc(lb(['Solde','Balance']))}</th></tr></thead><tbody>${inv.map(i=>`<tr><td>${fmtDate(i.date)}</td><td>${esc(i.number)}</td><td class="num">${money(i.total)}</td><td class="num">${money(i.paid||0)}</td><td class="num">${money(i.balance||0)}</td></tr>`).join('')||`<tr><td colspan="5" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody></table></div>
   <div class="tot" style="margin-top:12px"><div><span>${esc(lb(['Total facturé','Total billed']))}</span><span>${money(sum(inv,i=>i.total))}</span></div><div><span>${esc(lb(['Total réglé','Total paid']))}</span><span>${money(sum(pay,p=>p.amount))}</span></div><div class="g"><span>${esc(lb(['Solde dû','Balance due']))}</span><span>${money(sum(inv,i=>i.balance||0))}</span></div></div>`,
   foot:()=>rcan('customers','export')?`<button class="btn" data-act="fakeexp" data-a="PDF">${ic('download','s')} PDF</button><button class="btn" data-act="fakeexp" data-a="Excel">Excel</button>`:''});
}

/* ---------- produits : jamais de doublon ; un produit existant se sélectionne et se réapprovisionne ---------- */
const prodNorm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function prodMatches(v){
  const db=curDB(),n=prodNorm(v.name),sku=String(v.sku||'').trim().toLowerCase(),bc=String(v.barcode||'').trim();
  const out=[];
  db.products.forEach(p=>{let why='';const pn=prodNorm(p.name);
    if(bc&&p.barcode===bc)why='barcode';else if(sku&&String(p.sku).toLowerCase()===sku)why='sku';else if(n.length>=3&&pn===n)why='name';
    else if(n.length>=3&&(pn.startsWith(n)||(n.length>=4&&pn.includes(n))||(pn.length>=4&&n.includes(pn))))why='similar';
    if(why)out.push({p,why})});
  out.sort((a,b)=>(a.why==='similar')-(b.why==='similar'));
  return out.slice(0,5);
}
function prodDupBox(v){
  const m=S.modal;
  if(m&&m.resupply){const p=getRec('products',m.resupply);if(!p)return '';
    return `<div class="alert info">${ic('info','s')}<div><b>${esc(lb(['Produit existant sélectionné : ','Existing product selected: ']))}${esc(p.name)}</b> <span class="muted">(${esc(p.sku)})</span><div class="sm">${esc(lb(['Toutes ses informations sont affichées. Modifiez le prix d’achat (et les prix de vente si besoin), puis saisissez la quantité achetée : le stock et le coût moyen se mettent à jour, sans créer de doublon.','All its details are shown. Change the purchase price (and selling prices if needed), then enter the quantity bought: stock and average cost are updated without creating a duplicate.']))} ${esc(lb(['Stock actuel : ','Current stock: ']))}<b>${fmtNum(stockOf(p.id))}</b></div><div style="margin-top:8px"><button type="button" class="btn sm" data-act="prod-unuse">${esc(lb(['Choisir un autre produit / nouveau produit','Pick another / new product']))}</button></div></div></div>`}
  const hits=prodMatches(v);if(!hits.length)return '';
  const exact=hits.some(h=>h.why!=='similar');
  const why={barcode:['même code-barres','same barcode'],sku:['même référence','same SKU'],name:['même désignation','same name'],similar:['désignation proche','similar name']};
  return `<div class="alert ${exact?'warn':'info'}">${ic(exact?'warn':'info','s')}<div><b>${esc(lb(exact?['Ce produit existe déjà. Pas de doublon : sélectionnez-le.','This product already exists. No duplicates: select it.']:['Produits proches déjà enregistrés','Similar products already on file']))}</b>${hits.map(h=>`<div class="row" style="margin-top:8px;gap:10px;flex-wrap:nowrap"><div style="min-width:0;flex:1"><b>${esc(h.p.name)}</b> <span class="muted xs">${esc(h.p.sku)} · ${esc(lb(why[h.why]))}${h.p.type==='product'?' · '+esc(lb(['stock ','stock ']))+fmtNum(stockOf(h.p.id)):''}</span></div>${h.p.type==='product'&&m&&m.k==='products'?`<button type="button" class="btn sm ${h.why!=='similar'?'pri':''}" data-act="prod-use" data-id="${esc(h.p.id)}">${esc(lb(['Utiliser et réapprovisionner','Use and restock']))}</button>`:`<span class="xs muted">${esc(lb(['Existe déjà : modifiez-le depuis la liste','Already exists: edit it from the list']))}</span>`}</div>`).join('')}</div></div>`;
}
ACT['prod-use']=el=>{const m=S.modal,rec=getRec('products',el.dataset.id);if(!m||m.type!=='form'||m.k!=='products'||!rec)return;m.resupply=rec.id;m.values=Object.assign(cloneV(rec),{buyQty:''});delete m.values.initQty;m.errors={};m.dirty=true;m.flash=false;renderModal()};
ACT['prod-unuse']=()=>{const m=S.modal;if(!m||m.type!=='form')return;m.resupply=null;m.values=formDefaults(m.k);m.errors={};m.dirty=false;renderModal()};

def('products',{mod:'stock',title:['Produits et services','Products & services'],single:['Produit','Product'],num:'PRD',
 sub:['Catalogue unique : les services n’ont pas de stock. Valorisation des stocks au CUMP (méthode unique).','Single catalog: services have no stock. Stock valued at weighted average cost (only method).'],
 st:{active:['Actif','Active','green'],inactive:['Inactif','Inactive','gray']},
 fields:[['_dup','html',['',''],{createOnly:1,render:v=>prodDupBox(v)}],['name','text',['Désignation','Name'],{req:1,minLen:2}],['sku','text',['Référence (SKU)','SKU'],{req:1,unique:1,pattern:/^[A-Za-z0-9\-_.]+$/,patternMsg:['Lettres, chiffres, tirets uniquement','Letters, digits and dashes only']}],['type','select',['Nature','Nature'],{req:1,opts:[['product',['Produit (avec stock)','Product (stocked)']],['service',['Service (sans stock)','Service (no stock)']]],def:'product'}],['cat','ref',['Catégorie','Category'],{req:1,ref:'categories'}],['unit','ref',['Unité de mesure','Unit of measure'],{ref:'units',showIf:v=>v.type==='product'}],['barcode','text',['Code-barres (EAN-13)','Barcode (EAN-13)'],{showIf:v=>v.type==='product',pattern:/^\d{13}$/,patternMsg:['13 chiffres attendus','13 digits expected'],hint:['Laissez vide pour générer automatiquement.','Leave empty to generate one.']}],
  ['cost','money',['Prix d’achat','Purchase price'],{min:0,def:0,showIf:v=>v.type==='product'}],['price','money',['Prix de vente TTC (détail)','Retail price incl. tax'],{req:1,min:0,hintFn:v=>{if(!v.price)return null;const rt=v.tax!=null&&v.tax!==''?+v.tax:curDB().settings.fiscal.vatRate;const ht=rt>0?v.price*100/(100+rt):+v.price;const vat=v.price-ht;const base=['TVA incluse : '+money(vat)+' · HT : '+money(ht),'Tax included: '+money(vat)+' · excl. tax: '+money(ht)];if(!v.cost||v.type!=='product')return base;const mg=(ht-v.cost)/ht*100;return mg<0?['⚠ Marge négative (HT) sur le prix d’achat saisi. '+base[0],'⚠ Negative margin (excl. tax) on the entered purchase price. '+base[1]]:mg<10?['⚠ Marge faible : '+fmtNum(mg,1)+' %. '+base[0],'⚠ Low margin: '+fmtNum(mg,1)+' %. '+base[1]]:[base[0]+' · Marge : '+fmtNum(mg,1)+' %',base[1]+' · Margin: '+fmtNum(mg,1)+' %']}}],['priceW','money',['Prix de gros TTC','Wholesale price incl. tax'],{min:0}],['priceP','money',['Prix professionnel TTC','Professional price incl. tax'],{min:0}],['tax','pct',['TVA incluse dans le prix de vente','Tax included in the sale price'],{def:()=>curDB().settings.fiscal.vatRate}],
  ['minStock','number',['Seuil d’alerte','Alert threshold'],{min:0,def:10,showIf:v=>v.type==='product'}],['supplier','ref',['Fournisseur principal','Main supplier'],{ref:'suppliers',showIf:v=>v.type==='product'}],['perishable','switch',['Produit périssable (gestion par lots, FEFO)','Perishable (lot tracking, FEFO)'],{showIf:v=>v.type==='product'}],['warranty','number',['Garantie (mois)','Warranty (months)'],{min:0,def:0,showIf:v=>v.type==='product'}],
  ['buyQty','number',['Quantité achetée','Quantity bought'],{min:0,showIf:v=>!!(S.modal&&S.modal.resupply)&&v.type==='product',hint:['S’ajoute au stock actuel ; le coût moyen (CUMP) est recalculé avec le prix d’achat ci-dessus.','Added to current stock; the average cost is recalculated with the purchase price above.']}],['initQty','number',['Quantité initiale en stock','Opening quantity'],{min:0,def:0,createOnly:1,showIf:v=>v.type==='product'&&!(S.modal&&S.modal.resupply),hint:['Crée un mouvement d’ouverture valorisé au prix d’achat.','Creates an opening movement valued at purchase price.']}],['status','status',['Statut','Status'],{}],['desc','textarea',['Description','Description'],{}]],
 cols:[{k:'name',label:['Produit','Product'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.sku)}${r.type==='service'?' · '+esc(lb(['Service','Service'])):''}</div>`},{k:'cat',label:['Catégorie','Category'],render:r=>esc(lb(((getRec('categories',r.cat)||{}).name)||'—'))},{k:'price',label:['Prix de vente TTC','Price incl. tax'],num:true,render:r=>money(r.price)},{id:'stock',label:['Stock','Stock'],num:true,sortv:r=>stockOf(r.id),render:(r,db)=>r.type==='service'?'<span class="muted">—</span>':stockBadge(r,db)},{id:'cump',label:['CUMP','Avg cost'],num:true,sortv:(r,db)=>r.type==='service'?0:cumpOf(r,db),render:(r,db)=>r.type==='service'?'<span class="muted">—</span>':money(cumpOf(r,db))},{id:'margin',label:['Marge','Margin'],num:true,sortv:(r,db)=>r.type==='service'?100:marginPct(r,r.price,db),render:(r,db)=>{if(r.type==='service')return '<span class="muted">—</span>';const m=marginPct(r,r.price,db);return badge(m<0?'red':m<10?'orange':'green',fmtNum(m,0)+' %')}}],
 filters:['cat','type','status'],
 base:r=>true,
 kpis:db=>{const P=db.products.filter(p=>p.type==='product');const sm=stockMap(db);return [{k:['Références','Items'],v:db.products.length},{k:['Valeur du stock (CUMP)','Stock value (avg cost)'],v:money(sum(P,p=>(sm[p.id]?sm[p.id].qty*sm[p.id].cump:0)))},{k:['Sous le seuil','Below threshold'],v:P.filter(p=>stockState(p,db)==='low').length,tone:'dn'},{k:['En rupture','Out of stock'],v:P.filter(p=>stockState(p,db)==='out').length,tone:'dn'}]},
 resupplyKeys:['cost','price','priceW','priceP','buyQty'],
 validate:(v,m)=>{
  if(m.id)return null;
  if(m.resupply){const e={};if(!(+v.buyQty>0))e.buyQty=lb(['Saisissez la quantité achetée (supérieure à 0).','Enter the quantity bought (above 0).']);return e}
  const hit=prodMatches(v).find(x=>x.why!=='similar');
  if(hit)return {name:lb(['Ce produit existe déjà : ','This product already exists: '])+hit.p.name+' ('+hit.p.sku+'). '+lb(['Utilisez-le ci-dessus pour le réapprovisionner.','Use it above to restock it.'])};
  return null},
 resupply:(m,vals)=>{
  const db=curDB(),rec=getRec(m.k,m.resupply);if(!rec){m.resupply=null;renderModal();return}
  const qty=+vals.buyQty||0,cost=+vals.cost||0,before=stockOf(rec.id);
  ['cost','price','priceW','priceP'].forEach(k=>{if(vals[k]!==''&&vals[k]!=null)rec[k]=vals[k]});
  if(rec.type==='product'&&qty>0){addMove(db,{date:today(),pid:rec.id,type:'purchase',dir:'in',qty,cost,ref:'REAP-'+rec.sku});db._mvv++}
  addHist(rec,lb(['Réapprovisionnement : +'+fmtNum(qty)+' au prix d’achat '+money(cost),'Restock: +'+fmtNum(qty)+' at purchase price '+money(cost)]));
  logAct(lb(['Réapprovisionnement : ','Restock: '])+rec.name+' +'+fmtNum(qty),'stock');
  toast('success',lb(['Stock réapprovisionné','Stock replenished']),rec.name+' : '+fmtNum(before)+' → '+fmtNum(stockOf(rec.id)));
  m.submitting=false;m.dirty=false;m.flash=true;m.resupply=null;m.values=formDefaults(m.k);m.errors={};m.focusFirst=true;
  renderModal();afterMutation(m.k)},
 acts:[{id:'dup',label:['Dupliquer','Duplicate'],perm:'create',icon:'copy',run:(r,db)=>{const c=cloneV(r);c.id=uid('pr');c.name=r.name+' (copie)';c.sku=r.sku+'-C'+rint(10,99);c.barcode='';c.hist=[];db.products.unshift(c);toast('success',lb(['Produit dupliqué','Product duplicated']),c.name)}},
       {id:'label',label:['Étiquette','Label'],perm:'print',icon:'tag',when:r=>r.type==='product',run:r=>{S.ctx.labelPids=[r.id];S.modal=null;navigate('stk-labels');return false}}],
 related:(r,db)=>{if(r.type==='service')return '';const s=stockMap(db)[r.id]||{qty:0,cump:0};const mv=db.movements.filter(m=>m.pid===r.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);const vr=db.variants.filter(v=>v.pid===r.id);
  return `<div class="grid g3" style="margin-top:16px"><div class="card kpi"><div class="k">${esc(lb(['Stock actuel','Current stock']))}</div><div class="v">${fmtNum(s.qty)}</div></div><div class="card kpi"><div class="k">CUMP</div><div class="v">${money(s.cump||r.cost)}</div></div><div class="card kpi"><div class="k">${esc(lb(['Valeur du stock','Stock value']))}</div><div class="v">${money(s.qty*s.cump)}</div></div></div>
  ${r.barcode?`<p style="margin-top:12px" class="sm"><b>EAN-13 :</b> ${esc(r.barcode)}</p>`:''}${vr.length?`<h3 style="margin:14px 0 6px">${esc(lb(['Variantes','Variants']))}</h3>${vr.map(v=>`<div class="list-line"><b>${esc(v.value)}</b><span class="muted sm">${esc(v.sku)}</span><span class="sp"></span>${fmtNum(v.qty)}</div>`).join('')}`:''}
  <h3 style="margin:14px 0 6px">${esc(lb(['Derniers mouvements','Latest movements']))}</h3>${mv.map(m=>`<div class="list-line"><span class="muted xs" style="min-width:82px">${fmtDate(m.date)}</span><span>${esc(m.ref||'')}</span><span class="sp"></span><b style="color:var(--${m.dir==='in'?'green-text':'red-text'})">${m.dir==='in'?'+':'−'}${fmtNum(m.qty)}</b></div>`).join('')}`},
 afterSave:(rec,mode,db,m)=>{
   if(rec.type==='product'&&!rec.barcode)rec.barcode=eanOf(db.products.length+rint(1,9999));
   if(rec.type==='service'){rec.unit='u_unit';rec.minStock=0;rec.perishable=false}
   if(mode==='create'&&rec.type==='product'&&+rec.initQty>0){addMove(db,{date:today(),pid:rec.id,type:'opening',dir:'in',qty:+rec.initQty,cost:+rec.cost||0,ref:'OUV-'+rec.sku});db._mvv++}
   delete rec.initQty;
 },
 seed:(db,cx)=>CATALOG.map((c,i)=>({id:'pr'+i,number:'PRD-'+(100+i),name:c[0],sku:'KIN-'+(1000+i),barcode:c[1]==='serv'?'':eanOf(i),type:c[1]==='serv'?'service':'product',cat:'cat_'+c[1],unit:UNIT_MAP[c[2]],price:tprice(cx,c[3],c[5],db.settings.fiscal.vatRate),priceW:tprice(cx,c[3]*0.92,c[5],db.settings.fiscal.vatRate),priceP:tprice(cx,c[3]*0.96,c[5],db.settings.fiscal.vatRate),cost:sprice(cx,c[4]),tax:c[5]?db.settings.fiscal.vatRate:0,minStock:c[6],supplier:c[1]==='serv'?'':db.suppliers[i%db.suppliers.length].id,perishable:!!c[7],warranty:c[1]==='elec'?12:0,status:'active',desc:'',createdAt:dateAgo(rint(100,400)),hist:[]}))});

alias('services','products',{title:['Services (sans stock)','Services (no stock)'],single:['Service','Service'],sub:['Prestations sans gestion de stock.','Services without stock management.'],
 base:r=>r.type==='service',defaults:()=>({type:'service'}),
 fields:[['name','text',['Désignation','Name'],{req:1,minLen:2}],['sku','text',['Référence','Reference'],{req:1,unique:1}],['type','select',['Nature','Nature'],{opts:[['service',['Service','Service']]],def:'service',ro:1}],['cat','ref',['Catégorie','Category'],{req:1,ref:'categories'}],['price','money',['Tarif TTC','Rate incl. tax'],{req:1,min:0}],['tax','pct',['Taxe applicable','Applicable tax'],{def:()=>curDB().settings.fiscal.vatRate}],['status','status',['Statut','Status'],{}],['desc','textarea',['Description','Description'],{}]],
 cols:[{k:'name',label:['Service','Service'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.sku)}</div>`},{k:'cat',label:['Catégorie','Category'],render:r=>esc(lb(((getRec('categories',r.cat)||{}).name)||'—'))},{k:'price',label:['Tarif','Rate'],num:true,render:r=>money(r.price)},{k:'status',label:['Statut','Status'],render:r=>statusBadge('products',r.status)}],filters:['cat','status'],kpis:null,acts:[],related:null,
 afterSave:(rec)=>{rec.unit='u_unit';rec.minStock=0;rec.perishable=false;rec.barcode=''}});

alias('thresholds','products',{title:['Seuils d’alerte','Alert thresholds'],single:['Seuil','Threshold'],sub:['Définissez le stock minimum par produit : l’alerte est émise dans l’application (et par e-mail selon vos préférences).','Set the minimum stock per product: alerts appear in the app (and by e-mail per your preferences).'],
 base:r=>r.type==='product',noNew:true,noDel:true,
 fields:[['name','text',['Produit','Product'],{ro:1}],['minStock','number',['Seuil d’alerte','Alert threshold'],{req:1,min:0}]],
 cols:[{k:'name',label:['Produit','Product'],render:r=>`<b>${esc(r.name)}</b>`},{id:'stock',label:['Stock','Stock'],num:true,sortv:r=>stockOf(r.id),render:(r,db)=>fmtNum(stockOf(r.id,db))},{k:'minStock',label:['Seuil','Threshold'],num:true},{id:'state',label:['État','State'],render:(r,db)=>{const s=stockState(r,db);return badge(s==='out'?'red':s==='low'?'orange':'green',lb(s==='out'?['Rupture','Out']:s==='low'?['Sous le seuil','Below']:['Suffisant','OK']))}}],
 filters:[],kpis:null,acts:[],related:null,afterSave:null});

def('variants',{mod:'stock',title:['Variantes','Variants'],single:['Variante','Variant'],fem:true,num:'VAR',
 sub:['Tailles, couleurs, modèles, capacités : stock et code-barres distincts.','Sizes, colors, models, capacities: separate stock and barcode.'],
 fields:[['pid','ref',['Produit parent','Parent product'],{req:1,ref:'products'}],['attr','select',['Attribut','Attribute'],{req:1,opts:[['size',['Taille','Size']],['color',['Couleur','Color']],['model',['Modèle','Model']],['capacity',['Capacité','Capacity']]],def:'color'}],['value','text',['Valeur','Value'],{req:1}],['sku','text',['Référence','SKU'],{req:1,unique:1}],['barcode','text',['Code-barres','Barcode'],{pattern:/^\d{13}$/,patternMsg:['13 chiffres attendus','13 digits expected']}],['priceDelta','money',['Écart de prix','Price difference'],{def:0}],['qty','number',['Stock de la variante','Variant stock'],{min:0,def:0}]],
 cols:[{k:'pid',label:['Produit','Product'],render:r=>`<b>${esc(refLabel('products',r.pid))}</b>`},{k:'attr',label:['Attribut','Attribute'],render:r=>esc(lb({size:['Taille','Size'],color:['Couleur','Color'],model:['Modèle','Model'],capacity:['Capacité','Capacity']}[r.attr]||[r.attr,r.attr]))},'value','sku','barcode',{k:'qty',label:['Stock','Stock'],num:true,render:r=>fmtNum(r.qty)}],filters:['attr'],
 afterSave:(rec,mode,db)=>{if(!rec.barcode)rec.barcode=eanOf(db.variants.length+500+rint(1,999))},
 seed:(db,cx)=>{const rows=[['Écouteurs filaires','color','Noir'],['Écouteurs filaires','color','Blanc'],['Chargeur USB-C 20 W','model','30 W'],['Ampoule LED 9 W','capacity','12 W'],['Lampe solaire 10 W','capacity','20 W'],['Cahier 96 pages','capacity','192 pages'],['Eau minérale 1,5 L','capacity','5 L'],['Savon de toilette','color','Rose']];return rows.map((r,i)=>{const p=db.products.find(x=>x.name===r[0]);return {id:'va'+i,number:'VAR-'+(100+i),pid:p.id,attr:r[1],value:r[2],sku:p.sku+'-V'+(i+1),barcode:eanOf(300+i),priceDelta:rr(cx,p.price*0.15),qty:rint(5,80),hist:[]}})}});

def('kits',{mod:'stock',title:['Kits et packs','Kits & bundles'],single:['Kit','Kit'],num:'KIT',sheet:false,
 sub:['La vente d’un kit déduit automatiquement le stock de chaque composant.','Selling a kit automatically deducts each component from stock.'],
 lines:{mode:'plain',title:['Composants du kit','Kit components'],stockOnly:true},
 fields:[['name','text',['Nom du kit','Kit name'],{req:1,minLen:3}],['sku','text',['Référence','SKU'],{req:1,unique:1}],['price','money',['Prix du pack','Pack price'],{req:1,min:0}],['status','status',['Statut','Status'],{}]],
 st:{active:['Actif','Active','green'],inactive:['Inactif','Inactive','gray']},
 cols:[{k:'name',label:['Kit','Kit'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.sku)}</div>`},{id:'comp',label:['Composants','Components'],render:r=>esc((r.lines||[]).map(l=>fmtNum(l.qty)+'× '+refLabel('products',l.pid)).join(', '))},{k:'price',label:['Prix','Price'],num:true,render:r=>money(r.price)},{id:'avail',label:['Dispo.','Available'],num:true,render:(r,db)=>fmtNum(Math.min.apply(null,(r.lines||[]).map(l=>Math.floor(stockOf(l.pid,db)/(l.qty||1))).concat([1e9])))},{k:'status',label:['Statut','Status'],render:r=>statusBadge('kits',r.status)}],
 seed:(db,cx)=>{const f=n=>db.products.find(p=>p.name.indexOf(n)===0).id;const mk=(i,name,sku,items,k)=>({id:'kt'+i,number:'KIT-'+(100+i),name,sku,price:rr(cx,sum(items,x=>db.products.find(p=>p.id===x[0]).price*x[1])*k),status:'active',lines:items.map(x=>({pid:x[0],qty:x[1]})),hist:[]});return [mk(0,'Pack petit-déjeuner','KIT-001',[[f('Lait'),4],[f('Sucre'),2],[f('Spaghetti'),2]],0.93),mk(1,'Pack rentrée scolaire','KIT-002',[[f('Cahier'),6],[f('Stylos'),1],[f('Rame'),1]],0.9),mk(2,'Pack éclairage solaire','KIT-003',[[f('Lampe'),2],[f('Ampoule'),4],[f('Multiprise'),1]],0.92)]}});

def('movements',{mod:'stock',title:['Historique des mouvements','Movement history'],single:['Mouvement','Movement'],ro:true,noDel:true,
 sub:['Traçabilité complète des entrées, sorties, ventes, réceptions, retours et ajustements.','Full traceability of entries, exits, sales, receipts, returns and adjustments.'],
 fields:[['date','date',['Date','Date'],{req:1,def:today}],['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['type','select',['Type','Type'],{opts:[['opening',['Ouverture','Opening']],['purchase',['Réception','Receipt']],['entry',['Entrée','Entry']],['sale',['Vente','Sale']],['exit',['Sortie','Exit']],['return',['Retour','Return']],['adjust',['Ajustement','Adjustment']],['inventory',['Inventaire','Inventory']]]}],['dir','select',['Sens','Direction'],{opts:[['in',['Entrée','In']],['out',['Sortie','Out']]]}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01}],['cost','money',['Coût unitaire','Unit cost'],{min:0}],['ref','text',['Référence','Reference']],['note','textarea',['Note','Note']]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'pid',label:['Produit','Product'],render:r=>esc(refLabel('products',r.pid))},{k:'type',label:['Type','Type'],render:r=>badge(r.dir==='in'?'green':'orange',lb({opening:['Ouverture','Opening'],purchase:['Réception','Receipt'],entry:['Entrée','Entry'],sale:['Vente','Sale'],exit:['Sortie','Exit'],return:['Retour','Return'],adjust:['Ajustement','Adjustment'],inventory:['Inventaire','Inventory']}[r.type]||[r.type,r.type]))},{k:'qty',label:['Quantité','Qty'],num:true,render:r=>`<b style="color:var(--${r.dir==='in'?'green-text':'red-text'})">${r.dir==='in'?'+':'−'}${fmtNum(r.qty,2)}</b>`},{k:'cost',label:['Coût unit.','Unit cost'],num:true,render:r=>r.cost!=null?money(r.cost):'—'},'ref',{k:'user',label:['Opérateur','Operator']}],
 filters:['type','dir'],sort:(a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0),hist:false,
 seed:(db,cx)=>{const out=[];db.products.filter(p=>p.type==='product').forEach((p,i)=>{
   out.push({id:'mv_o'+i,date:dateAgo(330),pid:p.id,type:'opening',dir:'in',qty:rint(150,420),cost:p.cost,ref:'OUV-'+(i+1),user:'Système',ts:i});
   for(let j=0;j<3;j++)out.push({id:'mv_p'+i+'_'+j,date:dateAgo(rint(20,300)),pid:p.id,type:'purchase',dir:'in',qty:rint(40,160),cost:rr(cx,p.cost*(0.94+rnd()*0.14)),ref:'BR-'+rint(1000,9999),user:'Système',ts:1000+i*3+j});
 });return out}});

const mvAlias=(key,title,single,type,dir,extra)=>alias(key,'movements',Object.assign({title,single,ro:false,noDel:true,editable:()=>false,hist:false,defaults:()=>({type,dir}),afterSave:(rec,m,db)=>{db._mvv=(db._mvv||0)+1;rec.user=S.user.name;rec.ts=Date.now()}},extra));
mvAlias('entries',['Entrées de stock','Stock entries'],['Entrée','Entry'],'entry','in',{fem:true,base:r=>r.dir==='in',filters:['type'],
 fields:[['date','date',['Date','Date'],{req:1,def:today}],['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01}],['cost','money',['Coût unitaire d’achat','Unit purchase cost'],{req:1,min:0,hint:['Le CUMP sera recalculé automatiquement après cette entrée.','The weighted average cost is recalculated after this entry.']}],['ref','text',['Référence (BL, facture…)','Reference']],['note','textarea',['Note','Note']]]});
mvAlias('exits',['Sorties de stock','Stock exits'],['Sortie','Exit'],'exit','out',{fem:true,base:r=>r.dir==='out',filters:['type'],
 fields:[['date','date',['Date','Date'],{req:1,def:today}],['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01,check:(v,vals)=>vals.pid&&v>stockOf(vals.pid)?['Stock insuffisant (disponible : '+fmtNum(stockOf(vals.pid))+')','Insufficient stock (available: '+fmtNum(stockOf(vals.pid))+')']:null}],['ref','text',['Motif / référence','Reason / reference'],{req:1}],['note','textarea',['Note','Note']]]});
mvAlias('adjusts',['Ajustements de stock','Stock adjustments'],['Ajustement','Adjustment'],'adjust','in',{base:r=>r.type==='adjust'||r.type==='inventory',createPerm:'validate',filters:['dir'],
 sub:['Les ajustements exigent une justification et la permission « Valider ».','Adjustments require a justification and the “Validate” permission.'],
 fields:[['date','date',['Date','Date'],{req:1,def:today}],['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['dir','select',['Sens','Direction'],{req:1,opts:[['in',['Ajustement positif (+)','Positive (+)']],['out',['Ajustement négatif (−)','Negative (−)']]],def:'out'}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01,check:(v,vals)=>vals.dir==='out'&&vals.pid&&v>stockOf(vals.pid)?['Dépasse le stock disponible','Exceeds available stock']:null}],['note','textarea',['Justification obligatoire','Mandatory justification'],{req:1,minLen:5}]],
 afterSave:(rec,m,db)=>{db._mvv=(db._mvv||0)+1;rec.user=S.user.name;rec.ts=Date.now();rec.type='adjust';rec.ref='AJ-'+rint(1000,9999);if(rec.dir==='in')rec.cost=cumpOf(getRec('products',rec.pid),db)}});

def('lots',{mod:'stock',title:['Lots périssables','Perishable lots'],single:['Lot','Lot'],num:'LOT',
 sub:['Sortie selon la logique FEFO (premier périmé, premier sorti) ; la valorisation reste au CUMP.','Exits follow FEFO (first expired, first out); valuation stays at weighted average cost.'],
 fields:[['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['lotNo','text',['N° de lot','Lot number'],{req:1,unique:1}],['mfg','date',['Date de fabrication','Manufacturing date'],{}],['exp','date',['Date d’expiration','Expiry date'],{req:1}],['qty','number',['Quantité du lot','Lot quantity'],{req:1,min:0}]],
 cols:[{k:'pid',label:['Produit','Product'],render:r=>`<b>${esc(refLabel('products',r.pid))}</b>`},'lotNo',{k:'mfg',label:['Fabrication','Manufactured'],render:r=>fmtDate(r.mfg)},{k:'exp',label:['Expiration','Expiry'],render:r=>fmtDate(r.exp)},{k:'qty',label:['Quantité','Qty'],num:true,render:r=>fmtNum(r.qty)},{id:'state',label:['État','State'],render:r=>{const d=diffD(r.exp,today());return d<0?badge('red',lb(['Périmé','Expired'])):d<=30?badge('orange',lb(['Expire dans '+d+' j','Expires in '+d+' d'])):badge('green',lb(['Valide','Valid']))},sortv:r=>r.exp}],
 sort:(a,b)=>a.exp.localeCompare(b.exp),
 kpis:db=>[{k:['Lots périmés','Expired lots'],v:db.lots.filter(l=>l.exp<today()).length,tone:'dn'},{k:['Expirent sous 30 jours','Expiring within 30 days'],v:db.lots.filter(l=>l.exp>=today()&&diffD(l.exp,today())<=30).length},{k:['Lots actifs','Active lots'],v:db.lots.length},{k:['Quantité à risque','Quantity at risk'],v:fmtNum(sum(db.lots.filter(l=>diffD(l.exp,today())<=30),l=>l.qty))}],
 seed:(db)=>{const out=[];db.products.filter(p=>p.perishable).forEach((p,i)=>{[rint(-8,-2),rint(14,28),rint(70,140),rint(150,260)].slice(0,i%2?3:4).forEach((d,j)=>out.push({id:'lot'+i+'_'+j,number:'LOT-'+(100+i*4+j),pid:p.id,lotNo:'L'+(23+j)+'-'+(100+i*4+j),mfg:addD(today(),d-180),exp:addD(today(),d),qty:rint(10,90),hist:[]}))});return out}});

def('pricehist',{mod:'purchases',title:['Historique des prix d’achat','Purchase price history'],single:['Prix d’achat','Purchase price'],ro:true,hist:false,
 sub:['Prix d’achat par fournisseur : base de la comparaison des offres.','Purchase prices per supplier: basis for comparing offers.'],
 fields:[['pid','ref',['Produit','Product'],{ref:'products'}],['supplier','ref',['Fournisseur','Supplier'],{ref:'suppliers'}],['price','money',['Prix unitaire','Unit price'],{}],['date','date',['Date','Date'],{}],['qty','number',['Quantité','Quantity'],{}]],
 cols:[{k:'pid',label:['Produit','Product'],render:r=>esc(refLabel('products',r.pid))},{k:'supplier',label:['Fournisseur','Supplier'],render:r=>esc(refLabel('suppliers',r.supplier))},{k:'price',label:['Prix','Price'],num:true,render:r=>money(r.price)},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'qty',label:['Qté','Qty'],num:true,render:r=>fmtNum(r.qty)}],filters:['supplier'],
 seed:(db,cx)=>{const out=[];db.products.filter(p=>p.type==='product').forEach((p,i)=>[0,1,2].forEach(j=>out.push({id:'ph'+i+'_'+j,pid:p.id,supplier:db.suppliers[(i+j)%db.suppliers.length].id,price:rr(cx,p.cost*(0.92+rnd()*0.2)),date:dateAgo(rint(5,300)),qty:rint(20,200)})));return out}});


/* =====================================================================
   Ressources — Ventes, caisse, SAV, Achats
   ===================================================================== */
const stc=k=>({k:'status',label:['Statut','Status'],render:r=>statusBadge(k,r.status)});
const dcols=(party,pk,more)=>[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:pk,label:party==='customers'?['Client','Customer']:['Fournisseur','Supplier'],render:r=>esc(refLabel(party,r[pk])),sortv:r=>refLabel(party,r[pk])},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)}].concat(more||[],[{k:'total',label:['Total','Total'],num:true,render:r=>money(r.total,r.cur)}]);
const F_CUST=['customer','ref',['Client','Customer'],{req:1,ref:'customers'}];
const F_SUPP=['supplier','ref',['Fournisseur','Supplier'],{req:1,ref:'suppliers'}];
const F_DATE=['date','date',['Date','Date'],{req:1,def:today}];
const F_NOTES=['notes','textarea',['Notes','Notes'],{}];
const LSALE={mode:'sale',party:'customers',partyKey:'customer'};
const LBUY={mode:'buy',party:'suppliers',partyKey:'supplier'};
const unpaidSt=['issued','partial','overdue'];
const isDraft=r=>r.status==='draft';
const mkRec=(db,k,o)=>{const rec=Object.assign({id:uid(k.slice(0,3)),number:nextNum(k),date:today(),createdAt:today(),createdBy:S.user?S.user.id:'',createdTs:nowISO(),hist:[],lines:[],status:'draft',tplVer:db.settings.branding.tplVersion},o);if(RES[k].lines)finalizeDoc(rec,RES[k]);addHist(rec,lb(['Création','Creation']));store(k).unshift(rec);return rec};
const okToast=(t1,t2)=>toast('success',lb(t1),t2?String(t2):'');

/* ---------- Devis ---------- */
def('quotes',{mod:'sales',title:['Devis','Quotes'],single:['Devis','Quote'],num:'DEV',lines:LSALE,
 sub:['Création, validation, conversion en facture (sans double facturation).','Create, validate, convert to invoice (no double invoicing).'],
 st:{draft:['Brouillon','Draft','gray'],sent:['Envoyé','Sent','blue'],accepted:['Accepté','Accepted','green'],refused:['Refusé','Refused','red'],invoiced:['Facturé','Invoiced','blue'],expired:['Expiré','Expired','orange']},
 fields:[F_CUST,F_DATE,['validUntil','date',['Valable jusqu’au','Valid until'],{req:1,def:()=>addD(today(),30),check:(v,vals)=>vals.date&&v<vals.date?['Antérieure à la date du devis','Before quote date']:null}],F_NOTES],
 cols:dcols('customers','customer',[{k:'validUntil',label:['Validité','Valid until'],render:r=>fmtDate(r.validUntil)}]).concat([stc('quotes')]),filters:['status'],
 editable:r=>['draft','sent'].includes(r.status),deletable:isDraft,
 kpis:db=>[{k:['Devis en cours','Open quotes'],v:db.quotes.filter(q=>['draft','sent'].includes(q.status)).length},{k:['Acceptés','Accepted'],v:db.quotes.filter(q=>q.status==='accepted').length},{k:['Montant en attente','Pending amount'],v:money(sum(db.quotes.filter(q=>q.status==='sent'),q=>q.total))},{k:['Taux d’acceptation','Acceptance rate'],v:fmtPct(100*db.quotes.filter(q=>['accepted','invoiced'].includes(q.status)).length/Math.max(1,db.quotes.filter(q=>!['draft'].includes(q.status)).length))}],
 acts:[{id:'send',label:['Marquer envoyé','Mark as sent'],perm:'edit',when:r=>r.status==='draft',run:r=>{r.status='sent';addHist(r,'Envoyé au client');okToast(['Devis envoyé','Quote sent'],r.number)}},
  {id:'accept',label:['Accepter','Accept'],perm:'validate',when:r=>r.status==='sent',primary:true,run:r=>{r.status='accepted';addHist(r,'Accepté');okToast(['Devis accepté','Quote accepted'],r.number)}},
  {id:'refuse',label:['Refuser','Refuse'],perm:'validate',when:r=>r.status==='sent',confirm:{title:['Refuser ce devis ?','Refuse this quote?'],text:['Le devis sera clos.','The quote will be closed.']},run:r=>{r.status='refused';addHist(r,'Refusé');toast('warning',lb(['Devis refusé','Quote refused']),r.number)}},
  {id:'toinv',label:['Convertir en facture','Convert to invoice'],perm:'create',icon:'file',tone:'pri',primary:true,when:r=>r.status==='accepted'&&!r.invoiceId,run:(r,db)=>{if(r.invoiceId){toast('error',lb(['Déjà facturé','Already invoiced']));return false}const inv=mkRec(db,'invoices',{customer:r.customer,lines:cloneV(r.lines),ref:r.number,kind:'standard',due:addD(today(),30),paid:0,advance:0,notes:r.notes});r.invoiceId=inv.id;r.status='invoiced';addHist(r,'Converti en facture '+inv.number);logAct('Devis '+r.number+' converti en facture '+inv.number,'sales');okToast(['Facture créée','Invoice created'],inv.number+' — '+lb(['à valider','to validate']))}}],
 seed:(db,cx)=>{const cu=db.customers.filter(c=>c.status==='active');const stt=['draft','sent','sent','accepted','invoiced','refused','invoiced','sent','accepted','expired'];return Array.from({length:14},(_,i)=>{const age=rint(2,150);const r={id:'qt'+i,number:'DEV-'+new Date().getFullYear()+'-'+String(i+1).padStart(4,'0'),customer:pick(cu).id,date:dateAgo(age),validUntil:addD(dateAgo(age),30),status:stt[i%stt.length],createdAt:dateAgo(age),lines:seedLines(db,cx,rint(1,4),'sale'),hist:[],tplVer:3};finalizeDoc(r,{lines:LSALE});return r})}});
function seedLines(db,cx,n,mode){const out=[],used={};for(let i=0;i<n;i++){const p=pick(db.products);if(used[p.id])continue;used[p.id]=1;const sv=p.type==='service';out.push({pid:p.id,qty:sv?rint(1,3):(mode==='buy'?rint(20,120):mode==='sale'?rint(2,14):rint(1,8)),price:mode==='buy'?p.cost:p.price,disc:mode==='sale'&&rnd()<0.15?pick([5,10]):0,tax:p.tax||0})}return out}

/* ---------- Factures ---------- */
function stockShortage(rec,db){
  const need={};(rec.lines||[]).forEach(l=>{const p=getRec('products',l.pid);if(p&&p.type==='product')need[p.id]=(need[p.id]||0)+(+l.qty||0)});
  return Object.keys(need).find(id=>need[id]>stockOf(id,db)+1e-9)||null;
}
function issueInvoice(rec,db){
  const prods=(rec.lines||[]).map(l=>({l,p:getRec('products',l.pid)})).filter(x=>x.p&&x.p.type==='product');
  const short=stockShortage(rec,db);
  if(short){toast('error',lb(['Stock insuffisant','Insufficient stock']),labelOf('products',getRec('products',short))+' — '+lb(['disponible : ','available: '])+fmtNum(stockOf(short,db)));return false}
  let cogs=0;prods.forEach(x=>{const c=cumpOf(x.p,db);cogs+=c*(+x.l.qty);addMove(db,{date:today(),pid:x.p.id,type:'sale',dir:'out',qty:+x.l.qty,cost:c,ref:rec.number})});
  if(prods.length)db._mvv=(db._mvv||0)+1;
  finalizeDoc(rec,RES.invoices);
  rec.status=rec.balance<=0.001?'paid':rec.paid>0?'partial':'issued';rec.stocked=true;rec.cogs=r2(cogs);
  if(typeof postSale==='function')postSale(db,rec,cogs);
  addHist(rec,lb(['Facture validée et émise','Invoice validated and issued']));return true;
}
const invExtraCols=[{k:'due',label:['Échéance','Due'],render:r=>{const late=r.balance>0&&r.due<today()&&r.status!=='draft'&&r.status!=='cancelled';return `<span style="${late?'color:var(--red-text);font-weight:600':''}">${fmtDate(r.due)}</span>`}}];
const invCols=dcols('customers','customer',invExtraCols).concat([{k:'balance',label:['Solde','Balance'],num:true,render:r=>r.status==='draft'||r.status==='cancelled'?'—':(r.balance>0?`<b>${money(r.balance,r.cur)}</b>`:'<span class="muted">0</span>')},stc('invoices')]);
/* paiements d'une facture : l'argent encaissé fait partie de la facture et va à la caisse ; le reçu s'imprime depuis ici */
function invPaysHtml(r){
  const ps=store('payments').filter(p=>p.doc===r.id).sort((a,b)=>String(a.date).localeCompare(b.date));
  if(!ps.length)return `<div class="muted sm" style="margin-top:14px">${esc(lb(['Aucun paiement encaissé sur cette facture.','No payment collected on this invoice yet.']))}</div>`;
  return `<h3 style="margin:14px 0 6px">${esc(lb(['Paiements encaissés','Payments collected']))}</h3><div class="tbl-wrap card"><table class="tbl"><thead><tr><th>${esc(lb(['Date','Date']))}</th><th>${esc(lb(['Moyen','Method']))}</th><th>${esc(lb(['Caisse','Register']))}</th><th class="num">${esc(lb(['Montant','Amount']))}</th><th></th></tr></thead><tbody>${ps.map(p=>`<tr><td>${esc(fmtDate(p.date))}</td><td>${esc(pmLabel(p.method))}</td><td>${esc(p.session?refLabel('cashregs',p.session):'—')}</td><td class="num"><b>${money(p.amount,r.cur)}</b></td><td class="num">${rcan('invoices','print')?`<button class="btn sm" data-act="payrcpt" data-id="${p.id}">${ic('printer','s')} ${esc(lb(['Reçu','Receipt']))}</button>`:''}</td></tr>`).join('')}</tbody></table></div>`;
}
ACT.payrcpt=el=>{
  const p=store('payments').find(x=>x.id===el.dataset.id);if(!p)return;const db=curDB(),co=db.settings.company||{},inv=getRec('invoices',p.doc);
  const bal=inv?inv.balance:0;
  S.modal={type:'printl',title:['Reçu de paiement','Payment receipt'],html:`<div class="sheet prt-sheet"><div style="display:flex;gap:12px;border-bottom:3px solid ${esc((db.settings.branding||{}).color||'#2563EB')};padding-bottom:8px"><div style="flex:1"><b style="font-size:15px">${esc(co.name||'')}</b><div style="color:#555;font-size:12px">${esc(co.address||'')}</div></div><div style="text-align:right"><h2 style="font-size:17px;text-transform:uppercase">${esc(lb(['Reçu de paiement','Payment receipt']))}</h2><b>${esc(p.number)}</b><div style="color:#555;font-size:12px">${esc(fmtDate(p.date))}</div></div></div>
   <p style="margin-top:14px">${esc(lb(['Reçu de','Received from']))} <b>${esc(refLabel('customers',p.party)||lb(['Client comptoir','Counter customer']))}</b></p>
   <p style="font-size:22px;font-weight:700;margin:10px 0">${money(p.amount,inv&&inv.cur)}</p>
   <table><tbody><tr><td>${esc(lb(['Pour la facture','For invoice']))}</td><td class="r"><b>${esc(p.docNo||'')}</b></td></tr><tr><td>${esc(lb(['Moyen de paiement','Payment method']))}</td><td class="r">${esc(pmLabel(p.method))}</td></tr>${p.session?`<tr><td>${esc(lb(['Caisse','Register']))}</td><td class="r">${esc(refLabel('cashregs',p.session))}</td></tr>`:''}<tr><td>${esc(lb(['Reste dû sur la facture','Balance still due']))}</td><td class="r">${money(bal,inv&&inv.cur)}</td></tr></tbody></table>
   <div style="display:flex;justify-content:space-between;margin-top:36px;color:#555;font-size:12px"><span>${esc(lb(['Le caissier','Cashier']))} : ${esc(S.user?S.user.name:'')}</span><span>${esc(lb(['Le client','Customer']))}</span></div></div>`};
  renderModal();
};
def('invoices',{mod:'sales',title:['Factures','Invoices'],single:['Facture','Invoice'],fem:true,num:'FAC',newRoute:'invoice-new',lines:Object.assign({balance:true},LSALE),related:invPaysHtml,
 sub:['Une facture validée met à jour les stocks (CUMP) et la comptabilité. Les modifications sont historisées.','A validated invoice updates stock (weighted average cost) and accounting. Changes are logged.'],
 st:{draft:['Brouillon','Draft','gray'],issued:['Émise','Issued','blue'],partial:['Partiellement payée','Partially paid','orange'],paid:['Payée','Paid','green'],overdue:['Échue','Overdue','red'],cancelled:['Annulée','Cancelled','gray']},
 fields:[F_CUST,F_DATE,['due','date',['Échéance','Due date'],{req:1,def:()=>addD(today(),30),check:(v,vals)=>vals.date&&v<vals.date?['Antérieure à la date de facture','Before invoice date']:null}],['ref','text',['Référence (devis, bon de livraison)','Reference (quote, delivery note)']],F_NOTES],
 cols:invCols,filters:['status'],editable:isDraft,deletable:isDraft,
 kpis:db=>{const live=db.invoices.filter(i=>!['draft','cancelled'].includes(i.status));const un=live.filter(i=>unpaidSt.includes(i.status));return [{k:['Facturé (12 mois)','Billed (12 months)'],v:money(sum(live,i=>i.total))},{k:['Encaissé','Collected'],v:money(sum(live,i=>i.paid||0))},{k:['Impayés','Unpaid'],v:money(sum(un,i=>i.balance||0)),tone:'dn'},{k:['Factures échues','Overdue invoices'],v:un.filter(i=>i.due<today()).length,tone:'dn'}]},
 acts:[{id:'issue',label:['Valider et émettre','Validate and issue'],perm:'validate',primary:true,tone:'pri',icon:'check',when:isDraft,confirm:{title:['Valider cette facture ?','Validate this invoice?'],text:['Les stocks seront mis à jour et l’écriture comptable générée.','Stock will be updated and the accounting entry posted.']},run:(r,db)=>{if(!issueInvoice(r,db))return false;logAct('Facture validée '+r.number,'sales');okToast(['Facture créée','Invoice created'],r.number+' — '+money(r.total))}},
  {id:'pay',label:['Encaisser','Collect payment'],perm:'create',primary:true,icon:'card',when:r=>unpaidSt.includes(r.status),run:r=>{openPayment('invoices',r,'in');return false}},
  {id:'cancel',label:['Annuler','Cancel'],perm:'validate',tone:'dng',when:r=>['issued','overdue'].includes(r.status),confirm:{danger:true,title:['Annuler cette facture ?','Cancel this invoice?'],text:['Annulation contrôlée : le stock est réintégré et l’opération est tracée. Impossible si un paiement existe.','Controlled cancellation: stock is restored and the action is logged. Not possible if a payment exists.']},run:(r,db)=>{if((r.paid||0)>0){toast('error',lb(['Annulation impossible','Cannot cancel']),lb(['Un paiement existe : émettez un avoir.','A payment exists: issue a credit note.']));return false}(r.lines||[]).forEach(l=>{const p=getRec('products',l.pid);if(p&&p.type==='product'&&r.stocked)addMove(db,{date:today(),pid:p.id,type:'return',dir:'in',qty:+l.qty,cost:cumpOf(p,db),ref:'ANN-'+r.number})});db._mvv++;r.status='cancelled';r.balance=0;addHist(r,'Annulée');if(typeof postCancel==='function')postCancel(db,r);logAct('Facture annulée '+r.number,'sales');toast('warning',lb(['Facture annulée','Invoice cancelled']),r.number)}}],
 seed:(db,cx)=>{const cu=db.customers.filter(c=>c.status==='active');const out=[];const co=cx.co.currency;
  for(let i=0;i<190;i++){const age=rint(0,318);const date=dateAgo(age);const c=pick(cu);const rec={id:'in'+i,customer:c.id,date,due:addD(date,c.tier==='retail'?0:pick([15,30])),kind:'standard',lines:seedLines(db,cx,rint(1,4),'sale'),paid:0,advance:0,createdAt:date,hist:[],tplVer:3};
   if(c.discount)rec.lines.forEach(l=>{if(!l.disc)l.disc=c.discount});finalizeDoc(rec,{lines:LSALE});out.push(rec)}
  out.sort((a,b)=>a.date.localeCompare(b.date));
  out.forEach((r,i)=>{r.number='FAC-'+r.date.slice(0,4)+'-'+String(i+1).padStart(4,'0');const age=diffD(today(),r.date);const x=rnd();
   if(age<3&&x<0.4){r.status='draft';finalizeDoc(r,{lines:LSALE,balance:true});return}
   const pr=age>60?(x<0.82?1:x<0.92?0.45:0):(x<0.4?1:x<0.6?0.4:0);r.paid=r2(r.total*pr);finalizeDoc(r,{lines:LSALE,balance:true});
   r.status=r.balance<=0.001?'paid':r.paid>0?'partial':(r.due<today()?'overdue':'issued');
   r.stocked=true;let cogs=0;r.lines.forEach(l=>{const p=db.products.find(z=>z.id===l.pid);if(p&&p.type==='product'){cogs+=p.cost*l.qty;db.movements.push({id:uid('mv'),date:r.date,pid:p.id,type:'sale',dir:'out',qty:l.qty,cost:p.cost,ref:r.number,user:'Système',ts:5000+db.movements.length})}});r.cogs=r2(cogs);
  });
  return out}});
/* ---------- Transactions récurrentes : planifiées, avec rappel, ou non planifiées ---------- */
const EXP_CATS=[['613',['Loyer','Rent']],['605',['Eau et électricité','Utilities']],['626',['Internet et télécom','Internet & phone']],['625',['Transport','Transport']],['606',['Fournitures','Supplies']],['615',['Entretien','Maintenance']]];
const REC_TYPES=[['invoice',['Facture client','Customer invoice']],['expense',['Dépense','Expense']],['bill',['Facture fournisseur','Supplier invoice']]];
const REC_MODES=[['scheduled',['Planifiée','Scheduled']],['reminder',['Avec rappel','Reminder']],['unscheduled',['Non planifiée','Unscheduled']]];
const REC_FREQ=[['weekly',['Hebdomadaire','Weekly']],['monthly',['Mensuelle','Monthly']],['quarterly',['Trimestrielle','Quarterly']],['yearly',['Annuelle','Yearly']]];
const REC_TARGET={invoice:'invoices',expense:'expenses',bill:'sinvoices'};
function recNext(d,f){if(f==='weekly')return addD(d,7);const x=new Date(d+'T12:00:00');const n={monthly:1,quarterly:3,yearly:12}[f]||1;const day=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+n);const last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(day,last));return ymd(x)}
const recLines=(r,db)=>{db=db||curDB();const p=db.products.find(x=>x.id===r.pid)||{};return [{pid:r.pid,qty:+r.qty||1,price:+r.price||0,disc:0,tax:p.tax!=null?p.tax:db.settings.fiscal.vatRate}]};
const recAmt=(r,db)=>r.type==='expense'?(+r.amount||0):docTotals({lines:recLines(r,db)},r.type==='bill'?'buy':'sale').total;
const recParty=r=>r.type==='invoice'?refLabel('customers',r.customer):r.type==='bill'?refLabel('suppliers',r.supplier):(r.vendor?refLabel('suppliers',r.vendor):'—');
function recOccurrences(r,n){const out=[];let d=r.next;for(let i=0;i<n&&d&&(!r.end||d<=r.end);i++){out.push(d);d=recNext(d,r.freq)}return out}
/* crée la transaction du modèle ; avance la prochaine date. Retourne l'enregistrement créé. */
function recGenerate(db,r,auto){
  const d=(r.mode!=='unscheduled'&&r.next<=today())?r.next:today();let rec;
  if(r.type==='invoice')rec=mkRec(db,'invoices',{customer:r.customer,date:d,lines:recLines(r,db),kind:'standard',ref:r.number,due:addD(d,30),paid:0,advance:0,notes:r.name});
  else if(r.type==='bill')rec=mkRec(db,'sinvoices',{supplier:r.supplier,date:d,due:addD(d,30),supRef:r.number+'/'+((r.count||0)+1),lines:recLines(r,db),paid:0,advance:0,notes:r.name});
  else rec=mkRec(db,'expenses',{date:d,cat:r.cat,label:r.name,amount:+r.amount||0,method:r.method||'cash',supplier:r.vendor||'',status:'pending'});
  const sys=lb(['KinApp (planifié)','KinApp (scheduled)']);
  if(auto&&rec.hist[0])rec.hist[0].who=sys;
  r.count=(r.count||0)+1;r.last=d;(r.runs=r.runs||[]).unshift({date:today(),on:d,docNo:rec.number,k:REC_TARGET[r.type],id:rec.id,auto:!!auto});
  if(r.mode!=='unscheduled'){r.next=recNext(r.next>=d?r.next:d,r.freq);if(r.end&&r.next>r.end)r.status='ended'}
  addHist(r,(auto?lb(['Création automatique : ','Auto-created: ']):lb(['Création : ','Created: ']))+rec.number);if(auto&&r.hist[0])r.hist[0].who=sys;
  return rec;
}
def('recurring',{mod:'accounting',title:['Transactions récurrentes','Recurring transactions'],single:['Modèle récurrent','Recurring template'],num:'REC',sheet:false,
 sub:['Un modèle crée une facture, une dépense ou une facture fournisseur à intervalle régulier : planifié (création automatique en brouillon), avec rappel, ou non planifié (à lancer à la main). Aucun envoi par e-mail dans cette version.','A template creates an invoice, expense or supplier invoice at regular intervals: scheduled (auto-created as a draft), reminder, or unscheduled (run by hand). No e-mail sending in this version.'],
 st:{active:['Actif','Active','green'],paused:['En pause','Paused','orange'],ended:['Terminé','Ended','gray']},
 validate:v=>{if(v.mode!=='unscheduled'&&v.end&&v.next&&v.end<v.next)return {end:lb(['La date de fin précède la prochaine date.','The end date is before the next date.'])}},
 fields:[['name','text',['Nom du modèle','Template name'],{req:1,minLen:3,full:1}],['type','select',['Type de transaction','Transaction type'],{req:1,opts:REC_TYPES,def:'invoice'}],['mode','select',['Mode','Mode'],{req:1,opts:REC_MODES,def:'scheduled',hint:['Planifiée : créée automatiquement à la date prévue. Avec rappel : une notification vous prévient. Non planifiée : lancée à la demande.','Scheduled: auto-created on the due date. Reminder: you get a notification. Unscheduled: run on demand.']}],
  ['customer','ref',['Client','Customer'],{req:1,ref:'customers',showIf:v=>v.type==='invoice'}],['supplier','ref',['Fournisseur','Supplier'],{req:1,ref:'suppliers',showIf:v=>v.type==='bill'}],['vendor','ref',['Fournisseur (facultatif)','Supplier (optional)'],{ref:'suppliers',showIf:v=>v.type==='expense'}],
  ['pid','ref',['Article','Item'],{req:1,ref:'products',showIf:v=>v.type!=='expense'}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01,def:1,showIf:v=>v.type!=='expense'}],['price','money',['Prix unitaire (TTC en vente, HT en achat)','Unit price (incl. tax for sales, excl. for purchases)'],{req:1,min:0,showIf:v=>v.type!=='expense'}],
  ['cat','select',['Catégorie','Category'],{req:1,opts:EXP_CATS,def:'613',showIf:v=>v.type==='expense'}],['amount','money',['Montant','Amount'],{req:1,min:0.01,showIf:v=>v.type==='expense'}],['method','select',['Moyen de paiement','Payment method'],{req:1,opts:PAY_METHODS,def:'bank',showIf:v=>v.type==='expense'}],
  ['freq','select',['Fréquence','Frequency'],{req:1,opts:REC_FREQ,def:'monthly',showIf:v=>v.mode!=='unscheduled'}],['next','date',['Prochaine date','Next date'],{req:1,def:()=>addD(today(),30),showIf:v=>v.mode!=='unscheduled'}],['end','date',['Date de fin (facultatif)','End date (optional)'],{showIf:v=>v.mode!=='unscheduled'}],['status','status',['Statut','Status'],{}],F_NOTES],
 cols:[{k:'name',label:['Modèle','Template'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.number)} · ${esc(lb((REC_TYPES.find(t=>t[0]===r.type)||[0,['—','—']])[1]))} · ${esc(recParty(r))}</div>`,sortv:r=>r.name},{k:'mode',label:['Mode','Mode'],render:r=>badge({scheduled:'green',reminder:'orange',unscheduled:'gray'}[r.mode]||'gray',lb((REC_MODES.find(t=>t[0]===r.mode)||[0,['—','—']])[1]))},{k:'next',label:['Prochaine échéance','Next due'],render:r=>{if(r.mode==='unscheduled')return '—';const late=r.status==='active'&&r.next<=today();return `<span style="${late?'color:var(--orange-text);font-weight:600':''}">${fmtDate(r.next)}</span><div class="xs muted">${esc(lb((REC_FREQ.find(t=>t[0]===r.freq)||[0,['—','—']])[1]))}</div>`}},{id:'amt',label:['Montant','Amount'],num:true,sortv:r=>recAmt(r),render:r=>money(recAmt(r))},stc('recurring')],filters:['status','type','mode'],
 kpis:db=>{const A=db.recurring.filter(r=>r.status==='active');return [{k:['Modèles actifs','Active templates'],v:A.length},{k:['À traiter sous 7 jours','Due within 7 days'],v:A.filter(r=>r.mode!=='unscheduled'&&r.next<=addD(today(),7)).length},{k:['Rappels en attente','Pending reminders'],v:A.filter(r=>r.mode==='reminder'&&r.next<=today()).length},{k:['Créées ce mois-ci','Created this month'],v:sum(db.recurring,r=>(r.runs||[]).filter(x=>mKey(x.date)===mKey(today())).length)}]},
 toolbar:()=>rcan('recurring','create')?`<button class="btn" data-act="rec-run">${ic('play','s')} ${esc(lb(['Traiter les échéances','Process due items']))}</button>`:'',
 related:r=>{const occ=r.mode==='unscheduled'||r.status!=='active'?[]:recOccurrences(r,3);return `<dl class="kv" style="margin-top:12px"><dt>${esc(lb(['Montant de chaque transaction','Amount per transaction']))}</dt><dd><b>${money(recAmt(r))}</b></dd><dt>${esc(lb(['Transactions créées','Transactions created']))}</dt><dd>${r.count||0}</dd><dt>${esc(lb(['Dernière création','Last created']))}</dt><dd>${r.last?fmtDate(r.last):'—'}</dd></dl>${occ.length?`<h3 style="margin:14px 0 6px">${esc(lb(['Prochaines occurrences','Next occurrences']))}</h3><div class="chips">${occ.map(d=>`<span class="chip">${fmtDate(d)}</span>`).join('')}</div>`:''}${(r.runs||[]).length?`<h3 style="margin:14px 0 6px">${esc(lb(['Historique des créations','Creation history']))}</h3>${r.runs.slice(0,8).map(x=>`<div class="list-line"><span><b>${esc(x.docNo)}</b> <span class="muted xs">${esc(lb(x.auto?['automatique','automatic']:['manuelle','manual']))}</span></span><span class="sp"></span><span class="muted">${fmtDate(x.on)}</span></div>`).join('')}`:''}`},
 acts:[{id:'gen',label:['Créer maintenant','Create now'],perm:'create',primary:true,when:r=>r.status==='active',run:(r,db)=>{const tk=REC_TARGET[r.type];if(!rcan(tk,'create')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return false}const rec=recGenerate(db,r,false);afterMutation(tk);okToast([({invoice:'Facture créée (brouillon)',expense:'Dépense créée (à valider)',bill:'Facture fournisseur créée (brouillon)'})[r.type],({invoice:'Invoice created (draft)',expense:'Expense created (to approve)',bill:'Supplier invoice created (draft)'})[r.type]],rec.number)}},
  {id:'skip',label:['Passer cette échéance','Skip this occurrence'],perm:'edit',when:r=>r.status==='active'&&r.mode!=='unscheduled',run:r=>{const was=r.next;r.next=recNext(r.next,r.freq);if(r.end&&r.next>r.end)r.status='ended';addHist(r,lb(['Échéance du ','Skipped occurrence of '])+was);toast('info',lb(['Échéance passée','Occurrence skipped']),lb(['Prochaine : ','Next: '])+fmtDate(r.next))}},
  {id:'pause',label:['Mettre en pause','Pause'],perm:'edit',when:r=>r.status==='active',run:r=>{r.status='paused';toast('info',lb(['Modèle en pause','Template paused']),r.number)}},{id:'resume',label:['Reprendre','Resume'],perm:'edit',when:r=>r.status==='paused',run:r=>{r.status='active';if(r.mode!=='unscheduled'&&r.next<today())r.next=today()}}],
 seed:(db,cx)=>{const pr=n=>db.products.find(p=>p.name.indexOf(n)===0);const co=db.customers.filter(c=>c.type==='company');const m=pr('Maintenance mensuelle'),f=pr('Formation utilisateur'),sp=db.products.find(p=>p.type==='product');
  const mk=(i,o)=>Object.assign({id:'rc'+i,number:'REC-'+(100+i),status:'active',freq:'monthly',count:0,runs:[],hist:[]},o);
  return [mk(0,{name:'Maintenance mensuelle',type:'invoice',mode:'scheduled',customer:co[0].id,pid:m.id,qty:1,price:m.price,next:addD(today(),6),last:addD(today(),-24),count:7}),
   mk(1,{name:'Formation utilisateur (trimestre)',type:'invoice',mode:'reminder',freq:'quarterly',customer:co[1].id,pid:f.id,qty:1,price:f.price,next:addD(today(),-1),count:3}),
   mk(2,{name:'Maintenance mensuelle (client en pause)',type:'invoice',mode:'scheduled',status:'paused',customer:co[2].id,pid:m.id,qty:1,price:m.price,next:addD(today(),14),count:4}),
   mk(3,{name:'Loyer du local',type:'expense',mode:'scheduled',cat:'613',amount:sprice(cx,220),method:'bank',next:addD(today(),9),count:10}),
   mk(4,{name:'Abonnement internet',type:'expense',mode:'scheduled',cat:'626',amount:sprice(cx,18),method:'mobile',next:today(),count:10}),
   mk(5,{name:'Réapprovisionnement mensuel',type:'bill',mode:'reminder',supplier:db.suppliers[0].id,pid:sp.id,qty:30,price:sp.cost||sp.price,next:addD(today(),3),count:5}),
   mk(6,{name:'Fournitures de bureau (modèle)',type:'expense',mode:'unscheduled',cat:'606',amount:sprice(cx,15),method:'cash',next:today()})]}});

/* ---------- Commandes, livraisons ---------- */
def('dnotes',{mod:'sales',title:['Bons de livraison','Delivery notes'],single:['Bon de livraison','Delivery note'],num:'BL',lines:{mode:'plain',party:'customers',partyKey:'customer',title:['Articles livrés','Delivered items']},
 st:{draft:['Brouillon','Draft','gray'],shipped:['Expédié','Shipped','blue'],delivered:['Livré','Delivered','green']},
 fields:[F_CUST,F_DATE,['address','text',['Adresse de livraison','Delivery address'],{full:1}],F_NOTES],
 cols:dcols('customers','customer',[{k:'address',label:['Adresse','Address'],cls:'hide-s'}]).filter(c=>c.k!=='total').concat([stc('dnotes')]),filters:['status'],editable:isDraft,deletable:isDraft,
 acts:[{id:'ship',label:['Expédier','Ship'],perm:'edit',when:isDraft,primary:true,run:r=>{r.status='shipped';addHist(r,'Expédié');okToast(['Livraison expédiée','Delivery shipped'],r.number)}},{id:'done',label:['Confirmer la remise','Confirm handover'],perm:'edit',when:r=>r.status==='shipped',primary:true,run:r=>{r.status='delivered';addHist(r,'Livré');okToast(['Livraison confirmée','Delivery confirmed'],r.number)}}],
 seed:(db)=>{const isP=l=>(db.products.find(p=>p.id===l.pid)||{}).type==='product';return db.invoices.filter(i=>i.status==='paid'&&i.lines.some(isP)).slice(0,8).map((o,i)=>({id:'dn'+i,number:'BL-'+new Date().getFullYear()+'-'+String(i+1).padStart(4,'0'),customer:o.customer,invoice:o.id,date:addD(o.date,1),address:(db.customers.find(c=>c.id===o.customer)||{}).address,status:'delivered',lines:o.lines.filter(isP).map(l=>({pid:l.pid,qty:l.qty})),hist:[],tplVer:3}))}});

/* ---------- Paiements et reçus ---------- */
def('payments',{mod:'sales',title:['Paiements reçus','Payments received'],single:['Paiement','Payment'],ro:true,noDel:true,num:'PAY',hist:false,
 sub:['Chaque paiement génère un reçu individuel. Les paiements sont créés depuis les factures et le point de vente.','Each payment produces an individual receipt. Payments are created from invoices and the point of sale.'],
 fields:[['date','date',['Date','Date'],{}],['docNo','text',['Document','Document'],{}],['party','ref',['Client','Customer'],{ref:'customers'}],['amount','money',['Montant','Amount'],{}],['method','select',['Moyen','Method'],{opts:PAY_METHODS}],['ref','text',['Référence','Reference'],{}]],
 cols:[{k:'number',label:['Reçu','Receipt'],render:r=>`<b>${esc(r.number)}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'party',label:['Client','Customer'],render:r=>esc(refLabel('customers',r.party)||lb(['Vente comptoir','Counter sale']))},{k:'docNo',label:['Document','Document']},{k:'method',label:['Moyen','Method'],render:r=>esc(pmLabel(r.method))},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)}],filters:['method'],
 kpis:db=>{const m=mKey(today());return [{k:['Encaissé ce mois','Collected this month'],v:money(sum(db.payments.filter(p=>mKey(p.date)===m),p=>p.amount))},{k:['Espèces','Cash'],v:money(sum(db.payments.filter(p=>p.method==='cash'),p=>p.amount))},{k:['Mobile Money','Mobile Money'],v:money(sum(db.payments.filter(p=>p.method==='mobile'),p=>p.amount))},{k:['Paiements (total)','Payments (total)'],v:db.payments.length}]},
 related:(r)=>`<div class="sheet" style="margin-top:14px"><b>${esc(lb(['Reçu de paiement','Payment receipt']))} ${esc(r.number)}</b><div style="color:#555;margin-top:6px">${esc(lb(['Reçu de','Received from']))} ${esc(refLabel('customers',r.party)||'—')}<br>${money(r.amount)} — ${esc(pmLabel(r.method))}<br>${esc(lb(['Pour le document','For document']))} ${esc(r.docNo||'')}</div></div>`,
 seed:(db)=>{const out=[];let n=0;db.invoices.filter(i=>i.paid>0).forEach(i=>{const parts=i.paid>200&&rnd()<0.4?2:1;for(let k=0;k<parts;k++){const amt=parts===2?(k?r2(i.paid-r2(i.paid*0.6)):r2(i.paid*0.6)):i.paid;n++;out.push({id:'py'+n,number:'PAY-'+i.date.slice(0,4)+'-'+String(n).padStart(4,'0'),date:addD(i.date,k*rint(5,20)>diffD(today(),i.date)?0:k*rint(5,20)),doc:i.id,docNo:i.number,party:i.customer,amount:amt,method:pick(['cash','mobile','mobile','card','bank']),ref:'',createdAt:i.date})}});return out}});
alias('receipts','payments',{title:['Reçus','Receipts'],single:['Reçu','Receipt'],noNew:true,kpis:null,sub:['Un reçu est émis pour chaque paiement reçu ; consultez, imprimez ou exportez.','A receipt is issued for each payment; view, print or export.']});

def('returns',{mod:'sales',title:['Retours clients','Customer returns'],single:['Retour','Return'],num:'RET',
 sub:['Réception d’un retour : le produit retourne en stock au CUMP actuel.','Receiving a return puts the product back in stock at the current average cost.'],
 st:{requested:['Demandé','Requested','gray'],approved:['Approuvé','Approved','blue'],received:['Reçu en stock','Received','green'],refused:['Refusé','Refused','red']},
 fields:[F_CUST,F_DATE,['invoice','ref',['Facture concernée','Related invoice'],{ref:'invoices'}],['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01}],['reason','select',['Motif','Reason'],{req:1,opts:[['defect',['Défectueux','Defective']],['wrong',['Erreur de livraison','Wrong item']],['change',['Changement d’avis','Change of mind']]],def:'defect'}],['status','status',['Statut','Status'],{}]],
 cols:dcols('customers','customer',[{k:'pid',label:['Produit','Product'],render:r=>esc(refLabel('products',r.pid))},{k:'qty',label:['Qté','Qty'],num:true,render:r=>fmtNum(r.qty)}]).filter(c=>c.k!=='total').concat([stc('returns')]),filters:['status'],editable:r=>r.status==='requested',deletable:r=>r.status==='requested',
 acts:[{id:'ok',label:['Approuver','Approve'],perm:'validate',primary:true,when:r=>r.status==='requested',run:r=>{r.status='approved';okToast(['Retour approuvé','Return approved'],r.number)}},{id:'no',label:['Refuser','Refuse'],perm:'validate',when:r=>r.status==='requested',run:r=>{r.status='refused'}},
  {id:'recv',label:['Réceptionner en stock','Receive into stock'],perm:'edit',primary:true,when:r=>r.status==='approved',run:(r,db)=>{const p=getRec('products',r.pid);addMove(db,{date:today(),pid:r.pid,type:'return',dir:'in',qty:+r.qty,cost:cumpOf(p,db),ref:r.number});db._mvv++;r.status='received';addHist(r,'Reçu en stock');okToast(['Retour réceptionné','Return received'],r.number)}}],
 seed:(db)=>db.invoices.filter(i=>i.status==='paid'&&i.lines.some(l=>getRec&&db.products.find(p=>p.id===l.pid&&p.type==='product'))).slice(3,8).map((i,n)=>{const l=i.lines.find(l=>db.products.find(p=>p.id===l.pid&&p.type==='product'));return {id:'rt'+n,number:'RET-'+(100+n),customer:i.customer,date:addD(i.date,4>diffD(today(),i.date)?0:4),invoice:i.id,pid:l.pid,qty:1,reason:pick(['defect','wrong','change']),status:['requested','approved','received','received','refused'][n],hist:[]}})});
def('refunds',{mod:'sales',title:['Remboursements','Refunds'],single:['Remboursement','Refund'],num:'RMB',
 sub:['Les remboursements exigent la permission « Valider ».','Refunds require the “Validate” permission.'],createPerm:'validate',
 st:{pending:['À valider','Pending','orange'],approved:['Validé','Approved','blue'],paid:['Payé','Paid','green'],refused:['Refusé','Refused','red']},
 fields:[F_CUST,F_DATE,['amount','money',['Montant','Amount'],{req:1,min:0.01}],['method','select',['Moyen de remboursement','Refund method'],{req:1,opts:PAY_METHODS,def:'cash'}],['reason','text',['Motif','Reason'],{req:1,full:1}],['status','status',['Statut','Status'],{}]],
 cols:dcols('customers','customer',[{k:'method',label:['Moyen','Method'],render:r=>esc(pmLabel(r.method))}]).filter(c=>c.k!=='total').concat([{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)},stc('refunds')]),filters:['status'],editable:r=>r.status==='pending',deletable:r=>r.status==='pending',
 acts:[{id:'ok',label:['Valider','Approve'],perm:'validate',primary:true,when:r=>r.status==='pending',run:r=>{r.status='approved';okToast(['Remboursement validé','Refund approved'],r.number)}},{id:'pay',label:['Marquer payé','Mark paid'],perm:'validate',primary:true,when:r=>r.status==='approved',run:r=>{r.status='paid';okToast(['Remboursement payé','Refund paid'],money(r.amount))}},{id:'no',label:['Refuser','Refuse'],perm:'validate',when:r=>r.status==='pending',run:r=>{r.status='refused'}}],
 seed:(db,cx)=>db.customers.slice(2,5).map((c,i)=>({id:'rf'+i,number:'RMB-'+(100+i),customer:c.id,date:dateAgo(rint(3,50)),amount:sprice(cx,rint(3,40)),method:'cash',reason:'Retour de marchandise défectueuse',status:['paid','pending','approved'][i],hist:[]}))});

/* ---------- Promotions, tarifs, objectifs, fidélité, réclamations ---------- */
def('promos',{mod:'sales',title:['Promotions','Promotions'],single:['Promotion','Promotion'],fem:true,
 st:{active:['Active','Active','green'],scheduled:['Programmée','Scheduled','blue'],ended:['Terminée','Ended','gray']},
 fields:[['name','text',['Nom de la promotion','Promotion name'],{req:1,minLen:3}],['kind','select',['Type','Type'],{req:1,opts:[['pct',['Pourcentage','Percentage']],['fixed',['Montant fixe','Fixed amount']],['bundle',['Offre groupée','Bundle offer']]],def:'pct'}],['value','number',['Valeur','Value'],{req:1,min:0.01,hint:['% ou montant selon le type','% or amount depending on type']}],['scope','ref',['Catégorie concernée','Category'],{ref:'categories',hint:['Vide = tout le catalogue','Empty = whole catalog']}],['start','date',['Début','Start'],{req:1,def:today}],['end','date',['Fin','End'],{req:1,def:()=>addD(today(),30),check:(v,vals)=>vals.start&&v<vals.start?['Avant la date de début','Before start date']:null}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'name',label:['Promotion','Promotion'],render:r=>`<b>${esc(r.name)}</b>`},{k:'kind',label:['Type','Type'],render:r=>esc(lb({pct:['Pourcentage','Percentage'],fixed:['Montant fixe','Fixed'],bundle:['Offre groupée','Bundle']}[r.kind]))},{k:'value',label:['Valeur','Value'],render:r=>r.kind==='pct'?fmtNum(r.value)+' %':money(r.value)},{k:'scope',label:['Portée','Scope'],render:r=>esc(r.scope?lb((getRec('categories',r.scope)||{}).name):lb(['Tout le catalogue','Whole catalog']))},{k:'start',label:['Période','Period'],render:r=>fmtDate(r.start)+' → '+fmtDate(r.end)},stc('promos')],filters:['status'],
 seed:(db)=>[['Soldes de fin d’année','pct',10,'cat_groc',-10,20,'active'],['Pack rentrée','bundle',5,'cat_stat',20,50,'scheduled'],['Déstockage boissons','fixed',0.3,'cat_bev',-60,-30,'ended'],['Offre électronique','pct',8,'cat_elec',-5,12,'active']].map((x,i)=>({id:'pm'+i,name:x[0],kind:x[1],value:x[2],scope:x[3],start:addD(today(),x[4]),end:addD(today(),x[5]),status:x[6],hist:[]}))});
def('promocodes',{mod:'sales',title:['Codes promotionnels','Promo codes'],single:['Code promo','Promo code'],
 st:{active:['Actif','Active','green'],disabled:['Désactivé','Disabled','gray'],expired:['Expiré','Expired','orange']},
 fields:[['code','text',['Code','Code'],{req:1,unique:1,pattern:/^[A-Z0-9_-]{3,16}$/,patternMsg:['3 à 16 caractères : majuscules, chiffres, - ou _','3–16 chars: uppercase, digits, - or _']}],['kind','select',['Type','Type'],{req:1,opts:[['pct',['Pourcentage','Percentage']],['fixed',['Montant fixe','Fixed amount']]],def:'pct'}],['value','number',['Valeur','Value'],{req:1,min:0.01}],['limit','number',['Nombre d’utilisations max.','Max uses'],{min:1,def:100}],['used','number',['Utilisations','Uses'],{min:0,def:0,ro:1}],['expires','date',['Expire le','Expires on'],{req:1,def:()=>addD(today(),60)}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'code',label:['Code','Code'],render:r=>`<b style="font-family:ui-monospace,monospace">${esc(r.code)}</b>`},{k:'value',label:['Remise','Discount'],render:r=>r.kind==='pct'?r.value+' %':money(r.value)},{k:'used',label:['Utilisé','Used'],render:r=>r.used+' / '+r.limit},{k:'expires',label:['Expire','Expires'],render:r=>fmtDate(r.expires)},stc('promocodes')],filters:['status'],
 seed:()=>[['BIENVENUE10','pct',10,200,38,'active'],['NOEL2026','pct',15,100,-3,'expired'],['FIDELE5','fixed',5,50,90,'active'],['GROS20','pct',20,20,30,'disabled']].map((x,i)=>({id:'pc'+i,code:x[0],kind:x[1],value:x[2],limit:x[3],used:rint(2,x[3]/2),expires:addD(today(),x[4]),status:x[5],hist:[]}))});
alias('pricelists','products',{title:['Tarifs multiples','Multiple price lists'],single:['Tarif produit','Product pricing'],sub:['Prix de détail, de gros et professionnels. La marge est calculée à partir du CUMP.','Retail, wholesale and professional prices. Margin is computed from weighted average cost.'],
 base:r=>r.type==='product',noNew:true,noDel:true,filters:['cat'],kpis:null,acts:[],related:null,afterSave:null,
 fields:[['name','text',['Produit','Product'],{ro:1}],['price','money',['Prix de détail','Retail price'],{req:1,min:0}],['priceW','money',['Prix de gros','Wholesale price'],{min:0}],['priceP','money',['Prix professionnel','Professional price'],{min:0}]],
 cols:[{k:'name',label:['Produit','Product'],render:r=>`<b>${esc(r.name)}</b>`},{id:'cump',label:['CUMP','Avg cost'],num:true,render:(r,db)=>money(cumpOf(r,db)),sortv:(r,db)=>cumpOf(r,db)},{k:'price',label:['Détail','Retail'],num:true,render:r=>money(r.price)},{k:'priceW',label:['Gros','Wholesale'],num:true,render:r=>money(r.priceW)},{k:'priceP',label:['Pro','Pro'],num:true,render:r=>money(r.priceP)},{id:'mg',label:['Marge détail','Retail margin'],num:true,render:(r,db)=>{const m=marginPct(r,r.price,db);return badge(m<0?'red':m<10?'orange':'green',fmtNum(m,0)+' %')},sortv:(r,db)=>marginPct(r,r.price,db)}]});
def('qtytiers',{mod:'sales',title:['Tarifs selon les quantités','Quantity pricing'],single:['Palier','Tier'],hist:false,
 fields:[['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['minQty','number',['À partir de (quantité)','From quantity'],{req:1,min:2}],['price','money',['Prix unitaire','Unit price'],{req:1,min:0}]],
 cols:[{k:'pid',label:['Produit','Product'],render:r=>`<b>${esc(refLabel('products',r.pid))}</b>`},{k:'minQty',label:['Dès','From'],num:true,render:r=>fmtNum(r.minQty)},{k:'price',label:['Prix unitaire','Unit price'],num:true,render:r=>money(r.price)},{id:'mg',label:['Marge','Margin'],num:true,render:(r,db)=>{const p=getRec('products',r.pid);const m=p?marginPct(p,r.price,db):0;return badge(m<0?'red':m<10?'orange':'green',fmtNum(m,0)+' %')}}],
 seed:(db,cx)=>['Eau minérale','Soda cola','Cahier','Savon'].map((n,i)=>{const p=db.products.find(x=>x.name.indexOf(n)===0);return {id:'qt'+i,pid:p.id,minQty:12,price:rr(cx,p.price*0.93)}})});
alias('discounts','customers',{title:['Remises clients','Customer discounts'],single:['Remise client','Customer discount'],sub:['Remises permanentes par client. Les limites de remise par rôle se règlent dans Paramètres › Rôles.','Permanent discounts per customer. Role discount limits are set in Settings › Roles.'],noNew:true,noDel:true,filters:['tier'],kpis:null,acts:[],related:null,
 fields:[['name','text',['Client','Customer'],{ro:1}],['tier','select',['Grille tarifaire','Price tier'],{opts:TIERS}],['discount','pct',['Remise permanente','Permanent discount'],{def:0}]],
 cols:[{k:'name',label:['Client','Customer'],render:r=>`<b>${esc(r.name)}</b>`},{k:'tier',label:['Grille','Tier'],render:r=>esc(lb((TIERS.find(t=>t[0]===r.tier)||[0,['—','—']])[1]))},{k:'discount',label:['Remise','Discount'],num:true,render:r=>fmtPct(r.discount||0)}]});
def('targets',{mod:'sales',title:['Objectifs commerciaux','Sales targets'],single:['Objectif','Target'],hist:false,
 sub:['Objectifs mensuels par vendeur et progression.','Monthly targets per seller and progress.'],
 fields:[['seller','text',['Vendeur','Seller'],{req:1}],['month','text',['Mois (AAAA-MM)','Month (YYYY-MM)'],{req:1,pattern:/^\d{4}-(0[1-9]|1[0-2])$/,patternMsg:['Format AAAA-MM','Format YYYY-MM'],def:()=>mKey(today())}],['target','money',['Objectif','Target'],{req:1,min:1}],['achieved','money',['Réalisé','Achieved'],{min:0,def:0}]],
 cols:[{k:'seller',label:['Vendeur','Seller'],render:r=>`<b>${esc(r.seller)}</b>`},{k:'month',label:['Mois','Month'],render:r=>mLabel(r.month)},{k:'target',label:['Objectif','Target'],num:true,render:r=>money(r.target)},{k:'achieved',label:['Réalisé','Achieved'],num:true,render:r=>money(r.achieved)},{id:'prog',label:['Progression','Progress'],sortv:r=>r.achieved/r.target,render:r=>{const p=Math.round(100*r.achieved/r.target);return `<div style="min-width:130px" class="row"><div class="prog ${p>=100?'ok':p<50?'bad':'warn'}" style="flex:1"><i style="width:${Math.min(100,p)}%"></i></div><b class="xs">${p} %</b></div>`}}],
 seed:(db,cx)=>{const out=[];['Sarah Mbuyi','Joël Tshibanda','Grâce Ilunga','Fabrice Kasongo'].forEach((s,i)=>[0,1].forEach(j=>{const t=sprice(cx,3000+i*400);out.push({id:'tg'+i+j,seller:s,month:monthsBack(2)[j],target:t,achieved:r2(t*(0.55+rnd()*0.65*(j?0.7:1)))})}));return out}});
def('loyalty',{mod:'sales',title:['Fidélité clients','Customer loyalty'],single:['Carte de fidélité','Loyalty card'],fem:true,hist:false,
 sub:['Cartes numériques avec numéro unique et QR code, lisibles au point de vente. Règles dans Paramètres.','Digital cards with unique number and QR code, readable at the point of sale.'],
 st:{active:['Active','Active','green'],suspended:['Suspendue','Suspended','orange']},
 fields:[F_CUST,['cardNo','text',['N° de carte','Card number'],{req:1,unique:1,ro:1,def:()=>'KC-'+rint(100000,999999)}],['points','number',['Points','Points'],{min:0,def:0}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'customer',label:['Client','Customer'],render:r=>`<b>${esc(refLabel('customers',r.customer))}</b>`},{k:'cardNo',label:['Carte','Card'],render:r=>`<span style="font-family:ui-monospace,monospace">${esc(r.cardNo)}</span>`},{k:'points',label:['Points','Points'],num:true,render:r=>fmtNum(r.points)},{id:'val',label:['Valeur','Value'],num:true,render:(r,db)=>money(Math.floor(r.points/db.settings.loyalty.rewardPts)*db.settings.loyalty.rewardValue)},stc('loyalty')],filters:['status'],
 related:r=>`<div style="margin-top:14px" class="row"><div style="width:96px;height:96px;border:1px solid var(--line);border-radius:10px;display:grid;place-items:center;color:var(--muted)">${ic('qr','l')}</div><div class="sm muted">${esc(lb(['QR code de la carte — la lecture au point de vente est simulée.','Card QR code — point-of-sale scanning is simulated.']))}<br><b style="color:var(--fg)">${esc(r.cardNo)}</b></div></div>`,
 acts:[{id:'reward',label:['Utiliser une récompense','Redeem reward'],perm:'edit',primary:true,when:r=>r.points>=curDB().settings.loyalty.rewardPts,run:(r,db)=>{r.points-=db.settings.loyalty.rewardPts;okToast(['Récompense utilisée','Reward redeemed'],money(db.settings.loyalty.rewardValue)+lb([' de réduction',' discount']))}},{id:'add',label:['+ 50 points','+ 50 points'],perm:'edit',run:r=>{r.points+=50;okToast(['Points ajoutés','Points added'],'+50')}}],
 seed:(db)=>db.customers.slice(0,10).map((c,i)=>({id:'lc'+i,customer:c.id,cardNo:'KC-'+(204100+i*37),points:rint(10,420),status:'active'}))});
def('complaints',{mod:'sales',title:['Réclamations','Complaints'],single:['Réclamation','Complaint'],fem:true,num:'REC',
 st:{open:['Ouverte','Open','red'],progress:['En traitement','In progress','orange'],resolved:['Résolue','Resolved','green'],closed:['Clôturée','Closed','gray']},
 fields:[F_CUST,F_DATE,['subject','text',['Objet','Subject'],{req:1,minLen:4,full:1}],['channel','select',['Canal','Channel'],{opts:[['phone',['Téléphone','Phone']],['store',['En boutique','In store']],['mail','E-mail']],def:'phone'}],['prio','select',['Priorité','Priority'],{req:1,opts:[['low',['Basse','Low']],['normal',['Normale','Normal']],['high',['Haute','High']]],def:'normal'}],['description','textarea',['Description','Description'],{}],['status','status',['Statut','Status'],{}]],
 cols:dcols('customers','customer',[{k:'subject',label:['Objet','Subject']},{k:'prio',label:['Priorité','Priority'],render:r=>badge(r.prio==='high'?'red':r.prio==='normal'?'blue':'gray',lb({low:['Basse','Low'],normal:['Normale','Normal'],high:['Haute','High']}[r.prio]))}]).filter(c=>c.k!=='total').concat([stc('complaints')]),filters:['status','prio'],
 acts:[{id:'take',label:['Prendre en charge','Take over'],perm:'edit',when:r=>r.status==='open',run:r=>{r.status='progress';okToast(['Réclamation en traitement','Complaint in progress'],r.number)}},{id:'res',label:['Marquer résolue','Mark resolved'],perm:'edit',primary:true,when:r=>r.status==='progress',run:r=>{r.status='resolved';okToast(['Réclamation résolue','Complaint resolved'],r.number)}},{id:'close',label:['Clôturer','Close'],perm:'validate',when:r=>r.status==='resolved',run:r=>{r.status='closed'}}],
 seed:(db)=>['Livraison en retard','Produit endommagé à la réception','Erreur de facturation','Service non conforme','Garantie refusée'].map((s,i)=>({id:'cl'+i,number:'REC-'+(100+i),customer:pick(db.customers).id,date:dateAgo(rint(1,45)),subject:s,channel:pick(['phone','store','mail']),prio:pick(['low','normal','high']),description:'',status:['open','progress','resolved','open','closed'][i],hist:[]}))});

/* ---------- SAV, garanties ---------- */
def('warranties',{mod:'sales',title:['Garanties','Warranties'],single:['Garantie','Warranty'],fem:true,num:'GAR',
 st:{active:['En cours','Active','green'],expired:['Expirée','Expired','gray']},
 fields:[F_CUST,['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['serial','text',['Numéro de série','Serial number'],{req:1,unique:1}],['start','date',['Début','Start'],{req:1,def:today}],['months','number',['Durée (mois)','Duration (months)'],{req:1,min:1,def:12}]],
 cols:[{k:'serial',label:['N° de série','Serial'],render:r=>`<b>${esc(r.serial)}</b>`},{k:'pid',label:['Produit','Product'],render:r=>esc(refLabel('products',r.pid))},{k:'customer',label:['Client','Customer'],render:r=>esc(refLabel('customers',r.customer))},{id:'end',label:['Fin de garantie','Ends'],render:r=>fmtDate(warrEnd(r)),sortv:r=>warrEnd(r)},{id:'st',label:['Statut','Status'],render:r=>warrEnd(r)>=today()?badge('green',lb(['En cours','Active'])):badge('gray',lb(['Expirée','Expired']))}],
 related:r=>`<div class="alert info" style="margin-top:14px">${ic('file','s')}<div>${esc(lb(['Certificat de garantie','Warranty certificate']))} — ${esc(refLabel('products',r.pid))} — ${esc(lb(['valable du','valid from']))} ${fmtDate(r.start)} ${esc(lb(['au','to']))} ${fmtDate(warrEnd(r))}</div></div>`,
 seed:(db)=>db.products.filter(p=>p.warranty).slice(0,8).map((p,i)=>({id:'wa'+i,number:'GAR-'+(100+i),customer:pick(db.customers).id,pid:p.id,serial:'SN'+(70000+i*131),start:dateAgo(rint(20,400)),months:p.warranty,hist:[]}))});
function warrEnd(r){const d=new Date(r.start+'T12:00:00');d.setMonth(d.getMonth()+(+r.months||0));return ymd(d)}
def('repairs',{mod:'sales',title:['Service après-vente','After-sales service'],single:['Réparation','Repair'],fem:true,num:'SAV',
 sub:['Demandes de réparation : diagnostic, devis, validation du client, intervention et facturation.','Repair requests: diagnosis, quote, customer approval, intervention and invoicing.'],
 st:{received:['Reçue','Received','gray'],diagnosed:['Diagnostiquée','Diagnosed','blue'],quoted:['Devis envoyé','Quoted','orange'],approved:['Validée par le client','Approved','blue'],repairing:['En réparation','Repairing','orange'],ready:['Prête','Ready','green'],delivered:['Remise au client','Delivered','gray']},
 fields:[F_CUST,F_DATE,['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['serial','text',['N° de série','Serial'],{}],['issue','textarea',['Panne déclarée','Reported issue'],{req:1,minLen:5}],['tech','text',['Technicien','Technician'],{}],['cost','money',['Coût estimé','Estimated cost'],{min:0,def:0}],['status','status',['Statut','Status'],{}]],
 cols:dcols('customers','customer',[{k:'pid',label:['Produit','Product'],render:r=>esc(refLabel('products',r.pid))},{k:'tech',label:['Technicien','Technician']}]).filter(c=>c.k!=='total').concat([{k:'cost',label:['Coût','Cost'],num:true,render:r=>money(r.cost)},stc('repairs')]),filters:['status'],
 acts:(()=>{const flow=['received','diagnosed','quoted','approved','repairing','ready','delivered'];const nm={diagnosed:['Diagnostiquer','Diagnose'],quoted:['Envoyer le devis','Send quote'],approved:['Validation client','Customer approval'],repairing:['Démarrer la réparation','Start repair'],ready:['Marquer prête','Mark ready'],delivered:['Remettre au client','Hand over']};return flow.slice(1).map((s,i)=>({id:'to_'+s,label:nm[s],perm:'edit',primary:true,when:r=>r.status===flow[i],run:r=>{r.status=s;addHist(r,lb(nm[s]));okToast(['Étape validée','Step done'],lb(nm[s]))}}))})(),
 seed:(db,cx)=>['Écran fissuré','Ne s’allume plus','Batterie défaillante','Court-circuit','Câble endommagé'].map((s,i)=>({id:'sv'+i,number:'SAV-'+(100+i),customer:pick(db.customers).id,date:dateAgo(rint(1,30)),pid:db.products.filter(p=>p.warranty)[i%5].id,serial:'SN'+(70000+i*131),issue:s,tech:pick(['Joël T.','Hervé M.']),cost:sprice(cx,rint(3,25)),status:['received','diagnosed','quoted','repairing','ready'][i],hist:[]}))});

/* ---------- Caisses ---------- */
def('cashregs',{mod:'sales',title:['Caisses','Cash registers'],single:['Session de caisse','Cash session'],fem:true,num:'CAI',noNew:true,
 sub:['Ouverture, clôture, écarts de caisse et historique par caissier. Les ventes se font dans « Point de vente ».','Opening, closing, cash gaps and history per cashier. Sales are made in “Point of sale”.'],
 st:{open:['Ouverte','Open','green'],closed:['Clôturée','Closed','gray']},
 fields:[['cashier','text',['Caissier','Cashier'],{req:1}],['opened','datetime-local',['Ouverture','Opened'],{}],['float','money',['Fond de caisse initial','Opening float'],{req:1,min:0,def:0}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'number',label:['Session','Session'],render:r=>`<b>${esc(r.number)}</b>`},{k:'cashier',label:['Caissier','Cashier']},{k:'opened',label:['Ouverture','Opened'],render:r=>fmtDT(r.opened)},{id:'sales',label:['Encaissé','Collected'],num:true,render:r=>money(cashSales(r))},{id:'gap',label:['Écart','Gap'],num:true,render:r=>r.status==='open'?'—':`<span style="color:var(--${Math.abs(r.gap||0)<0.005?'green-text':'red-text'});font-weight:600">${r.gap>0?'+':''}${money(r.gap||0)}</span>`},stc('cashregs')],filters:['status'],
 kpis:db=>[{k:['Sessions ouvertes','Open sessions'],v:db.cashregs.filter(c=>c.status==='open').length},{k:['Encaissé aujourd’hui','Collected today'],v:money(sum(db.cashregs.filter(c=>c.opened.slice(0,10)===today()),c=>cashSales(c)))},{k:['Sessions avec écart','Sessions with gap'],v:db.cashregs.filter(c=>c.status==='closed'&&Math.abs(c.gap||0)>=0.005).length,tone:'dn'},{k:['Sessions (total)','Sessions (total)'],v:db.cashregs.length}],
 toolbar:()=>`<button class="btn" data-act="cashmoves">${ic('cart','s')} ${esc(lb(['Entrées / sorties de caisse','Cash in / out']))}</button><button class="btn pri" data-act="cash-open">${ic('plus','s')} ${esc(lb(['Ouvrir une caisse','Open a register']))}</button>`,
 acts:[{id:'close',label:['Clôturer la caisse','Close register'],perm:'validate',primary:true,when:r=>r.status==='open',run:r=>{closeRegisterDlg(r);return false}}],
 related:r=>{const mv=store('cashmoves').filter(m=>m.session===r.id);return `<h3 style="margin:14px 0 6px">${esc(lb(['Mouvements de caisse','Cash movements']))}</h3>${mv.map(m=>`<div class="list-line"><span>${esc(m.label)}</span><span class="sp"></span><b style="color:var(--${m.dir==='in'?'green-text':'red-text'})">${m.dir==='in'?'+':'−'}${money(m.amount)}</b></div>`).join('')||`<p class="muted sm">${esc(lb(T.empty))}</p>`}<p class="sm muted" style="margin-top:8px">${esc(lb(['Attendu : ','Expected: ']))}${money(cashExpected(r))}${r.status==='closed'?' · '+lb(['Compté : ','Counted: '])+money(r.counted):''}</p>`},
 seed:(db,cx)=>['Chantal Ilunga','Joël Tshibanda'].flatMap((n,i)=>[3,2,1].map((d,j)=>({id:'cr'+i+j,number:'CAI-'+(100+i*3+j),cashier:n,opened:dateAgo(d+i)+'T08:0'+i,float:sprice(cx,50),status:'closed',closedAt:dateAgo(d+i)+'T18:00',counted:0,salesSeed:sprice(cx,rint(150,600)),gap:[0,-1,0.5,0,-2,0][i*3+j]*(cx.sc>1?500:1),hist:[]})))});
const cashSales=r=>sum(store('payments').filter(p=>p.session===r.id&&p.method==='cash'),p=>p.amount)+sum(store('payments').filter(p=>p.session===r.id&&p.method!=='cash'),p=>p.amount)||(r.salesSeed||0);
const cashExpected=r=>r.float+sum(store('payments').filter(p=>p.session===r.id&&p.method==='cash'),p=>p.amount)+sum(store('cashmoves').filter(m=>m.session===r.id),m=>m.dir==='in'?m.amount:-m.amount);
def('cashmoves',{mod:'sales',title:['Entrées et sorties de caisse','Cash in / out'],single:['Mouvement de caisse','Cash movement'],hist:false,
 fields:[['session','ref',['Session de caisse','Cash session'],{req:1,ref:'cashregs'}],['dir','select',['Sens','Direction'],{req:1,opts:[['in',['Entrée','In']],['out',['Sortie','Out']]],def:'out'}],['amount','money',['Montant','Amount'],{req:1,min:0.01}],['label','text',['Motif','Reason'],{req:1,minLen:3,full:1}],F_DATE],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'session',label:['Session','Session'],render:r=>esc(refLabel('cashregs',r.session))},{k:'label',label:['Motif','Reason']},{k:'amount',label:['Montant','Amount'],num:true,render:r=>`<b style="color:var(--${r.dir==='in'?'green-text':'red-text'})">${r.dir==='in'?'+':'−'}${money(r.amount)}</b>`}],filters:['dir'],
 seed:(db,cx)=>db.cashregs.slice(0,4).map((c,i)=>({id:'cm'+i,session:c.id,dir:i%2?'in':'out',amount:sprice(cx,rint(2,20)),label:i%2?'Apport de monnaie':'Achat de fournitures',date:c.opened.slice(0,10)}))});
function closeRegisterDlg(r){
  const exp=cashExpected(r);
  openMini({title:['Clôturer la caisse','Close register'],submitLabel:['Clôturer','Close'],note:[`Montant espèces attendu : <b>${money(exp)}</b>. Saisissez le montant compté ; l’écart sera enregistré.`,`Expected cash: <b>${money(exp)}</b>. Enter the counted amount; the gap will be recorded.`],
   fields:[['counted','money',['Espèces comptées','Counted cash'],{req:1,min:0}],['note','textarea',['Justification de l’écart','Gap justification'],{}]],
   validate:v=>Math.abs(v.counted-exp)>0.005&&!(v.note||'').trim()?{note:lb(['Justifiez l’écart constaté','Justify the gap'])}:null,
   onSubmit:v=>{r.counted=v.counted;r.gap=r2(v.counted-exp);r.status='closed';r.closedAt=nowISO();r.gapNote=v.note;addHist(r,'Clôturée — écart '+money(r.gap));logAct('Caisse clôturée '+r.number+' (écart '+money(r.gap)+')','sales');if(Math.abs(r.gap)>=0.005)toast('warning',lb(['Écart de caisse','Cash gap']),money(r.gap));else okToast(['Caisse clôturée','Register closed'],r.number);return true}});
}
ACT['cash-open']=()=>{
  if(!guard('sales','create'))return;
  const mine=store('cashregs').find(c=>c.status==='open'&&c.cashier===S.user.name);if(mine){toast('info',lb(['Une caisse est déjà ouverte','A register is already open']),mine.number);return}
  openMini({title:['Ouvrir une caisse','Open a register'],submitLabel:['Ouvrir','Open'],fields:[['float','money',['Fond de caisse','Opening float'],{req:1,min:0,def:0}]],onSubmit:v=>{const db=curDB();const r={id:uid('cr'),number:nextNum('cashregs'),cashier:S.user.name,opened:nowISO(),float:v.float,status:'open',hist:[]};db.cashregs.unshift(r);okToast(['Caisse ouverte','Register opened'],r.number);return true}});
};
ACT.cashmoves=()=>navigate('cashmoves');

/* =====================================================================
   ACHATS
   ===================================================================== */
const LPLAIN={mode:'plain',title:['Articles demandés','Requested items'],stockOnly:true};
def('preq',{mod:'purchases',title:['Demandes d’achat','Purchase requests'],single:['Demande d’achat','Purchase request'],fem:true,num:'DA',lines:LPLAIN,sheet:false,
 sub:['Demande interne → validation par un responsable → bon de commande.','Internal request → manager approval → purchase order.'],
 st:{draft:['Brouillon','Draft','gray'],pending:['À valider','Pending approval','orange'],approved:['Approuvée','Approved','green'],rejected:['Rejetée','Rejected','red'],ordered:['Commandée','Ordered','blue']},
 fields:[F_DATE,['requester','text',['Demandeur','Requester'],{req:1,def:()=>S.user.name}],['reason','text',['Justification','Justification'],{req:1,minLen:4,full:1}],['urgent','switch',['Demande urgente','Urgent request'],{}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},'requester',{id:'n',label:['Articles','Items'],num:true,render:r=>(r.lines||[]).length},{k:'urgent',label:['Urgence','Urgent'],render:r=>r.urgent?badge('red',lb(['Urgent','Urgent'])):'—'},stc('preq')],filters:['status'],editable:r=>['draft'].includes(r.status),deletable:isDraft,
 related:r=>`<h3 style="margin:14px 0 6px">${esc(lb(['Articles','Items']))}</h3>${(r.lines||[]).map(l=>`<div class="list-line"><span>${esc(refLabel('products',l.pid))}</span><span class="sp"></span><b>${fmtNum(l.qty)}</b></div>`).join('')}<p class="muted sm" style="margin-top:8px">${esc(r.reason||'')}</p>`,
 acts:[{id:'submit',label:['Soumettre','Submit'],perm:'edit',primary:true,when:isDraft,run:r=>{r.status='pending';addHist(r,'Soumise');okToast(['Demande soumise','Request submitted'],r.number)}},{id:'ok',label:['Approuver','Approve'],perm:'validate',primary:true,when:r=>r.status==='pending',run:r=>{r.status='approved';addHist(r,'Approuvée');okToast(['Demande approuvée','Request approved'],r.number)}},{id:'no',label:['Rejeter','Reject'],perm:'validate',when:r=>r.status==='pending',run:r=>{r.status='rejected';toast('warning',lb(['Demande rejetée','Request rejected']),r.number)}},
  {id:'po',label:['Créer un bon de commande','Create purchase order'],perm:'create',primary:true,when:r=>r.status==='approved',run:(r,db)=>{const sup=getRec('products',r.lines[0].pid).supplier||db.suppliers[0].id;const po=mkRec(db,'porders',{supplier:sup,lines:r.lines.map(l=>{const p=getRec('products',l.pid);return {pid:l.pid,qty:l.qty,price:p.cost,tax:p.tax||0}}),ref:r.number});r.status='ordered';addHist(r,'BC '+po.number);okToast(['Bon de commande créé (brouillon)','Purchase order created (draft)'],po.number)}}],
 seed:(db)=>[['Réapprovisionnement boissons','pending',1],['Fournitures de bureau','approved',0],['Éclairage boutique','draft',0],['Stock d’épicerie','ordered',0]].map((x,i)=>({id:'dr'+i,number:'DA-'+new Date().getFullYear()+'-'+String(i+1).padStart(4,'0'),date:dateAgo(rint(1,25)),requester:['Chantal Ilunga','Joël Tshibanda','Sarah Mbuyi','Patrick Mbuyi'][i],reason:x[0],urgent:!!x[2],status:x[1],lines:db.products.filter(p=>p.type==='product').slice(i*4,i*4+2).map(p=>({pid:p.id,qty:rint(10,60)})),hist:[]}))});

def('porders',{mod:'purchases',title:['Bons de commande fournisseurs','Supplier purchase orders'],single:['Bon de commande fournisseur','Supplier purchase order'],num:'BCF',lines:LBUY,
 sub:['Aucune commande n’est transmise sans validation. La réception met à jour le stock et le CUMP.','No order is sent without approval. Receiving updates stock and weighted average cost.'],
 st:{draft:['Brouillon','Draft','gray'],approved:['Validé','Approved','blue'],partial:['Reçu partiellement','Partially received','orange'],received:['Reçu','Received','green'],cancelled:['Annulé','Cancelled','red']},
 fields:[F_SUPP,F_DATE,['expected','date',['Livraison attendue','Expected delivery'],{def:()=>addD(today(),10)}],['ref','text',['Référence (demande d’achat)','Reference (purchase request)']],F_NOTES],
 cols:dcols('suppliers','supplier',[{k:'expected',label:['Attendue','Expected'],render:r=>fmtDate(r.expected)}]).concat([stc('porders')]),filters:['status','supplier'],editable:isDraft,deletable:isDraft,
 kpis:db=>[{k:['Commandes en cours','Open orders'],v:db.porders.filter(o=>['approved','partial'].includes(o.status)).length},{k:['À valider','To approve'],v:db.porders.filter(o=>o.status==='draft').length},{k:['Montant engagé','Committed amount'],v:money(sum(db.porders.filter(o=>['approved','partial'].includes(o.status)),o=>o.total))},{k:['Reçues (12 mois)','Received (12 months)'],v:db.porders.filter(o=>o.status==='received').length}],
 acts:[{id:'ok',label:['Valider la commande','Approve order'],perm:'validate',primary:true,when:isDraft,confirm:{title:['Valider ce bon de commande ?','Approve this purchase order?'],text:['Aucune transmission automatique : l’envoi au fournisseur reste manuel.','No automatic transmission: sending to the supplier stays manual.']},run:r=>{r.status='approved';addHist(r,'Validé');okToast(['Commande validée','Order approved'],r.number)}},
  {id:'recv',label:['Réceptionner','Receive'],perm:'create',primary:true,when:r=>['approved','partial'].includes(r.status),run:(r,db)=>{const rec=mkRec(db,'receptions',{supplier:r.supplier,order:r.id,lines:remainingLines(r),notes:''});okToast(['Réception créée (à valider)','Reception created (to validate)'],rec.number);return}},
  {id:'cancel',label:['Annuler','Cancel'],perm:'validate',when:r=>['draft','approved'].includes(r.status),confirm:{danger:true,title:['Annuler cette commande ?','Cancel this order?'],text:['La commande sera clôturée sans réception.','The order will be closed without receipt.']},run:r=>{r.status='cancelled';addHist(r,'Annulé')}}],
 seed:(db,cx)=>Array.from({length:12},(_,i)=>{const age=rint(5,300);const sup=db.suppliers[i%db.suppliers.length];const r={id:'po'+i,number:'BCF-'+dateAgo(age).slice(0,4)+'-'+String(i+1).padStart(4,'0'),supplier:sup.id,date:dateAgo(age),expected:addD(dateAgo(age),10),status:i<8?'received':i===8?'partial':i===9?'approved':i===10?'draft':'approved',lines:seedLines(db,cx,rint(2,4),'buy').map(l=>({pid:l.pid,qty:l.qty*6,price:l.price,tax:l.tax})),hist:[],tplVer:3};finalizeDoc(r,{lines:LBUY});if(r.status==='partial')r.lines.forEach(l=>{l.recv=Math.floor(l.qty/2)});else if(r.status==='received')r.lines.forEach(l=>{l.recv=l.qty});return r})});
function remainingLines(po){return po.lines.map(l=>({pid:l.pid,qty:Math.max(0,(+l.qty)-(+l.recv||0)),price:l.price,tax:l.tax})).filter(l=>l.qty>0)}
def('receptions',{mod:'purchases',title:['Réception des marchandises','Goods receipts'],single:['Réception','Receipt'],fem:true,num:'REC',lines:LBUY,
 sub:['Réception partielle ou complète, contrôle des produits, mise à jour du stock après validation.','Partial or full receipt, product control, stock updated after validation.'],
 st:{draft:['À contrôler','To check','gray'],validated:['Validée','Validated','green']},
 fields:[F_SUPP,F_DATE,['order','ref',['Bon de commande','Purchase order'],{ref:'porders'}],['control','select',['Contrôle qualité','Quality control'],{req:1,opts:[['ok',['Conforme','Compliant']],['partial',['Réserves','With reservations']],['ko',['Non conforme','Non-compliant']]],def:'ok'}],F_NOTES],
 cols:dcols('suppliers','supplier',[{k:'order',label:['Commande','Order'],render:r=>esc(refLabel('porders',r.order)||'—')},{k:'control',label:['Contrôle','Control'],render:r=>badge(r.control==='ok'?'green':r.control==='partial'?'orange':'red',lb({ok:['Conforme','Compliant'],partial:['Réserves','Reservations'],ko:['Non conforme','Non-compliant']}[r.control]||['—','—']))}]).concat([stc('receptions')]),filters:['status'],editable:isDraft,deletable:isDraft,
 acts:[{id:'val',label:['Valider la réception','Validate receipt'],perm:'validate',primary:true,tone:'pri',when:isDraft,confirm:{title:['Valider cette réception ?','Validate this receipt?'],text:['Le stock augmente et le CUMP est recalculé pour chaque produit.','Stock increases and weighted average cost is recalculated for each product.']},run:(r,db)=>{
  if(r.control==='ko'){toast('error',lb(['Réception non conforme','Non-compliant receipt']),lb(['Refusez ou retournez la marchandise plutôt que de l’entrer en stock.','Return or refuse the goods instead of stocking them.']));return false}
  r.lines.forEach(l=>{const p=getRec('products',l.pid);if(p&&p.type==='product')addMove(db,{date:today(),pid:p.id,type:'purchase',dir:'in',qty:+l.qty,cost:+l.price,ref:r.number})});db._mvv++;
  r.status='validated';r.stocked=true;const po=getRec('porders',r.order);if(po){po.lines.forEach(l=>{const x=r.lines.find(z=>z.pid===l.pid);if(x)l.recv=(+l.recv||0)+(+x.qty)});po.status=po.lines.every(l=>(+l.recv||0)>=l.qty)?'received':'partial';addHist(po,'Réception '+r.number)}
  db.pricehist.unshift(...r.lines.map(l=>({id:uid('ph'),pid:l.pid,supplier:r.supplier,price:+l.price,date:today(),qty:+l.qty})));
  addHist(r,'Validée — stock mis à jour');logAct('Réception validée '+r.number,'purchases');okToast(['Stock mis à jour','Stock updated'],r.number)}}],
 seed:(db)=>db.porders.filter(o=>o.status==='received'||o.status==='partial').map((o,i)=>{const r={id:'rc'+i,number:'REC-'+o.date.slice(0,4)+'-'+String(i+1).padStart(4,'0'),supplier:o.supplier,order:o.id,date:addD(o.date,9>diffD(today(),o.date)?0:9),control:'ok',status:'validated',stocked:true,lines:o.lines.map(l=>({pid:l.pid,qty:l.recv||l.qty,price:l.price,tax:l.tax})),hist:[],tplVer:3};finalizeDoc(r,{lines:LBUY});return r})});

function issueSInvoice(rec,db){finalizeDoc(rec,RES.sinvoices);rec.status=rec.balance<=0.001?'paid':rec.paid>0?'partial':'issued';if(typeof postPurchase==='function')postPurchase(db,rec);addHist(rec,lb(['Facture enregistrée','Invoice recorded']))}
def('sinvoices',{mod:'purchases',title:['Factures fournisseurs','Supplier invoices'],single:['Facture fournisseur','Supplier invoice'],fem:true,num:'FF',lines:Object.assign({balance:true},LBUY),
 st:{draft:['Brouillon','Draft','gray'],issued:['À payer','To pay','blue'],partial:['Partiellement payée','Partially paid','orange'],paid:['Payée','Paid','green'],overdue:['Échue','Overdue','red'],cancelled:['Annulée','Cancelled','gray']},
 fields:[F_SUPP,F_DATE,['due','date',['Échéance','Due date'],{req:1,def:()=>addD(today(),30)}],['supRef','text',['N° de la facture fournisseur','Supplier invoice no.'],{req:1}],F_NOTES],
 cols:dcols('suppliers','supplier',[{k:'supRef',label:['N° fournisseur','Supplier ref.']},{k:'due',label:['Échéance','Due'],render:r=>{const late=r.balance>0&&r.due<today()&&r.status!=='draft';return `<span style="${late?'color:var(--red-text);font-weight:600':''}">${fmtDate(r.due)}</span>`}}]).concat([{k:'balance',label:['Reste dû','Balance'],num:true,render:r=>r.status==='draft'?'—':money(r.balance||0)},stc('sinvoices')]),filters:['status','supplier'],editable:isDraft,deletable:isDraft,
 kpis:db=>{const un=db.sinvoices.filter(i=>unpaidSt.includes(i.status));return [{k:['Dettes fournisseurs','Supplier debts'],v:money(sum(un,i=>i.balance))},{k:['Dont échues','Of which overdue'],v:money(sum(un.filter(i=>i.due<today()),i=>i.balance)),tone:'dn'},{k:['À payer sous 7 j','Due within 7 days'],v:un.filter(i=>i.due>=today()&&diffD(i.due,today())<=7).length},{k:['Factures (total)','Invoices (total)'],v:db.sinvoices.length}]},
 acts:[{id:'rec',label:['Enregistrer','Record'],perm:'validate',primary:true,when:isDraft,run:(r,db)=>{issueSInvoice(r,db);okToast(['Facture fournisseur enregistrée','Supplier invoice recorded'],r.number)}},{id:'pay',label:['Payer','Pay'],perm:'create',primary:true,icon:'card',when:r=>unpaidSt.includes(r.status),run:r=>{openPayment('sinvoices',r,'out');return false}}],
 seed:(db,cx)=>db.porders.filter(o=>o.status==='received').map((o,i)=>{const age=Math.max(1,diffD(today(),o.date)-8);const date=dateAgo(age);const r={id:'si'+i,number:'FF-'+date.slice(0,4)+'-'+String(i+1).padStart(4,'0'),supplier:o.supplier,supRef:'F'+rint(10000,99999),date,due:addD(date,30),lines:cloneV(o.lines).map(l=>({pid:l.pid,qty:l.qty,price:l.price,tax:l.tax})),paid:0,advance:0,po:o.id,hist:[],tplVer:3};finalizeDoc(r,{lines:LBUY});const x=rnd();r.paid=age>45?(x<0.8?r.total:r2(r.total*0.5)):(x<0.3?r.total:0);finalizeDoc(r,{lines:LBUY,balance:true});r.status=r.balance<=0.001?'paid':r.paid>0?'partial':(r.due<today()?'overdue':'issued');return r})});
alias('debts','sinvoices',{title:['Dettes fournisseurs','Supplier debts'],single:['Facture fournisseur','Supplier invoice'],base:r=>unpaidSt.includes(r.status),noNew:true,sort:(a,b)=>a.due.localeCompare(b.due),sub:['Factures à payer, classées par échéance.','Invoices to pay, sorted by due date.']});
def('spayments',{mod:'purchases',title:['Paiements fournisseurs','Supplier payments'],single:['Paiement fournisseur','Supplier payment'],ro:true,noDel:true,num:'PF',hist:false,
 fields:[['date','date',['Date','Date'],{}],['docNo','text',['Facture','Invoice'],{}],['party','ref',['Fournisseur','Supplier'],{ref:'suppliers'}],['amount','money',['Montant','Amount'],{}],['method','select',['Moyen','Method'],{opts:PAY_METHODS}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'party',label:['Fournisseur','Supplier'],render:r=>esc(refLabel('suppliers',r.party))},{k:'docNo',label:['Facture','Invoice']},{k:'method',label:['Moyen','Method'],render:r=>esc(pmLabel(r.method))},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)}],filters:['method'],
 seed:(db)=>db.sinvoices.filter(i=>i.paid>0).map((i,n)=>({id:'sp'+n,number:'PF-'+(100+n),date:addD(i.date,10>diffD(today(),i.date)?0:10),doc:i.id,docNo:i.number,party:i.supplier,amount:i.paid,method:pick(['bank','mobile','cash']),ref:''}))});
def('sreturns',{mod:'purchases',title:['Retours fournisseurs','Supplier returns'],single:['Retour fournisseur','Supplier return'],num:'RF',
 st:{draft:['À expédier','To ship','gray'],shipped:['Expédié','Shipped','blue'],credited:['Avoir reçu','Credit received','green']},
 fields:[F_SUPP,F_DATE,['pid','ref',['Produit','Product'],{req:1,ref:'products'}],['qty','number',['Quantité','Quantity'],{req:1,min:0.01,check:(v,vals)=>vals.pid&&v>stockOf(vals.pid)?['Supérieure au stock disponible','Above available stock']:null}],['reason','text',['Motif (non-conformité)','Reason (non-compliance)'],{req:1,full:1}],['status','status',['Statut','Status'],{}]],
 cols:dcols('suppliers','supplier',[{k:'pid',label:['Produit','Product'],render:r=>esc(refLabel('products',r.pid))},{k:'qty',label:['Qté','Qty'],num:true,render:r=>fmtNum(r.qty)}]).filter(c=>c.k!=='total').concat([stc('sreturns')]),filters:['status'],editable:isDraft,deletable:isDraft,
 acts:[{id:'ship',label:['Expédier (sortie de stock)','Ship (stock out)'],perm:'validate',primary:true,when:isDraft,run:(r,db)=>{const p=getRec('products',r.pid);if(+r.qty>stockOf(r.pid,db)){toast('error',lb(['Stock insuffisant','Insufficient stock']));return false}addMove(db,{date:today(),pid:r.pid,type:'exit',dir:'out',qty:+r.qty,cost:cumpOf(p,db),ref:r.number});db._mvv++;r.status='shipped';addHist(r,'Expédié au fournisseur');okToast(['Retour expédié','Return shipped'],r.number)}}],
 seed:(db)=>[0,1].map(i=>({id:'sr'+i,number:'RF-'+(100+i),supplier:db.suppliers[i+1].id,date:dateAgo(rint(5,60)),pid:db.products.filter(p=>p.type==='product')[i*3].id,qty:rint(2,10),reason:'Emballages endommagés',status:['shipped','credited'][i],hist:[]}))});
def('screditnotes',{mod:'purchases',title:['Avoirs fournisseurs','Supplier credit notes'],single:['Avoir fournisseur','Supplier credit note'],num:'AF',
 fields:[F_SUPP,F_DATE,['amount','money',['Montant','Amount'],{req:1,min:0.01}],['supRef','text',['Réf. de l’avoir fournisseur','Supplier credit note ref.']],['reason','text',['Motif','Reason'],{req:1,full:1}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'supplier',label:['Fournisseur','Supplier'],render:r=>esc(refLabel('suppliers',r.supplier))},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},'reason',{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)}],
 seed:(db,cx)=>[{id:'sc0',number:'AF-100',supplier:db.suppliers[2].id,date:dateAgo(30),amount:sprice(cx,38),reason:'Produits non conformes',supRef:'AV-7781',hist:[]}]});
alias('purchasehist','porders',{title:['Historique des achats','Purchase history'],single:['Achat','Purchase'],ro:true,noNew:true,noDel:true,acts:[],sub:['Toutes les commandes fournisseurs, tous statuts confondus.','All supplier orders, any status.']});
def('supdocs',{mod:'purchases',title:['Documents fournisseurs','Supplier documents'],single:['Document fournisseur','Supplier document'],hist:false,
 fields:[F_SUPP,['title','text',['Titre','Title'],{req:1,minLen:3}],['kind','select',['Nature','Kind'],{req:1,opts:[['contract',['Contrat','Contract']],['proof',['Justificatif','Proof']],['cert',['Certificat','Certificate']],['other',['Autre','Other']]],def:'contract'}],['file','file',['Fichier','File'],{req:1,accept:'pdf,jpg,jpeg,png,webp,doc,docx,xls,xlsx'}],F_DATE],
 cols:[{k:'title',label:['Titre','Title'],render:r=>`<b>${esc(r.title)}</b>`},{k:'supplier',label:['Fournisseur','Supplier'],render:r=>esc(refLabel('suppliers',r.supplier))},{k:'kind',label:['Nature','Kind'],render:r=>esc(lb({contract:['Contrat','Contract'],proof:['Justificatif','Proof'],cert:['Certificat','Certificate'],other:['Autre','Other']}[r.kind]))},{k:'file',label:['Fichier','File'],render:r=>`${ic('file','s')} ${esc(r.file)}`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)}],filters:['kind'],
 seed:(db)=>[['Contrat cadre 2026','contract','contrat-cadre.pdf'],['Certificat de conformité','cert','certificat.pdf'],['Bon de livraison signé','proof','bl-signe.jpg']].map((x,i)=>({id:'sd'+i,supplier:db.suppliers[i].id,title:x[0],kind:x[1],file:x[2],date:dateAgo(rint(10,200))}))});


/* =====================================================================
   Ressources — Comptabilité, RH et paie, Livraisons, Documents, Archives, Paramètres
   ===================================================================== */
const ACC_TYPES=[['asset',['Actif','Asset']],['liability',['Passif / dettes','Liability']],['equity',['Capitaux','Equity']],['income',['Produit','Income']],['expense',['Charge','Expense']]];
const ACC_SEED=[['101','Capital social','equity'],['106','Réserves','equity'],['120','Résultat reporté','equity'],['211','Matériel et équipements','asset'],['218','Mobilier et agencements','asset'],['281','Amortissements des immobilisations','asset'],['31','Stocks de marchandises','asset'],['401','Fournisseurs','liability'],['411','Clients','asset'],['421','Personnel — rémunérations dues','liability'],['431','Organismes sociaux et impôts sur salaires','liability'],['4456','Taxe déductible','asset'],['4457','Taxe collectée','liability'],['521','Banque','asset'],['571','Caisse','asset'],['5721','Mobile Money','asset'],['601','Achats consommés','expense'],['603','Coût des marchandises vendues','expense'],['606','Fournitures et petit matériel','expense'],['613','Loyers','expense'],['615','Entretien et réparations','expense'],['625','Déplacements et transport','expense'],['626','Télécoms et internet','expense'],['605','Eau, électricité, énergie','expense'],['661','Salaires et appointements','expense'],['664','Charges sociales patronales','expense'],['681','Dotations aux amortissements','expense'],['701','Ventes de marchandises','income'],['706','Prestations de services','income'],['758','Produits divers','income']];
const JOURNALS=[['VT','Journal des ventes'],['AC','Journal des achats'],['BQ','Journal de banque'],['CA','Journal de caisse'],['PA','Journal de paie'],['OD','Opérations diverses']];
const acctName=code=>{const a=store('accounts').find(x=>x.code===code);return a?lb(a.name):code};
const acctType=code=>{const a=store('accounts').find(x=>x.code===code);return a?a.type:(/^[67]/.test(code)?(code[0]==='6'?'expense':'income'):'asset')};
function allLines(db,filter){
  const out=[];(db||curDB()).jentries.forEach(e=>{if(e.status==='draft')return;if(filter&&!filter(e))return;e.lines.forEach(l=>out.push({e,acct:l.acct,debit:+l.debit||0,credit:+l.credit||0}))});return out;
}
function balanceOf(code,db,filter){const L=allLines(db,filter).filter(l=>l.acct===code||(code.length<4&&l.acct.indexOf(code)===0&&false));return sum(L,l=>l.debit)-sum(L,l=>l.credit)}
const periodFilter=(from,to)=>e=>(!from||e.date>=from)&&(!to||e.date<=to);
const pmAcct=m=>m==='cash'?'571':m==='mobile'?'5721':'521';
const pmJournal=m=>(m==='cash'||m==='mobile')?'CA':'BQ';
function postJE(db,o){
  const lines=o.lines.filter(l=>(l[1]||0)||(l[2]||0)).map(l=>({acct:l[0],debit:r2(l[1]||0),credit:r2(l[2]||0)}));
  const d=sum(lines,l=>l.debit),c=sum(lines,l=>l.credit);if(!lines.length||Math.abs(d-c)>0.02)return null;
  const n=db.jentries.length+1;const e={id:uid('je'),number:'EC-'+(o.date||today()).slice(0,4)+'-'+String(n).padStart(5,'0'),date:o.date||today(),journal:o.journal,label:o.label,ref:o.ref||'',lines,status:'posted',auto:true,hist:[],createdAt:today()};
  db.jentries.push(e);return e;
}
function postSale(db,rec,cogs){
  /* prix TTC : D 411 = total TTC ; C 701/706 = HT ; C 4457 = TVA contenue dans les prix */
  let n6=0,tx=0;(rec.lines||[]).forEach(l=>{const p=db.products.find(x=>x.id===l.pid);const v=lineVat(l);tx+=v;if(p&&p.type==='service')n6+=lineNet(l)-v});
  const total=docTotals(rec,'sale').total;const ct=r2(tx),c6=r2(n6),c1=r2(total-ct-c6);cogs=r2(cogs||0);
  postJE(db,{date:rec.date,journal:'VT',label:'Vente '+rec.number,ref:rec.number,lines:[['411',total,0],['603',cogs,0],['701',0,c1],['706',0,c6],['4457',0,ct],['31',0,cogs]]});
}
function postCancel(db,rec){const e=db.jentries.filter(x=>x.ref===rec.number&&x.journal==='VT'&&!x.rev);e.forEach(x=>{x.rev=true;postJE(db,{date:today(),journal:'VT',label:'Annulation '+rec.number,ref:rec.number,lines:x.lines.map(l=>[l.acct,l.credit,l.debit])})})}
function postPay(db,p,kind){
  const a=pmAcct(p.method);
  postJE(db,{date:p.date,journal:pmJournal(p.method),label:(kind==='in'?'Encaissement ':'Paiement fournisseur ')+(p.docNo||''),ref:p.number,lines:kind==='in'?[[a,p.amount,0],['411',0,p.amount]]:[['401',p.amount,0],[a,0,p.amount]]});
}
function postPurchase(db,r){const t=docTotals(r,'buy');postJE(db,{date:r.date,journal:'AC',label:'Achat '+r.number,ref:r.number,lines:[['31',t.sub,0],['4456',t.tax,0],['401',0,t.total]]})}

def('accounts',{mod:'accounting',title:['Plan comptable','Chart of accounts'],single:['Compte','Account'],hist:false,
 sub:['Plan personnalisable : KinApp n’impose aucun référentiel. Créez, renommez ou désactivez les comptes selon votre pays et votre activité.','Customizable chart: KinApp enforces no single standard. Create, rename or disable accounts to fit your country and business.'],
 fields:[['code','text',['Numéro de compte','Account number'],{req:1,unique:1,pattern:/^\d{2,8}$/,patternMsg:['2 à 8 chiffres','2–8 digits']}],['name','text',['Intitulé','Name'],{req:1,minLen:3}],['type','select',['Nature','Nature'],{req:1,opts:ACC_TYPES,def:'asset'}],['active','switch',['Compte actif','Active account'],{def:true}]],
 cols:[{k:'code',label:['N°','No.'],render:r=>`<b style="font-family:ui-monospace,monospace">${esc(r.code)}</b>`},{k:'name',label:['Intitulé','Name'],render:r=>esc(lb(r.name)),sortv:r=>lb(r.name)},{k:'type',label:['Nature','Nature'],render:r=>esc(lb((ACC_TYPES.find(t=>t[0]===r.type)||[0,['—','—']])[1]))},{id:'bal',label:['Solde','Balance'],num:true,render:r=>money(balanceOf(r.code)),sortv:r=>balanceOf(r.code)},{k:'active',label:['Statut','Status'],render:r=>r.active===false?badge('gray',lb(['Inactif','Inactive'])):badge('green',lb(['Actif','Active']))}],filters:['type'],sort:(a,b)=>String(a.code).localeCompare(String(b.code)),
 deletable:r=>!allLines(curDB()).some(l=>l.acct===r.code),
 seed:()=>ACC_SEED.map((a,i)=>({id:'ac'+i,code:a[0],name:a[1],type:a[2],active:true}))});
def('journals',{mod:'accounting',title:['Journaux comptables','Accounting journals'],single:['Journal','Journal'],hist:false,
 fields:[['code','text',['Code','Code'],{req:1,unique:1,maxLen:4,pattern:/^[A-Z0-9]{2,4}$/,patternMsg:['2 à 4 majuscules','2–4 uppercase']}],['name','text',['Intitulé','Name'],{req:1,minLen:3}]],
 cols:[{k:'code',label:['Code','Code'],render:r=>`<b>${esc(r.code)}</b>`},{k:'name',label:['Journal','Journal']},{id:'n',label:['Écritures','Entries'],num:true,render:r=>curDB().jentries.filter(e=>e.journal===r.code).length}],deletable:r=>!curDB().jentries.some(e=>e.journal===r.code),
 seed:()=>JOURNALS.map((j,i)=>({id:'jr'+i,code:j[0],name:j[1]}))});
function fyOf(date){return store('fyears').find(f=>date>=f.start&&date<=f.end)}
def('jentries',{mod:'accounting',title:['Écritures comptables','Journal entries'],single:['Écriture','Entry'],fem:true,num:'EC',lines:{mode:'acc',title:['Lignes de l’écriture (partie double)','Entry lines (double entry)']},sheet:false,
 sub:['Chaque écriture doit être équilibrée (débits = crédits). Les écritures validées ne sont plus modifiables.','Each entry must balance (debits = credits). Posted entries can no longer be edited.'],
 st:{draft:['Brouillon','Draft','gray'],posted:['Comptabilisée','Posted','green']},
 fields:[F_DATE,['journal','select',['Journal','Journal'],{req:1,opts:()=>store('journals').map(j=>[j.code,j.code+' — '+j.name]),def:'OD'}],['label','text',['Libellé','Label'],{req:1,minLen:3,full:1}],['ref','text',['Pièce / référence','Document ref.']]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'journal',label:['Journal','Journal']},{k:'label',label:['Libellé','Label']},{id:'amt',label:['Montant','Amount'],num:true,render:r=>money(sum(r.lines,l=>+l.debit||0)),sortv:r=>sum(r.lines,l=>+l.debit||0)},stc('jentries')],filters:['status','journal'],
 editable:r=>r.status==='draft',deletable:r=>r.status==='draft',
 validate:(v)=>{const f=fyOf(v.date);if(f&&f.status==='closed')return {date:lb(['Période clôturée : écriture impossible sans procédure exceptionnelle.','Closed period: no entry without the exceptional procedure.'])}},
 kpis:db=>[{k:['Écritures','Entries'],v:db.jentries.length},{k:['Total débit','Total debit'],v:money(sum(db.jentries,e=>sum(e.lines,l=>+l.debit||0)))},{k:['Brouillons','Drafts'],v:db.jentries.filter(e=>e.status==='draft').length},{k:['Cohérence','Consistency'],v:db.jentries.every(e=>Math.abs(sum(e.lines,l=>+l.debit||0)-sum(e.lines,l=>+l.credit||0))<0.02)?badge('green',lb(['Équilibrées','Balanced'])):badge('red',lb(['Écart détecté','Gap found']))}],
 related:r=>`<div class="tbl-wrap card" style="margin-top:14px"><table class="tbl"><thead><tr><th>${esc(lb(['Compte','Account']))}</th><th class="num">${esc(lb(['Débit','Debit']))}</th><th class="num">${esc(lb(['Crédit','Credit']))}</th></tr></thead><tbody>${r.lines.map(l=>`<tr><td>${esc(l.acct+' — '+acctName(l.acct))}</td><td class="num">${l.debit?money(l.debit):''}</td><td class="num">${l.credit?money(l.credit):''}</td></tr>`).join('')}</tbody></table></div>`,
 acts:[{id:'post',label:['Comptabiliser','Post'],perm:'validate',primary:true,when:r=>r.status==='draft',confirm:{title:['Comptabiliser cette écriture ?','Post this entry?'],text:['Elle ne sera plus modifiable.','It will no longer be editable.']},run:r=>{r.status='posted';addHist(r,'Comptabilisée');okToast(['Écriture comptabilisée','Entry posted'],r.number)}}],
 afterSave:(rec,mode)=>{if(mode==='create'){rec.status='draft'}},
 seed:()=>[]});

def('fyears',{mod:'accounting',title:['Exercices fiscaux','Fiscal years'],single:['Exercice','Fiscal year'],hist:false,
 sub:['Chaque entreprise définit ses propres exercices. Une période clôturée ne se modifie que par une procédure exceptionnelle (réouverture).','Each company defines its own fiscal years. A closed period can only be changed through an exceptional procedure (reopening).'],
 st:{open:['Ouvert','Open','green'],closed:['Clôturé','Closed','gray']},
 fields:[['name','text',['Intitulé','Name'],{req:1,unique:1}],['start','date',['Début','Start'],{req:1}],['end','date',['Fin','End'],{req:1,check:(v,vals)=>vals.start&&v<=vals.start?['Doit suivre la date de début','Must follow start date']:null}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'name',label:['Exercice','Year'],render:r=>`<b>${esc(r.name)}</b>`},{k:'start',label:['Début','Start'],render:r=>fmtDate(r.start)},{k:'end',label:['Fin','End'],render:r=>fmtDate(r.end)},{id:'res',label:['Résultat','Result'],num:true,render:r=>{const x=fyResult(r);return `<b style="color:var(--${x>=0?'green-text':'red-text'})">${money(x)}</b>`}},stc('fyears')],deletable:r=>r.status==='open'&&!curDB().jentries.some(e=>e.date>=r.start&&e.date<=r.end),
 acts:[{id:'close',label:['Clôturer l’exercice','Close year'],perm:'validate',primary:true,when:r=>r.status==='open',confirm:{danger:true,title:['Clôturer cet exercice ?','Close this fiscal year?'],text:['Plus aucune écriture ne pourra être passée sur cette période. Les soldes seront reportés.','No entry can be posted on this period any more. Balances will be carried forward.']},run:(r,db)=>{r.status='closed';r.result=fyResult(r);r.closedAt=nowISO();addHist(r,'Clôturé — résultat '+money(r.result));logAct('Exercice clôturé '+r.name,'accounting');okToast(['Exercice clôturé','Year closed'],r.name+' — '+lb(['résultat reporté','result carried forward'])+' '+money(r.result))}},
  {id:'reopen',label:['Rouvrir (exceptionnel)','Reopen (exceptional)'],perm:'delete',when:r=>r.status==='closed',confirm:{danger:true,typed:'ROUVRIR',title:['Procédure exceptionnelle','Exceptional procedure'],text:['La réouverture d’un exercice clôturé est tracée et réservée aux responsables.','Reopening a closed year is logged and reserved for managers.']},run:r=>{r.status='open';addHist(r,'Rouvert (procédure exceptionnelle)');logAct('Exercice rouvert '+r.name,'accounting');toast('warning',lb(['Exercice rouvert','Year reopened']),r.name)}}],
 seed:()=>{const y=new Date().getFullYear();return [{id:'fy1',name:'Exercice '+(y-1),start:(y-1)+'-01-01',end:(y-1)+'-12-31',status:'closed',result:0},{id:'fy2',name:'Exercice '+y,start:y+'-01-01',end:y+'-12-31',status:'open'}]}});
function fyResult(fy,db){db=db||curDB();const L=allLines(db,periodFilter(fy.start,fy.end));return sum(L.filter(l=>acctType(l.acct)==='income'),l=>l.credit-l.debit)-sum(L.filter(l=>acctType(l.acct)==='expense'),l=>l.debit-l.credit)}

def('currencies',{mod:'settings',title:['Devises','Currencies'],single:['Devise','Currency'],hist:false,
 fields:[['code','select',['Monnaie','Currency'],{req:1,unique:1,opts:()=>curOpts(),onChange:(v,val)=>{if(val){v.name=curName(val,S.lang);v.symbol=curSymbol(val).slice(0,5)}}}],['name','text',['Nom','Name'],{req:1}],['symbol','text',['Symbole','Symbol'],{maxLen:5}],['main','switch',['Devise principale','Main currency'],{ro:1}]],
 cols:[{k:'code',label:['Code','Code'],render:r=>`<b>${esc(r.code)}</b>`},'name','symbol',{k:'main',label:['Rôle','Role'],render:r=>r.main?badge('blue',lb(['Principale','Main'])):badge('gray',lb(['Secondaire','Secondary']))}],deletable:r=>!r.main,
 seed:(db,cx)=>{const main=cx.co.currency;const sec=(cx.co.cur2||[]).filter(c=>c!==main);return [main].concat(sec).map((c,i)=>({id:'cu'+i,code:c,name:curName(c,'fr'),symbol:curSymbol(c).slice(0,5),main:i===0}))}});
def('fxrates',{mod:'accounting',title:['Taux de change','Exchange rates'],single:['Taux de change','Exchange rate'],hist:false,
 sub:['Taux saisis manuellement. Les conversions utilisent les taux historiques enregistrés et affichent le taux appliqué.','Manually entered rates. Conversions use the recorded historical rates and show the applied rate.'],
 fields:[['date','date',['Date d’effet','Effective date'],{req:1,def:today}],['from','ref',['Devise d’origine','From currency'],{req:1,ref:'currencies'}],['to','ref',['Devise cible','To currency'],{req:1,ref:'currencies'}],['rate','number',['Taux','Rate'],{req:1,min:0.000001,dec:4,step:'any',check:(v,vals)=>vals.from&&vals.from===vals.to?['Devises identiques','Same currency']:null}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'from',label:['De','From'],render:r=>esc(refLabel('currencies',r.from))},{k:'to',label:['Vers','To'],render:r=>esc(refLabel('currencies',r.to))},{k:'rate',label:['Taux','Rate'],num:true,render:r=>fmtNum(r.rate,4)}],
 extra:()=>{const db=curDB();const m=db.currencies.find(c=>c.main);const rows=db.currencies.filter(c=>!c.main).map(c=>{const last=db.fxrates.filter(x=>x.from===m.id&&x.to===c.id).sort((a,b)=>b.date.localeCompare(a.date))[0];return last?`<div class="alert info" style="margin-bottom:8px">${ic('info','s')}<div>1 ${esc(m.code)} = <b>${fmtNum(last.rate,4)} ${esc(c.code)}</b> — ${esc(lb(['taux appliqué depuis le','rate applied since']))} ${fmtDate(last.date)}</div></div>`:''}).join('');return rows?`<div style="margin-bottom:12px">${rows}</div>`:''},
 seed:(db,cx)=>{const m=db.currencies.find(c=>c.main);const out=[];PLATFORM.fx.forEach((f,i)=>{if(f.from===m.code||true){const to=db.currencies.find(c=>c.code===f.to);if(to&&!to.main&&f.from===m.code)out.push({id:'fx'+i,date:f.d,from:m.id,to:to.id,rate:f.rate})}});if(!out.length&&db.currencies[1])out.push({id:'fx0',date:dateAgo(20),from:m.id,to:db.currencies[1].id,rate:cx.co.currency==='USD'?0.92:1.1});return out}});
def('taxes',{mod:'accounting',title:['Taxes et TVA','Taxes & VAT'],single:['Taxe','Tax'],fem:true,hist:false,
 fields:[['name','text',['Intitulé','Name'],{req:1}],['rate','pct',['Taux','Rate'],{req:1}],['kind','select',['Nature','Kind'],{opts:[['vat',['TVA / taxe sur ventes','VAT / sales tax']],['other',['Autre taxe','Other tax']]],def:'vat'}],['def','switch',['Taxe par défaut','Default tax'],{}],['active','switch',['Active','Active'],{def:true}]],
 cols:[{k:'name',label:['Taxe','Tax'],render:r=>`<b>${esc(r.name)}</b>`},{k:'rate',label:['Taux','Rate'],num:true,render:r=>fmtPct(r.rate)},{k:'kind',label:['Nature','Kind'],render:r=>esc(lb({vat:['TVA','VAT'],other:['Autre','Other']}[r.kind]))},{k:'def',label:['Défaut','Default'],render:r=>r.def?badge('blue',lb(['Défaut','Default'])):'—'},{id:'c',label:['Perçue (12 mois)','Collected (12 mo.)'],num:true,render:r=>r.def?money(balanceOf('4457')*-1):'—'}],
 seed:(db)=>[{id:'tx0',name:db.settings.fiscal.taxName+' '+db.settings.fiscal.vatRate+' %',rate:db.settings.fiscal.vatRate,kind:'vat',def:true,active:true},{id:'tx1',name:'Taxe exonérée',rate:0,kind:'vat',def:false,active:true},{id:'tx2',name:'Taxe réduite',rate:8,kind:'vat',def:false,active:true}]});
def('expenses',{mod:'accounting',title:['Dépenses','Expenses'],single:['Dépense','Expense'],fem:true,num:'DEP',
 st:{pending:['À valider','Pending','orange'],approved:['Validée','Approved','blue'],paid:['Payée','Paid','green'],refused:['Refusée','Refused','red']},
 fields:[F_DATE,['cat','select',['Catégorie','Category'],{req:1,opts:[['613',['Loyer','Rent']],['605',['Eau et électricité','Utilities']],['626',['Internet et télécom','Internet & phone']],['625',['Transport','Transport']],['606',['Fournitures','Supplies']],['615',['Entretien','Maintenance']]],def:'606'}],['label','text',['Libellé','Label'],{req:1,minLen:3,full:1}],['amount','money',['Montant','Amount'],{req:1,min:0.01}],['method','select',['Moyen de paiement','Payment method'],{req:1,opts:PAY_METHODS,def:'cash'}],['supplier','ref',['Fournisseur (facultatif)','Supplier (optional)'],{ref:'suppliers'}],['project','ref',['Projet (facultatif)','Project (optional)'],{ref:'projects'}],['receipt','file',['Justificatif','Receipt'],{accept:'pdf,jpg,jpeg,png,webp'}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'label',label:['Libellé','Label']},{k:'cat',label:['Catégorie','Category'],render:r=>esc(acctName(r.cat))},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)},stc('expenses')],filters:['status','cat'],editable:r=>r.status==='pending',deletable:r=>r.status==='pending',
 kpis:db=>{const m=mKey(today());const ex=db.expenses.filter(e=>e.status!=='refused');return [{k:['Dépenses du mois','This month'],v:money(sum(ex.filter(e=>mKey(e.date)===m),e=>e.amount))},{k:['À valider','To approve'],v:db.expenses.filter(e=>e.status==='pending').length},{k:['Total 12 mois','12-month total'],v:money(sum(ex,e=>e.amount))},{k:['Moyenne mensuelle','Monthly average'],v:money(sum(ex,e=>e.amount)/12)}]},
 acts:[{id:'ok',label:['Valider et payer','Approve & pay'],perm:'validate',primary:true,when:r=>r.status==='pending',run:(r,db)=>{r.status='paid';postJE(db,{date:r.date,journal:pmJournal(r.method),label:r.label,ref:r.number,lines:[[r.cat,r.amount,0],[pmAcct(r.method),0,r.amount]]});addHist(r,'Validée et payée');okToast(['Dépense payée','Expense paid'],money(r.amount))}},{id:'no',label:['Refuser','Refuse'],perm:'validate',when:r=>r.status==='pending',run:r=>{r.status='refused';toast('warning',lb(['Dépense refusée','Expense refused']),r.number)}}],
 seed:(db,cx)=>{const out=[];[['613','Loyer du local',220],['605','Électricité',45],['626','Internet et téléphone',18],['625','Transport marchandises',25],['606','Fournitures de bureau',15],['615','Entretien du matériel',15]].forEach((x,i)=>monthsBack(10).forEach((m,j)=>{if(x[0]==='606'&&j%2)return;if(x[0]==='615'&&j%3)return;out.push({id:'ex'+i+'_'+j,number:'DEP-'+m.slice(0,4)+'-'+String(out.length+1).padStart(4,'0'),date:m+'-'+String(rint(2,26)).padStart(2,'0'),cat:x[0],label:x[1],amount:sprice(cx,x[2]*(0.9+rnd()*0.25)),method:x[0]==='613'?'bank':pick(['cash','mobile','bank']),status:'paid',createdAt:m+'-02',hist:[]})}));out.push({id:'exp0',number:'DEP-NEW-1',date:dateAgo(1),cat:'625',label:'Course de livraison urgente',amount:sprice(cx,14),method:'cash',status:'pending',hist:[]});return out}});
def('budgets',{mod:'accounting',title:['Budgets','Budgets'],single:['Budget','Budget'],hist:false,
 fields:[['cat','select',['Catégorie de dépense','Expense category'],{req:1,opts:[['613',['Loyer','Rent']],['605',['Eau et électricité','Utilities']],['626',['Internet et télécom','Internet & phone']],['625',['Transport','Transport']],['606',['Fournitures','Supplies']],['615',['Entretien','Maintenance']]]}],['month','text',['Mois (AAAA-MM)','Month (YYYY-MM)'],{req:1,pattern:/^\d{4}-(0[1-9]|1[0-2])$/,patternMsg:['Format AAAA-MM','Format YYYY-MM'],def:()=>mKey(today())}],['amount','money',['Budget alloué','Allocated budget'],{req:1,min:1}]],
 cols:[{k:'cat',label:['Catégorie','Category'],render:r=>`<b>${esc(acctName(r.cat))}</b>`},{k:'month',label:['Mois','Month'],render:r=>mLabel(r.month)},{k:'amount',label:['Budget','Budget'],num:true,render:r=>money(r.amount)},{id:'spent',label:['Dépensé','Spent'],num:true,render:r=>money(budSpent(r)),sortv:r=>budSpent(r)},{id:'p',label:['Consommation','Usage'],sortv:r=>budSpent(r)/r.amount,render:r=>{const p=Math.round(100*budSpent(r)/r.amount);return `<div class="row" style="min-width:140px"><div class="prog ${p>100?'bad':p>85?'warn':'ok'}" style="flex:1"><i style="width:${Math.min(100,p)}%"></i></div><b class="xs">${p} %</b></div>`}}],
 seed:(db,cx)=>{const out=[];[['613',240],['605',50],['626',20],['625',30],['606',18]].forEach((x,i)=>monthsBack(3).forEach((m,j)=>out.push({id:'bu'+i+j,cat:x[0],month:m,amount:sprice(cx,x[1])})));return out}});
const budSpent=b=>sum(store('expenses').filter(e=>e.cat===b.cat&&mKey(e.date)===b.month&&e.status!=='refused'),e=>e.amount);
function assetCalc(a){const yrs=Math.max(0,(new Date(today())-new Date(a.acquired))/(365.25*864e5));const base=a.cost-(a.residual||0);const annual=base/a.life;const acc=Math.min(base,annual*yrs);return {annual,acc,nbv:a.cost-acc}}
def('assets',{mod:'accounting',title:['Immobilisations','Fixed assets'],single:['Immobilisation','Asset'],fem:true,num:'IMM',
 fields:[['name','text',['Désignation','Name'],{req:1,minLen:3}],['kind','select',['Catégorie','Category'],{req:1,opts:[['211',['Matériel','Equipment']],['218',['Mobilier','Furniture']]],def:'211'}],['acquired','date',['Date d’acquisition','Acquired on'],{req:1,def:today}],['cost','money',['Valeur d’acquisition','Cost'],{req:1,min:1}],['life','number',['Durée d’amortissement (années)','Depreciation life (years)'],{req:1,min:1,def:5}],['residual','money',['Valeur résiduelle','Residual value'],{min:0,def:0}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},'name',{k:'acquired',label:['Acquisition','Acquired'],render:r=>fmtDate(r.acquired)},{k:'cost',label:['Valeur','Cost'],num:true,render:r=>money(r.cost)},{id:'acc',label:['Amortissements','Accumulated'],num:true,render:r=>money(assetCalc(r).acc),sortv:r=>assetCalc(r).acc},{id:'nbv',label:['Valeur nette','Net book value'],num:true,render:r=>`<b>${money(assetCalc(r).nbv)}</b>`,sortv:r=>assetCalc(r).nbv}],
 related:r=>{const c=assetCalc(r);const rows=[];for(let i=0;i<r.life;i++){const y=+r.acquired.slice(0,4)+i;rows.push(`<tr><td>${y}</td><td class="num">${money(c.annual)}</td><td class="num">${money(Math.min(c.annual*(i+1),r.cost-(r.residual||0)))}</td><td class="num">${money(Math.max(r.cost-c.annual*(i+1),r.residual||0))}</td></tr>`)}return `<h3 style="margin:14px 0 6px">${esc(lb(['Tableau d’amortissement linéaire','Straight-line schedule']))}</h3><div class="tbl-wrap card"><table class="tbl"><thead><tr><th>${esc(lb(['Année','Year']))}</th><th class="num">${esc(lb(['Dotation','Charge']))}</th><th class="num">${esc(lb(['Cumul','Cumulative']))}</th><th class="num">${esc(lb(['Valeur nette','Net value']))}</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`},
 seed:(db,cx)=>[['Ordinateur de caisse','211',480,3,'-300'],['Imprimante de tickets','211',160,3,'-200'],['Mobilier de présentation','218',950,8,'-500'],['Congélateur vitrine','211',720,6,'-420']].map((x,i)=>({id:'as'+i,number:'IMM-'+(100+i),name:x[0],kind:x[1],acquired:dateAgo(-x[4]),cost:sprice(cx,x[2]),life:x[3],residual:0,hist:[]}))});
alias('depreciation','assets',{title:['Amortissements','Depreciation'],single:['Amortissement','Depreciation'],ro:true,noNew:true,noDel:true,sub:['Dotations calculées en mode linéaire à la date du jour.','Straight-line charges computed as of today.'],
 cols:[{k:'name',label:['Immobilisation','Asset'],render:r=>`<b>${esc(r.name)}</b>`},{k:'life',label:['Durée','Life'],render:r=>r.life+' '+lb(['ans','yrs'])},{id:'annual',label:['Dotation annuelle','Annual charge'],num:true,render:r=>money(assetCalc(r).annual)},{id:'acc',label:['Cumul','Accumulated'],num:true,render:r=>money(assetCalc(r).acc)},{id:'nbv',label:['Valeur nette','Net value'],num:true,render:r=>money(assetCalc(r).nbv)}]});

/* ---------- RH ---------- */
def('departments',{mod:'hr',title:['Départements','Departments'],single:['Département','Department'],hist:false,
 fields:[['name','text',['Nom','Name'],{req:1,unique:1}],['head','text',['Responsable','Head']]],
 cols:[{k:'name',label:['Département','Department'],render:r=>`<b>${esc(r.name)}</b>`},'head',{id:'n',label:['Employés','Employees'],num:true,render:r=>store('employees').filter(e=>e.dept===r.id).length}],deletable:r=>!store('employees').some(e=>e.dept===r.id),
 seed:()=>[['Direction','P. Mbuyi'],['Ventes et caisse','S. Mbuyi'],['Logistique et stock','J. Tshibanda'],['Administration','G. Ilunga']].map((x,i)=>({id:'dp'+i,name:x[0],head:x[1]}))});
def('positions',{mod:'hr',title:['Fonctions','Positions'],single:['Fonction','Position'],fem:true,hist:false,
 fields:[['name','text',['Intitulé de la fonction','Job title'],{req:1,unique:1}],['dept','ref',['Département','Department'],{ref:'departments'}],['base','money',['Salaire de base indicatif','Indicative base salary'],{min:0}]],
 cols:[{k:'name',label:['Fonction','Position'],render:r=>`<b>${esc(r.name)}</b>`},{k:'dept',label:['Département','Department'],render:r=>esc(refLabel('departments',r.dept))},{k:'base',label:['Salaire indicatif','Indicative salary'],num:true,render:r=>money(r.base)}],deletable:r=>!store('employees').some(e=>e.position===r.id),
 seed:(db,cx)=>[['Directeur',0,1200],['Responsable boutique',1,600],['Caissier(ère)',1,280],['Vendeur(se)',1,300],['Magasinier',2,320],['Livreur',2,260],['Comptable',3,520]].map((x,i)=>({id:'po'+i,name:x[0],dept:db.departments[x[1]].id,base:sprice(cx,x[2])}))});
const EMP_ST={active:['Actif','Active','green'],leave:['En congé','On leave','blue'],ended:['Sorti','Left','gray']};
def('employees',{mod:'hr',title:['Dossiers des employés','Employee records'],single:['Employé','Employee'],num:'EMP',st:EMP_ST,
 fields:[['name','text',['Nom complet','Full name'],{req:1,minLen:3,unique:1}],['dept','ref',['Département','Department'],{req:1,ref:'departments'}],['position','ref',['Fonction','Position'],{req:1,ref:'positions'}],['hired','date',['Date d’embauche','Hire date'],{req:1,def:today}],['phone','tel',['Téléphone','Phone'],{req:1}],['email','email',['E-mail (identifiant de connexion de l’agent)','E-mail (agent sign-in)'],{req:1,unique:1}],['salary','money',['Salaire de base mensuel (fixe)','Monthly base salary (fixed)'],{req:1,min:1}],['dailyBonus','money',['Prime journalière','Daily bonus'],{min:0,def:0,hint:['Montant gagné par jour de présence à l’heure. Réduit de moitié en cas de retard, nul en cas d’absence, de congé ou de maladie. Payé avec les primes, le 15 du mois.','Earned per day of on-time attendance. Halved when late, nil when absent, on leave or sick. Paid with the bonuses, on the 15th.']}],['contract','select',['Type de contrat','Contract type'],{req:1,opts:[['cdi','CDI'],['cdd','CDD'],['intern',['Stage','Internship']],['daily',['Journalier','Day labourer']]],def:'cdi'}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'name',label:['Employé','Employee'],render:r=>`<div class="row"><span class="avatar">${esc(initials(r.name))}</span><div><b>${esc(r.name)}</b><div class="xs muted">${esc(r.number)}</div></div></div>`,sortv:r=>r.name},{k:'dept',label:['Département','Department'],render:r=>esc(refLabel('departments',r.dept))},{k:'position',label:['Fonction','Position'],render:r=>esc(refLabel('positions',r.position))},{k:'hired',label:['Embauche','Hired'],render:r=>fmtDate(r.hired)},{k:'salary',label:['Salaire','Salary'],num:true,render:r=>money(r.salary)},{k:'status',label:['Statut','Status'],render:r=>statusBadge('employees',r.status)},{id:'app',label:['Accès','Access'],render:(r,db)=>empHasApp(db,r)?badge('blue',lb(['Application','Application'])):badge('gray',lb(['Pointage seul','Attendance only']))},{id:'code',label:['Code d’accès','Access code'],render:r=>codeCell(r)}],filters:['dept','status','contract'],
 kpis:db=>[{k:['Effectif actif','Active staff'],v:db.employees.filter(e=>e.status==='active').length},{k:['Masse salariale mensuelle','Monthly payroll'],v:money(sum(db.employees.filter(e=>e.status!=='ended'),e=>e.salary))},{k:['En congé','On leave'],v:db.employees.filter(e=>e.status==='leave').length},{k:['Départements','Departments'],v:db.departments.length}],
 afterSave:(rec,mode,db)=>{if(mode==='create'){rec.accessCode=newAccessCode(db.cid||S.companyId+':'+rec.id,Math.random());toast('info',lb(['Code d’accès généré','Access code generated']),rec.name+' : '+rec.accessCode,9000);db.contracts.unshift({id:uid('ct'),number:'CT-'+(100+db.contracts.length),emp:rec.id,type:rec.contract,start:rec.hired,end:rec.contract==='cdi'?'':addD(rec.hired,365),salary:rec.salary,status:'active',hist:[]})}},
 related:r=>empPayHtml(r)+`<div class="alert info" style="margin-top:14px">${ic('key','s')}<div>${esc(lb(['Code d’accès de l’agent : ','Agent access code: ']))}<b><code>${esc(r.accessCode||'—')}</code></b><div class="xs muted">${esc(lb(['À communiquer à l’agent. Il se connecte avec son e-mail et ce code, dans l’espace entreprise, et n’a accès qu’à la présence.','Give it to the agent. They sign in with their e-mail and this code, in the company space, and only see attendance.']))}</div></div></div>`,
 acts:[{id:'regen',label:['Régénérer le code d’accès','Regenerate access code'],perm:'edit',icon:'key',confirm:{title:['Régénérer le code d’accès ?','Regenerate the access code?'],text:['L’ancien code ne fonctionnera plus. Communiquez le nouveau à l’agent.','The old code will stop working. Give the new one to the agent.']},run:(r,db)=>{r.accessCode=newAccessCode(S.companyId+':'+r.id,Math.random());addHist(r,'Code d’accès régénéré');logAct('Code d’accès régénéré : '+r.name,'hr');toast('success',lb(['Nouveau code d’accès','New access code']),r.name+' : '+r.accessCode,9000)}},
  {id:'appacc',label:['Donner un accès à l’application','Grant application access'],perm:'edit',icon:'users',when:(r,db)=>r.status!=='ended'&&!empHasApp(curDB(),r),run:(r)=>{
    if(!can('settings','create')){toast('error',lb(['Opération refusée','Operation refused']),lb(['Seul un administrateur peut créer des comptes utilisateurs.','Only an administrator can create user accounts.']));return false}
    if(quotaFull()){toast('error',lb(['Quota atteint','Quota reached']),quotaMsg());return false}
    openMini({title:['Accès à l’application','Application access'],submitLabel:['Accorder l’accès','Grant access'],note:['Cet agent comptera dans le quota d’utilisateurs de votre abonnement. Le rôle décide des fonctionnalités visibles.','This agent will count in your subscription’s user quota. The role decides which features they see.'],fields:[['role','ref',['Rôle','Role'],{req:1,ref:'roles'}],['rolePreview','html',['Fonctionnalités accordées par ce rôle','Features granted by this role'],{render:v=>rolePreviewHtml(v.role)}]],
     onSubmit:v=>{const db=curDB();if(quotaFull()){toast('error',lb(['Quota atteint','Quota reached']),quotaMsg());return false}db.members.unshift({id:uid('m'),empId:r.id,name:r.name,email:r.email,phone:r.phone,role:v.role,status:'active',last:'',hist:[]});logAct('Accès application accordé : '+r.name,'settings');toast('success',lb(['Accès accordé','Access granted']),r.name+' · '+refLabel('roles',v.role))}});return false}}],
 seed:(db,cx)=>{const P=db.positions;return Array.from({length:9},(_,i)=>{const n=i===0?'Patrick Mbuyi':person(cx);const pos=P[i<1?0:i<2?1:2+((i-2)%5)];return {id:'em'+i,number:'EMP-'+(100+i),name:n,dept:pos.dept,position:pos.id,hired:dateAgo(rint(90,1500)),phone:phoneOf(cx),email:slug(n)+'@exemple.cd',salary:pos.base*(0.9+rnd()*0.3),contract:i<7?'cdi':'cdd',status:i===5?'leave':'active',hist:[]}}).map(e=>(e.salary=cx.sc>1?Math.round(e.salary*0.35/500)*500:r2(e.salary*0.35),e.dailyBonus=sprice(cx,3),e)).map((e,i,all)=>{const used=usedCodes();all.slice(0,i).forEach(x=>used.add(x.accessCode));e.accessCode=newAccessCode(cx.co.id+':'+e.id,'',used);return e})}});
def('contracts',{mod:'hr',title:['Contrats','Contracts'],single:['Contrat','Contract'],num:'CT',
 st:{active:['En cours','Active','green'],ended:['Terminé','Ended','gray']},
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],['type','select',['Type','Type'],{req:1,opts:[['cdi','CDI'],['cdd','CDD'],['intern',['Stage','Internship']],['daily',['Journalier','Day labourer']]],def:'cdi'}],['start','date',['Début','Start'],{req:1,def:today}],['end','date',['Fin','End'],{showIf:v=>v.type!=='cdi',req:1,check:(v,vals)=>vals.start&&v<=vals.start?['Doit suivre le début','Must follow start']:null}],['salary','money',['Salaire','Salary'],{req:1,min:1}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'emp',label:['Employé','Employee'],render:r=>esc(refLabel('employees',r.emp))},{k:'type',label:['Type','Type'],render:r=>esc(String(r.type).toUpperCase())},{k:'start',label:['Début','Start'],render:r=>fmtDate(r.start)},{k:'end',label:['Fin','End'],render:r=>r.end?fmtDate(r.end):lb(['Indéterminée','Open-ended'])},{k:'salary',label:['Salaire','Salary'],num:true,render:r=>money(r.salary)},stc('contracts')],filters:['status'],
 seed:(db)=>db.employees.map((e,i)=>({id:'ct'+i,number:'CT-'+(100+i),emp:e.id,type:e.contract,start:e.hired,end:e.contract==='cdi'?'':addD(dateAgo(-rint(30,300)),0),salary:e.salary,status:'active',hist:[]}))});
const ATT_ST={present:['Présent','Present','green'],late:['Retard','Late','orange'],absent:['Absent','Absent','red'],leave:['Congé','Leave','blue'],sick:['Malade','Sick','gray']};
def('attendance',{mod:'hr',title:['Présences et pointage','Attendance'],single:['Présence','Attendance'],fem:true,hist:false,st:ATT_ST,
 fields:[F_DATE,['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],['status','status',['Statut','Status'],{req:1,def:'present'}],['in','time',['Arrivée','In'],{showIf:v=>['present','late'].includes(v.status)}],['out','time',['Départ','Out'],{showIf:v=>['present','late'].includes(v.status)}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'in',label:['Arrivée','In'],render:r=>esc(r.in||'—')},{k:'out',label:['Départ','Out'],render:r=>esc(r.out||'—')+(r.earlySec>0?' '+badge('orange',lb(['anticipé','early'])):'')},{id:'src',label:['Source','Source'],render:r=>r.src==='qr'?badge('blue','QR'):lb(['Saisie','Manual'])},{id:'h',label:['Heures','Hours'],num:true,render:r=>r.in&&r.out?fmtNum((toMin(r.out)-toMin(r.in))/60,1):'—'},{k:'status',label:['Statut','Status'],render:r=>statusBadge('attendance',r.status)}],filters:['status','emp'],
 kpis:db=>{const w=db.attendance.filter(a=>diffD(today(),a.date)<=14);return [{k:['Taux de présence (14 j)','Attendance rate (14 d)'],v:fmtPct(100*w.filter(a=>['present','late'].includes(a.status)).length/Math.max(1,w.length))},{k:['Retards','Lates'],v:w.filter(a=>a.status==='late').length},{k:['Absences','Absences'],v:w.filter(a=>a.status==='absent').length,tone:'dn'},{k:['Enregistrements','Records'],v:db.attendance.length}]},
 toolbar:()=>`<button class="btn" data-act="go" data-r="hr-qr">${ic('qr','s')} ${esc(lb(['Pointage par QR code','QR check-in']))}</button>`,
 afterSave:(rec)=>{if(rec.status==='late'&&rec.in){const ls=Math.max(0,tsec(rec.in)-tsec(attCfg().arriveAt));rec.lateSec=ls;rec.lateMin=Math.floor(ls/60)}},
 seed:(db)=>{const out=[];let d=0;const emp=db.employees.filter(e=>e.status!=='ended');for(let k=1;k<75;k++){const date=dateAgo(k);const wd=new Date(date+'T12:00:00').getDay();if(wd===0||wd===6)continue;emp.forEach((e,i)=>{const x=rnd();const st=e.status==='leave'?'leave':x<0.05?'absent':x<0.08?'sick':x<0.2?'late':'present';const inn=st==='late'?'08:'+String(rint(12,55)).padStart(2,'0'):'07:'+String(rint(40,59)).padStart(2,'0');out.push({id:'at'+(d++),date,emp:e.id,status:st,in:st==='present'||st==='late'?inn:'',out:st==='present'||st==='late'?'17:'+String(rint(0,40)).padStart(2,'0'):'',lateMin:st==='late'?toMin(inn)-480:0})})}return out}});
const toMin=t=>{const x=String(t||'0:0').split(':');return (+x[0])*60+(+x[1]||0)};
alias('lates','attendance',{title:['Retards','Lates'],single:['Retard','Late arrival'],base:r=>r.status==='late',defaults:()=>({status:'late'}),kpis:null,toolbar:null,cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'in',label:['Arrivée','Arrived']},{id:'lateDur',label:['Retard','Delay'],num:true,sortv:r=>r.lateSec!=null?r.lateSec:(r.lateMin||0)*60,render:r=>durTxt(r.lateSec!=null?r.lateSec:(r.lateMin||0)*60)}],filters:['emp']});
alias('absences','attendance',{title:['Absences','Absences'],single:['Absence','Absence'],base:r=>r.status==='absent',defaults:()=>({status:'absent'}),kpis:null,toolbar:null,cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'status',label:['Statut','Status'],render:r=>statusBadge('absences',r.status)}],filters:['emp']});
def('leaves',{mod:'hr',title:['Congés','Leave'],single:['Demande de congé','Leave request'],num:'CG',
 st:{pending:['En attente','Pending','orange'],approved:['Approuvé','Approved','green'],rejected:['Refusé','Rejected','red']},
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],['type','select',['Type de congé','Leave type'],{req:1,opts:[['annual',['Annuel','Annual']],['sick',['Maladie','Sick']],['unpaid',['Sans solde','Unpaid']],['maternity',['Maternité/paternité','Parental']]],def:'annual'}],['start','date',['Du','From'],{req:1,def:today}],['end','date',['Au','To'],{req:1,def:today,check:(v,vals)=>vals.start&&v<vals.start?['Avant la date de début','Before start']:null}],['reason','textarea',['Motif','Reason'],{}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'emp',label:['Employé','Employee'],render:r=>esc(refLabel('employees',r.emp))},{k:'type',label:['Type','Type'],render:r=>esc(lb({annual:['Annuel','Annual'],sick:['Maladie','Sick'],unpaid:['Sans solde','Unpaid'],maternity:['Parental','Parental']}[r.type]))},{k:'start',label:['Période','Period'],render:r=>fmtDate(r.start)+' → '+fmtDate(r.end)},{id:'d',label:['Jours','Days'],num:true,render:r=>diffD(r.end,r.start)+1},stc('leaves')],filters:['status','type'],editable:r=>r.status==='pending',deletable:r=>r.status==='pending',
 acts:[{id:'ok',label:['Approuver','Approve'],perm:'validate',primary:true,when:r=>r.status==='pending',run:r=>{r.status='approved';okToast(['Congé approuvé','Leave approved'],r.number)}},{id:'no',label:['Refuser','Reject'],perm:'validate',when:r=>r.status==='pending',run:r=>{r.status='rejected'}}],
 seed:(db)=>[['annual',12,5,'approved'],['sick',-3,2,'approved'],['annual',20,7,'pending'],['unpaid',30,3,'pending']].map((x,i)=>({id:'lv'+i,number:'CG-'+(100+i),emp:db.employees[(i*2+1)%db.employees.length].id,type:x[0],start:addD(today(),x[1]),end:addD(today(),x[1]+x[2]-1),reason:'',status:x[3],hist:[]}))});
def('schedules',{mod:'hr',title:['Horaires de travail','Work schedules'],single:['Horaire','Schedule'],hist:false,
 fields:[['name','text',['Nom de l’équipe','Team name'],{req:1}],['days','multi',['Jours travaillés','Working days'],{req:1,opts:[['1',['Lun','Mon']],['2',['Mar','Tue']],['3',['Mer','Wed']],['4',['Jeu','Thu']],['5',['Ven','Fri']],['6',['Sam','Sat']],['0',['Dim','Sun']]]}],['start','time',['Début','Start'],{req:1,def:'08:00'}],['end','time',['Fin','End'],{req:1,def:'17:00',check:(v,vals)=>vals.start&&v<=vals.start?['Doit suivre le début','Must follow start']:null}]],
 cols:[{k:'name',label:['Équipe','Team'],render:r=>`<b>${esc(r.name)}</b>`},{k:'days',label:['Jours','Days'],render:r=>esc((r.days||[]).map(d=>lb({1:['Lun','Mon'],2:['Mar','Tue'],3:['Mer','Wed'],4:['Jeu','Thu'],5:['Ven','Fri'],6:['Sam','Sat'],0:['Dim','Sun']}[d])).join(', '))},{k:'start',label:['Début','Start']},{k:'end',label:['Fin','End']}],
 seed:()=>[['Équipe du matin',['1','2','3','4','5','6'],'08:00','17:00'],['Équipe de vente',['1','2','3','4','5'],'09:00','18:00'],['Logistique',['1','2','3','4','5','6'],'07:00','16:00']].map((x,i)=>({id:'sh'+i,name:x[0],days:x[1],start:x[2],end:x[3]}))});
const hm=h=>{const m=Math.round((+h||0)*60);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
def('overtime',{mod:'hr',title:['Heures supplémentaires','Overtime'],single:['Heures supplémentaires','Overtime'],hist:false,fem:true,printDate:'date',
 sub:['Les heures après l’heure de départ sont comptées automatiquement au scan du QR de départ, à la valeur horaire fixée dans « Heures et QR de présence ». Elles sont payées avec la prime, le 15 du mois.','Hours after the departure time are counted automatically when the departure QR is scanned, at the hourly value set in “Attendance hours & QR”. They are paid with the bonus on the 15th.'],
 st:{pending:['À valider','Pending','orange'],approved:['Comptées','Counted','green'],rejected:['Annulées','Cancelled','red']},
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],F_DATE,['hours','number',['Heures','Hours'],{req:1,min:0.01,max:24,dec:2,step:'0.25'}],['rate','money',['Valeur d’une heure','Value of one hour'],{req:1,min:0,def:()=>attCfg().otRate}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'emp',label:['Employé','Employee'],render:r=>esc(refLabel('employees',r.emp))},{k:'hours',label:['Durée','Duration'],num:true,render:r=>hm(r.hours)},{k:'rate',label:['Valeur/heure','Value/hour'],num:true,render:r=>money(r.rate)},{id:'amt',label:['Montant','Amount'],num:true,render:r=>`<b>${money(r2(r.hours*r.rate))}</b>`},{id:'src',label:['Source','Source'],render:r=>r.src==='qr'?badge('blue','QR'):lb(['Saisie','Manual'])},{id:'pd',label:['Prime','Bonus'],render:r=>r.paidIn?badge('green',lb(['Payée','Paid'])):r.status==='approved'?badge('gray',lb(['À payer','To pay'])):''},stc('overtime')],filters:['status','emp'],editable:r=>r.status==='pending'&&!r.paidIn,
 kpis:db=>{const m=mKey(today()),mo=db.overtime.filter(o=>mKey(o.date)===m&&o.status==='approved');return [{k:['Ce mois-ci','This month'],v:hm(sum(mo,o=>o.hours))},{k:['Montant ce mois-ci','Amount this month'],v:money(sum(mo,o=>o.hours*o.rate))},{k:['À valider','Pending'],v:db.overtime.filter(o=>o.status==='pending').length},{k:['Valeur d’une heure','Hourly value'],v:money(attCfg(db).otRate)}]},
 acts:[{id:'ok',label:['Valider','Approve'],perm:'validate',primary:true,when:r=>r.status==='pending',run:r=>{r.status='approved';okToast(['Heures comptées','Overtime counted'],hm(r.hours))}},{id:'no',label:['Refuser','Reject'],perm:'validate',when:r=>r.status==='pending',run:r=>{r.status='rejected'}},{id:'cx',label:['Annuler ces heures','Cancel these hours'],perm:'validate',when:r=>r.status==='approved'&&!r.paidIn,confirm:{title:['Annuler ces heures ?','Cancel these hours?'],text:['Elles ne seront plus ajoutées à la prime de l’employé.','They will no longer be added to the employee’s bonus.']},run:r=>{r.status='rejected';okToast(['Heures annulées','Overtime cancelled'])}}],
 seed:(db)=>db.employees.slice(2,7).map((e,i)=>({id:'ov'+i,emp:e.id,date:dateAgo(rint(3,55)),hours:[1.5,2,0.5,3,1][i],rate:attCfg(db).otRate,src:i%2?'qr':'manual',status:i===3?'pending':'approved'}))});
def('payitems',{mod:'hr',title:['Éléments de paie','Pay items'],single:['Élément de paie','Pay item'],hist:false,
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],['kind','select',['Nature','Kind'],{req:1,opts:[['bonus',['Prime saisie','Entered bonus']],['deduction',['Retenue','Deduction']]],def:'bonus'}],['label','text',['Libellé','Label'],{req:1,minLen:3}],['amount','money',['Montant','Amount'],{req:1,min:0.01}],['month','text',['Mois de la prime ou de la retenue (AAAA-MM)','Month (YYYY-MM)'],{req:1,pattern:/^\d{4}-(0[1-9]|1[0-2])$/,patternMsg:['Format AAAA-MM','Format YYYY-MM'],def:()=>mKey(today())}]],
 cols:[{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'kind',label:['Nature','Kind'],render:r=>badge(r.kind==='deduction'?'red':r.kind==='bonus'?'green':'blue',lb({bonus:['Prime','Bonus'],benefit:['Avantage','Benefit'],deduction:['Retenue','Deduction']}[r.kind]))},'label',{k:'month',label:['Mois','Month'],render:r=>mLabel(r.month)},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)}],filters:['kind'],
 seed:(db,cx)=>{const m=mKey(today());const pm=monthsBack(2)[0];return [[2,'bonus','Prime de performance',40,m],[3,'bonus','Prime de rendement',25,m],[2,'bonus','Prime de performance',30,pm],[6,'deduction','Retenue pour casse',10,m]].map((x,i)=>({id:'pi'+i,emp:db.employees[x[0]].id,kind:x[1],label:x[2],amount:sprice(cx,x[3]),month:x[4]}))}});
const payAlias=(key,title,single,kind)=>alias(key,'payitems',{title,single,base:r=>r.kind===kind,defaults:()=>({kind}),filters:[]});
payAlias('bonuses',['Primes saisies par les responsables','Bonuses entered by managers'],['Prime saisie','Entered bonus'],'bonus');
def('benefits',{mod:'hr',title:['Avantages des employés','Employee benefits'],single:['Avantage','Benefit'],hist:false,
 sub:['Avantages mensuels fixes (logement, soins médicaux, transport…). Chaque avantage s’ajoute au salaire de base pour donner le salaire brut et apparaît sur le bulletin de paie.','Fixed monthly benefits (housing, medical care, transport…). Each benefit is added to the base salary to give gross pay and shows on the payslip.'],
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],['label','text',['Avantage','Benefit'],{req:1,minLen:3,hint:['Exemples : Logement, Soins médicaux, Transport','Examples: Housing, Medical care, Transport']}],['amount','money',['Montant mensuel','Monthly amount'],{req:1,min:0.01}],['active','switch',['Actif','Active'],{def:true}]],
 cols:[{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'label',label:['Avantage','Benefit']},{k:'amount',label:['Montant mensuel','Monthly amount'],num:true,render:r=>money(r.amount)},{k:'active',label:['État','State'],render:r=>r.active===false?badge('gray',lb(['Arrêté','Stopped'])):badge('green',lb(['Actif','Active']))}],filters:['emp'],sort:(a,b)=>String(refLabel('employees',a.emp)).localeCompare(refLabel('employees',b.emp)),
 kpis:db=>[{k:['Avantages actifs','Active benefits'],v:db.benefits.filter(b=>b.active!==false).length},{k:['Total mensuel','Monthly total'],v:money(sum(db.benefits.filter(b=>b.active!==false),b=>b.amount))}],
 seed:(db,cx)=>{const out=[];db.employees.forEach((e,i)=>{if(i===0)return;out.push({id:'bn'+i+'a',emp:e.id,label:'Transport',amount:sprice(cx,10),active:true});if(i%2===0)out.push({id:'bn'+i+'b',emp:e.id,label:'Logement',amount:sprice(cx,i===2?25:5),active:true});if(i%3===0)out.push({id:'bn'+i+'c',emp:e.id,label:'Soins médicaux',amount:sprice(cx,10),active:true})});return out}});
payAlias('deductions',['Retenues','Deductions'],['Retenue','Deduction'],'deduction');
def('primehist',{mod:'hr',title:['Historique des primes','Bonus history'],single:['Prime payée','Bonus paid'],ro:true,noDel:true,hist:false,num:'PRM',printDate:'paidAt',
 sub:['Chaque ligne est une prime payée à un employé pour un mois : prime journalière (selon les heures d’arrivée), heures supplémentaires et primes saisies par les responsables.','Each line is a bonus paid to an employee for a month: daily bonus (based on arrival times), overtime and bonuses entered by managers.'],
 fields:[['emp','ref',['Employé','Employee'],{ref:'employees'}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'emp',label:['Employé','Employee'],render:r=>esc(refLabel('employees',r.emp))},{k:'month',label:['Prime du mois','Bonus for'],render:r=>mLabel(r.month)},{id:'days',label:['Jours (entiers / moitié)','Days (full / half)'],render:r=>r.full+' / '+r.half},{k:'dailyAmt',label:['Prime journalière','Daily bonus'],num:true,render:r=>money(r.dailyAmt)},{id:'ot',label:['Heures sup.','Overtime'],num:true,render:r=>hm(r.otH)+' · '+money(r.otAmt)},{k:'manual',label:['Primes saisies','Entered'],num:true,render:r=>money(r.manual)},{k:'total',label:['Total payé','Total paid'],num:true,render:r=>`<b>${money(r.total)}</b>`},{k:'paidAt',label:['Payée le','Paid on'],render:r=>fmtDate(r.paidAt)},{k:'by',label:['Payée par','Paid by'],cls:'hide-s'}],filters:['emp'],sort:(a,b)=>String(b.paidAt).localeCompare(a.paidAt)||String(a.number).localeCompare(b.number),
 kpis:db=>{const m=monthsBack(2)[0],pm=db.primehist.filter(x=>x.month===m);return [{k:['Primes payées (total)','Bonuses paid (total)'],v:db.primehist.length},{k:['Montant du dernier mois payé','Latest month paid'],v:money(sum(pm,x=>x.total))},{k:['Dont heures supplémentaires','Of which overtime'],v:money(sum(pm,x=>x.otAmt))},{k:['Dernier paiement','Last payment'],v:db.primehist[0]?fmtDate(db.primehist[0].paidAt):'—'}]},
 acts:[{id:'slip',label:['Fiche de prime','Bonus slip'],icon:'file',primary:true,perm:'view',run:r=>{showPrimeSlip(r.id);return false}}],
 seed:(db,cx)=>seedPrimes(db,cx)});
def('salaryadv',{mod:'hr',title:['Avances sur salaire','Salary advances'],single:['Avance sur salaire','Salary advance'],fem:true,hist:false,
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],F_DATE,['amount','money',['Montant','Amount'],{req:1,min:0.01,check:(v,vals)=>{const e=getRec('employees',vals.emp);return e&&v>e.salary?['Dépasse le salaire mensuel','Exceeds monthly salary']:null}}],['month','text',['Mois de retenue (AAAA-MM)','Deduction month (YYYY-MM)'],{req:1,pattern:/^\d{4}-(0[1-9]|1[0-2])$/,patternMsg:['Format AAAA-MM','Format YYYY-MM'],def:()=>mKey(today())}]],
 cols:[{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)},{k:'month',label:['Retenue en','Deducted in'],render:r=>mLabel(r.month)}],
 seed:(db,cx)=>[{id:'sa0',emp:db.employees[4].id,date:dateAgo(6),amount:sprice(cx,60),month:mKey(today())}]});
def('loans',{mod:'hr',title:['Prêts aux employés','Employee loans'],single:['Prêt','Loan'],hist:false,
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],F_DATE,['amount','money',['Montant du prêt','Loan amount'],{req:1,min:1}],['months','number',['Durée (mois)','Term (months)'],{req:1,min:1,max:36,def:6}],['remaining','money',['Reste à rembourser','Remaining'],{min:0,hintFn:v=>v.amount&&v.months?['Mensualité estimée : '+money(v.amount/v.months),'Estimated installment: '+money(v.amount/v.months)]:null}]],
 cols:[{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'amount',label:['Prêt','Loan'],num:true,render:r=>money(r.amount)},{k:'installment',label:['Mensualité','Installment'],num:true,render:r=>money(r.installment)},{k:'remaining',label:['Reste dû','Remaining'],num:true,render:r=>money(r.remaining)}],
 afterSave:(rec,mode)=>{rec.installment=r2(rec.amount/rec.months);if(mode==='create'||rec.remaining==null||rec.remaining==='')rec.remaining=rec.amount},
 seed:(db,cx)=>[{id:'ln0',emp:db.employees[3].id,date:dateAgo(70),amount:sprice(cx,300),months:6,installment:sprice(cx,50),remaining:sprice(cx,200)}]});
def('trainings',{mod:'hr',title:['Formations','Training'],single:['Formation','Training'],fem:true,hist:false,
 fields:[['title','text',['Intitulé','Title'],{req:1,minLen:3}],['emp','ref',['Participant','Participant'],{req:1,ref:'employees'}],F_DATE,['hours','number',['Durée (h)','Duration (h)'],{min:1,def:4}],['cost','money',['Coût','Cost'],{min:0,def:0}],['status','select',['Statut','Status'],{opts:[['planned',['Planifiée','Planned']],['done',['Réalisée','Done']]],def:'planned'}]],
 cols:[{k:'title',label:['Formation','Training'],render:r=>`<b>${esc(r.title)}</b>`},{k:'emp',label:['Participant','Participant'],render:r=>esc(refLabel('employees',r.emp))},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'hours',label:['Durée','Duration'],num:true,render:r=>r.hours+' h'},{k:'status',label:['Statut','Status'],render:r=>badge(r.status==='done'?'green':'blue',lb(r.status==='done'?['Réalisée','Done']:['Planifiée','Planned']))}],filters:['status'],
 seed:(db,cx)=>[['Service client et vente',3,'done'],['Utilisation de KinApp',1,'done'],['Sécurité et manutention',4,'planned']].map((x,i)=>({id:'tr'+i,title:x[0],emp:db.employees[x[1]].id,date:addD(today(),x[2]==='done'?-rint(10,60):rint(5,30)),hours:4,cost:sprice(cx,rint(10,40)),status:x[2]}))});
def('evaluations',{mod:'hr',title:['Évaluations','Evaluations'],single:['Évaluation','Evaluation'],fem:true,hist:false,
 fields:[['emp','ref',['Employé','Employee'],{req:1,ref:'employees'}],['period','text',['Période','Period'],{req:1,def:()=>'S'+(new Date().getMonth()<6?1:2)+' '+new Date().getFullYear()}],['score','select',['Note globale','Overall score'],{req:1,opts:[['5','5 — Excellent'],['4','4 — Très bien'],['3','3 — Satisfaisant'],['2','2 — À améliorer'],['1','1 — Insuffisant']],def:'4'}],['comment','textarea',['Commentaire','Comment'],{}]],
 cols:[{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},'period',{k:'score',label:['Note','Score'],render:r=>'★'.repeat(+r.score)+'<span class="muted">'+'★'.repeat(5-(+r.score))+'</span>'},{k:'comment',label:['Commentaire','Comment'],cls:'hide-s'}],
 seed:(db)=>db.employees.slice(1,5).map((e,i)=>({id:'ev'+i,emp:e.id,period:'S1 '+new Date().getFullYear(),score:String(rint(3,5)),comment:['Très impliqué','Bonne progression','Ponctuel et rigoureux','À accompagner sur la caisse'][i]}))});
def('missions',{mod:'hr',title:['Missions','Missions'],single:['Mission','Mission'],hist:false,
 st:{planned:['Planifiée','Planned','blue'],progress:['En cours','In progress','orange'],done:['Terminée','Done','green']},
 fields:[['title','text',['Mission','Mission'],{req:1,minLen:3}],['emp','ref',['Affectée à','Assigned to'],{req:1,ref:'employees'}],['start','date',['Début','Start'],{req:1,def:today}],['end','date',['Fin','End'],{req:1,def:()=>addD(today(),3),check:(v,vals)=>vals.start&&v<vals.start?['Avant le début','Before start']:null}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'title',label:['Mission','Mission'],render:r=>`<b>${esc(r.title)}</b>`},{k:'emp',label:['Affectée à','Assigned to'],render:r=>esc(refLabel('employees',r.emp))},{k:'start',label:['Période','Period'],render:r=>fmtDate(r.start)+' → '+fmtDate(r.end)},stc('missions')],filters:['status'],
 seed:(db)=>[['Inventaire annuel','done'],['Démarchage clients pros','progress'],['Livraison zone nord','planned']].map((x,i)=>({id:'ms'+i,title:x[0],emp:db.employees[i+2].id,start:addD(today(),i*3-6),end:addD(today(),i*3-3),status:x[1]}))});
def('incidents',{mod:'hr',title:['Incidents','Incidents'],single:['Incident','Incident'],hist:false,
 fields:[['emp','ref',['Employé concerné','Employee'],{req:1,ref:'employees'}],F_DATE,['kind','select',['Nature','Kind'],{req:1,opts:[['safety',['Sécurité','Safety']],['conduct',['Comportement','Conduct']],['cash',['Écart de caisse','Cash gap']],['other',['Autre','Other']]],def:'other'}],['severity','select',['Gravité','Severity'],{req:1,opts:[['low',['Faible','Low']],['mid',['Moyenne','Medium']],['high',['Élevée','High']]],def:'low'}],['description','textarea',['Description','Description'],{req:1,minLen:5}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'kind',label:['Nature','Kind'],render:r=>esc(lb({safety:['Sécurité','Safety'],conduct:['Comportement','Conduct'],cash:['Écart de caisse','Cash gap'],other:['Autre','Other']}[r.kind]))},{k:'severity',label:['Gravité','Severity'],render:r=>badge(r.severity==='high'?'red':r.severity==='mid'?'orange':'gray',lb({low:['Faible','Low'],mid:['Moyenne','Medium'],high:['Élevée','High']}[r.severity]))},{k:'description',label:['Description','Description'],cls:'hide-s'}],filters:['severity','kind'],
 seed:(db)=>[{id:'ic0',emp:db.employees[2].id,date:dateAgo(9),kind:'cash',severity:'low',description:'Écart de caisse de faible montant constaté à la clôture.'}]});
def('announcements',{mod:'hr',title:['Annonces internes','Internal announcements'],single:['Annonce','Announcement'],fem:true,hist:false,
 fields:[['title','text',['Titre','Title'],{req:1,minLen:3,full:1}],['body','textarea',['Message','Message'],{req:1,minLen:5}],F_DATE,['pinned','switch',['Épingler','Pin'],{}]],
 cols:[{k:'title',label:['Annonce','Announcement'],render:r=>`<b>${esc(r.title)}</b>${r.pinned?' '+badge('orange',lb(['Épinglée','Pinned'])):''}<div class="xs muted">${esc(String(r.body).slice(0,90))}</div>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)}],
 seed:()=>[{id:'an0',title:'Inventaire de fin d’année',body:'L’inventaire aura lieu le dernier samedi du mois. Présence de toute l’équipe logistique requise.',date:dateAgo(3),pinned:true},{id:'an1',title:'Nouveaux horaires de caisse',body:'À compter de lundi, la caisse ouvre à 8 h 00.',date:dateAgo(12),pinned:false}]});

function calcPayslips(db,month,runId){
  const P=db.settings.payroll;
  return db.employees.filter(e=>e.status==='active').map(e=>{
   const benL=db.benefits.filter(b=>b.emp===e.id&&b.active!==false).map(b=>({label:b.label,amount:b.amount}));
   const dedL=db.payitems.filter(x=>x.emp===e.id&&x.month===month&&x.kind==='deduction').map(x=>({label:x.label,amount:x.amount}));
   const ben=sum(benL,x=>x.amount),ded=sum(dedL,x=>x.amount);
   const adv=sum(db.salaryadv.filter(a=>a.emp===e.id&&a.month===month),a=>a.amount);const loan=sum(db.loans.filter(l=>l.emp===e.id&&l.remaining>0),l=>Math.min(l.installment,l.remaining));
   /* les primes et les heures supplémentaires ne sont pas dans le bulletin : elles sont payées à part, le 15 */
   const gross=r2(e.salary+ben),social=r2(gross*P.socialEmp/100),tax=r2((gross-social)*P.incomeTax/100),net=r2(gross-social-tax-ded-adv-loan);
   return {id:uid('ps'),run:runId,month,emp:e.id,number:'BUL-'+month+'-'+e.number.slice(-3),base:e.salary,bonus:0,benefit:r2(ben),benLines:benL,dedLines:dedL,overtime:0,gross,social,tax,deductions:r2(ded),advance:r2(adv),loan:r2(loan),net,employerSocial:r2(gross*P.socialCo/100),status:'draft'};
  });
}
def('payruns',{mod:'hr',title:['Gestion de la paie','Payroll'],single:['Paie','Payroll run'],fem:true,num:'PAIE',
 sub:['Configurable selon le pays (taux dans Paramètres › Comptabilité et paie). Validation obligatoire avant tout paiement.','Configurable per country (rates in Settings). Validation is mandatory before any payment.'],
 st:{draft:['Brouillon','Draft','gray'],validated:['Validée','Validated','blue'],paid:['Payée','Paid','green']},
 fields:[['month','text',['Mois de paie (AAAA-MM)','Pay month (YYYY-MM)'],{req:1,pattern:/^\d{4}-(0[1-9]|1[0-2])$/,patternMsg:['Format AAAA-MM','Format YYYY-MM'],def:()=>mKey(today()),unique:1}],['notes','textarea',['Notes','Notes'],{}]],
 cols:[{k:'month',label:['Période','Period'],render:r=>`<b>${esc(mLabel(r.month))}</b>`},{id:'n',label:['Bulletins','Payslips'],num:true,render:r=>store('payslips').filter(p=>p.run===r.id).length},{id:'g',label:['Brut','Gross'],num:true,render:r=>money(sum(store('payslips').filter(p=>p.run===r.id),p=>p.gross))},{id:'net',label:['Net à payer','Net pay'],num:true,render:r=>`<b>${money(sum(store('payslips').filter(p=>p.run===r.id),p=>p.net))}</b>`},stc('payruns')],filters:['status'],sort:(a,b)=>b.month.localeCompare(a.month),editable:r=>r.status==='draft',deletable:r=>r.status==='draft',
 kpis:db=>{const last=db.payruns[0];const ps=last?db.payslips.filter(p=>p.run===last.id):[];return [{k:['Dernière paie','Latest run'],v:last?mLabel(last.month):'—'},{k:['Masse salariale brute','Gross payroll'],v:money(sum(ps,p=>p.gross))},{k:['Net à payer','Net pay'],v:money(sum(ps,p=>p.net))},{k:['Charges patronales','Employer charges'],v:money(sum(ps,p=>p.employerSocial))}]},
 related:r=>{const ps=store('payslips').filter(p=>p.run===r.id);const can_=rcan('payruns','edit');return `<h3 style="margin:14px 0 6px">${esc(lb(['Bulletins de paie','Payslips']))}</h3><div class="tbl-wrap card"><table class="tbl"><thead><tr><th>${esc(lb(['Employé','Employee']))}</th><th class="num">${esc(lb(['Brut','Gross']))}</th><th class="num">${esc(lb(['Retenues','Deductions']))}</th><th class="num">${esc(lb(['Net','Net']))}</th><th></th></tr></thead><tbody>${ps.map(p=>`<tr><td>${esc(refLabel('employees',p.emp))}</td><td class="num">${money(p.gross)}</td><td class="num">${money(r2(p.social+p.tax+p.deductions+p.advance+p.loan))}</td><td class="num"><b>${money(p.net)}</b></td><td class="num" style="white-space:nowrap"><button class="btn sm" data-act="payslip" data-id="${p.id}">${ic('file','s')} PDF</button>${r.status==='validated'&&p.status!=='paid'&&can_?` <button class="btn sm pri" data-act="payone" data-id="${p.id}">${esc(lb(['Payer','Pay']))}</button>`:p.status==='paid'?' '+badge('green',lb(['Payé','Paid'])):''}</td></tr>`).join('')||`<tr><td colspan="5" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody></table></div>`},
 acts:[{id:'val',label:['Valider la paie','Validate payroll'],perm:'validate',primary:true,tone:'pri',when:r=>r.status==='draft',confirm:{title:['Valider cette paie ?','Validate this payroll?'],text:['La validation est obligatoire avant paiement. Les montants ne seront plus recalculés.','Validation is mandatory before payment. Amounts will no longer be recalculated.']},run:(r,db)=>{const ps=db.payslips.filter(p=>p.run===r.id);if(!ps.length){toast('error',lb(['Aucun bulletin','No payslips']));return false}r.status='validated';postJE(db,{date:today(),journal:'PA',label:'Paie '+r.month,ref:r.number,lines:[['661',sum(ps,p=>p.gross),0],['664',sum(ps,p=>p.employerSocial),0],['421',0,sum(ps,p=>p.net)],['431',0,r2(sum(ps,p=>p.gross)-sum(ps,p=>p.net)+sum(ps,p=>p.employerSocial))]]});addHist(r,'Validée');logAct('Paie validée '+r.month,'hr');okToast(['Paie validée','Payroll validated'],mLabel(r.month))}},
  {id:'recalc',label:['Recalculer','Recalculate'],perm:'edit',when:r=>r.status==='draft',run:(r,db)=>{db.payslips=db.payslips.filter(p=>p.run!==r.id).concat(calcPayslips(db,r.month,r.id));okToast(['Bulletins recalculés','Payslips recalculated'])}},
  {id:'payall',label:['Paiement collectif','Pay everyone'],perm:'validate',primary:true,when:r=>r.status==='validated',confirm:{title:['Payer tous les employés ?','Pay all employees?'],text:['Paiement collectif des salaires nets de cette paie.','Collective payment of the net salaries of this run.']},run:(r,db)=>{const ps=db.payslips.filter(p=>p.run===r.id&&p.status!=='paid');const tot=sum(ps,p=>p.net);ps.forEach(p=>{p.status='paid';p.paidAt=today()});postJE(db,{date:today(),journal:'BQ',label:'Paiement salaires '+r.month,ref:r.number,lines:[['421',tot,0],['521',0,tot]]});r.status='paid';addHist(r,'Paiement collectif');okToast(['Salaires payés','Salaries paid'],money(tot))}}],
 afterSave:(rec,mode,db)=>{if(mode==='create'){rec.status='draft';db.payslips.push(...calcPayslips(db,rec.month,rec.id))}},
 seed:(db,cx)=>{db.payslips=[];const runs=monthsBack(4).slice(0,3).map((m,i)=>{const r={id:'pr'+i,number:'PAIE-'+m,month:m,status:'paid',hist:[]};db.payslips.push(...calcPayslips(db,m,r.id).map(p=>Object.assign(p,{status:'paid',paidAt:m+'-28'})));return r});const cur=mKey(today());const rr_={id:'pr9',number:'PAIE-'+cur,month:cur,status:'draft',hist:[]};db.payslips.push(...calcPayslips(db,cur,rr_.id));return [rr_].concat(runs.reverse())}});
def('payslips',{mod:'hr',title:['Bulletins de paie','Payslips'],single:['Bulletin de paie','Payslip'],ro:true,noDel:true,hist:false,
 fields:[['emp','ref',['Employé','Employee'],{ref:'employees'}]],
 cols:[{k:'number',label:['Bulletin','Payslip'],render:r=>`<b>${esc(r.number)}</b>`},{k:'emp',label:['Employé','Employee'],render:r=>esc(refLabel('employees',r.emp))},{k:'month',label:['Période','Period'],render:r=>mLabel(r.month)},{k:'gross',label:['Brut','Gross'],num:true,render:r=>money(r.gross)},{k:'net',label:['Net','Net'],num:true,render:r=>`<b>${money(r.net)}</b>`},{k:'status',label:['Statut','Status'],render:r=>badge(r.status==='paid'?'green':'gray',lb(r.status==='paid'?['Payé','Paid']:['Non payé','Unpaid']))}],filters:['emp'],sort:(a,b)=>b.month.localeCompare(a.month),
 acts:[{id:'pdf',label:['Bulletin PDF','Payslip PDF'],perm:'view',primary:true,icon:'file',run:r=>{showPayslip(r.id);return false}}],
 seed:(db)=>db.payslips||[]});
alias('salaryhist','payslips',{title:['Historique des salaires','Salary history'],single:['Salaire','Salary'],sort:(a,b)=>String(refLabel('employees',a.emp)).localeCompare(refLabel('employees',b.emp))||b.month.localeCompare(a.month),
 cols:[{k:'emp',label:['Employé','Employee'],render:r=>`<b>${esc(refLabel('employees',r.emp))}</b>`},{k:'month',label:['Mois','Month'],render:r=>mLabel(r.month)},{k:'base',label:['Base','Base'],num:true,render:r=>money(r.base)},{k:'gross',label:['Brut','Gross'],num:true,render:r=>money(r.gross)},{k:'net',label:['Net','Net'],num:true,render:r=>money(r.net)}]});
function showPayslip(id){
  const p=store('payslips').find(x=>x.id===id);if(!p)return;const e=getRec('employees',p.emp),co=curDB().settings.company,b=curDB().settings.branding;
  const row=(l,v,neg)=>`<tr><td>${esc(lb(l))}</td><td class="r">${neg?'− ':''}${money(v)}</td></tr>`;
  openCustom({title:['Bulletin de paie','Payslip'],size:'xl',body:()=>`<div class="sheet prt-sheet"><div style="display:flex;gap:12px;border-bottom:3px solid ${esc(b.color)};padding-bottom:10px"><div style="flex:1"><b>${esc(co.name)}</b><div style="color:#555;font-size:12px">${esc(co.address)}</div></div><div style="text-align:right"><h2 style="font-size:18px;text-transform:uppercase">${esc(lb(['Bulletin de paie','Payslip']))}</h2><b>${esc(p.number)}</b><div style="color:#555;font-size:12px">${esc(mLabel(p.month))}</div></div></div>
   <p style="margin-top:12px"><b>${esc(e?e.name:'')}</b> — ${esc(e?refLabel('positions',e.position):'')} <span style="color:#666">(${esc(e?e.number:'')})</span></p>
   <table><thead><tr><th>${esc(lb(['Rubrique','Item']))}</th><th class="r">${esc(lb(['Montant','Amount']))}</th></tr></thead><tbody><tr><td colspan="2" style="background:#f3f4f6;font-weight:700;font-size:11.5px">${esc(lb(['GAINS','EARNINGS']))}</td></tr>${row(['Salaire de base (fixe)','Base salary (fixed)'],p.base)}${(p.benLines||(p.benefit?[{label:lb(['Avantages','Benefits']),amount:p.benefit}]:[])).map(x=>`<tr><td>${esc(x.label)}</td><td class="r">${money(x.amount)}</td></tr>`).join('')}<tr style="font-weight:700"><td>${esc(lb(['Salaire brut','Gross pay']))}</td><td class="r">${money(p.gross)}</td></tr><tr><td colspan="2" style="background:#f3f4f6;font-weight:700;font-size:11.5px">${esc(lb(['RETENUES','DEDUCTIONS']))}</td></tr>${row(['Cotisations sociales salarié','Employee social contributions'],p.social,1)}${row(['Impôt sur salaire','Income tax'],p.tax,1)}${(p.dedLines||(p.deductions?[{label:lb(['Retenues','Deductions']),amount:p.deductions}]:[])).map(x=>`<tr><td>${esc(x.label)}</td><td class="r">− ${money(x.amount)}</td></tr>`).join('')}${p.advance?row(['Avance sur salaire','Salary advance'],p.advance,1):''}${p.loan?row(['Remboursement de prêt','Loan repayment'],p.loan,1):''}<tr style="font-weight:700;font-size:15px;border-top:2px solid #111"><td>${esc(lb(['NET À PAYER','NET PAY']))}</td><td class="r">${money(p.net)}</td></tr></tbody></table><p style="color:#666;font-size:11.5px;margin-top:8px">${esc(lb(['Les primes et les heures supplémentaires sont payées à part, le 15 de chaque mois : voir « Historique des primes ».','Bonuses and overtime are paid separately, on the 15th of each month: see “Bonus history”.']))}</p>
   <p style="color:#666;font-size:11.5px;margin-top:12px">${esc(b.footer)}</p></div>`,
   foot:()=>`<button class="btn pri" data-act="prt-go">${ic('printer','s')} ${esc(lb(T.print))}</button>`});
}
ACT.payslip=el=>showPayslip(el.dataset.id);
ACT.payone=el=>{const p=store('payslips').find(x=>x.id===el.dataset.id);if(!p||!guard('hr','validate'))return;p.status='paid';p.paidAt=today();const r=getRec('payruns',p.run);const db=curDB();postJE(db,{date:today(),journal:'BQ',label:'Salaire '+refLabel('employees',p.emp),ref:p.number,lines:[['421',p.net,0],['521',0,p.net]]});if(r&&db.payslips.filter(x=>x.run===r.id).every(x=>x.status==='paid'))r.status='paid';okToast(['Salaire payé','Salary paid'],refLabel('employees',p.emp)+' — '+money(p.net));afterMutation('payruns')};

/* ---------- Livraisons et transport ---------- */
def('drivers',{mod:'delivery',title:['Livreurs','Drivers'],single:['Livreur','Driver'],num:'LIV',
 st:{available:['Disponible','Available','green'],route:['En tournée','On route','orange'],off:['Indisponible','Unavailable','gray']},
 fields:[['name','text',['Nom complet','Full name'],{req:1,minLen:3}],['phone','tel',['Téléphone','Phone'],{req:1}],['license','text',['N° de permis','License no.']],['fee','money',['Indemnité par livraison','Fee per delivery'],{min:0,def:0}],['status','status',['Disponibilité','Availability'],{}]],
 cols:[{k:'name',label:['Livreur','Driver'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.phone)}</div>`},{id:'ok',label:['Réussies','Succeeded'],num:true,render:r=>store('deliveries').filter(d=>d.driver===r.id&&d.status==='delivered').length},{id:'ko',label:['Échouées','Failed'],num:true,render:r=>store('deliveries').filter(d=>d.driver===r.id&&d.status==='failed').length},{k:'fee',label:['Indemnité','Fee'],num:true,render:r=>money(r.fee)},stc('drivers')],filters:['status'],
 seed:(db,cx)=>['Dieudonné Kabongo','Fabrice Lukusa','Blaise Mwamba','Trésor Ngoy'].map((n,i)=>({id:'dr'+i,number:'LIV-'+(100+i),name:n,phone:phoneOf(cx),license:'P-'+rint(100000,999999),fee:sprice(cx,2),status:['available','route','available','off'][i],hist:[]}))});
def('vehicles',{mod:'delivery',title:['Véhicules','Vehicles'],single:['Véhicule','Vehicle'],num:'VEH',
 st:{active:['En service','Active','green'],maintenance:['En maintenance','Maintenance','orange'],out:['Hors service','Out of service','red']},
 fields:[['plate','text',['Immatriculation','Plate'],{req:1,unique:1}],['model','text',['Modèle','Model'],{req:1}],['kind','select',['Type','Type'],{opts:[['moto',['Moto','Motorbike']],['van',['Fourgonnette','Van']],['truck',['Camion','Truck']]],def:'van'}],['insurance','date',['Fin d’assurance','Insurance expiry'],{req:1}],['nextService','date',['Prochain entretien','Next service']],['km','number',['Kilométrage','Mileage'],{min:0,def:0,unit:'km'}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'plate',label:['Véhicule','Vehicle'],render:r=>`<b>${esc(r.plate)}</b><div class="xs muted">${esc(r.model)}</div>`},{k:'insurance',label:['Assurance','Insurance'],render:r=>{const d=diffD(r.insurance,today());return `<span style="${d<30?'color:var(--red-text);font-weight:600':''}">${fmtDate(r.insurance)}</span>${d<30?' '+badge(d<0?'red':'orange',lb(d<0?['Expirée','Expired']:['Bientôt','Soon'])):''}`}},{k:'nextService',label:['Entretien','Service'],render:r=>fmtDate(r.nextService)},{k:'km',label:['Km','Km'],num:true,render:r=>fmtNum(r.km)},stc('vehicles')],filters:['status','kind'],
 seed:(db)=>[['KIN 4821 AB','Toyota Hiace','van',45,20,84200,'active'],['KIN 1177 CD','Honda 125','moto',200,-5,32100,'active'],['KIN 9034 EF','Isuzu NKR','truck',12,40,121500,'maintenance']].map((x,i)=>({id:'ve'+i,number:'VEH-'+(100+i),plate:x[0],model:x[1],kind:x[2],insurance:addD(today(),x[3]),nextService:addD(today(),x[4]),km:x[5],status:x[6],hist:[]}))});
def('carriers',{mod:'delivery',title:['Transporteurs externes','External carriers'],single:['Transporteur','Carrier'],hist:false,
 fields:[['name','text',['Société','Company'],{req:1}],['contact','text',['Contact','Contact']],['phone','tel',['Téléphone','Phone'],{req:1}],['rate','money',['Tarif moyen par course','Average rate per trip'],{min:0}],['contract','text',['Contrat / référence','Contract / ref.']]],
 cols:[{k:'name',label:['Société','Company'],render:r=>`<b>${esc(r.name)}</b>`},'contact','phone',{k:'rate',label:['Tarif','Rate'],num:true,render:r=>money(r.rate)},'contract'],
 seed:(db,cx)=>[['Transafrica Logistics','K. Mbala',12],['Fleuve Express','D. Nsimba',9]].map((x,i)=>({id:'ca'+i,name:x[0],contact:x[1],phone:phoneOf(cx),rate:sprice(cx,x[2]),contract:'CT-TR-'+(20+i)}))});
def('zones',{mod:'delivery',title:['Zones et tarifs de livraison','Delivery zones & rates'],single:['Zone','Zone'],fem:true,hist:false,
 fields:[['name','text',['Zone','Zone'],{req:1,unique:1}],['fee','money',['Frais de livraison','Delivery fee'],{req:1,min:0}],['extra','money',['Frais supplémentaires','Extra fee'],{min:0,def:0}],['eta','number',['Délai estimé (heures)','Estimated time (hours)'],{req:1,min:1,def:4}],['driver','ref',['Livreur affecté','Assigned driver'],{ref:'drivers'}]],
 cols:[{k:'name',label:['Zone','Zone'],render:r=>`<b>${esc(r.name)}</b>`},{k:'fee',label:['Frais','Fee'],num:true,render:r=>money(r.fee)},{k:'extra',label:['Supplément','Extra'],num:true,render:r=>money(r.extra)},{k:'eta',label:['Délai','ETA'],num:true,render:r=>r.eta+' h'},{k:'driver',label:['Livreur','Driver'],render:r=>esc(refLabel('drivers',r.driver)||'—')},{id:'n',label:['Livraisons','Deliveries'],num:true,render:r=>store('deliveries').filter(d=>d.zone===r.id).length}],deletable:r=>!store('deliveries').some(d=>d.zone===r.id),
 seed:(db,cx)=>[['Gombe',2,2],['Limete',3,3],['Lemba',3,3],['Ngaliema',4,4],['Matete',3,3]].map((x,i)=>({id:'zo'+i,name:x[0],fee:sprice(cx,x[1]),extra:0,eta:x[2],driver:db.drivers[i%3].id}))});
def('deliveries',{mod:'delivery',title:['Livraisons','Deliveries'],single:['Livraison','Delivery'],fem:true,num:'LVR',
 sub:['Planification, affectation, suivi, preuves de livraison et livraisons partielles. Aucune donnée de localisation n’est simulée.','Planning, assignment, tracking, proof of delivery and partial deliveries. No location data is simulated.'],
 st:{planned:['Planifiée','Planned','gray'],route:['En route','On route','orange'],delivered:['Livrée','Delivered','green'],partial:['Partielle','Partial','blue'],failed:['Échouée','Failed','red']},
 fields:[F_CUST,['ref','text',['Facture / commande','Invoice / order'],{}],['address','text',['Adresse du destinataire','Delivery address'],{req:1,full:1}],['zone','ref',['Zone','Zone'],{req:1,ref:'zones',onChange:(vals,v)=>{const z=getRec('zones',v);if(z){vals.fee=z.fee+(z.extra||0);if(z.driver&&!vals.driver)vals.driver=z.driver}}}],['driver','ref',['Livreur','Driver'],{ref:'drivers'}],['vehicle','ref',['Véhicule','Vehicle'],{ref:'vehicles'}],['date','date',['Date prévue','Planned date'],{req:1,def:today}],['fee','money',['Frais de livraison','Delivery fee'],{min:0,def:0}],['notes','textarea',['Instructions','Instructions'],{}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'customer',label:['Destinataire','Recipient'],render:r=>esc(refLabel('customers',r.customer))},{k:'zone',label:['Zone','Zone'],render:r=>esc(refLabel('zones',r.zone))},{k:'driver',label:['Livreur','Driver'],render:r=>esc(refLabel('drivers',r.driver)||'—')},{k:'date',label:['Prévue','Planned'],render:r=>fmtDate(r.date)},{k:'fee',label:['Frais','Fee'],num:true,render:r=>money(r.fee)},stc('deliveries')],filters:['status','zone','driver'],editable:r=>['planned'].includes(r.status),deletable:r=>r.status==='planned',
 kpis:db=>[{k:['Planifiées','Planned'],v:db.deliveries.filter(d=>d.status==='planned').length},{k:['En route','On route'],v:db.deliveries.filter(d=>d.status==='route').length},{k:['Taux de réussite','Success rate'],v:fmtPct(100*db.deliveries.filter(d=>d.status==='delivered').length/Math.max(1,db.deliveries.filter(d=>['delivered','failed','partial'].includes(d.status)).length))},{k:['Frais encaissés','Fees collected'],v:money(sum(db.deliveries.filter(d=>d.status==='delivered'),d=>d.fee))}],
 related:r=>r.proof?`<div class="alert ok" style="margin-top:14px">${ic('okc','s')}<div><b>${esc(lb(['Preuve de livraison','Proof of delivery']))}</b> — ${esc(r.proof)}${r.recipientName?' · '+esc(lb(['Reçu par','Received by']))+' '+esc(r.recipientName):''}${r.partialNote?'<br>'+esc(r.partialNote):''}</div></div>`:'',
 acts:[{id:'go',label:['Démarrer la tournée','Start delivery'],perm:'edit',primary:true,when:r=>r.status==='planned',run:r=>{if(!r.driver){toast('error',lb(['Affectez un livreur','Assign a driver first']));return false}r.status='route';const d=getRec('drivers',r.driver);if(d)d.status='route';addHist(r,'En route');okToast(['Livraison en route','Delivery on route'],r.number)}},
  {id:'done',label:['Enregistrer le résultat','Record outcome'],perm:'edit',primary:true,when:r=>r.status==='route',run:(r,db)=>{openMini({title:['Résultat de la livraison','Delivery outcome'],submitLabel:['Enregistrer','Save'],fields:[['result','select',['Résultat','Outcome'],{req:1,opts:[['delivered',['Livrée en totalité','Fully delivered']],['partial',['Livraison partielle','Partial delivery']],['failed',['Échec de livraison','Failed']]],def:'delivered'}],['recipientName','text',['Nom de la personne ayant reçu','Received by'],{showIf:v=>v.result!=='failed',req:1}],['proofType','select',['Preuve','Proof'],{showIf:v=>v.result!=='failed',opts:[['signature',['Signature du destinataire','Recipient signature']],['photo',['Photo','Photo']],['doc',['Document signé','Signed document']]],def:'signature'}],['partialNote','textarea',['Précisions (articles manquants, motif d’échec)','Details (missing items, failure reason)'],{showIf:v=>v.result!=='delivered',req:1}]],
   onSubmit:v=>{r.status=v.result;r.proof=v.result==='failed'?'':lb({signature:['Signature recueillie','Signature collected'],photo:['Photo jointe','Photo attached'],doc:['Document signé joint','Signed document attached']}[v.proofType]);r.recipientName=v.recipientName||'';r.partialNote=v.partialNote||'';r.doneAt=nowISO();const d=getRec('drivers',r.driver);if(d)d.status='available';addHist(r,'Résultat : '+v.result);toast(v.result==='failed'?'warning':'success',lb(v.result==='failed'?['Livraison échouée','Delivery failed']:['Livraison enregistrée','Delivery recorded']),r.number);return true}});return false}}],
 seed:(db,cx)=>Array.from({length:14},(_,i)=>{const c=pick(db.customers);const z=pick(db.zones);const st=i<2?'planned':i===2?'route':i===3?'failed':i===4?'partial':'delivered';const age=st==='planned'?-rint(0,3):rint(1,70);return {id:'dl'+i,number:'LVR-'+(100+i),customer:c.id,ref:'',address:c.address,zone:z.id,driver:pick(db.drivers).id,vehicle:pick(db.vehicles).id,date:addD(today(),-age),fee:z.fee,status:st,proof:st==='delivered'||st==='partial'?'Signature recueillie':'',recipientName:st==='delivered'?c.name:'',partialNote:st==='partial'?'Deux articles en attente de réapprovisionnement.':st==='failed'?'Destinataire absent.':'',hist:[]}})});
alias('trips','deliveries',{title:['Historique des déplacements','Trip history'],single:['Déplacement','Trip'],ro:true,noNew:true,noDel:true,base:r=>['delivered','partial','failed'].includes(r.status),acts:[],kpis:null,sub:['Livraisons effectuées, par livreur et par véhicule.','Completed deliveries, by driver and vehicle.']});
def('routes',{mod:'delivery',title:['Itinéraires','Routes'],single:['Itinéraire','Route'],num:'ITI',
 sub:['Regroupez des livraisons, ordonnez les arrêts, affectez un livreur. Le calcul d’itinéraire et la carte nécessitent un service cartographique externe, à choisir : les distances ci-dessous sont saisies à la main.','Group deliveries, order the stops, assign a driver. Route calculation and the map need an external mapping service, to be chosen: distances below are entered by hand.'],
 st:{planned:['Planifié','Planned','gray'],progress:['En cours','In progress','orange'],done:['Terminé','Done','green']},
 fields:[['name','text',['Nom de l’itinéraire','Route name'],{req:1,minLen:3}],['date','date',['Date','Date'],{req:1,def:today}],['driver','ref',['Livreur','Driver'],{req:1,ref:'drivers'}],['stops','multi',['Livraisons regroupées','Grouped deliveries'],{req:1,opts:()=>store('deliveries').filter(d=>['planned','route'].includes(d.status)).map(d=>[d.id,d.number+' — '+refLabel('customers',d.customer)])}],['km','number',['Distance estimée (km, saisie manuelle)','Estimated distance (km, manual)'],{min:0}],['minutes','number',['Durée estimée (min, saisie manuelle)','Estimated duration (min, manual)'],{min:0}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},'name',{k:'driver',label:['Livreur','Driver'],render:r=>esc(refLabel('drivers',r.driver))},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{id:'n',label:['Arrêts','Stops'],num:true,render:r=>(r.stops||[]).length},{k:'km',label:['Distance','Distance'],num:true,render:r=>r.km?fmtNum(r.km)+' km':'—'},stc('routes')],filters:['status'],
 related:r=>`<h3 style="margin:14px 0 6px">${esc(lb(['Ordre de passage','Stop order']))}</h3>${(r.stops||[]).map((id,i)=>`<div class="list-line"><span class="avatar">${i+1}</span><div><b>${esc(refLabel('deliveries',id))}</b><div class="xs muted">${esc((getRec('deliveries',id)||{}).address||'')}</div></div><span class="sp"></span>${rcan('routes','edit')&&r.status!=='done'?`<button class="iconbtn" data-act="stop-up" data-id="${r.id}" data-i="${i}" ${i===0?'disabled':''} aria-label="↑">${ic('up','s')}</button><button class="iconbtn" data-act="stop-dn" data-id="${r.id}" data-i="${i}" ${i===(r.stops||[]).length-1?'disabled':''} aria-label="↓">${ic('dn','s')}</button>`:''}</div>`).join('')}<div class="alert info" style="margin-top:12px">${ic('map','s')}<div>${esc(lb(['Espace réservé à la carte : intégration cartographique à venir. Aucune position n’est inventée.','Map placeholder: mapping integration to come. No position is invented.']))}</div></div>`,
 seed:(db)=>[{id:'rt0',number:'ITI-100',name:'Tournée Gombe / Limete',date:today(),driver:db.drivers[0].id,stops:db.deliveries.filter(d=>['planned','route'].includes(d.status)).map(d=>d.id),km:18,minutes:95,status:'progress',hist:[]}]});
ACT['stop-up']=ACT['stop-dn']=null;
ACT['stop-up']=el=>moveStop(el,-1);ACT['stop-dn']=el=>moveStop(el,1);
function moveStop(el,dir){const r=getRec('routes',el.dataset.id);const i=+el.dataset.i;const j=i+dir;if(!r||j<0||j>=r.stops.length)return;const t_=r.stops[i];r.stops[i]=r.stops[j];r.stops[j]=t_;addHist(r,'Ordre des arrêts modifié');renderModal()}
def('texp',{mod:'delivery',title:['Dépenses de transport','Transport expenses'],single:['Dépense de transport','Transport expense'],fem:true,hist:false,
 fields:[F_DATE,['vehicle','ref',['Véhicule','Vehicle'],{req:1,ref:'vehicles'}],['kind','select',['Nature','Kind'],{req:1,opts:[['fuel',['Carburant','Fuel']],['maint',['Maintenance','Maintenance']],['toll',['Péage / stationnement','Toll / parking']],['other',['Autre','Other']]],def:'fuel'}],['liters','number',['Litres','Liters'],{showIf:v=>v.kind==='fuel',min:0}],['km','number',['Kilométrage relevé','Odometer'],{min:0}],['amount','money',['Montant','Amount'],{req:1,min:0.01}],['note','text',['Note','Note'],{full:1}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'vehicle',label:['Véhicule','Vehicle'],render:r=>esc((getRec('vehicles',r.vehicle)||{}).plate||'—')},{k:'kind',label:['Nature','Kind'],render:r=>esc(lb({fuel:['Carburant','Fuel'],maint:['Maintenance','Maintenance'],toll:['Péage','Toll'],other:['Autre','Other']}[r.kind]))},{k:'liters',label:['Litres','Liters'],num:true,render:r=>r.liters?fmtNum(r.liters,1):'—'},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount)}],filters:['kind','vehicle'],
 kpis:db=>{const m=mKey(today());const x=db.texp.filter(e=>mKey(e.date)===m);return [{k:['Dépenses du mois','This month'],v:money(sum(x,e=>e.amount))},{k:['Carburant','Fuel'],v:money(sum(x.filter(e=>e.kind==='fuel'),e=>e.amount))},{k:['Maintenance','Maintenance'],v:money(sum(x.filter(e=>e.kind==='maint'),e=>e.amount))},{k:['Rentabilité livraisons','Delivery profitability'],v:money(sum(db.deliveries.filter(d=>d.status==='delivered'),d=>d.fee)-sum(db.texp,e=>e.amount)),tone:'up'}]},
 seed:(db,cx)=>monthsBack(5).flatMap((m,j)=>[0,1,2].map(i=>({id:'tx'+j+i,date:m+'-'+String(5+i*8).padStart(2,'0'),vehicle:db.vehicles[i%3].id,kind:i===2&&j%2?'maint':'fuel',liters:i===2&&j%2?0:rint(25,60),km:rint(30000,120000),amount:sprice(cx,i===2&&j%2?rint(30,90):rint(25,70)),note:''})))});
const tAlias=(key,title,single,kind)=>alias(key,'texp',{title,single,base:r=>r.kind===kind,defaults:()=>({kind}),filters:['vehicle'],kpis:null});
tAlias('fuel',['Carburant','Fuel'],['Plein de carburant','Fuel purchase'],'fuel');tAlias('maint',['Maintenance','Maintenance'],['Intervention','Maintenance job'],'maint');

/* ---------- Documents, archives, paramètres ---------- */
const DOC_EXT='pdf,jpg,jpeg,png,webp,doc,docx,xls,xlsx';
def('docs',{mod:'documents',title:['Documents et pièces jointes','Documents & attachments'],single:['Document','Document'],
 sub:['Formats pris en charge : PDF, JPG, PNG, WebP, Word, Excel.','Supported formats: PDF, JPG, PNG, WebP, Word, Excel.'],
 fields:[['title','text',['Titre','Title'],{req:1,minLen:3}],['cat','select',['Classement','Category'],{req:1,opts:[['commercial',['Commercial','Commercial']],['accounting',['Comptabilité','Accounting']],['hr',['Ressources humaines','HR']],['legal',['Juridique','Legal']],['other',['Autre','Other']]],def:'commercial'}],['file','file',['Fichier','File'],{req:1,accept:DOC_EXT}],['tags','text',['Mots-clés','Keywords']],['link','text',['Lié à (facture, client…)','Linked to']]],
 cols:[{k:'title',label:['Document','Document'],render:r=>`<div class="row">${ic('file')}<div><b>${esc(r.title)}</b><div class="xs muted">${esc(r.file)}</div></div></div>`},{k:'cat',label:['Classement','Category'],render:r=>esc(lb({commercial:['Commercial','Commercial'],accounting:['Comptabilité','Accounting'],hr:['RH','HR'],legal:['Juridique','Legal'],other:['Autre','Other']}[r.cat]))},{k:'ver',label:['Version','Version'],render:r=>'v'+(r.ver||1)},{k:'size',label:['Taille','Size'],num:true,render:r=>r.size?(r.size>1048576?fmtNum(r.size/1048576,1)+' Mo':fmtNum(r.size/1024)+' Ko'):'—'},{k:'createdAt',label:['Ajouté le','Added'],render:r=>fmtDate(r.createdAt)}],filters:['cat'],
 related:r=>`<div style="margin-top:14px;border:1px dashed var(--line);border-radius:10px;padding:22px;text-align:center;color:var(--muted)">${r.fileUrl?`<img src="${r.fileUrl}" alt="" style="max-width:100%;max-height:260px;border-radius:8px">`:`${ic('file','l')}<div style="margin-top:6px">${esc(lb(['Aperçu simulé','Simulated preview']))} — ${esc(r.file)}</div>`}</div>`,
 acts:[{id:'dl',label:['Télécharger','Download'],perm:'view',icon:'download',run:r=>{toast('info',lb(['Téléchargement simulé','Simulated download']),r.file);return false}}],
 afterSave:(rec,mode,db,m)=>{rec.ext=rec.fileType||String(rec.file).split('.').pop().toLowerCase();rec.size=rec.fileSize||rec.size||rec.size;rec.fileUrl=rec.fileUrl||rec.fileUrl;rec.ver=mode==='edit'?(rec.ver||1)+1:1;delete rec.fileSize;delete rec.fileType;if(rec.fileUrl&&String(rec.fileUrl).indexOf('blob:')===0){}},
 seed:()=>[['Statuts de l’entreprise','legal','statuts.pdf',210000],['Contrat de bail','legal','bail.pdf',340000],['Catalogue 2026','commercial','catalogue.xlsx',88000],['Règlement intérieur','hr','reglement.docx',64000],['Attestation fiscale','accounting','attestation.pdf',120000],['Logo de la société','other','logo.png',45000]].map((x,i)=>({id:'dc'+i,title:x[0],cat:x[1],file:x[2],size:x[3],ver:1+(i%2),ext:x[2].split('.').pop(),createdAt:dateAgo(rint(10,300)),hist:[]}))});
def('tplvers',{mod:'documents',title:['Historique des modèles','Template history'],single:['Version de modèle','Template version'],ro:true,hist:false,
 sub:['Les documents déjà émis conservent le modèle d’origine : une modification de modèle ne s’applique qu’aux nouveaux documents.','Documents already issued keep their original template: a template change only affects new documents.'],
 fields:[],cols:[{k:'v',label:['Version','Version'],render:r=>`<b>v${r.v}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'who',label:['Par','By']},{k:'note',label:['Modification','Change']},{id:'n',label:['Documents émis','Issued docs'],num:true,render:r=>{const db=curDB();return db.invoices.concat(db.quotes).filter(d=>(d.tplVer||3)===r.v).length}}],sort:(a,b)=>b.v-a.v,
 seed:(db)=>[{id:'tv1',v:1,date:dateAgo(300),who:'Patrick Mbuyi',note:'Création du modèle'},{id:'tv2',v:2,date:dateAgo(150),who:'Patrick Mbuyi',note:'Ajout du cachet'},{id:'tv3',v:3,date:db.settings.branding.tplDate,who:'Joël Tshibanda',note:'Nouveau pied de page'}]});
def('archives',{mod:'settings',title:['Archives','Archives'],single:['Archive','Archive'],ro:true,noDel:true,hist:false,
 sub:['Catégorie 1 : 10 ans · Catégorie 2 : 15 ans · Catégorie 3 : conservation illimitée. Seules les données archivées sont éligibles à une suppression définitive, confirmée par le responsable principal. La logique définitive sera appliquée par le Back-end.','Category 1: 10 years · Category 2: 15 years · Category 3: unlimited. Only archived data can be permanently deleted, confirmed by the main manager. The final logic will be enforced by the Back-end.'],
 st:{archived:['Archivée','Archived','blue'],restore:['Restauration demandée','Restore requested','orange'],deleted:['Supprimée','Deleted','gray']},
 fields:[['title','text',['Titre','Title'],{}],['cat','select',['Catégorie','Category'],{opts:[['1',['Catégorie 1 — 10 ans','Category 1 — 10 years']],['2',['Catégorie 2 — 15 ans','Category 2 — 15 years']],['3',['Catégorie 3 — illimitée','Category 3 — unlimited']]]}]],
 cols:[{k:'title',label:['Lot archivé','Archived batch'],render:r=>`<div class="row">${ic('archive')}<div><b>${esc(r.title)}</b><div class="xs muted">${esc(r.desc||'')}</div></div></div>`},{k:'cat',label:['Catégorie','Category'],render:r=>badge(r.cat==='3'?'blue':r.cat==='2'?'orange':'gray',lb(['Cat. ','Cat. '])+r.cat+' — '+(r.cat==='1'?'10 '+lb(['ans','yrs']):r.cat==='2'?'15 '+lb(['ans','yrs']):lb(['illimitée','unlimited'])))},{k:'archivedAt',label:['Archivé le','Archived'],render:r=>fmtDate(r.archivedAt)},{id:'until',label:['Éligible à suppression','Deletable from'],sortv:r=>archUntil(r)||'9999',render:r=>{const u=archUntil(r);if(!u)return `<span class="muted">${esc(lb(['Jamais','Never']))}</span>`;const d=diffD(u,today());return fmtDate(u)+(d<=0?' '+badge('red',lb(['Éligible','Eligible'])):d<=(curDB().settings.retention.alertDays)?' '+badge('orange',lb(['Dans '+d+' j','In '+d+' d'])):'')}},{k:'size',label:['Taille','Size'],num:true,render:r=>fmtNum(r.size/1024,1)+' Mo'},stc('archives')],filters:['status','cat'],
 extra:()=>{const c=curCompany();const soon=curDB().archives.filter(a=>{const u=archUntil(a);return u&&a.status==='archived'&&diffD(u,today())<=curDB().settings.retention.alertDays});return (c&&c.status==='expired'?`<div class="alert err" style="margin-bottom:12px">${ic('lock','s')}<div>${esc(lb(['Abonnement expiré : la consultation et le téléchargement des archives sont bloqués. Les archives restent conservées.','Subscription expired: viewing and downloading archives is blocked. Archives remain preserved.']))}</div></div>`:'')+(soon.length?`<div class="alert warn" style="margin-bottom:12px">${ic('warn','s')}<div><b>${soon.length}</b> ${esc(lb(['lot(s) approchent de leur date de suppression éligible. Exportez vos données avant toute suppression.','batch(es) approach their eligible deletion date. Export your data before any deletion.']))}</div></div>`:'')},
 acts:[{id:'exp',label:['Exporter les données','Export data'],perm:'export',icon:'download',run:r=>{if(archBlocked())return false;toast('info',lb(['Export simulé','Simulated export']),r.title);return false}},
  {id:'restore',label:['Demander la restauration','Request restore'],perm:'edit',when:r=>r.status==='archived',run:r=>{if(archBlocked())return false;r.status='restore';okToast(['Demande de restauration envoyée','Restore request sent'],r.title)}},
  {id:'purge',label:['Supprimer définitivement','Delete permanently'],perm:'delete',tone:'dng',when:r=>r.status==='archived'&&archUntil(r)&&archUntil(r)<=today(),confirm:{danger:true,typed:'SUPPRIMER',title:['Suppression définitive','Permanent deletion'],text:['Action irréversible, réservée au responsable principal. Seules les archives ayant dépassé leur durée de conservation sont éligibles.','Irreversible action, reserved to the main manager. Only archives past their retention period are eligible.']},run:r=>{if(S.roleId!=='owner'){toast('error',lb(['Opération refusée','Operation refused']),lb(['Seul le responsable principal (Propriétaire) peut confirmer.','Only the main manager (Owner) can confirm.']));return false}r.status='deleted';logAct('Suppression définitive : '+r.title,'settings');toast('success',lb(['Archive supprimée','Archive deleted']),r.title)}}],
 seed:(db)=>[['Devis et bons de livraison 2015','1',-3300,'Pièces commerciales',2400],['Factures clients 2011','2',-5000,'Pièces comptables et fiscales',9800],['Écritures comptables 2008','2',-6100,'Livre-journal et grand livre',6400],['Statuts et actes constitutifs','3',-3000,'Documents juridiques',800],['Bulletins de paie 2014','2',-4200,'Dossiers de paie',3100],['Bons de commande 2014','1',-3000,'Pièces commerciales',2100],['Contrats de bail','3',-4000,'Documents juridiques',600]].map((x,i)=>({id:'ar'+i,title:x[0],cat:x[1],archivedAt:addD(today(),x[2]),desc:x[3],size:x[4],status:'archived'}))});
const archUntil=a=>{if(a.cat==='3')return null;const d=new Date(a.archivedAt+'T12:00:00');d.setFullYear(d.getFullYear()+(a.cat==='1'?10:15));return ymd(d)};
const archBlocked=()=>{const c=curCompany();if(c&&c.status==='expired'){toast('error',lb(['Accès bloqué','Access blocked']),lb(['Renouvelez l’abonnement pour consulter ou télécharger les archives.','Renew the subscription to view or download archives.']));return true}return false};
def('logins',{mod:'settings',title:['Historique des connexions','Sign-in history'],single:['Connexion','Sign-in'],ro:true,noDel:true,hist:false,
 fields:[['who','text',['Utilisateur','User'],{}]],cols:[{k:'ts',label:['Date et heure','Date & time'],render:r=>fmtDT(r.ts)},{k:'who',label:['Utilisateur','User'],render:r=>`<b>${esc(r.who)}</b>`},{k:'device',label:['Appareil','Device']},{k:'ip',label:['Adresse IP','IP address']},{k:'ok',label:['Résultat','Result'],render:r=>r.ok?badge('green',lb(['Réussie','Success'])):badge('red',lb(['Échec','Failed']))},{k:'sus',label:['Alerte','Alert'],render:r=>r.sus?badge('orange',lb(['Suspecte','Suspicious'])):'—'}],filters:[],sort:(a,b)=>b.ts.localeCompare(a.ts),
 seed:(db)=>db.members.slice(0,4).flatMap((m,i)=>[0,1,2].map(j=>({id:'lg'+i+j,ts:addD(today(),-(i+j*2))+'T'+String(8+i).padStart(2,'0')+':'+String(rint(10,59)),who:m.name,device:pick(['Chrome · Windows','Safari · iPhone','Chrome · Android','Firefox · Linux']),ip:'41.243.'+rint(10,99)+'.'+rint(1,250),ok:!(i===2&&j===1),sus:i===2&&j===1})))});
def('apikeys',{mod:'settings',title:['API et intégrations','API & integrations'],single:['Clé API','API key'],fem:true,hist:false,
 sub:['Préparation de l’intégration : aucune API réelle n’est connectée dans cette phase Front-end. Les clés affichées sont fictives.','Integration prep: no real API is connected in this Front-end phase. Keys shown are fake.'],
 st:{active:['Active','Active','green'],revoked:['Révoquée','Revoked','gray']},
 fields:[['name','text',['Nom de l’intégration','Integration name'],{req:1,minLen:3}],['scope','select',['Portée','Scope'],{req:1,opts:[['read',['Lecture seule','Read only']],['write',['Lecture et écriture','Read & write']]],def:'read'}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'name',label:['Intégration','Integration'],render:r=>`<b>${esc(r.name)}</b>`},{k:'key',label:['Clé (fictive)','Key (fake)'],render:r=>`<code>${esc(r.key)}</code>`},{k:'scope',label:['Portée','Scope'],render:r=>esc(lb({read:['Lecture','Read'],write:['Lecture/écriture','Read/write']}[r.scope]))},{k:'createdAt',label:['Créée le','Created'],render:r=>fmtDate(r.createdAt)},stc('apikeys')],
 afterSave:(rec,mode)=>{if(mode==='create'&&!rec.key)rec.key='demo_'+Math.random().toString(36).slice(2,10)+'••••'},
 acts:[{id:'rev',label:['Révoquer','Revoke'],perm:'edit',when:r=>r.status==='active',confirm:{danger:true,title:['Révoquer cette clé ?','Revoke this key?'],text:['L’intégration ne pourra plus accéder à l’API.','The integration will lose API access.']},run:r=>{r.status='revoked';toast('warning',lb(['Clé révoquée','Key revoked']),r.name)}}],
 seed:()=>[{id:'ak0',name:'Boutique en ligne (test)',scope:'read',key:'demo_x7k2m9qa••••',status:'active',createdAt:dateAgo(40)},{id:'ak1',name:'Export comptable',scope:'write',key:'demo_b3t8w1ze••••',status:'revoked',createdAt:dateAgo(160)}]});
def('savedreports',{mod:'reports',title:['Rapports enregistrés','Saved reports'],single:['Rapport','Report'],hist:false,sub:['Les rapports enregistrés se créent depuis le générateur de rapports.','Saved reports are created from the report generator.'],noNew:true,
 fields:[['name','text',['Nom du rapport','Report name'],{req:1,minLen:3}]],
 cols:[{k:'name',label:['Rapport','Report'],render:r=>`<b>${esc(r.name)}</b>`},{k:'source',label:['Source','Source'],render:r=>esc(lb((REPORT_SRC[r.source]||{label:['—','—']}).label))},{k:'period',label:['Période','Period'],render:r=>esc(r.period)},{k:'createdAt',label:['Créé le','Created'],render:r=>fmtDate(r.createdAt)}],
 acts:[{id:'run',label:['Ouvrir dans le générateur','Open in builder'],perm:'view',primary:true,run:r=>{S.ctx.rep=cloneV(r.cfg);navigate('rep-builder');return false}}],
 seed:()=>[{id:'sr0',name:'Ventes par client (30 jours)',source:'invoices',period:'30d',cfg:{source:'invoices',period:'30d',group:'customer',cols:['number','customer','date','total'],sort:'total',dir:-1},createdAt:dateAgo(12)}]});


/* =====================================================================
   Administration centrale (ressources plateforme), inventaires, tableaux de bord, stocks, POS
   ===================================================================== */
/* COUNTRIES, countryOpts(), curOpts() : voir p2b_world.js (tous les pays et monnaies du monde) */
const planOpts=()=>PLATFORM.plans.map(p=>[p.id,p.name]);
const coName=id=>{const c=PLATFORM.companies.find(x=>x.id===id);return c?c.name:'—'};
const CO_ST={active:['Active','Active','green'],trial:['Essai gratuit','Free trial','blue'],pending:['En attente','Pending','orange'],suspended:['Suspendue','Suspended','red'],expired:['Abonnement expiré','Subscription expired','gray']};
def('companies',{scope:'platform',title:['Entreprises','Companies'],single:['Entreprise','Company'],fem:true,
 sub:['Les entreprises sont créées uniquement par l’administration centrale, après vérification. Aucune inscription autonome.','Companies are created only by the central administration after verification. No self-signup.'],
 st:CO_ST,
 fields:[['name','text',['Raison sociale','Company name'],{req:1,minLen:3,unique:1}],['legal','select',['Forme juridique','Legal form'],{req:1,opts:[['SARL','SARL'],['SA','SA'],['SAS','SAS'],['Ets',['Établissement','Sole proprietorship']],['Ltd','Ltd']],def:'SARL'}],['country','select',['Pays','Country'],{req:1,opts:countryOpts(),def:'RDC',onChange:(v,val)=>{const c=COUNTRIES.find(x=>x[0]===val);if(c){v.currency=c[1];v.tz=c[2];v.cc=c[3]}}}],['city','text',['Ville','City'],{req:1}],['currency','select',['Devise principale','Main currency'],{req:1,opts:curOpts(),def:'USD',hint:['Proposée selon le pays, modifiable.','Suggested from the country, editable.']}],['plan','ref',['Forfait','Plan'],{req:1,ref:'plans',def:'starter'}],['cycle','select',['Facturation','Billing'],{req:1,opts:[['monthly',['Mensuelle','Monthly']],['annual',['Annuelle','Annual']]],def:'monthly'}],['owner','text',['Responsable principal','Main manager'],{req:1,minLen:3}],['ownerEmail','email',['E-mail du responsable','Manager e-mail'],{req:1}],['trial','switch',['Activer l’essai gratuit de 7 jours','Enable 7-day free trial'],{createOnly:1,def:true}]],
 cols:[{k:'name',label:['Entreprise','Company'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.owner)} · ${esc(r.ownerEmail)}</div>${r.code?`<div class="xs"><code>${esc(r.code)}</code></div>`:''}`},{k:'country',label:['Pays','Country'],render:r=>esc(r.country+(r.city?' · '+r.city:''))},{k:'plan',label:['Forfait','Plan'],render:r=>esc(refLabel('plans',r.plan))+' <span class="muted xs">'+esc(lb(r.cycle==='annual'?['annuel','annual']:['mensuel','monthly']))+'</span>'},{k:'end',label:['Échéance','Ends'],render:r=>fmtDate(r.end)},{k:'status',label:['Statut','Status'],render:r=>statusBadge('companies',r.status)}],filters:['status','country','plan'],
 kpis:()=>{const c=PLATFORM.companies;return [{k:['Total','Total'],v:c.length},{k:['Actives','Active'],v:c.filter(x=>x.status==='active').length},{k:['En essai','In trial'],v:c.filter(x=>x.status==='trial').length},{k:['Suspendues / en attente','Suspended / pending'],v:c.filter(x=>['suspended','pending'].includes(x.status)).length,tone:'dn'}]},
 afterSave:(rec,mode)=>{if(mode==='create'){const c=COUNTRIES.find(x=>x[0]===rec.country)||COUNTRIES[0];rec.cc=c[3];rec.tz=c[2];rec.start=today();rec.status=rec.trial?'trial':'pending';rec.end=addD(today(),rec.trial?7:30);rec.trialEnd=rec.trial?rec.end:'';rec.users=0;rec.storage=0;rec.docs=0;rec.api=0;rec.cur2=defSecCur(rec.currency,rec.cc);const p=PLATFORM.plans.find(x=>x.id===rec.plan);PLATFORM.subs.unshift({id:uid('s'),company:rec.id,plan:rec.plan,cycle:rec.cycle,start:rec.start,end:rec.end,status:rec.trial?'trial':'pending',amount:p?p[rec.cycle==='annual'?'priceY':'priceM']:0});logAct('Création de l’espace « '+rec.name+' »'+(rec.trial?' (essai 7 jours activé)':''))}delete rec.trial},
 related:r=>{const p=PLATFORM.plans.find(x=>x.id===r.plan)||{users:1,storage:1,docs:1,api:1};const codeBox=r.code?`<div class="alert info" style="margin-bottom:6px">${ic('key','s')}<div><b>${esc(lb(['Code entreprise (permanent)','Company code (permanent)']))}</b><div class="row" style="margin-top:4px"><span class="code-pill"><code>${esc(r.code)}</code><button type="button" class="iconbtn sm" data-act="copy-code" data-v="${esc(r.code)}" aria-label="${esc(lb(['Copier','Copy']))}">${ic('copy','s')}</button></span></div><div class="xs" style="margin-top:4px">${esc(lb(['Généré à la création, il ne change jamais. Le responsable en a besoin pour se connecter.','Generated at creation, it never changes. The manager needs it to sign in.']))}</div></div></div>`:'';const row=(l,u,q)=>`<div style="margin:10px 0"><div class="row"><span>${esc(lb(l))}</span><span class="sp"></span><b>${fmtNum(u,1)} / ${fmtNum(q)}</b></div><div class="prog ${u/q>0.9?'bad':u/q>0.75?'warn':''}"><i style="width:${Math.min(100,100*u/q)}%"></i></div></div>`;return codeBox+`<h3 style="margin:16px 0 4px">${esc(lb(['Quotas du forfait','Plan quotas']))}</h3>${row(['Utilisateurs','Users'],r.users,p.users)}${row(['Stockage (Go)','Storage (GB)'],r.storage,p.storage)}${row(['Documents','Documents'],r.docs,p.docs)}${row(['Appels API / mois','API calls / month'],r.api,p.api)}<p class="sm muted">${esc(lb(['Les données financières internes de l’entreprise ne sont pas affichées ici.','The company’s internal financial data is not shown here.']))}</p>`},
 acts:[{id:'activate',label:['Activer (essai 7 jours)','Activate (7-day trial)'],perm:'edit',primary:true,when:r=>r.status==='pending',run:r=>{r.status='trial';r.end=addD(today(),7);r.trialEnd=r.end;logAct('Activation de « '+r.name+' » (essai 7 jours)');okToast(['Entreprise activée','Company activated'],r.name)}},
  {id:'suspend',label:['Suspendre','Suspend'],perm:'edit',when:r=>['active','trial'].includes(r.status),confirm:{danger:true,title:['Suspendre cette entreprise ?','Suspend this company?'],text:['Ses utilisateurs ne pourront plus se connecter. Les données sont conservées.','Its users will no longer be able to sign in. Data is preserved.']},run:r=>{r.prevStatus=r.status;r.status='suspended';logAct('Suspension de « '+r.name+' »');toast('warning',lb(['Entreprise suspendue','Company suspended']),r.name)}},
  {id:'reactivate',label:['Réactiver','Reactivate'],perm:'edit',primary:true,when:r=>r.status==='suspended',run:r=>{r.status=r.prevStatus||'active';logAct('Réactivation de « '+r.name+' »');okToast(['Entreprise réactivée','Company reactivated'],r.name)}},
  {id:'plan',label:['Modifier la formule','Change plan'],perm:'edit',run:r=>{openMini({title:['Changer de formule','Change plan'],fields:[['plan','ref',['Nouveau forfait','New plan'],{req:1,ref:'plans',def:r.plan}],['cycle','select',['Facturation','Billing'],{req:1,opts:[['monthly',['Mensuelle','Monthly']],['annual',['Annuelle','Annual']]],def:r.cycle}]],onSubmit:v=>{r.plan=v.plan;r.cycle=v.cycle;const s=PLATFORM.subs.find(x=>x.company===r.id);const p=PLATFORM.plans.find(x=>x.id===v.plan);if(s){s.plan=v.plan;s.cycle=v.cycle;s.amount=p[v.cycle==='annual'?'priceY':'priceM']}logAct('Changement de formule de « '+r.name+' » : '+p.name);okToast(['Formule modifiée','Plan changed'],p.name);return true}});return false}},
  {id:'tech',label:['Infos techniques (support)','Technical info (support)'],perm:'view',run:r=>{openCustom({title:['Informations techniques','Technical information'],body:()=>`<dl class="kv"><dt>Tenant ID</dt><dd><code>${esc(r.id)}-${esc(slug(r.name)).slice(0,12)}</code></dd><dt>${esc(lb(['Fuseau horaire','Timezone']))}</dt><dd>${esc(r.tz)}</dd><dt>${esc(lb(['Devise','Currency']))}</dt><dd>${esc(r.currency)}</dd><dt>${esc(lb(['Utilisateurs','Users']))}</dt><dd>${r.users}</dd><dt>${esc(lb(['Version','Version']))}</dt><dd>KinApp 1.0 (démo)</dd></dl><p class="sm muted" style="margin-top:12px">${esc(lb(['Consultation tracée dans l’historique administratif.','Viewing is logged in the admin history.']))}</p>`});logAct('Consultation des informations techniques de « '+r.name+' »');return false}},
  {id:'finaccess',label:['Demander l’accès financier','Request financial access'],perm:'delete',confirm:{danger:true,typed:'AUTORISER',title:['Accès aux données financières','Financial data access'],text:['Accès strictement contrôlé, autorisé et tracé. Il exige l’accord du responsable de l’entreprise. Dans ce prototype, aucun accès n’est ouvert.','Strictly controlled, authorized and logged access. It requires the company manager’s consent. In this prototype no access is opened.']},run:r=>{logAct('Demande d’accès financier à « '+r.name+' » (tracée)');toast('info',lb(['Demande tracée','Request logged']),lb(['Aucun accès accordé automatiquement.','No access granted automatically.']))}}],
 seed:null,pkey:'companies'});
alias('trials','companies',{title:['Essais gratuits','Free trials'],single:['Essai gratuit','Free trial'],scope:'platform',pkey:'companies',wkey:'companies',base:r=>r.status==='trial',noNew:true,noDel:true,filters:[],kpis:null,sub:['Essai de 7 jours activé à la création. Notifications avant la fin.','7-day trial enabled at creation. Notifications before it ends.'],
 cols:[{k:'name',label:['Entreprise','Company'],render:r=>`<b>${esc(r.name)}</b>`},{k:'start',label:['Début','Start'],render:r=>fmtDate(r.start)},{k:'end',label:['Fin','Ends'],render:r=>{const d=diffD(r.end,today());return fmtDate(r.end)+' '+badge(d<=2?'red':'blue',d+' '+lb(['j restants','d left']))}},{k:'plan',label:['Forfait visé','Target plan'],render:r=>esc(refLabel('plans',r.plan))}],
 acts:[{id:'ext',label:['Prolonger de 7 jours','Extend by 7 days'],perm:'edit',primary:true,run:r=>{r.end=addD(r.end,7);r.trialEnd=r.end;logAct('Essai prolongé de « '+r.name+' »');okToast(['Essai prolongé','Trial extended'],fmtDate(r.end))}},{id:'conv',label:['Convertir en abonnement','Convert to subscription'],perm:'edit',run:r=>{r.status='active';r.end=addD(today(),r.cycle==='annual'?365:30);logAct('Essai converti en abonnement : '+r.name);okToast(['Abonnement activé','Subscription activated'],r.name)}}]});
def('cusers',{scope:'platform',title:['Comptes de l’administration centrale','Central admin accounts'],single:['Compte central','Central account'],
 sub:['Créés uniquement par l’administration centrale autorisée. Les actions sensibles sont enregistrées.','Created only by authorized central administration. Sensitive actions are logged.'],
 st:{active:['Actif','Active','green'],suspended:['Suspendu','Suspended','orange']},
 fields:[['name','text',['Nom complet','Full name'],{req:1,minLen:3}],['email','email',['E-mail','E-mail'],{req:1,unique:1}],['phone','tel',['Téléphone','Phone'],{req:1}],['crole','select',['Profil','Profile'],{req:1,opts:Object.entries(CROLES).map(([k,v])=>[k,v.n]),def:'support'}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'name',label:['Nom','Name'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.email)}</div>`},{k:'crole',label:['Profil','Profile'],render:r=>esc(lb(CROLES[r.crole].n))},{k:'twofa',label:['2FA','2FA'],render:r=>r.twofa?badge('green',lb(['Activée','On'])):badge('gray',lb(['Non','Off']))},{k:'last',label:['Dernière connexion','Last sign-in'],render:r=>fmtDate(r.last)},{k:'status',label:['Statut','Status'],render:r=>statusBadge('cusers',r.status)}],filters:['status','crole'],deletable:r=>r.crole!=='super',pkey:'cusers',
 validate:(v,m)=>{if(v.crole==='support'&&v.status==='active'){const n=PLATFORM.cusers.filter(u=>u.crole==='support'&&u.status==='active'&&u.id!==(m&&m.id)).length;if(n>=SUP_MAX)return {crole:lb(['Limite atteinte : l’équipe de support compte au plus '+SUP_MAX+' techniciens actifs.','Limit reached: the support team has at most '+SUP_MAX+' active technicians.'])}}return null},
 afterSave:(rec,m)=>{if(m==='create'){rec.central=true;rec.twofa=false;rec.last=''}logAct((m==='create'?'Création':'Modification')+' du compte central '+rec.name)}});
def('plans',{scope:'platform',title:['Offres et forfaits','Plans & pricing'],single:['Forfait','Plan'],hist:false,
 sub:['Toutes les entreprises ont accès aux mêmes modules. Les formules diffèrent par leurs quotas. Les tarifs définitifs seront configurés ultérieurement.','All companies access the same modules. Plans differ by quotas. Final prices will be configured later.'],
 fields:[['name','text',['Nom du forfait','Plan name'],{req:1,unique:1}],['priceM','number',['Prix mensuel (USD)','Monthly price (USD)'],{req:1,min:0}],['priceY','number',['Prix annuel (USD)','Annual price (USD)'],{req:1,min:0}],['users','number',['Utilisateurs max.','Max users'],{req:1,min:1}],['storage','number',['Stockage (Go)','Storage (GB)'],{req:1,min:1}],['docs','number',['Documents','Documents'],{req:1,min:1}],['api','number',['Appels API / mois','API calls / month'],{req:1,min:0}],['active','switch',['Offre active','Active plan'],{def:true}]],
 cols:[{k:'name',label:['Forfait','Plan'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.desc||'')}</div>`},{k:'priceM',label:['Mensuel','Monthly'],num:true,render:r=>money(r.priceM,'USD')},{k:'priceY',label:['Annuel','Annual'],num:true,render:r=>money(r.priceY,'USD')},{k:'users',label:['Utilisateurs','Users'],num:true},{k:'storage',label:['Stockage','Storage'],num:true,render:r=>r.storage+' Go'},{k:'api',label:['API / mois','API / mo.'],num:true,render:r=>fmtNum(r.api)},{id:'n',label:['Entreprises','Companies'],num:true,render:r=>PLATFORM.companies.filter(c=>c.plan===r.id).length}],
 deletable:r=>!PLATFORM.companies.some(c=>c.plan===r.id),pkey:'plans',afterSave:(rec,m)=>{logAct((m==='create'?'Création':'Modification')+' du forfait '+rec.name)}});
def('subs',{scope:'platform',title:['Abonnements','Subscriptions'],single:['Abonnement','Subscription'],hist:false,noNew:true,noDel:true,
 sub:['Renouvellement manuel uniquement : aucun prélèvement automatique.','Manual renewal only: no automatic debit.'],
 st:{active:['Actif','Active','green'],trial:['Essai','Trial','blue'],expired:['Expiré','Expired','gray'],suspended:['Suspendu','Suspended','red'],pending:['En attente','Pending','orange']},
 fields:[['company','ref',['Entreprise','Company'],{ref:'companies'}],['end','date',['Échéance','Ends'],{req:1}]],
 cols:[{k:'company',label:['Entreprise','Company'],render:r=>`<b>${esc(coName(r.company))}</b>`},{k:'plan',label:['Forfait','Plan'],render:r=>esc(refLabel('plans',r.plan))},{k:'cycle',label:['Cycle','Cycle'],render:r=>esc(lb(r.cycle==='annual'?['Annuel','Annual']:['Mensuel','Monthly']))},{k:'end',label:['Échéance','Ends'],render:r=>{const d=diffD(r.end,today());return fmtDate(r.end)+(r.status==='active'&&d<=14&&d>=0?' '+badge('orange',d+' '+lb(['j','d'])):'')}},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount,'USD')},{k:'status',label:['Statut','Status'],render:r=>statusBadge('subs',r.status)}],filters:['status','plan'],pkey:'subs',
 kpis:()=>{const s=PLATFORM.subs;return [{k:['Actifs','Active'],v:s.filter(x=>x.status==='active').length},{k:['Expirés','Expired'],v:s.filter(x=>x.status==='expired').length,tone:'dn'},{k:['Expirent sous 14 j','Expiring in 14 d'],v:s.filter(x=>x.status==='active'&&diffD(x.end,today())<=14&&diffD(x.end,today())>=0).length},{k:['Revenu récurrent mensuel','Monthly recurring revenue'],v:money(sum(s.filter(x=>x.status==='active'),x=>x.cycle==='annual'?x.amount/12:x.amount),'USD')}]},
 acts:[{id:'renew',label:['Renouveler manuellement','Renew manually'],perm:'edit',primary:true,run:r=>{r.end=addD(r.end>today()?r.end:today(),r.cycle==='annual'?365:30);r.status='active';const c=PLATFORM.companies.find(x=>x.id===r.company);if(c){c.end=r.end;if(['expired','trial'].includes(c.status))c.status='active'}logAct('Renouvellement de l’abonnement de « '+coName(r.company)+' »');okToast(['Abonnement renouvelé','Subscription renewed'],fmtDate(r.end))}}]});
def('pay',{scope:'platform',title:['Paiements des abonnements','Subscription payments'],single:['Paiement','Payment'],hist:false,
 sub:['Les paiements nécessitant une vérification sont validés manuellement par l’administration centrale.','Payments requiring verification are validated manually by the central administration.'],
 st:{pending:['À vérifier','To verify','orange'],validated:['Validé','Validated','green'],rejected:['Rejeté','Rejected','red']},
 fields:[['company','ref',['Entreprise','Company'],{req:1,ref:'companies'}],['plan','ref',['Forfait','Plan'],{req:1,ref:'plans'}],['cycle','select',['Cycle','Cycle'],{req:1,opts:[['monthly',['Mensuel','Monthly']],['annual',['Annuel','Annual']]]}],['method','select',['Moyen de paiement','Method'],{req:1,opts:[['mobile','Mobile Money'],['card',['Carte bancaire','Bank card']],['bank',['Virement bancaire','Bank transfer']]],def:'mobile'}],['ref','text',['Référence de paiement','Payment reference'],{req:1,unique:1}],['amount','number',['Montant (USD)','Amount (USD)'],{req:1,min:0.01}],['date','date',['Date','Date'],{req:1,def:today}],['proof','file',['Justificatif','Proof'],{accept:'pdf,jpg,jpeg,png,webp'}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'company',label:['Entreprise','Company'],render:r=>`<b>${esc(coName(r.company))}</b>`},{k:'method',label:['Moyen','Method'],render:r=>esc(pmLabel(r.method))},{k:'ref',label:['Référence','Reference']},{k:'amount',label:['Montant','Amount'],num:true,render:r=>money(r.amount,'USD')},{k:'status',label:['Statut','Status'],render:r=>statusBadge('pay',r.status)}],filters:['status','method'],pkey:'pay',editable:r=>r.status==='pending',deletable:r=>false,
 kpis:()=>{const p=PLATFORM.pay;const m=mKey(today());return [{k:['Reçus ce mois','Received this month'],v:money(sum(p.filter(x=>x.status==='validated'&&mKey(x.date)===m),x=>x.amount),'USD')},{k:['En attente de validation','Awaiting validation'],v:p.filter(x=>x.status==='pending').length,tone:'dn'},{k:['Montant en attente','Pending amount'],v:money(sum(p.filter(x=>x.status==='pending'),x=>x.amount),'USD')},{k:['Rejetés','Rejected'],v:p.filter(x=>x.status==='rejected').length}]},
 related:r=>`<div class="alert info" style="margin-top:14px">${ic('file','s')}<div>${esc(lb(['Justificatif','Proof']))} : <b>${esc(r.proof||'—')}</b></div></div>`,
 acts:[{id:'ok',label:['Valider le paiement','Validate payment'],perm:'edit',primary:true,tone:'pri',when:r=>r.status==='pending',run:r=>{r.status='validated';const s=PLATFORM.subs.find(x=>x.company===r.company);const c=PLATFORM.companies.find(x=>x.id===r.company);if(s){s.end=addD(s.end>today()?s.end:today(),r.cycle==='annual'?365:30);s.status='active'}if(c){c.end=s?s.end:c.end;if(['expired','trial','pending'].includes(c.status))c.status='active'}logAct('Validation du paiement '+r.ref+' ('+pmLabel(r.method)+')');okToast(['Paiement validé — abonnement prolongé','Payment validated — subscription extended'],coName(r.company))}},
  {id:'no',label:['Rejeter','Reject'],perm:'edit',when:r=>r.status==='pending',confirm:{danger:true,title:['Rejeter ce paiement ?','Reject this payment?'],text:['L’entreprise sera notifiée.','The company will be notified.']},run:r=>{r.status='rejected';logAct('Rejet du paiement '+r.ref);toast('warning',lb(['Paiement rejeté','Payment rejected']),r.ref)}}]});
alias('payhist','pay',{title:['Historique des paiements','Payment history'],single:['Paiement','Payment'],scope:'platform',pkey:'pay',wkey:'pay',ro:true,noNew:true,noDel:true,acts:[],kpis:null,filters:['status','method']});
def('tickets',{scope:'platform',title:['Support','Support'],single:['Ticket','Ticket'],hist:false,
 st:{open:['Ouvert','Open','red'],pending:['En attente','Pending','orange'],closed:['Clos','Closed','gray']},
 fields:[['company','ref',['Entreprise','Company'],{req:1,ref:'companies'}],['subject','text',['Objet','Subject'],{req:1,minLen:4,full:1}],['prio','select',['Priorité','Priority'],{req:1,opts:[['low',['Basse','Low']],['normal',['Normale','Normal']],['high',['Haute','High']]],def:'normal'}],['owner','text',['Assigné à','Assigned to'],{def:()=>S.user.name}],['status','status',['Statut','Status'],{}]],
 cols:[{k:'number',label:['Ticket','Ticket'],render:r=>`<b>${esc(r.number)}</b>`},{k:'company',label:['Entreprise','Company'],render:r=>esc(coName(r.company))},{k:'subject',label:['Objet','Subject']},{k:'prio',label:['Priorité','Priority'],render:r=>badge(r.prio==='high'?'red':r.prio==='normal'?'blue':'gray',lb({low:['Basse','Low'],normal:['Normale','Normal'],high:['Haute','High']}[r.prio]))},{k:'owner',label:['Assigné','Assigned']},{k:'status',label:['Statut','Status'],render:r=>statusBadge('tickets',r.status)}],filters:['status','prio'],pkey:'tickets',num:'SUP',
 afterSave:(rec,m)=>{if(m==='create'){rec.number='SUP-'+(1043+PLATFORM.tickets.length);rec.date=today()}},
 acts:[{id:'close',label:['Clore','Close'],perm:'edit',primary:true,when:r=>r.status!=='closed',run:r=>{r.status='closed';logAct('Ticket '+r.number+' clos');okToast(['Ticket clos','Ticket closed'],r.number)}}]});
def('audit',{scope:'platform',title:['Historique des activités administratives','Admin activity history'],single:['Activité','Activity'],ro:true,noDel:true,hist:false,fields:[['who','text',['Auteur','Author'],{}]],
 cols:[{k:'ts',label:['Date et heure','Date & time'],render:r=>fmtDT(r.ts)},{k:'who',label:['Auteur','Author'],render:r=>`<b>${esc(r.who)}</b>`},{k:'txt',label:['Action','Action']},{k:'ip',label:['IP','IP']},{k:'sens',label:['Sensible','Sensitive'],render:r=>r.sens?badge('orange',lb(['Sensible','Sensitive'])):'—'}],filters:[],sort:(a,b)=>b.ts.localeCompare(a.ts),pkey:'audit'});

/* ---------- Inventaires ---------- */
const invOpen=r=>r.status==='draft'||r.status==='revision';
def('inventories',{mod:'stock',title:['Inventaires physiques','Physical inventories'],single:['Inventaire','Inventory'],num:'INV',lines:{mode:'inv',title:['Comptage','Count']},sheet:true,
 sub:['Comptage manuel ou par code-barres, comparaison théorique / physique, justification des écarts et validation avant ajustement.','Manual or barcode counting, system vs physical comparison, gap justification and validation before adjustment.'],
 st:{draft:['En cours de comptage','Counting','gray'],pending:['À valider (Ajustements)','Pending (Adjustments)','orange'],revision:['À modifier','To amend','blue'],validated:['Validé','Validated','green'],rejected:['Rejeté','Rejected','red']},
 fields:[F_DATE,['kind','select',['Portée','Scope'],{req:1,opts:[['full',['Inventaire complet','Full inventory']],['partial',['Inventaire partiel','Partial inventory']]],def:'partial'}],['note','textarea',['Justification des écarts','Gap justification'],{hint:['Obligatoire pour valider si des écarts existent.','Required to validate when gaps exist.']}]],
 cols:[{k:'number',label:['N°','No.'],render:r=>`<b>${esc(r.number)}</b>`},{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'kind',label:['Portée','Scope'],render:r=>esc(lb(r.kind==='full'?['Complet','Full']:['Partiel','Partial']))},{id:'n',label:['Références','Items'],num:true,render:r=>(r.lines||[]).length},{id:'gaps',label:['Écarts','Gaps'],num:true,render:r=>{const g=(r.lines||[]).filter(l=>l.cnt!==''&&l.cnt!=null&&(+l.cnt)!==(+l.sys)).length;return g?`<b style="color:var(--orange-text)">${g}</b>`:'0'}},stc('inventories')],filters:['status','kind'],editable:r=>r.status==='draft'||r.status==='revision',deletable:isDraft,
 toolbar:()=>rcan('inventories','create')?`<button class="btn" data-act="inv-full">${ic('box','s')} ${esc(lb(['Inventaire complet','Full inventory']))}</button>`:'',
 acts:[{id:'scan',label:['Comptage par code-barres','Barcode count'],perm:'edit',when:invOpen,run:r=>{openMini({title:['Comptage par code-barres','Barcode counting'],submitLabel:['Compter','Count'],note:[`Saisissez ou scannez un code-barres : la quantité comptée est incrémentée dans ${r.number}.`,`Type or scan a barcode: the counted quantity is incremented in ${r.number}.`],fields:[['code','text',['Code-barres','Barcode'],{req:1,pattern:/^\d{8,14}$/,patternMsg:['Code numérique de 8 à 14 chiffres','Numeric code, 8–14 digits']}]],
   onSubmit:v=>{const p=store('products').find(x=>x.barcode===v.code);if(!p){toast('error',lb(['Code-barres inconnu','Unknown barcode']),v.code);return false}let l=r.lines.find(x=>x.pid===p.id);if(!l){l={pid:p.id,sys:stockOf(p.id),cnt:0};r.lines.push(l)}l.cnt=(+l.cnt||0)+1;toast('success',p.name,lb(['Compté : ','Counted: '])+l.cnt);return false}});return false}},
  {id:'submit',label:['Terminer le comptage','Finish counting'],perm:'edit',primary:true,when:invOpen,run:r=>{if((r.lines||[]).some(l=>l.cnt===''||l.cnt==null)){toast('error',lb(['Comptage incomplet','Incomplete count']),lb(['Saisissez une quantité comptée pour chaque ligne.','Enter a counted quantity on every line.']));return false}r.status='pending';r.countedBy=S.user.name;r.revNote='';addHist(r,'Comptage terminé — envoyé aux Ajustements');logAct('Inventaire envoyé aux ajustements : '+r.number,'stock');okToast(['Inventaire envoyé aux Ajustements','Inventory sent to Adjustments'],r.number+' · '+lb(['il attend la validation','awaiting validation']))}}],
 related:r=>{const g=(r.lines||[]).filter(l=>l.cnt!==''&&(+l.cnt)!==(+l.sys));return (g.length?`<h3 style="margin:14px 0 6px">${esc(lb(['Écarts identifiés','Gaps found']))}</h3>${g.map(l=>`<div class="list-line"><span>${esc(refLabel('products',l.pid))}</span><span class="sp"></span><span class="muted">${fmtNum(l.sys)} → ${fmtNum(l.cnt)}</span><b style="color:var(--${(l.cnt-l.sys)>0?'green-text':'red-text'})">${l.cnt-l.sys>0?'+':''}${fmtNum(l.cnt-l.sys,2)}</b></div>`).join('')}<p class="sm muted" style="margin-top:8px">${esc(r.note||'')}</p>`:'')+(r.revNote?`<div class="alert warn" style="margin-top:12px">${ic('info','s')}<div><b>${esc(lb(['Modification demandée','Changes requested']))}</b><div class="sm">${esc(r.revNote)}</div></div></div>`:'')+(r.rejNote?`<div class="alert err" style="margin-top:12px">${ic('info','s')}<div><b>${esc(lb(['Inventaire rejeté : le stock n’a pas été modifié','Inventory rejected: stock was not changed']))}</b><div class="sm">${esc(r.rejNote)}</div></div></div>`:'')},
 seed:(db)=>[0,1].map(i=>{const ps=db.products.filter(p=>p.type==='product').slice(i*6,i*6+5);const lines=ps.map((p,j)=>({pid:p.id,sys:20+j*3,cnt:20+j*3+(j===1?-2:0)}));return {id:'iv'+i,number:'INV-'+new Date().getFullYear()+'-'+String(i+1).padStart(4,'0'),date:dateAgo(80+i*90),kind:'partial',status:'validated',adjusted:1,note:'Casse constatée au rayon',lines,hist:[],tplVer:3}})});
ACT['inv-full']=()=>{if(!guard('stock','create'))return;const db=curDB();const lines=db.products.filter(p=>p.type==='product').map(p=>({pid:p.id,sys:stockOf(p.id),cnt:''}));const rec={id:uid('inv'),number:nextNum('inventories'),date:today(),kind:'full',status:'draft',lines,hist:[],tplVer:db.settings.branding.tplVersion,createdAt:today()};db.inventories.unshift(rec);okToast(['Inventaire complet créé','Full inventory created'],rec.number+' — '+lines.length+' '+lb(['références','items']));afterMutation('inventories');openForm('inventories',rec.id)};
/* ---------- Ajustements : inventaires terminés à valider / rejeter / renvoyer pour modification ---------- */
const invGaps=r=>(r.lines||[]).filter(l=>l.cnt!==''&&l.cnt!=null&&(+l.cnt)!==(+l.sys));
const invQ=n=>fmtNum(n,Number.isInteger(+n)?0:2);
function invPendingPanel(){
  const db=curDB(),list=(db.inventories||[]).filter(r=>r.status==='pending'),ok=can('stock','validate');
  const head=n=>`<div class="card-h"><h3>${esc(lb(['Inventaires à valider','Inventories to validate']))}</h3><span class="sp"></span>${badge(n?'orange':'gray',String(n))}</div>`;
  if(!list.length)return `<div class="card" style="margin-bottom:14px">${head(0)}<div class="card-b muted sm">${esc(lb(['Aucun inventaire en attente. Quand un comptage est terminé dans Stocks > Inventaires, il arrive ici : vous pouvez le valider, le rejeter ou demander sa modification.','No inventory waiting. When a count is finished in Stock > Inventories it arrives here: you can validate it, reject it or ask for changes.']))}</div></div>`;
  const card=r=>{
    const g=invGaps(r),CAP=8,val=g.reduce((a,l)=>{const p=getRec('products',l.pid);return a+((+l.cnt)-(+l.sys))*(p?cumpOf(p,db):0)},0);
    return `<div style="border:1px solid var(--line);border-radius:12px;padding:12px 14px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><b>${esc(r.number)}</b>${badge('gray',lb(r.kind==='full'?['Complet','Full']:['Partiel','Partial']))}<span class="muted sm">${esc(fmtDate(r.date))}${r.countedBy?' · '+esc(r.countedBy):''} · ${(r.lines||[]).length} ${esc(lb(['référence(s)','item(s)']))}</span><span class="sp"></span>
      <button class="btn sm" type="button" data-act="inv-see" data-id="${esc(r.id)}">${esc(lb(['Voir le détail','View details']))}</button>
      ${ok?`<button class="btn sm" type="button" data-act="inv-rev" data-id="${esc(r.id)}">${ic('pencil','s')} ${esc(lb(['Modifier l’inventaire','Amend the inventory']))}</button><button class="btn sm dng" type="button" data-act="inv-no" data-id="${esc(r.id)}">${ic('x','s')} ${esc(lb(['Rejeter','Reject']))}</button><button class="btn sm pri" type="button" data-act="inv-ok" data-id="${esc(r.id)}">${ic('check','s')} ${esc(lb(['Valider','Validate']))}</button>`:`<span class="muted sm">${esc(lb(['Permission « Valider » requise','“Validate” permission required']))}</span>`}</div>
     ${g.length?`<div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>${esc(lb(['Produit','Product']))}</th><th class="r">${esc(lb(['Théorique','System']))}</th><th class="r">${esc(lb(['Compté','Counted']))}</th><th class="r">${esc(lb(['Écart','Gap']))}</th></tr></thead><tbody>${g.slice(0,CAP).map(l=>{const d=(+l.cnt)-(+l.sys);return `<tr><td>${esc(refLabel('products',l.pid))}</td><td class="num r">${invQ(l.sys)}</td><td class="num r">${invQ(l.cnt)}</td><td class="num r"><b style="color:var(--${d>0?'green-text':'red-text'})">${d>0?'+':'−'}${invQ(Math.abs(d))}</b></td></tr>`}).join('')}</tbody></table></div>
      <div class="sm muted" style="margin-top:6px">${g.length>CAP?esc(lb(['… et '+(g.length-CAP)+' autre(s) écart(s). ','… and '+(g.length-CAP)+' more gap(s). '])):''}${esc(lb([g.length+' écart(s) · impact sur la valeur du stock : ',g.length+' gap(s) · impact on stock value: ']))}<b>${val>=0?'+':'−'}${esc(money(Math.abs(val)))}</b></div>`
      :`<div class="sm muted" style="margin-top:8px">${esc(lb(['Aucun écart : le comptage correspond au stock.','No gap: the count matches stock.']))}</div>`}
     ${r.note?`<div class="sm" style="margin-top:6px"><span class="muted">${esc(lb(['Justification : ','Justification: ']))}</span>${esc(r.note)}</div>`:''}</div>`;
  };
  return `<div class="card" style="margin-bottom:14px">${head(list.length)}<div class="card-b col" style="gap:12px">${list.map(card).join('')}</div></div>`;
}
RES.adjusts.extra=()=>invPendingPanel();
RES.adjusts.sub=['Les inventaires terminés arrivent ici : validez-les (le stock est mis à jour), rejetez-les (le stock reste intact) ou renvoyez-les pour modification. Les ajustements exigent la permission « Valider ».','Finished inventories arrive here: validate them (stock is updated), reject them (stock stays untouched) or send them back for changes. Adjustments require the “Validate” permission.'];
const invPend=el=>{const r=getRec('inventories',el.dataset.id);return r&&r.status==='pending'?r:null};
ACT['inv-see']=el=>openView('inventories',el.dataset.id);
function invApplyOk(id){
  const db=curDB(),r=getRec('inventories',id);if(!r||r.status!=='pending')return;
  const gaps=invGaps(r);
  gaps.forEach(l=>{const p=getRec('products',l.pid);const d=(+l.cnt)-(+l.sys);addMove(db,{date:today(),pid:l.pid,type:'inventory',dir:d>0?'in':'out',qty:Math.abs(d),cost:p?cumpOf(p,db):0,ref:r.number})});
  db._mvv=(db._mvv||0)+1;r.status='validated';r.adjusted=gaps.length;r.validatedBy=S.user.name;r.validatedAt=today();r.revNote='';
  addHist(r,'Validé — '+gaps.length+' ajustement(s) : stock mis à jour');logAct('Inventaire validé '+r.number,'stock');
  okToast(['Stock mis à jour','Stock updated'],r.number+' · '+gaps.length+' '+lb(['écart(s) corrigé(s)','gap(s) corrected']));
  afterMutation('inventories');
}
ACT['inv-ok']=el=>{
  if(!guard('stock','validate'))return;const r=invPend(el);if(!r)return;const g=invGaps(r);
  const go=()=>confirmDlg({title:['Valider cet inventaire ?','Validate this inventory?'],yes:['Valider','Validate'],
    text:[g.length?`${g.length} écart(s) seront appliqués : le stock est mis à jour immédiatement et ces ajustements sont définitifs.`:'Aucun écart : l’inventaire sera simplement clôturé, le stock ne change pas.',g.length?`${g.length} gap(s) will be applied: stock is updated immediately and these adjustments are final.`:'No gap: the inventory will simply be closed, stock does not change.'],onYes:()=>invApplyOk(r.id)});
  if(g.length&&!(r.note||'').trim()){
    openMini({title:['Justification des écarts','Gap justification'],submitLabel:['Continuer','Continue'],note:['Indiquez la cause des écarts avant de valider.','State the cause of the gaps before validating.'],fields:[['note','textarea',['Justification','Justification'],{req:1,minLen:5}]],onSubmit:v=>{r.note=v.note;setTimeout(go,0);return true}});return;
  }
  go();
};
ACT['inv-no']=el=>{
  if(!guard('stock','validate'))return;const r=invPend(el);if(!r)return;
  openMini({title:['Rejeter l’inventaire '+r.number,'Reject inventory '+r.number],submitLabel:['Rejeter','Reject'],note:['Le stock reste intact : aucun ajustement n’est appliqué.','Stock stays untouched: no adjustment is applied.'],fields:[['reason','textarea',['Motif du rejet','Reason for rejection'],{req:1,minLen:3}]],
   onSubmit:v=>{r.status='rejected';r.rejNote=v.reason;r.rejectedBy=S.user.name;addHist(r,'Rejeté — stock inchangé : '+v.reason);logAct('Inventaire rejeté '+r.number,'stock');okToast(['Inventaire rejeté','Inventory rejected'],lb(['Le stock n’a pas été modifié.','Stock was not changed.']));setTimeout(()=>afterMutation('inventories'),0);return true}});
};
ACT['inv-rev']=el=>{
  if(!guard('stock','validate'))return;const r=invPend(el);if(!r)return;
  openMini({title:['Modifier l’inventaire '+r.number,'Amend inventory '+r.number],submitLabel:['Renvoyer pour modification','Send back for changes'],note:['L’inventaire retourne côté Inventaires, où le bouton Modifier devient disponible. Le stock reste intact.','The inventory goes back to Inventories, where the Edit button becomes available. Stock stays untouched.'],fields:[['reason','textarea',['Ce qu’il faut corriger','What to correct'],{req:1,minLen:3}]],
   onSubmit:v=>{r.status='revision';r.revNote=v.reason;addHist(r,'Renvoyé pour modification : '+v.reason);logAct('Inventaire renvoyé pour modification '+r.number,'stock');okToast(['Renvoyé côté Inventaires','Sent back to Inventories'],r.number+' · '+lb(['bouton Modifier disponible','Edit button available']));setTimeout(()=>afterMutation('inventories'),0);return true}});
};
alias('stocklevels','products',{title:['Niveaux de stock','Stock levels'],single:['Produit','Product'],base:r=>r.type==='product',noNew:true,noDel:true,filters:['cat'],
 sub:['Quantités, CUMP et valeur par produit. Chaque entreprise dispose d’un stock central unique.','Quantities, average cost and value per product. Each company has a single central stock.'],
 cols:[{k:'name',label:['Produit','Product'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.sku)}</div>`},{id:'q',label:['Quantité','Quantity'],num:true,sortv:r=>stockOf(r.id),render:(r,db)=>stockBadge(r,db)},{k:'minStock',label:['Seuil','Threshold'],num:true},{id:'cump',label:['CUMP','Avg cost'],num:true,sortv:(r,db)=>cumpOf(r,db),render:(r,db)=>money(cumpOf(r,db))},{id:'val',label:['Valeur','Value'],num:true,sortv:(r,db)=>stockOf(r.id,db)*cumpOf(r,db),render:(r,db)=>money(stockOf(r.id,db)*cumpOf(r,db))}],
 acts:[{id:'in',label:['Entrée','Stock in'],perm:'create',icon:'plus',run:r=>{if(!guard('stock','create'))return false;openForm('entries',null);S.modal.values.pid=r.id;S.modal.values.cost=cumpOf(r,curDB());renderModal();return false}}]});

/* ---------- Plan des routes (navigation) ---------- */
const NAV=[
 {id:'dashboard',icon:'dash',label:['Tableau de bord','Dashboard'],mod:'dashboard',items:[['dashboard',['Tableau de bord','Dashboard']],['my-day',['Mon rapport journalier','My daily report']]]},
 {id:'sales',icon:'cart',label:['Ventes','Sales'],mod:'sales',any:['sales','contacts','stock'],items:[['customers',['Clients','Customers']],{h:['Transactions','Transactions']},['quotes',['Devis','Quotes']],['dnotes',['Bons de livraison','Delivery notes']],['invoice-new',['Nouvelle facture','New invoice']],['invoices',['Factures','Invoices']],['returns',['Retours','Returns']],['refunds',['Remboursements','Refunds']],{h:['Produits et services','Products & services']},['products',['Produits','Products']],['services',['Services (sans stock)','Services']]]},
 {id:'expenses',icon:'card',label:['Dépenses','Expenses'],mod:'purchases',any:['purchases','accounting','contacts'],items:[['suppliers',['Fournisseurs','Suppliers']],{h:['Transactions','Transactions']},['expenses',['Dépenses','Expenses']],['preq',['Demandes d’achat','Purchase requests']],['porders',['Bons de commande','Purchase orders']],['receptions',['Réceptions','Goods receipts']],['sinvoices',['Factures fournisseurs','Supplier invoices']],['spayments',['Paiements fournisseurs','Supplier payments']],['debts',['Dettes','Debts']],['sreturns',['Retours fournisseurs','Supplier returns']],['screditnotes',['Avoirs fournisseurs','Supplier credit notes']],{h:['Historique','History']},['pricehist',['Historique des prix','Price history']],['purchasehist',['Historique des achats','Purchase history']],['supdocs',['Documents fournisseurs','Supplier documents']]]},
 {id:'projects',icon:'clock',label:['Projets et temps','Projects & time'],mod:'sales',any:['sales','hr'],items:[['projects',['Projets','Projects']],['timesheets',['Feuilles de temps','Time tracking']]]},
 {id:'hr',icon:'users',label:['Ressources humaines','Human resources'],mod:'hr',items:[{h:['Personnel','Staff']},['employees',['Employés','Employees']],['contracts',['Contrats','Contracts']],{h:['Organisation','Organization']},['departments',['Départements','Departments']],['positions',['Fonctions','Positions']],{h:['Temps de travail','Time']},['attendance',['Présences','Attendance']],['hr-qr',['Pointage QR code','QR check-in']],['hr-attset',['Heures et QR de présence','Attendance hours & QR']],['lates',['Retards','Lates']],['absences',['Absences','Absences']],['leaves',['Congés','Leave']],['schedules',['Horaires','Schedules']],['overtime',['Heures supplémentaires','Overtime']],{h:['Vie de l’équipe','Team']},['trainings',['Formations','Training']],['evaluations',['Évaluations','Evaluations']],['missions',['Missions','Missions']],['incidents',['Incidents','Incidents']],['announcements',['Annonces internes','Announcements']]]},
 {id:'payroll',icon:'brief',label:['Paie','Payroll'],mod:'hr',items:[{h:['Salaires','Salaries']},['payruns',['Paie mensuelle','Monthly payroll']],['payslips',['Bulletins de paie','Payslips']],['salaryadv',['Avances sur salaire','Advances']],['loans',['Prêts','Loans']],['benefits',['Avantages des employés','Employee benefits']],['deductions',['Retenues','Deductions']],['salaryhist',['Historique des salaires','Salary history']],{h:['Primes','Bonuses']},['prime-pay',['Paiement des primes','Pay bonuses']],['bonuses',['Primes saisies','Entered bonuses']],['primehist',['Historique des primes','Bonus history']]]},
 {id:'reports',icon:'chart',label:['Rapports','Reports'],mod:'reports',any:['reports','accounting'],items:[['rep-builder',['Générateur de rapports','Report builder']],['savedreports',['Rapports enregistrés','Saved reports']],{h:['Rapports financiers','Financial reports']},['acc-reports',['Rapports financiers','Financial reports'],'accounting'],['acc-pnl',['Compte de résultat','Income statement'],'accounting'],['acc-balance',['Bilan','Balance sheet'],'accounting'],['acc-trial',['Balance','Trial balance'],'accounting'],['acc-ledger',['Grand livre','General ledger'],'accounting'],['acc-recvdebt',['Créances et dettes','Receivables & debts'],'accounting']]},
 {id:'taxes',icon:'tag',label:['Taxes','Taxes'],mod:'accounting',items:[['tax-center',['Centre des taxes','Tax center'],'accounting'],['taxes',['Taux de taxe','Tax rates']]]},
 {id:'accounting',icon:'file',label:['Comptabilité','Accounting'],mod:'accounting',items:[['accounts',['Plan comptable','Chart of accounts']],['acc-cashbook',['Suivi de caisse','Cash book']],['jentries',['Écritures','Entries']],['journals',['Journaux','Journals']],['recurring',['Transactions récurrentes','Recurring transactions']],['fyears',['Exercices fiscaux','Fiscal years']],['currencies',['Devises','Currencies']],['fxrates',['Taux de change','Exchange rates']],['budgets',['Budgets','Budgets']],['assets',['Immobilisations','Fixed assets']],['depreciation',['Amortissements','Depreciation']]]},
 {id:'settings',icon:'sliders',label:['Paramètres','Settings'],mod:'settings',items:[['set-company',['Informations de l’entreprise','Company info']],['set-fiscal',['Fiscalité et comptabilité','Tax & accounting']],['members',['Utilisateurs','Users']],['roles',['Rôles','Roles']],['set-perms',['Permissions','Permissions']],['set-notif',['Notifications','Notifications']],['set-prefs',['Langue et formats','Language and formats']],['set-security',['Sécurité','Security']],['logins',['Historique des connexions','Sign-in history']],['apikeys',['API et intégrations','API & integrations']],['set-retention',['Conservation et archivage','Retention & archiving']],['archives',['Archives','Archives']],['set-subscription',['Abonnement','Subscription']]]},
 {sect:['Modules complémentaires KinApp','KinApp add-on modules']},
 {id:'commerce',icon:'star',label:['Commerce et caisse','Retail & POS'],mod:'sales',items:[['pos',['Point de vente (POS)','Point of sale']],['cashregs',['Caisses','Cash registers']],['promos',['Promotions','Promotions']],['promocodes',['Codes promotionnels','Promo codes']],['pricelists',['Tarifs multiples','Price lists']],['qtytiers',['Tarifs par quantité','Quantity pricing']],['discounts',['Remises clients','Customer discounts']],['targets',['Objectifs commerciaux','Sales targets']],['loyalty',['Fidélité clients','Loyalty']],['complaints',['Réclamations','Complaints']],{h:['Après-vente','After-sales']},['repairs',['Service après-vente','After-sales']],['warranties',['Garanties','Warranties']]]},
 {id:'stock',icon:'archive',label:['Stocks','Stock'],mod:'stock',items:[{h:['Catalogue','Catalog']},['categories',['Catégories','Categories']],['units',['Unités de mesure','Units']],['variants',['Variantes','Variants']],['kits',['Kits et packs','Kits & bundles']],['stk-labels',['Codes-barres et étiquettes','Barcodes & labels']],{h:['Stock','Stock']},['stocklevels',['Niveaux de stock','Stock levels']],['entries',['Entrées','Entries']],['exits',['Sorties','Exits']],['adjusts',['Ajustements','Adjustments']],['inventories',['Inventaires','Inventories']],['movements',['Historique des mouvements','Movement history']],['thresholds',['Seuils d’alerte','Alert thresholds']],['lots',['Lots et péremption','Lots & expiry']],{h:['Analyse','Analysis']},['stk-valuation',['Valorisation (CUMP)','Valuation (avg cost)']],['stk-compare',['Comparaison des prix fournisseurs','Supplier price comparison']],['stk-reorder',['Réapprovisionnement','Replenishment']]]},
 {id:'delivery',icon:'truck',label:['Livraisons et transport','Delivery & transport'],mod:'delivery',items:[['deliveries',['Livraisons','Deliveries']],['routes',['Itinéraires','Routes']],['drivers',['Livreurs','Drivers']],['vehicles',['Véhicules','Vehicles']],['carriers',['Transporteurs','Carriers']],['zones',['Zones et tarifs','Zones & rates']],['texp',['Dépenses de transport','Transport costs']],['fuel',['Carburant','Fuel']],['maint',['Maintenance','Maintenance']],['trips',['Historique des déplacements','Trip history']]]},
 {id:'documents',icon:'folder',label:['Documents','Documents'],mod:'documents',items:[['docs',['Documents et pièces jointes','Documents']],['doc-templates',['Modèles et en-têtes','Templates & headers']],['tplvers',['Historique des modèles','Template history']]]}
];
const NAV_ADMIN=[
 {id:'adm',icon:'building',label:['Administration centrale','Central administration'],items:[['adm-dashboard',['Tableau de bord central','Central dashboard']],['companies',['Entreprises','Companies']],['cusers',['Comptes centraux','Central accounts']],['subs',['Abonnements','Subscriptions']],['plans',['Offres et forfaits','Plans']],['adm-quotas',['Quotas','Quotas']],['pay',['Paiements','Payments']],['payhist',['Historique des paiements','Payment history']],['trials',['Essais gratuits','Free trials']],['sup-inbox',['Messagerie support','Support inbox']],['tickets',['Tickets','Tickets']],['adm-monitor',['Surveillance','Monitoring']],['adm-stats',['Statistiques globales','Global statistics']],['audit',['Activités administratives','Admin activity']]]}
];
const ADM_ROUTE_PAGE=k=>k.indexOf('adm-')===0?k:({companies:'adm-companies',cusers:'adm-cusers',subs:'adm-subs',plans:'adm-plans',pay:'adm-pay',payhist:'adm-pay',trials:'adm-trials',tickets:'adm-support','sup-inbox':'adm-support',audit:'adm-stats'}[k]||'adm-companies');
const ADM_PAGE_OF={'adm-dashboard':'adm-dashboard',companies:'adm-companies',cusers:'adm-companies',subs:'adm-subs',plans:'adm-plans','adm-quotas':'adm-quotas',pay:'adm-pay',payhist:'adm-pay',trials:'adm-trials',tickets:'adm-support','sup-inbox':'adm-support','adm-monitor':'adm-monitor','adm-stats':'adm-stats',audit:'adm-stats'};
function routeAllowed(id){
  if(!S.user)return false;
  if(S.user.central){if(['account','help'].includes(id))return true;const pg=ADM_PAGE_OF[id];return !!pg&&canAdminPage(pg)}
  if(S.user.agent)return id==='my-attendance';
  if(id==='support')return true;
  if(id==='payments'||id==='receipts')return false;
  if(id==='my-day')return true;
  if(!featRouteOk(id))return false;
  if(id==='invoice-new')return can('sales','create');
  if(id==='pos')return can('sales','create')||can('sales','view');
  if(['account','help','dashboard'].includes(id))return can('dashboard','view')||id!=='dashboard';
  const r=RES[id];if(r&&r.mod)return can(r.mod,'view');
  for(const g of NAV){if(!g.items)continue;for(const it of g.items){if(Array.isArray(it)&&it[0]===id)return can(it[2]||g.mod,'view')}}
  if(id==='pos')return can('sales','create')||can('sales','view');
  if(id==='invoice-new')return can('sales','create');
  return false;
}


/* =====================================================================
   Graphiques, tableaux de bord (entreprise + central), stocks (vues), point de vente
   ===================================================================== */
const CH={q:[],inst:{}};
function cc(){const s=getComputedStyle(document.documentElement);const g=n=>s.getPropertyValue(n).trim();return{fg:g('--fg'),muted:g('--muted'),line:g('--line'),blue:g('--brand'),bt:g('--brand-text'),orange:g('--orange'),green:g('--green'),red:g('--red'),surface:g('--surface')}}
function baseOpt(C,o){return Object.assign({color:[C.blue,C.orange,C.green,C.red,C.muted],textStyle:{color:C.muted,fontFamily:'Inter, system-ui, sans-serif'},tooltip:{trigger:'axis',backgroundColor:C.surface,borderColor:C.line,textStyle:{color:C.fg}},grid:{left:6,right:14,top:34,bottom:6,containLabel:true},legend:{top:0,textStyle:{color:C.muted},icon:'roundRect',itemWidth:10,itemHeight:10}},o)}
const axX=(C,data)=>({type:'category',data,axisLine:{lineStyle:{color:C.line}},axisTick:{show:false},axisLabel:{color:C.muted}});
const axY=C=>({type:'value',axisLabel:{color:C.muted,formatter:v=>Math.abs(v)>=1e6?(v/1e6)+'M':Math.abs(v)>=1e3?(v/1e3)+'k':v},splitLine:{lineStyle:{color:C.line}}});
function chartBox(id,option,cls){CH.q.push([id,option]);return `<div id="${id}" class="chart ${cls||''}" role="img" aria-label="chart"></div>`}
function flushCharts(){
  Object.values(CH.inst).forEach(c=>{try{c.dispose()}catch(e){}});CH.inst={};
  if(typeof echarts==='undefined'){CH.q.forEach(x=>{const e=document.getElementById(x[0]);if(e)e.innerHTML=`<div class="empty sm">${esc(lb(['Graphique indisponible (bibliothèque non chargée).','Chart unavailable (library not loaded).']))}</div>`});CH.q=[];return}
  CH.q.forEach(([id,opt])=>{const el=document.getElementById(id);if(!el)return;try{const c=echarts.init(el);c.setOption(opt);CH.inst[id]=c}catch(e){}});CH.q=[];
}
window.addEventListener('resize',()=>Object.values(CH.inst).forEach(c=>{try{c.resize()}catch(e){}}));

/* ---------- statistiques ---------- */
const liveInv=db=>db.invoices.filter(i=>!['draft','cancelled'].includes(i.status));
function periodRange(p){
  const t=new Date(),y=t.getFullYear(),m=t.getMonth(),to=today();let from,pf,pt;
  if(p==='month'){from=ymd(new Date(y,m,1));pf=ymd(new Date(y,m-1,1));pt=ymd(new Date(y,m,0))}
  else if(p==='quarter'){const q=Math.floor(m/3);from=ymd(new Date(y,q*3,1));pf=ymd(new Date(y,q*3-3,1));pt=ymd(new Date(y,q*3,0))}
  else if(p==='year'){from=y+'-01-01';pf=(y-1)+'-01-01';pt=(y-1)+'-12-31'}
  else{from=addD(to,-364);pf=addD(from,-365);pt=addD(from,-1)}
  return {from,to,pf,pt};
}
function periodStats(db,from,to){
  const inv=liveInv(db).filter(i=>i.date>=from&&i.date<=to);
  const rev=sum(inv,i=>i.sub||0),cogs=sum(inv,i=>i.cogs||0);
  const exp=sum(db.expenses.filter(e=>e.status==='paid'&&e.date>=from&&e.date<=to),e=>e.amount)+sum(db.payslips.filter(p=>p.status==='paid'&&(p.month+'-28')>=from&&(p.month+'-01')<=to),p=>p.gross)+sum((db.primehist||[]).filter(p=>p.paidAt>=from&&p.paidAt<=to),p=>p.total);
  return {rev,cogs,exp,profit:r2(rev-cogs-exp),cnt:inv.length};
}
const treasury=db=>balanceOf('521',db)+balanceOf('571',db)+balanceOf('5721',db);
const stockValue=db=>{const sm=stockMap(db);return sum(db.products.filter(p=>p.type==='product'),p=>sm[p.id]?Math.max(0,sm[p.id].qty)*sm[p.id].cump:0)};
function deltaHtml(cur,prev,goodUp=true){
  if(!S.ctx.dash||!S.ctx.dash.compare||!prev)return '';
  const p=(cur-prev)/Math.abs(prev)*100;if(!isFinite(p))return '';
  const up=p>=0;const good=up===goodUp;
  return `<div class="d ${good?'up':'dn'}">${up?'▲':'▼'} ${fmtNum(Math.abs(p),1)} % <span class="muted">${esc(lb(['vs période préc.','vs prev. period']))}</span></div>`;
}
/* ---------- catalogue de widgets ---------- */
const WG=[
 ['k-rev',['Chiffre d’affaires','Revenue'],3,'sales'],['k-exp',['Dépenses','Expenses'],3,'accounting'],['k-profit',['Bénéfices','Profit'],3,'accounting'],['k-cash',['Trésorerie','Cash position'],3,'accounting'],
 ['k-recv',['Créances clients','Receivables'],3,'sales'],['k-pay',['Dettes fournisseurs','Supplier debts'],3,'purchases'],['k-sales',['Nombre de ventes','Number of sales'],3,'sales'],['k-unpaid',['Factures impayées','Unpaid invoices'],3,'sales'],
 ['k-payroll',['Masse salariale','Payroll'],3,'hr'],['k-stockval',['Valeur du stock','Stock value'],3,'stock'],['k-register',['Caisse du jour','Today’s register'],3,'sales'],['k-present',['Présence du jour','Today’s attendance'],3,'hr'],['k-bonus',['Primes à payer','Bonuses to pay'],3,'hr'],
 ['c-trend',['Évolution des résultats','Results trend'],8,'sales'],['c-cat',['Ventes par catégorie','Sales by category'],4,'sales'],['c-top',['Produits les plus vendus','Best-selling products'],6,'sales'],['c-sellers',['Performances commerciales','Sales performance'],6,'sales'],['c-compare',['Comparaison de périodes','Period comparison'],6,'accounting'],
 ['w-stock',['État des stocks','Stock status'],6,'stock'],['w-invoices',['État des factures','Invoice status'],6,'sales'],['w-payroll',['Informations sur la paie','Payroll information'],6,'hr'],['w-activity',['Activités récentes','Recent activity'],6,'dashboard'],['w-alerts',['Alertes importantes','Important alerts'],6,'dashboard'],['w-attendance',['Présence et heures supplémentaires','Attendance and overtime'],6,'hr'],['w-support',['Support KinApp','KinApp support'],6,'dashboard']
];
const DASH_DEFAULT=['k-rev','k-exp','k-profit','k-cash','k-recv','k-pay','k-sales','k-unpaid','k-register','k-present','k-bonus','k-payroll','c-trend','c-cat','c-top','w-stock','w-alerts','w-activity','w-invoices','c-sellers','w-payroll','w-attendance','w-support','c-compare'];
const wgDef=id=>WG.find(w=>w[0]===id);
const dashKey=()=>'kin_dash_'+S.user.id+'_'+S.companyId;
function dashState(){
  if(S.ctx.dash&&S.ctx.dash.key===dashKey())return S.ctx.dash;
  let st=LS.get(dashKey(),null);const df=curDB().settings.defaultDash;
  if(!st)st=df?cloneV(df):{items:DASH_DEFAULT.map(id=>({id,w:wgDef(id)[2]})),period:'last12',compare:true};
  st.key=dashKey();st.edit=false;S.ctx.dash=st;return st;
}
function saveDash(){const st=S.ctx.dash;LS.set(dashKey(),{items:st.items,period:st.period,compare:st.compare})}
function wgVisible(id){const d=wgDef(id);return !!d&&can(d[3],'view')}
function kpiCard(label,val,extra){return `<div class="card kpi"><div class="k">${esc(lb(label))}</div><div class="v">${val}</div>${extra||''}</div>`}
function dashBody(id,X){
  const db=X.db,C=X.C,st=X.st,pv=X.pv;
  switch(id){
   case 'k-rev':return kpiCard(['Chiffre d’affaires','Revenue'],money(st.rev),deltaHtml(st.rev,pv.rev));
   case 'k-exp':return kpiCard(['Dépenses','Expenses'],money(st.exp),deltaHtml(st.exp,pv.exp,false));
   case 'k-profit':return kpiCard(['Bénéfices','Profit'],`<span style="color:var(--${st.profit>=0?'green-text':'red-text'})">${money(st.profit)}</span>`,deltaHtml(st.profit,pv.profit));
   case 'k-cash':return kpiCard(['Trésorerie','Cash position'],money(treasury(db)),`<div class="d muted">${esc(lb(['Caisse, Mobile Money, banque','Cash, Mobile Money, bank']))}</div>`);
   case 'k-recv':{const un=liveInv(db).filter(i=>unpaidSt.includes(i.status));return kpiCard(['Créances clients','Receivables'],money(sum(un,i=>i.balance)),`<div class="d dn">${money(sum(un.filter(i=>i.due<today()),i=>i.balance))} ${esc(lb(['échues','overdue']))}</div>`)}
   case 'k-pay':{const un=db.sinvoices.filter(i=>unpaidSt.includes(i.status));return kpiCard(['Dettes fournisseurs','Supplier debts'],money(sum(un,i=>i.balance)),`<div class="d muted">${un.length} ${esc(lb(['facture(s) à payer','invoice(s) to pay']))}</div>`)}
   case 'k-sales':return kpiCard(['Nombre de ventes','Number of sales'],fmtNum(st.cnt),deltaHtml(st.cnt,pv.cnt));
   case 'k-unpaid':{const un=liveInv(db).filter(i=>unpaidSt.includes(i.status));return kpiCard(['Factures impayées','Unpaid invoices'],un.length,`<div class="d dn">${un.filter(i=>i.due<today()).length} ${esc(lb(['en retard','late']))}</div>`)}
   case 'k-payroll':{const r=db.payruns[0];const ps=r?db.payslips.filter(p=>p.run===r.id):[];return kpiCard(['Masse salariale','Payroll'],money(sum(ps,p=>p.gross)),`<div class="d muted">${r?esc(mLabel(r.month))+' · '+esc(lb(['salaires et avantages, sans primes','salaries and benefits, no bonuses'])):''}</div>`)}
   case 'k-register':{const op=db.cashregs.filter(c=>c.status==='open'),tod=sum(db.payments.filter(p=>p.date===today()&&p.kind!=='out'),p=>p.amount);return kpiCard(['Caisse du jour','Today’s register'],money(tod),`<div class="d ${op.length?'muted':'dn'}">${op.length?op.length+' '+esc(lb(['caisse(s) ouverte(s)','open register(s)'])):esc(lb(['Aucune caisse ouverte','No open register']))}</div>`)}
   case 'k-present':{const act=db.employees.filter(e=>e.status==='active').length,att=db.attendance.filter(a=>a.date===today()&&(a.status==='present'||a.status==='late')),late=att.filter(a=>a.status==='late').length;return kpiCard(['Présence du jour','Today’s attendance'],att.length+' / '+act,`<div class="d ${late?'dn':'muted'}">${late} ${esc(lb(['en retard','late']))}</div>`)}
   case 'k-bonus':{const b=bonusDue(db);return kpiCard(['Primes à payer','Bonuses to pay'],money(b.total),`<div class="d ${b.late?'dn':'muted'}">${b.n?b.n+' '+esc(lb(['prime(s) · échéance ','bonus(es) · due ']))+esc(fmtDate(b.due)):esc(lb(['Rien en attente · prochaine échéance ','Nothing pending · next due date ']))+esc(fmtDate(b.due))}</div>`)}
   case 'k-stockval':return kpiCard(['Valeur du stock','Stock value'],money(stockValue(db)),`<div class="d muted">${esc(lb(['Au CUMP','At avg. cost']))}</div>`);
  }
  let title='',body='';const d=wgDef(id);title=lb(d[1]);
  switch(id){
   case 'c-trend':{const ms=monthsBack(12);const data=ms.map(m=>periodStats(db,m+'-01',m+'-31'));
     body=chartBox('ch-trend',baseOpt(C,{xAxis:axX(C,ms.map(mLabel)),yAxis:axY(C),series:[{name:lb(['CA','Revenue']),type:'line',smooth:true,symbol:'none',data:data.map(x=>Math.round(x.rev)),areaStyle:{opacity:.12},lineStyle:{width:2.5}},{name:lb(['Dépenses','Expenses']),type:'line',smooth:true,symbol:'none',data:data.map(x=>Math.round(x.exp)),lineStyle:{width:2}},{name:lb(['Bénéfice','Profit']),type:'line',smooth:true,symbol:'circle',symbolSize:5,data:data.map(x=>Math.round(x.profit)),lineStyle:{width:2,type:'dashed'}}]}));break}
   case 'c-cat':{const m={};liveInv(db).filter(i=>i.date>=X.rng.from&&i.date<=X.rng.to).forEach(i=>(i.lines||[]).forEach(l=>{const p=db.products.find(x=>x.id===l.pid);const k=p?lb((db.categories.find(c=>c.id===p.cat)||{name:'—'}).name):'—';m[k]=(m[k]||0)+l.qty*l.price*(1-(l.disc||0)/100)}));
     const data=Object.entries(m).map(([name,value])=>({name,value:Math.round(value)}));
     body=data.length?chartBox('ch-cat',baseOpt(C,{tooltip:{trigger:'item',backgroundColor:C.surface,borderColor:C.line,textStyle:{color:C.fg}},legend:{bottom:0,textStyle:{color:C.muted},icon:'circle'},grid:undefined,series:[{type:'pie',radius:['45%','70%'],center:['50%','44%'],data,label:{show:false},itemStyle:{borderColor:C.surface,borderWidth:2}}]}),'sm'):emptyMini();break}
   case 'c-top':{const m={};liveInv(db).filter(i=>i.date>=X.rng.from&&i.date<=X.rng.to).forEach(i=>(i.lines||[]).forEach(l=>{m[l.pid]=(m[l.pid]||0)+l.qty*l.price*(1-(l.disc||0)/100)}));
     const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6).reverse();
     body=top.length?chartBox('ch-top',baseOpt(C,{legend:undefined,grid:{left:6,right:20,top:8,bottom:6,containLabel:true},xAxis:axY(C),yAxis:{type:'category',data:top.map(x=>String(refLabel('products',x[0])).slice(0,22)),axisLabel:{color:C.muted},axisLine:{lineStyle:{color:C.line}},axisTick:{show:false}},series:[{type:'bar',data:top.map(x=>Math.round(x[1])),barWidth:14,itemStyle:{borderRadius:[0,4,4,0]}}]}),'sm'):emptyMini();break}
   case 'c-sellers':{const mk=mKey(today());const t=db.targets.filter(x=>x.month===mk);
     body=t.length?chartBox('ch-sellers',baseOpt(C,{xAxis:axX(C,t.map(x=>x.seller.split(' ')[0])),yAxis:axY(C),series:[{name:lb(['Objectif','Target']),type:'bar',data:t.map(x=>Math.round(x.target)),itemStyle:{opacity:.35,borderRadius:[4,4,0,0]}},{name:lb(['Réalisé','Achieved']),type:'bar',data:t.map(x=>Math.round(x.achieved)),itemStyle:{borderRadius:[4,4,0,0]}}]}),'sm'):emptyMini();break}
   case 'c-compare':{const a=X.st,b=X.pv;body=chartBox('ch-compare',baseOpt(C,{xAxis:axX(C,[lb(['CA','Revenue']),lb(['Dépenses','Expenses']),lb(['Bénéfice','Profit'])]),yAxis:axY(C),series:[{name:lb(['Période en cours','Current period']),type:'bar',data:[a.rev,a.exp,a.profit].map(Math.round),itemStyle:{borderRadius:[4,4,0,0]}},{name:lb(['Période précédente','Previous period']),type:'bar',data:[b.rev,b.exp,b.profit].map(Math.round),itemStyle:{borderRadius:[4,4,0,0],opacity:.55}}]}),'sm');break}
   case 'w-stock':{const P=db.products.filter(p=>p.type==='product');const cnt={ok:0,low:0,out:0};P.forEach(p=>cnt[stockState(p,db)]++);const worst=P.filter(p=>stockState(p,db)!=='ok').sort((a,b)=>stockOf(a.id,db)-stockOf(b.id,db)).slice(0,4);
     body=`<div class="grid g2"><div>${chartBox('ch-stock',baseOpt(C,{tooltip:{trigger:'item',backgroundColor:C.surface,borderColor:C.line,textStyle:{color:C.fg}},legend:undefined,grid:undefined,color:[C.green,C.orange,C.red],series:[{type:'pie',radius:['52%','75%'],data:[{name:lb(['Suffisant','OK']),value:cnt.ok},{name:lb(['Sous le seuil','Below']),value:cnt.low},{name:lb(['Rupture','Out']),value:cnt.out}],label:{show:false},itemStyle:{borderColor:C.surface,borderWidth:2}}]}),'sm')}</div><div>${worst.map(p=>`<div class="list-line"><span class="sm">${esc(p.name)}</span><span class="sp"></span>${stockBadge(p,db)}</div>`).join('')||`<p class="muted sm">${esc(lb(['Aucun produit sous le seuil.','No product below threshold.']))}</p>`}<button class="btn sm" style="margin-top:8px" data-act="go" data-r="thresholds">${esc(lb(['Voir les seuils','View thresholds']))}</button></div></div>`;break}
   case 'w-invoices':{const m={};liveInv(db).concat(db.invoices.filter(i=>i.status==='draft')).forEach(i=>m[i.status]=(m[i.status]||0)+1);const order=['paid','partial','issued','overdue','draft'];
     body=chartBox('ch-inv',baseOpt(C,{legend:undefined,xAxis:axX(C,order.map(s=>lb(RES.invoices.st[s]))),yAxis:axY(C),series:[{type:'bar',data:order.map(s=>({value:m[s]||0,itemStyle:{color:{paid:C.green,partial:C.orange,issued:C.blue,overdue:C.red,draft:C.muted}[s],borderRadius:[4,4,0,0]}})),barWidth:28}]}),'sm');break}
   case 'w-payroll':{const r=db.payruns[0];const ps=r?db.payslips.filter(p=>p.run===r.id):[];body=r?`<div class="list-line"><span class="muted">${esc(lb(['Période','Period']))}</span><span class="sp"></span><b>${esc(mLabel(r.month))}</b> ${statusBadge('payruns',r.status)}</div><div class="list-line"><span class="muted">${esc(lb(['Employés payés','Employees']))}</span><span class="sp"></span><b>${ps.length}</b></div><div class="list-line"><span class="muted">${esc(lb(['Brut','Gross']))}</span><span class="sp"></span><b>${money(sum(ps,p=>p.gross))}</b></div><div class="list-line"><span class="muted">${esc(lb(['Net à payer','Net pay']))}</span><span class="sp"></span><b>${money(sum(ps,p=>p.net))}</b></div><div class="list-line"><span class="muted">${esc(lb(['Charges patronales','Employer charges']))}</span><span class="sp"></span><b>${money(sum(ps,p=>p.employerSocial))}</b></div>`:emptyMini();
     if(r){const pm=monthsBack(2)[0],pp=db.primehist.filter(p=>p.month===pm),bd=bonusDue(db);body+=`<div class="list-line"><span class="muted">${esc(lb(['Primes de ','Bonuses of ']))}${esc(mLabel(pm))} ${esc(lb(['payées','paid']))}</span><span class="sp"></span><b>${money(sum(pp,p=>p.total))}</b></div><div class="list-line"><span class="muted">${esc(lb(['Primes à payer','Bonuses to pay']))}</span><span class="sp"></span><b>${money(bd.total)}</b> ${bd.n?badge(bd.late?'red':'orange',fmtDate(bd.due)):''}</div>${can('hr','view')?`<div style="margin-top:8px"><button class="btn sm" data-act="go" data-r="prime-pay">${esc(lb(['Paiement des primes','Bonus payment']))}</button></div>`:''}`}
     break}
   case 'w-attendance':{
     const cfg=attCfg(db),td=today(),act=db.employees.filter(e=>e.status==='active'),att=db.attendance.filter(a=>a.date===td),pres=att.filter(a=>a.status==='present').length,late=att.filter(a=>a.status==='late').length,now=attNow();
     const bd=s_=>s_==='on'?badge('green',lb(['QR actif','QR active'])):s_==='exp'?badge('gray',lb(['QR expiré','QR expired'])):badge('orange',lb(['Pas encore ouvert','Not open yet']));
     const hh=x=>String(x||'').slice(0,5),mo=db.overtime.filter(o=>mKey(o.date)===mKey(td)&&o.status==='approved');
     const line=(l,v)=>`<div class="list-line"><span class="muted">${esc(lb(l))}</span><span class="sp"></span>${v}</div>`;
     body=line(['QR d’arrivée','Arrival QR'],hh(cfg.arriveOpen)+' → '+hh(cfg.arriveExp)+' '+bd(qrState('in',now.sec,cfg)))+line(['QR de départ','Departure QR'],hh(cfg.departOpen)+' → '+hh(cfg.departExp)+' '+bd(qrState('out',now.sec,cfg)))
      +line(['À l’heure','On time'],'<b>'+pres+'</b>')+line(['En retard','Late'],'<b style="color:var(--'+(late?'red-text':'fg')+')">'+late+'</b>')+line(['Pas encore arrivés','Not arrived yet'],'<b>'+Math.max(0,act.length-pres-late)+'</b>')
      +line(['Heures sup. du mois','Overtime this month'],'<b>'+hm(sum(mo,o=>o.hours))+'</b> · '+money(sum(mo,o=>o.hours*o.rate)))
      +`<div class="row" style="margin-top:8px;gap:6px"><button class="btn sm" data-act="go" data-r="hr-qr">${esc(lb(['QR du jour','Today’s QR']))}</button><button class="btn sm" data-act="go" data-r="attendance">${esc(lb(['Présences','Attendance']))}</button></div>`;break}
   case 'w-support':{
     const t=S.user&&!S.user.agent?supThread(S.companyId,S.user.id,S.user.name,false):null,conn=connectedTechs().length,x=t?lastVisible(t,'co'):null,own=t&&t.owner?techName(t.owner):'';
     const chip=!t||!t.msgs.length?badge('gray',lb(['Aucune conversation','No conversation'])):t.status==='resolved'?badge('gray',lb(['Résolu','Resolved'])):own?badge('blue',lb(['Pris en charge par ','Handled by '])+own):badge('orange',lb(['En attente d’un technicien','Waiting for a technician']));
     body=`<div class="list-line"><span class="muted">${esc(lb(['Technicien(s) connecté(s)','Technician(s) online']))}</span><span class="sp"></span><b>${conn}</b></div><div class="list-line"><span class="muted">${esc(lb(['Votre demande','Your request']))}</span><span class="sp"></span>${chip}</div>`
      +(t&&t.unread.co?`<div class="list-line"><span class="muted">${esc(lb(['Messages non lus','Unread messages']))}</span><span class="sp"></span><span class="bd red">${t.unread.co}</span></div>`:'')
      +(x?`<div class="xs muted" style="margin-top:6px">${esc(msgPreview(x)).slice(0,120)}</div>`:'')
      +`<div style="margin-top:10px"><button class="btn sm pri" data-act="go" data-r="support">${ic('msg','s')} ${esc(lb(['Écrire au support','Write to support']))}</button></div>`;break}
   case 'w-activity':body=db.activity.slice(0,7).map(a=>`<div class="list-line"><span class="avatar" style="width:26px;height:26px;font-size:10px">${esc(initials(a.who))}</span><div style="min-width:0"><div class="sm">${esc(a.txt)}</div><div class="xs muted">${esc(a.who)} · ${esc(fmtDT(a.ts))}</div></div></div>`).join('')||emptyMini();
     body+=`<div style="margin-top:8px"><button class="btn sm" data-act="go" data-r="my-day">${esc(lb(['Mon rapport journalier','My daily report']))}</button></div>`;break;
   case 'w-alerts':{const al=alertList(db).filter(a=>!a.m||can(a.m,'view'));body=al.length?al.map(a=>`<div class="alert ${a.t}" style="margin-bottom:8px">${ic(a.t==='err'?'warn':a.t==='warn'?'warn':'info','s')}<div style="flex:1">${esc(lb(a.x))}</div>${a.r&&can(a.m,'view')?`<button class="btn sm" data-act="go" data-r="${a.r}">${esc(lb(T.open))}</button>`:''}</div>`).join(''):`<div class="alert ok">${ic('okc','s')}<div>${esc(lb(['Aucune alerte importante.','No important alert.']))}</div></div>`;break}
  }
  return `<div class="card"><div class="card-h"><h3>${esc(title)}</h3></div><div class="card-b">${body}</div></div>`;
}
const emptyMini=()=>`<div class="empty" style="padding:24px 10px"><div class="muted sm">${esc(lb(['Pas encore de données sur cette période.','No data for this period yet.']))}</div></div>`;
function alertList(db){
  const a=[];const P=db.products.filter(p=>p.type==='product');
  const out=P.filter(p=>stockState(p,db)==='out').length,low=P.filter(p=>stockState(p,db)==='low').length;
  if(out)a.push({t:'err',x:[out+' produit(s) en rupture de stock',out+' product(s) out of stock'],r:'stocklevels',m:'stock'});
  if(low)a.push({t:'warn',x:[low+' produit(s) sous le seuil d’alerte',low+' product(s) below the alert threshold'],r:'thresholds',m:'stock'});
  const od=db.invoices.filter(i=>i.status==='overdue'||(unpaidSt.includes(i.status)&&i.due<today())).length;if(od)a.push({t:'err',x:[od+' facture(s) client échue(s)',od+' overdue customer invoice(s)'],r:'invoices',m:'sales'});
  const sd=db.sinvoices.filter(i=>unpaidSt.includes(i.status)&&diffD(i.due,today())<=7).length;if(sd)a.push({t:'warn',x:[sd+' facture(s) fournisseur à payer sous 7 jours',sd+' supplier invoice(s) due within 7 days'],r:'debts',m:'purchases'});
  const ex=db.lots.filter(l=>l.exp>=today()&&diffD(l.exp,today())<=30).length,ep=db.lots.filter(l=>l.exp<today()).length;if(ep)a.push({t:'err',x:[ep+' lot(s) périmé(s)',ep+' expired lot(s)'],r:'lots',m:'stock'});if(ex)a.push({t:'warn',x:[ex+' lot(s) expirent sous 30 jours',ex+' lot(s) expire within 30 days'],r:'lots',m:'stock'});
  const bd=bonusDue(db);if(bd.n&&bd.late)a.push({t:'warn',x:[bd.n+' prime(s) à payer : échéance du '+fmtDate(bd.due)+' atteinte',bd.n+' bonus(es) to pay: due date '+fmtDate(bd.due)+' reached'],r:'prime-pay',m:'hr'});
  const ov=db.overtime.filter(o=>o.status==='pending').length;if(ov)a.push({t:'info',x:[ov+' ligne(s) d’heures supplémentaires à valider',ov+' overtime line(s) to approve'],r:'overtime',m:'hr'});
  const pe=db.expenses.filter(e=>e.status==='pending').length+db.preq.filter(r=>r.status==='pending').length;if(pe)a.push({t:'info',x:[pe+' demande(s) en attente de validation',pe+' request(s) awaiting approval'],r:'expenses',m:'accounting'});
  const ve=db.vehicles.filter(v=>diffD(v.insurance,today())<30).length;if(ve)a.push({t:'warn',x:[ve+' assurance(s) de véhicule à renouveler',ve+' vehicle insurance(s) to renew'],r:'vehicles',m:'delivery'});
  const co=curCompany();if(co&&co.status==='trial'){const d=diffD(co.end,today());a.push({t:d<=2?'err':'warn',x:['Essai gratuit : '+d+' jour(s) restant(s)','Free trial: '+d+' day(s) left'],r:'set-subscription',m:'settings'})}
  else if(co&&co.status==='active'&&diffD(co.end,today())<=14)a.push({t:'warn',x:['Abonnement : échéance dans '+diffD(co.end,today())+' jours','Subscription ends in '+diffD(co.end,today())+' days'],r:'set-subscription',m:'settings'});
  return a;
}
VIEWS.dashboard=()=>{
  const db=curDB(),st=dashState();const rng=periodRange(st.period);const C=cc();
  const X={db,C,rng,st:periodStats(db,rng.from,rng.to),pv:periodStats(db,rng.pf,rng.pt)};
  const items=st.items.filter(i=>wgVisible(i.id));
  const used=new Set(st.items.map(i=>i.id));const avail=WG.filter(w=>!used.has(w[0])&&wgVisible(w[0]));
  const dis=!can('settings','edit');
  const tool=`<div class="row"><select class="sel" id="dash-period" style="width:auto" aria-label="${esc(lb(['Période','Period']))}">${[['month',['Ce mois','This month']],['quarter',['Ce trimestre','This quarter']],['year',['Cette année','This year']],['last12',['12 derniers mois','Last 12 months']]].map(o=>`<option value="${o[0]}" ${st.period===o[0]?'selected':''}>${esc(lb(o[1]))}</option>`).join('')}</select>
   <label class="sw"><input type="checkbox" id="dash-cmp" ${st.compare?'checked':''}><span>${esc(lb(['Comparer','Compare']))}</span></label>
   <button class="btn ${st.edit?'pri':''}" data-act="dash-edit">${ic('sliders','s')} ${esc(lb(st.edit?['Terminer','Done']:['Personnaliser','Customize']))}</button></div>`;
  const editBar=st.edit?`<div class="card" style="margin-bottom:14px"><div class="card-b"><div class="row"><b>${esc(lb(['Ajouter un widget','Add a widget']))}</b>${avail.map(w=>`<button class="btn sm" data-act="dash-add" data-id="${w[0]}">${ic('plus','s')} ${esc(lb(w[1]))}</button>`).join('')||`<span class="muted sm">${esc(lb(['Tous les widgets sont affichés.','All widgets are shown.']))}</span>`}</div><div class="row" style="margin-top:10px"><button class="btn sm" data-act="dash-reset">${ic('undo','s')} ${esc(lb(['Revenir à la disposition par défaut','Restore default layout']))}</button>${dis?'':`<button class="btn sm" data-act="dash-default">${ic('building','s')} ${esc(lb(['Définir comme tableau de bord par défaut de l’entreprise','Set as company default']))}</button>`}<span class="muted sm">${esc(lb(['Glissez les widgets pour les réorganiser. Vos préférences sont enregistrées.','Drag widgets to reorder. Your preferences are saved.']))}</span></div></div></div>`:'';
  const cards=items.map(it=>{const d=wgDef(it.id);const sp=d[2]===3?3:(it.w||d[2]);const ctl=st.edit?`<div class="wg-tools" style="position:absolute;right:8px;top:8px;z-index:3;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:2px">${d[2]===3?'':`<button class="iconbtn" style="width:26px;height:26px" data-act="dash-size" data-id="${it.id}" title="${esc(lb(['Taille','Size']))}" aria-label="size">${ic('panel','s')}</button>`}<button class="iconbtn" style="width:26px;height:26px" data-act="dash-mv" data-id="${it.id}" data-d="-1" aria-label="←">${ic('left','s')}</button><button class="iconbtn" style="width:26px;height:26px" data-act="dash-mv" data-id="${it.id}" data-d="1" aria-label="→">${ic('right','s')}</button><button class="iconbtn" style="width:26px;height:26px" data-act="dash-rm" data-id="${it.id}" title="${esc(lb(['Masquer','Hide']))}" aria-label="${esc(lb(['Masquer','Hide']))}">${ic('x','s')}</button></div>`:'';
    return `<div class="wg s${sp}" data-wg="${it.id}" ${st.edit?'draggable="true" style="cursor:grab"':''}>${ctl}${dashBody(it.id,X)}</div>`}).join('');
  return `<div class="page-head"><div><div class="crumbs">${esc(curCompany().name)}</div><h1>${esc(lb(['Tableau de bord','Dashboard']))}</h1><div class="sub">${esc(fmtDate(rng.from))} → ${esc(fmtDate(rng.to))}${st.compare?' · '+esc(lb(['comparé à ','compared to ']))+esc(fmtDate(rng.pf))+' → '+esc(fmtDate(rng.pt)):''}</div></div><div class="sp"></div>${tool}</div>${editBar}${items.length?`<div class="dash">${cards}</div>`:`<div class="card"><div class="empty"><div class="ic">${ic('dash','l')}</div><h3>${esc(lb(['Tableau de bord vide','Empty dashboard']))}</h3><p>${esc(lb(['Ajoutez des widgets via « Personnaliser ».','Add widgets via “Customize”.']))}</p></div></div>`}`;
};
AFTER.dashboard=flushCharts;
const dashSave=()=>{saveDash();renderMain(true)};
ACT['dash-edit']=()=>{const st=dashState();st.edit=!st.edit;renderMain(true)};
ACT['dash-add']=el=>{const st=dashState();st.items.push({id:el.dataset.id,w:wgDef(el.dataset.id)[2]});dashSave();toast('success',lb(['Widget ajouté','Widget added']))};
ACT['dash-rm']=el=>{const st=dashState();st.items=st.items.filter(i=>i.id!==el.dataset.id);dashSave()};
ACT['dash-mv']=el=>{const st=dashState();const i=st.items.findIndex(x=>x.id===el.dataset.id);const j=i+(+el.dataset.d);if(i<0||j<0||j>=st.items.length)return;const t_=st.items[i];st.items[i]=st.items[j];st.items[j]=t_;dashSave()};
ACT['dash-size']=el=>{const st=dashState();const it=st.items.find(x=>x.id===el.dataset.id);const c=[4,6,8,12];it.w=c[(c.indexOf(it.w||wgDef(it.id)[2])+1)%c.length];dashSave()};
ACT['dash-reset']=()=>{const st=dashState();const df=curDB().settings.defaultDash;st.items=df?cloneV(df.items):DASH_DEFAULT.map(id=>({id,w:wgDef(id)[2]}));dashSave();toast('info',lb(['Disposition restaurée','Layout restored']))};
ACT['dash-default']=()=>{if(!guard('settings','edit'))return;const st=dashState();curDB().settings.defaultDash={items:cloneV(st.items),period:st.period,compare:st.compare};logAct('Tableau de bord par défaut mis à jour','dashboard');toast('success',lb(['Tableau de bord par défaut enregistré','Company default dashboard saved']),lb(['Il s’appliquera aux utilisateurs sans préférences.','It applies to users without personal preferences.']))};
document.addEventListener('change',e=>{const el=e.target;if(el.id==='dash-period'){const st=dashState();st.period=el.value;saveDash();renderMain(true)}else if(el.id==='dash-cmp'){const st=dashState();st.compare=el.checked;saveDash();renderMain(true)}});
document.addEventListener('dragstart',e=>{const w=e.target.closest&&e.target.closest('.wg[draggable="true"]');if(!w)return;S.ctx.dragId=w.dataset.wg;w.classList.add('drag');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',w.dataset.wg)}catch(x){}});
document.addEventListener('dragover',e=>{if(!S.ctx.dragId)return;const w=e.target.closest&&e.target.closest('.wg');if(w){e.preventDefault();$$('.wg.over').forEach(x=>x.classList.remove('over'));w.classList.add('over')}});
document.addEventListener('drop',e=>{if(!S.ctx.dragId)return;const w=e.target.closest&&e.target.closest('.wg');if(!w)return;e.preventDefault();const st=dashState();const a=st.items.findIndex(x=>x.id===S.ctx.dragId),b=st.items.findIndex(x=>x.id===w.dataset.wg);if(a>=0&&b>=0&&a!==b){const [it]=st.items.splice(a,1);st.items.splice(b,0,it)}S.ctx.dragId=null;dashSave()});
document.addEventListener('dragend',()=>{S.ctx.dragId=null;$$('.wg.drag,.wg.over').forEach(x=>x.classList.remove('drag','over'))});

/* ---------- tableau de bord central ---------- */
VIEWS['adm-dashboard']=()=>{
  const C=cc(),co=PLATFORM.companies,pay=PLATFORM.pay,m=mKey(today());
  const rev=sum(pay.filter(p=>p.status==='validated'&&mKey(p.date)===m),p=>p.amount),revY=sum(pay.filter(p=>p.status==='validated'&&p.date.slice(0,4)===today().slice(0,4)),p=>p.amount);
  const by={};co.forEach(c=>by[c.country]=(by[c.country]||0)+1);const st={};co.forEach(c=>st[c.status]=(st[c.status]||0)+1);
  const ms=monthsBack(10);const exp=PLATFORM.subs.filter(s=>s.status==='active'&&diffD(s.end,today())<=14&&diffD(s.end,today())>=0);
  const kp=(k,v,d)=>kpiCard(k,v,d?`<div class="d muted">${d}</div>`:'');
  const supOn=routeAllowed('sup-inbox'),sT=supOn?SUPS().threads:[];
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Administration centrale','Central administration']))}</div><h1>${esc(lb(['Tableau de bord central','Central dashboard']))}</h1><div class="sub">${esc(lb(['Indicateurs de gestion de KinApp. Ils ne donnent pas accès aux données financières détaillées des entreprises.','KinApp management indicators. They do not give access to companies’ detailed financial data.']))}</div></div></div>
  <div class="grid g4" style="margin-bottom:14px">${kp(['Entreprises','Companies'],co.length,co.filter(c=>c.status==='active').length+' '+lb(['actives','active']))}${kp(['Suspendues / en attente','Suspended / pending'],co.filter(c=>c.status==='suspended').length+' / '+co.filter(c=>c.status==='pending').length)}${kp(['Abonnements actifs / expirés','Active / expired subs'],PLATFORM.subs.filter(s=>s.status==='active').length+' / '+PLATFORM.subs.filter(s=>s.status==='expired').length)}${kp(['Abonnements expirant sous 14 j','Expiring in 14 d'],exp.length)}${kp(['Revenus du mois','Revenue this month'],money(rev,'USD'))}${kp(['Revenus de l’année','Revenue this year'],money(revY,'USD'))}${kp(['Paiements reçus','Payments received'],pay.filter(p=>p.status==='validated').length)}${kp(['Paiements en attente','Payments pending'],`<span style="color:var(--orange-text)">${pay.filter(p=>p.status==='pending').length}</span>`,money(sum(pay.filter(p=>p.status==='pending'),p=>p.amount),'USD'))}</div>
  ${supOn?`<div class="grid g4" style="margin-bottom:14px">${kp(['Techniciens connectés','Technicians online'],connectedTechs().length+' / '+techs().length)}${kp(['Conversations ouvertes','Open conversations'],sT.filter(t=>t.status!=='resolved').length,sT.filter(t=>t.status!=='resolved'&&!t.owner).length+' '+lb(['sans technicien','unassigned']))}${kp(['Messages à lire','Messages to read'],`<span style="color:var(--${supUnreadTech()?'orange-text':'fg'})">${supUnreadTech()}</span>`,lb(['conversations avec un nouveau message','conversations with a new message']))}${kp(['Appels','Calls'],SUPS().calls.filter(c=>['ringing','active'].includes(c.status)).length,SUPS().calls.filter(c=>c.status==='ringing').length+' '+lb(['en sonnerie','ringing']))}</div>`:''}
  <div class="grid g3"><div class="card" style="grid-column:span 2"><div class="card-h"><h3>${esc(lb(['Revenus mensuels (paiements validés)','Monthly revenue (validated payments)']))}</h3></div><div class="card-b">${chartBox('ch-adm-rev',baseOpt(C,{legend:undefined,xAxis:axX(C,ms.map(mLabel)),yAxis:axY(C),series:[{type:'bar',data:ms.map(k=>Math.round(sum(pay.filter(p=>p.status==='validated'&&mKey(p.date)===k),p=>p.amount))),barWidth:22,itemStyle:{borderRadius:[4,4,0,0]}}]}))}</div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Répartition par pays','By country']))}</h3></div><div class="card-b">${chartBox('ch-adm-co',baseOpt(C,{tooltip:{trigger:'item',backgroundColor:C.surface,borderColor:C.line,textStyle:{color:C.fg}},legend:{bottom:0,textStyle:{color:C.muted},icon:'circle'},grid:undefined,series:[{type:'pie',radius:['42%','68%'],center:['50%','42%'],data:Object.entries(by).map(([name,value])=>({name,value})),label:{show:false},itemStyle:{borderColor:C.surface,borderWidth:2}}]}),'sm')}</div></div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><div class="card-h"><h3>${esc(lb(['Abonnements arrivant à expiration','Subscriptions about to expire']))}</h3></div><div class="card-b">${exp.map(s=>`<div class="list-line"><b>${esc(coName(s.company))}</b><span class="sp"></span>${fmtDate(s.end)} ${badge('orange',diffD(s.end,today())+' '+lb(['j','d']))}</div>`).join('')||`<p class="muted sm">${esc(lb(['Aucune échéance proche.','No upcoming expiry.']))}</p>`}</div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Activités récentes de l’administration','Recent admin activity']))}</h3><span class="sp"></span><button class="btn sm" data-act="go" data-r="audit">${esc(lb(['Tout voir','See all']))}</button></div><div class="card-b">${PLATFORM.audit.slice(0,5).map(a=>`<div class="list-line"><div style="min-width:0"><div class="sm">${esc(a.txt)}</div><div class="xs muted">${esc(a.who)} · ${esc(fmtDT(a.ts))}</div></div></div>`).join('')}</div></div></div>
  ${supOn?`<div class="card" style="margin-top:14px"><div class="card-h"><h3>${esc(lb(['Équipe de support','Support team']))}</h3><span class="sp"></span><button class="btn sm" data-act="go" data-r="sup-inbox">${esc(lb(['Ouvrir la messagerie','Open inbox']))}</button></div><div class="card-b row" style="gap:14px 22px">${techs().map(x=>presChip(x.id,x.id===S.user.id)).join('')||`<span class="muted sm">${esc(lb(['Aucun technicien actif.','No active technician.']))}</span>`}</div></div>`:''}`;
};
AFTER['adm-dashboard']=flushCharts;
VIEWS['adm-quotas']=()=>`<div class="page-head"><div><div class="crumbs">${esc(lb(['Administration centrale','Central administration']))}</div><h1>${esc(lb(['Quotas','Quotas']))}</h1><div class="sub">${esc(lb(['Consommation des quotas par entreprise. Alerte à partir de 80 %. Les agents en pointage seul ne comptent pas dans les utilisateurs.','Quota usage per company. Alert from 80 %. Attendance-only agents do not count as users.']))}</div></div></div><div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Entreprise','Company']))}</th><th>${esc(lb(['Forfait','Plan']))}</th><th>${esc(lb(['Utilisateurs (avec accès aux fonctionnalités)','Users (with feature access)']))}</th><th>${esc(lb(['Stockage','Storage']))}</th><th>${esc(lb(['Documents','Documents']))}</th><th>API</th></tr></thead><tbody>${PLATFORM.companies.filter(c=>c.status!=='pending').map(c=>{const p=PLATFORM.plans.find(x=>x.id===c.plan);const cell=(u,q)=>{const r=u/q;return `<div style="min-width:120px"><div class="prog ${r>0.9?'bad':r>0.8?'warn':''}"><i style="width:${Math.min(100,r*100)}%"></i></div><div class="xs ${r>0.8?'':'muted'}" style="${r>0.8?'color:var(--orange-text);font-weight:600':''}">${fmtNum(u,1)} / ${fmtNum(q)} (${Math.round(r*100)} %)</div></div>`};return `<tr><td><b>${esc(c.name)}</b></td><td>${esc(p.name)}</td><td>${cell(c.users,p.users)}</td><td>${cell(c.storage,p.storage)}</td><td>${cell(c.docs,p.docs)}</td><td>${cell(c.api,p.api)}</td></tr>`}).join('')}</tbody></table></div></div>`;
VIEWS['adm-monitor']=()=>{const rs=[['API','99,98 %',24,'ok'],['Base de données','99,95 %',11,'ok'],['Stockage de fichiers','99,99 %',38,'ok'],['Notifications','99,40 %',120,'warn'],['Service e-mail','—',0,'off']];return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Administration centrale','Central administration']))}</div><h1>${esc(lb(['Surveillance de la plateforme','Platform monitoring']))}</h1></div></div><div class="alert warn" style="margin-bottom:14px">${ic('info','s')}<div>${esc(lb(['Indicateurs simulés : la surveillance réelle sera fournie par le Back-end.','Simulated indicators: real monitoring will come from the Back-end.']))}</div></div><div class="grid g3">${rs.map(r=>`<div class="card kpi"><div class="k">${esc(r[0])}</div><div class="v">${badge(r[3]==='ok'?'green':r[3]==='warn'?'orange':'gray',r[3]==='ok'?lb(['Opérationnel','Operational']):r[3]==='warn'?lb(['Dégradé','Degraded']):lb(['Non configuré','Not configured']))}</div><div class="d muted">${esc(lb(['Disponibilité','Uptime']))} ${esc(r[1])} · ${r[2]} ms</div></div>`).join('')}</div>`};
VIEWS['adm-stats']=()=>{const C=cc();const ms=monthsBack(10);let c=0;const grow=ms.map(m=>{c=PLATFORM.companies.filter(x=>mKey(x.start)<=m).length;return c});return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Administration centrale','Central administration']))}</div><h1>${esc(lb(['Statistiques globales','Global statistics']))}</h1><div class="sub">${esc(lb(['Évolution de la plateforme, sans données financières détaillées.','Platform growth, without detailed financial data.']))}</div></div><div class="sp"></div><button class="btn" data-act="go" data-r="audit">${esc(lb(['Historique administratif','Admin history']))}</button></div><div class="grid g2"><div class="card"><div class="card-h"><h3>${esc(lb(['Entreprises (cumul)','Companies (cumulative)']))}</h3></div><div class="card-b">${chartBox('ch-st1',baseOpt(C,{legend:undefined,xAxis:axX(C,ms.map(mLabel)),yAxis:axY(C),series:[{type:'line',step:'end',data:grow,areaStyle:{opacity:.12},symbol:'none',lineStyle:{width:2.5}}]}),'sm')}</div></div><div class="card"><div class="card-h"><h3>${esc(lb(['Répartition par forfait','By plan']))}</h3></div><div class="card-b">${chartBox('ch-st2',baseOpt(C,{legend:undefined,grid:{left:6,right:14,top:10,bottom:6,containLabel:true},xAxis:axX(C,PLATFORM.plans.map(p=>p.name)),yAxis:axY(C),series:[{type:'bar',barWidth:34,data:PLATFORM.plans.map(p=>PLATFORM.companies.filter(x=>x.plan===p.id).length),itemStyle:{borderRadius:[4,4,0,0]}}]}),'sm')}</div></div></div>`};
AFTER['adm-stats']=AFTER['adm-quotas']=flushCharts;

/* ---------- Stocks : vues ---------- */
VIEWS['stk-valuation']=()=>{
  const db=curDB(),C=cc(),sm=stockMap(db);const P=db.products.filter(p=>p.type==='product');
  const rows=P.map(p=>{const s=sm[p.id]||{qty:0,cump:0,cogs:0};return {p,qty:s.qty,cump:s.cump||p.cost,val:Math.max(0,s.qty)*(s.cump||p.cost),cogs:s.cogs}}).sort((a,b)=>b.val-a.val);
  const tot=sum(rows,r=>r.val),cogs=sum(rows,r=>r.cogs);const cat={};rows.forEach(r=>{const k=lb((db.categories.find(c=>c.id===r.p.cat)||{name:'—'}).name);cat[k]=(cat[k]||0)+r.val});
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Stocks','Stock']))}</div><h1>${esc(lb(['Valorisation du stock','Stock valuation']))}</h1><div class="sub">${esc(lb(['Méthode unique : CUMP (coût unitaire moyen pondéré). Aucune alternative FIFO ou LIFO.','Single method: weighted average cost. No FIFO or LIFO alternative.']))}</div></div><div class="sp"></div>${rcan('products','export')?`<button class="btn" data-act="val-exp">${ic('download','s')} ${esc(lb(T.export))}</button>`:''}</div>
  <div class="grid g3" style="margin-bottom:14px">${kpiCard(['Valeur du stock','Stock value'],money(tot))}${kpiCard(['Coût des marchandises vendues','Cost of goods sold'],money(cogs),`<div class="d muted">${esc(lb(['Cumul des sorties valorisées au coût moyen','Cumulative exits valued at average cost']))}</div>`)}${kpiCard(['Références en stock','Items in stock'],rows.filter(r=>r.qty>0).length+' / '+rows.length)}</div>
  <div class="alert info" style="margin-bottom:14px">${ic('info','s')}<div><b>${esc(lb(['Comment fonctionne le CUMP','How weighted average cost works']))}</b> — ${esc(lb(['après chaque entrée valorisée, le coût moyen = (stock × coût moyen + quantité entrée × coût d’entrée) ÷ nouveau stock. Les sorties sont valorisées au coût moyen en vigueur. FEFO ne gère que l’ordre de sortie des lots périssables.','after each valued entry, average cost = (stock × average cost + entered quantity × entry cost) ÷ new stock. Exits are valued at the current average cost. FEFO only drives the exit order of perishable lots.']))}</div></div>
  <div class="grid g3"><div class="card" style="grid-column:span 2"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Produit','Product']))}</th><th class="num">${esc(lb(['Quantité','Qty']))}</th><th class="num">CUMP</th><th class="num">${esc(lb(['Valeur','Value']))}</th><th class="num">%</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.p.name)}</b></td><td class="num tnum">${fmtNum(r.qty)}</td><td class="num tnum">${money(r.cump)}</td><td class="num tnum">${money(r.val)}</td><td class="num tnum">${fmtNum(tot?100*r.val/tot:0,1)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3"><b>${esc(lb(T.total))}</b></td><td class="num tnum"><b>${money(tot)}</b></td><td></td></tr></tfoot></table></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Valeur par catégorie','Value by category']))}</h3></div><div class="card-b">${chartBox('ch-val',baseOpt(C,{tooltip:{trigger:'item',backgroundColor:C.surface,borderColor:C.line,textStyle:{color:C.fg}},legend:{bottom:0,textStyle:{color:C.muted},icon:'circle'},grid:undefined,series:[{type:'pie',radius:['42%','68%'],center:['50%','40%'],data:Object.entries(cat).map(([name,value])=>({name,value:Math.round(value)})),label:{show:false},itemStyle:{borderColor:C.surface,borderWidth:2}}]}),'sm')}</div></div></div>`;
};
AFTER['stk-valuation']=flushCharts;
ACT['val-exp']=()=>{const db=curDB(),sm=stockMap(db);openExportData(['Valorisation du stock (CUMP)','Stock valuation (avg cost)'],['Produit','Quantité','CUMP','Valeur'],db.products.filter(p=>p.type==='product').map(p=>{const s=sm[p.id]||{qty:0,cump:0};return [p.name,s.qty,r2(s.cump),r2(Math.max(0,s.qty)*s.cump)]}))};
VIEWS['stk-compare']=()=>{
  const db=curDB();const pid=S.ctx.cmpPid||db.products.find(p=>p.type==='product').id;
  const h=db.pricehist.filter(x=>x.pid===pid);const bySup={};h.forEach(x=>{if(!bySup[x.supplier]||x.date>bySup[x.supplier].date)bySup[x.supplier]=x});
  const rows=Object.values(bySup).sort((a,b)=>a.price-b.price);const best=rows[0]&&rows[0].price;
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Stocks','Stock']))}</div><h1>${esc(lb(['Comparaison des prix fournisseurs','Supplier price comparison']))}</h1><div class="sub">${esc(lb(['Dernier prix d’achat connu par fournisseur.','Latest known purchase price per supplier.']))}</div></div></div>
  <div class="card"><div class="card-b"><div class="fld" style="max-width:360px"><label class="l" for="cmp-pid">${esc(lb(['Produit','Product']))}</label><select id="cmp-pid" class="sel" data-ctx="cmpPid">${db.products.filter(p=>p.type==='product').map(p=>`<option value="${p.id}" ${p.id===pid?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div></div>
  <div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Fournisseur','Supplier']))}</th><th class="num">${esc(lb(['Dernier prix','Latest price']))}</th><th>${esc(lb(['Date','Date']))}</th><th class="num">${esc(lb(['Écart vs meilleur','Gap vs best']))}</th><th></th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(refLabel('suppliers',r.supplier))}</b></td><td class="num tnum">${money(r.price)}</td><td>${fmtDate(r.date)}</td><td class="num tnum">${r.price===best?'—':'+'+fmtNum((r.price-best)/best*100,1)+' %'}</td><td>${r.price===best?badge('green',lb(['Meilleure offre','Best offer'])):''}</td></tr>`).join('')||`<tr><td colspan="5" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody></table></div></div>`;
};
VIEWS['stk-reorder']=()=>{
  const db=curDB();const P=db.products.filter(p=>p.type==='product'&&stockState(p,db)!=='ok');
  const sel=S.ctx.reo||(S.ctx.reo={});
  const bestSup=p=>{const h=db.pricehist.filter(x=>x.pid===p.id).sort((a,b)=>a.price-b.price);return h.length?h[0]:{supplier:p.supplier,price:p.cost}};
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Stocks','Stock']))}</div><h1>${esc(lb(['Suggestions de réapprovisionnement','Replenishment suggestions']))}</h1><div class="sub">${esc(lb(['Quantité proposée = de quoi remonter à deux fois le seuil. Aucune commande n’est transmise sans votre validation.','Suggested quantity brings stock back to twice the threshold. No order is sent without your approval.']))}</div></div><div class="sp"></div>${rcan('porders','create')?`<button class="btn pri" data-act="reo-make">${ic('file','s')} ${esc(lb(['Préparer un bon de commande','Prepare a purchase order']))}</button>`:''}</div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>${esc(lb(['Produit','Product']))}</th><th class="num">${esc(lb(['Stock','Stock']))}</th><th class="num">${esc(lb(['Seuil','Threshold']))}</th><th class="num">${esc(lb(['Quantité à commander','Qty to order']))}</th><th>${esc(lb(['Fournisseur conseillé','Suggested supplier']))}</th><th class="num">${esc(lb(['Prix','Price']))}</th></tr></thead><tbody>${P.map(p=>{const q=Math.max(1,Math.ceil(p.minStock*2-stockOf(p.id,db)));const b=bestSup(p);if(sel[p.id]===undefined)sel[p.id]=true;return `<tr><td><input type="checkbox" data-reo="${p.id}" ${sel[p.id]?'checked':''} aria-label="select"></td><td><b>${esc(p.name)}</b></td><td class="num">${stockBadge(p,db)}</td><td class="num tnum">${fmtNum(p.minStock)}</td><td class="num tnum"><b>${fmtNum(q)}</b></td><td>${esc(refLabel('suppliers',b.supplier)||'—')}</td><td class="num tnum">${money(b.price)}</td></tr>`}).join('')||`<tr><td colspan="7"><div class="empty"><div class="ic">${ic('okc','l')}</div><h3>${esc(lb(['Stock suffisant','Stock is sufficient']))}</h3></div></td></tr>`}</tbody></table></div></div>`;
};
ACT['reo-make']=()=>{
  const db=curDB(),sel=S.ctx.reo||{};const P=db.products.filter(p=>p.type==='product'&&stockState(p,db)!=='ok'&&sel[p.id]);
  if(!P.length){toast('warning',lb(['Sélectionnez des produits','Select products']));return}
  const by={};P.forEach(p=>{const h=db.pricehist.filter(x=>x.pid===p.id).sort((a,b)=>a.price-b.price)[0];const sup=h?h.supplier:p.supplier||db.suppliers[0].id;(by[sup]=by[sup]||[]).push({pid:p.id,qty:Math.max(1,Math.ceil(p.minStock*2-stockOf(p.id,db))),price:h?h.price:p.cost,tax:p.tax||0})});
  const nums=[];Object.entries(by).forEach(([sup,lines])=>{const po=mkRec(db,'porders',{supplier:sup,lines,expected:addD(today(),10),notes:'Généré depuis les suggestions de réapprovisionnement'});nums.push(po.number)});
  logAct('Bons de commande préparés : '+nums.join(', '),'purchases');okToast(['Bons de commande préparés (brouillons à valider)','Purchase orders prepared (drafts to approve)'],nums.join(', '));navigate('porders');
};
function ean13svg(code){
  const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'],R=['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
  if(!/^\d{13}$/.test(String(code)))return `<div style="font-family:monospace">${esc(code||'—')}</div>`;
  const d=String(code).split('').map(Number);let bits='101';for(let i=1;i<7;i++)bits+=(P[d[0]][i-1]==='L'?L:G)[d[i]];bits+='01010';for(let i=7;i<13;i++)bits+=R[d[i]];bits+='101';
  let x=8,rects='';for(const b of bits){if(b==='1')rects+=`<rect x="${x}" y="0" width="1.6" height="44" fill="#111"/>`;x+=1.6}
  return `<svg viewBox="0 0 ${x+8} 58" style="width:100%;max-width:170px;height:auto" aria-label="${esc(code)}"><rect width="${x+8}" height="58" fill="#fff"/>${rects}<text x="${(x+8)/2}" y="55" font-size="9" text-anchor="middle" font-family="monospace" fill="#111">${esc(code)}</text></svg>`;
}
VIEWS['stk-labels']=()=>{
  const db=curDB();const lab=S.ctx.lab||(S.ctx.lab={sel:[],copies:1});if(S.ctx.labelPids){lab.sel=S.ctx.labelPids.slice();S.ctx.labelPids=null}
  const P=db.products.filter(p=>p.type==='product');
  const items=lab.sel.map(id=>db.products.find(p=>p.id===id)).filter(Boolean);
  const labelHtml=(p,v)=>`<div style="background:#fff;color:#111;border:1px dashed #b8c0cf;border-radius:6px;padding:8px;text-align:center"><div style="font-weight:700;font-size:12.5px">${esc(p.name)}</div>${v?`<div style="font-size:11px;color:#555">${esc(v.value)}</div>`:''}<div style="font-size:15px;font-weight:700;margin:2px 0">${money(p.price+(v?v.priceDelta||0:0))}</div>${ean13svg(v?v.barcode:p.barcode)}</div>`;
  const all=[];items.forEach(p=>{const vs=db.variants.filter(v=>v.pid===p.id);for(let c=0;c<lab.copies;c++){if(vs.length)vs.forEach(v=>all.push(labelHtml(p,v)));else all.push(labelHtml(p))}});
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Stocks','Stock']))}</div><h1>${esc(lb(['Codes-barres et étiquettes','Barcodes & labels']))}</h1><div class="sub">${esc(lb(['Étiquettes avec nom, variante, prix et code-barres EAN-13.','Labels with name, variant, price and EAN-13 barcode.']))}</div></div><div class="sp"></div>${rcan('products','print')?`<button class="btn pri" data-act="lab-print" ${all.length?'':'disabled'}>${ic('printer','s')} ${esc(lb(['Aperçu d’impression','Print preview']))}</button>`:''}</div>
  <div class="grid split-a" style="align-items:start"><div class="card"><div class="card-h"><h3>${esc(lb(['Produits','Products']))}</h3><span class="sp"></span><button class="btn sm" data-act="lab-all">${esc(lb(['Tout','All']))}</button></div><div class="card-b col" style="max-height:420px;overflow:auto">${P.map(p=>`<label class="chk"><input type="checkbox" data-lab="${p.id}" ${lab.sel.includes(p.id)?'checked':''}> ${esc(p.name)}</label>`).join('')}</div><div class="card-b" style="border-top:1px solid var(--line)"><div class="fld"><label class="l" for="lab-copies">${esc(lb(['Exemplaires par produit','Copies per product']))}</label><input id="lab-copies" class="inp" type="number" min="1" max="20" value="${lab.copies}"></div></div></div>
  <div class="card"><div class="card-b">${all.length?`<div class="pgrid" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr))">${all.join('')}</div>`:`<div class="empty"><div class="ic">${ic('tag','l')}</div><h3>${esc(lb(['Aucune étiquette','No labels']))}</h3><p>${esc(lb(['Cochez des produits pour générer l’aperçu.','Tick products to preview labels.']))}</p></div>`}<p class="sm muted" style="margin-top:10px">${esc(lb(['Les codes-barres sont générés au format EAN-13.','Barcodes are generated in EAN-13 format.']))}</p></div></div></div>`;
};
ACT['lab-all']=()=>{const lab=S.ctx.lab;lab.sel=curDB().products.filter(p=>p.type==='product').map(p=>p.id);renderMain(true)};
ACT['lab-print']=()=>{const el=document.querySelector('.pgrid');S.modal={type:'printl',title:['Étiquettes','Labels'],html:`<div class="sheet"><div class="wm">${esc(lb(['DÉMO','DEMO']))}</div>${el?el.outerHTML:''}</div>`};renderModal()};
document.addEventListener('change',e=>{const el=e.target;
  if(el.dataset&&el.dataset.lab){const lab=S.ctx.lab;const i=lab.sel.indexOf(el.dataset.lab);if(el.checked&&i<0)lab.sel.push(el.dataset.lab);if(!el.checked&&i>=0)lab.sel.splice(i,1);renderMain(true)}
  else if(el.id==='lab-copies'){S.ctx.lab.copies=clamp(parseInt(el.value)||1,1,20);renderMain(true)}
  else if(el.dataset&&el.dataset.reo){S.ctx.reo[el.dataset.reo]=el.checked}
  else if(el.dataset&&el.dataset.ctx){S.ctx[el.dataset.ctx]=el.value;renderMain(true)}
});

/* ---------- Constructeur de vente partagé : reçu de caisse (POS) et facture ----------
   Mêmes outils pour les deux : tuiles produits, scan de code-barres, client saisi au clavier avec
   suggestions, création d'un nouveau client sans doublon, prix TTC avec TVA extraite par ligne.
   Une caisse ouverte est obligatoire pour les deux documents. */
const WALK='cu_walk';
/* nom saisi tout en minuscules ou tout en majuscules → casse « Nom Propre » */
const tidyName=s=>{s=String(s||'').trim().replace(/\s+/g,' ');return (s===s.toLowerCase()||s===s.toUpperCase())?s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):s};
const normTxt=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const phoneKey=s=>String(s||'').replace(/\D/g,'').slice(-9);
/* doublon = même nom (sans tenir compte des accents, majuscules, espaces) ET même téléphone */
function custDup(name,phone,exceptId){const n=normTxt(name),p=phoneKey(phone);if(!n||!p)return null;return store('customers').find(c=>c.id!==exceptId&&c.id!==WALK&&normTxt(c.name)===n&&phoneKey(c.phone)===p)||null}
function custHomonyms(name,exceptId){const n=normTxt(name);return n?store('customers').filter(c=>c.id!==exceptId&&c.id!==WALK&&normTxt(c.name)===n):[]}
function custMatches(q){
  const n=normTxt(q),d=String(q).replace(/\D/g,'');if(!n)return [];
  return store('customers').filter(c=>c.status==='active'&&c.id!==WALK).map(c=>{
    const nm=normTxt(c.name);let sc=0;
    if(nm.startsWith(n))sc=3;else if(nm.split(' ').some(w=>w.startsWith(n)))sc=2;else if(nm.includes(n))sc=1;else if(d.length>=3&&phoneKey(c.phone).includes(d.slice(-9)))sc=1;
    return {c,sc}}).filter(x=>x.sc).sort((a,b)=>b.sc-a.sc||a.c.name.localeCompare(b.c.name)).slice(0,6).map(x=>x.c);
}
const custOwed=(cid,db)=>sum((db||curDB()).invoices.filter(i=>i.customer===cid&&!['draft','cancelled'].includes(i.status)),i=>i.balance||0);

const posMode=()=>S.ctx.posMode==='invoice'?'invoice':'receipt';
const posKey=()=>posMode()==='invoice'?'invn':'pos';
const posNew=()=>({cart:[],q:'',cat:'all',cust:posMode()==='invoice'?'':WALK,cq:'',creating:false,nc:{type:'individual',phone:'',email:'',address:''},promo:'',method:'cash',recv:'',due:addD(today(),30),paid:'',err:''});
const posS=()=>S.ctx[posKey()]||(S.ctx[posKey()]=posNew());
const posReg=()=>store('cashregs').find(c=>c.status==='open'&&c.cashier===S.user.name);
function posLines(){
  const db=curDB(),s=posS();const cu=getRec('customers',s.cust)||{};const tier=cu.tier||'retail';const lines=[];
  s.cart.forEach(it=>{
    if(it.t==='k'){const k=getRec('kits',it.id);if(!k)return;const base=sum(k.lines,l=>(getRec('products',l.pid).price)*l.qty);k.lines.forEach(l=>{const p=getRec('products',l.pid);lines.push({pid:p.id,qty:l.qty*it.qty,price:r2(p.price*(base?k.price/base:1)),disc:it.disc||0,tax:p.tax||0})})}
    else{const p=getRec('products',it.id);if(!p)return;lines.push({pid:p.id,qty:it.qty,price:priceFor(p,tier),disc:it.disc||0,tax:p.tax||0})}
  });
  const pc=db.promocodes.find(c=>c.code===(s.promo||'').toUpperCase()&&c.status==='active'&&c.expires>=today()&&c.used<c.limit);
  if(pc){const base=docTotals({lines},'sale').total;const pct=pc.kind==='pct'?pc.value:(base?Math.min(100,pc.value/base*100):0);lines.forEach(l=>{l.disc=Math.min(100,(l.disc||0)+pct)});s.pc=pc}else s.pc=null;
  return lines;
}
/* libellé de la TVA contenue : « TVA 16 % » si un seul taux, « TVA » sinon */
function vatLabel(lines,db){const rs=[...new Set((lines||[]).filter(l=>+l.tax>0).map(l=>+l.tax))];return (db||curDB()).settings.fiscal.taxName+(rs.length===1?' '+rs[0]+' %':'')}
/* totaux d'une vente TTC : total TTC intact, puis « dont TVA », puis HT */
function saleTotHtml(tot,lines,db,cur){
  return `<div class="g" style="border-top:0;margin-top:0;padding-top:4px"><span>${esc(lb(['Total TTC','Total incl. tax']))}</span><span class="tnum">${money(tot.total,cur)}</span></div>
  <div class="muted sm"><span>${esc(lb(['dont ','of which '])+vatLabel(lines,db))}</span><span class="tnum">${money(tot.tax,cur)}</span></div>
  <div class="muted sm"><span>${esc(lb(['Montant HT','Amount excl. tax']))}</span><span class="tnum">${money(tot.sub,cur)}</span></div>`;
}

function custPickHtml(s,invMode){
  const sel=s.cust?getRec('customers',s.cust):null;
  const L=lb(['Client','Customer']);
  if(sel){
    const walk=sel.id===WALK;
    return `<div class="fld"><label class="l">${esc(L)}</label><div class="cust-sel"><div style="min-width:0"><b class="sm">${esc(sel.name)}</b><div class="xs muted">${walk?esc(lb(['Vente anonyme, sans fiche client','Anonymous sale, no customer record'])):esc((sel.phone||'—')+' · '+lb((TIERS.find(t=>t[0]===sel.tier)||[0,['Détail','Retail']])[1]))}</div></div><button class="btn sm" data-act="pos-cust-clear">${esc(lb(['Changer','Change']))}</button></div></div>`;
  }
  const q=s.cq.trim(),m=q?custMatches(q):[];
  const showNew=q.length>=2&&(s.creating||!m.length);
  const homs=showNew?custHomonyms(q):[];
  const list=q&&m.length?`<div class="cp-list" id="cp-list" role="listbox" aria-label="${esc(lb(['Clients correspondants','Matching customers']))}">${m.map(c=>{const ow=custOwed(c.id);return `<button class="cp-it" role="option" data-act="pos-cust" data-id="${c.id}"><span style="min-width:0"><b class="sm">${esc(c.name)}</b><span class="xs muted" style="display:block">${esc((c.phone||'—')+(c.city?' · '+c.city:''))}</span></span>${ow>0?`<span class="xs" style="color:var(--orange-text);white-space:nowrap">${esc(lb(['Doit ','Owes ']))}${money(ow)}</span>`:''}</button>`}).join('')}</div>`:'';
  const noRes=q&&!m.length?`<div class="hint">${esc(lb(['Aucun client « '+q+' » dans la base : renseignez les informations ci-dessous pour l’enregistrer.','No customer “'+q+'” in the database: fill in the details below to create it.']))}</div>`:'';
  const addBtn=q.length>=2&&m.length&&!s.creating?`<button class="btn sm" style="margin-top:8px" data-act="pos-cust-new">${ic('plus','s')} ${esc(lb(['Créer « '+q+' » comme nouveau client','Create “'+q+'” as a new customer']))}</button>`:'';
  const nc=s.nc;
  const panel=showNew?`<div class="cp-new">
    <div class="sm b" style="margin-bottom:8px">${esc(lb(['Nouveau client : ','New customer: ']))}« ${esc(q)} »</div>
    ${homs.length?`<div class="alert warn" style="margin:8px 0">${ic('warn','s')}<div class="sm">${esc(lb(['Un client du même nom existe déjà : ','A customer with this name already exists: ']))}${homs.map(c=>`<b>${esc(c.name)}</b> (${esc(c.phone||'—')})`).join(', ')}. ${esc(lb(['Sélectionnez-le dans la liste. S’il s’agit d’une autre personne, le téléphone doit être différent.','Select it from the list. If this is another person, the phone number must be different.']))}</div></div>`:''}
    ${s.err?`<div class="alert err" role="alert" style="margin:8px 0">${ic('warn','s')}<div class="sm">${esc(s.err)}</div></div>`:''}
    <div class="grid g2" style="gap:8px">
      <div class="fld"><label class="l" for="cp-phone">${esc(lb(['Téléphone *','Phone *']))}</label><input id="cp-phone" class="inp" type="tel" data-pos="nc-phone" value="${esc(nc.phone)}" placeholder="081 234 5678" autocomplete="off"></div>
      <div class="fld"><label class="l" for="cp-type">${esc(lb(['Type','Type']))}</label><select id="cp-type" class="sel" data-pos="nc-type"><option value="individual" ${nc.type==='individual'?'selected':''}>${esc(lb(['Particulier','Individual']))}</option><option value="company" ${nc.type==='company'?'selected':''}>${esc(lb(['Professionnel','Business']))}</option></select></div>
    </div>
    <div class="grid g2" style="gap:8px">
      <div class="fld"><label class="l" for="cp-email">${esc(lb(['E-mail (facultatif)','E-mail (optional)']))}</label><input id="cp-email" class="inp" type="email" data-pos="nc-email" value="${esc(nc.email)}" autocomplete="off"></div>
      <div class="fld"><label class="l" for="cp-addr">${esc(lb(['Adresse (facultatif)','Address (optional)']))}</label><input id="cp-addr" class="inp" data-pos="nc-address" value="${esc(nc.address)}" autocomplete="off"></div>
    </div>
    <div class="hint">${esc(lb(['Le client sera enregistré dans la base de données à la création du document.','The customer will be saved to the database when the document is created.']))}</div>
  </div>`:'';
  return `<div class="fld"><label class="l" for="cp-in">${esc(L)}${invMode?' *':''}</label>
    <input id="cp-in" class="inp" data-pos="cq" value="${esc(s.cq)}" placeholder="${esc(lb(['Tapez le nom du client…','Type the customer name…']))}" autocomplete="off" role="combobox" aria-expanded="${list?'true':'false'}" aria-controls="cp-list">
    ${list}${noRes}${addBtn}
    ${!invMode&&!q?`<button class="btn sm ghost" style="margin-top:6px" data-act="pos-walk">${esc(lb(['Client comptoir (anonyme)','Walk-in customer (anonymous)']))}</button>`:''}</div>${panel}`;
}

function posHtml(){
  const db=curDB(),s=posS(),reg=posReg(),inv=posMode()==='invoice';
  const cu=getRec('customers',s.cust)||{};const tier=cu.tier||'retail';
  const prods=db.products.filter(p=>p.status==='active'&&(s.cat==='all'||p.cat===s.cat)&&(!s.q||(p.name+' '+p.sku+' '+(p.barcode||'')).toLowerCase().includes(s.q.toLowerCase())));
  const kits=s.cat==='all'?db.kits.filter(k=>k.status==='active'&&(!s.q||k.name.toLowerCase().includes(s.q.toLowerCase()))):[];
  const lines=posLines();const tot=docTotals({lines},'sale');
  const paidNow=inv?Math.min(tot.total,Math.max(0,parseFloat(s.paid)||0)):tot.total;
  const recv=s.method==='cash'?(parseFloat(s.recv)||0):tot.total;const change=r2(recv-tot.total);
  const tile=(id,name,price,sub,dis,kit)=>`<button class="ptile" data-act="pos-add" data-id="${id}" data-kit="${kit?1:''}" ${dis?'disabled':''}><b class="sm">${esc(name)}</b><span class="tnum">${money(price)} <span class="xs muted">${esc(lb(['TTC','incl. tax']))}</span></span><span class="xs muted">${sub}</span></button>`;
  const owed=cu.id&&cu.id!==WALK?custOwed(cu.id,db):0;const after=owed+Math.max(0,tot.total-paidNow);
  const overLimit=inv&&cu.creditLimit>0&&after>cu.creditLimit+0.005;
  const alertReg=reg?'':`<div class="alert warn" style="margin-bottom:12px">${ic('lock','s')}<div style="flex:1">${esc(inv?lb(['Aucune caisse ouverte pour vous. Ouvrez une caisse pour créer une facture.','No register open for you. Open a register to create an invoice.']):lb(['Aucune caisse ouverte pour vous. Ouvrez une caisse pour encaisser.','No register open for you. Open a register to take payments.']))}</div><button class="btn sm warn" data-act="cash-open">${esc(lb(['Ouvrir une caisse','Open a register']))}</button></div>`;
  const cartHtml=s.cart.map((it,i)=>{const nm=it.t==='k'?(getRec('kits',it.id)||{}).name:(getRec('products',it.id)||{}).name;const pr=it.t==='k'?(getRec('kits',it.id)||{}).price:priceFor(getRec('products',it.id)||{},tier);const ln=r2(pr*it.qty*(1-(it.disc||0)/100));return `<div class="list-line" style="align-items:flex-start"><div style="flex:1;min-width:0"><div class="sm b">${esc(nm)}</div><div class="xs muted">${money(pr)} × ${it.qty}${it.disc?' · −'+it.disc+' %':''} = <b>${money(ln)}</b></div></div><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="iconbtn" style="width:28px;height:28px" data-act="pos-qty" data-i="${i}" data-d="-1" aria-label="−">${ic('x','s').replace('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>','<path d="M5 12h14"/>')}</button><b class="tnum" style="min-width:20px;text-align:center">${it.qty}</b><button class="iconbtn" style="width:28px;height:28px" data-act="pos-qty" data-i="${i}" data-d="1" aria-label="+">${ic('plus','s')}</button><input class="inp tnum" style="width:58px;min-height:28px;padding:2px 6px" type="number" min="0" max="${roleMaxDisc()}" step="1" value="${it.disc||0}" data-pos="disc" data-i="${i}" title="${esc(lb(['Remise %','Discount %']))}" aria-label="${esc(lb(['Remise %','Discount %']))}"></div></div>`}).join('')||`<div class="empty" style="padding:24px 8px"><p class="muted sm">${esc(lb(['Touchez un article ou scannez un code-barres pour l’ajouter.','Tap an item or scan a barcode to add it.']))}</p></div>`;
  const payBlock=inv?`
   <div class="fld"><label class="l" for="pos-due">${esc(lb(['Échéance de paiement','Payment due date']))}</label><input id="pos-due" class="inp" type="date" min="${today()}" data-pos="due" value="${esc(s.due)}"></div>
   <div class="fld"><label class="l" for="pos-paid">${esc(lb(['Encaissé maintenant (facultatif)','Paid now (optional)']))}</label><div class="row" style="gap:6px;flex-wrap:nowrap"><input id="pos-paid" class="inp tnum" type="number" min="0" step="any" data-pos="paid" value="${esc(s.paid)}" placeholder="0"><button class="btn sm" data-act="pos-paidall" ${tot.total?'':'disabled'}>${esc(lb(['Tout','Full']))}</button></div><div class="hint">${esc(lb(['Reste à payer : ','Left to pay: ']))}<b>${money(Math.max(0,r2(tot.total-paidNow)))}</b></div></div>
   ${paidNow>0?`<div class="chips">${PAY_METHODS.map(m=>`<button class="chip ${s.method===m[0]?'on':''}" data-act="pos-pm" data-id="${m[0]}">${esc(lb(m[1]))}</button>`).join('')}</div>`:''}
   ${overLimit?`<div class="alert warn">${ic('warn','s')}<div class="sm">${esc(lb(['Plafond de crédit dépassé : encours après facture ','Credit limit exceeded: balance after invoice ']))}<b>${money(after)}</b> / ${money(cu.creditLimit)}</div></div>`:''}
   <button class="btn pri" style="height:44px;justify-content:center" data-act="pos-pay" ${s.cart.length&&reg?'':'disabled'}>${ic('check','s')} ${esc(lb(['Émettre la facture ','Issue invoice ']))} ${money(tot.total)}</button>`
  :`<div class="chips">${PAY_METHODS.map(m=>`<button class="chip ${s.method===m[0]?'on':''}" data-act="pos-pm" data-id="${m[0]}">${esc(lb(m[1]))}</button>`).join('')}</div>
   ${s.method==='cash'?`<div class="fld"><label class="l" for="pos-recv">${esc(lb(['Montant reçu','Amount received']))}</label><input id="pos-recv" class="inp tnum" type="number" min="0" step="any" data-pos="recv" value="${esc(s.recv)}"><div class="hint">${esc(lb(['Monnaie à rendre : ','Change due: ']))}<b style="color:var(--${change>=0?'green-text':'red-text'})">${money(Math.max(0,change))}</b></div></div>`:''}
   <button class="btn pri" style="height:44px;justify-content:center" data-act="pos-pay" ${s.cart.length&&reg?'':'disabled'}>${ic('check','s')} ${esc(lb(['Encaisser','Charge']))} ${money(tot.total)}</button>`;
  return `${alertReg}
  <div class="pos"><div class="card"><div class="tbl-tools"><button class="btn sm pri pos-jump" data-act="pos-tocart">${ic('cart','s')} ${esc(lb(['Panier','Cart']))} · ${s.cart.reduce((a,x)=>a+x.qty,0)} · ${money(tot.total)}</button><div class="searchbox" style="max-width:none;flex:1;min-width:180px"><span style="position:absolute;left:10px;top:9px;color:var(--muted)">${ic('qr','s')}</span><input id="pos-q" class="inp" style="padding-left:32px" data-pos="q" value="${esc(s.q)}" placeholder="${esc(lb(['Rechercher ou scanner un code-barres…','Search or scan a barcode…']))}" autocomplete="off"></div></div>
   <div class="card-b"><div class="chips" style="margin-bottom:12px"><button class="chip ${s.cat==='all'?'on':''}" data-act="pos-cat" data-id="all">${esc(lb(T.all))}</button>${db.categories.map(c=>`<button class="chip ${s.cat===c.id?'on':''}" data-act="pos-cat" data-id="${c.id}">${esc(lb(c.name))}</button>`).join('')}</div>
   <div class="pgrid">${kits.map(k=>tile(k.id,k.name,k.price,esc(lb(['Pack','Bundle'])),false,true)).join('')}${prods.map(p=>{const q=stockOf(p.id,db);const dis=p.type==='product'&&q<=0;return tile(p.id,p.name,priceFor(p,tier),p.type==='service'?esc(lb(['Service','Service'])):(dis?esc(lb(['Rupture','Out of stock'])):esc(lb(['Stock : ','Stock: ']))+fmtNum(q)),dis)}).join('')||`<div class="empty" style="grid-column:1/-1"><h3>${esc(lb(T.none))}</h3></div>`}</div></div></div>
  <div class="card pos-cart" id="pos-cart"><div class="card-h"><h3>${esc(inv?lb(['Facture','Invoice']):lb(['Panier','Cart']))}</h3><span class="sp"></span><button class="btn sm ghost" data-act="pos-clear" ${s.cart.length||s.cq||(inv&&s.cust)?'':'disabled'}>${esc(lb(['Vider','Clear']))}</button></div>
   <div class="card-b col">${custPickHtml(s,inv)}${cartHtml}
   <div class="fld"><label class="l" for="pos-promo">${esc(lb(['Code promo','Promo code']))}</label><input id="pos-promo" class="inp" data-pos="promo" value="${esc(s.promo)}" placeholder="BIENVENUE10" autocomplete="off">${s.promo?(s.pc?`<div class="hint" style="color:var(--green-text)">${esc(lb(['Code appliqué','Code applied']))}</div>`:`<div class="hint" style="color:var(--red-text)">${esc(lb(['Code invalide ou expiré','Invalid or expired code']))}</div>`):''}</div>
   <div class="tot" style="width:100%">${saleTotHtml(tot,lines,db)}</div>
   ${payBlock}</div></div></div>`;
}
function posPage(mode){
  S.ctx.posMode=mode;const reg=posReg(),inv=mode==='invoice';
  return `<div class="page-head"><div><div class="crumbs">${esc(lb(['Ventes','Sales']))}</div><h1>${esc(inv?lb(['Nouvelle facture','New invoice']):lb(['Point de vente','Point of sale']))}</h1><div class="sub">${reg?esc(lb(['Caisse ','Register '])+reg.number+' · '+reg.cashier):esc(lb(['Caisse fermée','Register closed']))}</div></div><div class="sp"></div>${inv?`<button class="btn" data-act="go" data-r="invoices">${esc(lb(['Liste des factures','Invoice list']))}</button>`:`<button class="btn" data-act="go" data-r="invoice-new">${esc(lb(['Nouvelle facture','New invoice']))}</button>`}<button class="btn" data-act="go" data-r="cashregs">${esc(lb(['Caisses','Registers']))}</button></div><div id="pos-root">${posHtml()}</div>`;
}
VIEWS.pos=()=>posPage('receipt');
VIEWS['invoice-new']=()=>posPage('invoice');
function posRefresh(){const r=document.getElementById('pos-root');if(!r)return;const ae=document.activeElement;const id=ae&&ae.id;let ss=null;try{ss=ae.selectionStart}catch(e){}r.innerHTML=posHtml();if(id){const n=document.getElementById(id);if(n){n.focus();try{if(ss!=null)n.setSelectionRange(ss,ss)}catch(e){}}}}
const posFocus=id=>setTimeout(()=>{const n=document.getElementById(id);if(n)n.focus()},0);
ACT['pos-tocart']=()=>{const c=document.getElementById('pos-cart');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})};
ACT['pos-cat']=el=>{posS().cat=el.dataset.id;posRefresh()};
ACT['pos-pm']=el=>{posS().method=el.dataset.id;posRefresh()};
ACT['pos-clear']=()=>{S.ctx[posKey()]=null;posRefresh()};
ACT['pos-cust']=el=>{const s=posS();s.cust=el.dataset.id;s.cq='';s.creating=false;s.err='';posRefresh()};
ACT['pos-cust-clear']=()=>{const s=posS();s.cust='';s.cq='';s.creating=false;s.err='';posRefresh();posFocus('cp-in')};
ACT['pos-cust-new']=()=>{const s=posS();s.creating=true;posRefresh();posFocus('cp-phone')};
ACT['pos-walk']=()=>{const s=posS();s.cust=WALK;s.cq='';s.creating=false;s.err='';posRefresh()};
ACT['pos-paidall']=()=>{const s=posS();s.paid=String(docTotals({lines:posLines()},'sale').total);posRefresh()};
ACT['pos-add']=el=>{const s=posS(),id=el.dataset.id,kit=!!el.dataset.kit;const it=s.cart.find(x=>x.id===id&&x.t===(kit?'k':'p'));const p=kit?null:getRec('products',id);if(p&&p.type==='product'){const inCart=it?it.qty:0;if(inCart+1>stockOf(id)){toast('warning',lb(['Stock insuffisant','Insufficient stock']),p.name);return}}if(kit){const k=getRec('kits',id);const inCart=it?it.qty:0;if(k.lines.some(l=>l.qty*(inCart+1)>stockOf(l.pid))){toast('warning',lb(['Stock insuffisant pour ce pack','Not enough stock for this bundle']),k.name);return}}
  if(it)it.qty++;else s.cart.push({t:kit?'k':'p',id,qty:1,disc:0});posRefresh()};
ACT['pos-qty']=el=>{const s=posS();const it=s.cart[+el.dataset.i];if(!it)return;it.qty+=(+el.dataset.d);if(it.qty<=0)s.cart.splice(+el.dataset.i,1);else if(it.t==='p'){const p=getRec('products',it.id);if(p.type==='product'&&it.qty>stockOf(p.id)){it.qty--;toast('warning',lb(['Stock insuffisant','Insufficient stock']),p.name)}}posRefresh()};
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!el.dataset.pos||!document.getElementById('pos-root'))return;const s=posS(),k=el.dataset.pos;
  if(k==='q'){s.q=el.value;const code=el.value.trim();if(/^\d{12,14}$/.test(code)){const p=curDB().products.find(x=>x.barcode===code);if(p){s.q='';ACT['pos-add']({dataset:{id:p.id,kit:''}});toast('success',p.name,lb(['Ajouté par code-barres','Added by barcode']));return}}posRefresh()}
  else if(k==='cq'){s.cq=el.value;s.err='';posRefresh()}
  else if(k==='nc-phone'){s.nc.phone=el.value;s.err='';posRefresh()}
  else if(k==='nc-email'){s.nc.email=el.value;posRefresh()}
  else if(k==='nc-address'){s.nc.address=el.value;posRefresh()}
  else if(k==='due'){s.due=el.value;posRefresh()}
  else if(k==='paid'){s.paid=el.value;posRefresh()}
  else if(k==='promo'){s.promo=el.value.toUpperCase();posRefresh()}
  else if(k==='recv'){s.recv=el.value;posRefresh()}
  else if(k==='disc'){const it=s.cart[+el.dataset.i];let v=parseFloat(el.value)||0;const mx=roleMaxDisc();if(v>mx){v=mx;toast('warning',lb(['Remise limitée pour votre rôle','Discount capped for your role']),mx+' %')}it.disc=Math.max(0,v);posRefresh()}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.pos==='nc-type'&&document.getElementById('pos-root')){posS().nc.type=el.value;posRefresh()}});

/* Résolution du client d'un document : fiche existante, client comptoir, ou nouveau client (créé à la validation) */
function posResolveCustomer(s,invMode){
  if(s.cust)return {id:s.cust};
  const name=tidyName(s.cq);
  if(!name){return invMode?{err:lb(['Saisissez le nom du client, puis choisissez-le dans la liste ou créez-le.','Enter the customer name, then pick it from the list or create it.'])}:{id:WALK}}
  const nc=s.nc,ph=String(nc.phone||'').trim();
  if(name.length<2)return {err:lb(['Le nom du client est trop court.','The customer name is too short.'])};
  if(phoneKey(ph).length<6)return {err:lb(['Pour enregistrer un nouveau client, le téléphone est obligatoire. Si le client existe déjà, choisissez-le dans la liste.','A phone number is required to create a new customer. If the customer already exists, pick them from the list.']),create:true};
  const dup=custDup(name,ph);
  if(dup)return {err:lb(['Le client « '+dup.name+' » ('+dup.number+') existe déjà avec ce téléphone. Sélectionnez-le dans la liste au lieu de le recréer.','Customer “'+dup.name+'” ('+dup.number+') already exists with this phone. Select them from the list instead of creating a duplicate.']),create:true,dup};
  if(nc.email&&!/^\S+@\S+\.\S+$/.test(nc.email.trim()))return {err:lb(['Adresse e-mail invalide.','Invalid e-mail address.']),create:true};
  return {create:{name,type:nc.type||'individual',phone:ph,email:(nc.email||'').trim(),address:(nc.address||'').trim()}};
}
function posCreateCustomer(db,d){
  const c=mkRec(db,'customers',{name:d.name,type:d.type,phone:d.phone,email:d.email,address:d.address,city:db.settings.company.city||'',tier:'retail',segment:'regular',creditLimit:0,discount:0,status:'active',notes:''});
  c.hist=[];addHist(c,lb(['Créé depuis une vente','Created from a sale']));return c;
}

ACT['pos-pay']=()=>{
  const db=curDB(),s=posS(),reg=posReg(),inv=posMode()==='invoice';if(!guard('sales','create'))return;
  if(!reg){toast('error',lb(['Aucune caisse ouverte','No open register']),lb(['Ouvrez une caisse avant de continuer.','Open a register first.']));return}
  const lines=posLines();if(!lines.length)return;const tot=docTotals({lines},'sale');
  const rc=posResolveCustomer(s,inv);
  if(rc.err){s.err=rc.err;if(rc.create)s.creating=true;posRefresh();toast('error',lb(['Client à compléter','Customer to complete']),rc.err);return}
  s.err='';
  let paidNow=tot.total,recv=tot.total;
  if(inv){
    if(!s.due||s.due<today()){toast('error',lb(['Échéance invalide','Invalid due date']),lb(['L’échéance ne peut pas être dans le passé.','The due date cannot be in the past.']));return}
    const asked=parseFloat(s.paid)||0;if(asked>tot.total+0.005){toast('error',lb(['Montant trop élevé','Amount too high']),lb(['Le montant encaissé dépasse le total de la facture.','The amount paid exceeds the invoice total.']));return}
    paidNow=r2(Math.min(tot.total,Math.max(0,asked)));
  }else{
    if(s.method==='cash'&&(parseFloat(s.recv)||0)+1e-9<tot.total){toast('error',lb(['Montant reçu insuffisant','Amount received is too low']),money(tot.total));return}
    recv=s.method==='cash'?(parseFloat(s.recv)||tot.total):tot.total;
  }
  const short=stockShortage({lines},db);
  if(short){toast('error',lb(['Stock insuffisant','Insufficient stock']),labelOf('products',getRec('products',short))+' — '+lb(['disponible : ','available: '])+fmtNum(stockOf(short,db)));return}
  /* création du client (si nouveau) puis du document */
  let custId=rc.id,newCust=null;
  if(rc.create){newCust=posCreateCustomer(db,rc.create);custId=newCust.id}
  const doc=mkRec(db,'invoices',{customer:custId,lines,kind:'standard',due:inv?s.due:today(),paid:0,advance:0,pos:!inv,session:reg.id,notes:inv?'':'Vente comptoir'});
  if(!issueInvoice(doc,db)){db.invoices=db.invoices.filter(x=>x.id!==doc.id);if(newCust)db.customers=db.customers.filter(x=>x.id!==newCust.id);return}
  if(paidNow>0){
    const p={id:uid('pay'),number:nextNum('payments'),date:today(),doc:doc.id,docNo:doc.number,party:custId,amount:paidNow,method:s.method,ref:inv?'FAC':'POS',session:reg.id,by:S.user.id,createdAt:today()};db.payments.unshift(p);postPay(db,p,'in');
    doc.paid=paidNow;finalizeDoc(doc,RES.invoices);doc.status=doc.balance<=0.001?'paid':'partial';
    addHist(doc,lb(['Paiement enregistré : ','Payment recorded: '])+money(paidNow));
  }
  const lc=db.loyalty.find(l=>l.customer===custId&&l.status==='active');if(lc&&paidNow>0){lc.points+=Math.floor(paidNow/db.settings.loyalty.per)*db.settings.loyalty.earn}
  if(s.pc){const pc=db.promocodes.find(c=>c.id===s.pc.id);if(pc)pc.used++}
  logAct((inv?'Facture ':'Vente comptoir ')+doc.number+' — '+money(doc.total),'sales');
  const cust=getRec('customers',custId);const method=s.method;const change=!inv&&method==='cash'?r2(recv-doc.total):0;
  S.ctx[posKey()]=null;
  if(newCust)toast('info',lb(['Nouveau client enregistré','New customer saved']),newCust.name+' · '+newCust.number);
  if(inv){
    okToast(['Facture émise','Invoice issued'],doc.number+' · '+money(doc.total)+(paidNow>0?' · '+lb(['payé ','paid '])+money(paidNow):''));
    posRefresh();openView('invoices',doc.id);return;
  }
  toast('success',lb(['Paiement reçu','Payment received']),money(doc.total)+' · '+pmLabel(method));
  openCustom({title:['Ticket de caisse','Receipt'],size:'s',body:()=>`<div class="sheet" style="font-family:ui-monospace,Menlo,monospace;font-size:12px"><div class="wm" style="font-size:30px">${esc(lb(['DÉMO','DEMO']))}</div><div style="text-align:center"><b>${esc(db.settings.company.name)}</b><br>${esc(db.settings.company.address)}<br>${esc(db.settings.company.phone)}</div><hr style="border:0;border-top:1px dashed #999;margin:10px 0"><div>${esc(doc.number)} · ${esc(fmtDT(nowISO()))}<br>${esc(lb(['Caissier','Cashier']))} : ${esc(S.user.name)}<br>${esc(lb(['Client','Customer']))} : ${esc(cust?cust.name:'')}</div><hr style="border:0;border-top:1px dashed #999;margin:10px 0">${doc.lines.map(l=>`<div style="display:flex;justify-content:space-between;gap:8px"><span>${fmtNum(l.qty)}× ${esc(refLabel('products',l.pid))}</span><span>${money(lineNet(l))}</span></div>`).join('')}<hr style="border:0;border-top:1px dashed #999;margin:10px 0"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px"><span>${esc(lb(['TOTAL TTC','TOTAL INCL. TAX']))}</span><span>${money(doc.total)}</span></div><div style="display:flex;justify-content:space-between"><span>${esc(lb(['dont ','of which '])+vatLabel(doc.lines,db))}</span><span>${money(doc.taxAmt)}</span></div><div style="display:flex;justify-content:space-between"><span>${esc(lb(['Montant HT','Amount excl. tax']))}</span><span>${money(doc.sub)}</span></div><div style="display:flex;justify-content:space-between;margin-top:6px"><span>${esc(pmLabel(method))}</span><span>${money(recv)}</span></div>${change>0?`<div style="display:flex;justify-content:space-between"><span>${esc(lb(['Monnaie rendue','Change']))}</span><span>${money(change)}</span></div>`:''}<hr style="border:0;border-top:1px dashed #999;margin:10px 0"><div style="text-align:center">${esc(db.settings.branding.footer)}</div></div>`,
   foot:()=>`<button class="btn" data-act="fakeexp" data-a="PDF">${ic('printer','s')} ${esc(lb(['Imprimer le ticket','Print receipt']))}</button><button class="btn pri" data-act="m-close">${esc(lb(['Nouvelle vente','New sale']))}</button>`});
  renderMain(true);
};


/* =====================================================================
   Comptabilité (vues), pointage QR, modèles de documents, générateur de rapports
   ===================================================================== */
document.addEventListener('change',e=>{const el=e.target;const k=el.dataset&&el.dataset.cx;if(!k)return;const [a,b]=k.split('.');(S.ctx[a]=S.ctx[a]||{})[b]=el.type==='checkbox'?el.checked:el.value;renderMain(true)});
const cxv=(a,b,d)=>((S.ctx[a]||{})[b]!==undefined?S.ctx[a][b]:d);
const pageHead=(crumb,title,sub,right)=>`<div class="page-head"><div><div class="crumbs">${esc(lb(crumb))}</div><h1>${esc(lb(title))}</h1>${sub?`<div class="sub">${esc(lb(sub))}</div>`:''}</div><div class="sp"></div>${right||''}</div>`;
const ACC_CRUMB=['Comptabilité et finances','Accounting & finance'];
function fySelect(key,db){
  const fys=store('fyears').slice().sort((a,b)=>b.start.localeCompare(a.start));const cur=cxv(key,'fy',(fys.find(f=>f.status==='open')||fys[0]||{}).id);
  return {cur:fys.find(f=>f.id===cur)||fys[0],html:`<select class="sel" style="width:auto" data-cx="${key}.fy" aria-label="${esc(lb(['Exercice','Fiscal year']))}">${fys.map(f=>`<option value="${f.id}" ${f.id===cur?'selected':''}>${esc(f.name)}</option>`).join('')}</select>`};
}
const expRows=(title,head,rows)=>openExportData(title,head,rows);
const netAt=(code,to,db)=>{const L=allLines(db,e=>e.date<=to).filter(l=>l.acct===code);return sum(L,l=>l.debit)-sum(L,l=>l.credit)};
const usedAccts=(db,filter)=>{const s=new Set();allLines(db,filter).forEach(l=>s.add(l.acct));return [...s].sort()};

/* ----- Grand livre ----- */
VIEWS['acc-ledger']=()=>{
  const db=curDB(),c=S.ctx.led||(S.ctx.led={});const accts=store('accounts').slice().sort((a,b)=>a.code.localeCompare(b.code));
  const code=c.acct||'411',from=c.from||addD(today(),-90),to=c.to||today();
  const open=netAt(code,addD(from,-1),db);
  const L=allLines(db,e=>e.date>=from&&e.date<=to).filter(l=>l.acct===code).sort((a,b)=>a.e.date.localeCompare(b.e.date)||a.e.number.localeCompare(b.e.number));
  let run=open;const rows=L.map(l=>{run+=l.debit-l.credit;return {l,run}});
  const td=sum(L,l=>l.debit),tc=sum(L,l=>l.credit);
  return pageHead(ACC_CRUMB,['Grand livre','General ledger'],['Détail des écritures comptabilisées d’un compte, avec solde cumulé.','Posted entries of one account with running balance.'],rcan('jentries','export')?`<button class="btn" data-act="led-exp">${ic('download','s')} ${esc(lb(T.export))}</button>`:'')+
  `<div class="card" style="margin-bottom:14px"><div class="card-b"><div class="fg"><div class="fld"><label class="l" for="led-a">${esc(lb(['Compte','Account']))}</label><select id="led-a" class="sel" data-cx="led.acct">${accts.map(a=>`<option value="${a.code}" ${a.code===code?'selected':''}>${esc(a.code+' — '+lb(a.name))}</option>`).join('')}</select></div><div class="fld"><label class="l" for="led-f">${esc(lb(['Du','From']))}</label><input id="led-f" type="date" class="inp" value="${from}" data-cx="led.from"></div><div class="fld"><label class="l" for="led-t">${esc(lb(['Au','To']))}</label><input id="led-t" type="date" class="inp" value="${to}" data-cx="led.to"></div></div></div></div>
  <div class="grid g4" style="margin-bottom:14px">${kpiCard(['Solde d’ouverture','Opening balance'],money(open))}${kpiCard(['Total débit','Total debit'],money(td))}${kpiCard(['Total crédit','Total credit'],money(tc))}${kpiCard(['Solde de clôture','Closing balance'],money(open+td-tc))}</div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(T.date))}</th><th>${esc(lb(['Écriture','Entry']))}</th><th>${esc(lb(['Journal','Journal']))}</th><th>${esc(lb(['Libellé','Label']))}</th><th class="num">${esc(lb(['Débit','Debit']))}</th><th class="num">${esc(lb(['Crédit','Credit']))}</th><th class="num">${esc(lb(['Solde','Balance']))}</th></tr></thead><tbody>${rows.map(({l,run})=>`<tr><td>${fmtDate(l.e.date)}</td><td><b>${esc(l.e.number)}</b></td><td>${esc(l.e.journal)}</td><td>${esc(l.e.label)}</td><td class="num tnum">${l.debit?money(l.debit):''}</td><td class="num tnum">${l.credit?money(l.credit):''}</td><td class="num tnum">${money(run)}</td></tr>`).join('')||`<tr><td colspan="7"><div class="empty"><h3>${esc(lb(['Aucune écriture sur cette période','No entries in this period']))}</h3></div></td></tr>`}</tbody></table></div></div>`;
};
ACT['led-exp']=()=>{if(!guard('accounting','export'))return;const db=curDB(),c=S.ctx.led||{};const code=c.acct||'411',from=c.from||addD(today(),-90),to=c.to||today();expRows(['Grand livre '+code,'Ledger '+code],['Date','Écriture','Journal','Libellé','Débit','Crédit'],allLines(db,e=>e.date>=from&&e.date<=to).filter(l=>l.acct===code).map(l=>[l.e.date,l.e.number,l.e.journal,l.e.label,l.debit,l.credit]))};

/* ----- Balance générale ----- */
VIEWS['acc-trial']=()=>{
  const db=curDB(),fs=fySelect('trial',db),fy=fs.cur;const f=periodFilter(fy.start,fy.end);const A=usedAccts(db,f);
  const rows=A.map(code=>{const L=allLines(db,f).filter(l=>l.acct===code);const d=sum(L,l=>l.debit),c=sum(L,l=>l.credit);return {code,d,c,sd:Math.max(0,d-c),sc:Math.max(0,c-d)}});
  const T_=k=>sum(rows,r=>r[k]);const ok=Math.abs(T_('d')-T_('c'))<0.02;
  return pageHead(ACC_CRUMB,['Balance générale','Trial balance'],['Somme des débits et crédits par compte. Le total des débits doit égaler celui des crédits.','Debits and credits per account. Total debits must equal total credits.'],fs.html+(rcan('jentries','export')?` <button class="btn" data-act="trial-exp">${ic('download','s')} ${esc(lb(T.export))}</button>`:''))+
  `<div class="alert ${ok?'ok':'err'}" style="margin-bottom:14px">${ic(ok?'okc':'warn','s')}<div>${esc(lb(ok?['Balance équilibrée : total débit = total crédit.','Balanced: total debit = total credit.']:['Écart détecté entre débit et crédit.','Gap found between debit and credit.']))}</div></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Compte','Account']))}</th><th class="num">${esc(lb(['Débit','Debit']))}</th><th class="num">${esc(lb(['Crédit','Credit']))}</th><th class="num">${esc(lb(['Solde débiteur','Debit balance']))}</th><th class="num">${esc(lb(['Solde créditeur','Credit balance']))}</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b style="font-family:ui-monospace,monospace">${esc(r.code)}</b> ${esc(acctName(r.code))}</td><td class="num tnum">${money(r.d)}</td><td class="num tnum">${money(r.c)}</td><td class="num tnum">${r.sd?money(r.sd):''}</td><td class="num tnum">${r.sc?money(r.sc):''}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>${esc(lb(T.total))}</b></td><td class="num tnum"><b>${money(T_('d'))}</b></td><td class="num tnum"><b>${money(T_('c'))}</b></td><td class="num tnum"><b>${money(T_('sd'))}</b></td><td class="num tnum"><b>${money(T_('sc'))}</b></td></tr></tfoot></table></div></div>`;
};
ACT['trial-exp']=()=>{if(!guard('accounting','export'))return;const db=curDB(),fy=fySelect('trial',db).cur,f=periodFilter(fy.start,fy.end);expRows(['Balance générale','Trial balance'],['Compte','Intitulé','Débit','Crédit'],usedAccts(db,f).map(code=>{const L=allLines(db,f).filter(l=>l.acct===code);return [code,acctName(code),sum(L,l=>l.debit),sum(L,l=>l.credit)]}))};

/* ----- Compte de résultat ----- */
function pnlData(db,fy){
  const f=periodFilter(fy.start,fy.end);const A=usedAccts(db,f);
  const inc=A.filter(c=>acctType(c)==='income').map(c=>({code:c,v:-netAt2(c,f,db)})),exp=A.filter(c=>acctType(c)==='expense').map(c=>({code:c,v:netAt2(c,f,db)}));
  return {inc,exp,ti:sum(inc,x=>x.v),te:sum(exp,x=>x.v)};
}
const netAt2=(code,f,db)=>{const L=allLines(db,f).filter(l=>l.acct===code);return sum(L,l=>l.debit)-sum(L,l=>l.credit)};
VIEWS['acc-pnl']=()=>{
  const db=curDB(),fs=fySelect('pnl',db),fy=fs.cur,C=cc();const P=pnlData(db,fy);const res=P.ti-P.te;
  const fys=store('fyears').slice().sort((a,b)=>a.start.localeCompare(b.start));const prev=fys[fys.findIndex(x=>x.id===fy.id)-1];const PP=prev?pnlData(db,prev):null;
  const ms=[];for(let m=0;m<12;m++)ms.push(fy.start.slice(0,4)+'-'+String(m+1).padStart(2,'0'));
  const mi=ms.map(k=>-sum(allLines(db,e=>mKey(e.date)===k).filter(l=>acctType(l.acct)==='income'),l=>l.debit-l.credit)),me=ms.map(k=>sum(allLines(db,e=>mKey(e.date)===k).filter(l=>acctType(l.acct)==='expense'),l=>l.debit-l.credit));
  const sect=(title,arr,tot,ptot)=>`<tr style="background:var(--surface2)"><td colspan="3"><b>${esc(lb(title))}</b></td></tr>${arr.map(x=>`<tr><td><span class="muted tnum">${esc(x.code)}</span> ${esc(acctName(x.code))}</td><td class="num tnum">${money(x.v)}</td><td class="num tnum muted">${PP?money(((PP[arr===P.inc?'inc':'exp'].find(y=>y.code===x.code))||{v:0}).v):'—'}</td></tr>`).join('')}<tr><td><b>${esc(lb(T.total))}</b></td><td class="num tnum"><b>${money(tot)}</b></td><td class="num tnum muted">${PP?money(ptot):'—'}</td></tr>`;
  return pageHead(ACC_CRUMB,['Compte de résultat','Income statement'],['Produits et charges de l’exercice sélectionné.','Income and expenses of the selected fiscal year.'],fs.html)+
  `<div class="grid g3" style="margin-bottom:14px">${kpiCard(['Produits','Income'],money(P.ti))}${kpiCard(['Charges','Expenses'],money(P.te))}${kpiCard(['Résultat net','Net result'],`<span style="color:var(--${res>=0?'green-text':'red-text'})">${money(res)}</span>`,`<div class="d muted">${esc(lb(res>=0?['Bénéfice','Profit']:['Perte','Loss']))}</div>`)}</div>
  <div class="grid split-c" style="align-items:start"><div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th class="num">${esc(fy.name)}</th><th class="num">${esc(prev?prev.name:'—')}</th></tr></thead><tbody>${sect(['Produits','Income'],P.inc,P.ti,PP&&PP.ti)}${sect(['Charges','Expenses'],P.exp,P.te,PP&&PP.te)}</tbody><tfoot><tr><td><b>${esc(lb(['Résultat net','Net result']))}</b></td><td class="num tnum"><b>${money(res)}</b></td><td class="num tnum muted">${PP?money(PP.ti-PP.te):'—'}</td></tr></tfoot></table></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Produits et charges par mois','Income & expenses per month']))}</h3></div><div class="card-b">${chartBox('ch-pnl',baseOpt(C,{xAxis:axX(C,ms.map(mLabel)),yAxis:axY(C),series:[{name:lb(['Produits','Income']),type:'bar',data:mi.map(Math.round),itemStyle:{borderRadius:[3,3,0,0]}},{name:lb(['Charges','Expenses']),type:'bar',data:me.map(Math.round),itemStyle:{borderRadius:[3,3,0,0]}}]}),'sm')}</div></div></div>`;
};
AFTER['acc-pnl']=flushCharts;

/* ----- Bilan ----- */
function balanceSheet(db,to){
  const A=usedAccts(db,e=>e.date<=to);const net=c=>netAt(c,to,db);
  const assets=A.filter(c=>acctType(c)==='asset').map(c=>({code:c,v:net(c)})).filter(x=>Math.abs(x.v)>0.004);
  const liab=A.filter(c=>acctType(c)==='liability').map(c=>({code:c,v:-net(c)})).filter(x=>Math.abs(x.v)>0.004);
  const eq=A.filter(c=>acctType(c)==='equity').map(c=>({code:c,v:-net(c)})).filter(x=>Math.abs(x.v)>0.004);
  const res=-sum(A.filter(c=>['income','expense'].includes(acctType(c))),c=>net(c));
  const ta=sum(assets,x=>x.v),tl=sum(liab,x=>x.v),te=sum(eq,x=>x.v)+res;
  return {assets,liab,eq,res,ta,tl,te};
}
VIEWS['acc-balance']=()=>{
  const db=curDB(),c=S.ctx.bil||(S.ctx.bil={});const to=c.to||today();const B=balanceSheet(db,to);const ok=Math.abs(B.ta-(B.tl+B.te))<0.05;
  const col=(title,arr,extra)=>`<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(title))}</th><th class="num">${esc(lb(['Montant','Amount']))}</th></tr></thead><tbody>${arr.map(x=>`<tr><td><span class="muted tnum">${esc(x.code)}</span> ${esc(acctName(x.code))}</td><td class="num tnum">${money(x.v)}</td></tr>`).join('')}${extra||''}</tbody></table></div></div>`;
  return pageHead(ACC_CRUMB,['Bilan','Balance sheet'],['Situation de l’actif et du passif à une date donnée.','Assets and liabilities at a given date.'],`<div class="row"><label class="l" for="bil-to" style="margin:0">${esc(lb(['Au','As of']))}</label><input id="bil-to" type="date" class="inp" style="width:auto" value="${to}" data-cx="bil.to"></div>`)+
  `<div class="alert ${ok?'ok':'err'}" style="margin-bottom:14px">${ic(ok?'okc':'warn','s')}<div>${esc(lb(ok?['Bilan équilibré : actif = passif + capitaux propres.','Balanced: assets = liabilities + equity.']:['Le bilan n’est pas équilibré.','The balance sheet does not balance.']))}</div></div>
  <div class="grid g2" style="align-items:start"><div class="col" style="gap:14px">${col(['Actif','Assets'],B.assets,`<tr><td><b>${esc(lb(['Total actif','Total assets']))}</b></td><td class="num tnum"><b>${money(B.ta)}</b></td></tr>`)}</div>
  <div class="col" style="gap:14px">${col(['Capitaux propres','Equity'],B.eq,`<tr><td>${esc(lb(['Résultat de la période','Result for the period']))}</td><td class="num tnum">${money(B.res)}</td></tr><tr><td><b>${esc(lb(['Total capitaux propres','Total equity']))}</b></td><td class="num tnum"><b>${money(B.te)}</b></td></tr>`)}${col(['Dettes','Liabilities'],B.liab,`<tr><td><b>${esc(lb(['Total dettes','Total liabilities']))}</b></td><td class="num tnum"><b>${money(B.tl)}</b></td></tr>`)}</div></div>`;
};

/* ----- Suivi de caisse ----- */
VIEWS['acc-cashbook']=()=>{
  const db=curDB(),c=S.ctx.cb||(S.ctx.cb={});const tab=c.tab||'571';const tabs=[['571',['Caisse','Cash']],['5721',['Mobile Money','Mobile Money']],['521',['Banque','Bank']]];
  const L=allLines(db,null).filter(l=>l.acct===tab).sort((a,b)=>a.e.date.localeCompare(b.e.date));let run=0;const rows=L.map(l=>{run+=l.debit-l.credit;return {l,run}}).reverse().slice(0,60);
  const cashIn=sum(L,l=>l.debit),out=sum(L,l=>l.credit);const sess=store('cashregs').slice().sort((a,b)=>String(b.opened||'').localeCompare(String(a.opened||''))).slice(0,6);
  return pageHead(ACC_CRUMB,['Suivi de caisse','Cash book'],['Entrées et sorties de trésorerie par support, avec solde cumulé. Les écarts de caisse se consultent dans « Caisses ».','Cash in and out per account with running balance. Register gaps are in “Cash registers”.'],`<button class="btn" data-act="go" data-r="cashregs">${esc(lb(['Sessions de caisse','Register sessions']))}</button>`)+
  `<div class="tabs" role="tablist">${tabs.map(t_=>`<button role="tab" class="${tab===t_[0]?'on':''}" data-act="cb-tab" data-id="${t_[0]}">${esc(lb(t_[1]))} · ${money(balanceOf(t_[0],db))}</button>`).join('')}</div>
  <div class="grid g3" style="margin-bottom:14px">${kpiCard(['Solde actuel','Current balance'],money(run))}${kpiCard(['Total encaissé','Total received'],money(cashIn))}${kpiCard(['Total décaissé','Total paid out'],money(out))}</div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(T.date))}</th><th>${esc(lb(['Pièce','Document']))}</th><th>${esc(lb(['Libellé','Label']))}</th><th class="num">${esc(lb(['Entrée','In']))}</th><th class="num">${esc(lb(['Sortie','Out']))}</th><th class="num">${esc(lb(['Solde','Balance']))}</th></tr></thead><tbody>${rows.map(({l,run})=>`<tr><td>${fmtDate(l.e.date)}</td><td><b>${esc(l.e.ref||l.e.number)}</b></td><td>${esc(l.e.label)}</td><td class="num tnum" style="color:var(--green-text)">${l.debit?money(l.debit):''}</td><td class="num tnum" style="color:var(--red-text)">${l.credit?money(l.credit):''}</td><td class="num tnum">${money(run)}</td></tr>`).join('')||`<tr><td colspan="6" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody></table></div></div>`;
};
ACT['cb-tab']=el=>{(S.ctx.cb=S.ctx.cb||{}).tab=el.dataset.id;renderMain(true)};

/* ----- Créances et dettes ----- */
const BUCKETS=[['cur',['Non échu','Not due']],['b1',['1–30 j','1–30 d']],['b2',['31–60 j','31–60 d']],['b3',['61–90 j','61–90 d']],['b4',['> 90 j','> 90 d']]];
const bucketOf=due=>{const d=diffD(today(),due);return d<=0?'cur':d<=30?'b1':d<=60?'b2':d<=90?'b3':'b4'};
function aging(list,partyKey,partyRes){
  const by={};list.filter(i=>unpaidSt.includes(i.status)&&i.balance>0.004).forEach(i=>{const p=i[partyKey];const r=by[p]||(by[p]={p,cur:0,b1:0,b2:0,b3:0,b4:0,t:0});r[bucketOf(i.due)]+=i.balance;r.t+=i.balance});
  return Object.values(by).sort((a,b)=>b.t-a.t);
}
VIEWS['acc-recvdebt']=()=>{
  const db=curDB(),C=cc();const R=aging(db.invoices,'customer'),D=aging(db.sinvoices,'supplier');
  const tot=(A,k)=>sum(A,r=>r[k]);
  const tbl=(A,res,title)=>`<div class="card"><div class="card-h"><h3>${esc(lb(title))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Tiers','Party']))}</th>${BUCKETS.map(b=>`<th class="num">${esc(lb(b[1]))}</th>`).join('')}<th class="num">${esc(lb(T.total))}</th></tr></thead><tbody>${A.map(r=>`<tr><td><b>${esc(refLabel(res,r.p))}</b></td>${BUCKETS.map(b=>`<td class="num tnum" style="${b[0]==='b4'&&r[b[0]]?'color:var(--red-text)':''}">${r[b[0]]?money(r[b[0]]):'—'}</td>`).join('')}<td class="num tnum"><b>${money(r.t)}</b></td></tr>`).join('')||`<tr><td colspan="7" class="muted">${esc(lb(['Aucun solde ouvert.','No open balance.']))}</td></tr>`}</tbody><tfoot><tr><td><b>${esc(lb(T.total))}</b></td>${BUCKETS.map(b=>`<td class="num tnum"><b>${money(tot(A,b[0]))}</b></td>`).join('')}<td class="num tnum"><b>${money(tot(A,'t'))}</b></td></tr></tfoot></table></div></div>`;
  return pageHead(ACC_CRUMB,['Créances et dettes','Receivables & debts'],['Balance âgée : soldes clients et fournisseurs par ancienneté d’échéance.','Aged balances: customer and supplier balances by due-date age.'])+
  `<div class="grid g3" style="margin-bottom:14px">${kpiCard(['Créances clients','Receivables'],money(tot(R,'t')),`<div class="d dn">${money(tot(R,'b1')+tot(R,'b2')+tot(R,'b3')+tot(R,'b4'))} ${esc(lb(['échues','overdue']))}</div>`)}${kpiCard(['Dettes fournisseurs','Supplier debts'],money(tot(D,'t')))}${kpiCard(['Position nette','Net position'],money(tot(R,'t')-tot(D,'t')),`<div class="d muted">${esc(lb(['Créances − dettes','Receivables − debts']))}</div>`)}</div>
  <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>${esc(lb(['Ancienneté des créances','Receivables aging']))}</h3></div><div class="card-b">${chartBox('ch-aging',baseOpt(C,{xAxis:axX(C,BUCKETS.map(b=>lb(b[1]))),yAxis:axY(C),series:[{name:lb(['Créances','Receivables']),type:'bar',data:BUCKETS.map(b=>Math.round(tot(R,b[0]))),itemStyle:{borderRadius:[4,4,0,0]}},{name:lb(['Dettes','Debts']),type:'bar',data:BUCKETS.map(b=>Math.round(tot(D,b[0]))),itemStyle:{borderRadius:[4,4,0,0]}}]}),'sm')}</div></div>
  <div class="col" style="gap:14px">${tbl(R,'customers',['Créances clients','Customer receivables'])}${tbl(D,'suppliers',['Dettes fournisseurs','Supplier debts'])}</div>`;
};
AFTER['acc-recvdebt']=flushCharts;

/* ----- Rapports financiers ----- */
VIEWS['acc-reports']=()=>{
  const db=curDB(),fys=store('fyears');const fy=fys.find(f=>f.status==='open')||fys[0];const f=periodFilter(fy.start,fy.end);
  const vc=-balanceOf('4457',db,f),vd=balanceOf('4456',db,f);const P=pnlData(db,fy);
  const cashFlow=['571','5721','521'].map(a=>({a,i:sum(allLines(db,f).filter(l=>l.acct===a),l=>l.debit),o:sum(allLines(db,f).filter(l=>l.acct===a),l=>l.credit)}));
  const card=(ico,title,desc,route)=>`<div class="card"><div class="card-b col"><div class="row">${ic(ico)}<b>${esc(lb(title))}</b></div><p class="sm muted" style="margin:0">${esc(lb(desc))}</p><div><button class="btn sm" data-act="go" data-r="${route}">${esc(lb(['Consulter','View']))}</button></div></div></div>`;
  return pageHead(ACC_CRUMB,['Rapports financiers','Financial reports'],['Synthèses prêtes à consulter pour '+fy.name+'.','Ready-to-view summaries for '+fy.name+'.'])+
  `<div class="grid g3" style="margin-bottom:14px">${card('bank',['Bilan','Balance sheet'],['Actif, dettes et capitaux propres à ce jour.','Assets, liabilities and equity to date.'],'acc-balance')}${card('trend',['Compte de résultat','Income statement'],['Produits, charges et résultat net.','Income, expenses and net result.'],'acc-pnl')}${card('file',['Balance générale','Trial balance'],['Totaux débit et crédit par compte.','Debit and credit totals per account.'],'acc-trial')}</div>
  <div class="grid g2"><div class="card"><div class="card-h"><h3>${esc(lb(['Synthèse de la taxe','Tax summary']))} — ${esc(db.settings.fiscal.taxName)}</h3></div><div class="card-b"><div class="list-line"><span class="muted">${esc(lb(['Taxe collectée','Tax collected']))}</span><span class="sp"></span><b class="tnum">${money(vc)}</b></div><div class="list-line"><span class="muted">${esc(lb(['Taxe déductible','Tax deductible']))}</span><span class="sp"></span><b class="tnum">${money(vd)}</b></div><div class="list-line"><b>${esc(lb(vc-vd>=0?['Taxe à reverser','Tax payable']:['Crédit de taxe','Tax credit']))}</b><span class="sp"></span><b class="tnum" style="color:var(--${vc-vd>=0?'orange-text':'green-text'})">${money(Math.abs(vc-vd))}</b></div><p class="xs muted" style="margin:8px 0 0">${esc(lb(['Indicatif : la déclaration fiscale dépend de la réglementation de votre pays.','Indicative: tax filing depends on your country’s regulations.']))}</p></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Flux de trésorerie','Cash flow']))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Support','Account']))}</th><th class="num">${esc(lb(['Entrées','In']))}</th><th class="num">${esc(lb(['Sorties','Out']))}</th><th class="num">${esc(lb(['Variation','Change']))}</th></tr></thead><tbody>${cashFlow.map(x=>`<tr><td>${esc(acctName(x.a))}</td><td class="num tnum">${money(x.i)}</td><td class="num tnum">${money(x.o)}</td><td class="num tnum">${money(x.i-x.o)}</td></tr>`).join('')}</tbody></table></div></div></div>
  <div class="row" style="margin-top:14px">${rcan('jentries','export')?`<button class="btn" data-act="finrep-exp">${ic('download','s')} ${esc(lb(['Exporter la synthèse (CSV)','Export summary (CSV)']))}</button>`:''}<span class="muted sm">${esc(lb(['Résultat net de l’exercice : ','Net result of the year: ']))}<b>${money(P.ti-P.te)}</b></span></div>`;
};
ACT['finrep-exp']=()=>{if(!guard('accounting','export'))return;const db=curDB(),fy=store('fyears').find(f=>f.status==='open')||store('fyears')[0],P=pnlData(db,fy);expRows(['Synthèse financière','Financial summary'],['Rubrique','Montant'],[['Produits',P.ti],['Charges',P.te],['Résultat net',P.ti-P.te],['Trésorerie',treasury(db)],['Créances clients',balanceOf('411',db)],['Dettes fournisseurs',-balanceOf('401',db)]])};

/* ----- Pointage par QR code ----- */
function pseudoQR(seed,n=25){
  let h=0;for(const ch of seed)h=(h*31+ch.charCodeAt(0))>>>0;const r=mkRng(h||7);let s='';const fin=(x,y,ox,oy)=>x>=ox&&x<ox+7&&y>=oy&&y<oy+7;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let on=r()<0.5;
    for(const [ox,oy] of [[0,0],[n-7,0],[0,n-7]])if(fin(x,y,ox,oy)){const dx=x-ox,dy=y-oy;on=dx===0||dy===0||dx===6||dy===6||(dx>=2&&dx<=4&&dy>=2&&dy<=4)}
    if((x===7||y===7||x===n-8||y===n-8)&&((x<8&&y<8)||(x>=n-8&&y<8)||(x<8&&y>=n-8)))on=false;
    if(on)s+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
  return `<svg viewBox="-2 -2 ${n+4} ${n+4}" style="width:100%;max-width:240px;background:#fff;border-radius:8px" aria-label="QR"><g fill="#111">${s}</g></svg>`;
}
/* ----- Modèles de documents ----- */
function readImage(file,cb){
  if(!file)return;const ok=/^image\/(png|jpe?g|webp)$/.test(file.type);
  if(!ok){toast('error',lb(['Format non pris en charge','Unsupported format']),lb(['Utilisez PNG, JPG ou WebP.','Use PNG, JPG or WebP.']));return}
  if(file.size>1.5*1024*1024){toast('error',lb(['Fichier trop volumineux','File too large']),lb(['Taille maximale : 1,5 Mo.','Maximum size: 1.5 MB.']));return}
  const fr=new FileReader();fr.onload=()=>cb(fr.result);fr.onerror=()=>toast('error',lb(['Lecture impossible','Could not read the file']));fr.readAsDataURL(file);
}
VIEWS['doc-templates']=()=>{
  const db=curDB(),b=db.settings.branding;const d=S.ctx.tpl||(S.ctx.tpl={logo:b.logo,signature:b.signature,stamp:b.stamp,color:b.color,header:b.header,footer:b.footer,dirty:false,saving:false});
  const dis=!can('documents','edit');
  const up=(key,label)=>`<div class="fld"><label class="l" for="tpl-${key}">${esc(lb(label))}</label><div class="row">${d[key]?`<img src="${d[key]}" alt="" style="height:44px;max-width:120px;object-fit:contain;border:1px solid var(--line);border-radius:6px;background:#fff;padding:2px">`:`<span class="bd gray">${esc(lb(['Aucun','None']))}</span>`}<input id="tpl-${key}" type="file" accept="image/png,image/jpeg,image/webp" data-tpl-file="${key}" ${dis?'disabled':''} style="max-width:210px">${d[key]?`<button class="btn sm ghost" data-act="tpl-clr" data-id="${key}" ${dis?'disabled':''}>${esc(lb(['Retirer','Remove']))}</button>`:''}</div></div>`;
  return pageHead(['Documents','Documents'],['Modèles et en-têtes','Templates & headers'],['Logo, signature, cachet, en-tête et pied de page des factures, devis et reçus.','Logo, signature, stamp, header and footer of invoices, quotes and receipts.'])+
  `<div class="alert info" style="margin-bottom:14px">${ic('info','s')}<div>${esc(lb(['Version actuelle du modèle : v'+b.tplVersion+'. Un changement crée une nouvelle version et ne modifie jamais les documents déjà émis.','Current template version: v'+b.tplVersion+'. A change creates a new version and never alters documents already issued.']))}</div></div>
  <div class="grid g2" style="align-items:start"><div class="card"><div class="card-h"><h3>${esc(lb(['Personnalisation','Customization']))}</h3>${d.dirty?`<span class="bd orange">${esc(lb(['Non enregistré','Unsaved']))}</span>`:''}</div><div class="card-b col">${up('logo',['Logo','Logo'])}${up('signature',['Signature','Signature'])}${up('stamp',['Cachet','Stamp'])}
   <div class="fld"><label class="l" for="tpl-color">${esc(lb(['Couleur principale','Main color']))}</label><input id="tpl-color" type="color" data-tpl="color" value="${esc(d.color)}" ${dis?'disabled':''} style="height:38px;width:80px;padding:2px"></div>
   <div class="fld"><label class="l" for="tpl-header">${esc(lb(['En-tête','Header']))}</label><input id="tpl-header" class="inp" data-tpl="header" value="${esc(d.header)}" maxlength="90" ${dis?'disabled':''}></div>
   <div class="fld"><label class="l" for="tpl-footer">${esc(lb(['Pied de page','Footer']))}</label><textarea id="tpl-footer" class="txt" data-tpl="footer" maxlength="200" ${dis?'disabled':''}>${esc(d.footer)}</textarea></div>
   ${dis?'':`<div class="row"><button class="btn pri" data-act="tpl-save" ${d.dirty&&!d.saving?'':'disabled'}>${d.saving?esc(lb(T.saving)):esc(lb(['Enregistrer une nouvelle version','Save as new version']))}</button><button class="btn" data-act="tpl-reset" ${d.dirty?'':'disabled'}>${esc(lb(T.cancel))}</button></div>`}</div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Aperçu','Preview']))}</h3></div><div class="card-b"><div class="sheet" style="--sh:${esc(d.color)}"><div class="wm">${esc(lb(['DÉMO','DEMO']))}</div><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;border-bottom:3px solid ${esc(d.color)};padding-bottom:10px;margin-bottom:12px"><div>${d.logo?`<img src="${d.logo}" alt="" style="height:44px;max-width:150px;object-fit:contain">`:`<div class="logo" style="background:${esc(d.color)}">${esc((db.settings.company.name||'K')[0])}</div>`}<div style="font-weight:700;margin-top:4px">${esc(d.header)}</div><div style="font-size:11px;color:#555">${esc(db.settings.company.address)}</div></div><div style="text-align:right"><div style="font-size:20px;font-weight:700;color:${esc(d.color)}">${esc(lb(['FACTURE','INVOICE']))}</div><div style="font-size:12px">FAC-${new Date().getFullYear()}-0001</div></div></div>
   <table><thead><tr><th>${esc(lb(['Désignation','Item']))}</th><th>${esc(lb(['Qté','Qty']))}</th><th>${esc(lb(['Prix','Price']))}</th></tr></thead><tbody><tr><td>${esc(lb(['Article exemple','Sample item']))}</td><td>2</td><td>${money(25)}</td></tr></tbody></table>
   <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px"><div>${d.signature?`<img src="${d.signature}" alt="" style="height:40px;max-width:130px;object-fit:contain">`:''}<div style="font-size:11px;color:#555">${esc(lb(['Signature','Signature']))}</div></div><div>${d.stamp?`<img src="${d.stamp}" alt="" style="height:60px;max-width:110px;object-fit:contain">`:''}</div></div><div style="margin-top:16px;font-size:11px;color:#555;border-top:1px solid #ddd;padding-top:8px">${esc(d.footer)}</div></div></div></div></div>`;
};
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.tpl&&S.ctx.tpl){S.ctx.tpl[el.dataset.tpl]=el.value;S.ctx.tpl.dirty=true;S.ctx.sfDirty='tpl';const p=document.querySelector('[data-act="tpl-save"]');const rs=document.querySelector('[data-act="tpl-reset"]');if(p)p.disabled=false;if(rs)rs.disabled=false}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.tpl==='color'){renderMain(true)}else if(el.dataset&&el.dataset.tplFile){const k=el.dataset.tplFile,f=el.files&&el.files[0];readImage(f,url=>{S.ctx.tpl[k]=url;S.ctx.tpl.dirty=true;S.ctx.sfDirty='tpl';renderMain(true)});if(!f)return;el.value=''}});
ACT['tpl-clr']=el=>{S.ctx.tpl[el.dataset.id]=null;S.ctx.tpl.dirty=true;S.ctx.sfDirty='tpl';renderMain(true)};
ACT['tpl-reset']=()=>{S.ctx.tpl=null;S.ctx.sfDirty=null;renderMain(true)};
ACT['tpl-save']=()=>{
  if(!guard('documents','edit'))return;const d=S.ctx.tpl;if(!d||d.saving)return;
  if(!String(d.header).trim()){toast('error',lb(['L’en-tête est obligatoire','Header is required']));return}
  d.saving=true;renderMain(true);
  setTimeout(()=>{const db=curDB(),b=db.settings.branding;b.logo=d.logo;b.signature=d.signature;b.stamp=d.stamp;b.color=d.color;b.header=d.header;b.footer=d.footer;b.tplVersion++;b.tplDate=today();
    db.tplvers.unshift({id:uid('tv'),v:b.tplVersion,date:today(),who:S.user.name,note:'Mise à jour du modèle'});logAct('Modèle de document v'+b.tplVersion,'documents');
    S.ctx.tpl=null;S.ctx.sfDirty=null;toast('success',lb(['Nouvelle version du modèle enregistrée','New template version saved']),'v'+b.tplVersion+' — '+lb(['les documents déjà émis restent inchangés','issued documents are unchanged']));renderMain(true)},550);
};

/* ----- Générateur de rapports ----- */
const REPORT_SRC={
 invoices:{label:['Factures clients','Customer invoices'],date:'date',rows:db=>db.invoices.filter(i=>i.status!=='draft'),cols:{number:{l:['N°','No.'],g:r=>r.number},customer:{l:['Client','Customer'],g:r=>refLabel('customers',r.customer)},date:{l:['Date','Date'],g:r=>fmtDate(r.date),raw:r=>r.date},status:{l:['Statut','Status'],g:r=>lb((RES.invoices.st[r.status]||['—','—'])),},total:{l:['Total TTC','Total'],n:true,g:r=>r.total||0},paid:{l:['Encaissé','Paid'],n:true,g:r=>r.paid||0},balance:{l:['Solde','Balance'],n:true,g:r=>r.balance||0},margin:{l:['Marge','Margin'],n:true,g:r=>r2((r.sub||0)-(r.cogs||0))}},def:['number','customer','date','total'],groups:['customer','status']},
 sinvoices:{label:['Factures fournisseurs','Supplier invoices'],date:'date',rows:db=>db.sinvoices,cols:{number:{l:['N°','No.'],g:r=>r.number},supplier:{l:['Fournisseur','Supplier'],g:r=>refLabel('suppliers',r.supplier)},date:{l:['Date','Date'],g:r=>fmtDate(r.date),raw:r=>r.date},status:{l:['Statut','Status'],g:r=>lb((RES.sinvoices.st[r.status]||['—','—']))},total:{l:['Total','Total'],n:true,g:r=>r.total||0},balance:{l:['Solde','Balance'],n:true,g:r=>r.balance||0}},def:['number','supplier','date','total'],groups:['supplier','status']},
 payments:{label:['Encaissements','Payments received'],date:'date',rows:db=>db.payments,cols:{number:{l:['N°','No.'],g:r=>r.number},date:{l:['Date','Date'],g:r=>fmtDate(r.date),raw:r=>r.date},party:{l:['Client','Customer'],g:r=>refLabel('customers',r.party)},method:{l:['Mode','Method'],g:r=>pmLabel(r.method)},amount:{l:['Montant','Amount'],n:true,g:r=>r.amount||0}},def:['number','date','party','method','amount'],groups:['method','party']},
 products:{label:['Produits et stock','Products & stock'],rows:db=>db.products.filter(p=>p.type==='product'),cols:{name:{l:['Produit','Product'],g:r=>r.name},cat:{l:['Catégorie','Category'],g:r=>refLabel('categories',r.cat)},qty:{l:['Stock','Stock'],n:true,g:r=>stockOf(r.id)},cump:{l:['CUMP','Avg cost'],n:true,g:r=>r2(cumpOf(r,curDB()))},value:{l:['Valeur','Value'],n:true,g:r=>r2(Math.max(0,stockOf(r.id))*cumpOf(r,curDB()))},price:{l:['Prix de vente','Sale price'],n:true,g:r=>r.price}},def:['name','cat','qty','value'],groups:['cat']},
 movements:{label:['Mouvements de stock','Stock movements'],date:'date',rows:db=>db.movements,cols:{date:{l:['Date','Date'],g:r=>fmtDate(r.date),raw:r=>r.date},pid:{l:['Produit','Product'],g:r=>refLabel('products',r.pid)},type:{l:['Type','Type'],g:r=>r.type},qty:{l:['Quantité','Qty'],n:true,g:r=>r.qty},cost:{l:['Coût unitaire','Unit cost'],n:true,g:r=>r.cost||0}},def:['date','pid','type','qty'],groups:['type','pid']},
 expenses:{label:['Dépenses','Expenses'],date:'date',rows:db=>db.expenses,cols:{date:{l:['Date','Date'],g:r=>fmtDate(r.date),raw:r=>r.date},label:{l:['Libellé','Label'],g:r=>r.label||r.title||''},cat:{l:['Catégorie','Category'],g:r=>String(r.cat||'—')},amount:{l:['Montant','Amount'],n:true,g:r=>r.amount||0},status:{l:['Statut','Status'],g:r=>String(r.status)}},def:['date','label','cat','amount'],groups:['cat','status']},
 employees:{label:['Employés','Employees'],rows:db=>db.employees,cols:{name:{l:['Nom','Name'],g:r=>r.name},dept:{l:['Département','Department'],g:r=>refLabel('departments',r.dept)},position:{l:['Fonction','Position'],g:r=>refLabel('positions',r.position)},salary:{l:['Salaire de base','Base salary'],n:true,g:r=>r.salary||0},status:{l:['Statut','Status'],g:r=>String(r.status)}},def:['name','dept','position','salary'],groups:['dept','status']}
};
const REP_MOD={invoices:'sales',sinvoices:'purchases',payments:'sales',products:'stock',movements:'stock',expenses:'accounting',employees:'hr'};
const repState=()=>S.ctx.rep&&S.ctx.rep.source?S.ctx.rep:(S.ctx.rep={source:'invoices',period:'all',group:'',cols:REPORT_SRC.invoices.def.slice(),sort:'',dir:-1,from:'',to:''});
function repRun(db,c){
  const src=REPORT_SRC[c.source];let rows=src.rows(db);
  if(src.date){let from=c.from,to=c.to;if(c.period==='30d')from=addD(today(),-30);else if(c.period==='90d')from=addD(today(),-90);else if(c.period==='year')from=today().slice(0,4)+'-01-01';if(c.period!=='custom'&&c.period!=='all')to=today();if(c.period==='all'){from='';to=''}
    rows=rows.filter(r=>(!from||r[src.date]>=from)&&(!to||r[src.date]<=to))}
  const cols=c.cols.filter(k=>src.cols[k]);
  if(c.sort&&src.cols[c.sort]){const g=src.cols[c.sort];rows=rows.slice().sort((a,b)=>{const x=g.n?g.g(a):(g.raw?g.raw(a):String(g.g(a))),y=g.n?g.g(b):(g.raw?g.raw(b):String(g.g(b)));return (x>y?1:x<y?-1:0)*c.dir})}
  let groups=null;if(c.group&&src.cols[c.group]){const m={};rows.forEach(r=>{const k=String(src.cols[c.group].g(r));(m[k]=m[k]||[]).push(r)});groups=Object.entries(m).map(([k,rs])=>({k,rs}))}
  return {src,rows,cols,groups};
}
VIEWS['rep-builder']=()=>{
  const db=curDB(),c=repState();const srcKeys=Object.keys(REPORT_SRC).filter(k=>can(REP_MOD[k],'view'));if(!srcKeys.includes(c.source)&&srcKeys.length){c.source=srcKeys[0];c.cols=REPORT_SRC[c.source].def.slice();c.group=''}
  const R=repRun(db,c);const nums=R.cols.filter(k=>R.src.cols[k].n);
  const tblRows=rs=>rs.slice(0,200).map(r=>`<tr>${R.cols.map(k=>`<td class="${R.src.cols[k].n?'num tnum':''}">${R.src.cols[k].n?money(R.src.cols[k].g(r)):esc(R.src.cols[k].g(r))}</td>`).join('')}</tr>`).join('');
  const foot=rs=>nums.length?`<tr>${R.cols.map((k,i)=>R.src.cols[k].n?`<td class="num tnum"><b>${money(sum(rs,r=>R.src.cols[k].g(r)))}</b></td>`:`<td>${i===0?`<b>${esc(lb(T.total))}</b>`:''}</td>`).join('')}</tr>`:'';
  return pageHead(['Rapports','Reports'],['Générateur de rapports','Report builder'],['Choisissez une source, une période et les colonnes à afficher. Le rapport se met à jour en direct.','Pick a source, a period and the columns to show. The report updates live.'],`<button class="btn" data-act="go" data-r="savedreports">${esc(lb(['Rapports enregistrés','Saved reports']))}</button>`)+
  `<div class="grid split-a" style="align-items:start"><div class="card"><div class="card-b col">
   <div class="fld"><label class="l" for="rp-src">${esc(lb(['Source de données','Data source']))}</label><select id="rp-src" class="sel" data-rp="source">${srcKeys.map(k=>`<option value="${k}" ${c.source===k?'selected':''}>${esc(lb(REPORT_SRC[k].label))}</option>`).join('')}</select></div>
   ${R.src.date?`<div class="fld"><label class="l" for="rp-per">${esc(lb(['Période','Period']))}</label><select id="rp-per" class="sel" data-rp="period">${[['all',['Toutes','All']],['30d',['30 derniers jours','Last 30 days']],['90d',['90 derniers jours','Last 90 days']],['year',['Cette année','This year']],['custom',['Personnalisée','Custom']]].map(o=>`<option value="${o[0]}" ${c.period===o[0]?'selected':''}>${esc(lb(o[1]))}</option>`).join('')}</select></div>${c.period==='custom'?`<div class="fg"><div class="fld"><label class="l" for="rp-f">${esc(lb(['Du','From']))}</label><input id="rp-f" type="date" class="inp" data-rp="from" value="${c.from}"></div><div class="fld"><label class="l" for="rp-t">${esc(lb(['Au','To']))}</label><input id="rp-t" type="date" class="inp" data-rp="to" value="${c.to}"></div></div>`:''}`:''}
   <div class="fld"><span class="l">${esc(lb(['Colonnes','Columns']))}</span><div class="col" style="gap:4px">${Object.entries(R.src.cols).map(([k,v])=>`<label class="chk"><input type="checkbox" data-rpcol="${k}" ${c.cols.includes(k)?'checked':''}> ${esc(lb(v.l))}</label>`).join('')}</div></div>
   <div class="fld"><label class="l" for="rp-grp">${esc(lb(['Regrouper par','Group by']))}</label><select id="rp-grp" class="sel" data-rp="group"><option value="">—</option>${R.src.groups.map(k=>`<option value="${k}" ${c.group===k?'selected':''}>${esc(lb(R.src.cols[k].l))}</option>`).join('')}</select></div>
   <div class="fld"><label class="l" for="rp-sort">${esc(lb(['Trier par','Sort by']))}</label><select id="rp-sort" class="sel" data-rp="sort"><option value="">—</option>${R.cols.map(k=>`<option value="${k}" ${c.sort===k?'selected':''}>${esc(lb(R.src.cols[k].l))}</option>`).join('')}</select></div>
   <div class="row"><button class="btn sm" data-act="rp-dir">${esc(lb(c.dir>0?['Ordre croissant','Ascending']:['Ordre décroissant','Descending']))}</button></div>
  </div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(R.src.label))}</h3><span class="muted sm">${R.rows.length} ${esc(lb(T.rows))}</span><span class="sp"></span>${rcan('savedreports','create')||can('reports','create')?`<button class="btn sm" data-act="rp-save">${ic('star','s')} ${esc(lb(['Enregistrer','Save']))}</button>`:''}${can('reports','export')?`<button class="btn sm" data-act="rp-exp">${ic('download','s')} ${esc(lb(T.export))}</button>`:''}${can('reports','print')?`<button class="btn sm" data-act="rp-prt">${ic('printer','s')} ${esc(lb(T.print))}</button>`:''}</div>
  <div class="tbl-wrap"><table class="tbl"><thead><tr>${R.cols.map(k=>`<th class="${R.src.cols[k].n?'num':''}">${esc(lb(R.src.cols[k].l))}</th>`).join('')}</tr></thead>
  ${R.groups?R.groups.map(g=>`<tbody><tr style="background:var(--surface2)"><td colspan="${R.cols.length}"><b>${esc(g.k)}</b> <span class="muted">(${g.rs.length})</span></td></tr>${tblRows(g.rs)}${foot(g.rs)}</tbody>`).join(''):`<tbody>${tblRows(R.rows)||`<tr><td colspan="${R.cols.length||1}" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody><tfoot>${foot(R.rows)}</tfoot>`}</table></div>${R.rows.length>200?`<div class="card-b muted sm">${esc(lb(['Affichage limité aux 200 premières lignes.','Showing the first 200 rows only.']))}</div>`:''}</div></div>`;
};
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
  if(el.dataset.rp){const c=repState();const k=el.dataset.rp;c[k]=el.value;if(k==='source'){c.cols=REPORT_SRC[c.source].def.slice();c.group='';c.sort=''}renderMain(true)}
  else if(el.dataset.rpcol){const c=repState();const k=el.dataset.rpcol;if(el.checked){if(!c.cols.includes(k))c.cols.push(k)}else{if(c.cols.length<=1){el.checked=true;toast('warning',lb(['Gardez au moins une colonne','Keep at least one column']));return}c.cols=c.cols.filter(x=>x!==k)}renderMain(true)}});
ACT['rp-dir']=()=>{const c=repState();c.dir*=-1;renderMain(true)};
const repFlat=R=>({head:R.cols.map(k=>lb(R.src.cols[k].l)),rows:R.rows.map(r=>R.cols.map(k=>R.src.cols[k].g(r)))});
ACT['rp-exp']=()=>{if(!guard('reports','export'))return;const R=repRun(curDB(),repState()),f=repFlat(R);expRows(R.src.label,f.head,f.rows)};
ACT['rp-prt']=()=>{if(!guard('reports','print'))return;const R=repRun(curDB(),repState()),f=repFlat(R);S.modal={type:'printl',title:R.src.label,html:`<div class="sheet"><div class="wm">${esc(lb(['DÉMO','DEMO']))}</div><h2>${esc(lb(R.src.label))}</h2><div style="color:#555;font-size:12px">${esc(curCompany().name)} · ${esc(fmtDate(today()))}</div><table><thead><tr>${f.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${f.rows.slice(0,80).map(r=>`<tr>${r.map(v=>`<td>${esc(typeof v==='number'?fmtNum(v,2):v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`};renderModal()};
ACT['rp-save']=()=>{
  if(!guard('reports','create'))return;const c=repState();
  openCustom({title:['Enregistrer le rapport','Save report'],size:'s',body:()=>`<div class="fld"><label class="l" for="rp-name">${esc(lb(['Nom du rapport','Report name']))} <span class="req">*</span></label><input id="rp-name" class="inp" maxlength="60" value="${esc(lb(REPORT_SRC[c.source].label))}" autocomplete="off"><div class="hint" id="rp-name-err" style="color:var(--red-text)"></div></div>`,foot:()=>`<button class="btn pri" data-act="rp-save-ok">${esc(lb(T.save))}</button>`});
};
ACT['rp-save-ok']=()=>{
  const n=(document.getElementById('rp-name')||{}).value||'';const er=document.getElementById('rp-name-err');if(n.trim().length<3){if(er)er.textContent=lb(['Au moins 3 caractères.','At least 3 characters.']);return}
  const c=repState();curDB().savedreports.unshift({id:uid('sr'),name:n.trim(),source:c.source,period:c.period==='custom'?c.from+' → '+c.to:c.period,cfg:cloneV({source:c.source,period:c.period,group:c.group,cols:c.cols,sort:c.sort,dir:c.dir,from:c.from,to:c.to}),createdAt:today()});
  S.modal=null;renderModal();logAct('Rapport enregistré : '+n.trim(),'reports');toast('success',lb(['Rapport enregistré','Report saved']),n.trim());
};


/* =====================================================================
   Paramètres, abonnement, aide + assistant (explicatif), compte
   ===================================================================== */
/* ---------- moteur de formulaires de paramètres ---------- */
const sfS=id=>(S.ctx.sf||(S.ctx.sf={}))[id];
function sfInit(id,load){const m=S.ctx.sf||(S.ctx.sf={});if(!m[id])m[id]={v:cloneV(load()),err:{},dirty:false,saving:false,flash:''};return m[id]}
function sfCheck(f,val){
  const type=f[1],o=f[3]||{};const s=String(val==null?'':val).trim();
  if(o.req&&!s)return lb(T.reqf);
  if(!s)return '';
  if(type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s))return lb(['Adresse e-mail invalide','Invalid e-mail address']);
  if(type==='tel'&&!/^\+?[\d\s().-]{8,18}$/.test(s))return lb(['Numéro invalide (ex. +243 81 000 00 00)','Invalid number (e.g. +243 81 000 00 00)']);
  if(type==='number'){const n=Number(val);if(isNaN(n))return lb(T.invalid);if(o.min!=null&&n<o.min)return lb(['Minimum : ','Minimum: '])+o.min;if(o.max!=null&&n>o.max)return lb(['Maximum : ','Maximum: '])+o.max}
  if(o.minLen&&s.length<o.minLen)return lb(['Au moins ','At least '])+o.minLen+lb([' caractères',' characters']);
  if(o.pattern&&!o.pattern.test(s))return lb(o.patternMsg||T.invalid);
  return '';
}
function sfFieldHtml(id,f,st,ro){
  const [k,type,label,o]=f;const O=o||{};const v=st.v[k];const err=st.err[k];const dis=ro||O.ro;const fid='sf-'+id+'-'+k;
  let inp;
  if(type==='switch')return `<div class="fld"><label class="sw" for="${fid}"><input id="${fid}" type="checkbox" data-sf="${id}|${k}" ${v?'checked':''} ${dis?'disabled':''}><span>${esc(lb(label))}</span></label>${O.hint?`<div class="hint">${esc(lb(O.hint))}</div>`:''}</div>`;
  if(type==='select')inp=`<select id="${fid}" class="sel" data-sf="${id}|${k}" ${dis?'disabled':''}>${(typeof O.opts==='function'?O.opts():O.opts).map(x=>`<option value="${esc(x[0])}" ${String(v)===String(x[0])?'selected':''}>${esc(lb(x[1]))}</option>`).join('')}</select>`;
  else if(type==='textarea')inp=`<textarea id="${fid}" class="txt" data-sf="${id}|${k}" ${dis?'disabled':''}>${esc(v)}</textarea>`;
  else inp=`<input id="${fid}" class="inp ${err?'bad':''}" type="${type}" ${type==='number'?`step="${O.step||'any'}" ${O.min!=null?`min="${O.min}"`:''} ${O.max!=null?`max="${O.max}"`:''}`:type==='time'&&O.step?`step="${O.step}"`:''} data-sf="${id}|${k}" value="${esc(v)}" ${dis?'disabled':''} autocomplete="off" ${err?'aria-invalid="true"':''}>`;
  return `<div class="fld ${O.full?'full':''}"><label class="l" for="${fid}">${esc(lb(label))}${O.req?' <span class="req">*</span>':''}</label>${inp}${err?`<div class="hint" style="color:var(--red-text)">${esc(err)}</div>`:O.hint?`<div class="hint">${esc(lb(O.hint))}</div>`:''}</div>`;
}
function sfForm(id,sections,o){
  const st=sfInit(id,o.load);const ro=!can(o.mod||'settings','edit');
  return `<form data-sform="${id}" novalidate>${sections.map(sec=>`<div class="card" style="margin-bottom:14px"><div class="card-h"><h3>${esc(lb(sec.title))}</h3></div><div class="card-b">${sec.note?`<p class="sm muted" style="margin-top:0">${esc(lb(sec.note))}</p>`:''}<div class="fg">${sec.fields.map(f=>sfFieldHtml(id,f,st,ro)).join('')}</div></div></div>`).join('')}
  <div class="row" style="position:sticky;bottom:0;background:var(--bg);padding:10px 0;z-index:5">${ro?`<span class="muted sm">${esc(lb(['Lecture seule : vous n’avez pas la permission de modifier ces paramètres.','Read-only: you do not have permission to edit these settings.']))}</span>`:`<button class="btn pri" type="submit" ${st.saving?'disabled':''}>${st.saving?`<span class="spin"></span> ${esc(lb(T.saving))}`:esc(lb(T.save))}</button><button class="btn" type="button" data-act="sf-reset" data-id="${id}" ${st.dirty&&!st.saving?'':'disabled'}>${esc(lb(T.cancel))}</button>${st.dirty?`<span class="bd orange">${esc(lb(['Modifications non enregistrées','Unsaved changes']))}</span>`:''}${st.flash?`<span class="bd green">${esc(st.flash)}</span>`:''}`}</div></form>`;
}
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!el.dataset.sf||el.type==='checkbox')return;const [id,k]=el.dataset.sf.split('|');const st=sfS(id);if(!st)return;st.v[k]=el.type==='number'?el.value:el.value;if(!st.dirty){st.dirty=true;st.flash='';S.ctx.sfDirty=id;const f=el.closest('form');if(f){const r=f.querySelector('[data-act="sf-reset"]');if(r)r.disabled=false;const b=f.querySelector('.row');if(b&&!b.querySelector('.bd.orange'))b.insertAdjacentHTML('beforeend',`<span class="bd orange">${esc(lb(['Modifications non enregistrées','Unsaved changes']))}</span>`)}}});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.sf)return;const [id,k]=el.dataset.sf.split('|');const st=sfS(id);if(!st)return;
  if(el.type==='checkbox'){st.v[k]=el.checked;st.dirty=true;st.flash='';S.ctx.sfDirty=id;renderMain(true);return}
  st.v[k]=el.value;st.dirty=true;S.ctx.sfDirty=id;
  const spec=SFSPEC[id];if(spec){const f=spec.fields().find(x=>x[0]===k);if(f){const m=sfCheck(f,st.v[k]);if(m)st.err[k]=m;else delete st.err[k];renderMain(true)}}});
const SFSPEC={};
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form[data-sform]');if(!f)return;e.preventDefault();const id=f.dataset.sform;const st=sfS(id),spec=SFSPEC[id];if(!st||!spec||st.saving)return;
  if(!guard(spec.mod||'settings','edit'))return;
  st.err={};spec.fields().forEach(x=>{if(x[3]&&x[3].showIf&&!x[3].showIf(st.v))return;const m=sfCheck(x,st.v[x[0]]);if(m)st.err[x[0]]=m});
  const x=spec.validate&&spec.validate(st.v);if(x)Object.assign(st.err,x);
  if(Object.keys(st.err).length){renderMain(true);toast('error',lb(['Formulaire incomplet','Form incomplete']),lb(['Corrigez les champs signalés.','Fix the highlighted fields.']));return}
  st.saving=true;renderMain(true);
  setTimeout(()=>{spec.save(st.v);st.saving=false;st.dirty=false;st.flash=lb(['Enregistré','Saved']);if(S.ctx.sfDirty===id)S.ctx.sfDirty=null;logAct(lb(spec.log||['Paramètres mis à jour','Settings updated']),'settings');toast('success',lb(['Paramètres enregistrés','Settings saved']));renderMain(true);if(spec.after)spec.after()},550);
});
ACT['sf-reset']=el=>{delete S.ctx.sf[el.dataset.id];if(S.ctx.sfDirty===el.dataset.id)S.ctx.sfDirty=null;renderMain(true)};
const SET_CRUMB=['Paramètres','Settings'];
function regSF(id,spec){SFSPEC[id]=spec}

/* ---------- Informations de l’entreprise ---------- */
regSF('company',{fields:()=>[['name','text',['Nom commercial','Trade name'],{req:1,minLen:2}],['legal','text',['Forme juridique','Legal form'],{req:1}],['rccm','text',['N° RCCM / registre du commerce','Trade register no.']],['idnat','text',['Identification nationale','National ID']],['taxId','text',['N° d’identification fiscale','Tax ID']],['address','text',['Adresse','Address'],{req:1,full:1}],['city','text',['Ville','City'],{req:1}],['country','text',['Pays','Country'],{req:1}],['phone','tel',['Téléphone','Phone'],{req:1}],['email','email',['E-mail','E-mail'],{req:1}],['website','text',['Site web','Website']]],
 load:()=>curDB().settings.company,save:v=>{Object.assign(curDB().settings.company,cloneV(v));const co=curCompany();if(co){co.name=v.name}},log:['Informations de l’entreprise modifiées','Company information updated'],after:()=>renderTopbar()});
VIEWS['set-company']=()=>{const co=curCompany();return pageHead(SET_CRUMB,['Informations de l’entreprise','Company information'],['Ces informations apparaissent sur vos documents. La devise et le fuseau horaire sont fixés par l’administration KinApp.','This information appears on your documents. Currency and time zone are set by KinApp administration.'])+
 `<div class="card" style="margin-bottom:14px"><div class="card-b"><dl class="kv">${co.code?`<dt>${esc(lb(['Code entreprise','Company code']))}</dt><dd><span class="code-pill"><code>${esc(co.code)}</code><button type="button" class="iconbtn sm" data-act="copy-code" data-v="${esc(co.code)}" aria-label="${esc(lb(['Copier','Copy']))}">${ic('copy','s')}</button></span> <span class="xs muted">${esc(lb(['Permanent. Le responsable en a besoin pour se connecter.','Permanent. The manager needs it to sign in.']))}</span></dd>`:''}<dt>${esc(lb(['Devise principale','Main currency']))}</dt><dd><b>${esc(co.currency)}</b></dd><dt>${esc(lb(['Fuseau horaire','Time zone']))}</dt><dd><b>${esc(co.tz)}</b></dd><dt>${esc(lb(['Forfait','Plan']))}</dt><dd><b>${esc((PLATFORM.plans.find(p=>p.id===co.plan)||{}).name)}</b> · ${esc(lb({active:['Actif','Active'],trial:['Essai gratuit','Free trial'],expired:['Expiré','Expired'],suspended:['Suspendu','Suspended']}[co.status]||['—','—']))}</dd></dl></div></div>`+
 sfForm('company',[{title:['Identité et coordonnées','Identity & contact'],fields:SFSPEC.company.fields()}],SFSPEC.company)};

/* ---------- Fiscalité, comptabilité, paie ---------- */
regSF('fiscal',{fields:()=>[['taxName','text',['Nom de la taxe','Tax name'],{req:1,sec:'f'}],['vatRate','number',['Taux par défaut (%)','Default rate (%)'],{req:1,min:0,max:100,sec:'f'}],['regime','select',['Régime','Regime'],{opts:[['normal',['Régime normal','Standard regime']],['simplified',['Régime simplifié','Simplified regime']],['exempt',['Exonéré','Exempt']]],sec:'f'}],['taxIdF','text',['N° fiscal','Tax number'],{sec:'f'}],
  ['referential','text',['Référentiel comptable','Accounting framework'],{req:1,full:1,sec:'a',hint:['KinApp n’impose aucun référentiel : indiquez celui de votre pays.','KinApp enforces no framework: enter your country’s.']}],['fiscalStart','text',['Début d’exercice (MM-JJ)','Year start (MM-DD)'],{req:1,pattern:/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,patternMsg:['Format MM-JJ, ex. 01-01','Format MM-DD, e.g. 01-01'],sec:'a'}],['periods','select',['Périodes comptables','Accounting periods'],{opts:[['monthly',['Mensuelles','Monthly']],['quarterly',['Trimestrielles','Quarterly']]],sec:'a'}],['lockPast','switch',['Verrouiller les périodes clôturées','Lock closed periods'],{sec:'a',hint:['Une période clôturée ne se modifie que par la procédure exceptionnelle.','A closed period can only change via the exceptional procedure.']}],
  ['socialEmp','number',['Cotisation salariale (%)','Employee contribution (%)'],{req:1,min:0,max:60,sec:'p'}],['socialCo','number',['Charges patronales (%)','Employer charges (%)'],{req:1,min:0,max:80,sec:'p'}],['incomeTax','number',['Impôt sur salaire (%)','Salary tax (%)'],{req:1,min:0,max:60,sec:'p'}],['overtime','number',['Majoration heures sup. (%)','Overtime rate (%)'],{req:1,min:100,max:300,sec:'p'}],['workDays','number',['Jours ouvrés par mois','Working days per month'],{req:1,min:15,max:31,sec:'p'}]],
 load:()=>{const s=curDB().settings;return Object.assign({},s.fiscal,{taxIdF:s.fiscal.taxId},s.accounting,s.payroll)},
 save:v=>{const s=curDB().settings;Object.assign(s.fiscal,{taxName:v.taxName,vatRate:+v.vatRate,regime:v.regime,taxId:v.taxIdF});Object.assign(s.accounting,{referential:v.referential,fiscalStart:v.fiscalStart,periods:v.periods,lockPast:!!v.lockPast});Object.assign(s.payroll,{socialEmp:+v.socialEmp,socialCo:+v.socialCo,incomeTax:+v.incomeTax,overtime:+v.overtime,workDays:+v.workDays})},log:['Paramètres fiscaux et comptables modifiés','Tax & accounting settings updated'],mod:'settings'});
VIEWS['set-fiscal']=()=>{const F=SFSPEC.fiscal.fields();const by=s=>F.filter(f=>f[3]&&f[3].sec===s);return pageHead(SET_CRUMB,['Fiscalité et comptabilité','Tax & accounting'],['Taxes, règles comptables et paramètres de paie propres à votre entreprise.','Taxes, accounting rules and payroll parameters specific to your company.'])+
 sfForm('fiscal',[{title:['Taxes et TVA','Taxes & VAT'],fields:by('f')},{title:['Comptabilité','Accounting'],fields:by('a')},{title:['Paie','Payroll'],note:['Ces taux servent de base au calcul des bulletins de paie.','These rates drive payslip calculation.'],fields:by('p')}],SFSPEC.fiscal)};

/* ---------- Notifications ---------- */
const NOTIF_CATS=[['sales',['Ventes et factures','Sales & invoices']],['stock',['Stocks et péremptions','Stock & expiry']],['finance',['Finances et trésorerie','Finance & cash']],['hr',['RH et paie','HR & payroll']],['subscription',['Abonnement et quotas','Subscription & quotas']],['system',['Système et sécurité','System & security']]];
VIEWS['set-notif']=()=>{
  const P=curDB().settings.notifPrefs;const dis=!can('settings','edit');
  return pageHead(SET_CRUMB,['Notifications','Notifications'],['Choisissez ce qui vous alerte dans l’application et par e-mail. L’envoi d’e-mails est simulé dans ce prototype.','Choose what alerts you in the app and by e-mail. E-mail sending is simulated in this prototype.'])+
  `<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Catégorie','Category']))}</th><th>${esc(lb(['Dans l’application','In the app']))}</th><th>${esc(lb(['Par e-mail','By e-mail']))}</th></tr></thead><tbody>${NOTIF_CATS.map(c=>`<tr><td><b>${esc(lb(c[1]))}</b></td><td><label class="sw"><input type="checkbox" data-np="${c[0]}|app" ${P[c[0]].app?'checked':''} ${dis?'disabled':''} aria-label="app"><span class="sr"></span></label></td><td><label class="sw"><input type="checkbox" data-np="${c[0]}|mail" ${P[c[0]].mail?'checked':''} ${dis?'disabled':''} aria-label="mail"><span class="sr"></span></label></td></tr>`).join('')}</tbody></table></div></div>
  <div class="card" style="margin-top:14px"><div class="card-b col"><label class="sw"><input type="checkbox" id="np-rt" ${S.prefs.realtime?'checked':''}><span>${esc(lb(['Recevoir les notifications en temps réel (simulation)','Receive real-time notifications (simulation)']))}</span></label><p class="sm muted" style="margin:0">${esc(lb(['Réglage personnel, enregistré sur cet appareil.','Personal setting, saved on this device.']))}</p></div></div>`;
};
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.np){if(!guard('settings','edit')){el.checked=!el.checked;return}const [c,ch]=el.dataset.np.split('|');curDB().settings.notifPrefs[c][ch]=el.checked;toast('success',lb(['Préférence enregistrée','Preference saved']))}else if(el.id==='np-rt'){S.prefs.realtime=el.checked;savePrefs();toast('info',lb(el.checked?['Notifications en temps réel activées','Real-time notifications on']:['Notifications en temps réel désactivées','Real-time notifications off']))}});

/* ---------- Langue, thème, formats (préférences personnelles) ---------- */
function savePrefs(){LS.set('kin_prefs',{lang:S.lang,theme:S.theme,prefs:S.prefs})}
VIEWS['set-prefs']=()=>{
  const opt=(cur,list)=>list.map(o=>`<button class="chip ${cur===o[0]?'on':''}" data-act="${o[2]}" data-v="${o[0]}">${o[3]?ic(o[3],'s')+' ':''}${esc(lb(o[1]))}</button>`).join('');
  const now=new Date();const d=dayjsFmt(now);
  return pageHead(SET_CRUMB,['Langue et formats','Language & formats'],['Préférences personnelles, enregistrées sur cet appareil.','Personal preferences, saved on this device.'])+
  `<div class="grid g2"><div class="card"><div class="card-h"><h3>${esc(lb(['Langue','Language']))}</h3></div><div class="card-b col"><div class="chips">${opt(S.lang,[['fr',['Français','French'],'set-lang','globe'],['en',['Anglais','English'],'set-lang','globe']])}</div><p class="sm muted" style="margin:0">${esc(lb(['Le français est la langue par défaut. D’autres langues pourront s’ajouter.','French is the default language. More languages can be added later.']))}</p></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Format de date','Date format']))}</h3></div><div class="card-b col"><div class="chips">${opt(S.prefs.dateFmt,[['DD/MM/YYYY',['JJ/MM/AAAA','DD/MM/YYYY'],'set-datefmt'],['YYYY-MM-DD',['AAAA-MM-JJ','YYYY-MM-DD'],'set-datefmt'],['MM/DD/YYYY',['MM/JJ/AAAA','MM/DD/YYYY'],'set-datefmt']])}</div><p class="sm" style="margin:0">${esc(lb(['Exemple : ','Example: ']))}<b>${esc(d)}</b></p></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Format des nombres','Number format']))}</h3></div><div class="card-b col"><div class="chips">${opt(S.prefs.numFmt,[['auto',['Selon la langue','By language'],'set-numfmt'],['fr',['1 234,56','1 234,56'],'set-numfmt'],['en',['1,234.56','1,234.56'],'set-numfmt']])}</div><p class="sm" style="margin:0">${esc(lb(['Exemple : ','Example: ']))}<b>${money(1234.56)}</b></p></div></div></div>`;
};
const dayjsFmt=d=>{try{if(typeof dayjs!=='undefined')return dayjs(d).format(S.prefs.dateFmt)}catch(e){}return ymd(d)};
ACT['set-lang']=el=>{S.lang=el.dataset.v;savePrefs();document.documentElement.lang=S.lang;renderAll()};
ACT['set-theme']=el=>{S.theme=el.dataset.v;savePrefs();applyTheme();renderAll()};
ACT['set-datefmt']=el=>{S.prefs.dateFmt=el.dataset.v;savePrefs();renderMain(true)};
ACT['set-numfmt']=el=>{S.prefs.numFmt=el.dataset.v;savePrefs();renderMain(true)};

/* ---------- Sécurité ---------- */
regSF('security',{fields:()=>[['idle','number',['Déconnexion après inactivité (minutes)','Sign out after inactivity (minutes)'],{req:1,min:5,max:240}],['maxAttempts','number',['Tentatives de connexion avant blocage','Sign-in attempts before lockout'],{req:1,min:3,max:10}],['force2fa','switch',['Exiger la double authentification pour tous les utilisateurs','Require two-factor authentication for all users'],{full:1}]],
 load:()=>curDB().settings.sec,save:v=>{Object.assign(curDB().settings.sec,{idle:+v.idle,maxAttempts:+v.maxAttempts,force2fa:!!v.force2fa})},log:['Politique de sécurité modifiée','Security policy updated']});
VIEWS['set-security']=()=>pageHead(SET_CRUMB,['Sécurité','Security'],['Règles de sécurité de l’entreprise. Votre mot de passe, la double authentification et vos appareils se gèrent dans « Mon compte ».','Company security rules. Your password, two-factor authentication and devices are managed in “My account”.'],`<div class="row"><button class="btn" data-act="go" data-r="account">${ic('user','s')} ${esc(lb(['Mon compte','My account']))}</button><button class="btn" data-act="go" data-r="logins">${esc(lb(['Historique des connexions','Sign-in history']))}</button></div>`)+sfForm('security',[{title:['Politique de sécurité','Security policy'],fields:SFSPEC.security.fields()}],SFSPEC.security);

/* ---------- Conservation et archivage ---------- */
regSF('retention',{fields:()=>[['alertDays','number',['Alerter avant la fin de conservation (jours)','Alert before retention ends (days)'],{req:1,min:7,max:365}]],load:()=>curDB().settings.retention,save:v=>{curDB().settings.retention.alertDays=+v.alertDays},log:['Alerte de conservation modifiée','Retention alert updated']});
VIEWS['set-retention']=()=>{
  const db=curDB();const cats=[['1',['Catégorie 1 — 10 ans','Category 1 — 10 years'],['Pièces commerciales : devis, bons de commande, bons de livraison, correspondances clients.','Commercial records: quotes, purchase orders, delivery notes, customer correspondence.'],'blue'],['2',['Catégorie 2 — 15 ans','Category 2 — 15 years'],['Pièces comptables et fiscales : factures, écritures, grand livre, bulletins de paie.','Accounting & tax records: invoices, entries, ledger, payslips.'],'orange'],['3',['Catégorie 3 — illimitée','Category 3 — unlimited'],['Documents juridiques : statuts, actes constitutifs, contrats de bail.','Legal documents: articles, incorporation deeds, leases.'],'green']];
  return pageHead(SET_CRUMB,['Conservation et archivage','Retention & archiving'],['Durées de conservation par catégorie. Seules les archives ayant dépassé leur durée sont éligibles à une suppression définitive.','Retention periods per category. Only archives past their period are eligible for permanent deletion.'],`<button class="btn" data-act="go" data-r="archives">${ic('archive','s')} ${esc(lb(['Voir les archives','View archives']))}</button>`)+
  `<div class="grid g3" style="margin-bottom:14px">${cats.map(c=>`<div class="card"><div class="card-b col"><span class="bd ${c[3]}" style="align-self:flex-start">${esc(lb(c[1]))}</span><p class="sm" style="margin:0">${esc(lb(c[2]))}</p><div class="kpi" style="padding:0;border:0;box-shadow:none"><div class="v">${db.archives.filter(a=>a.cat===c[0]).length}</div><div class="k">${esc(lb(['archive(s)','archive(s)']))}</div></div></div></div>`).join('')}</div>
  <div class="alert warn" style="margin-bottom:14px">${ic('lock','s')}<div>${esc(lb(['Une suppression définitive est irréversible : elle exige le rôle de responsable principal et une confirmation écrite. Si l’abonnement expire, la consultation des archives est bloquée jusqu’au renouvellement.','Permanent deletion is irreversible: it requires the main manager role and written confirmation. If the subscription expires, archive access is blocked until renewal.']))}</div></div>`+sfForm('retention',[{title:['Alertes','Alerts'],fields:SFSPEC.retention.fields()}],SFSPEC.retention);
};

/* ---------- Abonnement ---------- */
const SUB_METHODS=[['mobile',['Mobile Money','Mobile Money'],['Envoyez le montant au numéro marchand KinApp, puis saisissez la référence de la transaction.','Send the amount to the KinApp merchant number, then enter the transaction reference.'],'phone'],['card',['Carte bancaire','Bank card'],['Paiement sécurisé par carte, géré par le prestataire de paiement (simulé).','Secure card payment handled by the payment provider (simulated).'],'card'],['bank',['Virement bancaire','Bank transfer'],['Effectuez le virement puis saisissez la référence et joignez l’avis de virement.','Make the transfer, then enter the reference and attach the transfer slip.'],'bank']];
const subDays=co=>diffD(co.end,today());
VIEWS['set-subscription']=()=>{
  const co=curCompany(),db=curDB();const plan=PLATFORM.plans.find(p=>p.id===co.plan);const sub=PLATFORM.subs.find(s=>s.company===co.id);const cyc=cxv('subv','cycle',co.cycle||'monthly');
  const stBadge={active:badge('green',lb(['Actif','Active'])),trial:badge('orange',lb(['Essai gratuit','Free trial'])),expired:badge('red',lb(['Expiré','Expired'])),suspended:badge('gray',lb(['Suspendu','Suspended'])),pending:badge('gray',lb(['En attente','Pending']))}[co.status];
  const days=subDays(co);const pays=PLATFORM.pay.filter(p=>p.company===co.id).sort((a,b)=>b.date.localeCompare(a.date));const pend=pays.find(p=>p.status==='pending');
  const q=(l,u,m,unit)=>{const r=u/m;return `<div class="fld"><div class="row"><span class="sm">${esc(lb(l))}</span><span class="sp"></span><span class="sm tnum ${r>0.8?'':'muted'}" style="${r>0.8?'color:var(--orange-text);font-weight:600':''}">${fmtNum(u,1)} / ${fmtNum(m)} ${unit||''}</span></div><div class="prog ${r>0.9?'bad':r>0.8?'warn':''}"><i style="width:${Math.min(100,r*100)}%"></i></div></div>`};
  const banner=co.status==='expired'?`<div class="alert err" style="margin-bottom:14px">${ic('warn','s')}<div><b>${esc(lb(['Abonnement expiré.','Subscription expired.']))}</b> ${esc(lb(['Vos données restent en lecture seule ; les nouvelles opérations et la consultation des archives sont bloquées jusqu’au renouvellement.','Your data stays read-only; new operations and archive access are blocked until renewal.']))}</div></div>`:co.status==='trial'?`<div class="alert warn" style="margin-bottom:14px">${ic('clock','s')}<div>${esc(lb(['Essai gratuit de 7 jours : il reste ','7-day free trial: '])+Math.max(0,days)+lb([' jour(s). Choisissez une offre pour continuer sans interruption.',' day(s) left. Pick a plan to continue without interruption.']))}</div></div>`:days<=14&&co.status==='active'?`<div class="alert warn" style="margin-bottom:14px">${ic('clock','s')}<div>${esc(lb(['Votre abonnement arrive à échéance dans ','Your subscription ends in '])+days+lb([' jour(s).',' day(s).']))}</div></div>`:'';
  const canPay=can('settings','edit')&&co.status!=='suspended';
  return pageHead(SET_CRUMB,['Abonnement','Subscription'],['Offre, quotas et paiements de votre entreprise. Les paiements sont validés manuellement par l’administration KinApp.','Your company’s plan, quotas and payments. Payments are validated manually by KinApp administration.'])+banner+
  `<div class="grid g2" style="margin-bottom:14px;align-items:start"><div class="card"><div class="card-b col"><div class="row"><h3 style="margin:0">${esc(plan.name)}</h3>${stBadge}</div><dl class="kv"><dt>${esc(lb(['Facturation','Billing']))}</dt><dd>${esc(lb(co.cycle==='annual'?['Annuelle','Annual']:['Mensuelle','Monthly']))}</dd><dt>${esc(lb(co.status==='trial'?['Fin de l’essai','Trial ends']:['Échéance','Renewal date']))}</dt><dd><b>${fmtDate(co.end)}</b> ${days>=0?`<span class="muted">(${days} ${esc(lb(['jours','days']))})</span>`:`<span style="color:var(--red-text)">(${esc(lb(['échu depuis ','overdue by ']))}${-days} ${esc(lb(['jours','days']))})</span>`}</dd><dt>${esc(lb(['Montant','Amount']))}</dt><dd>${money(sub?sub.amount:0,'USD')} / ${esc(lb(co.cycle==='annual'?['an','year']:['mois','month']))}</dd></dl>${pend?`<div class="alert info">${ic('clock','s')}<div>${esc(lb(['Paiement ','Payment ']))}<b>${esc(pend.ref)}</b>${esc(lb([' en attente de validation par l’administration.',' awaiting validation by administration.']))}</div></div>`:''}${canPay?`<div class="row"><button class="btn pri" data-act="sub-pay" data-plan="${co.plan}" data-cycle="${co.cycle}">${esc(lb(co.status==='active'?['Renouveler','Renew']:['Activer / renouveler','Activate / renew']))}</button></div>`:`<p class="sm muted" style="margin:0">${esc(lb(['Seuls les utilisateurs autorisés peuvent payer.','Only authorized users can pay.']))}</p>`}</div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Quotas','Quotas']))}</h3></div><div class="card-b">${q(['Utilisateurs avec accès aux fonctionnalités','Users with feature access'],activeAppUsers(db),plan.users)}${q(['Stockage (Go)','Storage (GB)'],co.storage,plan.storage,'GB')}${q(['Documents','Documents'],co.docs,plan.docs)}${q(['Appels API','API calls'],co.api,plan.api)}<p class="xs muted" style="margin:0 0 6px">${esc(lb(['Alerte automatique à partir de 80 %.','Automatic alert from 80 %.']))}</p><p class="xs muted" style="margin:0">${ic('qr','s')} ${esc(lb(['Agents en pointage seul (non comptés dans le quota) : ','Attendance-only agents (not counted in the quota): ']))}<b>${agentsOnly(db)}</b></p></div></div></div>
  <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>${esc(lb(['Offres disponibles','Available plans']))}</h3><span class="sp"></span><div class="chips"><button class="chip ${cyc==='monthly'?'on':''}" data-act="sub-cyc" data-v="monthly">${esc(lb(['Mensuel','Monthly']))}</button><button class="chip ${cyc==='annual'?'on':''}" data-act="sub-cyc" data-v="annual">${esc(lb(['Annuel','Annual']))} · ${esc(lb(['2 mois offerts','2 months free']))}</button></div></div><div class="card-b"><div class="grid g3">${PLATFORM.plans.filter(p=>p.active).map(p=>`<div class="card" style="${p.id===co.plan?'border-color:var(--brand)':''}"><div class="card-b col"><div class="row"><b>${esc(p.name)}</b>${p.id===co.plan?badge('blue',lb(['Offre actuelle','Current plan'])):''}</div><div class="xs muted">${esc(p.desc)}</div><div style="font-size:26px;font-weight:700;font-family:var(--font-d)">${money(cyc==='annual'?p.priceY:p.priceM,'USD')}<span class="sm muted" style="font-weight:400"> / ${esc(lb(cyc==='annual'?['an','year']:['mois','month']))}</span></div><ul class="sm" style="padding-left:18px;margin:0;line-height:1.7"><li>${p.users} ${esc(lb(['utilisateurs','users']))}</li><li>${p.storage} ${esc(lb(['Go de stockage','GB storage']))}</li><li>${fmtNum(p.docs)} ${esc(lb(['documents','documents']))}</li><li>${fmtNum(p.api)} ${esc(lb(['appels API','API calls']))}</li></ul>${canPay?`<button class="btn ${p.id===co.plan?'':'pri'}" data-act="sub-pay" data-plan="${p.id}" data-cycle="${cyc}">${esc(lb(p.id===co.plan?['Renouveler','Renew']:['Choisir cette offre','Choose this plan']))}</button>`:''}</div></div>`).join('')}</div></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Historique des paiements','Payment history']))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(T.date))}</th><th>${esc(lb(['Référence','Reference']))}</th><th>${esc(lb(['Offre','Plan']))}</th><th>${esc(lb(['Mode','Method']))}</th><th class="num">${esc(lb(['Montant','Amount']))}</th><th>${esc(lb(T.status))}</th></tr></thead><tbody>${pays.map(p=>`<tr><td>${fmtDate(p.date)}</td><td><b>${esc(p.ref)}</b></td><td>${esc((PLATFORM.plans.find(x=>x.id===p.plan)||{}).name)}</td><td>${esc(lb((SUB_METHODS.find(m=>m[0]===p.method)||[0,['—','—']])[1]))}</td><td class="num tnum">${money(p.amount,'USD')}</td><td>${p.status==='validated'?badge('green',lb(['Validé','Validated'])):p.status==='pending'?badge('orange',lb(['En attente','Pending'])):badge('red',lb(['Rejeté','Rejected']))}</td></tr>`).join('')||`<tr><td colspan="6" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody></table></div></div>`;
};
ACT['sub-cyc']=el=>{(S.ctx.subv=S.ctx.subv||{}).cycle=el.dataset.v;renderMain(true)};
ACT['sub-pay']=el=>{
  if(!guard('settings','edit'))return;const co=curCompany();const plan=PLATFORM.plans.find(p=>p.id===el.dataset.plan);const cycle=el.dataset.cycle;const amount=cycle==='annual'?plan.priceY:plan.priceM;
  const f=S.ctx.pay={plan:plan.id,cycle,amount,method:'mobile',ref:'',file:'',err:{},saving:false};
  const body=()=>{const f=S.ctx.pay,m=SUB_METHODS.find(x=>x[0]===f.method);return `<div class="alert info" style="margin-bottom:12px">${ic('info','s')}<div>${esc(lb(['Offre ','Plan ']))}<b>${esc(plan.name)}</b> · ${esc(lb(cycle==='annual'?['annuelle','annual']:['mensuelle','monthly']))} · <b>${money(f.amount,'USD')}</b></div></div>
   <div class="fld"><span class="l">${esc(lb(['Mode de paiement','Payment method']))}</span><div class="chips">${SUB_METHODS.map(x=>`<button class="chip ${f.method===x[0]?'on':''}" data-act="pay-m" data-v="${x[0]}">${esc(lb(x[1]))}</button>`).join('')}</div><div class="hint">${esc(lb(m[2]))}</div></div>
   <div class="fld"><label class="l" for="pay-ref">${esc(lb(['Référence de la transaction','Transaction reference']))} <span class="req">*</span></label><input id="pay-ref" class="inp ${f.err.ref?'bad':''}" data-payf="ref" value="${esc(f.ref)}" maxlength="40" autocomplete="off">${f.err.ref?`<div class="hint" style="color:var(--red-text)">${esc(f.err.ref)}</div>`:''}</div>
   <div class="fld"><label class="l" for="pay-file">${esc(lb(['Justificatif de paiement','Payment proof']))} <span class="req">*</span></label><input id="pay-file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" data-payfile="1">${f.file?`<div class="hint">${ic('check','s')} ${esc(f.file)}</div>`:''}${f.err.file?`<div class="hint" style="color:var(--red-text)">${esc(f.err.file)}</div>`:`<div class="hint">${esc(lb(['PDF, JPG, PNG ou WebP — 3 Mo maximum.','PDF, JPG, PNG or WebP — 3 MB max.']))}</div>`}</div>`};
  openCustom({title:['Paiement de l’abonnement','Subscription payment'],size:'m',body,foot:()=>`<button class="btn pri" data-act="pay-send" ${S.ctx.pay&&S.ctx.pay.saving?'disabled':''}>${S.ctx.pay&&S.ctx.pay.saving?esc(lb(T.saving)):esc(lb(['Envoyer pour validation','Send for validation']))}</button>`});
};
ACT['pay-m']=el=>{S.ctx.pay.method=el.dataset.v;renderModal()};
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.payf&&S.ctx.pay){S.ctx.pay[el.dataset.payf]=el.value}});
document.addEventListener('change',e=>{const el=e.target;if(!(el.dataset&&el.dataset.payfile&&S.ctx.pay))return;const f=el.files&&el.files[0];if(!f)return;const ok=/\.(pdf|jpe?g|png|webp)$/i.test(f.name);const p=S.ctx.pay;
  if(!ok){p.err.file=lb(['Format non pris en charge','Unsupported format']);p.file=''}else if(f.size>3*1024*1024){p.err.file=lb(['Fichier trop volumineux (3 Mo max.)','File too large (3 MB max.)']);p.file=''}else{delete p.err.file;p.file=f.name}renderModal()});
ACT['pay-send']=()=>{
  const p=S.ctx.pay;if(!p||p.saving)return;p.err={};if(String(p.ref).trim().length<4)p.err.ref=lb(['Référence obligatoire (4 caractères min.)','Reference required (min. 4 characters)']);if(!p.file)p.err.file=lb(['Joignez un justificatif','Attach a proof']);
  if(Object.keys(p.err).length){renderModal();return}
  p.saving=true;renderModal();const co=curCompany();
  setTimeout(()=>{PLATFORM.pay.unshift({id:uid('p'),company:co.id,plan:p.plan,cycle:p.cycle,method:p.method,ref:p.ref.trim(),amount:p.amount,date:today(),status:'pending',proof:p.file});
    logAct('Paiement d’abonnement envoyé pour validation ('+p.ref.trim()+')','settings');S.modal=null;S.ctx.pay=null;renderModal();toast('success',lb(['Paiement envoyé','Payment sent']),lb(['L’administration KinApp le validera sous peu.','KinApp administration will validate it shortly.']));renderMain(true)},700);
};

/* ---------- Mon compte ---------- */
function acctSessions(){
  const u=S.user;if(!u.sessions)u.sessions=[{id:'s1',device:'Chrome · Windows',ip:'41.243.18.22',place:'Kinshasa',last:nowISO(),cur:true},{id:'s2',device:'Safari · iPhone',ip:'41.243.30.5',place:'Kinshasa',last:addD(today(),-1)+'T19:12',cur:false},{id:'s3',device:'Firefox · Linux',ip:'102.68.4.77',place:'Lubumbashi',last:addD(today(),-6)+'T08:40',cur:false}];return u.sessions;
}
const pwdStrength=p=>{let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^\w\s]/.test(p))s++;return Math.min(4,s)};
VIEWS.account=()=>{
  const u=S.user,A=S.ctx.acc||(S.ctx.acc={pw:{cur:'',n:'',c:'',err:{},saving:false},codes:null,otp:null});const ses=LIVE?(A.ses||(lvLoadSessions(A),[])):acctSessions();const co=curCompany();
  const str=pwdStrength(A.pw.n);const strL=[['Très faible','Very weak'],['Faible','Weak'],['Moyen','Fair'],['Bon','Good'],['Excellent','Excellent']][str];
  return pageHead(['Compte','Account'],['Mon compte','My account'],['Informations personnelles, mot de passe, double authentification et appareils connectés.','Personal information, password, two-factor authentication and connected devices.'])+
  `<div class="grid g2" style="align-items:start"><div class="col" style="gap:14px"><div class="card"><div class="card-b"><div class="row" style="margin-bottom:12px"><span class="avatar" style="width:52px;height:52px;font-size:18px">${esc(initials(u.name))}</span><div><h3 style="margin:0">${esc(u.name)}</h3><div class="muted sm">${esc(u.central?lb((CROLES[u.crole]||{n:['Administration centrale','Central admin']}).n):co?lb((curRole()||{name:['—','—']}).name)+' · '+co.name:'')}</div></div></div><dl class="kv"><dt>${esc(lb(['E-mail','E-mail']))}</dt><dd>${esc(u.email)}</dd><dt>${esc(lb(['Téléphone','Phone']))}</dt><dd>${esc(u.phone)}</dd><dt>${esc(lb(['Connexion par','Sign-in with']))}</dt><dd>${esc(lb(['E-mail ou téléphone','E-mail or phone']))}</dd></dl></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Changer le mot de passe','Change password']))}</h3></div><div class="card-b"><form data-pwform novalidate class="col">
   <div class="fld"><label class="l" for="pw-cur">${esc(lb(['Mot de passe actuel','Current password']))}</label><input id="pw-cur" class="inp ${A.pw.err.cur?'bad':''}" type="password" autocomplete="current-password" data-pw="cur" value="${esc(A.pw.cur)}">${A.pw.err.cur?`<div class="hint" style="color:var(--red-text)">${esc(A.pw.err.cur)}</div>`:''}</div>
   <div class="fld"><label class="l" for="pw-new">${esc(lb(['Nouveau mot de passe','New password']))}</label><input id="pw-new" class="inp ${A.pw.err.n?'bad':''}" type="password" autocomplete="new-password" data-pw="n" value="${esc(A.pw.n)}"><div class="prog ${str<2?'bad':str<3?'warn':'ok'}" style="margin-top:6px"><i style="width:${(str+(A.pw.n?1:0))*20}%"></i></div><div class="hint">${A.pw.n?esc(lb(strL)):esc(lb(['8 caractères minimum, avec majuscule, minuscule et chiffre.','8+ characters with upper case, lower case and a digit.']))}</div>${A.pw.err.n?`<div class="hint" style="color:var(--red-text)">${esc(A.pw.err.n)}</div>`:''}</div>
   <div class="fld"><label class="l" for="pw-c">${esc(lb(['Confirmer','Confirm']))}</label><input id="pw-c" class="inp ${A.pw.err.c?'bad':''}" type="password" autocomplete="new-password" data-pw="c" value="${esc(A.pw.c)}">${A.pw.err.c?`<div class="hint" style="color:var(--red-text)">${esc(A.pw.err.c)}</div>`:''}</div>
   <div><button class="btn pri" type="submit" ${A.pw.saving?'disabled':''}>${A.pw.saving?esc(lb(T.saving)):esc(lb(['Mettre à jour','Update']))}</button></div></form></div></div></div>
  <div class="col" style="gap:14px"><div class="card"><div class="card-h"><h3>${esc(lb(['Double authentification (2FA)','Two-factor authentication (2FA)']))}</h3><span class="sp"></span>${u.twofa?badge('green',lb(['Activée','On'])):badge('gray',lb(['Désactivée','Off']))}</div><div class="card-b col"><p class="sm muted" style="margin:0">${esc(lb(['Ajoute un code à 6 chiffres à chaque connexion. Facultative sauf si l’entreprise l’exige.','Adds a 6-digit code at each sign-in. Optional unless your company requires it.']))}</p>
   ${A.otp?`<div class="fld">${LIVE&&A.otp.secret?`<div class="alert info" style="margin-bottom:8px">${ic('info','s')}<div><div class="sm">${esc(lb(['Ajoutez cette clé dans votre application d’authentification (Google Authenticator, Microsoft Authenticator, Authy…), puis saisissez le code à 6 chiffres.','Add this key to your authenticator app (Google Authenticator, Microsoft Authenticator, Authy…), then enter the 6-digit code.']))}</div><div style="font-family:ui-monospace,monospace;word-break:break-all;margin-top:6px;font-weight:600">${esc(A.otp.secret)}</div><div class="row" style="margin-top:6px"><button class="btn sm" type="button" data-act="copy-code" data-v="${esc(A.otp.secret)}">${esc(lb(['Copier la clé','Copy key']))}</button><button class="btn sm" type="button" data-act="copy-code" data-v="${esc(A.otp.url||'')}">${esc(lb(['Copier le lien otpauth','Copy otpauth link']))}</button></div></div></div>`:''}<label class="l" for="otp-in">${esc(LIVE?lb(['Code de l’application d’authentification','Authenticator code']):lb(['Code de l’application d’authentification (démo : 123456)','Authenticator code (demo: 123456)']))}</label><div class="row"><input id="otp-in" class="inp tnum" inputmode="numeric" maxlength="6" style="width:140px;letter-spacing:.2em" data-otp="1" autocomplete="one-time-code"><button class="btn pri" data-act="otp-ok">${esc(lb(['Vérifier','Verify']))}</button><button class="btn" data-act="otp-no">${esc(lb(T.cancel))}</button></div>${A.otp.err?`<div class="hint" style="color:var(--red-text)">${esc(A.otp.err)}</div>`:''}</div>`:`<div class="row">${u.twofa?`<button class="btn" data-act="tfa-off">${esc(lb(['Désactiver','Disable']))}</button>`:`<button class="btn pri" data-act="tfa-on">${esc(lb(['Activer','Enable']))}</button>`}${u.twofa?`<button class="btn" data-act="codes-gen">${esc(lb(['Générer des codes de secours','Generate recovery codes']))}</button>`:''}</div>`}
   ${A.codes?`<div class="alert warn">${ic('warn','s')}<div><b>${esc(lb(['Codes de secours — notez-les maintenant.','Recovery codes — save them now.']))}</b><div style="font-family:ui-monospace,monospace;display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-top:6px">${A.codes.map(c=>`<span>${esc(c)}</span>`).join('')}</div><div class="xs" style="margin-top:6px">${esc(lb(['Chaque code ne sert qu’une fois. Ils ne seront plus affichés.','Each code works once. They will not be shown again.']))}</div></div></div>`:''}</div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Sessions et appareils','Sessions & devices']))}</h3><span class="sp"></span>${ses.length>1?`<button class="btn sm" data-act="ses-all">${esc(lb(['Déconnecter les autres','Sign out others']))}</button>`:''}</div><div class="card-b">${ses.map(s=>`<div class="list-line"><div style="min-width:0"><div class="sm b">${esc(s.device)} ${s.cur?badge('green',lb(['Cet appareil','This device'])):''}</div><div class="xs muted">${esc(s.ip)} · ${esc(s.place)} · ${esc(fmtDT(s.last))}</div></div><span class="sp"></span>${s.cur?'':`<button class="btn sm" data-act="ses-out" data-id="${s.id}">${esc(lb(['Déconnecter','Sign out']))}</button>`}</div>`).join('')}</div></div></div></div>`;
};
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.pw&&S.ctx.acc){S.ctx.acc.pw[el.dataset.pw]=el.value;if(el.dataset.pw==='n'){const prg=document.querySelector('#pw-new').parentNode.querySelector('.prog');if(prg){const s=pwdStrength(el.value);prg.className='prog '+(s<2?'bad':s<3?'warn':'ok');prg.firstChild.style.width=(s+(el.value?1:0))*20+'%'}}}});
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form[data-pwform]');if(!f)return;e.preventDefault();const A=S.ctx.acc,p=A.pw;if(p.saving)return;p.err={};
  if(!LIVE&&p.cur!==(S.user.pwd||'Kin@2026'))p.err.cur=lb(['Mot de passe actuel incorrect','Current password is incorrect']);else if(LIVE&&!p.cur)p.err.cur=lb(['Saisissez votre mot de passe actuel','Enter your current password']);
  if(!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(p.n))p.err.n=lb(['8 caractères min. avec majuscule, minuscule et chiffre','8+ characters with upper case, lower case and a digit']);else if(p.n===p.cur)p.err.n=lb(['Choisissez un mot de passe différent','Choose a different password']);
  if(p.c!==p.n)p.err.c=lb(['Les mots de passe ne correspondent pas','Passwords do not match']);
  if(Object.keys(p.err).length){renderMain(true);return}
  if(LIVE){lvChangePw(A);return}
  p.saving=true;renderMain(true);setTimeout(()=>{S.user.pwd=p.n;A.pw={cur:'',n:'',c:'',err:{},saving:false};logAct('Mot de passe modifié','system');toast('success',lb(['Mot de passe mis à jour','Password updated']));renderMain(true)},600)});
ACT['tfa-on']=()=>{if(LIVE){lvTfaSetup();return}S.ctx.acc.otp={err:''};renderMain(true)};
ACT['otp-no']=()=>{S.ctx.acc.otp=null;renderMain(true)};
ACT['otp-ok']=()=>{const v=(document.getElementById('otp-in')||{}).value;if(LIVE){lvTfaEnable(String(v||'').trim());return}if(v!=='123456'){S.ctx.acc.otp.err=lb(['Code incorrect.','Wrong code.']);renderMain(true);return}S.user.twofa=true;S.ctx.acc.otp=null;S.ctx.acc.codes=genCodes();logAct('Double authentification activée','system');toast('success',lb(['Double authentification activée','Two-factor authentication on']));renderMain(true)};
const genCodes=()=>Array.from({length:8},()=>Math.random().toString(36).slice(2,6).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase());
ACT['codes-gen']=()=>confirmDlg({title:['Générer de nouveaux codes ?','Generate new codes?'],text:['Les anciens codes de secours cesseront de fonctionner.','Previous recovery codes will stop working.'],yes:['Générer','Generate'],onYes:()=>{if(LIVE){lvCodesGen();return}S.ctx.acc.codes=genCodes();renderMain(true)}});
ACT['tfa-off']=()=>{if(LIVE){lvTfaOff();return}if(curDB()&&curDB().settings.sec.force2fa&&!S.user.central){toast('error',lb(['Impossible','Not possible']),lb(['Votre entreprise exige la double authentification.','Your company requires two-factor authentication.']));return}confirmDlg({danger:true,title:['Désactiver la double authentification ?','Disable two-factor authentication?'],text:['Votre compte sera moins protégé.','Your account will be less protected.'],yes:['Désactiver','Disable'],onYes:()=>{S.user.twofa=false;S.ctx.acc.codes=null;toast('warning',lb(['Double authentification désactivée','Two-factor authentication off']));renderMain(true)}})};
ACT['ses-out']=el=>confirmDlg({title:['Déconnecter cet appareil ?','Sign out this device?'],text:['La session sera fermée immédiatement.','The session will be closed immediately.'],yes:['Déconnecter','Sign out'],onYes:()=>{if(LIVE){lvSesRevoke(S.ctx.acc,el.dataset.id);return}S.user.sessions=acctSessions().filter(s=>s.id!==el.dataset.id);toast('success',lb(['Appareil déconnecté','Device signed out']));renderMain(true)}});
ACT['ses-all']=()=>confirmDlg({title:['Déconnecter tous les autres appareils ?','Sign out all other devices?'],text:['Seule la session actuelle restera ouverte.','Only the current session will remain.'],yes:['Déconnecter','Sign out'],onYes:()=>{if(LIVE){lvSesRevoke(S.ctx.acc,null);return}S.user.sessions=acctSessions().filter(s=>s.cur);toast('success',lb(['Autres appareils déconnectés','Other devices signed out']));renderMain(true)}});

/* ---------- Aide + assistant explicatif ---------- */
const KB=[
 {k:'recurrent recurrente recurring planifie scheduled rappel automatique abonnement modele template',t:['Transactions récurrentes','Recurring transactions'],a:['Comptabilité › Transactions récurrentes : un modèle crée une facture client, une dépense ou une facture fournisseur à intervalle régulier. Trois modes : planifiée (création automatique en brouillon à la date prévue), avec rappel (une notification vous prévient) et non planifiée (lancée à la demande). « Passer cette échéance » saute une occurrence. Aucun e-mail n’est envoyé dans cette version.','Accounting › Recurring transactions: a template creates a customer invoice, an expense or a supplier invoice at regular intervals. Three modes: scheduled (auto-created as a draft on the due date), reminder (a notification warns you) and unscheduled (run on demand). “Skip this occurrence” skips one date. No e-mail is sent in this version.']},
 {k:'taxe tva tax vat declaration collectee deductible credit',t:['Taxes','Taxes'],a:['Taxes › Centre des taxes calcule, pour la période choisie, la taxe collectée sur les ventes, la taxe déductible sur les achats et le montant à régler. « Enregistrer le règlement » passe l’écriture comptable ; si la taxe déductible est supérieure, vous pouvez reporter le crédit.','Taxes › Tax center computes, for the chosen period, tax collected on sales, deductible tax on purchases and the amount to pay. “Record payment” posts the accounting entry; if deductible tax is higher, you can carry the credit forward.']},
 {k:'projet temps heures timesheet project time billable facturable',t:['Projets et temps','Projects & time'],a:['Projets et temps › Temps passé enregistre les heures par employé et par projet. Dans la fiche d’un projet, « Facturer le temps non facturé » crée une facture brouillon avec les heures facturables et les marque comme facturées. Les dépenses peuvent être liées à un projet pour voir sa rentabilité.','Projects & time › Time tracking logs hours per employee and project. On a project, “Bill unbilled time” creates a draft invoice from billable hours and marks them as billed. Expenses can be linked to a project to see its profitability.']},
 {k:'facture invoice facturer invoicing',t:['Factures','Invoices'],a:['Pour facturer : Ventes › Factures › Nouvelle facture (ou « + Nouveau › Facture »). Une caisse ouverte est obligatoire. Comme au point de vente, touchez les produits ou scannez le code-barres, puis tapez le nom du client : les clients déjà enregistrés sont proposés ; sinon, renseignez au moins le téléphone pour l’enregistrer. Les prix sont TTC. Choisissez l’échéance, saisissez un éventuel acompte encaissé, puis « Émettre la facture ». À l’émission, le stock est vérifié et décrémenté au CUMP, et l’écriture comptable est générée. Une facture émise ne se supprime pas : on l’annule avec un motif.','To invoice: Sales › Invoices › New invoice (or “+ New › Invoice”). An open register is required. As in the point of sale, tap products or scan the barcode, then type the customer name: existing customers are suggested; otherwise enter at least a phone number to save them. Prices include tax. Pick a due date, enter any amount paid now, then “Issue invoice”. On issue, stock is checked and reduced at average cost and the accounting entry is generated. An issued invoice cannot be deleted: cancel it with a reason.']},
 {k:'devis quote convertir convert',t:['Devis','Quotes'],a:['Un devis se convertit en facture depuis sa fiche (« Convertir en facture »). Un devis déjà converti ne peut plus l’être : cela évite la double facturation.','A quote converts to an invoice from its page (“Convert to invoice”). An already converted quote cannot be converted again, which prevents double invoicing.']},
 {k:'pos caisse comptoir cash register ticket scanner barcode',t:['Point de vente','Point of sale'],a:['Ouvrez d’abord une caisse (Ventes › Caisses). Dans le POS, touchez les articles ou scannez le code-barres, tapez le nom du client (ou laissez « Client comptoir »), choisissez le mode de paiement, puis « Encaisser ». Pour le liquide, saisissez le montant reçu : la monnaie à rendre s’affiche. Le ticket indique le total TTC et la TVA qu’il contient. À la fermeture de la caisse, l’écart entre montant attendu et compté est enregistré.','Open a register first (Sales › Cash registers). In the POS, tap items or scan the barcode, type the customer name (or keep “Walk-in customer”), pick the payment method, then “Charge”. For cash, enter the amount received: change due is shown. The receipt shows the total including tax and the tax it contains. When closing the register, the gap between expected and counted amounts is recorded.']},
 {k:'tva taxe ttc ht prix vente incluse vat tax included',t:['TVA incluse dans les prix','Tax included in prices'],a:['Les prix de vente des produits sont TTC : la TVA est déjà dans le prix, le système n’ajoute rien. Pour chaque ligne, la TVA contenue = prix TTC × taux ÷ (100 + taux) ; les montants de TVA des lignes sont additionnés et affichés « dont TVA » sous le total TTC, qui reste égal à la somme des prix choisis. Exemple à 16 % : 5 000 + 10 000 + 20 000 = 35 000 TTC, dont TVA 4 827,59 et HT 30 172,41. Les prix d’achat se saisissent HT.','Sale prices are tax-inclusive: tax is already in the price and the system adds nothing. For each line, contained tax = price × rate ÷ (100 + rate); line tax amounts are added up and shown as “of which tax” under the total, which stays equal to the sum of the chosen prices. Example at 16%: 5,000 + 10,000 + 20,000 = 35,000 incl. tax, of which tax 4,827.59 and excl. tax 30,172.41. Purchase prices are entered excl. tax.']},
 {k:'client doublon duplicate homonyme customer nouveau new telephone',t:['Clients et doublons','Customers & duplicates'],a:['Sur une facture ou un reçu POS, tapez le nom : les clients existants sont proposés. Si le client n’existe pas, renseignez le téléphone (obligatoire) et, si vous voulez, l’e-mail et l’adresse : la fiche est créée à la validation du document. Deux clients peuvent avoir le même nom si leur téléphone est différent ; même nom et même téléphone est refusé.','On an invoice or POS receipt, type the name: existing customers are suggested. If the customer does not exist, enter the phone number (required) and optionally e-mail and address: the record is created when the document is validated. Two customers can share a name if their phones differ; same name and same phone is refused.']},
 {k:'cump cout moyen average cost valorisation fifo lifo stock valeur',t:['CUMP et valorisation','Average cost & valuation'],a:['KinApp valorise le stock au CUMP (coût unitaire moyen pondéré) uniquement. À chaque entrée : nouveau coût moyen = (stock × coût moyen + quantité entrée × coût d’entrée) ÷ nouveau stock. Les sorties se valorisent au coût moyen du moment. Il n’y a ni FIFO ni LIFO ; le FEFO ne sert qu’à choisir quels lots périssables sortent en premier.','KinApp values stock at weighted average cost only. On each entry: new average = (stock × average + entered qty × entry cost) ÷ new stock. Exits are valued at the current average. There is no FIFO or LIFO; FEFO only decides which perishable lots leave first.']},
 {k:'achat commande fournisseur purchase order reception',t:['Achats','Purchases'],a:['Le flux d’achat : demande d’achat → approbation → bon de commande → réception (partielle ou totale) → contrôle → entrée en stock → facture fournisseur → paiement. Les retours et avoirs fournisseurs corrigent les écarts. Il n’y a pas de commande automatique récurrente : la page Réapprovisionnement propose des quantités, vous décidez.','Purchase flow: request → approval → purchase order → receipt (partial or full) → check → stock entry → supplier invoice → payment. Returns and supplier credit notes fix discrepancies. There are no recurring automatic orders: the Replenishment page suggests quantities, you decide.']},
 {k:'role permission droit acces rbac utilisateur user fonctionnalite caissier',t:['Rôles et fonctionnalités','Roles & features'],a:['Paramètres › Permissions affiche la liste complète des fonctionnalités de l’application, groupée comme le menu. Pour chaque rôle, l’administrateur de l’entreprise coche celles que le rôle peut utiliser, puis règle les actions autorisées par module (consulter, créer, modifier, valider, supprimer, exporter, imprimer). Exemple : un caissier avec seulement « Nouvelle facture », « Point de vente » et « Ma journée » établit des factures et des reçus et voit uniquement le total de ses ventes du jour. Les rôles prédéfinis sont en lecture seule : dupliquez-en un ou créez un nouveau rôle. Quand vous attribuez un rôle à un utilisateur, le formulaire affiche toutes les fonctionnalités que ce rôle donne.','Settings › Permissions shows the full list of application features, grouped like the menu. For each role, the company administrator ticks what the role can use, then sets the allowed actions per module (view, create, edit, validate, delete, export, print). Example: a cashier with only “New invoice”, “Point of sale” and “My day” makes invoices and receipts and only sees the total of their own sales today. Predefined roles are read-only: duplicate one or create a new role. When you assign a role to a user, the form lists every feature that role grants.']},
 {k:'agent code acces connexion pointage rh embauche',t:['Code d’accès des agents','Agent access code'],a:['Quand vous ajoutez un employé dans RH, KinApp génère un code d’accès unique, affiché à la fin de la liste des employés (copier ou régénérer). L’agent se connecte dans l’espace Entreprise avec son e-mail et ce code et ne voit que sa page de présence. Ces comptes ne comptent pas dans le quota d’utilisateurs. Pour qu’un agent utilise les fonctionnalités de l’application, utilisez « Donner un accès à l’application » et choisissez son rôle : il compte alors dans le quota.','When you add an employee in HR, KinApp generates a unique access code, shown at the end of the employee list (copy or regenerate). The agent signs in to the Company space with their e-mail and this code and only sees their attendance page. These accounts do not count in the user quota. To let an agent use the application features, use “Grant application access” and pick their role: they then count in the quota.']},
 {k:'qr presence pointage arrivee depart retard expiration',t:['Présence par QR code','QR attendance'],a:['RH › Heures et QR de présence : le responsable fixe l’heure d’arrivée, l’heure de départ et l’heure d’expiration du QR d’arrivée et du QR de départ (à la seconde près). RH › Pointage QR code affiche les deux QR du jour. Un agent qui scanne jusqu’à l’heure d’arrivée incluse est présent ; une seconde après, il est en retard (le retard est mesuré en secondes). Après l’expiration, le QR est refusé. Un départ avant l’heure prévue est signalé comme anticipé. Dans cette démonstration, le scan se fait en saisissant le code sous le QR ; la caméra viendra avec le Back-end.','HR › Attendance hours & QR: the manager sets the arrival time, the departure time and the expiry time of the arrival QR and of the departure QR (to the second). HR › QR check-in shows today’s two QR codes. An agent who scans up to and including the arrival time is present; one second later they are late (delay measured in seconds). After expiry the QR is refused. A departure before the expected time is flagged as early. In this demo, scanning means typing the code under the QR; the camera comes with the Back-end.']},
 {k:'support aide contact technicien message vocal appel capture help call voice screenshot',t:['Contacter le support KinApp','Contact KinApp support'],a:['Ouvrez l’icône casque dans la barre du haut (ou Aide › Contacter le support). Vous pouvez écrire, joindre un fichier, coller une capture d’écran (Ctrl+V), envoyer un message vocal ou appeler si un technicien est connecté. Un technicien prend votre demande en charge : son nom s’affiche et vous continuez la conversation avec lui. L’équipe compte au plus 5 techniciens.','Open the headset icon in the top bar (or Help › Contact support). You can write, attach a file, paste a screenshot (Ctrl+V), send a voice message, or call if a technician is online. A technician takes your request in charge: their name is shown and you continue the conversation with them. The team has at most 5 technicians.']},
 {k:'connexion espace admin administration entreprise login',t:['Pages de connexion','Sign-in pages'],a:[MODE==='all'?'La page de connexion a deux espaces : « Entreprise » (utilisateurs et agents des entreprises clientes) et « Administration KinApp » (équipe KinApp, adresse #espace-admin). Un compte ne fonctionne que dans son espace : un message vous indique l’espace à utiliser. Le thème clair, sombre ou automatique se choisit uniquement sur cette page ; dans l’application, l’affichage est toujours clair.':'KinApp est livré en deux pages séparées, chacune avec ses propres fichiers : l’application des entreprises (utilisateurs et agents) et l’administration KinApp (équipe KinApp). Un compte ne fonctionne que sur sa page : un message vous indique laquelle utiliser. Le thème clair, sombre ou automatique se choisit uniquement sur la page de connexion ; dans l’application, l’affichage est toujours clair.',MODE==='all'?'The sign-in page has two spaces: “Company” (users and agents of client companies) and “KinApp administration” (the KinApp team, address #espace-admin). An account only works in its own space: a message tells you which space to use. Light, dark or automatic theme is chosen on this page only; inside the application the display is always light.':'KinApp comes as two separate pages, each with its own files: the companies’ application (users and agents) and KinApp administration (the KinApp team). An account only works on its own page: a message tells you which one to use. Light, dark or automatic theme is chosen on the sign-in page only; inside the application the display is always light.']},
 {k:'abonnement subscription essai trial paiement payment forfait plan expire expired renouveler renew',t:['Abonnement','Subscription'],a:['Chaque entreprise démarre par un essai gratuit de 7 jours, créé par l’administration KinApp. Paramètres › Abonnement permet de payer par Mobile Money, carte ou virement, avec référence et justificatif. L’administration valide le paiement. À l’expiration, les nouvelles opérations sont bloquées, les données restent en lecture seule et les archives sont inaccessibles jusqu’au renouvellement.','Each company starts with a 7-day free trial created by KinApp administration. Settings › Subscription lets you pay by Mobile Money, card or transfer, with a reference and proof. Administration validates the payment. On expiry, new operations are blocked, data stays read-only and archives are inaccessible until renewal.']},
 {k:'inscription signup creer entreprise create company compte account',t:['Création d’entreprise','Company creation'],a:['Il n’y a pas d’inscription libre : seule l’administration centrale KinApp crée une entreprise et ouvre son essai. Le propriétaire reçoit ensuite ses accès et peut inviter son équipe depuis Paramètres › Utilisateurs.','There is no self-signup: only KinApp central administration creates a company and starts its trial. The owner then receives access and can invite the team from Settings › Users.']},
 {k:'archive conservation retention supprimer delete 10 15 illimite unlimited',t:['Archivage','Archiving'],a:['Trois catégories : 10 ans (pièces commerciales), 15 ans (pièces comptables et fiscales), illimitée (documents juridiques). La suppression définitive n’est possible que pour une archive ayant dépassé sa durée, par le responsable principal, avec confirmation écrite.','Three categories: 10 years (commercial records), 15 years (accounting & tax records), unlimited (legal documents). Permanent deletion is only possible for an archive past its period, by the main manager, with written confirmation.']},
 {k:'dashboard tableau bord widget personnaliser customize',t:['Tableau de bord','Dashboard'],a:['Sur le tableau de bord, « Personnaliser » permet d’ajouter, masquer, déplacer (glisser-déposer ou flèches) et redimensionner les widgets. Votre disposition est enregistrée pour vous. Un responsable peut définir la disposition par défaut de l’entreprise. Les périodes (mois, trimestre, année, 12 mois) et la comparaison se règlent en haut.','On the dashboard, “Customize” lets you add, hide, move (drag and drop or arrows) and resize widgets. Your layout is saved for you. A manager can set the company default layout. Periods (month, quarter, year, 12 months) and comparison are set at the top.']},
 {k:'comptab accounting ecriture entry journal bilan balance cloture close exercice',t:['Comptabilité','Accounting'],a:['Les ventes, paiements, achats et la paie génèrent leurs écritures automatiquement ; vous pouvez aussi saisir des écritures manuelles, qui doivent être équilibrées (débits = crédits). KinApp n’impose pas de référentiel comptable. Après clôture d’un exercice, une période ne se rouvre que par une procédure exceptionnelle tracée.','Sales, payments, purchases and payroll post their entries automatically; you can also enter manual entries, which must balance (debits = credits). KinApp enforces no accounting framework. After a year is closed, a period reopens only through a logged exceptional procedure.']},
 {k:'paie salaire payroll bulletin payslip employe employee conge leave',t:['Paie et RH','Payroll & HR'],a:['RH et paie › Paie : créez un cycle mensuel, calculez les bulletins (salaire de base, primes, heures supplémentaires, retenues, cotisations), validez, puis payez. Les taux se règlent dans Paramètres › Fiscalité et comptabilité. Un bulletin validé n’est plus modifiable.','HR & payroll › Payroll: create a monthly run, calculate payslips (base pay, bonuses, overtime, deductions, contributions), validate, then pay. Rates are set in Settings › Tax & accounting. A validated payslip can no longer be edited.']},
 {k:'livraison delivery chauffeur driver vehicule vehicle carte map',t:['Livraisons','Deliveries'],a:['Livraisons et transport gère livraisons, itinéraires, livreurs, véhicules, transporteurs et zones tarifées. La carte en direct nécessite un service de cartographie externe, qui sera branché avec le Back-end : ce prototype affiche l’ordre des arrêts sans coordonnées inventées.','Delivery & transport manages deliveries, routes, drivers, vehicles, carriers and priced zones. A live map needs an external mapping service, to be connected with the Back-end: this prototype shows stop order without invented coordinates.']},
 {k:'export imprimer print pdf excel csv',t:['Exports et impressions','Exports & printing'],a:['Les boutons Exporter et Imprimer respectent vos permissions. Dans ce prototype les téléchargements sont désactivés : un export ouvre une fenêtre avec le CSV à copier, l’impression montre un aperçu. Les vrais PDF et Excel seront produits par le Back-end.','Export and Print buttons follow your permissions. In this prototype downloads are disabled: an export opens a window with CSV to copy, printing shows a preview. Real PDF and Excel files will be produced by the Back-end.']},
 {k:'notification alerte alert',t:['Notifications','Notifications'],a:['La cloche en haut à droite regroupe les alertes (stock, factures échues, péremptions, abonnement…). Filtrez par catégorie ou priorité, marquez comme lu. Paramètres › Notifications règle ce qui vous alerte dans l’application et par e-mail.','The bell at the top right groups alerts (stock, overdue invoices, expiry, subscription…). Filter by category or priority, mark as read. Settings › Notifications sets what alerts you in the app and by e-mail.']},
 {k:'securite security mot de passe password 2fa double authentification',t:['Sécurité du compte','Account security'],a:['Mon compte : changez votre mot de passe, activez la double authentification (code à 6 chiffres), générez des codes de secours et fermez les sessions des autres appareils. Vous pouvez vous connecter par e-mail ou par téléphone.','My account: change your password, enable two-factor authentication (6-digit code), generate recovery codes and sign out other devices. You can sign in with e-mail or phone.']},
 {k:'langue language theme sombre dark clair light',t:['Langue et thème','Language & theme'],a:['La langue (français par défaut ou anglais) se change depuis la barre du haut ou Paramètres › Langue et formats, ainsi que les formats de date et de nombre. Le thème (clair, sombre, automatique) se choisit sur la page de connexion ; une fois connecté, l’affichage reste clair.','Language (French default or English) can be changed from the top bar or Settings › Language & formats, along with date and number formats. The theme (light, dark, automatic) is chosen on the sign-in page; once signed in, the display stays light.']},
 {k:'rapport report generateur builder',t:['Rapports','Reports'],a:['Le générateur de rapports permet de choisir une source (factures, paiements, stock…), une période, les colonnes, un regroupement et un tri. Vous pouvez enregistrer, exporter ou imprimer le rapport.','The report builder lets you choose a source (invoices, payments, stock…), a period, columns, grouping and sorting. You can save, export or print the report.']}
];
const ACTION_RE=/\b(cr[ée]e|cr[ée]er|ajoute|ajouter|supprime|supprimer|efface|modifie|modifier|envoie|envoyer|valide|valider|[ée]mets|[ée]mettre|paye|payer|annule|annuler|ex[ée]cute|lance|fais|fait|change|create|add|delete|remove|edit|update|send|issue|pay|cancel|run|execute|make|do it)\b/i;
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function assistantReply(q){
  const n=norm(q);if(n.trim().length<2)return lb(['Posez-moi une question sur le fonctionnement de KinApp.','Ask me a question about how KinApp works.']);
  if(/\b(bonjour|salut|hello|hi|bonsoir)\b/.test(n)&&n.length<20)return lb(['Bonjour ! Je peux vous expliquer comment utiliser KinApp : factures, stock, comptabilité, paie, abonnement… Que souhaitez-vous comprendre ?','Hello! I can explain how to use KinApp: invoices, stock, accounting, payroll, subscription… What would you like to understand?']);
  const words=n.split(/[^a-z0-9]+/).filter(w=>w.length>2);let best=null,bs=0;
  KB.forEach(e=>{const keys=norm(e.k).split(/\s+/);let s=0;words.forEach(w=>{if(keys.some(k=>k===w||(w.length>4&&(k.startsWith(w)||w.startsWith(k)))))s++});if(s>bs){bs=s;best=e}});
  const act=ACTION_RE.test(q);
  const pre=act?lb(['Je ne peux ni créer, ni modifier, ni supprimer, ni exécuter une action dans KinApp : je suis là pour expliquer. Voici comment faire vous-même.\n\n','I cannot create, edit, delete or run any action in KinApp: I am here to explain. Here is how to do it yourself.\n\n']):'';
  if(best&&bs>0)return pre+'« '+lb(best.t)+' »\n'+lb(best.a);
  return pre+lb(['Je n’ai pas trouvé de réponse précise. Essayez avec un mot-clé : facture, devis, POS, CUMP, achat, rôle, abonnement, archive, paie, tableau de bord, export. Je n’explique que le fonctionnement de KinApp.','I did not find a precise answer. Try a keyword: invoice, quote, POS, average cost, purchase, role, subscription, archive, payroll, dashboard, export. I only explain how KinApp works.']);
}
const CHAT_SUGG=[['Comment émettre une facture ?','How do I issue an invoice?'],['Comment fonctionne le CUMP ?','How does average cost work?'],['Qui peut créer une entreprise ?','Who can create a company?'],['Que se passe-t-il quand l’abonnement expire ?','What happens when the subscription expires?'],['Comment personnaliser le tableau de bord ?','How do I customize the dashboard?']];
const chatMsgs=()=>S.ctx.chat||(S.ctx.chat=[{r:'bot',t:lb(['Bonjour, je suis l’assistant KinApp. Je peux vous expliquer comment utiliser l’application, mais je ne peux ni écrire, ni modifier, ni exécuter d’actions.','Hello, I am the KinApp assistant. I can explain how to use the app, but I cannot write, edit or run any actions.'])}]);
function chatBody(){return chatMsgs().map(m=>`<div class="bubble ${m.r==='me'?'me':'bot'}">${esc(m.t)}</div>`).join('')+(S.ctx.chatBusy?`<div class="bubble bot"><span class="spin"></span></div>`:'')}
function chatHtml(){
  if(!S.ui.chat)return `<button class="fab" data-act="chat-toggle" aria-label="${esc(lb(['Ouvrir l’assistant','Open assistant']))}" title="${esc(lb(['Assistant KinApp','KinApp assistant']))}">${ic('bot')}</button>`;
  return `<div class="card chatp" role="dialog" aria-label="${esc(lb(['Assistant KinApp','KinApp assistant']))}"><div class="card-h">${ic('bot')}<h3>${esc(lb(['Assistant KinApp','KinApp assistant']))}</h3><span class="bd gray">${esc(lb(['Explications seulement','Explains only']))}</span><span class="sp"></span><button class="iconbtn" data-act="chat-toggle" aria-label="${esc(lb(T.close))}">${ic('x')}</button></div><div class="card-b col" id="chat-log" style="flex:1;overflow:auto;gap:8px">${chatBody()}<div class="chips">${CHAT_SUGG.map((s,i)=>`<button class="chip" data-act="chat-sugg" data-i="${i}">${esc(lb(s))}</button>`).join('')}</div></div><form data-chatform class="row" style="padding:10px;border-top:1px solid var(--line);flex-wrap:nowrap"><input id="chat-in" class="inp" placeholder="${esc(lb(['Posez votre question…','Ask your question…']))}" autocomplete="off" maxlength="300"><button class="btn pri" type="submit" aria-label="${esc(lb(['Envoyer','Send']))}">${ic('send','s')}</button></form></div>`;
}
function renderChat(){const r=document.getElementById('chat-root');if(!r)return;r.innerHTML=chatHtml();const l=document.getElementById('chat-log');if(l)l.scrollTop=l.scrollHeight;if(S.ui.chat&&!S.ctx.chatNoFocus){const i=document.getElementById('chat-in');if(i)i.focus()}}
ACT['chat-toggle']=()=>{S.ui.chat=!S.ui.chat;renderChat()};
function chatAsk(q){q=String(q||'').trim();if(!q||S.ctx.chatBusy)return;chatMsgs().push({r:'me',t:q});S.ctx.chatBusy=true;renderChat();setTimeout(()=>{chatMsgs().push({r:'bot',t:assistantReply(q)});S.ctx.chatBusy=false;renderChat()},450)}
ACT['chat-sugg']=el=>chatAsk(lb(CHAT_SUGG[+el.dataset.i]));
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form[data-chatform]');if(!f)return;e.preventDefault();const i=document.getElementById('chat-in');const v=i.value;i.value='';chatAsk(v)});
const GUIDES=[
 ['Premiers pas','Getting started',[['Se connecter, changer d’entreprise et de langue','Sign in, switch company and language','Connectez-vous par e-mail ou téléphone. Le sélecteur d’entreprise en haut change d’espace sans vous déconnecter, avec le rôle propre à chaque entreprise. La langue et le thème sont dans la barre du haut.','Sign in with e-mail or phone. The company selector at the top switches space without signing out, with the role specific to each company. Language and theme are in the top bar.'],['Comprendre les données de démonstration','Understanding demo data','Toutes les données sont fictives et enregistrées uniquement dans votre navigateur. Les documents portent un filigrane « DÉMO ».','All data is fictional and kept only in your browser. Documents carry a “DEMO” watermark.']]],
 ['Ventes','Sales',[['Du devis à l’encaissement','From quote to payment','Devis → facture → paiement (total ou partiel) → reçu. Chaque étape alimente la comptabilité et le stock.','Quote → invoice → payment (full or partial) → receipt. Each step feeds accounting and stock.'],['Remises et plafonds par rôle','Discounts and role limits','Chaque rôle a une remise maximale. Au-delà, la ligne est refusée en facturation et plafonnée au POS.','Each role has a maximum discount. Beyond it, the line is rejected in invoicing and capped at the POS.']]],
 ['Stocks et achats','Stock & purchases',[['Lire un mouvement de stock','Reading a stock movement','Chaque entrée, sortie ou ajustement garde sa date, sa quantité, son coût et son auteur. Le stock se recalcule à partir de ces mouvements.','Each entry, exit or adjustment keeps its date, quantity, cost and author. Stock is recalculated from these movements.'],['Inventaires et ajustements','Inventories and adjustments','Stocks > Inventaires : comptez, saisissez les quantités puis « Terminer le comptage ». L’inventaire arrive dans Stocks > Ajustements, où vous pouvez le valider (le stock est mis à jour), le rejeter (le stock reste intact) ou demander sa modification (il revient dans Inventaires avec le bouton Modifier).','Stock > Inventories: count, enter quantities then “Finish counting”. The inventory arrives in Stock > Adjustments, where you can validate it (stock is updated), reject it (stock stays untouched) or ask for changes (it returns to Inventories with the Edit button).']]],
 ['Administration','Administration',[['Sauvegarde et traçabilité','Backups and traceability','Les actions sensibles (suppression, annulation, changement de permission, clôture) sont écrites dans l’historique avec date, auteur et détail.','Sensitive actions (deletion, cancellation, permission change, closing) are logged with date, author and detail.']]]
];
VIEWS.help=()=>{
  const q=norm(cxv('hp','q',''));const match=e=>!q||norm(lb(e.t)+' '+lb(e.a)).includes(q);
  const faq=KB.filter(match);
  return pageHead(['Aide','Help'],['Centre d’aide','Help center'],['Guides et réponses sur le fonctionnement de KinApp. L’assistant explique, il n’exécute aucune action.','Guides and answers about how KinApp works. The assistant explains; it never performs actions.'],`${S.user&&!S.user.central?`<button class="btn" data-act="go" data-r="support">${ic('headset','s')} ${esc(lb(['Contacter le support','Contact support']))}</button>`:''}<button class="btn pri" data-act="chat-toggle">${ic('bot','s')} ${esc(lb(['Poser une question à l’assistant','Ask the assistant']))}</button>`)+
  `<div class="card" style="margin-bottom:14px"><div class="card-b"><div class="searchbox" style="max-width:520px"><span style="position:absolute;left:10px;top:9px;color:var(--muted)">${ic('search','s')}</span><input id="hp-q" class="inp" style="padding-left:32px" placeholder="${esc(lb(['Rechercher dans l’aide…','Search help…']))}" value="${esc(cxv('hp','q',''))}" data-hp="q" autocomplete="off"></div></div></div>
  <div class="grid g2" style="align-items:start"><div class="col" style="gap:14px">${GUIDES.map(g=>`<div class="card"><div class="card-h"><h3>${esc(lb([g[0],g[1]]))}</h3></div><div class="card-b col">${g[2].map(x=>`<details><summary style="cursor:pointer;font-weight:600">${esc(lb([x[0],x[1]]))}</summary><p class="sm muted" style="margin:6px 0 0">${esc(lb([x[2],x[3]]))}</p></details>`).join('')}</div></div>`).join('')}</div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Questions fréquentes','FAQ']))}</h3><span class="sp"></span><span class="muted sm">${faq.length}</span></div><div class="card-b col" id="faq-list">${faq.map(e=>`<details><summary style="cursor:pointer;font-weight:600">${esc(lb(e.t))}</summary><p class="sm muted" style="margin:6px 0 0">${esc(lb(e.a))}</p></details>`).join('')||`<p class="muted">${esc(lb(T.none))}</p>`}</div></div></div>`;
};
document.addEventListener('input',e=>{const el=e.target;if(!(el.dataset&&el.dataset.hp))return;(S.ctx.hp=S.ctx.hp||{}).q=el.value;const q=norm(el.value);const list=document.getElementById('faq-list');if(!list)return;const faq=KB.filter(x=>!q||norm(lb(x.t)+' '+lb(x.a)).includes(q));list.innerHTML=faq.map(x=>`<details><summary style="cursor:pointer;font-weight:600">${esc(lb(x.t))}</summary><p class="sm muted" style="margin:6px 0 0">${esc(lb(x.a))}</p></details>`).join('')||`<p class="muted">${esc(lb(T.none))}</p>`});

/* =====================================================================
   Lot 2 : code d'accès des agents, présence par QR (heures et expirations
   définies par le responsable), espace agent, « Ma journée »,
   fonctionnalités par rôle
   ===================================================================== */
const fe=(a,b)=>lb([a,b]);
const pad2=n=>String(n).padStart(2,'0');
const tsec=t=>{const x=String(t||'').split(':');return (+x[0]||0)*3600+(+x[1]||0)*60+(+x[2]||0)};
const secTxt=s=>{s=Math.max(0,Math.round(s));return pad2(Math.floor(s/3600)%24)+':'+pad2(Math.floor(s/60)%60)+':'+pad2(s%60)};
function durTxt(s){s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;const p=[];if(h)p.push(h+' h');if(m)p.push(m+' min');if(x||!p.length)p.push(x+' s');return p.join(' ')}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
const CODE_AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function tokGen(seed,n){const r=mkRng(hashStr(seed)||7);let s='';for(let i=0;i<n;i++)s+=CODE_AL[Math.floor(r()*CODE_AL.length)];return s}
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');

/* ---------- réglages de présence (définis par le responsable) ---------- */
const ATT_DEF={arriveOpen:'06:00:00',arriveAt:'08:00:00',arriveExp:'10:00:00',departOpen:'16:00:00',departAt:'17:00:00',departExp:'20:00:00'};
function attCfg(db){db=db||curDB();const s=db.settings;if(!s.attendance)s.attendance=Object.assign({},ATT_DEF);const a=s.attendance;if(a.otOn==null)a.otOn=true;if(a.otRate==null)a.otRate=(db.sc||1)>1?Math.round(10*db.sc/5)*5:10;if(a.bonusDay==null)a.bonusDay=15;return a}
/* horloge : heure réelle, ou heure de démonstration (décalage) */
function attNow(){const d=new Date(Date.now()+(LIVE?0:(S.demoOff||0)));return {date:ymd(d),sec:d.getHours()*3600+d.getMinutes()*60+d.getSeconds()}}
const realSec=()=>{const d=new Date();return d.getHours()*3600+d.getMinutes()*60+d.getSeconds()};
function qrCode(kind,date,cid){const t=tokGen('kinqr|'+(cid||S.companyId)+'|'+date+'|'+kind,8);return (kind==='in'?'ARR-':'DEP-')+t.slice(0,4)+'-'+t.slice(4)}
const qrWin=(kind,cfg)=>kind==='in'?[tsec(cfg.arriveOpen),tsec(cfg.arriveExp)]:[tsec(cfg.departOpen),tsec(cfg.departExp)];
const qrState=(kind,sec,cfg)=>{const w=qrWin(kind,cfg);return sec<w[0]?'soon':sec>w[1]?'exp':'on'};
function qrBadge(st){return st==='on'?badge('green',fe('QR actif','QR active')):st==='soon'?badge('gray',fe('Pas encore ouvert','Not open yet')):badge('red',fe('QR expiré','QR expired'))}
function qrCount(kind,sec,cfg){const w=qrWin(kind,cfg),st=qrState(kind,sec,cfg);
  return st==='soon'?fe('ouvre dans ','opens in ')+secTxt(w[0]-sec):st==='on'?fe('expire dans ','expires in ')+secTxt(w[1]-sec+0):fe('expiré depuis ','expired for ')+secTxt(sec-w[1])}

/* ---------- enregistrement d'un scan ---------- */
function attScan(db,empId,raw){
  const cfg=attCfg(db),now=attNow();const code=normCode(raw);
  const kind=code.startsWith('ARR')?'in':code.startsWith('DEP')?'out':'';
  const log=(ok,msg,st)=>{(db.attlog||(db.attlog=[])).unshift({id:uid('as'),ts:now.date+'T'+secTxt(now.sec),emp:empId,kind:kind||'?',ok,msg,st:st||''});if(db.attlog.length>200)db.attlog.length=200;return {ok,msg,kind,st:st||''}};
  if(!code)return {ok:false,msg:fe('Saisissez ou collez le code du QR.','Enter or paste the QR code.')};
  if(!kind||normCode(qrCode(kind==='in'?'in':'out',now.date,db.cid||S.companyId))!==code)return log(false,fe('QR invalide : il n’appartient pas à votre entreprise ou à la date du jour.','Invalid QR: it does not belong to your company or today’s date.'));
  const st=qrState(kind,now.sec,cfg),w=qrWin(kind,cfg);
  if(st==='soon')return log(false,fe('Ce QR n’est pas encore actif : ouverture à '+secTxt(w[0])+'.','This QR is not active yet: it opens at '+secTxt(w[0])+'.'));
  if(st==='exp')return log(false,fe('Ce QR a expiré à '+secTxt(w[1])+'. Prévenez votre responsable.','This QR expired at '+secTxt(w[1])+'. Tell your manager.'));
  let rec=db.attendance.find(x=>x.date===now.date&&x.emp===empId);
  if(kind==='in'){
    if(rec&&rec.in)return log(false,fe('Arrivée déjà enregistrée à '+rec.in+'.','Arrival already recorded at '+rec.in+'.'));
    const lim=tsec(cfg.arriveAt),late=now.sec>lim,lateSec=late?now.sec-lim:0;
    const data={status:late?'late':'present',in:secTxt(now.sec),out:'',lateSec,lateMin:Math.floor(lateSec/60),earlySec:0,src:'qr'};
    if(rec)Object.assign(rec,data);else{rec=Object.assign({id:uid('at'),date:now.date,emp:empId},data);db.attendance.unshift(rec)}
    return log(true,late?fe('Arrivée à '+data.in+' : en retard de '+durTxt(lateSec)+' (heure prévue '+cfg.arriveAt+').','Arrived at '+data.in+': '+durTxt(lateSec)+' late (expected '+cfg.arriveAt+').'):fe('Présence enregistrée à '+data.in+' : à l’heure.','Attendance recorded at '+data.in+': on time.'),data.status);
  }
  if(!rec||!rec.in)return log(false,fe('Aucune arrivée enregistrée aujourd’hui : scannez d’abord le QR d’arrivée.','No arrival recorded today: scan the arrival QR first.'));
  if(rec.out)return log(false,fe('Départ déjà enregistré à '+rec.out+'.','Departure already recorded at '+rec.out+'.'));
  const lim=tsec(cfg.departAt);
  rec.out=secTxt(now.sec);rec.earlySec=0;
  let otSec=0;if(cfg.otOn!==false&&now.sec>lim)otSec=Math.max(0,Math.min(now.sec,tsec(cfg.departExp))-lim);
  const otMin=Math.floor(otSec/60);rec.otSec=otMin*60;
  if(otMin>=1){(db.overtime||(db.overtime=[])).unshift({id:uid('ov'),emp:empId,date:now.date,hours:Math.round(otMin/60*100)/100,rate:cfg.otRate,src:'qr',att:rec.id,status:'approved'});}
  return log(true,otMin>=1?fe('Départ à '+rec.out+' : '+durTxt(otMin*60)+' d’heures supplémentaires comptées.','Left at '+rec.out+': '+durTxt(otMin*60)+' of overtime counted.'):fe('Départ enregistré à '+rec.out+'.','Departure recorded at '+rec.out+'.'),'out');
}

/* ---------- code d'accès des agents ---------- */
function usedCodes(){const s=new Set();Object.values(DB).forEach(d=>(d.employees||[]).forEach(e=>{if(e.accessCode)s.add(e.accessCode)}));return s}
function newAccessCode(seed,salt,used){used=used||usedCodes();let i=0,c;do{const t=tokGen('kinagent|'+seed+'|'+(salt||'')+'|'+(i++),8);c=t.slice(0,4)+'-'+t.slice(4)}while(used.has(c));used.add(c);return c}
const codeCell=r=>r.accessCode?`<span class="code-pill"><code>${esc(r.accessCode)}</code><button class="iconbtn sm" data-act="copy-code" data-v="${esc(r.accessCode)}" aria-label="${esc(fe('Copier le code','Copy code'))}" title="${esc(fe('Copier','Copy'))}">${ic('copy','s')}</button></span>`:'—';
ACT['copy-code']=el=>{const v=el.dataset.v;let done=false;try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(()=>toast('success',fe('Code copié','Code copied'),v),()=>toast('info',fe('Code d’accès','Access code'),v,7000));done=true}}catch(e){}
  if(!done)toast('info',fe('Code d’accès','Access code'),v,7000)};
function empHasApp(db,e){return db.members.some(m=>m.status!=='disabled'&&(m.empId===e.id||(m.email&&e.email&&m.email.toLowerCase()===e.email.toLowerCase())||m.name===e.name))}
const activeAppUsers=db=>(db||curDB()).members.filter(m=>m.status==='active').length;
const agentsOnly=db=>(db||curDB()).employees.filter(e=>e.status!=='ended'&&!empHasApp(db||curDB(),e)).length;
function planOf(co){return PLATFORM.plans.find(p=>p.id===(co||curCompany()).plan)}
function quotaFull(){const p=planOf();return !!p&&activeAppUsers()>=p.users}
function quotaMsg(){const p=planOf();return fe('Quota d’utilisateurs atteint ('+p.users+' avec accès aux fonctionnalités). Les agents en pointage seul ne sont pas comptés. Désactivez un utilisateur ou passez à un forfait supérieur.','User quota reached ('+p.users+' with feature access). Attendance-only agents are not counted. Disable a user or upgrade your plan.')}

/* connexion d'un agent : e-mail (ou téléphone) + code d'accès */
function findAgent(idRaw,codeRaw){
  const id=String(idRaw||'').trim().toLowerCase(),code=normCode(codeRaw),dg=id.replace(/\D/g,'');if(!id||!code)return null;
  const scan=()=>{for(const co of PLATFORM.companies){const db=DB[co.id];if(!db)continue;
    const e=db.employees.find(x=>normCode(x.accessCode)===code&&((x.email&&x.email.toLowerCase()===id)||(dg.length>=8&&String(x.phone||'').replace(/\D/g,'')===dg)));if(e)return {co,e}}return null};
  let h=scan();if(h)return h;
  PLATFORM.companies.forEach(c=>{if(!DB[c.id])ensureDB(c.id)});return scan();
}
const agentAcc=(h)=>({id:'ag_'+h.e.id,name:h.e.name,email:h.e.email,phone:h.e.phone,agent:true,coId:h.co.id,empId:h.e.id,status:'active',twofa:false,mem:{}});

/* ---------- Horloge de démonstration et mise à jour en direct ---------- */
function attTick(){
  const n=attNow(),cfg=S.companyId&&curDB()?attCfg():null;
  document.querySelectorAll('[data-clock]').forEach(el=>{el.textContent=secTxt(n.sec)});
  document.querySelectorAll('[data-clockdate]').forEach(el=>{el.textContent=fmtDate(n.date)});
  if(!cfg)return;
  document.querySelectorAll('[data-qrst]').forEach(el=>{const k=el.dataset.qrst,st=qrState(k,n.sec,cfg);const h=qrBadge(st);if(el.dataset.s!==st){el.dataset.s=st;el.innerHTML=h;const box=document.querySelector('[data-qrbox="'+k+'"]');if(box)box.classList.toggle('dim',st!=='on')}});
  document.querySelectorAll('[data-qrcount]').forEach(el=>{el.textContent=qrCount(el.dataset.qrcount,n.sec,cfg)});
}
setInterval(()=>{try{attTick()}catch(e){}},1000);
ACT['att-clock-set']=()=>{if(LIVE)return;const i=document.getElementById('att-clock');if(!i||!i.value){toast('error',fe('Heure manquante','Missing time'),fe('Saisissez une heure.','Enter a time.'));return}
  S.demoOff=(tsec(i.value)-realSec())*1000;toast('info',fe('Horloge de démonstration','Demo clock'),i.value);renderMain(true)};
ACT['att-clock-preset']=el=>{if(LIVE)return;S.demoOff=(+el.dataset.s-realSec())*1000;toast('info',fe('Horloge de démonstration','Demo clock'),secTxt(+el.dataset.s));renderMain(true)};
ACT['att-clock-reset']=()=>{if(LIVE)return;S.demoOff=0;toast('info',fe('Heure réelle rétablie','Real time restored'));renderMain(true)};
function clockPanel(){
  if(LIVE)return '';
  const cfg=attCfg(),n=attNow();
  const P=[[fe('Avant l’heure d’arrivée','Before arrival time'),tsec(cfg.arriveAt)-10],[fe('5 s après l’heure d’arrivée','5 s after arrival time'),tsec(cfg.arriveAt)+5],[fe('QR d’arrivée expiré','Arrival QR expired'),tsec(cfg.arriveExp)+2],[fe('Départ anticipé','Early departure'),tsec(cfg.departAt)-900],[fe('Départ à l’heure','On-time departure'),tsec(cfg.departAt)+10],[fe('QR de départ expiré','Departure QR expired'),tsec(cfg.departExp)+2]];
  return `<div class="card"><div class="card-h"><h3>${esc(fe('Horloge de démonstration','Demo clock'))}</h3><span class="sp"></span>${S.demoOff?badge('orange',fe('Heure simulée','Simulated time')):badge('gray',fe('Heure réelle','Real time'))}</div><div class="card-b col">
   <p class="sm muted" style="margin:0">${esc(fe('Pour tester sans attendre : choisissez une heure, l’horloge continue ensuite à avancer. Cette aide disparaît avec le Back-end.','To test without waiting: pick a time, the clock keeps running from there. This helper goes away with the Back-end.'))}</p>
   <div class="row" style="align-items:center"><b class="tnum" style="font-size:22px" data-clock>${secTxt(n.sec)}</b><span class="muted sm" data-clockdate>${esc(fmtDate(n.date))}</span></div>
   <div class="row"><input id="att-clock" class="inp tnum" type="time" step="1" value="${secTxt(n.sec)}" aria-label="${esc(fe('Heure simulée','Simulated time'))}" style="max-width:160px"><button class="btn" data-act="att-clock-set">${esc(fe('Régler','Set'))}</button><button class="btn ghost" data-act="att-clock-reset">${esc(fe('Heure réelle','Real time'))}</button></div>
   <div class="chips">${P.map(p=>`<button class="chip" data-act="att-clock-preset" data-s="${Math.max(0,p[1])}">${esc(p[0])} · ${secTxt(Math.max(0,p[1]))}</button>`).join('')}</div></div></div>`;
}

/* ---------- Réglages (responsable) ---------- */
const ATT_F=()=>[
 ['arriveOpen','time',['Ouverture du QR d’arrivée','Arrival QR opens'],{req:1,sec:'a',step:1,hint:['Avant cette heure, le QR n’est pas encore actif.','Before this time the QR is not active yet.']}],
 ['arriveAt','time',['Heure d’arrivée','Arrival time'],{req:1,sec:'a',step:1,hint:['Scan jusqu’à cette seconde incluse : présent. Une seconde de plus : en retard.','Scan up to this exact second: present. One second later: late.']}],
 ['arriveExp','time',['Expiration du QR d’arrivée','Arrival QR expires'],{req:1,sec:'a',step:1,hint:['Après cette heure, le QR d’arrivée est refusé.','After this time the arrival QR is refused.']}],
 ['departOpen','time',['Début de la plage de départ (ouverture du QR)','Start of the departure window (QR opens)'],{req:1,sec:'d',step:1,hint:['Exemple : 16:30. Avant cette heure, le QR de départ n’est pas actif.','Example: 16:30. Before this time the departure QR is not active.']}],
 ['departAt','time',['Fin de l’heure normale de départ','End of normal departure time'],{req:1,sec:'d',step:1,hint:['Exemple : 17:00. Entre l’ouverture et cette heure, le départ est normal. Après, les heures supplémentaires commencent.','Example: 17:00. Between the opening and this time, leaving is normal. After it, overtime starts.']}],
 ['departExp','time',['Fin des heures supplémentaires (expiration du QR)','End of overtime (QR expires)'],{req:1,sec:'d',step:1,hint:['Exemple : 19:00. Après cette heure, le QR de départ est refusé. Les heures supplémentaires se comptent de la fin de l’heure normale au scan, au plus jusqu’à cette heure.','Example: 19:00. After this time the departure QR is refused. Overtime counts from the end of normal time to the scan, at most until this time.']}],
 ['otOn','switch',['Compter les heures supplémentaires','Count overtime'],{sec:'p'}],
 ['otRate','number',['Valeur d’une heure supplémentaire','Value of one overtime hour'],{req:1,sec:'p',min:0,step:'any',hint:['Dans la devise de l’entreprise. 30 minutes comptent pour une demi-heure.','In the company currency. 30 minutes count as half an hour.']}],
 ['bonusDay','number',['Jour de paiement des primes chaque mois','Bonus payment day each month'],{req:1,sec:'p',min:1,max:28,step:1,hint:['Les primes d’un mois sont payables le jour choisi du mois suivant (15 par défaut).','A month’s bonuses are payable on the chosen day of the next month (15 by default).']}]];
regSF('attendance',{mod:'hr',fields:ATT_F,load:()=>Object.assign({},attCfg()),
 save:v=>{const c=attCfg();['arriveOpen','arriveAt','arriveExp','departOpen','departAt','departExp'].forEach(k=>{c[k]=secTxt(tsec(v[k]))});c.otOn=!!v.otOn;c.otRate=Math.max(0,+v.otRate||0);c.bonusDay=Math.min(28,Math.max(1,Math.round(+v.bonusDay)||15))},
 validate:v=>{const e={},M=fe('Doit venir après ','Must come after ');const g=k=>tsec(v[k]);
  if(g('arriveAt')<g('arriveOpen'))e.arriveAt=fe('Doit venir après l’ouverture du QR d’arrivée.','Must come after the arrival QR opens.');
  if(g('arriveExp')<g('arriveAt'))e.arriveExp=fe('Doit être égale ou postérieure à l’heure d’arrivée.','Must be equal to or later than arrival time.');
  if(g('departAt')<=g('arriveAt'))e.departAt=fe('Doit être postérieure à l’heure d’arrivée.','Must be later than arrival time.');
  if(g('departExp')<g('departAt'))e.departExp=fe('Doit être égale ou postérieure à l’heure de départ.','Must be equal to or later than departure time.');
  if(g('departOpen')>g('departAt'))e.departOpen=fe('Doit précéder la fin de l’heure normale de départ.','Must precede the end of normal departure time.');
  if(g('departOpen')>g('departExp'))e.departOpen=fe('Doit précéder l’expiration du QR de départ.','Must precede the departure QR expiry.');
  if(g('departExp')<=g('arriveExp'))e.departExp=e.departExp||fe('Doit être postérieure à l’expiration du QR d’arrivée.','Must be later than the arrival QR expiry.');
  return Object.keys(e).length?e:null},
 log:['Heures de présence et expiration des QR modifiées','Attendance hours and QR expiry updated'],mod2:1});
VIEWS['hr-attset']=()=>{const F=SFSPEC.attendance.fields();const by=s=>F.filter(f=>f[3].sec===s);const c=attCfg();
  return pageHead(['RH et paie','HR & payroll'],['Heures de présence et QR','Attendance hours & QR'],['Le responsable fixe l’heure d’arrivée, l’heure de départ et l’heure d’expiration de chaque QR. Ces heures valent pour toute l’entreprise.','The manager sets arrival time, departure time and the expiry time of each QR. These apply company-wide.'],`<button class="btn" data-act="go" data-r="hr-qr">${ic('qr','s')} ${esc(fe('Voir les QR du jour','Today’s QR codes'))}</button>`)+
  sfForm('attendance',[{title:['Arrivée','Arrival'],note:['Le QR d’arrivée n’est valable qu’entre son ouverture et son expiration.','The arrival QR is only valid between its opening and its expiry.'],fields:by('a')},{title:['Départ et heures supplémentaires','Departure and overtime'],note:['Le QR de départ s’ouvre au début de la plage de départ. Un scan après la fin de l’heure normale compte des heures supplémentaires jusqu’à l’heure du scan.','The departure QR opens at the start of the departure window. A scan after the end of normal time counts overtime up to the scan time.'],fields:by('d')},{title:['Valeur des heures supplémentaires et primes','Overtime value and bonuses'],fields:by('p')}],SFSPEC.attendance)+
  `<div class="card"><div class="card-h"><h3>${esc(fe('Exemple avec les heures enregistrées','Example with the saved hours'))}</h3></div><div class="card-b"><ul class="sm" style="margin:0;padding-left:18px;line-height:1.8">
   <li>${esc(fe('Scan à '+c.arriveAt+' ou avant : ','Scan at '+c.arriveAt+' or before: '))}<b>${esc(fe('présent','present'))}</b></li>
   <li>${esc(fe('Scan à '+secTxt(tsec(c.arriveAt)+1)+' : ','Scan at '+secTxt(tsec(c.arriveAt)+1)+': '))}<b>${esc(fe('en retard de 1 s','1 s late'))}</b></li>
   <li>${esc(fe('Scan après '+c.arriveExp+' : ','Scan after '+c.arriveExp+': '))}<b>${esc(fe('QR d’arrivée expiré, scan refusé','arrival QR expired, scan refused'))}</b></li>
   <li>${esc(fe('Départ entre '+c.departOpen+' et '+c.departAt+' : ','Departure between '+c.departOpen+' and '+c.departAt+': '))}<b>${esc(fe('départ normal','normal departure'))}</b></li>
   <li>${esc(fe('Départ à '+secTxt(tsec(c.departAt)+1800)+' : ','Departure at '+secTxt(tsec(c.departAt)+1800)+': '))}<b>${esc(fe('30 minutes d’heures supplémentaires = ','30 minutes of overtime = '))}${esc(money(c.otRate/2))}</b></li>
   <li>${esc(fe('Départ après '+c.departExp+' : ','Departure after '+c.departExp+': '))}<b>${esc(fe('QR de départ expiré, scan refusé','departure QR expired, scan refused'))}</b></li></ul></div></div>`};

/* ---------- Pointage par QR (page du responsable) ---------- */
function qrCardHtml(kind,cfg,n){
  const code=qrCode(kind,n.date),st=qrState(kind,n.sec,cfg),w=qrWin(kind,cfg),at=kind==='in'?cfg.arriveAt:cfg.departAt;
  return `<div class="card"><div class="card-h"><h3>${esc(kind==='in'?fe('QR d’arrivée','Arrival QR'):fe('QR de départ','Departure QR'))}</h3><span class="sp"></span><span data-qrst="${kind}" data-s="${st}">${qrBadge(st)}</span></div>
  <div class="card-b col" style="align-items:center;text-align:center"><div class="qr-wrap ${st==='on'?'':'dim'}" data-qrbox="${kind}">${pseudoQR(code)}</div><div class="qr-code tnum">${esc(code)}</div>
  <dl class="kv" style="width:100%;text-align:left"><dt>${esc(kind==='in'?fe('Heure d’arrivée','Arrival time'):fe('Heure de départ','Departure time'))}</dt><dd><b class="tnum">${esc(at)}</b></dd><dt>${esc(fe('QR valable','QR valid'))}</dt><dd class="tnum">${secTxt(w[0])} → ${secTxt(w[1])}</dd><dt>${esc(fe('Expiration','Expiry'))}</dt><dd><b data-qrcount="${kind}">${esc(qrCount(kind,n.sec,cfg))}</b></dd></dl></div></div>`;
}
VIEWS['hr-qr']=()=>{
  const db=curDB(),cfg=attCfg(),n=attNow(),c=S.ctx.qr||(S.ctx.qr={});
  const emp=db.employees.filter(e=>e.status==='active');const sel=c.emp&&emp.find(e=>e.id===c.emp)?c.emp:(emp[0]&&emp[0].id);
  const td=db.attendance.filter(a=>a.date===n.date&&a.src==='qr');const lg=(db.attlog||[]).slice(0,8);
  const rec=db.attendance.find(a=>a.date===n.date&&a.emp===sel);
  const last=c.last;
  return pageHead(['RH et paie','HR & payroll'],['Pointage par QR code','QR check-in'],['Deux QR par jour : arrivée et départ. Chacun expire à l’heure fixée par le responsable. Le scan est simulé : l’agent saisit le code affiché sous le QR.','Two QR codes a day: arrival and departure. Each expires at the time set by the manager. Scanning is simulated: the agent types the code shown under the QR.'],
   `${can('hr','edit')?`<button class="btn" data-act="go" data-r="hr-attset">${ic('sliders','s')} ${esc(fe('Régler les heures et expirations','Set hours & expiry'))}</button>`:''}<button class="btn" data-act="go" data-r="attendance">${esc(fe('Voir les présences','View attendance'))}</button>`)+
  `<div class="grid g2" style="align-items:start">${qrCardHtml('in',cfg,n)}${qrCardHtml('out',cfg,n)}</div>
  <div class="grid g2" style="align-items:start;margin-top:14px">${clockPanel()}
  <div class="card"><div class="card-h"><h3>${esc(fe('Simuler le scan d’un agent','Simulate an agent scan'))}</h3></div><div class="card-b col">
   <div class="fld"><label class="l" for="qr-emp">${esc(fe('Agent','Agent'))}</label><select id="qr-emp" class="sel" data-cx="qr.emp">${emp.map(e=>`<option value="${e.id}" ${e.id===sel?'selected':''}>${esc(e.name)}</option>`).join('')}</select></div>
   <div class="alert info">${ic('info','s')}<div>${rec?esc(fe('Aujourd’hui : arrivée ','Today: in '))+esc(rec.in||'—')+(rec.out?esc(fe(' · départ ',' · out '))+esc(rec.out):''):esc(fe('Aucun pointage aujourd’hui pour cet agent.','No check-in today for this agent.'))}</div></div>
   ${rcan('attendance','create')?`<div class="row"><button class="btn pri" data-act="qr-sim" data-k="in">${ic('qr','s')} ${esc(fe('Scanner le QR d’arrivée','Scan arrival QR'))}</button><button class="btn" data-act="qr-sim" data-k="out">${ic('qr','s')} ${esc(fe('Scanner le QR de départ','Scan departure QR'))}</button></div>`:''}
   ${last?`<div class="alert ${last.ok?(last.st==='late'?'warn':'ok'):'err'}" role="status">${ic(last.ok?'okc':'warn','s')}<div>${esc(last.msg)}</div></div>`:''}</div></div></div>
  <div class="grid g2" style="align-items:start;margin-top:14px"><div class="card"><div class="card-h"><h3>${esc(fe('Pointages du jour','Today’s check-ins'))}</h3></div><div class="card-b">${td.map(a=>`<div class="list-line"><b class="sm">${esc(refLabel('employees',a.emp))}</b><span class="sp"></span><span class="sm tnum">${esc(a.in||'—')} → ${esc(a.out||'—')}</span> ${statusBadge('attendance',a.status)}</div>`).join('')||`<p class="muted sm" style="margin:0">${esc(lb(T.empty))}</p>`}</div></div>
  <div class="card"><div class="card-h"><h3>${esc(fe('Derniers scans (acceptés et refusés)','Latest scans (accepted and refused)'))}</h3></div><div class="card-b">${lg.map(x=>`<div class="list-line"><span class="sm"><b>${esc(refLabel('employees',x.emp))}</b><span class="xs muted" style="display:block">${esc(x.msg)}</span></span><span class="sp"></span><span class="xs tnum muted">${esc(x.ts.slice(11))}</span> ${x.ok?badge(x.st==='late'?'orange':'green',x.st==='late'?fe('Retard','Late'):x.st==='out'?fe('Départ','Out'):fe('Présent','Present')):badge('red',fe('Refusé','Refused'))}</div>`).join('')||`<p class="muted sm" style="margin:0">${esc(lb(T.empty))}</p>`}</div></div></div>`;
};
ACT['qr-sim']=el=>{
  if(!guard('hr','create'))return;const db=curDB(),c=S.ctx.qr||(S.ctx.qr={});const emp=db.employees.filter(e=>e.status==='active');const id=c.emp&&emp.find(e=>e.id===c.emp)?c.emp:(emp[0]&&emp[0].id);if(!id)return;
  const n=attNow();const r=attScan(db,id,qrCode(el.dataset.k,n.date));c.last=r;toast(r.ok?(r.st==='late'?'warning':'success'):'error',r.ok?fe('Scan accepté','Scan accepted'):fe('Scan refusé','Scan refused'),r.msg);renderMain(true);
};

/* ---------- Espace agent : présence seule ---------- */
VIEWS['my-attendance']=()=>{
  const db=curDB(),e=db.employees.find(x=>x.id===S.user.empId);if(!e)return `<div class="alert err">${esc(fe('Dossier introuvable.','Record not found.'))}</div>`;
  const cfg=attCfg(),n=attNow(),c=S.ctx.ag||(S.ctx.ag={});
  const rec=db.attendance.find(a=>a.date===n.date&&a.emp===e.id);
  const hist=db.attendance.filter(a=>a.emp===e.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
  const last=c.last;const first=e.name.split(' ')[0];
  const tile=(k,t,at,w)=>`<div class="card"><div class="card-b col" style="gap:6px"><div class="row"><b>${esc(t)}</b><span class="sp"></span><span data-qrst="${k}" data-s="${qrState(k,n.sec,cfg)}">${qrBadge(qrState(k,n.sec,cfg))}</span></div><div class="sm muted">${esc(k==='in'?fe('Heure d’arrivée','Arrival time'):fe('Heure de départ','Departure time'))} : <b class="tnum" style="color:var(--fg)">${esc(at)}</b></div><div class="sm muted">${esc(fe('QR valable','QR valid'))} : <span class="tnum">${secTxt(w[0])} → ${secTxt(w[1])}</span></div><div class="sm"><b data-qrcount="${k}">${esc(qrCount(k,n.sec,cfg))}</b></div></div></div>`;
  return `<div class="ag-hero card"><div class="card-b col" style="gap:8px"><div class="muted sm">${esc(fe('Bonjour','Hello'))}, ${esc(first)}</div><div class="row" style="align-items:baseline;gap:14px"><b class="tnum ag-clock" data-clock>${secTxt(n.sec)}</b><span class="muted" data-clockdate>${esc(fmtDate(n.date))}</span></div>
   <div class="row">${rec&&rec.in?badge(rec.status==='late'?'orange':'green',(rec.status==='late'?fe('En retard','Late'):fe('Présent','Present'))+' · '+fe('arrivée ','in ')+rec.in):badge('gray',fe('Arrivée non enregistrée','Arrival not recorded'))}${rec&&rec.out?badge('blue',fe('Départ ','Out ')+rec.out):''}</div></div></div>
  <div class="card" style="margin-top:14px"><div class="card-h"><h3>${esc(fe('Scanner le QR','Scan the QR'))}</h3></div><div class="card-b col">
   <p class="sm muted" style="margin:0">${esc(fe('Scannez le QR affiché dans l’entreprise (arrivée ou départ). La caméra sera disponible avec le Back-end : pour l’instant, saisissez le code écrit sous le QR.','Scan the QR displayed at the company (arrival or departure). The camera will come with the Back-end: for now, type the code written under the QR.'))}</p>
   <div class="fld"><label class="l" for="ag-code">${esc(fe('Code du QR','QR code'))}</label><input id="ag-code" class="inp tnum" autocomplete="off" autocapitalize="characters" placeholder="ARR-XXXX-XXXX / DEP-XXXX-XXXX" value="${esc(c.code||'')}"></div>
   <div class="row"><button class="btn pri" data-act="ag-scan" style="height:44px">${ic('qr','s')} ${esc(fe('Valider le scan','Confirm scan'))}</button><button class="btn" disabled title="${esc(fe('Disponible avec le Back-end','Available with the Back-end'))}">${ic('camera','s')} ${esc(fe('Caméra (bientôt)','Camera (soon)'))}</button></div>
   ${last?`<div class="alert ${last.ok?(last.st==='late'?'warn':'ok'):'err'}" role="status">${ic(last.ok?'okc':'warn','s')}<div>${esc(last.msg)}</div></div>`:''}</div></div>
  <div class="grid g2" style="margin-top:14px;align-items:start">${tile('in',fe('Arrivée','Arrival'),cfg.arriveAt,qrWin('in',cfg))}${tile('out',fe('Départ','Departure'),cfg.departAt,qrWin('out',cfg))}</div>
  <div class="card" style="margin-top:14px"><div class="card-h"><h3>${esc(fe('Mes derniers pointages','My latest check-ins'))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(fe('Date','Date'))}</th><th>${esc(fe('Arrivée','In'))}</th><th>${esc(fe('Départ','Out'))}</th><th>${esc(fe('Statut','Status'))}</th></tr></thead><tbody>${hist.map(a=>`<tr><td>${esc(fmtDate(a.date))}</td><td class="tnum">${esc(a.in||'—')}</td><td class="tnum">${esc(a.out||'—')}${a.earlySec>0?` <span class="bd orange">${esc(fe('anticipé','early'))}</span>`:''}</td><td>${statusBadge('attendance',a.status)}${a.status==='late'?` <span class="xs muted">${esc(durTxt(a.lateSec!=null?a.lateSec:(a.lateMin||0)*60))}</span>`:''}</td></tr>`).join('')||`<tr><td colspan="4" class="muted">${esc(lb(T.empty))}</td></tr>`}</tbody></table></div></div>
  <div class="card ag-demo" style="margin-top:14px"><div class="card-h"><h3>${esc(fe('Démonstration','Demo'))}</h3></div><div class="card-b col"><p class="sm muted" style="margin:0">${esc(fe('Sans caméra, copiez le code du QR du jour dans le champ ci-dessus, puis réglez l’heure pour tester le retard, l’expiration ou le départ anticipé.','Without a camera, copy today’s QR code into the field above, then set the time to test lateness, expiry or early departure.'))}</p>
   <div class="row"><button class="btn" data-act="ag-fill" data-k="in">${esc(fe('Copier le QR d’arrivée du jour','Use today’s arrival QR'))}</button><button class="btn" data-act="ag-fill" data-k="out">${esc(fe('Copier le QR de départ du jour','Use today’s departure QR'))}</button></div></div></div>
  <div style="margin-top:14px">${clockPanel()}</div>`;
};
ACT['ag-fill']=el=>{const c=S.ctx.ag||(S.ctx.ag={});c.code=qrCode(el.dataset.k,attNow().date);renderMain(true);const i=document.getElementById('ag-code');if(i)i.focus()};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ag-code'){(S.ctx.ag||(S.ctx.ag={})).code=e.target.value}});
ACT['ag-scan']=()=>{
  const db=curDB(),c=S.ctx.ag||(S.ctx.ag={});const i=document.getElementById('ag-code');const v=i?i.value:c.code;c.code=v;
  const r=attScan(db,S.user.empId,v);c.last=r;if(r.ok)c.code='';
  toast(r.ok?(r.st==='late'?'warning':'success'):'error',r.ok?fe('Scan enregistré','Scan recorded'):fe('Scan refusé','Scan refused'),r.msg);renderMain(true);
};
function agentShell(){
  const co=curCompany();
  return `<div class="agent-app"><header class="ag-top"><div class="logo">K</div><div class="ag-co"><b>${esc(co.name)}</b><span class="xs muted">${esc(fe('Espace agent · présence','Agent space · attendance'))}</span></div><span class="sp"></span><div class="row" style="gap:6px"><button class="chip ${S.lang==='fr'?'on':''}" data-act="set-lang" data-v="fr">FR</button><button class="chip ${S.lang==='en'?'on':''}" data-act="set-lang" data-v="en">EN</button></div><span class="avatar" aria-hidden="true">${esc(initials(S.user.name))}</span><span class="sm ag-name">${esc(S.user.name)}</span><button class="btn" data-act="logout">${ic('logout','s')} <span class="ag-out">${esc(fe('Déconnexion','Sign out'))}</span></button></header><main class="content ag-main" id="content" tabindex="-1"></main></div>`;
}

/* ---------- Ma journée : total vendu aujourd'hui par l'utilisateur ---------- */
VIEWS['my-day']=()=>{
  const db=curDB(),d=today();
  const mine=(db.invoices||[]).filter(x=>x.createdBy===S.user.id&&x.date===d&&!['draft','cancelled'].includes(x.status));
  let total=0,tax=0,paid=0;mine.forEach(x=>{const t=docTotals(x,'sale');total+=t.total;tax+=t.tax;paid+=Math.min(+x.paid||0,t.total)});
  return pageHead(['Ventes','Sales'],['Ma journée','My day'],['Le total de vos ventes d’aujourd’hui (factures et reçus de caisse créés avec votre compte).','The total of today’s sales you made (invoices and POS receipts created with your account).'])+
  `<div class="grid g4" style="margin-bottom:14px">${kpiCard(['Total vendu (TTC)','Total sold (incl. tax)'],money(total))}${kpiCard(['dont TVA','of which tax'],money(tax))}${kpiCard(['Encaissé','Collected'],money(paid))}${kpiCard(['Ventes enregistrées','Sales recorded'],String(mine.length))}</div>
  <div class="card"><div class="card-h"><h3>${esc(fe('Mes ventes du jour','My sales today'))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(fe('N°','No.'))}</th><th>${esc(fe('Client','Customer'))}</th><th class="num">${esc(fe('Total TTC','Total incl. tax'))}</th><th>${esc(fe('Statut','Status'))}</th></tr></thead><tbody>${mine.map(x=>`<tr><td><b>${esc(x.number)}</b></td><td>${esc(refLabel('customers',x.customer)||'—')}</td><td class="num tnum">${money(docTotals(x,'sale').total)}</td><td>${statusBadge('invoices',x.status)}</td></tr>`).join('')||`<tr><td colspan="4" class="muted">${esc(fe('Aucune vente enregistrée aujourd’hui.','No sale recorded today.'))}</td></tr>`}</tbody></table></div></div>`;
};

/* =====================================================================
   Rôles à la carte : liste complète des fonctionnalités de l'application,
   cochées une par une par l'administrateur de l'entreprise pour chaque rôle
   ===================================================================== */
let _FEATS=null;
const FEAT_EXTRA_AFTER={};
function featList(){
  if(_FEATS)return _FEATS;const out=[],seen=new Set();
  NAV.forEach(g=>{if(!g.items)return;const grp={id:g.id,label:g.label,items:[]};
    g.items.forEach(it=>{if(!Array.isArray(it))return;const id=it[0];if(seen.has(id))return;seen.add(id);
      const r=RES[id];grp.items.push({id,label:it[1],mod:(r&&r.mod)||it[2]||g.mod})});
    if(grp.items.length)out.push(grp)});
  return _FEATS=out;
}
const featFlat=()=>featList().flatMap(g=>g.items.map(f=>Object.assign({g:g.id,gl:g.label},f)));
const featById=id=>featFlat().find(f=>f.id===id);
const FEAT_NEEDS={pos:['contacts','stock'],'invoice-new':['contacts','stock']};
const _RM=new WeakMap();
function roleMods(r){
  if(!r||!r.feats)return null;const key=r.feats.join(',');const c=_RM.get(r);if(c&&c.k===key)return c.s;
  const s=new Set();r.feats.forEach(id=>{const f=featById(id);if(f){s.add(f.mod);(FEAT_NEEDS[id]||[]).forEach(m=>s.add(m))}});_RM.set(r,{k:key,s});return s;
}
const featsFromPerms=perms=>featFlat().filter(f=>perms[f.mod]&&perms[f.mod].includes('view')).map(f=>f.id);
const roleFeatIds=r=>r.feats?r.feats.filter(id=>featById(id)):featsFromPerms(r.perms);
/* une fonctionnalité listée est refusée si le rôle ne l'a pas cochée */
function featRouteOk(id){
  const r=curRole();if(!r||!r.feats)return true;if(id==='account'||id==='help')return true;
  return featById(id)?r.feats.includes(id):true;
}
function firstRoute(){
  if(S.user.central)return 'adm-dashboard';
  for(const id of ['dashboard','my-day','pos','invoice-new'])if(routeAllowed(id))return id;
  for(const g of NAV){if(!g.items)continue;for(const it of g.items)if(Array.isArray(it)&&routeAllowed(it[0]))return it[0]}
  return 'help';
}
function ensurePerm(role,mod,act){const a=role.perms[mod]||(role.perms[mod]=[]);if(!a.includes(act))a.push(act);if(act!=='view'&&!a.includes('view'))a.push('view')}
function setFeat(role,id,on){
  const f=featById(id);if(!f)return;role.feats=role.feats||featsFromPerms(role.perms);
  const i=role.feats.indexOf(id);if(on&&i<0)role.feats.push(id);if(!on&&i>=0)role.feats.splice(i,1);
  if(on){ensurePerm(role,f.mod,'view');(FEAT_NEEDS[id]||[]).forEach(m=>ensurePerm(role,m,'view'));
    if(id==='pos'||id==='invoice-new'){ensurePerm(role,'sales','create');ensurePerm(role,'sales','print');ensurePerm(role,'contacts','create')}}
}

/* ---------- Fonctionnalités d'un rôle, en lecture (formulaire utilisateur) ---------- */
function rolePreviewHtml(roleId){
  const role=curDB().roles.find(r=>r.id===roleId);
  if(!role)return `<p class="muted sm" style="margin:0">${esc(fe('Choisissez un rôle pour voir toutes les fonctionnalités qu’il autorise.','Pick a role to see every feature it allows.'))}</p>`;
  const on=new Set(roleFeatIds(role)),tot=featFlat().length;
  return `<div class="fp"><div class="sm" style="margin-bottom:6px"><b>${esc(lb(role.name))}</b> : ${on.size} / ${tot} ${esc(fe('fonctionnalités','features'))}</div>`+
   featList().map(g=>{const n=g.items.filter(f=>on.has(f.id)).length;return `<div class="fp-g"><div class="fp-h">${esc(lb(g.label))} <span class="bd ${n?'blue':'gray'}">${n}/${g.items.length}</span></div><div class="fp-l">${g.items.map(f=>`<span class="fp-it ${on.has(f.id)?'on':'off'}">${ic(on.has(f.id)?'okc':'xc','s')} ${esc(lb(f.label))}</span>`).join('')}</div></div>`}).join('')+
   `<div class="xs muted" style="margin-top:6px">${esc(fe('Pour changer les fonctionnalités d’un rôle : Paramètres › Permissions.','To change a role’s features: Settings › Permissions.'))}</div></div>`;
}

/* ---------- Page Permissions : fonctionnalités + actions par module ---------- */
VIEWS['set-perms']=()=>{
  const db=curDB(),c=S.ctx.pm||(S.ctx.pm={});const roles=db.roles;const rid=c.role&&roles.find(r=>r.id===c.role)?c.role:roles[0].id;const role=roles.find(r=>r.id===rid);
  const ed=can('settings','edit')&&!role.system;const on=new Set(roleFeatIds(role)),tot=featFlat().length;
  const grpBtns=g=>ed?`<span class="sp"></span><button class="chip" data-act="ft-grp" data-g="${g.id}" data-v="1">${esc(fe('Tout','All'))}</button><button class="chip" data-act="ft-grp" data-g="${g.id}" data-v="0">${esc(fe('Aucun','None'))}</button>`:'';
  return pageHead(SET_CRUMB,['Permissions','Permissions'],['Pour chaque rôle, cochez les fonctionnalités de l’application que ce rôle peut utiliser, puis réglez les actions autorisées par module.','For each role, tick the application features this role can use, then set the allowed actions per module.'])+
  `<div class="card" style="margin-bottom:14px"><div class="card-b col"><div class="row"><div class="fld" style="min-width:240px"><label class="l" for="pm-role">${esc(fe('Rôle','Role'))}</label><select id="pm-role" class="sel" data-cx="pm.role">${roles.map(r=>`<option value="${r.id}" ${r.id===rid?'selected':''}>${esc(lb(r.name))}${r.system?'':' ★'}</option>`).join('')}</select></div><span class="sp"></span>
   ${can('settings','create')?`<button class="btn" data-act="pm-new">${ic('plus','s')} ${esc(fe('Nouveau rôle','New role'))}</button><button class="btn" data-act="pm-dup" data-id="${rid}">${ic('copy','s')} ${esc(fe('Dupliquer ce rôle','Duplicate this role'))}</button>`:''}</div>
   ${role.system?`<div class="alert info">${ic('info','s')}<div>${esc(fe('Rôle prédéfini : lecture seule. Dupliquez-le ou créez un nouveau rôle pour choisir vous-même ses fonctionnalités.','Predefined role: read-only. Duplicate it or create a new role to choose its features yourself.'))}</div></div>`:''}
   ${ed?`<div class="row"><span class="sm muted">${esc(fe('Raccourcis :','Shortcuts:'))}</span><button class="chip" data-act="ft-preset" data-p="cash">${esc(fe('Caissier : factures, reçus et total du jour','Cashier: invoices, receipts and day total'))}</button><button class="chip" data-act="ft-preset" data-p="all">${esc(fe('Tout cocher','Tick all'))}</button><button class="chip" data-act="ft-preset" data-p="none">${esc(fe('Tout décocher','Untick all'))}</button></div>`:''}</div></div>
  <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>${esc(fe('Fonctionnalités de l’application','Application features'))}</h3><span class="sp"></span><span class="bd blue">${on.size} / ${tot}</span></div><div class="card-b"><div class="ft-grid">${featList().map(g=>{const n=g.items.filter(f=>on.has(f.id)).length;return `<div class="ft-g"><div class="row ft-h"><b>${esc(lb(g.label))}</b><span class="bd ${n?'blue':'gray'}">${n}/${g.items.length}</span>${grpBtns(g)}</div>${g.items.map(f=>`<label class="chk ft-it"><input type="checkbox" data-ft="${f.id}" ${on.has(f.id)?'checked':''} ${ed?'':'disabled'}><span>${esc(lb(f.label))}</span></label>`).join('')}</div>`}).join('')}</div></div></div>
  <div class="card"><div class="card-h"><h3>${esc(fe('Actions autorisées par module','Allowed actions per module'))}</h3></div><div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>${esc(fe('Module','Module'))}</th>${ACTS.map(a=>`<th>${esc(lb(ACT_LB[a]))}</th>`).join('')}</tr></thead><tbody>${MODS.map(m=>`<tr><td><b>${esc(lb(m[1]))}</b></td>${ACTS.map(a=>`<td><input type="checkbox" data-pm="${m[0]}|${a}" ${role.perms[m[0]]&&role.perms[m[0]].includes(a)?'checked':''} ${ed?'':'disabled'} aria-label="${esc(lb(m[1])+' — '+lb(ACT_LB[a]))}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <p class="sm muted" style="margin-top:10px">${esc(fe('Les modifications s’appliquent immédiatement et sont tracées dans l’historique. Remise maximale du rôle : ','Changes apply immediately and are logged. Role maximum discount: '))}<b>${role.maxDisc!=null?role.maxDisc:0} %</b></p>`;
};
function curPmRole(){const db=curDB();return db.roles.find(r=>r.id===(S.ctx.pm||{}).role)||db.roles[0]}
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.ft)return;const role=curPmRole();
  if(!guard('settings','edit')||role.system){el.checked=!el.checked;return}
  setFeat(role,el.dataset.ft,el.checked);logAct('Fonctionnalités du rôle « '+lb(role.name)+' » modifiées','settings');renderMain(true)});
ACT['ft-grp']=el=>{const role=curPmRole();if(!guard('settings','edit')||role.system)return;const g=featList().find(x=>x.id===el.dataset.g);if(!g)return;g.items.forEach(f=>setFeat(role,f.id,el.dataset.v==='1'));logAct('Fonctionnalités du rôle « '+lb(role.name)+' » modifiées','settings');renderMain(true)};
ACT['ft-preset']=el=>{const role=curPmRole();if(!guard('settings','edit')||role.system)return;const p=el.dataset.p;
  role.feats=[];
  if(p==='all')featFlat().forEach(f=>setFeat(role,f.id,true));
  else if(p==='cash')['pos','invoice-new','my-day'].forEach(id=>setFeat(role,id,true));
  logAct('Fonctionnalités du rôle « '+lb(role.name)+' » réinitialisées','settings');toast('success',fe('Fonctionnalités mises à jour','Features updated'),lb(role.name));renderMain(true)};
ACT['pm-new']=()=>{if(!guard('settings','create'))return;openForm('roles',null)};
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.pm)return;const [m,a]=el.dataset.pm.split('|');const role=curPmRole();
  if(!guard('settings','edit')||role.system){el.checked=!el.checked;return}
  const arr=role.perms[m]||(role.perms[m]=[]);const i=arr.indexOf(a);
  if(el.checked){if(i<0)arr.push(a);if(a!=='view'&&!arr.includes('view'))arr.push('view')}
  else{if(i>=0)arr.splice(i,1);if(a==='view'){role.perms[m]=[]}}
  logAct('Permissions du rôle « '+lb(role.name)+' » modifiées','settings');toast('success',fe('Permission mise à jour','Permission updated'),lb(role.name));renderMain(true)});
ACT['pm-dup']=el=>{if(!guard('settings','create'))return;const db=curDB(),src=db.roles.find(r=>r.id===el.dataset.id);
  const n={id:uid('role'),name:lb(src.name)+' (copie)',system:false,maxDisc:src.maxDisc||0,perms:cloneV(src.perms),feats:roleFeatIds(src).slice()};db.roles.push(n);S.ctx.pm={role:n.id};
  logAct('Rôle personnalisé créé : '+n.name,'settings');toast('success',fe('Rôle personnalisé créé','Custom role created'),n.name);renderMain(true)};

/* =====================================================================
   Lot 3 : Support KinApp
   Messagerie entre les entreprises et l'équipe de support (5 techniciens
   au plus) : texte, pièces jointes, captures collées, vocaux et appels
   simulés, dossier « pris en charge par … » avec lecture seule et demande
   d'accès pour les autres techniciens. État gardé en mémoire (Front-end).
   ===================================================================== */
const SUP_MAX=5;
const PRES={online:[['En ligne','Online'],'green'],incall:[['En appel','In a call'],'red'],away:[['En pause','Away'],'orange'],offline:[['Hors ligne','Offline'],'gray']};
const isTech=()=>!!(S.user&&S.user.central&&S.user.crole==='support');
const isSupObs=()=>!!(S.user&&S.user.central&&S.user.crole==='super');
const techs=()=>PLATFORM.cusers.filter(u=>u.crole==='support'&&u.status==='active').slice(0,SUP_MAX);
const techName=id=>{const u=userById(id);return u?u.name:'—'};
const firstName=n=>String(n||'').split(' ')[0];
const isoLocal=d=>ymd(d)+'T'+pad2(d.getHours())+':'+pad2(d.getMinutes())+':'+pad2(d.getSeconds());
const nowTs=()=>isoLocal(new Date());
const agoTs=min=>isoLocal(new Date(Date.now()-min*60000));
const tmOf=ts=>String(ts||'').slice(11,16);
function mkBars(seed){const r=mkRng(hashStr(seed)||3);return Array.from({length:30},()=>Math.round(22+r()*78))}
function svgShot(title,line1,line2){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="#F1F5F9"/><rect x="0" y="0" width="640" height="38" fill="#FFFFFF"/><circle cx="20" cy="19" r="6" fill="#DC2626"/><circle cx="40" cy="19" r="6" fill="#F97316"/><circle cx="60" cy="19" r="6" fill="#16A34A"/><text x="90" y="24" font-family="Arial" font-size="13" fill="#64748B">${title}</text><rect x="40" y="70" width="560" height="64" rx="8" fill="#FEE2E2" stroke="#DC2626"/><text x="60" y="108" font-family="Arial" font-size="18" font-weight="bold" fill="#991B1B">${line1}</text><rect x="40" y="160" width="360" height="22" rx="4" fill="#E2E8F0"/><rect x="40" y="196" width="280" height="22" rx="4" fill="#E2E8F0"/><rect x="40" y="232" width="320" height="22" rx="4" fill="#E2E8F0"/><rect x="450" y="300" width="150" height="36" rx="8" fill="#2563EB"/><text x="476" y="323" font-family="Arial" font-size="14" fill="#FFFFFF">${line2}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function supSeed(){
  const C=PLATFORM.companies,mk=(co,uidv,uname,owner,status,msgs,extra)=>Object.assign({id:uid('st'),co,uid:uidv,uname,owner,status,access:[],reqs:[],unread:{co:0,tech:0},msgs},extra||{});
  const m=(from,by,min,o)=>Object.assign({id:uid('sm'),from,by,ts:agoTs(min)},o);
  const T=[];
  const t1=mk('c1','u1','Patrick Mbuyi','u81','open',[
   m('co','Patrick Mbuyi',95,{text:'Bonjour, la facture ne se crée plus : un message dit « stock insuffisant » alors que j’ai du stock.'}),
   m('co','Patrick Mbuyi',94,{text:'Voici la capture.',files:[{name:'erreur-stock.png',size:18400,type:'image/svg+xml',data:svgShot('KinApp · Nouvelle facture','Stock insuffisant : Sac de riz 25 kg','Émettre')}]}),
   m('sys','',81,{text:'Constant Kabeya a pris en charge votre demande.'}),
   m('tech','Constant Kabeya',80,{byId:'u81',text:'Bonjour Patrick, je regarde. Quel produit est concerné ?'}),
   m('co','Patrick Mbuyi',70,{text:'Le sac de riz 25 kg.'}),
   m('tech','Constant Kabeya',20,{byId:'u81',text:'J’ai trouvé : le dépôt choisi sur la facture était vide. Essayez avec le dépôt principal et dites-moi si c’est réglé.'})]);
  t1.unread.co=1;T.push(t1);
  const c2=C[1]||C[0],t2=mk(c2.id,'ux2','Marie Kabongo',null,'open',[
   m('co','Marie Kabongo',42,{text:'Bonjour, je n’arrive pas à ouvrir la caisse ce matin.'}),
   m('co','Marie Kabongo',41,{kind:'voice',dur:18,bars:mkBars('v2')}),
   m('co','Marie Kabongo',40,{text:'Je vous ai laissé un message vocal.'})]);
  t2.unread.tech=3;T.push(t2);
  const c3=C[3]||C[0],t3=mk(c3.id,'ux3','Joseph Ilunga','u82','open',[
   m('co','Joseph Ilunga',240,{text:'Comment ajouter un nouveau dépôt pour le stock ?'}),
   m('sys','',230,{text:'Grâce Mukendi a pris en charge votre demande.'}),
   m('tech','Grâce Mukendi',225,{byId:'u82',text:'Bonjour Joseph. Allez dans Stocks › Dépôts, puis « Nouveau ». Voulez-vous que je vous guide par téléphone ?'}),
   m('co','Joseph Ilunga',200,{text:'Oui, je veux bien, merci.'})]);
  t3.unread.tech=1;T.push(t3);
  const c4=C[4]||C[0],t4=mk(c4.id,'ux4','Sarah Mbala',null,'resolved',[
   m('co','Sarah Mbala',2900,{text:'Mon abonnement est-il bien renouvelé ?'}),
   m('tech','Esther Bokolo',2880,{byId:'u84',text:'Oui, votre paiement a été validé hier. Bonne journée !'}),
   m('sys','',2870,{text:'Demande marquée comme résolue par Esther Bokolo.'})]);
  T.push(t4);
  const c5=C[2]||C[0];
  return {pres:{u8:'offline',u81:'online',u82:'online',u83:'incall',u84:'away'},threads:T,
   calls:[{id:'call_seed',co:c5.id,uid:'ux5',uname:'Rachel Nsimba',status:'active',ts:Date.now()-190000,start:Date.now()-185000,tech:'u83',seed:true,declined:[]}]};
}
const SUPS=()=>PLATFORM.support||(PLATFORM.support=supSeed());
const presOf=id=>SUPS().pres[id]||'offline';
const connectedTechs=()=>techs().filter(t=>['online','incall'].includes(presOf(t.id)));
const freeTechs=()=>techs().filter(t=>presOf(t.id)==='online');
function supThread(co,uidv,uname,create){
  const T=SUPS();let t=T.threads.find(x=>x.co===co&&x.uid===uidv);
  if(!t&&create){t={id:uid('st'),co,uid:uidv,uname,owner:null,status:'open',access:[],reqs:[],unread:{co:0,tech:0},msgs:[]};T.threads.unshift(t)}
  return t;
}
function supPush(t,msg){
  msg=Object.assign({id:uid('sm'),ts:nowTs()},msg);t.msgs.push(msg);
  if(msg.from==='co')t.unread.tech++;else if(msg.from==='tech')t.unread.co++;
  return msg;
}
const supSys=(t,text,internal)=>supPush(t,{from:'sys',by:'',text,internal:!!internal});
const lastVisible=(t,side)=>{for(let i=t.msgs.length-1;i>=0;i--){const x=t.msgs[i];if(side==='co'&&x.internal)continue;return x}return null};
const msgPreview=x=>!x?'':x.kind==='voice'?lb(['Message vocal','Voice message'])+' ('+x.dur+' s)':x.kind==='call'?x.text:(x.text||(x.files&&x.files.length?lb(['Pièce jointe : ','Attachment: '])+x.files[0].name:''));
function supUnreadCo(){if(!S.user||S.user.central||S.user.agent)return 0;const t=supThread(S.companyId,S.user.id,S.user.name,false);return t?t.unread.co:0}
function supUnreadTech(){if(!isTech()&&!isSupObs())return 0;return SUPS().threads.reduce((n,t)=>n+(t.unread.tech>0?1:0),0)}
const canWriteT=t=>isTech()&&t.status!=='resolved'&&(!t.owner||t.owner===S.user.id||t.access.includes(S.user.id));
const myCall=()=>{const c=SUPS().calls;if(!S.user)return null;
  if(isTech())return c.find(x=>x.status==='active'&&x.tech===S.user.id)||null;
  if(!S.user.central)return c.find(x=>x.uid===S.user.id&&x.co===S.companyId&&['ringing','active'].includes(x.status))||null;return null};
const callMins=ms=>{const s=Math.floor(ms/1000);return pad2(Math.floor(s/60))+':'+pad2(s%60)};
const supCtx=()=>S.ctx.sup||(S.ctx.sup={draft:'',pending:[],open:null,filter:'all',q:''});

/* ---------- Messages : rendu ---------- */
function filesHtml(files){
  return (files||[]).map(f=>/^image\//.test(f.type)?`<button class="sup-img" data-act="sup-img" data-m="${esc(f.name)}" aria-label="${esc(f.name)}"><img src="${f.data}" alt="${esc(f.name)}" loading="lazy"></button>`:/^audio\//.test(f.type)?`<div class="sup-aud"><div class="xs">${esc(f.name)}</div><audio controls preload="none" src="${f.data}"></audio></div>`:`<div class="sup-file">${ic('file','s')}<span class="sup-fn">${esc(f.name)}</span><span class="xs muted">${esc(fileSize(f.size))}</span></div>`).join('');
}
const fileSize=n=>n>1048576?(n/1048576).toFixed(1)+' Mo':Math.max(1,Math.round(n/1024))+' Ko';
function voiceHtml(m){
  const p=(S.ctx.sup&&S.ctx.sup.play&&S.ctx.sup.play.id===m.id)?S.ctx.sup.play:null;const pct=p?Math.min(100,Math.round((Date.now()-p.t0)/10/m.dur)):0;
  return `<div class="sup-voice"><button class="iconbtn sm" data-act="sup-play" data-m="${m.id}" aria-label="${esc(lb(['Écouter','Play']))}">${ic(p?'pause':'play','s')}</button><div class="sup-bars" data-vp="${m.id}" style="--p:${pct}%">${(m.bars||[]).map((h,i)=>`<i style="height:${h}%" class="${i/(m.bars.length)*100<pct?'on':''}"></i>`).join('')}</div><span class="xs tnum">${m.dur} s</span></div><div class="xs muted" style="margin-top:2px">${esc(lb(['Lecture simulée','Simulated playback']))}</div>`;
}
function msgsHtml(t,side){
  let day='',out='';
  t.msgs.forEach(m=>{
    if(side==='co'&&m.internal)return;
    const d=String(m.ts).slice(0,10);if(d!==day){day=d;out+=`<div class="sup-day"><span>${esc(d===today()?lb(['Aujourd’hui','Today']):fmtDate(d))}</span></div>`}
    if(m.from==='sys'){out+=`<div class="sup-sys ${m.internal?'int':''}">${m.internal?ic('lock','s')+' ':''}${esc(m.text)}<span class="xs muted"> · ${tmOf(m.ts)}</span></div>`;return}
    const own=side==='co'?m.from==='co':(m.from==='tech');
    const mine=side==='tech'&&m.byId===S.user.id;
    const body=m.kind==='voice'?voiceHtml(m):`${m.text?`<div class="sup-txt">${esc(m.text).replace(/\n/g,'<br>')}</div>`:''}${filesHtml(m.files)}`;
    out+=`<div class="sup-row ${own?'own':''}"><div class="sup-bub ${own?'own':''} ${m.from==='tech'?'tech':''}"><div class="sup-by">${esc(m.from==='co'?(side==='co'?lb(['Vous','You']):m.by):(side==='co'?m.by+' · KinApp':(mine?lb(['Vous','You']):m.by)))}</div>${body}<div class="sup-tm xs">${tmOf(m.ts)}</div></div></div>`;
  });
  return out||`<p class="muted sm" style="text-align:center;margin:24px 0">${esc(lb(['Aucun message pour le moment.','No message yet.']))}</p>`;
}
function composerHtml(t,ro,roText){
  const sp=supCtx();const rec=sp.rec;
  if(ro)return `<div class="sup-ro">${ic('lock','s')} ${roText}</div>`;
  const pend=(sp.pending||[]).map((f,i)=>`<span class="sup-pend">${/^image\//.test(f.type)?`<img src="${f.data}" alt="">`:ic('file','s')}<span class="sup-fn">${esc(f.name)}</span><button class="iconbtn sm" data-act="sup-unpend" data-i="${i}" aria-label="${esc(lb(['Retirer','Remove']))}">${ic('x','s')}</button></span>`).join('');
  if(rec)return `<div class="sup-comp"><div class="sup-rec"><span class="rec-dot"></span><b class="tnum" data-rec>${callMins(Date.now()-rec.t0)}</b><span class="sup-bars live"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="sp"></span><button class="btn" data-act="sup-rec-cancel">${esc(lb(['Annuler','Cancel']))}</button><button class="btn pri" data-act="sup-rec-send">${ic('send','s')} ${esc(lb(['Envoyer le vocal','Send voice']))}</button></div><div class="xs muted">${esc(lb(['Enregistrement simulé : le micro sera réel avec le Back-end.','Simulated recording: the microphone will be real with the Back-end.']))}</div></div>`;
  return `<div class="sup-comp">${pend?`<div class="sup-pends">${pend}</div>`:''}<div class="sup-cbar"><label class="iconbtn" for="sup-file" role="button" aria-label="${esc(lb(['Joindre un fichier','Attach a file']))}" title="${esc(lb(['Joindre un fichier ou une capture','Attach a file or screenshot']))}">${ic('paperclip')}</label><input id="sup-file" type="file" multiple hidden><textarea id="sup-ta" class="inp sup-ta" rows="1" placeholder="${esc(lb(['Votre message… (Ctrl+V pour coller une capture)','Your message… (Ctrl+V to paste a screenshot)']))}">${esc(sp.draft||'')}</textarea><button class="iconbtn" data-act="sup-rec" aria-label="${esc(lb(['Message vocal','Voice message']))}" title="${esc(lb(['Message vocal','Voice message']))}">${ic('mic')}</button><button class="btn pri" data-act="sup-send" aria-label="${esc(lb(['Envoyer','Send']))}">${ic('send','s')}<span class="hide-s"> ${esc(lb(['Envoyer','Send']))}</span></button></div></div>`;
}
const scrollChat=()=>setTimeout(()=>{const e=document.getElementById('sup-msgs');if(e)e.scrollTop=e.scrollHeight},30);
function presChip(id,self){const p=presOf(id);return `<span class="sup-tech"><span class="avatar xs">${esc(initials(techName(id)))}<i class="pdot ${PRES[p][1]}"></i></span><span class="sm"><b>${esc(firstName(techName(id)))}</b>${self?' <span class="bd blue">'+esc(lb(['Vous','You']))+'</span>':''}<span class="xs muted" style="display:block">${esc(lb(PRES[p][0]))}</span></span></span>`}

/* ---------- Côté entreprise ---------- */
VIEWS.support=()=>{
  const u=S.user,sp=supCtx();const t=supThread(S.companyId,u.id,u.name,false);const conn=connectedTechs(),free=freeTechs();
  if(t&&t.unread.co)t.unread.co=0;
  const own=t&&t.owner?techName(t.owner):'';
  const stChip=!t||!t.msgs.length?badge('gray',lb(['Nouvelle conversation','New conversation'])):t.status==='resolved'?badge('gray',lb(['Résolu','Resolved'])):own?badge('blue',lb(['Pris en charge par ','Handled by '])+own):badge('orange',lb(['En attente d’un technicien','Waiting for a technician']));
  const call=myCall();
  const callBtn=call?`<button class="btn" disabled>${ic('phone','s')} ${esc(lb(['Appel en cours','Call in progress']))}</button>`:conn.length?`<button class="btn pri" data-act="sup-call">${ic('phone','s')} ${esc(lb(['Appeler le support','Call support']))}</button>`:`<button class="btn" disabled title="${esc(lb(['Aucun technicien connecté','No technician connected']))}">${ic('phone','s')} ${esc(lb(['Appeler le support','Call support']))}</button>`;
  const hint=conn.length?(free.length?lb([conn.length+' technicien(s) connecté(s) : vous pouvez les appeler.',conn.length+' technician(s) online: you can call them.']):lb(['Les techniciens connectés sont en communication : votre appel sonnera dès qu’un technicien est libre.','Online technicians are in a call: your call will ring as soon as one is free.'])):lb(['Aucun technicien n’est connecté. Écrivez-nous : nous répondrons dès que possible.','No technician is online. Write to us: we will answer as soon as possible.']);
  return pageHead(['Aide','Help'],['Support KinApp','KinApp support'],['Écrivez à l’équipe KinApp depuis l’application : texte, capture d’écran, pièce jointe, message vocal ou appel.','Write to the KinApp team from the app: text, screenshot, attachment, voice message or call.'],callBtn)+
  `<div class="card" style="margin-bottom:12px"><div class="card-b row" style="gap:10px;align-items:center"><span class="dot-on ${conn.length?'on':''}"></span><span class="sm">${esc(hint)}</span><span class="sp"></span>${stChip}</div></div>
  <div class="card sup-chat"><div class="sup-msgs" id="sup-msgs" tabindex="0" aria-live="polite">${msgsHtml(t||{msgs:[]},'co')}</div>${composerHtml(t,false)}</div>
  ${MODE==='app'&&!LIVE?supSimCard(t):''}${LIVE?'':`<p class="xs muted" style="margin-top:8px">${ic('info','s')} ${esc(lb(MODE==='app'?['Démonstration : cette page est séparée de l’administration KinApp. Les réponses des techniciens sont simulées avec les boutons ci-dessus ; la liaison réelle entre les deux pages viendra avec le Back-end.','Demo: this page is separate from KinApp administration. Technician replies are simulated with the buttons above; the real link between the two pages comes with the Back-end.']:['Démonstration : tout reste dans cette session. Pour répondre en tant que technicien, déconnectez-vous et ouvrez l’espace « Administration KinApp » (Constant, Grâce ou Merveille).','Demo: everything stays in this session. To answer as a technician, sign out and open the “KinApp administration” space (Constant, Grâce or Merveille).']))}</p>`}`;
};
AFTER.support=()=>{scrollChat()};

/* ---------- Saisie : brouillon, fichiers, collage, Entrée ---------- */
document.addEventListener('input',e=>{if(e.target&&e.target.id==='sup-ta'){supCtx().draft=e.target.value;e.target.style.height='auto';e.target.style.height=Math.min(140,e.target.scrollHeight)+'px'}});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='sup-ta'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ACT['sup-send']()}});
function supAddFiles(list){
  const sp=supCtx();sp.pending=sp.pending||[];
  [...list].forEach(f=>{
    if(sp.pending.length+(sp.reading||0)>=5){toast('error',lb(['Trop de fichiers','Too many files']),lb(['5 pièces jointes au maximum par message.','At most 5 attachments per message.']));return}
    if(f.size>3*1048576){toast('error',lb(['Fichier trop lourd','File too large']),f.name+' · '+lb(['3 Mo au maximum.','3 MB at most.']));return}
    sp.reading=(sp.reading||0)+1;const r=new FileReader();r.onerror=()=>{sp.reading=Math.max(0,(sp.reading||0)-1)};r.onload=()=>{sp.reading=Math.max(0,(sp.reading||0)-1);const nm=(f.name&&f.name!=='image.png')?f.name:lb(['capture-ecran-','screenshot-'])+secTxt(realSec()).replace(/:/g,'')+'.png';sp.pending.push({name:nm,size:f.size,type:f.type||'application/octet-stream',data:r.result});renderMain(true)};r.readAsDataURL(f)});
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='sup-file'){supAddFiles(e.target.files);e.target.value=''}});
document.addEventListener('paste',e=>{
  if(!document.getElementById('sup-ta'))return;const items=(e.clipboardData&&e.clipboardData.files)||[];const imgs=[...items].filter(f=>/^image\//.test(f.type));
  if(imgs.length){e.preventDefault();supAddFiles(imgs);toast('success',lb(['Capture ajoutée','Screenshot added']),lb(['Elle sera envoyée avec votre message.','It will be sent with your message.']))}
});
ACT['sup-unpend']=el=>{const sp=supCtx();sp.pending.splice(+el.dataset.i,1);renderMain(true)};
ACT['sup-img']=el=>{const t=currentThread();if(!t)return;let f=null;t.msgs.forEach(m=>(m.files||[]).forEach(x=>{if(x.name===el.dataset.m&&!f)f=x}));if(!f)return;
  openCustom({title:[f.name,f.name],size:'l',body:()=>`<div style="text-align:center"><img src="${f.data}" alt="${esc(f.name)}" style="max-width:100%;max-height:70vh;border-radius:8px"></div>`,foot:()=>`<button class="btn" data-act="m-close">${esc(lb(['Fermer','Close']))}</button>`})};
function currentThread(){
  const sp=supCtx();
  if(S.user.central)return SUPS().threads.find(x=>x.id===sp.open)||null;
  return supThread(S.companyId,S.user.id,S.user.name,false);
}
/* envoi */
ACT['sup-send']=()=>{
  const sp=supCtx(),ta=document.getElementById('sup-ta');const text=(ta?ta.value:sp.draft||'').trim();const files=(sp.pending||[]).slice();
  if(!text&&!files.length)return;
  let t,msg;
  if(S.user.central){t=currentThread();if(!t||!canWriteT(t)){toast('error',lb(['Lecture seule','Read-only']),lb(['Ce dossier est pris en charge par un autre technicien.','This conversation is handled by another technician.']));return}
    if(!t.owner){t.owner=S.user.id;supSys(t,lb([S.user.name+' a pris en charge votre demande.',S.user.name+' is now handling your request.']));supSys(t,S.user.name+' · '+lb(['dossier pris en charge en répondant','conversation claimed by replying']),true)}
    msg={from:'tech',by:S.user.name,byId:S.user.id,text,files}}
  else{t=supThread(S.companyId,S.user.id,S.user.name,true);
    if(t.status==='resolved'){t.status='open';supSys(t,lb(['Conversation rouverte par le client.','Conversation reopened by the customer.']),true)}
    msg={from:'co',by:S.user.name,text,files}}
  supPush(t,msg);sp.draft='';sp.pending=[];renderMain(true);scrollChat();
  setTimeout(()=>{const n=document.getElementById('sup-ta');if(n)n.focus()},60);
};
/* vocal simulé */
ACT['sup-rec']=()=>{supCtx().rec={t0:Date.now()};renderMain(true)};
ACT['sup-rec-cancel']=()=>{supCtx().rec=null;renderMain(true)};
ACT['sup-rec-send']=()=>{
  const sp=supCtx(),r=sp.rec;if(!r)return;const dur=Math.max(1,Math.round((Date.now()-r.t0)/1000));sp.rec=null;let t;
  if(S.user.central){t=currentThread();if(!t||!canWriteT(t)){renderMain(true);return}if(!t.owner){t.owner=S.user.id;supSys(t,lb([S.user.name+' a pris en charge votre demande.',S.user.name+' is now handling your request.']))}
    supPush(t,{from:'tech',by:S.user.name,byId:S.user.id,kind:'voice',dur,bars:mkBars(uid('v'))})}
  else{t=supThread(S.companyId,S.user.id,S.user.name,true);if(t.status==='resolved'){t.status='open'}supPush(t,{from:'co',by:S.user.name,kind:'voice',dur,bars:mkBars(uid('v'))})}
  toast('success',lb(['Message vocal envoyé','Voice message sent']),dur+' s');renderMain(true);scrollChat();
};
ACT['sup-play']=el=>{const sp=supCtx();const id=el.dataset.m;if(sp.play&&sp.play.id===id){sp.play=null}else{const t=currentThread();let m=null;if(t)m=t.msgs.find(x=>x.id===id);if(m)sp.play={id,t0:Date.now(),dur:m.dur}}renderMain(true)};

/* ---------- Appels simulés ---------- */
function callEndMsg(c,why){
  const t=supThread(c.co,c.uid,c.uname,false);if(!t)return;
  const dur=c.start?callMins((c.end||Date.now())-c.start):'';
  const txt=why==='missed'?lb(['Appel manqué : aucun technicien n’a répondu.','Missed call: no technician answered.']):why==='cancelled'?lb(['Appel annulé avant réponse.','Call cancelled before it was answered.']):lb(['Appel terminé · durée '+dur+(c.tech?' · avec '+techName(c.tech):''),'Call ended · duration '+dur+(c.tech?' · with '+techName(c.tech):'')]);
  supPush(t,{from:'sys',by:'',text:'📞 '+txt});if(why==='missed'||why==='cancelled'){t.unread.tech++}
}
function callFinish(c,status){
  if(!['ringing','active'].includes(c.status))return;
  const wasActive=c.status==='active';c.status=status==='ended'?'ended':status;c.end=Date.now();
  if(c.tech&&presOf(c.tech)==='incall')SUPS().pres[c.tech]='online';
  callEndMsg(c,status==='ended'&&wasActive?'ended':status==='ended'?'cancelled':status);
}
ACT['sup-call']=()=>{
  if(S.user.central||S.user.agent)return;if(myCall())return;
  if(!connectedTechs().length){toast('error',lb(['Aucun technicien connecté','No technician online']),lb(['Écrivez un message : nous répondrons dès que possible.','Write a message: we will answer as soon as possible.']));return}
  const t=supThread(S.companyId,S.user.id,S.user.name,true);
  SUPS().calls.unshift({id:uid('call'),co:S.companyId,uid:S.user.id,uname:S.user.name,status:'ringing',ts:Date.now(),tech:null,declined:[]});
  supPush(t,{from:'sys',by:'',text:'📞 '+lb(['Appel au support lancé.','Support call started.'])});
  renderCallBar();renderMain(true);
};
ACT['sup-call-end']=el=>{const c=SUPS().calls.find(x=>x.id===el.dataset.id);if(!c)return;
  callFinish(c,'ended');renderCallBar();renderMain(true);if(isTech())toast('info',lb(['Appel terminé','Call ended']),c.uname)};
function callAccept(c,techId){
  c.status='active';c.start=Date.now();c.tech=techId;SUPS().pres[techId]='incall';
  const t=supThread(c.co,c.uid,c.uname,true);
  if(!t.owner){t.owner=techId;supSys(t,lb([techName(techId)+' a pris en charge votre demande.',techName(techId)+' is now handling your request.']))}
  supPush(t,{from:'sys',by:'',text:'📞 '+lb([techName(techId)+' a décroché.',techName(techId)+' picked up.'])});
}
ACT['sup-call-accept']=el=>{const c=SUPS().calls.find(x=>x.id===el.dataset.id);if(!c||c.status!=='ringing'){toast('info',lb(['Appel déjà pris','Call already taken']),'');renderCallBar();return}
  if(!isTech())return;if(myCall()){toast('error',lb(['Déjà en communication','Already in a call']),'');return}
  callAccept(c,S.user.id);renderCallBar();renderMain(true)};
ACT['sup-call-decline']=el=>{const c=SUPS().calls.find(x=>x.id===el.dataset.id);if(!c)return;c.declined.push(S.user.id);renderCallBar()};
ACT['sup-sim-pick']=()=>{ /* démo côté entreprise : un technicien libre décroche */
  const c=myCall();if(!c||c.status!=='ringing')return;const f=freeTechs()[0];
  if(!f){toast('info',lb(['Aucun technicien libre','No free technician']),lb(['Les techniciens connectés sont en communication.','Online technicians are in a call.']));return}
  callAccept(c,f.id);toast('success',lb(['Un technicien a décroché','A technician picked up']),f.name);renderCallBar();renderMain(true)};
function renderCallBar(){
  let root=document.getElementById('call-root');if(!root){root=document.createElement('div');root.id='call-root';document.body.appendChild(root)}
  if(!S.user||S.stage!=='app'||S.user.agent){root.innerHTML='';root.dataset.sig='';return}
  const mine=myCall();let html='';
  const row=(cls,icn,title,sub,btns,timer)=>`<div class="callbar ${cls}" role="status"><span class="call-ic">${icn}</span><div class="call-tx"><b>${title}</b><span class="xs">${sub}${timer?` · <span class="tnum" data-ct="${timer}">${callMins(Date.now()-(SUPS().calls.find(x=>x.id===timer)||{}).start)}</span>`:''}</span></div><div class="row" style="flex-wrap:nowrap;gap:6px">${btns}</div></div>`;
  if(S.user.central){
    if(!isTech())return void(root.innerHTML='');
    if(mine)html=row('act',ic('phone','s'),esc(lb(['En communication','In a call']))+' · '+esc(mine.uname),esc(coName(mine.co)),`<button class="btn danger" data-act="sup-call-end" data-id="${mine.id}">${ic('phone','s')} ${esc(lb(['Raccrocher','Hang up']))}</button>`,mine.id);
    else if(presOf(S.user.id)==='online'){const r=SUPS().calls.filter(x=>x.status==='ringing'&&!x.declined.includes(S.user.id));
      if(r.length){const c=r[0],th=supThread(c.co,c.uid,c.uname,false);const own=th&&th.owner?lb(['Dossier pris en charge par ','Handled by '])+techName(th.owner):lb(['Dossier libre','Unassigned']);
        html=row('ring',ic('phone','s'),esc(lb(['Appel entrant','Incoming call']))+' · '+esc(c.uname),esc(coName(c.co))+' · '+esc(own)+(r.length>1?' · +'+(r.length-1):''),`<button class="btn pri" data-act="sup-call-accept" data-id="${c.id}">${esc(lb(['Décrocher','Answer']))}</button><button class="btn" data-act="sup-call-decline" data-id="${c.id}">${esc(lb(['Ignorer','Ignore']))}</button>`)}}
  }else if(mine){
    if(mine.status==='ringing')html=row('ring',ic('phone','s'),esc(lb(['Appel au support en cours…','Calling support…'])),esc(lb(['En attente d’un technicien','Waiting for a technician'])),`<button class="btn" data-act="sup-sim-pick" title="${esc(lb(['Aide de démonstration','Demo helper']))}">${esc(lb(['Démo : un technicien décroche','Demo: a technician picks up']))}</button><button class="btn danger" data-act="sup-call-end" data-id="${mine.id}">${esc(lb(['Annuler','Cancel']))}</button>`);
    else html=row('act',ic('phone','s'),esc(lb(['En communication avec ','In a call with ']))+esc(techName(mine.tech)),esc(lb(['Support KinApp · voix simulée','KinApp support · simulated voice'])),`<button class="btn danger" data-act="sup-call-end" data-id="${mine.id}">${ic('phone','s')} ${esc(lb(['Raccrocher','Hang up']))}</button>`,mine.id)}
  if(root.dataset.sig!==html){root.dataset.sig=html;root.innerHTML=html}
}
function supTick(){
  if(!S.user)return;const T=SUPS();
  T.calls.forEach(c=>{if(c.status==='ringing'&&Date.now()-c.ts>90000)callFinish(c,'missed')});
  if(S.stage==='app'){renderCallBar();
    document.querySelectorAll('[data-ct]').forEach(el=>{const c=T.calls.find(x=>x.id===el.dataset.ct);if(c&&c.start)el.textContent=callMins(Date.now()-c.start)});
    const sp=S.ctx.sup;if(sp){document.querySelectorAll('[data-rec]').forEach(el=>{if(sp.rec)el.textContent=callMins(Date.now()-sp.rec.t0)});
      if(sp.play){const p=sp.play,pct=Math.min(100,(Date.now()-p.t0)/10/p.dur);const b=document.querySelector('[data-vp="'+p.id+'"]');if(b){b.querySelectorAll('i').forEach((i,k,a)=>i.classList.toggle('on',k/a.length*100<pct))}if(pct>=100){sp.play=null;renderMain(true)}}}
    const n=S.user.central?supUnreadTech():supUnreadCo();if(S.supBadge!==n){S.supBadge=n;renderTopbar()}}
}
setInterval(()=>{try{supTick()}catch(e){}},1000);
function supOnLogin(acc){if(acc.central&&acc.crole==='support'){const T=SUPS();if(T.pres[acc.id]!=='incall')T.pres[acc.id]='online'}S.supBadge=null}
function supOnLogout(){
  if(!S.user||!PLATFORM.support)return;const T=SUPS();
  T.calls.forEach(c=>{if(S.user.central){if(c.status==='active'&&c.tech===S.user.id)callFinish(c,'ended')}else if(c.uid===S.user.id&&c.co===S.companyId&&['ringing','active'].includes(c.status))callFinish(c,c.status==='ringing'?'cancelled':'ended')});
  if(isTech())T.pres[S.user.id]='offline';
}

/* ---------- Côté technicien : boîte de réception ---------- */
const supFilters=()=>[['all',['Tous','All']],['free',['Libres','Free']],['mine',['Les miens','Mine']],['others',['Pris par d’autres','Handled by others']],['done',['Résolus','Resolved']]];
function threadMatches(t,f,q){
  const me=S.user.id;
  if(f==='free'&&!(t.status!=='resolved'&&!t.owner))return false;
  if(f==='mine'&&!(t.status!=='resolved'&&(t.owner===me||t.access.includes(me))))return false;
  if(f==='others'&&!(t.status!=='resolved'&&t.owner&&t.owner!==me&&!t.access.includes(me)))return false;
  if(f==='done'&&t.status!=='resolved')return false;
  if(f==='all'&&false)return false;
  if(q){const h=normTxt(coName(t.co)+' '+t.uname+' '+t.msgs.map(m=>m.text||'').join(' '));if(!h.includes(normTxt(q)))return false}
  return true;
}
const threadTs=t=>t.msgs.length?t.msgs[t.msgs.length-1].ts:'';
function ownerChip(t){
  if(t.status==='resolved')return badge('gray',lb(['Résolu','Resolved']));
  if(!t.owner)return badge('green',lb(['Libre','Free']));
  const me=S.user.id;
  if(t.owner===me)return badge('blue',lb(['Pris par vous','Handled by you']));
  if(t.access.includes(me))return badge('blue',lb(['Accès accordé','Access granted']));
  return `<span class="bd orange">${ic('lock','s')} ${esc(firstName(techName(t.owner)))}</span>`;
}
function threadPaneHtml(t){
  const me=S.user.id,mineT=t.owner===me,hasAcc=t.access.includes(me),write=canWriteT(t);
  const other=t.owner&&!mineT&&!hasAcc;const myReq=t.reqs.find(r=>r.by===me&&r.state==='pending');const pending=t.reqs.filter(r=>r.state==='pending');
  let acts='';
  if(isTech()){
    if(t.status==='resolved')acts=`<button class="btn" data-act="sup-reopen" data-id="${t.id}">${esc(lb(['Rouvrir','Reopen']))}</button>`;
    else if(!t.owner)acts=`<button class="btn pri" data-act="sup-take" data-id="${t.id}">${ic('user','s')} ${esc(lb(['Prendre en charge','Take charge']))}</button>`;
    else if(mineT)acts=`<button class="btn" data-act="sup-release" data-id="${t.id}">${esc(lb(['Libérer','Release']))}</button><button class="btn" data-act="sup-resolve" data-id="${t.id}">${ic('okc','s')} ${esc(lb(['Marquer résolu','Mark resolved']))}</button>`;
    else if(hasAcc)acts=`<button class="btn" data-act="sup-resolve" data-id="${t.id}">${ic('okc','s')} ${esc(lb(['Marquer résolu','Mark resolved']))}</button>`;
    else acts=myReq?`<button class="btn" disabled>${esc(lb(['Demande envoyée à ','Request sent to ']))}${esc(firstName(techName(t.owner)))}</button>`:`<button class="btn" data-act="sup-req" data-id="${t.id}">${ic('key','s')} ${esc(lb(['Demander l’accès à ','Ask access from ']))}${esc(firstName(techName(t.owner)))}</button>`;
  }
  const banner=other?`<div class="alert warn" style="margin:0 0 0">${ic('lock','s')}<div><b>${esc(lb(['Pris en charge par ','Handled by ']))}${esc(techName(t.owner))}</b><div class="xs">${esc(lb(['Vous voyez la conversation en lecture seule. Vous pouvez demander l’accès pour éclaircir un malentendu avec le client.','You see this conversation read-only. You can ask for access to clear up a misunderstanding with the customer.']))}</div></div></div>`:
    (hasAcc?`<div class="alert info" style="margin:0">${ic('key','s')}<div>${esc(lb(['Accès accordé par ','Access granted by ']))}<b>${esc(techName(t.owner))}</b></div></div>`:'');
  const reqs=mineT&&pending.length?pending.map(r=>`<div class="alert info" style="margin:0">${ic('key','s')}<div style="flex:1"><b>${esc(techName(r.by))}</b> ${esc(lb(['demande l’accès à cette conversation.','asks for access to this conversation.']))}</div><div class="row" style="flex-wrap:nowrap"><button class="btn pri" data-act="sup-grant" data-id="${t.id}" data-r="${r.id}">${esc(lb(['Accorder','Grant']))}</button><button class="btn" data-act="sup-deny" data-id="${t.id}" data-r="${r.id}">${esc(lb(['Refuser','Deny']))}</button></div></div>`).join(''):'';
  const revoke=mineT&&t.access.length?`<div class="xs muted">${esc(lb(['Accès partagé avec : ','Shared with: ']))}${t.access.map(a=>`<b>${esc(firstName(techName(a)))}</b> <button class="lnk" data-act="sup-revoke" data-id="${t.id}" data-a="${a}" style="border:0;background:none;color:var(--brand-text);padding:0">${esc(lb(['retirer','remove']))}</button>`).join(' · ')}</div>`:'';
  const roText=!isTech()?esc(lb(['Superviseur : lecture seule. Seuls les techniciens du support répondent aux clients.','Supervisor: read-only. Only support technicians reply to customers.'])):t.status==='resolved'?esc(lb(['Conversation résolue. Rouvrez-la pour répondre.','Conversation resolved. Reopen it to reply.'])):esc(lb(['Lecture seule : dossier pris en charge par ','Read-only: handled by ']))+esc(techName(t.owner));
  return `<div class="sup-ph"><button class="iconbtn sup-back" data-act="sup-back" aria-label="${esc(lb(['Retour','Back']))}">${ic('left')}</button><span class="avatar">${esc(initials(coName(t.co)))}</span><div style="min-width:0;flex:1"><b class="sup-ell">${esc(coName(t.co))}</b><div class="xs muted sup-ell">${esc(t.uname)}</div></div>${ownerChip(t)}</div>
  <div class="sup-ctl">${acts?`<div class="row" style="gap:8px">${acts}</div>`:''}${banner}${reqs}${revoke}</div>
  <div class="sup-msgs" id="sup-msgs" tabindex="0">${msgsHtml(t,'tech')}</div>${composerHtml(t,!write,roText)}`;
}
VIEWS['sup-inbox']=()=>{
  const sp=supCtx(),T=SUPS(),me=S.user.id,tech=isTech();
  if(!sp.filter)sp.filter='all';
  const list=T.threads.filter(t=>threadMatches(t,sp.filter,sp.q||'')).sort((a,b)=>threadTs(b).localeCompare(threadTs(a)));
  const cur=T.threads.find(t=>t.id===sp.open)||null;if(cur&&cur.unread.tech)cur.unread.tech=0;
  const cnt=f=>T.threads.filter(t=>threadMatches(t,f,'')).length;
  const team=techs().map(x=>presChip(x.id,x.id===me)).join('');
  const myp=presOf(me);
  const mine=tech?`<div class="row" style="gap:6px"><span class="xs muted">${esc(lb(['Ma disponibilité :','My availability:']))}</span>${['online','away','offline'].map(p=>`<button class="chip ${myp===p?'on':''}" data-act="sup-pres" data-p="${p}" ${myp==='incall'?'disabled':''}>${esc(lb(PRES[p][0]))}</button>`).join('')}${myp==='incall'?`<span class="bd red">${esc(lb(['En appel','In a call']))}</span>`:''}</div>`:`<div class="xs muted">${ic('eye','s')} ${esc(lb(['Vous consultez la messagerie en tant que superviseur.','You are viewing the inbox as a supervisor.']))}</div>`;
  const items=list.map(t=>{const x=lastVisible(t,'tech');const pr=t.reqs.some(r=>r.state==='pending'&&t.owner===me);return `<button class="sup-it ${t.id===sp.open?'on':''}" data-act="sup-open" data-id="${t.id}"><span class="avatar">${esc(initials(coName(t.co)))}</span><span class="sup-itb"><span class="row" style="gap:6px;flex-wrap:nowrap"><b class="sup-ell" style="flex:1">${esc(coName(t.co))}</b><span class="xs muted">${tmOf(threadTs(t))}</span></span><span class="xs muted sup-ell" style="display:block">${esc(t.uname)} · ${esc(msgPreview(x))}</span><span class="row" style="gap:4px;margin-top:3px">${ownerChip(t)}${t.unread.tech?`<span class="bd blue">${t.unread.tech} ${esc(lb(['non lu(s)','unread']))}</span>`:''}${pr?`<span class="bd orange">${esc(lb(['Accès demandé','Access requested']))}</span>`:''}</span></span></button>`}).join('')||`<p class="muted sm" style="padding:14px;margin:0">${esc(lb(T.threads.length?['Aucune conversation dans ce filtre.','No conversation in this filter.']:['Aucune conversation.','No conversation.']))}</p>`;
  const demo=tech&&!LIVE?`<details class="card" style="margin-top:12px"><summary class="card-h" style="cursor:pointer"><h3 style="margin:0">${esc(lb(['Démonstration : simuler les autres personnes','Demo: simulate the other people']))}</h3></summary><div class="card-b col"><p class="xs muted" style="margin:0">${esc(lb([MODE==='admin'?'Cette page est séparée de l’application des entreprises : ces boutons jouent le rôle des clients et des autres techniciens.':'Tout se passe dans un seul navigateur : ces boutons jouent le rôle des clients et des autres techniciens.',MODE==='admin'?'This page is separate from the companies’ application: these buttons play the customers and the other technicians.':'Everything runs in one browser: these buttons play the customers and the other technicians.']))}</p><div class="row"><button class="btn" data-act="sup-d-msg">${esc(lb(['Nouveau message client','New customer message']))}</button><button class="btn" data-act="sup-d-call">${esc(lb(['Appel entrant d’un client','Incoming customer call']))}</button><button class="btn" data-act="sup-d-take">${esc(lb(['Un collègue prend le dossier ouvert','A colleague takes the open conversation']))}</button><button class="btn" data-act="sup-d-req">${esc(lb(['Un collègue demande l’accès à mon dossier','A colleague asks access to my conversation']))}</button><button class="btn" data-act="sup-d-busy">${esc(lb(['Merveille : en appel / libre','Merveille: in a call / free']))}</button></div></div></details>`:'';
  return pageHead(['Administration centrale','Central administration'],['Messagerie support','Support inbox'],['Conversations avec les entreprises clientes. Un dossier pris en charge par un technicien est en lecture seule pour les autres.','Conversations with client companies. A conversation handled by one technician is read-only for the others.'])+
  `<div class="card" style="margin-bottom:12px"><div class="card-b col" style="gap:10px"><div class="row" style="gap:14px 22px;align-items:center"><span class="sm"><b>${esc(lb(['Équipe de support','Support team']))}</b> <span class="bd blue">${techs().length} / ${SUP_MAX}</span></span>${team}</div>${mine}</div></div>
  <div class="sup-grid" data-open="${cur?1:0}"><div class="card sup-list"><div class="card-b col" style="gap:8px;padding:10px"><input class="inp" id="sup-q" type="search" placeholder="${esc(lb(['Rechercher une entreprise ou un message…','Search a company or message…']))}" value="${esc(sp.q||'')}"><div class="chips">${supFilters().map(f=>`<button class="chip ${sp.filter===f[0]?'on':''}" data-act="sup-filter" data-f="${f[0]}">${esc(lb(f[1]))} <span class="xs">${cnt(f[0])}</span></button>`).join('')}</div></div><div class="sup-its">${items}</div></div>
  <div class="card sup-pane">${cur?threadPaneHtml(cur):`<div class="sup-empty">${ic('msg')}<p>${esc(lb(['Choisissez une conversation dans la liste.','Pick a conversation from the list.']))}</p></div>`}</div></div>${demo}`;
};
AFTER['sup-inbox']=()=>{scrollChat();const q=document.getElementById('sup-q');if(q&&S.ctx.sup&&S.ctx.sup.qf){q.focus();q.setSelectionRange(q.value.length,q.value.length);S.ctx.sup.qf=false}};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='sup-q'){const sp=supCtx();sp.q=e.target.value;sp.qf=true;clearTimeout(sp.qt);sp.qt=setTimeout(()=>renderMain(true),250)}});
ACT['sup-open']=el=>{const sp=supCtx();sp.open=el.dataset.id;sp.pending=[];sp.draft='';sp.rec=null;sp.play=null;renderMain(true)};
ACT['sup-back']=()=>{supCtx().open=null;renderMain(true)};
ACT['sup-filter']=el=>{supCtx().filter=el.dataset.f;renderMain(true)};
ACT['sup-pres']=el=>{if(!isTech())return;SUPS().pres[S.user.id]=el.dataset.p;renderCallBar();renderMain(true)};
const thr=el=>SUPS().threads.find(x=>x.id===el.dataset.id);
ACT['sup-take']=el=>{const t=thr(el);if(!t||!isTech())return;if(t.owner&&t.owner!==S.user.id){toast('error',lb(['Déjà pris en charge','Already handled']),lb(['Par ','By '])+techName(t.owner));renderMain(true);return}
  t.owner=S.user.id;t.status='open';supSys(t,lb([S.user.name+' a pris en charge votre demande.',S.user.name+' is now handling your request.']));toast('success',lb(['Dossier pris en charge','Conversation taken']),coName(t.co));renderMain(true)};
ACT['sup-release']=el=>{const t=thr(el);if(!t||t.owner!==S.user.id)return;t.owner=null;t.access=[];t.reqs.forEach(r=>{if(r.state==='pending')r.state='void'});supSys(t,S.user.name+' · '+lb(['dossier libéré','conversation released']),true);renderMain(true)};
ACT['sup-resolve']=el=>{const t=thr(el);if(!t||!canWriteT(t))return;t.status='resolved';t.owner=null;t.access=[];t.reqs.forEach(r=>{if(r.state==='pending')r.state='void'});supSys(t,lb(['Demande marquée comme résolue par '+S.user.name+'.','Request marked as resolved by '+S.user.name+'.']));toast('success',lb(['Conversation résolue','Conversation resolved']),coName(t.co));renderMain(true)};
ACT['sup-reopen']=el=>{const t=thr(el);if(!t||!isTech())return;t.status='open';t.owner=S.user.id;supSys(t,S.user.name+' · '+lb(['conversation rouverte','conversation reopened']),true);renderMain(true)};
ACT['sup-req']=el=>{const t=thr(el);if(!t||!isTech()||!t.owner||t.owner===S.user.id)return;if(t.reqs.some(r=>r.by===S.user.id&&r.state==='pending'))return;
  t.reqs.push({id:uid('rq'),by:S.user.id,ts:nowTs(),state:'pending'});supSys(t,S.user.name+' · '+lb(['demande l’accès à ','asks for access from '])+techName(t.owner),true);toast('success',lb(['Demande envoyée','Request sent']),lb(['À ','To '])+techName(t.owner));renderMain(true)};
ACT['sup-grant']=el=>{const t=thr(el);if(!t||t.owner!==S.user.id)return;const r=t.reqs.find(x=>x.id===el.dataset.r);if(!r)return;r.state='granted';if(!t.access.includes(r.by))t.access.push(r.by);supSys(t,S.user.name+' · '+lb(['accès accordé à ','access granted to '])+techName(r.by),true);toast('success',lb(['Accès accordé','Access granted']),techName(r.by));renderMain(true)};
ACT['sup-deny']=el=>{const t=thr(el);if(!t||t.owner!==S.user.id)return;const r=t.reqs.find(x=>x.id===el.dataset.r);if(!r)return;r.state='refused';supSys(t,S.user.name+' · '+lb(['accès refusé à ','access refused to '])+techName(r.by),true);renderMain(true)};
ACT['sup-revoke']=el=>{const t=thr(el);if(!t||t.owner!==S.user.id)return;t.access=t.access.filter(a=>a!==el.dataset.a);supSys(t,S.user.name+' · '+lb(['accès retiré à ','access removed from '])+techName(el.dataset.a),true);renderMain(true)};

/* ---------- Aides de démonstration (autres personnes simulées) ---------- */
const DEMO_CUST=[['Marie Kabongo','Bonjour, l’impression du reçu de caisse sort coupée.'],['Joseph Ilunga','Je n’arrive pas à valider une réception de marchandise.'],['Sarah Mbala','Pouvez-vous m’expliquer comment fonctionne la TVA incluse ?'],['Rachel Nsimba','Mon quota d’utilisateurs est atteint, que faire ?']];
const demoThread=k=>{const T=SUPS(),cos=PLATFORM.companies.filter(c=>c.status!=='pending'),d=DEMO_CUST[k];let t=T.threads.find(x=>x.uname===d[0]&&String(x.uid).indexOf('ux')===0);
  if(!t){const c=cos[(k*2+1)%cos.length];t=supThread(c.id,'ux_demo'+k,d[0],true)}return t};
ACT['sup-d-msg']=()=>{const T=SUPS(),k=T.threads.reduce((n,t)=>n+t.msgs.length,0)%DEMO_CUST.length,d=DEMO_CUST[k];
  const t=demoThread(k),c={id:t.co};if(t.status==='resolved')t.status='open';supPush(t,{from:'co',by:d[0],text:d[1]});toast('info',lb(['Nouveau message','New message']),coName(c.id));renderMain(true)};
ACT['sup-d-call']=()=>{const T=SUPS();if(T.calls.some(c=>c.status==='ringing'&&String(c.uid).indexOf('ux')===0)){toast('info',lb(['Un appel sonne déjà','A call is already ringing']),'');return}
  const d=DEMO_CUST[(T.calls.length+2)%DEMO_CUST.length],t=demoThread((T.calls.length+2)%DEMO_CUST.length);if(T.calls.some(x=>x.uid===t.uid&&['ringing','active'].includes(x.status))){toast('info',lb(['Ce client est déjà en appel','This customer is already in a call']),'');return}
  T.calls.unshift({id:uid('call'),co:t.co,uid:t.uid,uname:d[0],status:'ringing',ts:Date.now(),tech:null,declined:[]});supPush(t,{from:'sys',by:'',text:'📞 '+lb(['Appel au support lancé.','Support call started.'])});
  renderCallBar();renderMain(true);if(presOf(S.user.id)!=='online')toast('info',lb(['Appel non visible','Call not visible']),lb(['Vous n’êtes pas disponible : seuls les techniciens libres voient les appels.','You are not available: only free technicians see calls.']))};
ACT['sup-d-take']=()=>{const t=currentThread();const o=techs().find(x=>x.id!==S.user.id&&presOf(x.id)!=='offline')||techs().find(x=>x.id!==S.user.id);
  if(!t||t.owner||t.status==='resolved'){toast('info',lb(['Ouvrez une conversation libre','Open a free conversation']),'');return}
  t.owner=o.id;supSys(t,lb([o.name+' a pris en charge votre demande.',o.name+' is now handling your request.']));renderMain(true)};
ACT['sup-d-req']=()=>{const t=currentThread();if(!t||t.owner!==S.user.id){toast('info',lb(['Ouvrez un dossier que vous avez pris en charge','Open a conversation you handle']),'');return}
  const o=techs().find(x=>x.id!==S.user.id&&!t.access.includes(x.id)&&!t.reqs.some(r=>r.by===x.id&&r.state==='pending'));if(!o){toast('info',lb(['Aucun autre technicien disponible','No other technician available']),'');return}
  t.reqs.push({id:uid('rq'),by:o.id,ts:nowTs(),state:'pending'});supSys(t,o.name+' · '+lb(['demande l’accès','asks for access']),true);renderMain(true)};
ACT['sup-d-busy']=()=>{const T=SUPS();const m='u83';
  if(presOf(m)==='incall'){const c=T.calls.find(x=>x.status==='active'&&x.tech===m);if(c)callFinish(c,'ended');T.pres[m]='online'}
  else{const cos=PLATFORM.companies;const c=cos[2]||cos[0];T.calls.unshift({id:uid('call'),co:c.id,uid:'ux5',uname:'Rachel Nsimba',status:'active',ts:Date.now(),start:Date.now(),tech:m,declined:[]});T.pres[m]='incall'}
  renderMain(true)};

/* ---------- Page « entreprises » : le technicien est simulé (aucune liaison avant le Back-end) ---------- */
const SIM_REPLIES=[['Bonjour, merci de nous avoir écrit. Pouvez-vous m’envoyer une capture de l’écran concerné ?','Hello, thanks for writing to us. Could you send a screenshot of the screen concerned?'],['J’ai bien reçu votre demande. Je vérifie et je reviens vers vous dans quelques minutes.','I received your request. I am checking and will get back to you in a few minutes.'],['C’est corrigé de notre côté. Pouvez-vous réessayer et me confirmer que tout fonctionne ?','It is fixed on our side. Could you try again and confirm everything works?']];
function supSimCard(t){
  const has=t&&t.msgs.some(m=>m.from==='co'),res=t&&t.status==='resolved';
  const b=(a,l,ic_,dis)=>`<button class="btn" data-act="${a}" ${dis?'disabled':''}>${ic(ic_,'s')} ${esc(lb(l))}</button>`;
  return `<details class="card" style="margin-top:12px"><summary class="card-h" style="cursor:pointer"><h3 style="margin:0">${esc(lb(['Démonstration : simuler le technicien KinApp','Demo: simulate the KinApp technician']))}</h3></summary><div class="card-b col"><p class="xs muted" style="margin:0">${esc(lb(['Les techniciens sont sur la page d’administration. Ici, ces boutons jouent leur rôle pour que vous voyiez ce que reçoit l’entreprise.','Technicians are on the administration page. Here, these buttons play their part so you can see what the company receives.']))}</p><div class="row" style="gap:8px;flex-wrap:wrap">${b('sup-s-take',['Un technicien prend en charge','A technician takes charge'],'user',!has||res||(t&&t.owner))}${b('sup-s-reply',['Le technicien répond','The technician replies'],'msg',!has||res)}${b('sup-s-resolve',['Marquer comme résolue','Mark as resolved'],'okc',!has||res)}</div></div></details>`;
}
const simTech=()=>freeTechs()[0]||connectedTechs()[0]||techs()[0];
ACT['sup-s-take']=()=>{const t=supThread(S.companyId,S.user.id,S.user.name,false),o=simTech();if(!t||!o||t.owner||t.status==='resolved')return;t.owner=o.id;supSys(t,lb([o.name+' a pris en charge votre demande.',o.name+' is now handling your request.']));toast('success',lb(['Dossier pris en charge','Conversation taken']),o.name);renderMain(true)};
ACT['sup-s-reply']=()=>{const t=supThread(S.companyId,S.user.id,S.user.name,false),o=simTech();if(!t||!o||t.status==='resolved')return;
  if(!t.owner){t.owner=o.id;supSys(t,lb([o.name+' a pris en charge votre demande.',o.name+' is now handling your request.']))}
  const n=t.msgs.filter(m=>m.from==='tech').length%SIM_REPLIES.length,tech=getRecTech(t.owner)||o;
  supPush(t,{from:'tech',by:tech.name,byId:tech.id,text:lb(SIM_REPLIES[n])});toast('info',lb(['Nouveau message du support','New support message']),tech.name);renderMain(true)};
const getRecTech=id=>techs().find(x=>x.id===id);
ACT['sup-s-resolve']=()=>{const t=supThread(S.companyId,S.user.id,S.user.name,false);if(!t||t.status==='resolved')return;const o=getRecTech(t.owner)||simTech();t.status='resolved';t.owner=null;t.access=[];supSys(t,lb(['Demande marquée comme résolue par '+o.name+'.','Request marked as resolved by '+o.name+'.']));toast('success',lb(['Conversation résolue','Conversation resolved']),'');renderMain(true)};

/* ===== Impression : date au choix, colonnes au choix, aperçu A4 ===== */
const dateKeyOf=k=>{const r=RES[k];if(r.printDate===false)return null;if(r.printDate)return r.printDate;return r.fields.some(f=>f.k==='date'&&f.type==='date')?'date':null};
const PSPEC={};
function stockMapAt(db,date){
  const mv=db.movements.filter(x=>x.date<=date).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.ts||0)-(b.ts||0));const m={};
  for(const x of mv){const s=m[x.pid]||(m[x.pid]={qty:0,cump:0});
    if(x.dir==='in'){const c=x.cost!=null?x.cost:s.cump;const nq=s.qty+x.qty;s.cump=nq>0?(s.qty*s.cump+x.qty*c)/nq:c;s.qty=nq}else s.qty-=x.qty}
  return m;
}
const pcol=(id,fr,en,get,o)=>Object.assign({id,label:[fr,en],get,on:true},o||{});
PSPEC.products=db=>({title:['Liste des produits','Product list'],dateKey:null,numbering:true,
  cols:[pcol('sku','Code','Code',p=>p.sku||''),pcol('name','Désignation','Description',p=>p.name),pcol('cat','Catégorie','Category',p=>refLabel('categories',p.cat)||'',{on:false}),pcol('unit','Unité','Unit',p=>refLabel('units',p.unit)||'',{on:false}),
    pcol('price','Prix unitaire','Unit price',p=>money(p.price),{num:true}),
    pcol('qty','Quantité','Quantity',p=>p.type==='product'?fmtNum(stockOf(p.id,db),2):'—',{num:true,on:false}),
    pcol('total','Prix total','Total price',p=>p.type==='product'?money((+p.price||0)*stockOf(p.id,db)):'—',{num:true,on:false,sum:true,raw:p=>p.type==='product'?(+p.price||0)*stockOf(p.id,db):0,money:true})],
  rows:()=>listRows('products')});
PSPEC.services=db=>Object.assign(PSPEC.products(db),{title:['Liste des services','Service list'],rows:()=>listRows('services')});
PSPEC.stocklevels=db=>({title:['Inventaire valorisé (CUMP)','Valued inventory (avg cost)'],dateKey:'__asof',numbering:true,
  cols:[pcol('sku','Code','Code',x=>x.p.sku||''),pcol('name','Désignation','Description',x=>x.p.name),pcol('cat','Catégorie','Category',x=>refLabel('categories',x.p.cat)||'',{on:false}),
    pcol('qty','Quantité','Quantity',x=>fmtNum(x.s.qty,2),{num:true,sum:true,raw:x=>x.s.qty}),pcol('cump','CUMP','Avg cost',x=>money(x.s.cump>0?x.s.cump:(x.p.cost||0)),{num:true}),
    pcol('val','Valeur','Value',x=>money(x.s.qty*(x.s.cump>0?x.s.cump:(x.p.cost||0))),{num:true,sum:true,money:true,raw:x=>x.s.qty*(x.s.cump>0?x.s.cump:(x.p.cost||0))})],
  rows:(st)=>{const m=stockMapAt(db,st.to);return db.products.filter(p=>p.type==='product').map(p=>({p,s:m[p.id]||{qty:0,cump:0}})).sort((a,b)=>String(a.p.name).localeCompare(b.p.name))}});
function genSpec(k){
  const r=RES[k],dk=dateKeyOf(k);
  const cols=colsOf(k).filter(c=>c.k||c.id).map(c=>{const f=r.fields.find(x=>x.k===c.k);
    const sumOk=!!f&&(r.printSum?r.printSum.includes(c.k):(f.type==='money'&&!/cost|price|rate/i.test(c.k)));
    return {id:c.k||c.id,label:c.label,get:x=>plainVal(k,c,x),on:true,num:c.num,sum:sumOk,money:!!f&&f.type==='money',raw:sumOk?(x=>+x[c.k]||0):null}});
  return {title:r.title,dateKey:dk,numbering:false,cols,rows:()=>listRows(k)};
}
function printSpec(k){const db=curDB();return PSPEC[k]?PSPEC[k](db):genSpec(k)}
function prtInit(k,o){
  const sp=printSpec(k);const st={k,title:'',head:true,num:!!sp.numbering,cols:{},from:today(),to:today(),extra:o||{}};
  sp.cols.forEach(c=>st.cols[c.id]=c.on!==false);S.ctx.prt=st;return st;
}
function prtRows(sp,st){
  let rows=sp.rows(st);
  if(sp.dateKey&&sp.dateKey!=='__asof')rows=rows.filter(x=>{const d=String(x[sp.dateKey]||'').slice(0,10);return d>=st.from&&d<=st.to});
  return rows;
}
function prtPeriod(sp,st){
  if(sp.dateKey==='__asof')return lb(['Situation au ','As of '])+fmtDate(st.to);
  if(!sp.dateKey)return lb(['Édité le ','Printed on '])+fmtDate(today());
  return st.from===st.to?lb(['Date : ','Date: '])+fmtDate(st.from):lb(['Du ','From '])+fmtDate(st.from)+lb([' au ',' to '])+fmtDate(st.to);
}
function prtTable(sp,st){
  const cols=sp.cols.filter(c=>st.cols[c.id]),rows=prtRows(sp,st);
  const head=(st.num?[['N°','No.']]:[]).concat(cols.map(c=>c.label));
  const body=rows.map((x,i)=>(st.num?[String(i+1)]:[]).concat(cols.map(c=>String(c.get(x)==null?'':c.get(x)))));
  const tot=cols.some(c=>c.sum)&&rows.length?(st.num?[lb(['','']) ]:[]).concat(cols.map((c,i)=>c.sum?(c.money?money(sum(rows,c.raw)):fmtNum(sum(rows,c.raw),2)):(i===0?lb(['Total','Total']):''))):null;
  return {cols,rows,head,body,tot};
}
function prtSheet(sp,st){
  const db=curDB(),co=db.settings.company||{},T_=prtTable(sp,st),title=(st.title&&st.title.trim())||lb(sp.title);
  const numAt=i=>{const c=T_.cols[i-(st.num?1:0)];return c&&c.num};
  const th=T_.head.map((h,i)=>`<th class="${i===0&&st.num?'':numAt(i)?'r':''}">${esc(typeof h==='string'?h:lb(h))}</th>`).join('');
  const bd=T_.body.map(r=>`<tr>${r.map((v,i)=>`<td class="${i===0&&st.num?'':numAt(i)?'r':''}">${esc(v)}</td>`).join('')}</tr>`).join('');
  const ft=T_.tot?`<tr style="font-weight:700;border-top:2px solid #111">${T_.tot.map((v,i)=>`<td class="${numAt(i)?'r':''}">${esc(v)}</td>`).join('')}</tr>`:'';
  return `<div class="sheet prt-sheet">${st.head?`<div style="display:flex;gap:12px;border-bottom:3px solid ${esc((db.settings.branding||{}).color||'#2563EB')};padding-bottom:8px;margin-bottom:6px"><div style="flex:1"><b style="font-size:15px">${esc(co.name||'')}</b><div style="color:#555;font-size:12px">${esc(co.address||'')}</div></div><div style="text-align:right;color:#555;font-size:12px">${esc(prtPeriod(sp,st))}</div></div>`:''}
  <h2 style="font-size:18px;margin:8px 0 2px">${esc(title)}</h2>${st.head?'':`<div style="color:#555;font-size:12px">${esc(prtPeriod(sp,st))}</div>`}
  <table><thead><tr>${th}</tr></thead><tbody>${bd||`<tr><td colspan="${T_.head.length}" style="color:#666;padding:18px 8px">${esc(lb(['Aucune ligne pour cette date.','No rows for this date.']))}</td></tr>`}${ft}</tbody></table>
  <div style="display:flex;justify-content:space-between;margin-top:14px;color:#666;font-size:11px"><span>${esc(T_.rows.length)} ${esc(lb(['ligne(s)','row(s)']))}</span><span>${esc(lb(['Imprimé par ','Printed by ']))}${esc(S.user?S.user.name:'')} · ${esc(fmtDate(today()))} ${esc(new Date().toTimeString().slice(0,5))}</span></div></div>`;
}
const PQ_CHIPS=[['today',['Aujourd’hui','Today']],['yday',['Hier','Yesterday']],['week',['7 derniers jours','Last 7 days']],['month',['Ce mois-ci','This month']],['lmonth',['Mois dernier','Last month']]];
function prtCtlHtml(sp,st){
  const dk=sp.dateKey;
  const chips=dk?`<div class="row" style="flex-wrap:wrap;gap:6px">${PQ_CHIPS.map(c=>`<button class="btn sm" data-act="prt-q" data-q="${c[0]}">${esc(lb(c[1]))}</button>`).join('')}</div>`:'';
  const dates=!dk?'':dk==='__asof'?`<div class="fld"><label class="l" for="prt-to">${esc(lb(['Situation au (date)','As of (date)']))}</label><input id="prt-to" class="inp" type="date" data-prt="to" value="${esc(st.to)}" max="${esc(today())}"></div>`
    :`<div class="fg"><div class="fld"><label class="l" for="prt-from">${esc(lb(['Du','From']))}</label><input id="prt-from" class="inp" type="date" data-prt="from" value="${esc(st.from)}"></div><div class="fld"><label class="l" for="prt-to">${esc(lb(['Au','To']))}</label><input id="prt-to" class="inp" type="date" data-prt="to" value="${esc(st.to)}"></div></div><div class="xs muted">${esc(lb(['Pour un seul jour, choisissez la même date dans les deux champs.','For a single day, pick the same date in both fields.']))}</div>`;
  return `<div class="card" style="margin-bottom:12px"><div class="card-b col" style="gap:10px">${dates}${chips}
   <div class="fld"><label class="l" for="prt-title">${esc(lb(['Titre de l’état','Report title']))}</label><input id="prt-title" class="inp" data-prt="title" value="${esc(st.title)}" placeholder="${esc(lb(sp.title))}"></div>
   <div><div class="l" style="margin-bottom:4px">${esc(lb(['À imprimer','Include']))}</div><div class="row" style="flex-wrap:wrap;gap:6px 16px">
    <label class="row" style="gap:6px"><input type="checkbox" data-prt="head" ${st.head?'checked':''}> ${esc(lb(['En-tête (entreprise, période)','Header (company, period)']))}</label>
    <label class="row" style="gap:6px"><input type="checkbox" data-prt="num" ${st.num?'checked':''}> ${esc(lb(['Numéro de ligne (1, 2, 3…)','Row number (1, 2, 3…)']))}</label>
    ${sp.cols.map(c=>`<label class="row" style="gap:6px"><input type="checkbox" data-prtcol="${esc(c.id)}" ${st.cols[c.id]?'checked':''}> ${esc(lb(c.label))}</label>`).join('')}</div></div></div></div>`;
}
function openPrint(k,o){
  if(!rcan(k,'print')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return}
  prtInit(k,o);
  openCustom({title:['Imprimer · choisir la date et le contenu','Print · pick the date and content'],size:'xl',
    body:()=>{const st=S.ctx.prt,sp=printSpec(st.k);return prtCtlHtml(sp,st)+`<div class="prt-wrap">${prtSheet(sp,st)}</div>`},
    foot:()=>`<span class="sm muted" style="flex:1;min-width:140px">${esc(lb(['Les filtres de la liste sont appliqués.','The list filters are applied.']))}</span><button class="btn" data-act="prt-copy">${ic('copy','s')} ${esc(lb(['Copier le tableau','Copy table']))}</button><button class="btn pri" data-act="prt-go">${ic('printer','s')} ${esc(lb(T.print))}</button>`});
}
document.addEventListener('change',e=>{
  const el=e.target,d=el.dataset,st=S.ctx&&S.ctx.prt;if(!d||!st||!S.modal)return;
  if(d.prt){const v=el.type==='checkbox'?el.checked:el.value;st[d.prt]=v;
    if(d.prt==='from'&&v&&st.to<v)st.to=v;if(d.prt==='to'&&v&&st.from>v&&printSpec(st.k).dateKey!=='__asof')st.from=v;
    if((d.prt==='from'||d.prt==='to')&&!v)st[d.prt]=today();renderModal()}
  else if(d.prtcol){st.cols[d.prtcol]=el.checked;renderModal()}
});
ACT['prt-q']=el=>{const st=S.ctx.prt;if(!st)return;const t0=today(),q=el.dataset.q;
  if(q==='today'){st.from=st.to=t0}else if(q==='yday'){st.from=st.to=addD(t0,-1)}else if(q==='week'){st.from=addD(t0,-6);st.to=t0}
  else if(q==='month'){st.from=t0.slice(0,8)+'01';st.to=t0}else if(q==='lmonth'){const d=new Date(t0.slice(0,8)+'01T12:00:00');d.setDate(0);st.to=ymd(d);st.from=st.to.slice(0,8)+'01'}
  renderModal()};
function prtPrintNow(){
  const sh=document.querySelector('#modal-root .prt-sheet')||document.querySelector('#modal-root .sheet');if(!sh)return;
  let pr=document.getElementById('print-root');if(!pr){pr=document.createElement('div');pr.id='print-root';document.body.appendChild(pr)}
  pr.innerHTML=sh.outerHTML;
  try{window.print()}catch(e){}
  if(!S.prtHint){S.prtHint=true;toast('info',lb(['Impression lancée','Printing started']),lb(['Si aucune fenêtre ne s’ouvre, l’aperçu intégré bloque l’impression du navigateur : elle fonctionne dans la page hébergée. Vous pouvez aussi copier le tableau.','If no window opens, the embedded preview blocks browser printing: it works on the hosted page. You can also copy the table.']),9000)}
}
ACT['prt-go']=()=>prtPrintNow();
ACT['prt-copy']=()=>{
  const st=S.ctx.prt;if(!st)return;const sp=printSpec(st.k),T_=prtTable(sp,st);
  const txt=[T_.head.map(h=>typeof h==='string'?h:lb(h)).join('\t')].concat(T_.body.map(r=>r.join('\t'))).join('\n');
  const fb=()=>{const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();toast(ok?'success':'info',lb(ok?['Tableau copié','Table copied']:['Copie impossible ici','Copy not possible here']),ok?lb(['Collez-le dans Excel ou Word.','Paste it into Excel or Word.']):'')};
  try{navigator.clipboard.writeText(txt).then(()=>toast('success',lb(['Tableau copié','Table copied']),lb(['Collez-le dans Excel ou Word.','Paste it into Excel or Word.']))).catch(fb)}catch(e){fb()}
};
/* l'ancien bouton « Imprimer » des listes ouvre maintenant ce dialogue */
ACT.prtl=el=>openPrint(el.dataset.k);
RES.movements.printSum=['qty'];['entries','exits','adjusts'].forEach(k=>{if(RES[k])RES[k].printSum=['qty']});

/* =====================================================================
   Rapport journalier de l'agent : ses activités du jour, ses ventes, sa caisse,
   sa présence ; historique par jour ; impression pour la date choisie
   ===================================================================== */
const memberOf=(db,u)=>db.members.find(m=>m.email&&u.email&&String(m.email).toLowerCase()===String(u.email).toLowerCase())||null;
function dayReport(db,u,date){
  const mine=a=>a.whoId?a.whoId===u.id:a.who===u.name;
  const acts=(db.activity||[]).filter(a=>mine(a)&&String(a.ts).slice(0,10)===date).sort((a,b)=>String(a.ts).localeCompare(String(b.ts)));
  const sales=(db.invoices||[]).filter(x=>x.createdBy===u.id&&x.date===date&&!['draft','cancelled'].includes(x.status));
  let total=0,tax=0,paid=0;sales.forEach(x=>{const t=docTotals(x,'sale');total+=t.total;tax+=t.tax;paid+=Math.min(+x.paid||0,t.total)});
  const pays=(db.payments||[]).filter(p=>p.by===u.id&&p.date===date);
  const byM={};pays.forEach(p=>byM[p.method]=(byM[p.method]||0)+p.amount);
  const regs=(db.cashregs||[]).filter(c=>c.cashier===u.name&&(String(c.opened).slice(0,10)===date||String(c.closedAt||'').slice(0,10)===date));
  const mem=memberOf(db,u),emp=mem&&mem.empId?db.employees.find(e=>e.id===mem.empId):null;
  const att=emp?db.attendance.find(a=>a.emp===emp.id&&a.date===date):null;
  return {acts,sales,total,tax,paid,pays,byM,regs,att,emp};
}
/* jours où l'agent a une activité, du plus récent au plus ancien */
function daysOf(db,u){
  const m={};(db.activity||[]).forEach(a=>{if(a.whoId?a.whoId===u.id:a.who===u.name){const d=String(a.ts).slice(0,10);m[d]=(m[d]||0)+1}});
  return Object.keys(m).sort().reverse().map(d=>({d,n:m[d]}));
}
const dayMod=m=>({sales:['Ventes','Sales'],purchases:['Achats','Purchases'],stock:['Stock','Stock'],hr:['RH','HR'],accounting:['Comptabilité','Accounting'],settings:['Paramètres','Settings'],contacts:['Contacts','Contacts'],system:['Système','System'],documents:['Documents','Documents'],delivery:['Livraison','Delivery']}[m]||[m||'—',m||'—']);
const tmOf2=ts=>String(ts).slice(11,16)||'—';
function dayFeats(){
  const r=curRole();if(!r)return [];
  return roleFeatIds(r).map(id=>featById(id)).filter(Boolean);
}
function dayRoleHtml(){
  const r=curRole(),fs=dayFeats();if(!r)return '';
  const byG={};fs.forEach(f=>{(byG[f.gl?lb(f.gl):f.g]=byG[f.gl?lb(f.gl):f.g]||[]).push(lb(f.label))});
  return {name:lb(r.name),txt:Object.keys(byG).map(g=>g+' : '+byG[g].join(', ')).join(' · ')||'—',n:fs.length};
}
function reportSheet(db,u,date){
  const R=dayReport(db,u,date),co=db.settings.company||{},role=dayRoleHtml();
  const row=(a,b)=>`<tr><td>${esc(a)}</td><td class="r">${b}</td></tr>`;
  return `<div class="sheet prt-sheet"><div style="display:flex;gap:12px;border-bottom:3px solid ${esc((db.settings.branding||{}).color||'#2563EB')};padding-bottom:8px"><div style="flex:1"><b style="font-size:15px">${esc(co.name||'')}</b><div style="color:#555;font-size:12px">${esc(co.address||'')}</div></div><div style="text-align:right"><h2 style="font-size:17px;text-transform:uppercase">${esc(fe('Rapport journalier','Daily report'))}</h2><b>${esc(fmtDate(date))}</b></div></div>
  <p style="margin-top:10px"><b>${esc(u.name)}</b> — ${esc(fe('Rôle : ','Role: '))}${esc(role.name||'—')}</p>
  ${R.att?`<p style="margin-top:6px">${esc(fe('Présence : arrivée ','Attendance: arrival '))}<b>${esc(R.att.in||'—')}</b> · ${esc(fe('départ ','departure '))}<b>${esc(R.att.out||'—')}</b></p>`:''}
  <table style="margin-top:10px"><tbody>${row(fe('Ventes enregistrées','Sales recorded'),String(R.sales.length))}${row(fe('Total vendu (TTC)','Total sold (incl. tax)'),money(R.total))}${row(fe('dont TVA','of which tax'),money(R.tax))}${row(fe('Encaissé sur les factures','Collected on invoices'),money(R.paid))}${R.pays.length?row(fe('Paiements encaissés ','Payments collected ')+'('+R.pays.length+')',money(sum(R.pays,p=>p.amount))):''}${R.regs.map(c=>row(fe('Caisse ','Register ')+c.number+(c.status==='closed'?fe(' (clôturée, écart ',' (closed, gap ')+money(c.gap||0)+')':fe(' (ouverte)',' (open)')),money(c.float))).join('')}</tbody></table>
  <h3 style="margin:14px 0 4px;font-size:13px">${esc(fe('Activités de la journée','Activities of the day'))} (${R.acts.length})</h3>
  <table><thead><tr><th style="width:60px">${esc(fe('Heure','Time'))}</th><th style="width:110px">${esc(fe('Module','Module'))}</th><th>${esc(fe('Activité','Activity'))}</th></tr></thead><tbody>${R.acts.map(a=>`<tr><td>${esc(tmOf2(a.ts))}</td><td>${esc(lb(dayMod(a.mod)))}</td><td>${esc(a.txt)}</td></tr>`).join('')||`<tr><td colspan="3" style="color:#666">${esc(fe('Aucune activité enregistrée ce jour.','No activity recorded on this day.'))}</td></tr>`}</tbody></table>
  ${R.sales.length?`<h3 style="margin:14px 0 4px;font-size:13px">${esc(fe('Ventes du jour','Sales of the day'))}</h3><table><thead><tr><th>${esc(fe('N°','No.'))}</th><th>${esc(fe('Client','Customer'))}</th><th class="r">${esc(fe('Total TTC','Total incl. tax'))}</th></tr></thead><tbody>${R.sales.map(x=>`<tr><td>${esc(x.number)}</td><td>${esc(refLabel('customers',x.customer)||'—')}</td><td class="r">${money(docTotals(x,'sale').total)}</td></tr>`).join('')}</tbody></table>`:''}
  <div style="display:flex;justify-content:space-between;margin-top:34px;color:#555;font-size:12px"><span>${esc(fe('L’agent : ','Agent: '))}${esc(u.name)}</span><span>${esc(fe('Le responsable','Manager'))}</span></div>
  <div style="margin-top:10px;color:#777;font-size:11px">${esc(fe('Généré par KinApp le ','Generated by KinApp on '))}${esc(fmtDate(today()))} ${esc(new Date().toTimeString().slice(0,5))}</div></div>`;
}
VIEWS['my-day']=()=>{
  const db=curDB(),u=S.user,cx=S.ctx.myd=S.ctx.myd||{date:today()};if(!cx.date||cx.date>today())cx.date=today();
  const d=cx.date,R=dayReport(db,u,d),role=dayRoleHtml(),days=daysOf(db,u).slice(0,31);
  const chip=(v,l)=>`<button class="btn sm ${cx.date===v?'pri':''}" data-act="myd-set" data-d="${v}">${esc(fe(l[0],l[1]))}</button>`;
  return pageHead(['Mon espace','My workspace'],['Mon rapport journalier','My daily report'],['Tout ce que vous avez fait dans l’application, jour par jour. Choisissez la date puis imprimez le rapport.','Everything you did in the application, day by day. Pick the date, then print the report.'],
   `<div class="row" style="gap:8px;flex-wrap:wrap"><label class="l" for="myd-date" style="margin:0">${esc(fe('Date','Date'))}</label><input id="myd-date" class="inp" type="date" style="width:auto" max="${esc(today())}" value="${esc(d)}" data-cx="myd.date">${chip(today(),['Aujourd’hui','Today'])}${chip(addD(today(),-1),['Hier','Yesterday'])}<button class="btn pri" data-act="myd-print">${ic('printer','s')} ${esc(fe('Imprimer le rapport','Print the report'))}</button></div>`)+
  `<div class="grid g4" style="margin-bottom:14px">${kpiCard(['Activités','Activities'],String(R.acts.length))}${kpiCard(['Ventes enregistrées','Sales recorded'],String(R.sales.length))}${kpiCard(['Total vendu (TTC)','Total sold (incl. tax)'],money(R.total))}${kpiCard(['Encaissé','Collected'],money(R.paid+sum(R.pays,p=>p.amount)))}</div>
  <div class="grid g2" style="align-items:start;margin-bottom:14px">
   <div class="card"><div class="card-h"><h3>${esc(fe('Mon rôle et mes fonctionnalités','My role and features'))}</h3></div><div class="card-b col" style="gap:6px"><div><b>${esc(role.name||'—')}</b> ${badge('blue',(role.n||0)+' '+fe('fonctionnalité(s)','feature(s)'))}</div><div class="sm muted">${esc(role.txt||'—')}</div></div></div>
   <div class="card"><div class="card-h"><h3>${esc(fe('Présence et caisse du jour','Attendance and register of the day'))}</h3></div><div class="card-b col" style="gap:6px">${R.att?`<div>${esc(fe('Arrivée','Arrival'))} <b>${esc(R.att.in||'—')}</b> · ${esc(fe('Départ','Departure'))} <b>${esc(R.att.out||'—')}</b> ${statusBadge('attendance',R.att.status)}</div>`:`<div class="muted sm">${esc(fe('Aucune présence enregistrée pour cette date.','No attendance recorded for this date.'))}</div>`}${R.regs.map(c=>`<div>${esc(fe('Caisse ','Register '))}<b>${esc(c.number)}</b> — ${c.status==='closed'?esc(fe('clôturée, écart ','closed, gap '))+money(c.gap||0):esc(fe('ouverte','open'))}</div>`).join('')}</div></div></div>
  <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>${esc(fe('Mes activités du ','My activities on '))}${esc(fmtDate(d))}</h3><span class="sp"></span><span class="muted sm">${R.acts.length}</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(fe('Heure','Time'))}</th><th>${esc(fe('Module','Module'))}</th><th>${esc(fe('Activité','Activity'))}</th></tr></thead><tbody>${R.acts.map(a=>`<tr><td class="tnum">${esc(tmOf2(a.ts))}</td><td>${badge('gray',lb(dayMod(a.mod)))}</td><td>${esc(a.txt)}</td></tr>`).join('')||`<tr><td colspan="3" class="muted">${esc(fe('Aucune activité enregistrée ce jour.','No activity recorded on this day.'))}</td></tr>`}</tbody></table></div></div>
  <div class="card"><div class="card-h"><h3>${esc(fe('Historique de mes activités','My activity history'))}</h3><span class="sp"></span><span class="muted sm">${esc(fe('31 derniers jours actifs','Last 31 active days'))}</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(fe('Jour','Day'))}</th><th class="num">${esc(fe('Activités','Activities'))}</th><th class="num">${esc(fe('Ventes','Sales'))}</th><th></th></tr></thead><tbody>${days.map(x=>{const r=dayReport(db,u,x.d);return `<tr><td><b>${esc(fmtDate(x.d))}</b></td><td class="num">${x.n}</td><td class="num">${money(r.total)}</td><td class="num"><button class="btn sm" data-act="myd-set" data-d="${x.d}">${esc(fe('Voir','View'))}</button> <button class="btn sm" data-act="myd-print" data-d="${x.d}">${ic('printer','s')} ${esc(fe('Imprimer','Print'))}</button></td></tr>`}).join('')||`<tr><td colspan="4" class="muted">${esc(fe('Aucun historique pour le moment.','No history yet.'))}</td></tr>`}</tbody></table></div></div>`;
};
ACT['myd-set']=el=>{(S.ctx.myd=S.ctx.myd||{}).date=el.dataset.d;renderMain(true)};
ACT['myd-print']=el=>{
  const d=el.dataset.d||(S.ctx.myd&&S.ctx.myd.date)||today();
  S.modal={type:'printl',title:['Rapport journalier','Daily report'],html:reportSheet(curDB(),S.user,d)};renderModal();
  logAct(fe('Rapport journalier imprimé : ','Daily report printed: ')+fmtDate(d),'system');
};

/* ---------- Primes : calcul, paiement individuel ou en masse, fiche, historique ---------- */
/* Règle de la prime journalière : à l'heure ou en avance = 100 %, en retard = 50 %, absent / congé / malade = 0.
   Un jour sans pointage ne donne rien. Les heures supplémentaires approuvées et les primes saisies par
   les responsables s'ajoutent au total. Période = mois civil complet ; paiement le jour fixé du mois suivant. */
const nextMonthKey=m=>{const y=+m.slice(0,4),mo=+m.slice(5,7);return mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0')};
const primeDue=(m,db)=>nextMonthKey(m)+'-'+String(Math.min(28,Math.max(1,+attCfg(db).bonusDay||15))).padStart(2,'0');
function primeCalc(db,empId,month){
  const e=db.employees.find(x=>x.id===empId),d=+(e&&e.dailyBonus)||0;
  const att=db.attendance.filter(a=>a.emp===empId&&mKey(a.date)===month);
  const full=att.filter(a=>a.status==='present').length,half=att.filter(a=>a.status==='late').length;
  const absent=att.filter(a=>a.status==='absent').length,leave=att.filter(a=>a.status==='leave').length,sick=att.filter(a=>a.status==='sick').length;
  const paid=(db.primehist||[]).find(p=>p.emp===empId&&p.month===month)||null;
  const ots=db.overtime.filter(o=>o.emp===empId&&mKey(o.date)===month&&o.status==='approved'&&!o.paidIn);
  const items=db.payitems.filter(x=>x.emp===empId&&x.kind==='bonus'&&x.month===month&&!x.paidIn);
  const otH=r2(sum(ots,o=>+o.hours||0)),otAmt=r2(sum(ots,o=>(+o.hours||0)*(+o.rate||0)));
  const manual=r2(sum(items,x=>+x.amount||0));
  const dailyAmt=r2(full*d+half*d/2);
  return {emp:e,empId,month,daily:d,full,half,absent,leave,sick,dailyAmt,otH,otAmt,ots,items,manual,total:r2(dailyAmt+otAmt+manual),paid};
}
/* primes en attente sur les trois derniers mois clos (pour le tableau de bord et les alertes) */
function bonusDue(db){
  let total=0,n=0,due=null,late=false;
  monthsBack(4).slice(0,3).forEach(m=>{const l=primeRows(db,m).filter(c=>!c.paid&&c.total>0);if(!l.length)return;total+=sum(l,c=>c.total);n+=l.length;const d=primeDue(m,db);if(!due||d<due)due=d;if(today()>=d)late=true});
  if(!due)due=primeDue(mKey(today()),db);
  return {total:r2(total),n,due,late};
}
function primeRows(db,month){return db.employees.filter(e=>e.status!=='ended').map(e=>primeCalc(db,e.id,month))}
/* enregistre le paiement d'une prime (sans écriture comptable : regroupée par l'appelant) */
function primeCreate(db,c,o){
  const n=(db.primehist||[]).length+1;
  const rec={id:uid('prm'),number:'PRM-'+c.month+'-'+String(n).padStart(3,'0'),emp:c.empId,month:c.month,full:c.full,half:c.half,absent:c.absent+c.leave+c.sick,
    daily:c.daily,dailyAmt:c.dailyAmt,otH:c.otH,otAmt:c.otAmt,manual:c.manual,total:c.total,paidAt:o.date||today(),by:o.by||'',method:o.method||'cash',hist:[],
    manualLines:c.items.map(x=>({label:x.label,amount:x.amount}))};
  c.ots.forEach(x=>{x.paidIn=rec.id});c.items.forEach(x=>{x.paidIn=rec.id});
  db.primehist.unshift(rec);return rec;
}
function primePostJE(db,recs,method,label){
  const tot=r2(sum(recs,r=>r.total));if(tot<=0)return;
  postJE(db,{date:today(),journal:pmJournal(method),label,ref:recs.length===1?recs[0].number:'PRM-'+recs[0].month,lines:[['661',tot,0],[pmAcct(method),0,tot]]});
}
function seedPrimes(db,cx){
  const out=[];const ms=monthsBack(4).slice(0,3);/* trois derniers mois clos */
  const emps=db.employees.filter(e=>e.status!=='ended');let n=0;
  ms.forEach((m,mi)=>{
    const last=mi===ms.length-1;/* le mois le plus récent clos : quelques primes restent à payer */
    emps.forEach((e,i)=>{
      if(last&&i%3===1)return;
      const c=primeCalc(db,e.id,m);if(c.total<=0)return;
      n++;
      const rec={id:'prm'+n,number:'PRM-'+m+'-'+String(n).padStart(3,'0'),emp:e.id,month:m,full:c.full,half:c.half,absent:c.absent+c.leave+c.sick,daily:c.daily,dailyAmt:c.dailyAmt,otH:c.otH,otAmt:c.otAmt,manual:c.manual,total:c.total,
        paidAt:nextMonthKey(m)+'-'+String(Math.min(28,+attCfg(db).bonusDay||15)).padStart(2,'0'),by:(db.employees[0]||{}).name||'Direction',method:i%2?'cash':'mobile',hist:[],manualLines:c.items.map(x=>({label:x.label,amount:x.amount}))};
      c.ots.forEach(x=>{x.paidIn=rec.id});c.items.forEach(x=>{x.paidIn=rec.id});
      out.push(rec);
    });
  });
  return out.sort((a,b)=>String(b.paidAt).localeCompare(a.paidAt)||String(a.number).localeCompare(b.number));
}
/* ---------- fiche de prime (imprimable) ---------- */
function showPrimeSlip(id){
  const db=curDB(),p=db.primehist.find(x=>x.id===id);if(!p)return;
  const e=getRec('employees',p.emp),co=db.settings.company,b=db.settings.branding;
  const r=(l,v)=>`<tr><td>${esc(lb(l))}</td><td class="r">${money(v)}</td></tr>`;
  openCustom({title:['Fiche de prime','Bonus slip'],size:'xl',body:()=>`<div class="sheet prt-sheet"><div style="display:flex;gap:12px;border-bottom:3px solid ${esc(b.color)};padding-bottom:10px"><div style="flex:1"><b>${esc(co.name)}</b><div style="color:#555;font-size:12px">${esc(co.address)}</div></div><div style="text-align:right"><h2 style="font-size:18px;text-transform:uppercase">${esc(lb(['Fiche de prime','Bonus slip']))}</h2><b>${esc(p.number)}</b><div style="color:#555;font-size:12px">${esc(lb(['Prime du mois de ','Bonus for '])+mLabel(p.month))}</div></div></div>
   <p style="margin-top:12px"><b>${esc(e?e.name:'')}</b> — ${esc(e?refLabel('positions',e.position):'')} <span style="color:#666">(${esc(e?e.number:'')})</span></p>
   <table><thead><tr><th>${esc(lb(['Rubrique','Item']))}</th><th class="r">${esc(lb(['Détail','Detail']))}</th><th class="r">${esc(lb(['Montant','Amount']))}</th></tr></thead><tbody>
   <tr><td colspan="3" style="background:#f3f4f6;font-weight:700;font-size:11.5px">${esc(lb(['PRIME JOURNALIÈRE','DAILY BONUS']))}</td></tr>
   <tr><td>${esc(lb(['Jours à l’heure ou en avance (100 %)','On-time or early days (100%)']))}</td><td class="r">${p.full} × ${money(p.daily)}</td><td class="r">${money(r2(p.full*p.daily))}</td></tr>
   <tr><td>${esc(lb(['Jours en retard (50 %)','Late days (50%)']))}</td><td class="r">${p.half} × ${money(r2(p.daily/2))}</td><td class="r">${money(r2(p.half*p.daily/2))}</td></tr>
   <tr><td>${esc(lb(['Absences, congés, maladie (0 %)','Absence, leave, sick (0%)']))}</td><td class="r">${p.absent}</td><td class="r">${money(0)}</td></tr>
   <tr style="font-weight:700"><td colspan="2">${esc(lb(['Sous-total prime journalière','Daily bonus subtotal']))}</td><td class="r">${money(p.dailyAmt)}</td></tr>
   <tr><td colspan="3" style="background:#f3f4f6;font-weight:700;font-size:11.5px">${esc(lb(['HEURES SUPPLÉMENTAIRES','OVERTIME']))}</td></tr>
   <tr><td>${esc(lb(['Heures supplémentaires du mois','Overtime of the month']))}</td><td class="r">${esc(hm(p.otH))}</td><td class="r">${money(p.otAmt)}</td></tr>
   <tr><td colspan="3" style="background:#f3f4f6;font-weight:700;font-size:11.5px">${esc(lb(['PRIMES SAISIES PAR LES RESPONSABLES','BONUSES ENTERED BY MANAGERS']))}</td></tr>
   ${(p.manualLines&&p.manualLines.length?p.manualLines:[{label:lb(['Primes saisies','Entered bonuses']),amount:p.manual}]).filter(x=>x.amount>0).map(x=>`<tr><td>${esc(x.label)}</td><td></td><td class="r">${money(x.amount)}</td></tr>`).join('')||`<tr><td>—</td><td></td><td class="r">${money(0)}</td></tr>`}
   <tr style="font-weight:800;font-size:14px;background:#eef2ff"><td colspan="2">${esc(lb(['TOTAL DE LA PRIME PAYÉE','TOTAL BONUS PAID']))}</td><td class="r">${money(p.total)}</td></tr></tbody></table>
   <p style="margin-top:10px;font-size:12px;color:#444">${esc(lb(['Payée le ','Paid on '])+fmtDate(p.paidAt)+' — '+pmLabel(p.method)+(p.by?' — '+p.by:''))}</p>
   <p style="color:#666;font-size:11.5px;margin-top:8px">${esc(lb(['Les primes sont payées séparément du salaire, le ','Bonuses are paid separately from the salary, on day '])+attCfg(db).bonusDay+lb([' du mois suivant. Le salaire de base, les avantages et les retenues figurent sur le bulletin de paie.',' of the following month. Base salary, benefits and deductions are on the payslip.']))}</p>
   <p style="color:#666;font-size:11.5px">${esc(b.footer)}</p></div>`,
   foot:()=>`<button class="btn pri" data-act="prt-go">${ic('printer','s')} ${esc(lb(T.print))}</button>`});
}
ACT['prime-slip']=el=>showPrimeSlip(el.dataset.id);
/* ---------- fiche employé : avantages, prime journalière, primes ---------- */
function empPayHtml(r){
  const db=curDB(),bens=db.benefits.filter(b=>b.emp===r.id);const act=bens.filter(b=>b.active!==false);
  const m=mKey(today()),c=primeCalc(db,r.id,m),hist=db.primehist.filter(p=>p.emp===r.id).slice(0,4);
  const gross=r2((+r.salary||0)+sum(act,b=>b.amount));
  return `<div class="card" style="margin-top:14px"><div class="card-h"><h3>${esc(fe('Salaire et avantages','Salary and benefits'))}</h3></div><div class="tbl-wrap"><table class="tbl"><tbody>
   <tr><td>${esc(fe('Salaire de base (fixe)','Base salary (fixed)'))}</td><td class="num">${money(r.salary)}</td></tr>
   ${bens.map(b=>`<tr><td>${esc(b.label)} ${b.active===false?badge('gray',fe('Inactif','Inactive')):''}</td><td class="num">${money(b.amount)}</td></tr>`).join('')||`<tr><td class="muted" colspan="2">${esc(fe('Aucun avantage enregistré','No benefit recorded'))}</td></tr>`}
   <tr style="font-weight:700"><td>${esc(fe('Salaire brut mensuel','Monthly gross pay'))}</td><td class="num">${money(gross)}</td></tr></tbody></table></div></div>
   <div class="card" style="margin-top:14px"><div class="card-h"><h3>${esc(fe('Primes','Bonuses'))}</h3></div><div class="card-b col" style="gap:6px">
   <div>${esc(fe('Prime journalière : ','Daily bonus: '))}<b>${money(r.dailyBonus||0)}</b> <span class="muted sm">${esc(fe('(retard : moitié ; absent, congé, malade : rien)','(late: half; absent, leave, sick: none)'))}</span></div>
   <div>${esc(fe('Prime en cours ('+mLabel(m)+') : ','Current bonus ('+mLabel(m)+'): '))}<b>${money(c.total)}</b> <span class="muted sm">${esc(fe('provisoire','provisional'))}</span></div>
   ${hist.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(fe('Mois','Month'))}</th><th class="num">${esc(fe('Total','Total'))}</th><th>${esc(fe('Payée le','Paid on'))}</th><th></th></tr></thead><tbody>${hist.map(p=>`<tr><td>${esc(mLabel(p.month))}</td><td class="num">${money(p.total)}</td><td>${esc(fmtDate(p.paidAt))}</td><td class="num"><button class="btn sm" data-act="prime-slip" data-id="${p.id}">${ic('file','s')}</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="muted sm">${esc(fe('Aucune prime payée pour le moment.','No bonus paid yet.'))}</div>`}
   </div></div>`;
}
/* ---------- page « Paiement des primes » ---------- */
function primeMonths(){return monthsBack(6).slice().reverse()}
function primeState(m,db){
  const cur=mKey(today());if(m>=cur)return 'open';
  return today()>=primeDue(m,db)?'due':'early';
}
VIEWS['prime-pay']=()=>{
  const db=curDB(),cx=S.ctx.prime=S.ctx.prime||{};const ms=primeMonths();
  if(!cx.month||!ms.includes(cx.month))cx.month=monthsBack(2)[0];
  const m=cx.month,st=primeState(m,db),due=primeDue(m,db),rows=primeRows(db,m);
  const todo=rows.filter(c=>!c.paid&&c.total>0);const canPay=can('hr','validate')&&st!=='open';
  const stBadge=st==='open'?badge('orange',fe('Mois en cours : montants provisoires','Current month: provisional amounts')):st==='due'?badge('green',fe('Échéance atteinte','Due date reached')):badge('blue',fe('Avant l’échéance','Before the due date'));
  const days=Math.round((new Date(due+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);
  const dueTxt=st==='early'?fe('Paiement prévu le '+fmtDate(due)+' (dans '+days+' jour(s)).','Payment planned on '+fmtDate(due)+' (in '+days+' day(s)).'):st==='due'?fe('Paiement prévu le '+fmtDate(due)+'.','Payment planned on '+fmtDate(due)+'.'):fe('Le mois n’est pas terminé : la prime sera payable le '+fmtDate(due)+'.','The month is not over: the bonus will be payable on '+fmtDate(due)+'.');
  const tot=sum(rows,c=>c.paid?c.paid.total:c.total);
  const row=c=>{
    const e=c.empId&&getRec('employees',c.empId);const p=c.paid;
    const tot_=p?p.total:c.total;
    const act=p?`<button class="btn sm" data-act="prime-slip" data-id="${p.id}">${ic('file','s')} ${esc(fe('Fiche','Slip'))}</button>`:(c.total>0&&canPay?`<button class="btn sm pri" data-act="prime-one" data-emp="${esc(c.empId)}" data-m="${m}">${esc(fe('Payer cet agent','Pay this agent'))}</button>`:'');
    const nw='style="white-space:nowrap"';
    return `<tr><td style="min-width:130px"><b>${esc(e?e.name:'—')}</b><div class="xs muted">${esc(e?refLabel('positions',e.position):'')}</div></td>
     <td class="num hide-s" ${nw}>${p?p.full:c.full} · ${p?p.half:c.half} · ${p?p.absent:c.absent+c.leave+c.sick}</td>
     <td class="num hide-s" ${nw}>${money(p?p.dailyAmt:c.dailyAmt)}</td><td class="num hide-s" ${nw}>${money(p?p.otAmt:c.otAmt)}<div class="xs muted">${esc(hm(p?p.otH:c.otH))}</div></td><td class="num hide-s" ${nw}>${money(p?p.manual:c.manual)}</td>
     <td class="num" ${nw}><b>${money(tot_)}</b></td><td ${nw}>${p?badge('green',fe('Payée','Paid'))+`<div class="xs muted">${esc(fmtDate(p.paidAt))}</div>`:tot_>0?badge(st==='open'?'orange':'blue',st==='open'?fe('Provisoire','Provisional'):fe('À payer','To pay')):badge('gray',fe('Rien à payer','Nothing due'))}${act?`<div style="margin-top:4px">${act}</div>`:''}</td></tr>`;
  };
  const head=`<div class="row" style="gap:8px;flex-wrap:wrap"><label class="l" for="prm-month" style="margin:0">${esc(fe('Mois de la prime','Bonus month'))}</label><select id="prm-month" class="sel" style="width:auto" data-cx="prime.month">${ms.map(x=>`<option value="${x}" ${x===m?'selected':''}>${esc(mLabel(x))}</option>`).join('')}</select>${canPay&&todo.length?`<button class="btn pri" data-act="prime-bulk" data-m="${m}">${ic('users','s')} ${esc(fe('Payer en masse ('+todo.length+')','Pay in bulk ('+todo.length+')'))}</button>`:''}</div>`;
  return pageHead(['Ressources humaines','Human resources'],['Paiement des primes','Bonus payment'],['La prime = prime journalière (selon l’heure d’arrivée) + heures supplémentaires + primes saisies par les responsables. Elle est payée à part du salaire.','The bonus = daily bonus (based on arrival time) + overtime + bonuses entered by managers. It is paid separately from the salary.'],head)+
  `<div class="alert info" style="margin-bottom:14px">${ic('info','s')}<div>${stBadge} ${esc(dueTxt)} ${esc(fe('Règle : à l’heure ou en avance = prime entière ; en retard = moitié ; absent, congé ou malade = aucune prime.','Rule: on time or early = full bonus; late = half; absent, on leave or sick = no bonus.'))}</div></div>
  <div class="grid g4" style="margin-bottom:14px">${kpiCard(['Total du mois','Month total'],money(tot))}${kpiCard(['Restant à payer','Still to pay'],money(sum(todo,c=>c.total)))}${kpiCard(['Agents à payer','Agents to pay'],String(todo.length))}${kpiCard(['Heures supplémentaires','Overtime'],hm(sum(rows,c=>c.paid?c.paid.otH:c.otH)))}</div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(fe('Employé','Employee'))}</th><th class="num hide-s">${esc(fe('Jours','Days'))}<div class="xs muted" style="text-transform:none;font-weight:400">${esc(fe('entiers · retard · sans prime','full · late · none'))}</div></th><th class="num hide-s">${esc(fe('Prime journalière','Daily bonus'))}</th><th class="num hide-s">${esc(fe('Heures sup.','Overtime'))}</th><th class="num hide-s">${esc(fe('Saisies','Entered'))}</th><th class="num">${esc(fe('Total','Total'))}</th><th>${esc(fe('Statut','Status'))}</th></tr></thead><tbody>${rows.map(row).join('')||`<tr><td colspan="7" class="muted">${esc(fe('Aucun employé','No employee'))}</td></tr>`}</tbody></table></div></div>`;
};
function primePayDlg(list,m){
  const db=curDB(),st=primeState(m,db),due=primeDue(m,db);const tot=r2(sum(list,c=>c.total));
  const names=list.length===1?(list[0].emp?list[0].emp.name:''):list.length+' '+fe('agents','agents');
  openMini({title:list.length===1?['Payer la prime','Pay the bonus']:['Payer les primes en masse','Pay bonuses in bulk'],submitLabel:['Payer','Pay'],
   note:[names+' — '+mLabel(m)+' — '+money(tot)+(st==='early'?'. '+'Attention : l’échéance est le '+fmtDate(due)+'.':''),names+' — '+mLabel(m)+' — '+money(tot)+(st==='early'?'. Warning: the due date is '+fmtDate(due)+'.':'')],
   fields:[['method','select',['Mode de paiement','Payment method'],{req:1,opts:PAY_METHODS,def:'cash'}]],values:{method:'cash'},
   onSubmit:v=>{
     if(!guard('hr','validate'))return false;
     const d=curDB();const fresh=list.map(c=>primeCalc(d,c.empId,m)).filter(c=>!c.paid&&c.total>0);
     if(!fresh.length){toast('error',lb(['Rien à payer','Nothing to pay']));return false}
     const recs=fresh.map(c=>primeCreate(d,c,{method:v.method,by:S.user.name}));
     primePostJE(d,recs,v.method,'Primes '+m);
     logAct((recs.length===1?'Prime payée : '+refLabel('employees',recs[0].emp):'Primes payées en masse ('+recs.length+')')+' — '+mLabel(m),'hr');
     okToast(recs.length===1?['Prime payée','Bonus paid']:['Primes payées','Bonuses paid'],(recs.length===1?refLabel('employees',recs[0].emp)+' — ':recs.length+' — ')+money(sum(recs,r=>r.total)));
     return true;
   }});
}
ACT['prime-one']=el=>{if(!guard('hr','validate'))return;const db=curDB(),c=primeCalc(db,el.dataset.emp,el.dataset.m);if(c.paid||c.total<=0)return;primePayDlg([c],el.dataset.m)};
ACT['prime-bulk']=el=>{if(!guard('hr','validate'))return;const db=curDB(),m=el.dataset.m,l=primeRows(db,m).filter(c=>!c.paid&&c.total>0);if(!l.length)return;primePayDlg(l,m)};

/* =====================================================================
   Parcours « type QuickBooks » : bouton + Nouveau, transactions récurrentes (traitement),
   taxes, projets et temps
   ===================================================================== */

/* ---------- bouton « + Nouveau » ---------- */
const NEWMENU=[
 {h:['Clients','Customers'],it:[['k','invoices',['Facture','Invoice']],['k','quotes',['Devis','Quote']],['r','pos',['Reçu de caisse (POS)','Cash receipt (POS)'],'sales'],['r','invoices',['Encaisser un paiement','Receive payment']],['k','customers',['Nouveau client','New customer']]]},
 {h:['Fournisseurs','Vendors'],it:[['k','expenses',['Dépense','Expense']],['k','sinvoices',['Facture fournisseur','Supplier invoice']],['k','porders',['Bon de commande','Purchase order']],['r','sinvoices',['Payer une facture','Pay a bill']],['k','screditnotes',['Avoir fournisseur','Vendor credit']],['k','suppliers',['Nouveau fournisseur','New supplier']]]},
 {h:['Employés et temps','Employees & time'],it:[['r','payruns',['Lancer la paie','Run payroll']],['k','timesheets',['Temps passé','Time entry']],['k','projects',['Projet','Project']],['k','employees',['Nouvel employé','New employee']]]},
 {h:['Autres','Other'],it:[['k','jentries',['Écriture comptable','Journal entry']],['k','recurring',['Transaction récurrente','Recurring transaction']],['k','products',['Produit ou service','Product or service']]]}
];
function newMenuCols(){return NEWMENU.map(c=>({h:c.h,it:c.it.filter(x=>x[0]==='k'?rcan(x[1],'create'):(rcan(x[3]||x[1],'create')&&routeAllowed(x[1])))})).filter(c=>c.it.length)}
function newBtnHtml(){
  if(!S.user||S.user.central||!newMenuCols().length)return '';
  return `<div class="rel ddwrap"><button class="btn pri" data-act="dd" data-id="new" aria-haspopup="true" aria-label="${esc(lb(['Nouveau','New']))}">${ic('plus','s')}<span class="hide-s"> ${esc(lb(['Nouveau','New']))}</span></button><div data-dd="new">${S.ui.dd==='new'?newMenuHtml():''}</div></div>`;
}
function newMenuHtml(){
  return `<div class="dd newmenu" role="menu">${newMenuCols().map(c=>`<div class="col"><div class="hd">${esc(lb(c.h))}</div>${c.it.map(x=>`<button class="it" role="menuitem" data-act="new-go" ${x[0]==='k'?`data-k="${x[1]}"`:`data-r="${x[1]}"`}>${esc(lb(x[2]))}</button>`).join('')}</div>`).join('')}</div>`;
}

/* ---------- notifications internes ---------- */
function pushNotif(db,n){if(db.notifs.some(x=>x.id===n.id))return false;db.notifs.unshift(Object.assign({ts:nowISO(),read:false,prio:'normal'},n));return true}

/* ---------- transactions récurrentes : traitement des échéances ---------- */
function recAuto(db){
  let made=0,rem=0;if(roMode())return {made,rem};
  db.recurring.forEach(r=>{
    if(r.status!=='active'||r.mode==='unscheduled'||r.next>today())return;
    const cat=r.type==='invoice'?'sales':'finance',mod=r.type==='invoice'?'sales':r.type==='bill'?'purchases':'accounting';
    if(r.mode==='scheduled'){
      let g=0;while(r.status==='active'&&r.next<=today()&&g++<12){
        const rec=recGenerate(db,r,true);made++;
        const st=r.type==='expense'?['à valider','to approve']:['brouillon','draft'];
        pushNotif(db,{id:'rc_'+r.id+'_'+rec.id,cat,mod,t:['Transaction récurrente créée','Recurring transaction created'],x:[r.name+' → '+rec.number+' ('+st[0]+')',r.name+' → '+rec.number+' ('+st[1]+')'],route:REC_TARGET[r.type]});
      }
    }else if(r.mode==='reminder'){
      if(pushNotif(db,{id:'rr_'+r.id+'_'+r.next,cat,mod:'accounting',t:['Rappel : transaction récurrente','Reminder: recurring transaction'],x:[r.name+' est à créer (échéance '+fmtDate(r.next)+').',r.name+' is ready to create (due '+fmtDate(r.next)+').'],route:'recurring'}))rem++;
    }
  });
  return {made,rem};
}
ACT['rec-run']=()=>{
  if(!guard('accounting','create'))return;
  const r=recAuto(curDB());
  if(r.made||r.rem){toast('success',lb(['Échéances traitées','Due items processed']),lb([r.made+' transaction(s) créée(s), '+r.rem+' rappel(s)',r.made+' created, '+r.rem+' reminder(s)']));afterMutation('recurring')}
  else toast('info',lb(['Aucune échéance à traiter','Nothing due']),lb(['Les modèles planifiés sont à jour.','Scheduled templates are up to date.']));
};
function onCompanyReady(){
  const db=curDB();if(!db||!S.user||S.user.central)return;
  try{recAuto(db)}catch(e){try{console.warn('onCompanyReady',e)}catch(_){}}
}

/* ---------- Taxes ---------- */
function taxRange(k){
  const t=new Date(today()+'T12:00:00');const y=t.getFullYear(),m=t.getMonth(),q=Math.floor(m/3)*3;const D=(yy,mm,dd)=>ymd(new Date(yy,mm,dd,12));
  return {m0:{from:D(y,m,1),to:D(y,m+1,0),l:['Mois en cours','This month']},m1:{from:D(y,m-1,1),to:D(y,m,0),l:['Mois précédent','Last month']},q0:{from:D(y,q,1),to:D(y,q+3,0),l:['Trimestre en cours','This quarter']},q1:{from:D(y,q-3,1),to:D(y,q,0),l:['Trimestre précédent','Last quarter']},y0:{from:D(y,0,1),to:D(y,11,31),l:['Année en cours','This year']},y1:{from:D(y-1,0,1),to:D(y-1,11,31),l:['Année précédente','Last year']}}[k];
}
function taxFigures(db,from,to){
  const L=allLines(db,e=>e.date>=from&&e.date<=to&&String(e.ref||'').indexOf('TAX-')!==0);
  const col=r2(sum(L.filter(l=>l.acct==='4457'),l=>l.credit-l.debit)),ded=r2(sum(L.filter(l=>l.acct==='4456'),l=>l.debit-l.credit));
  const by={};store('invoices').filter(i=>!['draft','cancelled'].includes(i.status)&&i.date>=from&&i.date<=to).forEach(i=>(i.lines||[]).forEach(l=>{const net=(+l.qty||0)*(+l.price||0)*(1-(+l.disc||0)/100);const k=String(+l.tax||0);const o=by[k]||(by[k]={rate:+l.tax||0,base:0,tax:0});o.base+=net;o.tax+=net*((+l.tax||0)/100)}));
  return {col,ded,net:r2(col-ded),rates:Object.values(by).sort((a,b)=>b.rate-a.rate)};
}
VIEWS['tax-center']=()=>{
  const db=curDB();db.taxFilings=db.taxFilings||[];const per=cxv('tax','per','q0');const rg=taxRange(per);const f=taxFigures(db,rg.from,rg.to);const key='TAX-'+per+'-'+rg.from;const done=db.taxFilings.find(x=>x.key===key);const tn=db.settings.fiscal.taxName||'TVA';
  const can_=can('accounting','validate');
  return pageHead(['Taxes','Taxes'],['Centre des taxes','Tax center'],['Taxe collectée sur les ventes, taxe déductible sur les achats et montant à régler pour la période.','Tax collected on sales, deductible tax on purchases and the amount to pay for the period.'],`<select class="sel" style="width:auto" data-cx="tax.per" aria-label="${esc(lb(['Période','Period']))}">${['m0','m1','q0','q1','y0','y1'].map(k=>`<option value="${k}" ${k===per?'selected':''}>${esc(lb(taxRange(k).l))}</option>`).join('')}</select>${rcan('jentries','export')?` <button class="btn" data-act="tax-exp">${ic('download','s')} ${esc(lb(T.export))}</button>`:''}`)+
  `<p class="muted sm" style="margin-top:-6px">${fmtDate(rg.from)} → ${fmtDate(rg.to)} · ${esc(tn)}</p>
  <div class="grid g4" style="margin-bottom:14px">${kpiCard([tn+' collectée',tn+' collected'],money(f.col))}${kpiCard([tn+' déductible',tn+' deductible'],money(f.ded))}${kpiCard([f.net>=0?'Montant à régler':'Crédit de taxe',f.net>=0?'Amount to pay':'Tax credit'],`<span style="color:var(--${f.net>0?'orange':'green'}-text)">${money(Math.abs(f.net))}</span>`)}${kpiCard(['Statut','Status'],done?badge('green',lb(['Réglée le ','Paid on '])+fmtDate(done.date)):f.net>0?badge('orange',lb(['À régler','To pay'])):badge('gray',lb(['Rien à régler','Nothing due'])))}</div>
  ${f.net<0&&!done&&can_?`<div class="alert info" style="margin-bottom:14px">${ic('info','s')}<div style="flex:1">${esc(lb(['La taxe déductible dépasse la taxe collectée : vous avez un crédit à reporter sur la période suivante. Rien n’est à payer.','Deductible tax exceeds tax collected: you have a credit to carry forward to the next period. Nothing is due.']))}</div><button class="btn sm" data-act="tax-carry">${esc(lb(['Reporter le crédit','Carry credit forward']))}</button></div>`:''}
  ${f.net>0&&!done?`<div class="alert info" style="margin-bottom:14px">${ic('info','s')}<div style="flex:1">${esc(lb(['Enregistrer le règlement solde les comptes de taxe et débite le compte de trésorerie choisi.','Recording the payment clears the tax accounts and debits the chosen cash account.']))}</div>${can_?`<button class="btn pri sm" data-act="tax-pay">${esc(lb(['Enregistrer le règlement','Record payment']))}</button>`:''}</div>`:''}
  <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>${esc(lb(['Détail par taux (factures émises)','By rate (issued invoices)']))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(['Taux','Rate']))}</th><th class="num">${esc(lb(['Base hors taxe','Taxable base']))}</th><th class="num">${esc(lb(['Taxe','Tax']))}</th></tr></thead><tbody>${f.rates.map(r=>`<tr><td><b>${fmtNum(r.rate,2)} %</b></td><td class="num tnum">${money(r.base)}</td><td class="num tnum">${money(r.tax)}</td></tr>`).join('')||`<tr><td colspan="3"><div class="empty"><h3>${esc(lb(['Aucune vente sur cette période','No sales in this period']))}</h3></div></td></tr>`}</tbody></table></div></div>
  <div class="card"><div class="card-h"><h3>${esc(lb(['Règlements enregistrés','Recorded payments']))}</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(lb(T.date))}</th><th>${esc(lb(['Période','Period']))}</th><th class="num">${esc(lb(['Montant','Amount']))}</th><th>${esc(lb(['Écriture','Entry']))}</th><th>${esc(lb(['Par','By']))}</th></tr></thead><tbody>${db.taxFilings.map(x=>`<tr><td>${fmtDate(x.date)}</td><td>${fmtDate(x.from)} → ${fmtDate(x.to)}</td><td class="num tnum">${x.carry?badge('blue',lb(['Crédit reporté ','Credit carried '])+money(x.net)):money(x.net)}</td><td><b>${esc(x.entry)}</b></td><td>${esc(x.who)}</td></tr>`).join('')||`<tr><td colspan="5"><div class="empty"><h3>${esc(lb(['Aucun règlement enregistré','No payment recorded']))}</h3></div></td></tr>`}</tbody></table></div></div>`;
};
ACT['tax-exp']=()=>{if(!guard('jentries','export'))return;const db=curDB(),per=cxv('tax','per','q0'),rg=taxRange(per),f=taxFigures(db,rg.from,rg.to);openExportData(['Centre des taxes','Tax center'],['Période','Taxe collectée','Taxe déductible','Net'],[[rg.from+' → '+rg.to,f.col,f.ded,f.net]])};
ACT['tax-carry']=()=>{
  if(!guard('accounting','validate'))return;const db=curDB(),per=cxv('tax','per','q0'),rg=taxRange(per),f=taxFigures(db,rg.from,rg.to),key='TAX-'+per+'-'+rg.from;
  if(f.net>=0||(db.taxFilings||[]).some(x=>x.key===key))return;
  confirmDlg({title:['Reporter le crédit de taxe ?','Carry the tax credit forward?'],text:[`Crédit de ${money(-f.net)} reporté sur la période suivante. Aucune écriture n’est créée : les comptes de taxe gardent leur solde.`,`Credit of ${money(-f.net)} carried to the next period. No entry is posted: the tax accounts keep their balance.`],yes:['Reporter','Carry forward'],onYes:()=>{db.taxFilings.unshift({id:uid('tf'),key,from:rg.from,to:rg.to,net:-f.net,date:today(),entry:'—',who:S.user.name,carry:true});logAct(lb(['Crédit de taxe reporté ','Tax credit carried forward '])+money(-f.net),'accounting');toast('success',lb(['Crédit reporté','Credit carried forward']),money(-f.net));renderMain(true)}});
};
ACT['tax-pay']=()=>{
  if(!guard('accounting','validate'))return;const db=curDB(),per=cxv('tax','per','q0'),rg=taxRange(per),f=taxFigures(db,rg.from,rg.to),key='TAX-'+per+'-'+rg.from;
  if((db.taxFilings||[]).some(x=>x.key===key)){toast('info',lb(['Déjà réglée','Already paid']),'');return}if(f.net<=0){toast('info',lb(['Rien à régler','Nothing due']),'');return}
  openMini({title:['Régler la taxe','Pay the tax'],submitLabel:['Enregistrer le règlement','Record payment'],note:[`Période ${fmtDate(rg.from)} → ${fmtDate(rg.to)} — montant : <b>${money(f.net)}</b>`,`Period ${fmtDate(rg.from)} → ${fmtDate(rg.to)} — amount: <b>${money(f.net)}</b>`],
   fields:[['method','select',['Payé depuis','Paid from'],{req:1,opts:PAY_METHODS.filter(p=>p[0]!=='card'),def:'bank'}],['date','date',['Date','Date'],{req:1,def:today()}]],
   onSubmit:v=>{const a=pmAcct(v.method);if(balanceOf(a,db)<f.net){toast('error',lb(['Solde insuffisant','Insufficient balance']),lb(['Le compte choisi ne couvre pas ce montant.','The chosen account cannot cover this amount.']));return false}
    const e=postJE(db,{date:v.date,journal:'OD',label:'Règlement taxe '+rg.from+' → '+rg.to,ref:key,lines:[['4457',f.col,0],['4456',0,f.ded],[a,0,f.net]]});if(!e){toast('error',lb(['Écriture impossible','Cannot post']),'');return false}
    db.taxFilings.unshift({id:uid('tf'),key,from:rg.from,to:rg.to,net:f.net,date:v.date,entry:e.number,who:S.user.name});logAct(lb(['Règlement de taxe ','Tax payment '])+money(f.net),'accounting');okToast(['Règlement de taxe enregistré','Tax payment recorded'],e.number);S.modal=null;renderModal();renderMain(true);return false}});
};

/* ---------- Projets et temps ---------- */
const PRJ_ST={active:['En cours','Active','green'],hold:['En pause','On hold','orange'],done:['Terminé','Completed','gray']};
const tsAmount=(t,db)=>{if(!t.billable)return 0;const p=(db||curDB()).projects.find(x=>x.id===t.project);return r2((+t.hours||0)*(+t.rate||(p?+p.rate:0)||0))};
const prjStats=(p,db)=>{db=db||curDB();const T_=db.timesheets.filter(t=>t.project===p.id);const ex=db.expenses.filter(e=>e.project===p.id&&e.status!=='refused');return {T_,hours:sum(T_,t=>+t.hours||0),billable:sum(T_.filter(t=>t.billable),t=>+t.hours||0),value:sum(T_,t=>tsAmount(t,db)),unbilled:sum(T_.filter(t=>!t.invoice),t=>tsAmount(t,db)),billed:sum(T_.filter(t=>t.invoice),t=>tsAmount(t,db)),exp:sum(ex,e=>e.amount),ex}};
def('projects',{mod:'sales',title:['Projets','Projects'],single:['Projet','Project'],num:'PRJ',
 sub:['Suivez le temps passé, les dépenses et la rentabilité de chaque projet client, puis facturez le temps non facturé.','Track time, expenses and profitability for each customer project, then bill the unbilled time.'],
 st:PRJ_ST,
 fields:[['name','text',['Nom du projet','Project name'],{req:1,minLen:3,full:1}],['customer','ref',['Client','Customer'],{req:1,ref:'customers'}],['status','status',['Statut','Status'],{}],['start','date',['Début','Start'],{req:1,def:today}],['end','date',['Fin prévue (facultatif)','Planned end (optional)'],{}],['rate','money',['Taux horaire facturable','Billable hourly rate'],{req:1,min:0}],['budget','money',['Budget (facultatif)','Budget (optional)'],{min:0}],F_NOTES],
 cols:[{k:'name',label:['Projet','Project'],render:r=>`<b>${esc(r.name)}</b><div class="xs muted">${esc(r.number)} · ${esc(refLabel('customers',r.customer))}</div>`,sortv:r=>r.name},{k:'status',label:['Statut','Status'],render:r=>statusBadge('projects',r.status)},{id:'h',label:['Heures','Hours'],num:true,sortv:r=>prjStats(r).hours,render:r=>fmtNum(prjStats(r).hours,2)},{id:'v',label:['Valeur du temps','Time value'],num:true,sortv:r=>prjStats(r).value,render:r=>money(prjStats(r).value)},{id:'ub',label:['Non facturé','Unbilled'],num:true,sortv:r=>prjStats(r).unbilled,render:r=>{const u=prjStats(r).unbilled;return u>0?`<b style="color:var(--orange-text)">${money(u)}</b>`:'—'}},{id:'bud',label:['Budget','Budget'],cls:'hide-s',sortv:r=>r.budget?prjStats(r).value/r.budget:0,render:r=>{if(!r.budget)return '—';const p=Math.round(100*(prjStats(r).value+prjStats(r).exp)/r.budget);return `<div class="row" style="min-width:120px"><div class="prog ${p>100?'bad':p>85?'warn':'ok'}" style="flex:1"><i style="width:${Math.min(100,p)}%"></i></div><b class="xs">${p} %</b></div>`}}],filters:['status','customer'],
 kpis:db=>{const A=db.projects.filter(p=>p.status==='active');return [{k:['Projets en cours','Active projects'],v:A.length},{k:['Heures enregistrées','Hours logged'],v:fmtNum(sum(db.timesheets,t=>+t.hours||0),1)},{k:['Temps non facturé','Unbilled time'],v:money(sum(db.timesheets.filter(t=>!t.invoice),t=>tsAmount(t,db)))},{k:['Temps facturé','Billed time'],v:money(sum(db.timesheets.filter(t=>t.invoice),t=>tsAmount(t,db)))}]},
 related:r=>{const s=prjStats(r);const res=s.value-s.exp;return `<dl class="kv" style="margin-top:12px"><dt>${esc(lb(['Heures (dont facturables)','Hours (billable)']))}</dt><dd><b>${fmtNum(s.hours,2)}</b> (${fmtNum(s.billable,2)})</dd><dt>${esc(lb(['Valeur du temps','Time value']))}</dt><dd>${money(s.value)}</dd><dt>${esc(lb(['Déjà facturé','Already billed']))}</dt><dd>${money(s.billed)}</dd><dt>${esc(lb(['Temps non facturé','Unbilled time']))}</dt><dd><b>${money(s.unbilled)}</b></dd><dt>${esc(lb(['Dépenses liées','Linked expenses']))}</dt><dd>${money(s.exp)}</dd><dt>${esc(lb(['Résultat du projet','Project result']))}</dt><dd><b style="color:var(--${res>=0?'green':'red'}-text)">${money(res)}</b></dd>${r.budget?`<dt>${esc(lb(['Budget restant','Budget left']))}</dt><dd>${money(r.budget-s.value-s.exp)}</dd>`:''}</dl>${s.T_.length?`<h3 style="margin:14px 0 6px">${esc(lb(['Dernières saisies de temps','Latest time entries']))}</h3>${s.T_.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(t=>`<div class="list-line"><span>${fmtDate(t.date)} · ${esc(refLabel('employees',t.employee))}</span><span class="sp"></span><span class="muted">${fmtNum(t.hours,2)} h</span>${t.invoice?badge('blue',lb(['Facturé','Billed'])):badge('orange',lb(['Non facturé','Unbilled']))}</div>`).join('')}`:''}`},
 acts:[{id:'bill',label:['Facturer le temps non facturé','Bill unbilled time'],perm:'create',primary:true,icon:'file',when:r=>prjStats(r).T_.some(t=>t.billable&&!t.invoice),confirm:{title:['Créer la facture du temps ?','Create the time invoice?'],text:['Une facture brouillon regroupe le temps facturable ; les saisies passent à « Facturé ».','A draft invoice groups the billable time; entries become “Billed”.']},
   run:(r,db)=>{if(!rcan('invoices','create')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return false}const svc=db.products.find(p=>p.type==='service')||db.products[0];const un=prjStats(r).T_.filter(t=>t.billable&&!t.invoice);if(!un.length||!svc){toast('info',lb(['Rien à facturer','Nothing to bill']),'');return false}
    const by={};un.forEach(t=>{const k=t.employee+'|'+(+t.rate||+r.rate);(by[k]=by[k]||{hours:0,rate:+t.rate||+r.rate}).hours+=+t.hours});
    const inv=mkRec(db,'invoices',{customer:r.customer,lines:Object.values(by).map(x=>({pid:svc.id,qty:r2(x.hours),price:x.rate,disc:0,tax:db.settings.fiscal.vatRate})),kind:'standard',ref:r.number,due:addD(today(),30),paid:0,advance:0,notes:lb(['Temps passé — ','Time spent — '])+r.name});
    un.forEach(t=>{t.invoice=inv.id});addHist(r,lb(['Temps facturé : ','Time billed: '])+inv.number);okToast(['Facture brouillon créée','Draft invoice created'],inv.number)}},
  {id:'done',label:['Marquer terminé','Mark completed'],perm:'edit',when:r=>r.status==='active',run:r=>{r.status='done'}},{id:'reopen',label:['Rouvrir','Reopen'],perm:'edit',when:r=>r.status==='done',run:r=>{r.status='active'}}],
 seed:(db,cx)=>{const co=db.customers.filter(c=>c.type==='company');return [['Refonte du site web',0,'active'],['Audit informatique',1,'active'],['Formation du personnel',2,'done']].map((x,i)=>({id:'pj'+i,number:'PRJ-'+(100+i),name:x[0],customer:co[x[1]].id,status:x[2],start:addD(today(),-70+i*8),end:addD(today(),40-i*20),rate:sprice(cx,18+i*6),budget:sprice(cx,1500+i*600),notes:'',hist:[]}))}});
def('timesheets',{mod:'hr',title:['Temps passé','Time tracking'],single:['Saisie de temps','Time entry'],fem:true,num:'TPS',hist:false,
 sub:['Enregistrez les heures par employé et par projet. Les heures facturables alimentent la facturation des projets.','Log hours per employee and project. Billable hours feed project invoicing.'],
 fields:[['date','date',['Date','Date'],{req:1,def:today}],['employee','ref',['Employé','Employee'],{req:1,ref:'employees'}],['project','ref',['Projet (facultatif)','Project (optional)'],{ref:'projects'}],['hours','number',['Heures','Hours'],{req:1,min:0.25,max:24,step:0.25,def:1}],['billable','switch',['Facturable au client','Billable to customer'],{def:true}],['rate','money',['Taux horaire (facultatif)','Hourly rate (optional)'],{min:0,hint:['Laissez vide pour utiliser le taux du projet.','Leave empty to use the project rate.']}],['note','text',['Description','Description'],{full:1}]],
 cols:[{k:'date',label:['Date','Date'],render:r=>fmtDate(r.date)},{k:'employee',label:['Employé','Employee'],render:r=>esc(refLabel('employees',r.employee)),sortv:r=>refLabel('employees',r.employee)},{k:'project',label:['Projet','Project'],render:r=>r.project?esc(refLabel('projects',r.project)):'—'},{k:'hours',label:['Heures','Hours'],num:true,render:r=>fmtNum(r.hours,2)},{id:'amt',label:['Montant facturable','Billable amount'],num:true,sortv:r=>tsAmount(r),render:r=>r.billable?money(tsAmount(r)):'—'},{id:'bs',label:['Facturation','Billing'],render:r=>!r.billable?badge('gray',lb(['Non facturable','Non-billable'])):r.invoice?badge('blue',lb(['Facturé','Billed'])):badge('orange',lb(['Non facturé','Unbilled']))}],filters:['employee','project'],editable:r=>!r.invoice,deletable:r=>!r.invoice,
 kpis:db=>{const w=addD(today(),-6);return [{k:['Heures (7 jours)','Hours (7 days)'],v:fmtNum(sum(db.timesheets.filter(t=>t.date>=w),t=>+t.hours||0),1)},{k:['Heures facturables','Billable hours'],v:fmtNum(sum(db.timesheets.filter(t=>t.billable),t=>+t.hours||0),1)},{k:['Temps non facturé','Unbilled time'],v:money(sum(db.timesheets.filter(t=>!t.invoice),t=>tsAmount(t,db)))},{k:['Saisies','Entries'],v:db.timesheets.length}]},
 seed:(db,cx)=>{const E=db.employees.filter(e=>e.status!=='ended').slice(0,4);const out=[];if(!E.length)return out;const g=mkRng(9100+cx.sc);
  db.projects.forEach((p,pi)=>{for(let k=0;k<9;k++){const d=addD(today(),-(2+k*5+pi*2));const e=E[(k+pi)%E.length];out.push({id:'ts'+pi+'_'+k,number:'TPS-'+new Date().getFullYear()+'-'+String(out.length+1).padStart(4,'0'),date:d,employee:e.id,project:p.id,hours:[1,1.5,2,2.5,3,4][Math.floor(g()*6)],billable:k%7!==3,rate:'',note:['Réunion de cadrage','Développement','Tests et corrections','Rédaction du rapport','Assistance utilisateur'][k%5],invoice:(p.status==='done'||k>5)?'seed':''})}});
  return out;}});

/* =====================================================================
   Mode connecté : raccordement à l'API KinApp (Back-end).
   Sans adresse d'API (fichier config.js), l'application reste en mode démonstration.
   Principe : l'interface garde ses données en mémoire ; ce module charge les données du serveur
   après la connexion, détecte chaque modification (comparaison avec le dernier état connu),
   l'envoie au serveur, puis relit régulièrement les changements des autres utilisateurs.
   ===================================================================== */
const API_URL=String((typeof window!=='undefined'&&window.KINAPP_API)||'').replace(/\/+$/,'');
const LIVE=!!API_URL;
const LV={mail:false,pref:null,token:null,me:null,cid:null,ro:false,sh:{},ord:{},rev:{},pushing:false,again:false,polling:false,offline:false,fails:0,lastPoll:0,hb:0,ticket:null,presTs:{},pendingRefresh:false,soonT:null,msgT:0};
const LV_PLAT='_platform';
const LV_COLLS=new Set('recurring accounts journals jentries fyears fxrates taxes expenses budgets assets taxFilings suppliers customers drivers vehicles carriers zones deliveries routes texp docs tplvers departments positions employees contracts attendance leaves schedules overtime payitems benefits primehist salaryadv loans trainings evaluations missions incidents announcements payruns payslips timesheets attlog pricehist preq porders receptions sinvoices spayments sreturns screditnotes supdocs savedreports quotes invoices dnotes payments returns refunds promos promocodes qtytiers targets loyalty complaints warranties repairs cashregs cashmoves projects roles members currencies archives apikeys categories units products variants kits movements lots inventories activity notifs logins'.split(' '));
const LV_TOKEN_KEY='kinapp.tok.'+MODE;
const lvTokGet=()=>{try{return sessionStorage.getItem(LV_TOKEN_KEY)}catch(e){return null}};
const lvTokSet=t=>{try{t?sessionStorage.setItem(LV_TOKEN_KEY,t):sessionStorage.removeItem(LV_TOKEN_KEY)}catch(e){}};
const lvRep=(k,v)=>(typeof k==='string'&&k.charAt(0)==='_'&&k!=='')?undefined:v;
const lvStr=o=>JSON.stringify(o,lvRep);
const lvSup=()=>PLATFORM.support||(PLATFORM.support={pres:{},threads:[],calls:[]});
const lvDevice=()=>{const u=navigator.userAgent||'';const b=/Edg\//.test(u)?'Edge':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'Navigateur';const o=/Windows/.test(u)?'Windows':/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':/Mac OS/.test(u)?'macOS':/Linux/.test(u)?'Linux':'';return b+(o?' · '+o:'')};

/* ---------- client HTTP ---------- */
async function lvApi(method,path,body,opt){
  opt=opt||{};const h={};if(body)h['Content-Type']='application/json';if(LV.token&&!opt.anon)h.Authorization='Bearer '+LV.token;
  let r;
  try{r=await fetch(API_URL+path,{method,headers:h,body:body?(typeof body==='string'?body:JSON.stringify(body)):undefined,cache:'no-store'})}
  catch(e){throw {code:'network',status:0,message:'network'}}
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok){const err=Object.assign({code:'http',message:''},j||{});err.status=r.status;if(r.status===401&&LV.token&&!opt.noExpire)lvExpired();throw err}
  return j;
}
function lvExpired(){
  if(!LV.token)return;LV.token=null;lvTokSet(null);
  if(S.stage==='app')uiLogout(lb(['Votre session a expiré ou a été fermée. Reconnectez-vous.','Your session expired or was closed. Please sign in again.']));
}
const lvMsg=e=>e&&e.code==='network'?lb(['Impossible de joindre le serveur. Vérifiez votre connexion.','Cannot reach the server. Check your connection.']):(e&&e.message)||lb(['Erreur inattendue.','Unexpected error.']);

/* ---------- accès aux collections ---------- */
function lvArr(p,c,create){
  if(p===LV_PLAT){
    if(c==='sthreads')return lvSup().threads;if(c==='scalls')return lvSup().calls;if(c==='spres')return null;
    return PLATFORM[c]||(create?(PLATFORM[c]=[]):null);
  }
  const db=DB[p];if(!db)return null;return db[c]||(create?(db[c]=[]):null);
}
function lvCollList(p,write){
  const me=LV.me||{};
  if(p===LV_PLAT){
    const all=['companies','plans','subs','pay','tickets','audit','cusers','sthreads','scalls'];
    if(!write)return all;
    return me.central?all:(me.agent?[]:['pay','tickets','sthreads','scalls']);
  }
  const db=DB[p];if(!db)return [];
  if(me.agent&&write)return ['attendance','overtime','attlog','logins','activity'].filter(k=>db[k]);
  return Object.keys(db).filter(k=>k.charAt(0)!=='_'&&Array.isArray(db[k])&&LV_COLLS.has(k));
}
const lvOrderOn=p=>p!==LV_PLAT||!!(LV.me&&LV.me.central);
const lvOrd=p=>LV.ord[p]||(LV.ord[p]={});
const lvSh=p=>LV.sh[p]||(LV.sh[p]={});
const lvMap=(p,c)=>{const sh=lvSh(p);return sh[c]||(sh[c]=new Map())};
function lvReplace(loc,d){for(const k of Object.keys(loc))if(!(k in d)&&k.charAt(0)!=='_')delete loc[k];Object.assign(loc,d)}
function lvReorder(arr,ids){
  const pos=new Map(ids.map((id,i)=>[id,i]));
  const known=[],unk=[];arr.forEach(x=>{(pos.has(String(x.id))?known:unk).push(x)});
  known.sort((a,b)=>pos.get(String(a.id))-pos.get(String(b.id)));
  const out=unk.concat(known);arr.length=0;for(const x of out)arr.push(x);
}
const lvIds=arr=>arr.filter(x=>x&&x.id!=null).map(x=>String(x.id));

/* ---------- chargement complet d'une partition ---------- */
function lvLoadFull(p,part,target){
  const by={},ords={};let settings=null;
  for(const r of part.recs){if(r.c==='__order')ords[r.id]=r.d;else if(r.c==='__settings'){if(!r.del)settings=Object.assign({},r.d)}else(by[r.c]||(by[r.c]=[])).push(r)}
  if(settings)delete settings.id;
  for(const c of Object.keys(by)){
    if(c==='spres'){const m=lvMap(p,c),pr=lvSup().pres;by[c].forEach(r=>{if(r.del)return;lvSetPres(r.d);m.set(r.id,JSON.stringify(r.d))});continue}
    const arr=target(c);if(!arr)continue;
    const list=by[c].filter(r=>!r.del).reverse().map(r=>r.d);   /* plus récents d'abord */
    if(ords[c])lvReorder(list,ords[c]);
    arr.length=0;list.forEach(x=>arr.push(x));
    const m=lvMap(p,c);m.clear();arr.forEach(x=>{if(x&&x.id!=null)m.set(String(x.id),lvStr(x))});
    if(lvOrderOn(p))lvOrd(p)[c]=lvIds(arr).join(',');
  }
  Object.keys(ords).forEach(c=>{if(!by[c]&&lvOrderOn(p))lvOrd(p)[c]=''});
  return settings;
}
function lvSetPres(d){const pr=lvSup().pres;LV.presTs[d.id]=d.ts||0;pr[d.id]=(Date.now()-(d.ts||0)<180000||(LV.me&&d.id===LV.me.id))?d.v:'offline'}
function lvSweepPres(){const pr=lvSup().pres;Object.keys(LV.presTs).forEach(id=>{if(LV.me&&id===LV.me.id)return;if(Date.now()-LV.presTs[id]>=180000&&pr[id]&&pr[id]!=='offline')pr[id]='offline'})}

/* ---------- base vierge d'une nouvelle entreprise ---------- */
function lvBlank(cid){
  const co=PLATFORM.companies.find(c=>c.id===cid);
  RND=mkRng(cid.split('').reduce((s,ch)=>s*31+ch.charCodeAt(0),17));
  const db=DB[cid],sc=lvScale(co),cx={co,sc,ci:co.cc==='CI'};
  db.settings=defaultSettings(co);
  Object.assign(db.settings.company,{rccm:'',idnat:'',taxId:'',address:'',phone:'',website:'',email:LV.me.email||''});
  ['categories','units','accounts','journals','taxes','currencies'].forEach(k=>{const r=RES[k];if(r&&r.seed)db[k]=r.seed(db,cx)});
  const rl=RES.roles.seed(db,cx);db.roles=rl.filter(x=>x.system);
  db.fyears=RES.fyears.seed(db,cx).filter(f=>f.status==='open');
  db.members=[{id:'m_'+LV.me.id,uid:LV.me.id,name:LV.me.name,email:LV.me.email,phone:LV.me.phone||'',role:LV.me.mem[cid]||'owner',status:'active',last:today()}];
  db.customers=[{id:'cu_walk',number:'CLI-000',name:'Client comptoir',type:'individual',phone:'',email:'',address:'',city:co.city||'',tier:'retail',discount:0,status:'active',credit:0,hist:[],createdAt:today()}];
}
const lvScale=co=>co.currency==='XOF'||co.currency==='XAF'?600:co.currency==='CDF'?2800:co.currency==='KES'?130:1;
function lvMakeDB(cid,part){
  const co=PLATFORM.companies.find(c=>c.id===cid);
  const db={activity:[],notifs:[],_mvv:0,cid,sc:lvScale(co),attlog:[],taxFilings:[]};DB[cid]=db;
  RES_ORDER.forEach(k=>{const r=RES[k];if(r.scope==='platform'||r.noSeed)return;db[k]=[]});
  const settings=lvLoadFull(cid,part,c=>(db[c]||(LV_COLLS.has(c)?(db[c]=[]):null)));
  if(settings){db.settings=settings;lvMap(cid,'__settings').set('main',lvStr(Object.assign({id:'main'},settings)))}
  else if(part.rev===0){
    if(LV.me.agent||!['owner','admin'].includes(LV.me.mem[cid]))return false;
    lvBlank(cid);
  }else db.settings=defaultSettings(co);
  return true;
}

/* ---------- hydratation après connexion ---------- */
function lvHydrate(r){
  LV.me=r.me;LV.sh={};LV.ord={};LV.rev={};LV.presTs={};
  Object.keys(PLATFORM).forEach(k=>delete PLATFORM[k]);
  Object.assign(PLATFORM,{users:[],cusers:[],plans:[],companies:[],subs:[],pay:[],tickets:[],audit:[],fx:[],sessionsLog:[],support:{pres:{},threads:[],calls:[]}});
  Object.keys(DB).forEach(k=>delete DB[k]);
  const pp=r.parts[LV_PLAT];
  lvLoadFull(LV_PLAT,pp,c=>lvArr(LV_PLAT,c,true));LV.rev[LV_PLAT]=pp.rev;
  const me=Object.assign({},r.me);
  if(!me.central&&!me.agent){
    PLATFORM.users=(r.directory||[]).map(u=>u.id===me.id?Object.assign(u,me):u);
    if(!PLATFORM.users.some(u=>u.id===me.id))PLATFORM.users.push(me);
    S.user=PLATFORM.users.find(u=>u.id===me.id);
  }else S.user=me;
  LV.cid=null;S.liveOk=true;
  if(r.company){
    const part=r.parts[r.company];LV.rev[r.company]=part.rev;
    const ok=lvMakeDB(r.company,part);
    if(!ok){delete DB[r.company];throw {code:'not_ready',message:lb(['L’espace de cette entreprise n’est pas encore initialisé : le propriétaire doit se connecter une première fois.','This company space is not initialised yet: the owner must sign in once first.'])}}
    LV.cid=r.company;
  }
  LV.ro=!!r.ro;
  if(LV.me.central&&LV.me.crole==='support')LV.hb=Date.now();
}

/* ---------- détection des modifications et envoi ---------- */
function lvDiff(p){
  const ops=[];const order=lvOrderOn(p);
  for(const c of lvCollList(p,true)){
    const arr=lvArr(p,c);if(!arr)continue;
    const m=lvMap(p,c),seen=new Set(),ids=[];
    for(const rec of arr){if(!rec||rec.id==null)continue;const id=String(rec.id);if(seen.has(id))continue;seen.add(id);ids.push(id);const j=lvStr(rec);if(m.get(id)!==j)ops.push({c,id,j})}
    for(const id of m.keys())if(!seen.has(id))ops.push({c,id,del:true});
    if(order){const key=ids.join(',');const was=lvOrd(p)[c];if(was!==key&&(ids.length||was))ops.push({c:'__order',id:c,j:JSON.stringify(ids),ord:key,oc:c})}
  }
  const me=LV.me||{};
  if(p!==LV_PLAT&&DB[p]&&!me.agent){const j=lvStr(Object.assign({id:'main'},DB[p].settings));const m=lvMap(p,'__settings');if(m.get('main')!==j)ops.push({c:'__settings',id:'main',j})}
  if(p===LV_PLAT&&me.central&&me.crole==='support'){
    const v=lvSup().pres[me.id];if(v){const m=lvMap(p,'spres');const j=JSON.stringify({id:me.id,v,ts:LV.hb||Date.now()});const cur=m.get(me.id);let same=false;try{const o=JSON.parse(cur);same=o.v===v&&o.ts===(LV.hb||o.ts)}catch(e){}if(!same)ops.push({c:'spres',id:me.id,j})}
  }
  return ops;
}
const lvPending=()=>{try{return lvPartsRead().some(p=>lvDiff(p).length>0)}catch(e){return false}};
const lvPartsRead=()=>[LV_PLAT].concat(LV.cid?[LV.cid]:[]);

function lvApplyOne(p,c,id,d){
  if(c==='__settings'){const db=DB[p];if(!db)return;const nd=Object.assign({},d);delete nd.id;lvReplace(db.settings,nd);lvMap(p,'__settings').set('main',lvStr(Object.assign({id:'main'},db.settings)));return}
  if(c==='spres'){lvSetPres(d);return}
  const arr=lvArr(p,c,true);if(!arr)return;const m=lvMap(p,c);
  const loc=arr.find(x=>x&&String(x.id)===String(id));
  if(loc){lvReplace(loc,d);m.set(String(id),lvStr(loc))}else{arr.unshift(d);m.set(String(id),lvStr(d))}
}
function lvRemoveLocal(p,c,id){const arr=lvArr(p,c);if(!arr)return;const i=arr.findIndex(x=>x&&String(x.id)===String(id));if(i>=0)arr.splice(i,1);lvMap(p,c).delete(String(id))}

async function lvPushPart(p){
  const ops=lvDiff(p);if(!ops.length)return 0;
  let rejected=0,firstMsg='';
  for(let i=0;i<ops.length;){
    let n=0,sz=0;const chunk=[];
    while(i+n<ops.length&&n<400&&sz<1500000){const o=ops[i+n];sz+=(o.j?o.j.length:30)+40;chunk.push(o);n++}
    const body='{"p":'+JSON.stringify(p)+',"ops":['+chunk.map(o=>'{"c":'+JSON.stringify(o.c)+',"id":'+JSON.stringify(o.id)+(o.del?',"del":true':',"d":'+o.j)+'}').join(',')+']}';
    const r=await lvApi('POST','/api/push',body);
    chunk.forEach((o,k)=>{
      const res=r.results[k]||{ok:true};
      if(res.ok){
        if(o.c==='__order'){lvOrd(p)[o.oc]=o.ord;return}
        if(o.c==='spres')lvMap(p,'spres').set(o.id,o.j);
        else if(o.del)lvMap(p,o.c).delete(o.id);else lvMap(p,o.c).set(o.id,o.j);
        return;
      }
      if(o.c==='__order'){lvOrd(p)[o.oc]=o.ord;return}
      rejected++;if(!firstMsg)firstMsg=res.msg||res.why||'';
      if(o.c==='spres')return;
      if(res.cur)lvApplyOne(p,o.c,o.id,res.cur);else lvRemoveLocal(p,o.c,o.id);
    });
    (r.patches||[]).forEach(x=>lvApplyOne(x.p,x.c,x.id,x.d));
    if(r.notices&&r.notices.length)lvNotices(r.notices);
    i+=n;LV.rev[p]=Math.max(LV.rev[p]||0,0);
  }
  if(rejected){toast('error',lb(['Modification refusée par le serveur','Change refused by the server']),firstMsg+(rejected>1?' (+'+(rejected-1)+')':''),6000);lvRefresh()}
  await lvPull(p);
  return ops.length;
}
async function lvFlush(){
  if(!LIVE||!LV.token||!S.user)return;
  if(LV.pushing){LV.again=true;return}
  LV.pushing=true;lvBadge();
  try{
    do{LV.again=false;for(const p of lvPartsRead())await lvPushPart(p)}while(LV.again);
    if(LV.offline){LV.offline=false;LV.fails=0}
  }catch(e){lvNetErr(e)}
  finally{LV.pushing=false;lvBadge()}
}
function lvSoon(ms){if(!LIVE||!LV.token||S.stage!=='app')return;clearTimeout(LV.soonT);LV.soonT=setTimeout(lvFlush,ms==null?700:ms)}
function lvNetErr(e){
  if(e&&e.status===401)return;
  if(e&&e.code==='network'||(e&&e.status>=500)){LV.offline=true;LV.fails++;clearTimeout(LV.soonT);LV.soonT=setTimeout(lvFlush,Math.min(30000,2000*LV.fails));lvBadge();return}
  if(e&&e.status===429){clearTimeout(LV.soonT);LV.soonT=setTimeout(lvFlush,8000);return}
  console.error('API',e);toast('error',lb(['Enregistrement impossible','Could not save']),lvMsg(e),6000);
}

/* ---------- lecture des changements ---------- */
function lvApplyRecs(p,recs){
  let changed=0;const by={},ords={};
  for(const r of recs){if(r.c==='__order')ords[r.id]=r.d;else(by[r.c]||(by[r.c]=[])).push(r)}
  for(const c of Object.keys(by)){
    if(c==='__settings'){
      const db=DB[p];if(!db)continue;const m=lvMap(p,c);
      by[c].forEach(r=>{if(r.del)return;const cur=lvStr(Object.assign({id:'main'},db.settings));if(m.get('main')!==undefined&&m.get('main')!==cur)return;const nd=Object.assign({},r.d);delete nd.id;lvReplace(db.settings,nd);const nj=lvStr(Object.assign({id:'main'},db.settings));m.set('main',nj);if(nj!==cur)changed++});
      continue;
    }
    if(c==='spres'){const m=lvMap(p,c);by[c].forEach(r=>{if(r.del)return;if(LV.me&&r.id===LV.me.id)return;lvSetPres(r.d);m.set(r.id,JSON.stringify(r.d));changed++});continue}
    if(c!=='audit'&&!lvCollList(p,false).includes(c)&&p===LV_PLAT)continue;
    const arr=lvArr(p,c,LV_COLLS.has(c)||p===LV_PLAT);if(!arr)continue;
    const m=lvMap(p,c);const ix=new Map();arr.forEach(x=>{if(x&&x.id!=null)ix.set(String(x.id),x)});const fresh=[];
    for(const r of by[c]){
      const loc=ix.get(r.id);
      if(r.del){if(loc){const mj=m.get(r.id);if(mj!==undefined&&mj!==lvStr(loc))continue;arr.splice(arr.indexOf(loc),1);ix.delete(r.id);changed++}m.delete(r.id);continue}
      if(loc){const cur=lvStr(loc),mj=m.get(r.id);if(mj!==undefined&&mj!==cur)continue;if(lvStr(r.d)===cur){m.set(r.id,cur);continue}lvReplace(loc,r.d);m.set(r.id,lvStr(loc));changed++}
      else{fresh.push(r.d);ix.set(r.id,r.d);m.set(r.id,lvStr(r.d));changed++}
    }
    if(fresh.length){if(ords[c])fresh.forEach(x=>arr.push(x));else fresh.slice().reverse().forEach(x=>arr.unshift(x))}
    if(ords[c]){lvReorder(arr,ords[c])}
    if(lvOrderOn(p)&&(fresh.length||ords[c]))lvOrd(p)[c]=lvIds(arr).join(',');
  }
  Object.keys(ords).forEach(c=>{if(by[c])return;const arr=lvArr(p,c);if(arr&&lvOrderOn(p)){lvReorder(arr,ords[c]);lvOrd(p)[c]=lvIds(arr).join(',');changed++}});
  return changed;
}
async function lvPull(p){
  const r=await lvApi('GET','/api/pull?p='+encodeURIComponent(p)+'&since='+(LV.rev[p]||0));
  const part=r.part;if(r.ro!==undefined&&p!==LV_PLAT)LV.ro=!!r.ro;
  const ch=part.recs.length?lvApplyRecs(p,part.recs):0;
  LV.rev[p]=Math.max(LV.rev[p]||0,part.rev);
  return ch;
}
async function lvPoll(){
  LV.polling=true;
  try{let ch=0;for(const p of lvPartsRead())ch+=await lvPull(p);lvSweepPres();if(LV.offline){LV.offline=false;LV.fails=0;lvSoon(100)}if(ch)lvRefresh();lvBadge()}
  catch(e){lvNetErr(e)}finally{LV.polling=false}
}
function lvRefresh(){
  if(S.modal||S.confirm||S.ctx.sfDirty){LV.pendingRefresh=true;return}
  LV.pendingRefresh=false;
  try{renderTopbar();renderSidebar();renderMain(true);if(typeof renderChat==='function')renderChat();if(typeof renderCallBar==='function')renderCallBar()}catch(e){console.error(e)}
}
function lvTick(){
  if(!LIVE||!LV.token||S.stage!=='app'||!S.user)return;
  const now=Date.now();
  if(LV.pendingRefresh&&!S.modal&&!S.confirm&&!S.ctx.sfDirty)lvRefresh();
  if(S.user.central&&S.user.crole==='support'&&now-LV.hb>60000){LV.hb=now;lvSoon(50)}
  const sup=['support','sup-inbox'].includes(S.route)||S.ui.chat;
  const every=(document.hidden?30000:(sup?2500:6000))*(LV.offline?3:1);
  if(now-LV.lastPoll<every||LV.pushing||LV.polling)return;
  LV.lastPoll=now;lvPoll();
}
if(LIVE){
  setInterval(lvTick,1000);
  setInterval(()=>lvSoon(0),5000);
  ['click','change','submit','keyup'].forEach(ev=>document.addEventListener(ev,()=>lvSoon(),true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)lvSoon(0);else{LV.lastPoll=0}});
  window.addEventListener('beforeunload',e=>{if(LV.token&&S.stage==='app'&&(LV.pushing||lvPending())){e.preventDefault();e.returnValue=''}});
  const st=document.createElement('style');st.textContent='#kasync{position:fixed;left:12px;bottom:12px;z-index:60;padding:7px 12px;border-radius:999px;font-size:12px;background:var(--surface,#fff);color:var(--text,#111);border:1px solid var(--line,#ddd);box-shadow:0 2px 10px rgba(0,0,0,.12);display:none;max-width:calc(100vw - 24px)}#kasync.off{display:block;border-color:#F97316;color:#9A3412}#kasync.sav{display:block}';
  document.head.appendChild(st);
  const bd=document.createElement('div');bd.id='kasync';bd.setAttribute('role','status');document.body.appendChild(bd);
}
function lvBadge(){
  const el=document.getElementById('kasync');if(!el)return;
  if(LV.offline){el.className='off';el.textContent=lb(['Hors ligne : vos modifications seront envoyées au retour de la connexion.','Offline: your changes will be sent when the connection is back.'])}
  else if(LV.pushing){el.className='sav';el.textContent=lb(['Enregistrement…','Saving…'])}
  else{el.className='';el.textContent=''}
}

/* ---------- comptes créés : identifiants à transmettre ---------- */
function lvNotices(list){
  const pill=v=>'<span class="code-pill"><code>'+esc(v)+'</code><button type="button" class="iconbtn sm" data-act="copy-code" data-v="'+esc(v)+'" aria-label="'+esc(lb(['Copier','Copy']))+'">'+ic('copy','s')+'</button></span>';
  const row=(l,v)=>'<div class="sm" style="margin-top:4px">'+esc(lb(l))+pill(v)+'</div>';
  const html=list.map(n=>n.type==='activation'
    ?'<div style="margin-bottom:14px"><b>'+esc(n.name)+'</b> — '+esc(n.company)+'<div class="sm muted" style="margin:4px 0">'+esc(lb(['E-mail : ','E-mail: ']))+esc(n.email)+'</div>'+row(['Code entreprise (permanent) : ','Company code (permanent): '],n.code)+row(['Clé d’activation (7 jours) : ','Activation key (7 days): '],n.key)+'<div class="xs muted" style="margin-top:6px">'+esc(lb(['Le responsable choisit « Première connexion », saisit ces informations et crée lui-même son mot de passe.','The manager chooses “First sign-in”, enters these details and creates their own password.']))+'</div></div>'
    :n.type==='account'
    ?'<div style="margin-bottom:12px"><b>'+esc(n.name)+'</b> — '+esc(n.company)+'<div class="sm muted" style="margin:4px 0">'+esc(lb(['E-mail : ','E-mail: ']))+esc(n.email)+'</div>'+row(['Mot de passe temporaire : ','Temporary password: '],n.password)+'</div>'
    :n.type==='reset'
    ?'<div style="margin-bottom:12px"><b>'+esc(n.name)+'</b><div class="sm muted" style="margin:4px 0">'+esc(n.email)+'</div>'+row(['Nouveau mot de passe temporaire : ','New temporary password: '],n.password)+'</div>'
    :'<div style="margin-bottom:12px"><b>'+esc(n.name)+'</b> — '+esc(n.company)+'<div class="sm muted">'+esc(lb(['Ce compte existait déjà : il a été rattaché à l’entreprise, son mot de passe est inchangé.','This account already existed: it was linked to the company, its password is unchanged.']))+'</div>'+(n.code?row(['Code entreprise (permanent) : ','Company code (permanent): '],n.code):'')+'</div>').join('');
  openMini({title:['Identifiants à transmettre','Credentials to hand over'],submitLabel:['J’ai noté les identifiants','I have noted the credentials'],
    note:['Ces mots de passe et clés ne seront plus jamais affichés. Le code entreprise reste consultable dans la fiche de l’entreprise.','These passwords and keys will never be shown again. The company code stays available in the company record.'],
    fields:[['creds','html',['Comptes','Accounts'],{render:()=>html}]],onSubmit:()=>true});
}

/* ---------- connexion, double authentification, nouveau mot de passe ---------- */
function lvAuthErr(e){
  const c=e&&e.code;
  if(c==='network')return lvMsg(e);
  if(c==='wrong_space')return e.want==='admin'
    ?lb(MODE==='all'?['Ce compte appartient à l’administration KinApp : utilisez l’espace « Administration KinApp ».','This account belongs to KinApp administration: use the “KinApp administration” space.']:['Ce compte appartient à l’administration KinApp : il se connecte sur la page d’administration, pas sur la page des entreprises.','This account belongs to KinApp administration: it signs in on the administration page, not on the companies’ page.'])
    :lb(MODE==='all'?['Ce compte est un compte entreprise : utilisez l’espace « Entreprise ».','This is a company account: use the “Company” space.']:['Ce compte est un compte entreprise : il se connecte sur la page de l’application des entreprises, pas sur cette page d’administration.','This is a company account: it signs in on the companies’ application page, not on this administration page.']);
  if(c==='suspended')return lb(['Ce compte est suspendu. Contactez l’administration KinApp.','This account is suspended. Contact KinApp administration.']);
  if(c==='locked')return lb(['Trop de tentatives. Compte bloqué temporairement : réessayez dans ','Too many attempts. Account temporarily locked: try again in '])+(e.wait||'')+' s.';
  if(c==='bad_credentials')return (S.auth.space==='admin'?lb(['Identifiant ou mot de passe incorrect.','Incorrect identifier or password.']):lb(['E-mail, mot de passe ou code d’accès incorrect.','Incorrect e-mail, password or access code.']))+(e.left!=null?' ('+e.left+lb([' essai(s) restant(s))',' attempt(s) left)']):'');
  if(c==='agent_ended')return lb(['Votre contrat est terminé : cet accès est fermé. Contactez votre employeur.','Your contract has ended: this access is closed. Contact your employer.']);
  if(c==='company_unavailable')return lb(['L’espace de cette entreprise est indisponible. Contactez votre employeur.','This company’s space is unavailable. Contact your employer.']);
  if(c==='bad_code')return lb(['Code incorrect. Réessayez.','Wrong code. Try again.'])+(e.left!=null?' ('+e.left+')':'');
  if(c==='code_required')return lb(['Responsable : saisissez le code de votre entreprise (reçu à la création de l’espace).','Manager: enter your company code (received when the space was created).']);
  if(c==='bad_company_code')return lb(['Code entreprise incorrect.','Wrong company code.'])+(e.left!=null?' ('+e.left+lb([' essai(s) restant(s))',' attempt(s) left)']):'');
  if(c==='not_activated')return lb(['Mot de passe non créé : utilisez « Première connexion du responsable » avec votre code entreprise et votre clé d’activation.','Password not created yet: use “Manager’s first sign-in” with your company code and activation key.']);
  if(c==='bad_activation')return lb(['Informations incorrectes ou clé expirée. Vérifiez le code entreprise, l’e-mail et la clé reçus.','Incorrect details or expired key. Check the company code, e-mail and key you received.']);
  if(c==='bad_reset')return lb(['Code incorrect ou expiré. Demandez un nouveau code.','Wrong or expired code. Request a new one.']);
  if(c==='mail_off')return lb(['L’envoi d’e-mails n’est pas activé sur ce serveur.','E-mail sending is not enabled on this server.']);
  if(c==='rate')return lb(['Trop de demandes. Réessayez dans quelques minutes.','Too many requests. Try again in a few minutes.']);
  if(c==='bad_confirm')return lb(['Mot de passe de confirmation incorrect.','Wrong confirmation password.'])+(e.left!=null?' ('+e.left+')':'');
  if(c==='confirm_not_set')return lb(['Aucun mot de passe de confirmation n’est défini sur le serveur (variable ADMIN_CONFIRM_PASSWORD).','No confirmation password is set on the server (ADMIN_CONFIRM_PASSWORD variable).']);
  if(c==='ticket')return lb(['Étape de connexion expirée. Recommencez.','Sign-in step expired. Start again.']);
  if(c==='weak')return lb(['Mot de passe trop faible : 8 caractères min. avec majuscule, minuscule et chiffre.','Password too weak: 8+ characters with upper case, lower case and a digit.']);
  if(c==='same')return lb(['Choisissez un mot de passe différent.','Choose a different password.']);
  return lvMsg(e);
}
async function lvLogin(){
  const A=S.auth;A.err='';A.msg='';A.busy=true;authRender();
  try{
    const r=await lvApi('POST','/api/auth/login',{id:String(A.id).trim(),secret:A.pw,space:A.space==='admin'?'admin':'company',code:A.space==='admin'?'':String(A.f.code||'').trim()},{anon:true});
    A.busy=false;
    if(r.twofa){LV.ticket=r.ticket;A.mode='otp';A.pw='';authRender();return}
    await lvAfterLogin(r);
  }catch(e){A.busy=false;A.pw='';A.needCode=!!(e&&(e.code==='code_required'||e.code==='bad_company_code'));A.err=lvAuthErr(e);if(S.stage!=='app'){authRender();if(A.needCode){const c=document.getElementById('lg-code');if(c)c.focus()}}}
}
async function lvOtp(code,rec){
  const A=S.auth;A.err='';A.busy=true;authRender();
  try{const r=await lvApi('POST','/api/auth/otp',{ticket:LV.ticket,code,recovery:rec},{anon:true});A.busy=false;await lvAfterLogin(r)}
  catch(e){A.busy=false;A.err=lvAuthErr(e);if(e&&e.code==='ticket')A.mode='login';if(S.stage!=='app')authRender()}
}
async function lvAfterLogin(r){
  const A=S.auth;LV.token=r.token;lvTokSet(r.token);LV.pref=r.company||null;A.f.code='';
  if(r.me.mustChange){S.pending=r.me;A.mode='newpw';A.pw='';A.err='';A.busy=false;authRender();return}
  await lvEnter();
}
function lvInitEmpty(){Object.assign(PLATFORM,{users:[],cusers:[],plans:[],companies:[],subs:[],pay:[],tickets:[],audit:[],fx:[],sessionsLog:[],support:{pres:{},threads:[],calls:[]}})}
async function lvEnter(opt){
  const A=S.auth;
  try{const r=await lvApi('GET','/api/bootstrap'+(LV.pref?'?company='+encodeURIComponent(LV.pref):''),null,{noExpire:!!(opt&&opt.restore)});lvHydrate(r);A.busy=false;completeLogin(S.user,opt);lvSoon(300)}
  catch(e){LV.token=null;lvTokSet(null);A.busy=false;A.mode='login';A.pw='';S.stage='login';A.err=e&&e.code==='not_ready'?e.message:lvAuthErr(e);authRender()}
}
async function lvHealth(){try{const r=await lvApi('GET','/api/health',null,{anon:true});LV.mail=!!r.mail;if(S.stage==='login')authRender()}catch(e){}}
async function lvActivate(f){
  const A=S.auth;A.busy=true;A.err='';authRender();
  try{const r=await lvApi('POST','/api/auth/activate',{code:f.code,email:f.email,key:f.key,password:f.pw},{anon:true});A.busy=false;A.f.acKey='';await lvAfterLogin(r)}
  catch(e){A.busy=false;A.err=lvAuthErr(e);authRender()}
}
async function lvForgot(email){
  const A=S.auth;A.busy=true;A.err='';authRender();
  try{await lvApi('POST','/api/auth/forgot',{email},{anon:true});A.busy=false;A.resetId=email;A.mode='reset';A.msg=lb(['Si ce compte existe, un code à 6 chiffres vient d’être envoyé (valable 15 minutes).','If this account exists, a 6-digit code has just been sent (valid for 15 minutes).']);authRender()}
  catch(e){A.busy=false;A.err=lvAuthErr(e);authRender()}
}
async function lvReset(email,code,pw){
  const A=S.auth;A.busy=true;A.err='';authRender();
  try{await lvApi('POST','/api/auth/reset',{email,resetCode:code,password:pw},{anon:true});A.busy=false;A.mode='login';A.id=email;A.pw='';A.msg=lb(['Mot de passe modifié. Vous pouvez vous connecter.','Password changed. You can now sign in.']);authRender()}
  catch(e){A.busy=false;A.err=lvAuthErr(e);authRender()}
}
async function lvRecover(email){
  const A=S.auth;A.busy=true;A.err='';authRender();
  try{await lvApi('POST','/api/auth/recover-code',{email},{anon:true});A.busy=false;A.mode='login';A.id=email;A.msg=lb(['Si cette adresse est celle d’un responsable, le code entreprise vient d’être envoyé par e-mail.','If this address belongs to a manager, the company code has just been e-mailed.']);authRender()}
  catch(e){A.busy=false;A.err=lvAuthErr(e);authRender()}
}
async function lvNewPw(pw){
  const A=S.auth;A.busy=true;A.err='';authRender();
  try{await lvApi('POST','/api/auth/password',{new:pw});A.busy=false;S.pending=null;await lvEnter()}
  catch(e){A.busy=false;A.err=lvAuthErr(e);authRender()}
}
async function lvRestore(){
  const t=lvTokGet();
  if(!t){S.stage='login';renderAll();return}
  LV.token=t;
  try{const me=(await lvApi('GET','/api/me',null,{noExpire:true})).me;if(me.mustChange)throw {status:401};await lvEnter({restore:true})}
  catch(e){LV.token=null;lvTokSet(null);S.stage='login';if(e&&e.code==='network')S.auth.err=lvMsg(e);renderAll()}
}
async function lvSwitchData(id){
  await lvFlush();
  const r=await lvApi('GET','/api/bootstrap?company='+encodeURIComponent(id));
  const keep=S.user;lvHydrate(r);
  return keep;
}
async function lvLogout(msg){
  try{supOnLogout();if(S.user&&!S.user.central&&!S.user.agent&&S.companyId)logAct('Déconnexion','system')}catch(e){}
  try{await Promise.race([lvFlush(),new Promise(r=>setTimeout(r,3500))])}catch(e){}
  try{await lvApi('POST','/api/auth/logout',{},{noExpire:true})}catch(e){}
  LV.token=null;lvTokSet(null);clearTimeout(LV.soonT);
  uiLogout(msg);
}

/* ---------- compte : mot de passe, 2FA, sessions ---------- */
async function lvChangePw(A){
  const p=A.pw;p.saving=true;renderMain(true);
  try{await lvApi('POST','/api/auth/password',{old:p.cur,new:p.n});A.pw={cur:'',n:'',c:'',err:{},saving:false};logAct('Mot de passe modifié','system');toast('success',lb(['Mot de passe mis à jour','Password updated']));if(S.user)S.user.mustChange=false}
  catch(e){p.saving=false;if(e.code==='bad_old')p.err.cur=lb(['Mot de passe actuel incorrect','Current password is incorrect']);else p.err.n=lvAuthErr(e)}
  renderMain(true);
}
async function lvTfaSetup(){try{const r=await lvApi('POST','/api/auth/2fa/setup',{});S.ctx.acc.otp={err:'',secret:r.secret,url:r.url};renderMain(true)}catch(e){toast('error',lb(['Impossible','Not possible']),lvMsg(e))}}
async function lvTfaEnable(code){
  try{const r=await lvApi('POST','/api/auth/2fa/enable',{code});S.user.twofa=true;S.ctx.acc.otp=null;S.ctx.acc.codes=r.recovery;logAct('Double authentification activée','system');toast('success',lb(['Double authentification activée','Two-factor authentication on']))}
  catch(e){S.ctx.acc.otp.err=lvAuthErr(e)}
  renderMain(true);
}
function lvAskPw(title,onPw){
  openMini({title,submitLabel:['Confirmer','Confirm'],fields:[['pw','password',['Votre mot de passe','Your password'],{req:1}]],values:{pw:''},onSubmit:v=>{onPw(v.pw);return true}});
}
function lvTfaOff(){lvAskPw(['Désactiver la double authentification','Disable two-factor authentication'],async pw=>{
  try{await lvApi('POST','/api/auth/2fa/disable',{password:pw});S.user.twofa=false;S.ctx.acc&&(S.ctx.acc.codes=null);toast('warning',lb(['Double authentification désactivée','Two-factor authentication off']))}
  catch(e){toast('error',lb(['Impossible','Not possible']),e.code==='bad_old'?lb(['Mot de passe incorrect.','Wrong password.']):e.code==='forced'?lb(['Votre entreprise exige la double authentification.','Your company requires two-factor authentication.']):lvMsg(e))}
  renderMain(true)})}
function lvCodesGen(){lvAskPw(['Nouveaux codes de secours','New recovery codes'],async pw=>{
  try{const r=await lvApi('POST','/api/auth/2fa/recovery',{password:pw});S.ctx.acc.codes=r.recovery}
  catch(e){toast('error',lb(['Impossible','Not possible']),e.code==='bad_old'?lb(['Mot de passe incorrect.','Wrong password.']):lvMsg(e))}
  renderMain(true)})}
async function lvLoadSessions(A){
  if(A.sesLoading)return;A.sesLoading=true;
  try{const r=await lvApi('GET','/api/auth/sessions');A.ses=r.sessions.map(s=>Object.assign(s,{place:lb(['Session active','Active session'])}))}catch(e){A.ses=[]}
  A.sesLoading=false;renderMain(true);
}
async function lvSesRevoke(A,id){try{await lvApi('POST','/api/auth/sessions/revoke',id?{id}:{all:true});toast('success',lb(['Appareil déconnecté','Device signed out']));A.ses=null}catch(e){toast('error',lb(['Impossible','Not possible']),lvMsg(e))}renderMain(true)}
async function lvResetPw(accountId,company,email){
  try{const r=await lvApi('POST','/api/admin/reset-password',{accountId,company,email});lvNotices([r.activation?{type:'activation',name:r.name,email:r.email,company:lb(['Nouvel accès','New access']),code:r.activation.code,key:r.activation.key}:{type:'reset',name:r.name,email:r.email,password:r.password}]);logAct('Mot de passe réinitialisé : '+r.name,'settings')}
  catch(e){toast('error',lb(['Réinitialisation impossible','Reset failed']),lvAuthErr(e))}
}
if(LIVE){
  const rp=(label,when,run,cf)=>({id:'resetpw',label,perm:'edit',when,confirm:cf||{title:['Réinitialiser le mot de passe ?','Reset the password?'],text:['Un mot de passe temporaire sera généré ; les sessions de cette personne seront fermées. Vous devrez le lui transmettre.','A temporary password will be generated and this person’s sessions will be closed. You will have to hand it over.']},run});
  RES.members.acts.push(rp(['Réinitialiser le mot de passe','Reset password'],r=>!!r.uid&&r.uid!==(S.user&&S.user.id)&&r.role!=='owner'&&r.status!=='disabled',r=>{lvResetPw(r.uid,S.companyId);return false}));
  RES.cusers.acts=(RES.cusers.acts||[]).concat([rp(['Réinitialiser le mot de passe','Reset password'],r=>r.id!==(S.user&&S.user.id),r=>{lvResetPw(r.id);return false})]);
  RES.companies.acts.push(rp(['Nouvelle clé d’activation du responsable','New activation key for the manager'],r=>!!r.ownerEmail,r=>{lvResetPw(null,null,r.ownerEmail);return false},{title:['Nouvelle clé d’activation ?','New activation key?'],text:['Le mot de passe actuel du responsable est supprimé et ses sessions sont fermées. Il recevra une clé d’activation (7 jours) pour recréer son mot de passe avec le code entreprise, qui ne change pas.','The manager’s current password is removed and their sessions are closed. They get an activation key (7 days) to create a new password with the company code, which does not change.']}));
}

/* ---------- administration : création d'un autre administrateur = mot de passe de confirmation ---------- */
if(LIVE){
  const _openForm=openForm;
  openForm=function(k,id){
    if(k==='cusers'&&!id&&S.user&&S.user.central){
      if(!S.user.main){toast('error',lb(['Action réservée','Reserved action']),lb(['Seul l’administrateur principal crée d’autres administrateurs.','Only the main administrator creates other administrators.']));return}
      openMini({title:['Confirmation requise','Confirmation required'],submitLabel:['Confirmer','Confirm'],
        note:['Pour créer un autre administrateur, saisissez le mot de passe de confirmation (différent de votre mot de passe de connexion).','To create another administrator, enter the confirmation password (different from your sign-in password).'],
        fields:[['pw','password',['Mot de passe de confirmation','Confirmation password'],{req:1}]],values:{pw:''},
        onSubmit:v=>{lvApi('POST','/api/admin/confirm',{password:v.pw},{noExpire:true}).then(()=>{setTimeout(()=>_openForm(k,id),50)},e=>toast('error',lb(['Confirmation refusée','Confirmation refused']),lvAuthErr(e),6000));return true}});
      return;
    }
    return _openForm(k,id);
  };
}


/* =====================================================================
   Données initiales finales, coque applicative, authentification, routage, démarrage
   ===================================================================== */
const DEMO_PWD='Kin@2026';

/* ---------- finalisation des données d'une entreprise ---------- */
function finalizeSeed(db,cx){
  const sc=cx.sc;
  /* client comptoir */
  if(!db.customers.some(c=>c.id==='cu_walk'))db.customers.unshift({id:'cu_walk',number:'CLI-000',name:'Client comptoir',type:'individual',phone:'',email:'',address:'',city:cx.co.city||'',tier:'retail',discount:0,status:'active',credit:0,hist:[],createdAt:dateAgo(330)});
  /* anomalies de stock réalistes : quelques produits sous le seuil, un en rupture */
  const prods=db.products.filter(p=>p.type==='product');
  [[2,0.6],[5,0.4],[9,0.8],[7,0]].forEach(([i,f],n)=>{const p=prods[i];if(!p)return;const q=stockOf(p.id,db);const target=f===0?0:Math.max(1,Math.floor((p.minStock||10)*f));const out=q-target;if(out>0){db.movements.push({id:uid('mv'),date:dateAgo(2+n),pid:p.id,type:'sale',dir:'out',qty:out,cost:cumpOf(p,db),ref:'VENTE-GROS-'+(n+1),user:'Système',ts:9000+n});db._mvv=(db._mvv||0)+1}});
  /* comptabilité : écritures générées depuis les pièces existantes */
  const live=db.invoices.filter(i=>!['draft','cancelled'].includes(i.status));
  live.forEach(i=>postSale(db,i,i.cogs||0));
  db.payments.forEach(p=>postPay(db,p,'in'));
  db.sinvoices.filter(i=>i.status!=='draft').forEach(r=>postPurchase(db,r));
  db.spayments.forEach(p=>postPay(db,p,'out'));
  db.expenses.filter(e=>e.status==='paid').forEach(e=>{const a=pmAcct(e.method);postJE(db,{date:e.date,journal:pmJournal(e.method),label:e.label,ref:e.number,lines:[[e.cat,e.amount,0],[a,0,e.amount]]})});
  db.payruns.filter(r=>r.status==='paid').forEach(r=>{const ps=db.payslips.filter(p=>p.run===r.id);if(!ps.length)return;const g=sum(ps,p=>p.gross),n=sum(ps,p=>p.net),es=sum(ps,p=>p.employerSocial);const d=r.month+'-28';
    postJE(db,{date:d,journal:'PA',label:'Paie '+r.month,ref:r.number,lines:[['661',g,0],['664',es,0],['421',0,n],['431',0,r2(g-n+es)]]});postJE(db,{date:d,journal:'BQ',label:'Paiement salaires '+r.month,ref:r.number,lines:[['421',n,0],['521',0,n]]})});
  /* exercice précédent : écritures de synthèse mensuelles */
  const y=new Date().getFullYear()-1;const rev=sum(live,i=>i.sub||0);const base=Math.max(rev/9*0.75,3500*sc);
  for(let m=1;m<=12;m++){const d=y+'-'+String(m).padStart(2,'0')+'-28';const R=r2(base*(0.82+rnd()*0.36));const A=r2(R*0.58),L=r2(R*0.06),Pm=r2(R*0.17),O=r2(R*0.05);
    postJE(db,{date:d,journal:'OD',label:'Synthèse des ventes '+mLabel(y+'-'+String(m).padStart(2,'0')),ref:'SYN-'+y+'-'+m,lines:[['521',R,0],['701',0,R]]});
    postJE(db,{date:d,journal:'OD',label:'Synthèse des charges '+mLabel(y+'-'+String(m).padStart(2,'0')),ref:'SYN-'+y+'-'+m,lines:[['601',A,0],['613',L,0],['661',Pm,0],['626',O,0],['521',0,r2(A+L+Pm+O)]]})}
  /* une écriture manuelle (brouillon) à titre d'exemple */
  db.jentries.push({id:uid('je'),number:'EC-'+today().slice(0,4)+'-D0001',date:today(),journal:'OD',label:'Régularisation frais bancaires (exemple)',ref:'',lines:[{acct:'626',debit:sprice(cx,6),credit:0},{acct:'521',debit:0,credit:sprice(cx,6)}],status:'draft',auto:false,hist:[],createdAt:today()});
  /* écriture d'ouverture : fonds propres = actifs de départ (calculés pour que la trésorerie reste positive) */
  const net=c=>db.jentries.filter(e=>e.status!=='draft').reduce((s,e)=>s+sum(e.lines.filter(l=>l.acct===c),l=>(+l.debit||0)-(+l.credit||0)),0);
  const cash0=c=>r2(Math.max(0,-net(c))+(c==='521'?6000:c==='571'?900:1800)*sc);
  const stockTarget=stockValue(db);const st0=Math.max(0,r2(stockTarget-net('31')));const fa=sum(db.assets||[],a=>+a.cost||0);
  const L=[['31',st0,0],['521',cash0('521'),0],['571',cash0('571'),0],['5721',cash0('5721'),0],['211',fa,0]];const tot=sum(L,l=>l[1]);L.push(['101',0,tot]);
  postJE(db,{date:y+'-01-01',journal:'OD',label:'Écriture d’ouverture',ref:'OUV-'+y,lines:L});
  const eo=db.jentries[db.jentries.length-1];if(eo)eo.number='EC-'+y+'-00000';
  db.jentries.sort((a,b)=>b.date.localeCompare(a.date)||b.number.localeCompare(a.number));
  /* notifications et activité */
  const T0=nowISO();const co=cx.co;const mk=(cat,mod,prio,t,x,route,hAgo,read)=>({id:uid('n'),cat,mod,prio,t,x,route,ts:new Date(Date.now()-hAgo*3600e3).toISOString().slice(0,16),read:!!read});
  const lowN=prods.filter(p=>stockState(p,db)==='low').length,outN=prods.filter(p=>stockState(p,db)==='out').length;
  const odN=db.invoices.filter(i=>unpaidSt.includes(i.status)&&i.due<today()).length;
  const lotExp=db.lots.filter(l=>l.exp>=today()&&diffD(l.exp,today())<=30).length;
  const N=[];
  if(outN)N.push(mk('stock','stock','high',['Rupture de stock','Out of stock'],[outN+' produit(s) sont en rupture.',outN+' product(s) are out of stock.'],'stocklevels',1));
  if(lowN)N.push(mk('stock','stock','normal',['Stock sous le seuil','Stock below threshold'],[lowN+' produit(s) sous le seuil d’alerte.',lowN+' product(s) below the alert threshold.'],'thresholds',3));
  if(odN)N.push(mk('sales','sales','high',['Factures en retard','Overdue invoices'],[odN+' facture(s) client ont dépassé leur échéance.',odN+' customer invoice(s) are past due.'],'credit',5));
  if(lotExp)N.push(mk('stock','stock','normal',['Péremption proche','Expiry approaching'],[lotExp+' lot(s) expirent sous 30 jours.',lotExp+' lot(s) expire within 30 days.'],'lots',20));
  N.push(mk('finance','accounting','normal',['Dépense à valider','Expense to approve'],['Une dépense de transport attend votre validation.','A transport expense awaits your approval.'],'expenses',7));
  N.push(mk('hr','hr','normal',['Paie du mois','This month’s payroll'],['Le cycle de paie du mois est prêt à être calculé et validé.','This month’s payroll run is ready to be calculated and validated.'],'payruns',26));
  N.push(mk('sales','sales','low',['Paiement reçu','Payment received'],['Un paiement client vient d’être enregistré.','A customer payment was just recorded.'],'invoices',30,true));
  N.push(mk('system','dashboard','low',['Nouvel appareil','New device'],['Connexion depuis un nouvel appareil détectée sur votre compte.','Sign-in from a new device detected on your account.'],'account',48,true));
  const dleft=diffD(co.end,today());
  if(co.status==='trial')N.unshift(mk('subscription','settings',dleft<=2?'high':'normal',['Essai gratuit','Free trial'],['Il reste '+dleft+' jour(s) d’essai. Choisissez une offre.',dleft+' day(s) of trial left. Choose a plan.'],'set-subscription',2));
  else if(co.status==='expired')N.unshift(mk('subscription','settings','high',['Abonnement expiré','Subscription expired'],['Les nouvelles opérations sont bloquées jusqu’au renouvellement.','New operations are blocked until renewal.'],'set-subscription',2));
  else if(dleft<=30)N.unshift(mk('subscription','settings','normal',['Échéance proche','Renewal due soon'],['Votre abonnement se termine dans '+dleft+' jour(s).','Your subscription ends in '+dleft+' day(s).'],'set-subscription',4));
  if(co.users/Math.max(1,(PLATFORM.plans.find(p=>p.id===co.plan)||{users:99}).users)>=0.8)N.push(mk('subscription','settings','normal',['Quota utilisateurs','User quota'],['Vous utilisez plus de 80 % des utilisateurs de votre offre.','You use over 80 % of your plan’s users.'],'set-subscription',60));
  db.notifs=N;
  db.activity=live.slice(-5).reverse().map((i,k)=>({id:uid('ac'),ts:i.date+'T1'+k+':20',who:'Chantal Ilunga',txt:'Facture '+i.number+' émise ('+i.total+' '+co.currency+')',mod:'sales'}));
  db.activity.unshift({id:uid('ac'),ts:dateAgo(0)+'T08:05',who:'Patrick Mbuyi',txt:'Connexion à l’espace entreprise',mod:'system'});
  db.activity.sort((a,b)=>b.ts.localeCompare(a.ts));
}

/* ---------- thème et préférences ---------- */
/* Le thème clair/sombre/auto ne s'applique que sur les écrans de connexion ; l'application connectée reste toujours en affichage clair. */
function applyTheme(){const r=document.documentElement;const t=S.stage==='app'?'light':S.theme;if(t==='light'||t==='dark')r.setAttribute('data-theme',t);else r.removeAttribute('data-theme')}
function loadPrefs(){const p=LS.get('kin_prefs',null);if(p){if(p.lang==='fr'||p.lang==='en')S.lang=p.lang;if(['light','dark','auto'].includes(p.theme))S.theme=p.theme;if(p.prefs)Object.assign(S.prefs,p.prefs)}S.ui.shist=LS.get('kin_shist',[])}
try{window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.theme==='auto'&&S.stage==='app')renderMain(true)})}catch(e){}

/* ---------- notifications ---------- */
const ago=ts=>{const m=Math.max(0,Math.round((Date.now()-new Date(ts).getTime())/60000));if(m<1)return lb(['à l’instant','just now']);if(m<60)return lb(['il y a '+m+' min',m+' min ago']);const h=Math.round(m/60);if(h<24)return lb(['il y a '+h+' h',h+' h ago']);const d=Math.round(h/24);return lb(['il y a '+d+' j',d+' d ago'])};
function platformNotifs(){
  const r=PLATFORM.nread||(PLATFORM.nread={});const out=[];
  PLATFORM.pay.filter(p=>p.status==='pending').forEach(p=>out.push({id:'pp_'+p.id,cat:'finance',prio:'high',t:['Paiement à valider','Payment to validate'],x:[coName(p.company)+' — '+p.ref+' ('+money(p.amount,'USD')+')',coName(p.company)+' — '+p.ref+' ('+money(p.amount,'USD')+')'],route:'pay',ts:p.date+'T09:00',mod:'admin'}));
  PLATFORM.subs.filter(s=>s.status==='active'&&diffD(s.end,today())<=14&&diffD(s.end,today())>=0).forEach(s=>out.push({id:'ps_'+s.id,cat:'subscription',prio:'normal',t:['Abonnement bientôt échu','Subscription expiring'],x:[coName(s.company)+' : échéance le '+fmtDate(s.end),coName(s.company)+': ends '+fmtDate(s.end)],route:'subs',ts:today()+'T07:00',mod:'admin'}));
  PLATFORM.subs.filter(s=>s.status==='expired').forEach(s=>out.push({id:'pe_'+s.id,cat:'subscription',prio:'high',t:['Abonnement expiré','Subscription expired'],x:[coName(s.company)+' est en lecture seule.',coName(s.company)+' is read-only.'],route:'subs',ts:addD(today(),-3)+'T07:00',mod:'admin'}));
  PLATFORM.tickets.filter(t=>t.status!=='closed').forEach(t=>out.push({id:'pt_'+t.id,cat:'system',prio:t.prio==='high'?'high':'normal',t:['Ticket ouvert','Open ticket'],x:[t.number+' — '+t.subject,t.number+' — '+t.subject],route:'tickets',ts:t.date+'T10:00',mod:'admin'}));
  if(isTech()||isSupObs())SUPS().threads.filter(t=>t.unread.tech>0).forEach(t=>out.push({id:'sm_'+t.id+'_'+t.unread.tech,cat:'system',prio:'normal',t:['Message du support','Support message'],x:[coName(t.co)+' — '+t.uname+' : '+msgPreview(lastVisible(t,'tech')),coName(t.co)+' — '+t.uname+': '+msgPreview(lastVisible(t,'tech'))],route:'sup-inbox',ts:threadTs(t)}));
  out.forEach(n=>n.read=!!r[n.id]);return out.sort((a,b)=>b.ts.localeCompare(a.ts));
}
function getNotifs(){
  if(!S.user)return [];if(S.user.central)return platformNotifs().filter(n=>routeAllowed(n.route));
  const db=curDB();if(!db)return [];return db.notifs.filter(n=>can(n.mod,'view')&&((db.settings.notifPrefs[n.cat]||{app:true}).app!==false)).sort((a,b)=>b.ts.localeCompare(a.ts));
}
const unreadCount=()=>getNotifs().filter(n=>!n.read).length;
function notifDD(){
  const f=S.ui.nf;let L=getNotifs();const cats=S.user.central?[['all',T.all],['finance',['Paiements','Payments']],['subscription',['Abonnements','Subscriptions']],['system',['Support','Support']]]:[['all',T.all]].concat(NOTIF_CATS);
  if(f.cat!=='all')L=L.filter(n=>n.cat===f.cat);if(f.tab==='unread')L=L.filter(n=>!n.read);if(f.prio==='high')L=L.filter(n=>n.prio==='high');
  const tone={high:'red',normal:'orange',low:'gray'};
  return `<div class="dd" style="width:min(400px,calc(100vw - 24px));right:-60px" role="dialog" aria-label="${esc(lb(['Notifications','Notifications']))}"><div class="hd" style="display:flex;align-items:center;gap:8px"><b style="flex:1;color:var(--fg);font-size:13px;text-transform:none;letter-spacing:0">${esc(lb(['Notifications','Notifications']))}</b><button class="btn sm ghost" data-act="nf-all">${esc(lb(['Tout marquer comme lu','Mark all read']))}</button></div>
  <div style="padding:0 12px 8px"><div class="chips" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px">${cats.map(c=>`<button class="chip ${f.cat===c[0]?'on':''}" data-act="nf-cat" data-v="${c[0]}">${esc(lb(c[1]))}</button>`).join('')}</div><div class="chips" style="margin-top:6px"><button class="chip ${f.tab==='unread'?'on':''}" data-act="nf-tab" data-v="${f.tab==='unread'?'all':'unread'}">${esc(lb(['Non lues','Unread']))}</button><button class="chip ${f.prio==='high'?'on':''}" data-act="nf-prio">${esc(lb(['Priorité haute','High priority']))}</button></div></div><hr>
  <div style="max-height:340px;overflow:auto">${L.slice(0,14).map(n=>`<button class="it" style="align-items:flex-start;${n.read?'':'background:var(--brand-soft)'}" data-act="nf-open" data-id="${n.id}"><span class="dot" style="position:static;min-width:9px;height:9px;margin-top:6px;background:var(--${tone[n.prio]==='red'?'red':tone[n.prio]==='orange'?'orange':'muted'})"></span><span style="flex:1;min-width:0"><b class="sm" style="display:block">${esc(lb(n.t))}</b><span class="sm muted" style="display:block;white-space:normal">${esc(lb(n.x))}</span><span class="xs muted">${esc(ago(n.ts))}</span></span></button>`).join('')||`<div class="empty" style="padding:24px"><p class="muted sm" style="margin:0">${esc(lb(['Aucune notification.','No notifications.']))}</p></div>`}</div>
  <hr><button class="it" data-act="go" data-r="${S.user.central?'adm-dashboard':'set-notif'}">${ic('sliders','s')} ${esc(lb(['Préférences de notification','Notification preferences']))}</button></div>`;
}
const notifById=id=>getNotifs().find(n=>n.id===id);
ACT['nf-cat']=el=>{S.ui.nf.cat=el.dataset.v;refreshDD(true)};
ACT['nf-tab']=el=>{S.ui.nf.tab=el.dataset.v;refreshDD(true)};
ACT['nf-prio']=()=>{S.ui.nf.prio=S.ui.nf.prio==='high'?'all':'high';refreshDD(true)};
function markRead(n){if(S.user.central){(PLATFORM.nread||(PLATFORM.nread={}))[n.id]=true}else n.read=true}
ACT['nf-all']=()=>{getNotifs().forEach(markRead);renderTopbar();S.ui.dd='notif';refreshDD(true)};
ACT['nf-open']=el=>{const n=notifById(el.dataset.id);if(!n)return;markRead(n);S.ui.dd=null;renderTopbar();if(n.route)navigate(n.route)};
let NF_TICK=0;
const NF_POOL=[['sales','sales','normal',['Nouveau paiement','New payment'],['Un client vient de régler une facture.','A customer just settled an invoice.'],'invoices'],['stock','stock','normal',['Réception à contrôler','Receipt to check'],['Une livraison fournisseur attend son contrôle.','A supplier delivery awaits checking.'],'receptions'],['finance','accounting','low',['Écriture comptabilisée','Entry posted'],['Une écriture automatique vient d’être générée.','An automatic entry was just generated.'],'jentries'],['sales','sales','high',['Facture échue','Invoice overdue'],['Une facture client vient de passer en retard.','A customer invoice has just become overdue.'],'credit']];
setInterval(()=>{
  if(S.stage!=='app'||!S.prefs.realtime||!S.user||S.user.central||document.hidden)return;
  const db=curDB();if(!db)return;const p=NF_POOL[NF_TICK++%NF_POOL.length];if(!can(p[1],'view')||(db.settings.notifPrefs[p[0]]||{app:true}).app===false)return;
  const n={id:uid('n'),cat:p[0],mod:p[1],prio:p[2],t:p[3],x:p[4],route:p[5],ts:nowISO(),read:false};db.notifs.unshift(n);renderTopbar();toast('info',lb(p[3]),lb(p[4]),4200);
},55000);

/* ---------- recherche globale ---------- */
const SEARCH_SRC=[['customers','contacts'],['suppliers','contacts'],['products','stock'],['invoices','sales'],['quotes','sales'],['porders','purchases'],['sinvoices','purchases'],['employees','hr'],['expenses','accounting'],['docs','documents'],['deliveries','delivery']];
const SEARCH_ADMIN=['companies','cusers','subs','pay','tickets'];
function searchResults(q,mod){
  q=norm(q.trim());if(!q)return {recs:[],pages:[]};const recs=[];
  const srcs=S.user.central?SEARCH_ADMIN.map(k=>[k,'admin']):SEARCH_SRC;
  srcs.forEach(([k,m])=>{if((mod!=='all'&&mod!==m)||!RES[k]||!rcan(k,'view')||(S.user.central&&!routeAllowed(k)))return;let n=0;store(k).forEach(r=>{if(n>=5)return;const txt=norm([labelOf(k,r),r.number,r.name&&lb(r.name),r.phone,r.email,r.sku,r.barcode,r.title,r.subject,r.ref,r.owner].filter(Boolean).join(' '));if(txt.includes(q)){n++;recs.push({k,id:r.id,label:labelOf(k,r),sub:lb(RES[k].title),m})}})});
  const pages=[];if(mod==='all'||mod==='pages'){const nav=S.user.central?NAV_ADMIN:NAV;nav.forEach(g=>(g.items||[]).forEach(it=>{if(Array.isArray(it)&&routeAllowed(it[0])&&norm(lb(it[1])).includes(q))pages.push({id:it[0],label:lb(it[1]),group:lb(g.label)})}))}
  return {recs:recs.slice(0,18),pages:pages.slice(0,6)};
}
function searchDD(){
  const q=S.ui.sq||'';const mods=S.user.central?[['all',T.all]]:[['all',T.all]].concat(MODS.filter(m=>['sales','purchases','stock','contacts','hr','accounting','documents','delivery'].includes(m[0])).map(m=>[m[0],m[1]]));
  const head=`<div style="padding:8px 12px;display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line)"><label class="xs muted" for="gs-mod">${esc(lb(['Module','Module']))}</label><select id="gs-mod" class="sel" style="min-height:30px;padding:2px 8px;flex:1">${mods.map(m=>`<option value="${m[0]}" ${S.ui.smod===m[0]?'selected':''}>${esc(lb(m[1]))}</option>`).join('')}</select></div>`;
  if(!q.trim()){const h=S.ui.shist||[];return `<div class="dd" style="left:0;right:auto;width:min(480px,calc(100vw - 24px))">${head}${h.length?`<div class="hd">${esc(lb(['Recherches récentes','Recent searches']))}</div>${h.map(x=>`<button class="it" data-act="gs-hist" data-q="${esc(x)}">${ic('clock','s')} ${esc(x)}</button>`).join('')}<hr>`:''}<div class="hd">${esc(lb(['Suggestions','Suggestions']))}</div>${(S.user.central?[['Entreprises','companies'],['Paiements','pay']]:[['Factures','invoices'],['Clients','customers'],['Produits','products']]).map(s=>`<button class="it" data-act="go" data-r="${s[1]}">${ic('search','s')} ${esc(s[0])}</button>`).join('')}</div>`}
  const R=searchResults(q,S.ui.smod);
  return `<div class="dd" style="left:0;right:auto;width:min(480px,calc(100vw - 24px));max-height:70vh;overflow:auto">${head}${R.pages.length?`<div class="hd">${esc(lb(['Pages','Pages']))}</div>${R.pages.map(p=>`<button class="it" data-act="gs-go" data-r="${p.id}">${ic('right','s')}<span style="flex:1">${esc(p.label)}</span><span class="xs muted">${esc(p.group)}</span></button>`).join('')}`:''}${R.recs.length?`<div class="hd">${esc(lb(['Résultats','Results']))}</div>${R.recs.map(r=>`<button class="it" data-act="gs-open" data-k="${r.k}" data-id="${esc(r.id)}">${ic('file','s')}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.label)}</span><span class="xs muted">${esc(r.sub)}</span></button>`).join('')}`:''}${!R.pages.length&&!R.recs.length?`<div class="empty" style="padding:22px"><p class="muted sm" style="margin:0">${esc(lb(['Aucun résultat pour « ','No results for “']))}${esc(q)}${esc(lb([' ».','”.']))}</p><p class="xs muted" style="margin:6px 0 0">${esc(lb(['Les résultats respectent vos permissions.','Results follow your permissions.']))}</p></div>`:''}</div>`;
}
function saveHist(q){q=q.trim();if(q.length<2)return;S.ui.shist=[q].concat((S.ui.shist||[]).filter(x=>x!==q)).slice(0,6);LS.set('kin_shist',S.ui.shist)}
ACT['gs-open']=el=>{saveHist(S.ui.sq||'');S.ui.dd=null;refreshDD(true);openView(el.dataset.k,el.dataset.id)};
ACT['gs-go']=el=>{saveHist(S.ui.sq||'');S.ui.dd=null;navigate(el.dataset.r)};
ACT['gs-hist']=el=>{S.ui.sq=el.dataset.q;const i=document.getElementById('gs-in');if(i){i.value=S.ui.sq;i.focus()}refreshDD(true)};
document.addEventListener('input',e=>{if(e.target.id==='gs-in'){S.ui.sq=e.target.value;S.ui.dd='search';refreshDD(true)}});
document.addEventListener('focusin',e=>{if(e.target.id==='gs-in'&&S.ui.dd!=='search'){S.ui.dd='search';refreshDD(true)}});
document.addEventListener('change',e=>{if(e.target.id==='gs-mod'){S.ui.smod=e.target.value;refreshDD(true);const i=document.getElementById('gs-in');if(i)i.focus()}});
document.addEventListener('keydown',e=>{
  if(e.target.id==='gs-in'&&e.key==='Enter'){e.preventDefault();const R=searchResults(S.ui.sq||'',S.ui.smod);saveHist(S.ui.sq||'');if(R.recs[0]){S.ui.dd=null;refreshDD(true);openView(R.recs[0].k,R.recs[0].id)}else if(R.pages[0]){S.ui.dd=null;navigate(R.pages[0].id)}}
  else if(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))&&S.stage==='app'&&!S.modal){e.preventDefault();const i=document.getElementById('gs-in');if(i)i.focus()}
});

/* ---------- menus déroulants de la barre du haut ---------- */
const DDS=['search','notif','lang','theme','profile','new'];
function ddHtml(n){
  if(n==='new')return newMenuHtml();if(n==='search')return searchDD();if(n==='notif')return notifDD();
  if(n==='lang')return `<div class="dd" style="min-width:170px"><div class="hd">${esc(lb(['Langue','Language']))}</div>${[['fr','Français'],['en','English']].map(l=>`<button class="it ${S.lang===l[0]?'on':''}" data-act="set-lang" data-v="${l[0]}">${ic('globe','s')} ${l[1]} ${S.lang===l[0]?ic('check','s'):''}</button>`).join('')}</div>`;
  if(n==='theme')return `<div class="dd" style="min-width:180px"><div class="hd">${esc(lb(['Thème','Theme']))}</div>${[['light',T.light,'sun'],['dark',T.dark,'moon'],['auto',T.auto,'monitor']].map(l=>`<button class="it ${S.theme===l[0]?'on':''}" data-act="set-theme" data-v="${l[0]}">${ic(l[2],'s')} ${esc(lb(l[1]))} ${S.theme===l[0]?ic('check','s'):''}</button>`).join('')}</div>`;
  if(n==='profile'){const u=S.user;const role=u.central?lb((CROLES[u.crole]||{n:['Administration','Admin']}).n):lb((curRole()||{name:['—','—']}).name);return `<div class="dd" style="min-width:240px"><div style="padding:12px 14px"><b>${esc(u.name)}</b><div class="xs muted">${esc(u.email)}</div><div style="margin-top:6px">${badge('blue',role)}</div></div><hr><button class="it" data-act="go" data-r="account">${ic('user','s')} ${esc(lb(['Mon compte','My account']))}</button>${u.central?'':`<button class="it" data-act="go" data-r="set-prefs">${ic('sliders','s')} ${esc(lb(['Langue, thème, formats','Language, theme, formats']))}</button>`}<button class="it" data-act="go" data-r="help">${ic('help','s')} ${esc(lb(['Centre d’aide','Help center']))}</button><hr><button class="it" data-act="logout" style="color:var(--red-text)">${ic('logout','s')} ${esc(lb(['Se déconnecter','Sign out']))}</button></div>`}
  return '';
}
function refreshDD(){DDS.forEach(n=>{const el=document.querySelector('[data-dd="'+n+'"]');if(el)el.innerHTML=S.ui.dd===n?ddHtml(n):''})}
function closeDropdowns(){if(S.ui.dd){S.ui.dd=null;refreshDD()}}
ACT.dd=el=>{S.ui.dd=S.ui.dd===el.dataset.id?null:el.dataset.id;refreshDD();if(S.ui.dd==='search'){const i=document.getElementById('gs-in');if(i)i.focus()}};
ACT.go=el=>{S.ui.dd=null;navigate(el.dataset.r)};
ACT['new-go']=el=>{S.ui.dd=null;refreshDD();if(el.dataset.k){if(!rcan(el.dataset.k,'create')){toast('error',lb(['Opération refusée','Operation refused']),t('noperm'));return}if(el.dataset.k==='invoices'||el.dataset.k==='quotes'||true){openForm(el.dataset.k,null)}}else navigate(el.dataset.r)};

/* ---------- barre du haut ---------- */
function topbarHtml(){
  const u=S.user,co=curCompany(),n=unreadCount();
  const cos=u.central?[]:userCompanies(u);
  return `<button class="iconbtn" data-act="sb-toggle" aria-label="${esc(lb(['Menu','Menu']))}">${ic('menu')}</button>
  ${u.central?`<div class="company-sel">${ic('shield','s')}<b style="white-space:nowrap">${esc(lb(['Administration centrale','Central administration']))}</b></div>`:`<div class="company-sel" title="${esc(lb(['Changer d’entreprise','Switch company']))}">${ic('building','s')}<select id="co-sel" aria-label="${esc(lb(['Entreprise','Company']))}">${cos.map(c=>`<option value="${c.id}" ${c.id===S.companyId?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>`}
  ${newBtnHtml()}
  <div class="rel ddwrap gs-wrap" style="flex:1;max-width:420px;min-width:0"><div class="searchbox" style="max-width:none"><span style="position:absolute;left:10px;top:9px;color:var(--muted)">${ic('search','s')}</span><input id="gs-in" class="inp" style="padding-left:32px" type="search" placeholder="${esc(lb(['Rechercher (touche /)','Search (press /)']))}" aria-label="${esc(lb(T.search))}" value="${esc(S.ui.sq||'')}" autocomplete="off"></div><div data-dd="search">${S.ui.dd==='search'?searchDD():''}</div></div>
  <span class="sp"></span>
  <div class="rel ddwrap"><button class="iconbtn" data-act="dd" data-id="notif" aria-label="${esc(lb(['Notifications','Notifications']))}" aria-haspopup="true">${ic('bell')}${n?`<span class="dot">${n>9?'9+':n}</span>`:''}</button><div data-dd="notif">${S.ui.dd==='notif'?notifDD():''}</div></div>
  <div class="rel ddwrap hide-s"><button class="iconbtn" data-act="dd" data-id="lang" aria-label="${esc(lb(['Langue','Language']))}" style="width:auto;padding:0 8px;gap:5px">${ic('globe','s')}<b class="xs">${S.lang.toUpperCase()}</b></button><div data-dd="lang">${S.ui.dd==='lang'?ddHtml('lang'):''}</div></div>
  ${u.central?'':`<button class="iconbtn" data-act="go" data-r="support" aria-label="${esc(lb(['Support KinApp','KinApp support']))}" title="${esc(lb(['Support KinApp','KinApp support']))}">${ic('headset')}${supUnreadCo()?`<span class="dot">${supUnreadCo()}</span>`:''}</button>`}
  <button class="iconbtn hide-m" data-act="go" data-r="help" aria-label="${esc(lb(['Aide','Help']))}">${ic('help')}</button>
  <div class="rel ddwrap"><button class="iconbtn" data-act="dd" data-id="profile" aria-label="${esc(lb(['Profil','Profile']))}" style="width:auto;padding:0 4px"><span class="avatar" style="width:30px;height:30px;font-size:11px">${esc(initials(u.name))}</span></button><div data-dd="profile">${S.ui.dd==='profile'?ddHtml('profile'):''}</div></div>`;
}
function renderTopbar(){const el=document.getElementById('topbar-root');if(!el)return;const ae=document.activeElement;const keep=ae&&ae.id==='gs-in';el.innerHTML=topbarHtml();if(keep){const i=document.getElementById('gs-in');if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}renderBanners()}
document.addEventListener('change',e=>{if(e.target.id==='co-sel')switchCompany(e.target.value)});
document.addEventListener('click',e=>{if(S.ui.dd&&!(e.target.closest&&e.target.closest('.ddwrap')))closeDropdowns()});

/* ---------- bandeaux ---------- */
function renderBanners(){
  const el=document.getElementById('banner-root');if(!el)return;const co=curCompany();let h=LIVE?'':`<div class="demo-bar">${ic('info','s')}<span>${esc(lb(T.demo))}</span></div>`;
  if(co&&!S.user.central){
    const d=diffD(co.end,today());
    if(co.status==='expired'||(co.status==='trial'&&d<0))h+=`<div class="demo-bar" style="background:var(--red-soft);color:var(--red-text)">${ic('lock','s')}<span style="flex:1"><b>${esc(lb(['Abonnement expiré','Subscription expired']))}</b> — ${esc(lb(['lecture seule : nouvelles opérations et archives bloquées.','read-only: new operations and archives blocked.']))}</span><button class="btn sm" data-act="go" data-r="set-subscription">${esc(lb(['Renouveler','Renew']))}</button></div>`;
    else if(co.status==='suspended')h+=`<div class="demo-bar" style="background:var(--gray-soft);color:var(--fg)">${ic('lock','s')}<span><b>${esc(lb(['Entreprise suspendue','Company suspended']))}</b> — ${esc(lb(['lecture seule. Contactez le support KinApp.','read-only. Contact KinApp support.']))}</span></div>`;
    else if(co.status==='trial')h+=`<div class="demo-bar">${ic('clock','s')}<span style="flex:1">${esc(lb(['Essai gratuit : ','Free trial: '])+d+lb([' jour(s) restant(s).',' day(s) left.']))}</span><button class="btn sm" data-act="go" data-r="set-subscription">${esc(lb(['Choisir une offre','Choose a plan']))}</button></div>`;
  }
  el.innerHTML=h;
}

/* ---------- barre latérale ---------- */
function navItems(g){
  const out=[];g.items.forEach(it=>{if(Array.isArray(it)){if(routeAllowed(it[0]))out.push(it)}else out.push(it)});
  return out.filter((it,i)=>Array.isArray(it)||(out[i+1]&&Array.isArray(out[i+1])));
}
const ROUTE_ALIAS={};const navRoute=()=>ROUTE_ALIAS[S.route]||S.route;
function groupOf(route){route=ROUTE_ALIAS[route]||route;const nav=S.user.central?NAV_ADMIN:NAV;return nav.find(g=>g.items&&g.items.some(it=>Array.isArray(it)&&it[0]===route))}
function sidebarHtml(){
  const nav=S.user.central?NAV_ADMIN:NAV;const gAct=groupOf(S.route);
  const vis=nav.filter(g=>g.sect||S.user.central||g.id==='dashboard'||(g.any||[g.mod]).some(m=>can(m,'view'))).map(g=>({g,items:g.sect?[]:navItems(g)})).filter(x=>x.g.sect||x.items.some(it=>Array.isArray(it)));const grps=vis.filter((x,i)=>!x.g.sect||(vis[i+1]&&!vis[i+1].g.sect));
  return `<div class="sb-head"><div class="logo">K</div><span class="brand">KinApp</span></div><nav class="sb-nav" aria-label="${esc(lb(['Navigation principale','Main navigation']))}">${grps.map(({g,items})=>{
    if(g.sect)return `<div class="sb-sect">${esc(lb(g.sect))}</div>`;
    const act=gAct&&gAct.id===g.id;const single=items.filter(Array.isArray).length===1&&g.id==='dashboard';
    if(single)return `<div class="sb-grp"><button class="sb-item ${navRoute()===items[0][0]?'act':''}" data-act="go" data-r="${items[0][0]}" title="${esc(lb(items[0][1]))}">${ic(g.icon)}<span class="lbl">${esc(lb(items[0][1]))}</span></button></div>`;
    const open=S.ui.open[g.id]||act;
    return `<div class="sb-grp ${open?'open':''}"><button class="sb-item ${act?'act':''}" data-act="sb-grp" data-id="${g.id}" aria-expanded="${open?'true':'false'}" title="${esc(lb(g.label))}">${ic(g.icon)}<span class="lbl">${esc(lb(g.label))}</span>${ic('right','chev s')}</button><div class="sb-sub">${items.map(it=>Array.isArray(it)?`<button class="${navRoute()===it[0]?'act':''}" data-act="go" data-r="${it[0]}">${esc(lb(it[1]))}</button>`:`<div style="padding:10px 10px 3px;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);font-weight:600">${esc(lb(it.h))}</div>`).join('')}</div></div>`}).join('')}</nav><div class="sb-foot"><span class="lbl">KinApp · ${esc(LIVE?lb(['Plateforme de gestion','Management platform']):lb(['Prototype de démonstration','Demo prototype']))}</span></div>`;
}
function renderSidebar(){const el=document.getElementById('sidebar-root');if(!el)return;const sc=el.querySelector('.sb-nav');const top=sc?sc.scrollTop:0;el.innerHTML=sidebarHtml();const n=el.querySelector('.sb-nav');if(n)n.scrollTop=top}
ACT['sb-grp']=el=>{if(S.collapsed&&window.innerWidth>900){S.collapsed=false;document.getElementById('appc').classList.remove('collapsed')}const id=el.dataset.id;const g=(S.user.central?NAV_ADMIN:NAV).find(x=>x.id===id);const cur=S.ui.open[id]||(groupOf(S.route)&&groupOf(S.route).id===id);S.ui.open[id]=!cur;renderSidebar()};
ACT['sb-toggle']=()=>{if(window.innerWidth<=900){S.ui.mnav=!S.ui.mnav}else{S.collapsed=!S.collapsed}const a=document.getElementById('appc');if(a){a.classList.toggle('collapsed',S.collapsed);a.classList.toggle('mnav',S.ui.mnav)}};
ACT['mnav-close']=()=>{S.ui.mnav=false;const a=document.getElementById('appc');if(a)a.classList.remove('mnav')};

/* ---------- contenu, routage ---------- */
const skeletonHtml=()=>`<div class="skel" style="height:34px;width:260px;margin-bottom:18px"></div><div class="grid g4" style="margin-bottom:14px">${[1,2,3,4].map(()=>`<div class="skel" style="height:96px"></div>`).join('')}</div><div class="grid g2"><div class="skel" style="height:260px"></div><div class="skel" style="height:260px"></div></div>`;
const forbiddenHtml=()=>`<div class="card"><div class="empty" style="padding:56px 20px"><div class="ic">${ic('lock','l')}</div><h3>${esc(lb(['Accès non autorisé','Access denied']))}</h3><p>${esc(lb(['Votre rôle ne permet pas d’ouvrir cette page. Demandez l’accès à un administrateur de votre entreprise.','Your role does not allow opening this page. Ask a company administrator for access.']))}</p><button class="btn pri" data-act="go" data-r="${S.user.central?'adm-dashboard':'dashboard'}">${esc(lb(['Retour à l’accueil','Back to home']))}</button></div></div>`;
const notFoundHtml=()=>`<div class="card"><div class="empty" style="padding:56px 20px"><div class="ic">${ic('map','l')}</div><h3>${esc(lb(['Page introuvable','Page not found']))}</h3><p>${esc(lb(['Cette page n’existe pas ou a été déplacée.','This page does not exist or has moved.']))}</p><button class="btn pri" data-act="go" data-r="${S.user.central?'adm-dashboard':'dashboard'}">${esc(lb(['Retour à l’accueil','Back to home']))}</button></div></div>`;
const errorHtml=e=>`<div class="card"><div class="empty" style="padding:56px 20px"><div class="ic">${ic('warn','l')}</div><h3>${esc(lb(['Une erreur est survenue','Something went wrong']))}</h3><p>${esc(lb(['Cette page n’a pas pu s’afficher. Vous pouvez réessayer.','This page could not be displayed. You can try again.']))}</p><p class="xs muted">${esc(String(e&&e.message||e))}</p><button class="btn pri" data-act="retry">${esc(lb(['Réessayer','Retry']))}</button></div></div>`;
ACT.retry=()=>renderMain(true);
function renderMain(keep){
  const el=document.getElementById('content');if(!el)return;
  const ae=document.activeElement;const aid=ae&&el.contains(ae)&&ae.id?ae.id:null;let ss=null,se=null;try{ss=ae.selectionStart;se=ae.selectionEnd}catch(x){}
  const sy=window.scrollY;const id=S.route;let html='';CH.q=[];
  if(S.ui.loading)html=skeletonHtml();
  else if(!routeAllowed(id))html=forbiddenHtml();
  else try{const v=VIEWS[id];html=v?v():(RES[id]?listPage(id):notFoundHtml())}catch(err){console.error(err);CH.q=[];html=errorHtml(err)}
  el.innerHTML=html;
  if(!S.ui.loading){try{flushCharts();if(AFTER[id]&&AFTER[id]!==flushCharts)AFTER[id]()}catch(err){console.error(err)}}
  if(keep){window.scrollTo(0,sy);if(aid){const n=document.getElementById(aid);if(n&&n.tagName!=='BUTTON'){n.focus();try{if(ss!=null&&n.setSelectionRange&&!['number','date','color','email'].includes(n.type))n.setSelectionRange(ss,se)}catch(x){}}}}
}
function navigate(id,o){
  o=o||{};if(!id||!S.user)return;
  if(S.ctx.sfDirty&&id!==S.route&&!o.force){
    if(o.fromHash){S.ignoreHash=true;location.hash=S.route}
    confirmDlg({title:T.unsaved,text:T.unsavedT,danger:true,yes:['Quitter sans enregistrer','Leave without saving'],onYes:()=>{S.ctx.sfDirty=null;navigate(id,{force:true})}});return}
  const changed=id!==S.route;
  S.route=id;S.ui.dd=null;S.ui.mnav=false;S.modal=null;renderModal();
  if(changed){S.ctx.sf={};S.ctx.tpl=null;S.ctx.sfDirty=null;S.ctx.acc=null;S.ctx.pay=null;const g=groupOf(id);if(g)S.ui.open[g.id]=true}
  if(location.hash.slice(1)!==id){S.ignoreHash=true;try{location.hash=id}catch(e){}}
  const a=document.getElementById('appc');if(a)a.classList.remove('mnav');
  renderSidebar();renderTopbar();renderMain();window.scrollTo(0,0);
}
const CREDIT='Application développée par Constant Ngwisantoto, +243996754512';
const spaceFromHash=()=>MODE==='admin'?'admin':MODE==='app'?'company':(location.hash==='#espace-admin'?'admin':'company');
window.addEventListener('hashchange',()=>{if(S.ignoreHash){S.ignoreHash=false;return}if(S.stage==='login'&&S.auth.mode==='login'){const sp=spaceFromHash();if(sp!==S.auth.space){S.auth.space=sp;S.auth.err='';S.auth.msg='';S.auth.pw='';authRender()}return}if(S.stage==='app'){const id=location.hash.slice(1);if(id&&id!==S.route)navigate(id,{fromHash:true})}});
function switchCompany(id){
  if(id===S.companyId||!S.user||S.user.central)return;
  const go0=()=>{S.companyId=id;S.roleId=S.user.mem[id];ensureDB(id);onCompanyReady();S.ctx={};S.tbl={};S.modal=null;S.ui.open={};S.ui.loading=true;S.route=(S.route&&routeAllowed(S.route))?S.route:'dashboard';if(!routeAllowed(S.route))S.route='dashboard';
    renderAll();toast('info',lb(['Entreprise changée','Company switched']),curCompany().name+' · '+lb((curRole()||{name:['—','—']}).name));setTimeout(()=>{S.ui.loading=false;renderMain()},450);if(LIVE)lvSoon(300)};
  const go=()=>{if(!LIVE){go0();return}toast('info',lb(['Chargement de l’entreprise…','Loading the company…']));lvSwitchData(id).then(()=>go0(),e=>toast('error',lb(['Changement impossible','Could not switch']),lvAuthErr(e)))};
  if(S.ctx.sfDirty){confirmDlg({title:T.unsaved,text:T.unsavedT,danger:true,yes:['Changer sans enregistrer','Switch without saving'],onYes:()=>{S.ctx.sfDirty=null;go()}});renderTopbar();return}
  go();
}

/* ---------- authentification ---------- */
S.auth={mode:'login',space:spaceFromHash(),id:'',pw:'',err:'',msg:'',busy:false,show:false,fails:{},lock:{},code:'',resetId:'',f:{},needCode:false};
function setSpaceHash(sp){S.ignoreHash=true;try{history.replaceState(null,'',location.pathname+location.search+(sp==='admin'&&MODE==='all'?'#espace-admin':''))}catch(e){S.ignoreHash=false}}
ACT['auth-space']=el=>{if(MODE!=='all')return;const sp=el.dataset.v==='admin'?'admin':'company';if(S.auth.space===sp)return;Object.assign(S.auth,{space:sp,mode:'login',id:'',pw:'',err:'',msg:'',busy:false,show:false});setSpaceHash(sp);authRender()};
function authDemoList(adm){
  let demoList;
  if(adm)demoList=[['u9','Équipe KinApp',['Super administrateur · 2FA','Super administrator · 2FA']],['u7','Aline Mavungu',['Responsable des abonnements · 2FA','Subscriptions manager · 2FA']],['u81','Constant Kabeya',['Technicien support · dossier de Patrick','Support technician · Patrick’s case']],['u82','Grâce Mukendi',['Technicienne support','Support technician']],['u83','Merveille Lutumba',['Technicienne support · en appel','Support technician · in a call']],['u8','Support KinApp',['Support technique','Technical support']]].map(a=>`<button class="demoacc" data-act="demo-login" data-id="${a[0]}"><span class="avatar">${esc(initials(a[1]))}</span><span><b class="sm">${esc(a[1])}</b><span class="xs muted" style="display:block">${esc(lb(a[2]))}</span></span></button>`).join('');
  else{let ag='';try{ensureDB('c1');ag=DB.c1.employees.filter(e=>e.status==='active'&&e.accessCode&&e.email).slice(1,3).map(e=>`<button class="demoacc" data-act="demo-agent" data-e="${e.id}"><span class="avatar">${esc(initials(e.name))}</span><span><b class="sm">${esc(e.name)}</b><span class="xs muted" style="display:block">${esc(lb(['Agent · e-mail + code d’accès · présence seule','Agent · e-mail + access code · attendance only']))}</span></span></button>`).join('')}catch(x){}
    demoList=[['u1','Patrick Mbuyi',['Propriétaire · 3 entreprises','Owner · 3 companies']],['u2','Chantal Ilunga',['Caissière · factures, total du jour','Cashier · invoices, receipts, day total']],['u3','Joël Tshibanda',['Gestionnaire de stock · 2FA','Stock manager · 2FA']]].map(a=>`<button class="demoacc" data-act="demo-login" data-id="${a[0]}"><span class="avatar">${esc(initials(a[1]))}</span><span><b class="sm">${esc(a[1])}</b><span class="xs muted" style="display:block">${esc(lb(a[2]))}</span></span></button>`).join('')+ag}
  return demoList;
}
const afld=(id,label,o)=>{o=o||{};const v=o.v!=null?o.v:(S.auth.f[o.af]||'');return `<div class="fld"><label class="l" for="${id}">${esc(lb(label))}</label><input id="${id}" class="inp ${o.cls||''}" ${o.type?`type="${o.type}"`:''} ${o.af?`data-af="${o.af}"`:''} autocomplete="${o.ac||'off'}" value="${esc(v)}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.inm?`inputmode="${o.inm}"`:''} ${S.auth.busy?'disabled':''}>${o.hint?`<div class="hint">${esc(lb(o.hint))}</div>`:''}</div>`};
const aBtn=(txt,busy)=>`<button class="btn pri lx-go" type="submit" ${S.auth.busy?'disabled':''}>${S.auth.busy?`<span class="spin"></span> ${esc(lb(busy||['Patientez…','Please wait…']))}`:esc(lb(txt))}</button>`;
const aLnk=(mode,txt)=>`<button class="lx-lnk" type="button" data-act="auth-mode" data-v="${mode}">${esc(lb(txt))}</button>`;
const aBack=()=>`<button class="btn ghost" type="button" data-act="auth-mode" data-v="login">${esc(lb(T.back))}</button>`;
const PW_HINT=['8 caractères minimum avec majuscule, minuscule et chiffre.','8+ characters with upper case, lower case and a digit.'];
function authHtml(){
  const A=S.auth;if(!A.f)A.f={};
  const adm=A.space==='admin';
  const tools=`<div class="lx-tools"><button class="chip ${S.lang==='fr'?'on':''}" data-act="set-lang" data-v="fr">FR</button><button class="chip ${S.lang==='en'?'on':''}" data-act="set-lang" data-v="en">EN</button>${[['light','sun',T.light],['dark','moon',T.dark],['auto','monitor',T.auto]].map(o=>`<button class="iconbtn ${S.theme===o[0]?'on':''}" data-act="set-theme" data-v="${o[0]}" aria-pressed="${S.theme===o[0]}" aria-label="${esc(lb(o[2]))}" title="${esc(lb(o[2]))}">${ic(o[1])}</button>`).join('')}</div>`;
  const alert=(A.err?`<div class="alert err" role="alert" style="margin-bottom:12px">${ic('warn','s')}<div>${esc(A.err)}</div></div>`:'')+(A.msg?`<div class="alert ok" role="status" style="margin-bottom:12px">${ic('okc','s')}<div>${esc(A.msg)}</div></div>`:'');
  const tabs=MODE!=='all'?'':`<div class="spaces" role="tablist" aria-label="${esc(lb(['Espace de connexion','Sign-in space']))}"><button role="tab" aria-selected="${!adm}" class="${!adm?'on':''}" data-act="auth-space" data-v="company">${ic('building','s')} ${esc(lb(['Entreprise','Company']))}</button><button role="tab" aria-selected="${adm}" class="${adm?'on':''}" data-act="auth-space" data-v="admin">${ic('shield','s')} ${esc(lb(['Administration KinApp','KinApp administration']))}</button></div>`;
  const head=(t,sub)=>`<h2 class="lx-h">${esc(lb(t))}</h2>${sub?`<p class="lx-sub">${esc(lb(sub))}</p>`:''}`;
  let form='';
  if(!LIVE&&!DEMO){
    form=head(['Serveur KinApp non relié','KinApp server not connected'],['Cette application enregistre les données dans la base du serveur. Ouvrez-la depuis l’adresse du serveur (SERVE_FRONT=true), ou renseignez l’adresse de l’API dans le fichier config.js.','This application stores its data in the server database. Open it from the server address (SERVE_FRONT=true), or set the API address in config.js.'])+`<div class="alert info">${ic('info','s')}<div class="sm">${esc(lb(['Voir le fichier LISEZMOI.txt : hébergement sur Render en quelques étapes.','See LISEZMOI.txt: hosting on Render in a few steps.']))}</div></div>`;
  }
  else if(A.mode==='login'){
    const needCode=LIVE&&!adm;
    form=`${tabs}${head(adm?['Administration KinApp','KinApp administration']:['Espace entreprise','Company space'],adm?['Réservé à l’équipe KinApp : entreprises clientes, abonnements, support.','Reserved for the KinApp team: client companies, subscriptions, support.']:LIVE?['Responsable : e-mail, mot de passe et code de votre entreprise. Employés : e-mail et mot de passe. Agents : e-mail et code d’accès.','Manager: e-mail, password and your company code. Employees: e-mail and password. Agents: e-mail and access code.']:['Utilisateurs de l’entreprise : e-mail et mot de passe. Agents : e-mail et code d’accès remis par votre employeur.','Company users: e-mail and password. Agents: e-mail and the access code given by your employer.'])}${alert}
    <form data-authform="login" novalidate class="col"><div class="fld"><label class="l" for="lg-id">${esc(lb(['E-mail ou téléphone','E-mail or phone']))}</label><input id="lg-id" class="inp" autocomplete="username" value="${esc(A.id)}" placeholder="nom@exemple.com / +243…" ${A.busy?'disabled':''}></div>
    <div class="fld"><label class="l" for="lg-pw">${esc(adm?lb(['Mot de passe','Password']):lb(['Mot de passe ou code d’accès agent','Password or agent access code']))}</label><div class="row" style="flex-wrap:nowrap;gap:6px"><input id="lg-pw" class="inp" type="${A.show?'text':'password'}" autocomplete="current-password" value="${esc(A.pw)}" ${A.busy?'disabled':''}><button class="iconbtn" type="button" data-act="pw-toggle" aria-label="${esc(lb(['Afficher le mot de passe','Show password']))}">${ic('eye')}</button></div></div>
    ${needCode?`<div class="fld ${A.needCode?'err':''}"><label class="l" for="lg-code">${esc(lb(['Code entreprise (responsable)','Company code (manager)']))}</label><input id="lg-code" class="inp lx-code" data-af="code" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(A.f.code||'')}" placeholder="KA-XXXX-XXXX" ${A.busy?'disabled':''}><div class="hint">${esc(lb(['Réservé au responsable de l’entreprise. Employés et agents : laissez vide.','For the company manager only. Employees and agents: leave empty.']))}</div></div>`:''}
    ${aBtn(['Se connecter','Sign in'],['Connexion…','Signing in…'])}</form>
    <div class="lx-links">${aLnk('forgot',['Mot de passe oublié ?','Forgot password?'])}${needCode?aLnk('activate',['Première connexion du responsable','Manager’s first sign-in'])+(LV.mail?aLnk('recover',['Code entreprise oublié ?','Forgot company code?']):''):''}</div>
    ${LIVE?'':`<div class="lx-demo"><span class="xs muted">${esc(lb(['Comptes de démonstration (mot de passe : ','Demo accounts (password: ']))}<b>${DEMO_PWD}</b>)</span><div class="col" style="gap:8px;margin-top:10px">${authDemoList(adm)}</div></div>`}
    <p class="xs muted lx-note">${ic('info','s')} ${esc(adm?lb(MODE==='all'?['Cet espace est distinct de l’espace des entreprises clientes.','This space is separate from the client companies’ space.']:['Cette page est distincte de l’application des entreprises clientes.','This page is separate from the client companies’ application.']):lb(['Il n’existe pas d’inscription libre : les entreprises sont créées par l’administration KinApp.','There is no self-signup: companies are created by KinApp administration.']))}</p>`;
  }
  else if(A.mode==='activate')form=`${head(['Première connexion du responsable','Manager’s first sign-in'],['Saisissez les trois informations reçues de l’administration KinApp (par e-mail ou remises à la création de votre entreprise), puis créez votre mot de passe.','Enter the three items you received from KinApp administration (by e-mail or handed over when your company was created), then create your password.'])}${alert}
    <form data-authform="activate" novalidate class="col">${afld('ac-code',['Code entreprise','Company code'],{af:'acCode',cls:'lx-code',ph:'KA-XXXX-XXXX'})}${afld('ac-id',['Votre e-mail','Your e-mail'],{af:'acId',ac:'username',type:'email',ph:'nom@exemple.com'})}${afld('ac-key',['Clé d’activation','Activation key'],{af:'acKey',cls:'lx-code',ph:'XXXX-XXXX'})}
    <div class="fld"><label class="l" for="ac-pw">${esc(lb(['Créez votre mot de passe','Create your password']))}</label><input id="ac-pw" class="inp" type="password" autocomplete="new-password" ${A.busy?'disabled':''}><div class="hint">${esc(lb(PW_HINT))}</div></div>
    <div class="fld"><label class="l" for="ac-pw2">${esc(lb(['Confirmer le mot de passe','Confirm the password']))}</label><input id="ac-pw2" class="inp" type="password" autocomplete="new-password" ${A.busy?'disabled':''}></div>
    ${aBtn(['Créer mon mot de passe et entrer','Create my password and sign in'])}${aBack()}</form>
    <p class="xs muted lx-note">${ic('info','s')} ${esc(lb(['Ensuite, vous vous connecterez avec votre e-mail, ce mot de passe et le code entreprise.','Afterwards you will sign in with your e-mail, this password and the company code.']))}</p>`;
  else if(A.mode==='otp')form=`${head(['Vérification en deux étapes','Two-step verification'],'')}<p class="lx-sub">${esc(LIVE?lb(['Saisissez le code à 6 chiffres de votre application d’authentification (ou un code de secours).','Enter the 6-digit code from your authenticator app (or a recovery code).']):lb(['Saisissez le code à 6 chiffres de votre application d’authentification. Démo : ','Enter the 6-digit code from your authenticator app. Demo: ']))}${LIVE?'':'<b>123456</b>'}</p>${alert}<form data-authform="otp" novalidate class="col"><div class="otp" id="otp-box">${[0,1,2,3,4,5].map(i=>`<input inputmode="numeric" maxlength="1" data-oi="${i}" aria-label="${esc(lb(['Chiffre ','Digit ']))}${i+1}" autocomplete="${i?'off':'one-time-code'}">`).join('')}</div><div class="fld"><label class="l" for="otp-rec">${esc(lb(['Ou un code de secours','Or a recovery code']))}</label><input id="otp-rec" class="inp" autocomplete="off" placeholder="XXXX-XXXX"></div>${aBtn(['Vérifier','Verify'])}${aBack()}</form>`;
  else if(A.mode==='newpw')form=`${head(['Choisissez votre mot de passe','Choose your password'],['Vous vous connectez avec un mot de passe temporaire : définissez-en un nouveau pour continuer.','You signed in with a temporary password: set a new one to continue.'])}${alert}<form data-authform="newpw" novalidate class="col"><div class="fld"><label class="l" for="np-pw">${esc(lb(['Nouveau mot de passe','New password']))}</label><input id="np-pw" class="inp" type="password" autocomplete="new-password"><div class="hint">${esc(lb(PW_HINT))}</div></div><div class="fld"><label class="l" for="np-pw2">${esc(lb(['Confirmer','Confirm']))}</label><input id="np-pw2" class="inp" type="password" autocomplete="new-password"></div>${aBtn(['Enregistrer et continuer','Save and continue'])}</form>`;
  else if(A.mode==='forgot'&&LIVE&&!LV.mail)form=`${head(['Mot de passe oublié','Forgot password'],['L’envoi d’e-mails n’est pas activé sur ce serveur. Demandez à l’administrateur de votre entreprise (ou à l’administration KinApp) de réinitialiser votre accès : un responsable reçoit alors une nouvelle clé d’activation, les autres utilisateurs un mot de passe temporaire.','E-mail sending is not enabled on this server. Ask your company administrator (or KinApp administration) to reset your access: a manager then receives a new activation key, other users a temporary password.'])}<div class="col">${aBack()}</div>`;
  else if(A.mode==='forgot')form=`${head(['Mot de passe oublié','Forgot password'],LIVE?['Indiquez votre adresse e-mail : un code à 6 chiffres vous sera envoyé pour choisir un nouveau mot de passe.','Enter your e-mail address: a 6-digit code will be sent so you can choose a new password.']:['Indiquez votre e-mail ou téléphone. Si le compte existe, un code de réinitialisation sera envoyé.','Enter your e-mail or phone. If the account exists, a reset code will be sent.'])}${alert}<form data-authform="forgot" novalidate class="col"><div class="fld"><label class="l" for="fg-id">${esc(lb(LIVE?['Adresse e-mail','E-mail address']:['E-mail ou téléphone','E-mail or phone']))}</label><input id="fg-id" class="inp" value="${esc(A.id)}" autocomplete="username"></div>${aBtn(['Envoyer le code','Send code'])}${aBack()}</form>${LIVE?`<div class="lx-links">${aLnk('reset',['J’ai déjà un code','I already have a code'])}</div>`:''}`;
  else if(A.mode==='reset')form=`${head(['Nouveau mot de passe','New password'],LIVE?['Saisissez le code à 6 chiffres reçu par e-mail (valable 15 minutes), puis choisissez votre nouveau mot de passe.','Enter the 6-digit code received by e-mail (valid for 15 minutes), then choose your new password.']:['Si ce compte existe, un code a été envoyé. Démo : 482913','If this account exists, a code was sent. Demo: 482913'])}${alert}<form data-authform="reset" novalidate class="col">${LIVE?afld('rs-id',['Adresse e-mail','E-mail address'],{v:A.resetId||A.id||'',ac:'username',type:'email'}):''}<div class="fld"><label class="l" for="rs-code">${esc(lb(['Code reçu','Code received']))}</label><input id="rs-code" class="inp tnum" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div><div class="fld"><label class="l" for="rs-pw">${esc(lb(['Nouveau mot de passe','New password']))}</label><input id="rs-pw" class="inp" type="password" autocomplete="new-password"><div class="hint">${esc(lb(PW_HINT))}</div></div><div class="fld"><label class="l" for="rs-pw2">${esc(lb(['Confirmer','Confirm']))}</label><input id="rs-pw2" class="inp" type="password" autocomplete="new-password"></div>${aBtn(['Réinitialiser','Reset'])}${aBack()}</form>`;
  else if(A.mode==='recover')form=`${head(['Code entreprise oublié','Forgot company code'],['Indiquez l’e-mail du responsable : le code de l’entreprise (permanent) lui sera envoyé. Il n’est jamais affiché à l’écran.','Enter the manager’s e-mail: the (permanent) company code will be e-mailed. It is never shown on screen.'])}${alert}<form data-authform="recover" novalidate class="col"><div class="fld"><label class="l" for="rc-id">${esc(lb(['Adresse e-mail du responsable','Manager’s e-mail address']))}</label><input id="rc-id" class="inp" type="email" value="${esc(A.id)}" autocomplete="username"></div>${aBtn(['Envoyer le code entreprise','Send the company code'])}${aBack()}</form>`;
  const pitch=adm?{k:['Administration','Administration'],h:['Pilotez la plateforme et accompagnez vos clients.','Run the platform and support your clients.'],l:['Entreprises, abonnements, comptes centraux et support technique, au même endroit.','Companies, subscriptions, central accounts and technical support in one place.']}
    :{k:['Gestion d’entreprise','Business management'],h:['Votre commerce, chiffres en main.','Your business, numbers in hand.'],l:['Caisse et factures, stocks valorisés, paie, présence par QR code et comptabilité : tout votre commerce dans un seul outil.','Till and invoices, valued stock, payroll, QR attendance and accounting: your whole business in one tool.']};
  const lines=adm?[['Entreprises clientes','Client companies'],['Abonnements et essais','Subscriptions and trials'],['Comptes centraux','Central accounts'],['Support et appels','Support and calls']]:[['Facture et caisse','Invoice and till'],['Stock au CUMP','Stock at average cost'],['Paie et présence QR','Payroll and QR attendance'],['Comptabilité','Accounting']];
  return `<div class="lx"><header class="lx-top"><div class="lx-brand"><div class="logo">K</div><span class="brand">KinApp</span></div>${tools}</header>
  <main class="lx-main"><section class="lx-pitch"><p class="lx-eyebrow">${esc(lb(pitch.k))}</p><h1>${esc(lb(pitch.h))}</h1><p class="lx-lead">${esc(lb(pitch.l))}</p>
   <div class="lx-ticket" aria-hidden="true"><div class="lx-tk-h"><b>KinApp</b><span>${esc(lb(adm?['Tableau de bord','Dashboard']:['Reçu de caisse','Till receipt']))}</span></div>${lines.map(x=>`<div class="lx-tk-r"><span>${esc(lb(x))}</span><i></i><b>✓</b></div>`).join('')}<div class="lx-bar"></div><div class="lx-tk-f">${esc(lb(['Matondi mingi · Merci','Matondi mingi · Thank you']))}</div></div></section>
  <section class="lx-card" aria-label="${esc(lb(['Connexion','Sign in']))}">${form}</section></main>
  <footer class="lx-foot"><p class="credit credit-login">${esc(CREDIT)}</p></footer></div>`;
}
function authRender(){const r=document.getElementById('app');const ae=document.activeElement;const aid=ae&&ae.id;r.innerHTML=authHtml();if(aid){const n=document.getElementById(aid);if(n&&!n.disabled)n.focus()}else{const f=r.querySelector('#lg-id,#fg-id,#ac-code,#rc-id,#rs-id,#rs-code,[data-oi="0"]');if(f)f.focus()}}
ACT['pw-toggle']=()=>{S.auth.id=(document.getElementById('lg-id')||{}).value||S.auth.id;const lc=document.getElementById('lg-code');if(lc)S.auth.f.code=lc.value;S.auth.pw=(document.getElementById('lg-pw')||{}).value||'';S.auth.show=!S.auth.show;authRender()};
ACT['auth-mode']=el=>{const A=S.auth;if(el.dataset.v==='reset')A.resetId=A.id;A.mode=el.dataset.v;A.err='';A.msg='';A.busy=false;A.needCode=false;authRender()};
ACT['demo-login']=el=>{const u=userById(el.dataset.id);if(!u)return;S.auth.id=u.email;S.auth.pw=DEMO_PWD;authDoLogin()};
ACT['demo-agent']=el=>{ensureDB('c1');const e=DB.c1.employees.find(x=>x.id===el.dataset.e);if(!e)return;S.auth.id=e.email;S.auth.pw=e.accessCode;authDoLogin()};
const pwRule=p=>/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(p);
function authDoLogin(){
  const A=S.auth;if(A.busy)return;A.err='';A.msg='';const adm=A.space==='admin';
  if(!String(A.id).trim()||!A.pw){A.err=adm?lb(['Saisissez votre identifiant et votre mot de passe.','Enter your identifier and password.']):lb(['Saisissez votre e-mail et votre mot de passe ou code d’accès.','Enter your e-mail and your password or access code.']);authRender();return}
  if(LIVE){lvLogin();return}
  const acc=findAccount(A.id);const key=acc?acc.id:'?'+String(A.id).toLowerCase();
  if(A.lock[key]&&A.lock[key]>Date.now()){A.err=lb(['Trop de tentatives. Compte bloqué temporairement : réessayez dans ','Too many attempts. Account temporarily locked: try again in '])+Math.ceil((A.lock[key]-Date.now())/1000)+' s.';authRender();return}
  A.busy=true;authRender();
  setTimeout(()=>{A.busy=false;
    const pwOk=!!acc&&(acc.pwd||DEMO_PWD)===A.pw;let who=null;
    if(pwOk&&adm&&!acc.central){A.err=lb(MODE==='all'?['Ce compte est un compte entreprise : utilisez l’espace « Entreprise ».','This is a company account: use the “Company” space.']:['Ce compte est un compte entreprise : il se connecte sur la page de l’application des entreprises, pas sur cette page d’administration.','This is a company account: it signs in on the companies’ application page, not on this administration page.']);A.pw='';authRender();return}
    if(pwOk&&!adm&&acc.central){A.err=lb(MODE==='all'?['Ce compte appartient à l’administration KinApp : utilisez l’espace « Administration KinApp ».','This account belongs to KinApp administration: use the “KinApp administration” space.']:['Ce compte appartient à l’administration KinApp : il se connecte sur la page d’administration, pas sur la page des entreprises.','This account belongs to KinApp administration: it signs in on the administration page, not on the companies’ page.']);A.pw='';authRender();return}
    if(pwOk)who=acc;
    else if(!adm){const h=findAgent(A.id,A.pw);if(h){
      if(h.e.status==='ended'){A.err=lb(['Votre contrat est terminé : cet accès est fermé. Contactez votre employeur.','Your contract has ended: this access is closed. Contact your employer.']);A.pw='';authRender();return}
      if(['suspended','pending'].includes(h.co.status)){A.err=lb(['L’espace de cette entreprise est indisponible. Contactez votre employeur.','This company’s space is unavailable. Contact your employer.']);A.pw='';authRender();return}
      who=agentAcc(h)}}
    if(!who){A.fails[key]=(A.fails[key]||0)+1;const max=5;if(A.fails[key]>=max){A.lock[key]=Date.now()+30000;A.fails[key]=0;A.err=lb(['Trop de tentatives : compte bloqué 30 secondes.','Too many attempts: account locked for 30 seconds.'])}else A.err=(adm?lb(['Identifiant ou mot de passe incorrect.','Incorrect identifier or password.']):lb(['E-mail, mot de passe ou code d’accès incorrect.','Incorrect e-mail, password or access code.']))+' ('+(max-A.fails[key])+lb([' essai(s) restant(s))',' attempt(s) left)']);A.pw='';authRender();return}
    if(who.status==='suspended'){A.err=lb(['Ce compte est suspendu. Contactez l’administration KinApp.','This account is suspended. Contact KinApp administration.']);authRender();return}
    A.fails[key]=0;
    if(who.twofa){S.pending=who;A.mode='otp';A.pw='';authRender();return}
    completeLogin(who);
  },650);
}
document.addEventListener('submit',e=>{
  const f=e.target.closest&&e.target.closest('form[data-authform]');if(!f)return;e.preventDefault();const A=S.auth,m=f.dataset.authform;
  if(m==='login'){A.id=document.getElementById('lg-id').value;A.pw=document.getElementById('lg-pw').value;authDoLogin()}
  else if(m==='otp'){if(A.busy)return;const code=[...document.querySelectorAll('#otp-box input')].map(i=>i.value).join('');const rec=(document.getElementById('otp-rec').value||'').trim().toUpperCase();A.err='';
    if(LIVE){lvOtp(code,rec);return}
    const okRec=rec&&S.pending&&S.pending.recoveryCodes&&S.pending.recoveryCodes.includes(rec);
    if(code!=='123456'&&!okRec){A.err=lb(['Code incorrect. Réessayez.','Wrong code. Try again.']);authRender();return}
    A.busy=true;authRender();setTimeout(()=>{A.busy=false;const acc=S.pending;S.pending=null;completeLogin(acc)},500)}
  else if(m==='activate'){if(A.busy)return;const g=id=>(document.getElementById(id)||{}).value||'';const fv={code:g('ac-code').trim(),email:g('ac-id').trim(),key:g('ac-key').trim(),pw:g('ac-pw'),pw2:g('ac-pw2')};A.f.acCode=fv.code;A.f.acId=fv.email;A.f.acKey=fv.key;A.err='';
    if(!fv.code||!fv.email||!fv.key||!fv.pw){A.err=lb(T.reqf);authRender();return}
    if(!pwRule(fv.pw)){A.err=lb(['Mot de passe trop faible : 8 caractères min. avec majuscule, minuscule et chiffre.','Password too weak: 8+ characters with upper case, lower case and a digit.']);authRender();return}
    if(fv.pw!==fv.pw2){A.err=lb(['Les mots de passe ne correspondent pas.','Passwords do not match.']);authRender();return}
    lvActivate(fv)}
  else if(m==='recover'){if(A.busy)return;A.id=document.getElementById('rc-id').value.trim();if(!/^\S+@\S+\.\S+$/.test(A.id)){A.err=lb(['Saisissez une adresse e-mail valide.','Enter a valid e-mail address.']);authRender();return}lvRecover(A.id)}
  else if(m==='forgot'){A.id=document.getElementById('fg-id').value;if(!String(A.id).trim()){A.err=lb(T.reqf);authRender();return}A.err='';if(LIVE){A.id=A.id.trim();if(!/^\S+@\S+\.\S+$/.test(A.id)){A.err=lb(['Saisissez une adresse e-mail valide.','Enter a valid e-mail address.']);authRender();return}lvForgot(A.id);return}A.busy=true;authRender();setTimeout(()=>{A.busy=false;A.resetId=A.id;A.mode='reset';authRender()},650)}
  else if(m==='newpw'){if(A.busy)return;const p1=document.getElementById('np-pw').value,p2=document.getElementById('np-pw2').value;A.err='';
    if(!pwRule(p1)){A.err=lb(['Mot de passe trop faible : 8 caractères min. avec majuscule, minuscule et chiffre.','Password too weak: 8+ characters with upper case, lower case and a digit.']);authRender();return}
    if(p1!==p2){A.err=lb(['Les mots de passe ne correspondent pas.','Passwords do not match.']);authRender();return}
    lvNewPw(p1)}
  else if(m==='reset'){const code=document.getElementById('rs-code').value.trim(),p1=document.getElementById('rs-pw').value,p2=document.getElementById('rs-pw2').value;
    if(LIVE){if(A.busy)return;const em=((document.getElementById('rs-id')||{}).value||'').trim();A.resetId=em;A.err='';
      if(!em||!/^\d{6}$/.test(code)){A.err=lb(['Saisissez votre e-mail et le code à 6 chiffres.','Enter your e-mail and the 6-digit code.']);authRender();return}
      if(!pwRule(p1)){A.err=lb(['Mot de passe trop faible : 8 caractères min. avec majuscule, minuscule et chiffre.','Password too weak: 8+ characters with upper case, lower case and a digit.']);authRender();return}
      if(p1!==p2){A.err=lb(['Les mots de passe ne correspondent pas.','Passwords do not match.']);authRender();return}
      lvReset(em,code,p1);return}
    if(code!=='482913'){A.err=lb(['Code invalide ou expiré.','Invalid or expired code.']);authRender();return}
    if(!pwRule(p1)){A.err=lb(['Mot de passe trop faible : 8 caractères min. avec majuscule, minuscule et chiffre.','Password too weak: 8+ characters with upper case, lower case and a digit.']);authRender();return}
    if(p1!==p2){A.err=lb(['Les mots de passe ne correspondent pas.','Passwords do not match.']);authRender();return}
    A.busy=true;authRender();setTimeout(()=>{A.busy=false;const acc=findAccount(A.resetId);if(acc)acc.pwd=p1;A.mode='login';A.err='';A.pw='';A.id=A.resetId;A.msg=lb(['Mot de passe réinitialisé. Vous pouvez vous connecter.','Password reset. You can now sign in.']);authRender()},600)}
});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.oi!==undefined){el.value=el.value.replace(/\D/g,'').slice(-1);const i=+el.dataset.oi;if(el.value&&i<5){const n=document.querySelector('[data-oi="'+(i+1)+'"]');if(n)n.focus()}}if(el.id==='lg-id'||el.id==='fg-id'||el.id==='rc-id')S.auth.id=el.value;if(el.id==='lg-pw')S.auth.pw=el.value;if(el.dataset&&el.dataset.af){if(el.classList.contains('lx-code')){const st=el.selectionStart;el.value=el.value.toUpperCase();try{el.setSelectionRange(st,st)}catch(x){}}S.auth.f[el.dataset.af]=el.value}});
document.addEventListener('keydown',e=>{const el=e.target;if(el.dataset&&el.dataset.oi!==undefined&&e.key==='Backspace'&&!el.value&&+el.dataset.oi>0){const n=document.querySelector('[data-oi="'+(+el.dataset.oi-1)+'"]');if(n)n.focus()}});
document.addEventListener('paste',e=>{const el=e.target;if(!(el.dataset&&el.dataset.oi!==undefined))return;const t_=(e.clipboardData&&e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6);if(!t_)return;e.preventDefault();document.querySelectorAll('#otp-box input').forEach((i,k)=>{i.value=t_[k]||''})});

function completeLogin(acc,opt){
  supOnLogin(acc);S.user=acc;S.stage='app';S.pending=null;S.auth.mode='login';S.auth.pw='';S.auth.err='';S.ctx={};S.tbl={};S.modal=null;S.ui.open={};S.ui.dd=null;S.ui.mnav=false;S.ui.chat=false;acc.last=today();S.lastAct=Date.now();
  if(acc.agent){S.companyId=acc.coId;S.roleId=null;ensureDB(acc.coId);const adb=curDB();if(!(opt&&opt.restore))adb.logins.unshift({id:uid('lg'),ts:nowISO(),who:acc.name,device:lb(['Espace agent','Agent space']),ip:LIVE?'':'41.243.18.22',ok:true,sus:false});
    S.route='my-attendance';S.ui.loading=false;S.ctx={};setSpaceHash('company');renderAll();(opt&&opt.restore)||toast('success',lb(['Bienvenue, ','Welcome, '])+acc.name.split(' ')[0],curCompany().name);return}
  if(acc.central){S.companyId=null;S.roleId=null;if(!(opt&&opt.restore))PLATFORM.audit.unshift({id:uid('a'),ts:nowISO(),who:acc.name,txt:'Connexion à l’administration centrale',ip:LIVE?'':'41.243.x.x',sens:false})}
  else{const cos=userCompanies(acc);const co=(LIVE&&LV.cid&&cos.find(c=>c.id===LV.cid))||cos.find(c=>c.status!=='pending')||cos[0];S.companyId=co.id;S.roleId=acc.mem[co.id];ensureDB(co.id);onCompanyReady();
    const db=curDB();if(!(opt&&opt.restore)){db.logins.unshift({id:uid('lg'),ts:nowISO(),who:acc.name,device:LIVE?lvDevice():'Chrome · Windows',ip:LIVE?'':'41.243.18.22',ok:true,sus:false});logAct('Connexion à l’application','system')}}
  const want=location.hash.slice(1);S.route=want&&routeAllowed(want)&&(VIEWS[want]||RES[want])?want:(acc.central?'adm-dashboard':'dashboard');
  if(!routeAllowed(S.route))S.route=firstRoute();
  S.ui.loading=true;renderAll();(opt&&opt.restore)||toast('success',lb(['Bienvenue, ','Welcome, '])+acc.name.split(' ')[0],acc.central?lb(['Administration centrale','Central administration']):curCompany().name);
  setTimeout(()=>{S.ui.loading=false;renderMain()},500);
}
ACT.logout=()=>doLogout();
function doLogout(msg){if(LIVE&&LV.token){lvLogout(msg);return}uiLogout(msg)}
function uiLogout(msg){
  if(!LIVE){supOnLogout();if(S.user&&!S.user.central&&!S.user.agent&&S.companyId)logAct('Déconnexion','system')}const wasAdm=!!(S.user&&S.user.central);S.auth.space=wasAdm?'admin':'company';setSpaceHash(S.auth.space);
  if(LIVE){Object.keys(DB).forEach(k=>delete DB[k]);['users','cusers','companies','subs','pay','tickets','audit','plans'].forEach(k=>{if(PLATFORM[k])PLATFORM[k].length=0});if(PLATFORM.support)Object.assign(PLATFORM.support,{pres:{},threads:[],calls:[]});LV.cid=null;LV.me=null}
  S.user=null;S.stage='login';S.companyId=null;S.roleId=null;S.ctx={};S.tbl={};S.modal=null;S.confirm=null;S.ui.dd=null;S.ui.chat=false;S.ui.sq='';Object.assign(S.auth,{mode:'login',id:'',pw:'',err:'',msg:msg||lb(['Vous êtes déconnecté.','You are signed out.']),busy:false,f:{},needCode:false});
  S.ignoreHash=true;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){location.hash=''}
  renderModal();renderConfirm();renderAll();
}
/* déconnexion après inactivité (selon la politique de sécurité de l'entreprise) */
['click','keydown','mousemove','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{S.lastAct=Date.now()},{passive:true}));
setInterval(()=>{if(S.stage!=='app'||!S.user)return;const db=curDB();const idle=((db&&db.settings.sec.idle)||30)*60000;if(Date.now()-(S.lastAct||Date.now())>idle)doLogout(lb(['Session fermée après une période d’inactivité.','Session closed after a period of inactivity.']))},30000);

/* ---------- écran principal ---------- */
function renderAll(){
  const root=document.getElementById('app');if(!root)return;document.documentElement.lang=S.lang;applyTheme();
  if(S.stage!=='app'||!S.user){root.innerHTML=authHtml();const f=document.getElementById('lg-id');if(f&&S.auth.mode==='login'&&!S.auth.busy){try{f.focus({preventScroll:true})}catch(e){}}return}
  if(S.user.agent){root.innerHTML=agentShell();renderMain();renderToasts();attTick();return}
  root.innerHTML=`<div class="app ${S.collapsed?'collapsed':''} ${S.ui.mnav?'mnav':''}" id="appc"><aside class="sidebar" id="sidebar-root"></aside><div class="scrim" data-act="mnav-close"></div><div class="main"><header class="topbar" id="topbar-root"></header><div id="banner-root"></div><main class="content" id="content" tabindex="-1"></main><footer class="credit">${esc(CREDIT)}</footer></div></div><div id="chat-root"></div>`;
  renderSidebar();renderTopbar();renderMain();renderChat();renderToasts();renderCallBar();
}

/* ---------- dispatcher d'événements ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('[data-act]');if(!el)return;
  const f=ACT[el.dataset.act];if(!f||el.disabled)return;
  try{f(el,e)}catch(err){console.error('ACT '+el.dataset.act,err);toast('error',lb(['Action impossible','Action failed']),String(err&&err.message||err))}
});

/* ---------- démarrage ---------- */
(function boot(){
  try{if(LIVE||!DEMO)lvInitEmpty();else initPlatform();loadPrefs();applyTheme();document.documentElement.lang=S.lang;
    const root=document.getElementById('app');root.innerHTML=`<div style="min-height:100vh;display:grid;place-items:center"><div class="col" style="align-items:center;gap:10px"><div class="logo" style="width:44px;height:44px;font-size:22px">K</div><div class="spin"></div></div></div>`;
    setTimeout(()=>{if(LIVE){lvHealth();lvRestore()}else{S.stage='login';renderAll()}},350);
  }catch(err){console.error(err);document.getElementById('app').innerHTML='<div style="padding:40px;font-family:system-ui">KinApp : erreur de démarrage — '+String(err&&err.message||err)+'</div>'}
})();
