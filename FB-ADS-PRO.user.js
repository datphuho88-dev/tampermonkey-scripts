// ==UserScript==
// @name         FB ADS PRO - Thong ke & danh gia
// @namespace    https://github.com/datphuho88-dev/tampermonkey-scripts
// @version      1.0.5
// @description  Compact Ads Manager dashboard, campaign highlight, Google Sheets export
// @match        https://adsmanager.facebook.com/adsmanager/manage/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @connect      raw.githubusercontent.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @updateURL    https://raw.githubusercontent.com/datphuho88-dev/tampermonkey-scripts/main/FB-ADS-PRO.user.js
// @downloadURL  https://raw.githubusercontent.com/datphuho88-dev/tampermonkey-scripts/main/FB-ADS-PRO.user.js
// ==/UserScript==
(function () {
  'use strict';
  const VERSION='1.0.5', RAW='https://raw.githubusercontent.com/datphuho88-dev/tampermonkey-scripts/main/FB-ADS-PRO.user.js';
  const KEY='__FB_ADS_PRO__', scope=globalThis;
  if(scope[KEY]) scope[KEY].destroy();
  const read=(k,d)=>GM_getValue('fbadspro.'+k,d), save=(k,v)=>GM_setValue('fbadspro.'+k,v);
  let cfg=read('cfg',{dark:true,collapsed:false,target:70000,targets:{},active:true,auto:true,endpoint:'',secret:'',x:null,y:null});
  cfg={paint:true,paintMode:'row',...cfg};
  let rows=[], warning='', status='Chua quet', tab='main', filter='all', expanded='', timer=0, observer, destroyed=false, busy=false, pinned=null, marks=[], lastRoute='', drag=null, settings=false, settingsDraft=null, lastSig='';
  const abort=new AbortController(), signal=abort.signal;
  const on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal});
  const host=document.createElement('div');host.id='fbads-pro-root';host.style.cssText='position:fixed;z-index:2147483000;right:16px;bottom:65px;width:min(470px,calc(100vw - 16px));';
  document.body.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<style>:host{all:initial;font:14px Arial,sans-serif;color-scheme:dark}.p{--bg:#000;--fg:#fff;--mut:#aaa;--line:#303030;--sub:#141414;--gold:#ffcf33;--green:#4ade80;--red:#ff6262;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:9px;box-shadow:0 5px 24px #0006;overflow:hidden;box-sizing:border-box;font:14px Arial,sans-serif;max-height:85vh;display:flex;flex-direction:column}.p.light{--bg:#fff;--fg:#111;--mut:#666;--line:#ddd;--sub:#f4f4f4;--gold:#a16207;--green:#15803d;--red:#dc2626;color-scheme:light}.p *{box-sizing:border-box}.head,.row,.foot{display:flex;align-items:center;gap:5px}.head{padding:5px 7px;cursor:move;touch-action:none;border-bottom:1px solid var(--line)}.head b{font-size:16px;white-space:nowrap}.fill{flex:1;min-width:0}.mut{color:var(--mut);font-size:11px}.gold{color:var(--gold)}.green{color:var(--green)}.red{color:var(--red)}button,input,select{font:inherit;color:var(--fg);background:var(--sub);border:1px solid var(--line);border-radius:4px;min-width:0}button{cursor:pointer;padding:4px 7px;white-space:nowrap}button:hover{border-color:var(--gold)}button:disabled{opacity:.5;cursor:wait}input,select{padding:3px 5px}button.sel{border-color:var(--green);color:var(--green)}.body{padding:5px 7px;display:flex;flex-direction:column;gap:4px;min-height:0}.tabs{display:flex;gap:3px}.tabs button{flex:1;font-size:13px}.kpi{display:grid;grid-template-columns:1fr 1fr;gap:3px 10px}.kpi label{display:block;color:var(--mut);font-size:11px;font-weight:bold}.big{font-size:26px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1.15}.mid{font-size:18px;font-weight:700}.bar{display:flex;gap:3px}.bar button{flex:1;padding:3px;font-size:12px}.bar strong{font-size:17px}.list{overflow:auto;max-height:38vh;min-height:0;overscroll-behavior:contain}.ad,.th{display:grid;grid-template-columns:minmax(0,1fr) 76px 32px 84px 12px;align-items:center;gap:4px;padding:2px 1px;min-height:28px;font-variant-numeric:tabular-nums}.ad{cursor:pointer;border-left:3px solid var(--tone);padding-left:4px;outline:none}.ad:hover,.ad:focus,.ad.pinned{background:var(--sub);box-shadow:inset 0 0 0 1px var(--tone)}.ad .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600}.ad .cost{font-size:16px;font-weight:800;color:var(--tone)}.num{text-align:right;white-space:nowrap}.th{color:var(--mut);font-size:11px;min-height:20px;padding-left:7px}.detail{background:var(--sub);padding:6px;line-height:1.55;font-size:12px;overflow-wrap:anywhere}.detailgrid{display:grid;grid-template-columns:1fr 1fr;gap:2px 6px}.foot{padding:5px 7px;border-top:1px solid var(--line)}.sheet{background:#166534;color:white;font-weight:700}.status{padding:0 7px 5px;color:var(--mut);font-size:11px;overflow-wrap:anywhere}.settings{border:1px solid var(--line);padding:6px;display:grid;gap:5px;max-height:35vh;overflow:auto}.settings label{font-size:12px;display:grid;gap:2px}.settings input{width:100%}.warn{color:var(--gold);font-size:11px}.dt{grid-template-columns:minmax(0,1fr) 44px 48px 62px 64px}.dt .name{font-size:12px}.hidden{display:none!important}</style><div id="panel"></div>';
  const panel=root.getElementById('panel');
  const rankLayer=document.createElement('div');
  rankLayer.className='rank-layer';
  rankLayer.setAttribute('aria-hidden','true');
  root.append(rankLayer);
  const rankStyle=document.createElement('style');
  rankStyle.textContent='#panel{position:relative;z-index:2}.rank-layer{position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden}.meta-rank,.rank-chip{font:bold 12px Arial,sans-serif;display:inline-flex;align-items:center;justify-content:center;color:#fff;border-radius:4px;min-width:20px;height:20px;line-height:20px;padding:0 3px;box-sizing:border-box;font-variant-numeric:tabular-nums}.meta-rank{position:absolute;box-shadow:0 0 0 1px #ffffffb0}.rank-chip{flex:none;margin-right:4px;font-size:12px;height:19px;min-width:21px}.name{display:flex;align-items:center;min-width:0}.name-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ad.meta-hover{background:var(--sub);box-shadow:inset 0 0 0 2px #3b82f6}.head button[data-act="paint"]{font-size:13px;padding:4px}.head button[data-act="paint"].sel{color:var(--green)}';
  rankStyle.textContent+='.meta-band{position:absolute;box-sizing:border-box;pointer-events:none}.meta-rank{z-index:2;min-width:20px;height:19px;line-height:19px}.meta-band.focus{outline:2px solid #2563eb;outline-offset:-2px;z-index:1}';
  root.append(rankStyle);
  let painted=new Set(), rowByElement=new WeakMap(), rankNumbers=new Map(), badgeFrame=0, metaHover=null;
  const paintGeometry=new WeakMap();
  let hoverKey=null, paintBounds=[], scrollScan=0;
  const markStyle=document.createElement('style');
  markStyle.textContent=[
    '[data-fbads-pro-tone="good"]{--fbads-tint:rgba(34,197,94,.14);--fbads-ink:#16a34a}',
    '[data-fbads-pro-tone="watch"]{--fbads-tint:rgba(234,179,8,.18);--fbads-ink:#ca8a04}',
    '[data-fbads-pro-tone="bad"]{--fbads-tint:rgba(239,68,68,.14);--fbads-ink:#dc2626}',
    '[data-fbads-pro-tone="unknown"]{--fbads-tint:rgba(128,128,128,.10);--fbads-ink:#808080}',
    '[data-fbads-pro-tone][data-fbads-pro-fill]{background-color:var(--fbads-tint)!important;box-shadow:inset 0 0 0 999px var(--fbads-tint)!important}',
    '[data-fbads-pro-tone][data-fbads-pro-name]{box-shadow:inset 3px 0 0 var(--fbads-ink)!important}',
    '[data-fbads-pro-tone][data-fbads-pro-fill][data-fbads-pro-name]{box-shadow:inset 3px 0 0 var(--fbads-ink),inset 0 0 0 999px var(--fbads-tint)!important}',
    '.fbads-pro-mark{outline:2px solid #2563eb!important;outline-offset:-2px!important;background-color:rgba(59,130,246,.20)!important;box-shadow:inset 0 0 0 999px rgba(59,130,246,.13)!important}'
  ].join('\n');
  document.head.append(markStyle);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();
  const fmt=n=>Number.isFinite(n)?Math.round(n).toLocaleString('vi-VN'):'—';
  const dec=n=>Number.isFinite(n)?n.toLocaleString('vi-VN',{maximumFractionDigits:2}):'—';
  const txt=e=>(e?.innerText||e?.textContent||e?.getAttribute('aria-label')||'').trim();
  const first=s=>String(s||'').split('\n').map(x=>x.trim()).find(Boolean)||'';
  const parse=(s,decimal=false)=>{
    let v=first(s).replace(/[\s\u00a0]/g,'').match(/[-−]?\d[\d.,]*/)?.[0];if(!v)return null;
    v=v.replace('−','-');
    if(decimal){if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');}
    else if(/^\d{1,3}(,\d{3})+$/.test(v))v=v.replace(/,/g,'');
    else v=v.replace(/\./g,'').replace(',','.');
    const n=Number(v);return Number.isFinite(n)?n:null;
  };
  const labels={
    name:['chien dich','campaign name','campaign','nhom quang cao','ad set name','ad set','quang cao','ad name','ad'],
    delivery:['phan phoi','delivery'],results:['ket qua','results'],spend:['so tien da chi tieu','amount spent','spend'],budget:['ngan sach','budget'],
    cost:['chi phi tren moi ket qua','cost per result'],frequency:['tan suat','frequency'],reach:['nguoi tiep can','reach'],impressions:['luot hien thi','impressions'],
    ctr:['ctr (ty le nhap vao lien ket)','ctr (link click-through rate)','ctr (link)','ctr lien ket','ctr (ty le nhap vao link)'],
    cpc:['cpc (chi phi tren moi luot nhap vao lien ket)','cpc (cost per link click)','cost per link click','chi phi tren moi luot nhap vao lien ket'],
    cpm:['cpm','cpm (chi phi tren 1.000 luot hien thi)','cpm (cost per 1,000 impressions)'],clicks:['luot nhap vao lien ket','link clicks']
  };
  function kind(s){const n=norm(s).replace(/[↑↓↕⇅▾▼]/g,'').trim();for(const [k,arr] of Object.entries(labels))if(arr.some(a=>n===a||(a.length>7&&n.startsWith(a+' '))))return k;return null;}
  function visible(e){const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(e).visibility!=='hidden';}
  function headers(){
    let hs=[...document.querySelectorAll('[role="columnheader"],th')].filter(visible).map(el=>({el,k:kind(txt(el)||el.getAttribute('aria-label')),r:el.getBoundingClientRect(),idx:el.getAttribute('aria-colindex')}));
    hs=hs.filter(h=>h.k);
    if(!hs.some(h=>h.k==='spend')){
      const nodes=[...document.querySelectorAll('div,span')].filter(e=>e.childElementCount===0&&visible(e)&&kind(txt(e)));
      const spend=nodes.find(e=>kind(txt(e))==='spend');
      if(spend){let y=spend.getBoundingClientRect().top;hs=nodes.filter(e=>Math.abs(e.getBoundingClientRect().top-y)<22).map(el=>({el,k:kind(txt(el)),r:el.getBoundingClientRect(),idx:null}));}
    }
    const map={};for(const h of hs)if(!map[h.k]||h.r.width>map[h.k].r.width)map[h.k]=h;
    return map;
  }
  function getCells(row){return [...row.querySelectorAll('[role="gridcell"],[role="cell"],td')].filter(e=>!e.parentElement.closest('[role="gridcell"],[role="cell"],td')&&e.getBoundingClientRect().width>0);}
  function cellFor(cells,h){if(!h)return null;if(h.idx){const by=cells.find(c=>c.getAttribute('aria-colindex')===h.idx);if(by)return by;}
    const x=h.r.left+h.r.width/2;
    let best=null,score=Infinity;
    for(const c of cells){const r=c.getBoundingClientRect();if(x>=r.left-3&&x<=r.right+3){const d=Math.abs(r.left-h.r.left);if(d<score){best=c;score=d;}}}
    return best;
  }
  function route(){return location.pathname+'|'+(new URL(location.href).searchParams.get('act')||'')+'|'+(new URL(location.href).searchParams.get('date')||'')+'|'+(new URL(location.href).searchParams.get('insights_date')||'');}
  function period(){const u=new URL(location.href);return u.searchParams.get('insights_date')||u.searchParams.get('date')||'Khoang ngay dang xem';}

  // Meta can render a virtualized DIV table without any gridcell/TD roles.
  // Read its text and actual screen coordinates, not generated CSS class names.
  function geometryRows(h){
    const out=[], items=[], walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const range=document.createRange();
    let node, scanned=0;
    while((node=walker.nextNode())&&scanned++<45000){
      const s=node.nodeValue.trim(), el=node.parentElement;
      if(!s||!el||el.closest('script,style,noscript,textarea,select,svg,#fbads-pro-root'))continue;
      range.selectNodeContents(node);
      const raw=range.getBoundingClientRect();
      let left=raw.left,right=raw.right,top=raw.top,bottom=raw.bottom;
      for(let e=el,depth=0;e&&e!==document.body&&depth<12;e=e.parentElement,depth++){
        const b=e.getBoundingClientRect();
        if(left>=b.left-2&&right<=b.right+2&&top>=b.top-2&&bottom<=b.bottom+2)continue;
        const st=getComputedStyle(e);
        if(/hidden|clip|scroll|auto/.test(st.overflowX)){left=Math.max(left,b.left);right=Math.min(right,b.right);}
        if(/hidden|clip|scroll|auto/.test(st.overflowY)){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}
      }
      const r={left,right,top,bottom,width:right-left,height:bottom-top};
      if(r.width<1||r.height<1||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
      if(getComputedStyle(el).visibility==='hidden')continue;
      items.push({s,el,node,r,x:r.left+r.width/2,y:r.top+r.height/2});
    }
    const extra={'hanh dong':'actions','actions':'actions','cai dat ghi nhan':'attribution','attribution setting':'attribution','ket thuc':'end','ends':'end','lich chay':'schedule','schedule':'schedule','xep hang chat luong':'quality','quality ranking':'quality','luot nhap (tat ca)':'allclicks','clicks (all)':'allclicks'};
    function label(s){
      const n=norm(s).replace(/[↑↓↕⇅▾▼]/g,'').trim();
      if(extra[n])return extra[n];
      for(const [k,arr] of Object.entries(labels)){
        if(arr.some(a=>n===a||(k!=='name'&&a.length>7&&n.startsWith(a+' '))))return k;
      }
      return null;
    }
    const spends=items.filter(a=>label(a.s)==='spend'&&/^(so tien da chi tieu|amount spent|spend)$/.test(norm(a.s).replace(/[↑↓↕⇅▾▼]/g,'').trim()));
    const sh=spends.sort((a,b)=>{
      const score=t=>items.filter(x=>Math.abs(x.y-t.y)<24&&['name','budget','results','cost','delivery'].includes(label(x.s))).length;
      return score(b)-score(a);
    })[0] || (h.spend?{s:txt(h.spend.el),el:h.spend.el,r:h.spend.r,x:h.spend.r.left+h.spend.r.width/2,y:h.spend.r.top+h.spend.r.height/2}:null);
    if(!sh)return {out,cols:{}};
    const headerY=sh.y;
    const candidates=items.filter(a=>Math.abs(a.y-headerY)<=Math.max(20,sh.r.height*.65)&&label(a.s));
    // Use exact text candidates, plus semantic headers when present.
    for(const [k,v] of Object.entries(h)){
      if(Math.abs(v.r.top+v.r.height/2-headerY)>32)continue;
      if(!candidates.some(a=>label(a.s)===k&&Math.abs(a.r.left-v.r.left)<35))candidates.push({s:txt(v.el),el:v.el,r:v.r,x:v.r.left+v.r.width/2,y:v.r.top+v.r.height/2,kind:k});
    }
    for(const t of [...candidates]){
      for(let e=t.el.parentElement,depth=0;e&&depth<5;e=e.parentElement,depth++){
        const r=e.getBoundingClientRect();
        if(r.height>100||r.width>550)break;
        const s=txt(e), k=label(s);
        if(k&&k!==label(t.s)&&Math.abs(r.top+r.height/2-headerY)<35){
          candidates.push({s,el:e,r,x:r.left+r.width/2,y:r.top+r.height/2,kind:k,full:true});
          break;
        }
      }
    }
    candidates.push({...sh,kind:'spend'});
    function headerBox(t){
      let best=t.r;
      for(let e=t.el;e&&e!==document.body;e=e.parentElement){
        const r=e.getBoundingClientRect();
        if(r.height>90||r.width>550||r.left<t.r.left-35||r.right<t.r.right-2)break;
        if(r.height<8||r.width<t.r.width-2)continue;
        const n=norm(txt(e)).replace(/[↑↓↕⇅▾▼]/g,'').trim();
        if(n!==norm(t.s).replace(/[↑↓↕⇅▾▼]/g,'').trim()&&label(n)!==(t.kind||label(t.s)))break;
        // Never treat a container with multiple distinct header text nodes as one column.
        if(items.some(q=>q.el!==t.el&&e.contains(q.el)&&label(q.s)&&label(q.s)!==(t.kind||label(t.s))&&Math.abs(q.y-headerY)<28))break;
        best=r;
      }
      return best;
    }
    const picked=new Map();
    for(const t of candidates){
      const k=t.kind||label(t.s);if(!k)continue;
      const r=headerBox(t);
      if(k==='results'){
        let nested=false;
        for(let e=t.el.parentElement,d=0;e&&d<5;e=e.parentElement,d++){
          const er=e.getBoundingClientRect();if(er.height>100||er.width>550)break;
          if(label(txt(e))==='cost'){nested=true;break;}
        }
        if(nested)continue;
      }
      const score=Math.abs(t.y-headerY)-(t.full?8:0)+(k==='name'&&t.r.left>=sh.r.left?1000:0);
      if(!picked.has(k)||score<picked.get(k).score)picked.set(k,{k,t,r,score});
    }
    const sorted=[...picked.values()].sort((a,b)=>a.r.left-b.r.left);
    const cols={};
    for(let i=0;i<sorted.length;i++){
      const a=sorted[i],next=sorted[i+1];
      const left=Math.max(0,Math.min(a.r.left,a.t.r.left-5));
      const right=next?Math.min(innerWidth+2,Math.max(left+10,Math.min(next.r.left,next.t.r.left-5))):Math.min(innerWidth+2,Math.max(a.r.right+5,a.t.r.left+155));
      if(right-left>8)cols[a.k]={left,right,header:a.r};
    }
    if(!cols.name||!cols.spend||cols.name.left>=cols.spend.left)return {out,cols};
    const inside=(t,k)=>{const c=cols[k];return c&&t.x>=c.left&&t.x<c.right;};
    const minY=Math.max(sh.r.bottom,cols.name.header.bottom)-2;
    const isFooter=t=>/^(ket qua tu|results from|tong cong|total)\b/.test(norm(t.s));
    const footer=items.find(t=>t.y>minY&&inside(t,'name')&&isFooter(t));
    const maxY=footer?footer.r.top-2:innerHeight;
    const inName=items.filter(t=>t.y>minY&&t.y<maxY&&inside(t,'name')&&!isFooter(t)&&!label(t.s)&&!/^(bieu do|chinh sua|nhan ban|charts|edit|duplicate|xem them|more|tat ca|all|tao|create)$/.test(norm(t.s))&&!/^[\d.,\s–—-]+$/.test(t.s));
    const linked=inName.filter(t=>t.el.closest('a,[role="link"]'));
    // Most campaign names are links; use plain text too if no link is rendered.
    let seeds=(linked.length>=2?linked:inName).sort((a,b)=>a.y-b.y||a.x-b.x);
    const unique=[];
    for(const t of seeds){
      const same=unique.find(u=>Math.abs(u.y-t.y)<8);
      if(!same)unique.push(t);
      else if(t.s.length>same.s.length)unique[unique.indexOf(same)]=t;
    }
    seeds=unique.sort((a,b)=>a.y-b.y);
    if(!seeds.length)return {out,cols};
    const distances=seeds.slice(1).map((t,i)=>t.y-seeds[i].y).filter(d=>d>=18&&d<=120).sort((a,b)=>a-b);
    const step=distances.length?distances[Math.floor(distances.length/2)]:40;
    const numberStart=/^(?:[-−]?\d[\d.,\s]*|[—–-]+)(?:\s*[₫đd%]|\s*$)/i;
    const used=new Set();
    for(let i=0;i<seeds.length;i++){
      const t=seeds[i], top=t.y-Math.min(12,step*.30), bottom=Math.min(maxY,i+1<seeds.length?seeds[i+1].y-Math.min(10,step*.25):t.y+Math.min(60,step*.80));
      const band=items.filter(x=>x.y>=top&&x.y<bottom);
      const by=k=>band.filter(x=>inside(x,k)).sort((a,b)=>a.y-b.y||a.x-b.x);
      function textFor(k){
        const arr=by(k);if(!arr.length)return '';
        const lines=[];
        for(const a of arr){
          let ln=lines.find(l=>Math.abs(l.y-a.y)<4);
          if(!ln){ln={y:a.y,parts:[]};lines.push(ln);}
          if(!ln.parts.some(q=>q.s===a.s&&Math.abs(q.x-a.x)<3))ln.parts.push(a);
        }
        return lines.sort((a,b)=>a.y-b.y).map(l=>l.parts.sort((a,b)=>a.x-b.x).map(p=>p.s).join(' ')).join('\n');
      }
      const rawSpend=textFor('spend'), spend=parse(rawSpend);
      if(!numberStart.test(first(rawSpend))||(spend===null&&!/^[-—–]+$/.test(first(rawSpend))))continue;
      const link=t.el.closest('a,[role="link"]');
      const name=first(link?.getAttribute('title')||t.el.getAttribute('title')||link?.getAttribute('aria-label')||txt(link)||t.s);
      if(!name||isFooter({s:name}))continue;
      const delivery=textFor('delivery'),nd=norm(delivery);
      let active=/dang hoat dong|active|learning|dang tim hieu/.test(nd)&&!/khong hoat dong|inactive|not active/.test(nd)?true:/dang tat|off|paused|completed|da hoan thanh|inactive/.test(nd)?false:null;
      const toggles=[...document.querySelectorAll('[role="switch"],input[type="checkbox"]')].filter(e=>{const r=e.getBoundingClientRect(),y=r.top+r.height/2;return y>=top&&y<bottom&&r.right<=cols.name.left+8&&r.left>=cols.name.left-150;});
      // A switch can identify the enabled state when the delivery label is absent.
      if(active===null&&toggles.length===1&&toggles[0].hasAttribute('aria-checked'))active=toggles[0].getAttribute('aria-checked')==='true';
      const resultRaw=textFor('results'),costRaw=textFor('cost'),budgetRaw=textFor('budget');
      const metric=(k,decimal=false)=>{
        const values=by(k).filter(a=>Math.abs(a.y-t.y)<=Math.min(15,step*.43)&&/^(?:[-−]?\d[\d.,\s]*(?:[₫đd%])?|[—–-]+)$/i.test(a.s.trim()));
        values.sort((a,b)=>Math.abs(a.y-t.y)-Math.abs(b.y-t.y)||b.x-a.x);
        if(values.length)return parse(values[0].s,decimal);
        const s=textFor(k);return numberStart.test(first(s))?parse(s,decimal):null;
      };
      const metaCost=metric('cost');
      const resultDash=by('results').some(a=>Math.abs(a.y-t.y)<=Math.min(15,step*.43)&&/^[-—–]+$/.test(a.s.trim()));
      const {message,n,resultSource}=resolveResult({name,resultRaw,costRaw,spend,metaCost,n:metric('results')??(resultDash||/^[-—–]+$/.test(first(resultRaw))?0:null)});
      const id=(String(link?.getAttribute('href')||'').match(/(?:campaign_id|adset_id|ad_id|selected_campaign_ids|selected_adset_ids|selected_ad_ids)=(\d+)/)||[])[1]||t.el.closest('[data-row-key]')?.getAttribute('data-row-key')||'';
      const key=id?'id:'+id:'row:'+Math.round(t.y)+':'+name;
      if(used.has(key))continue;used.add(key);
      function markCell(a,k){
        const c=cols[k];if(!c)return a.el;
        let best=a.el;
        for(let e=a.el;e&&e!==document.body;e=e.parentElement){
          const r=e.getBoundingClientRect(),y=(r.top+r.bottom)/2;
          if(r.height>Math.max(65,step+10)||r.width>c.right-c.left+22||r.left<c.left-15||r.right>c.right+15||y<top-3||y>bottom+3)break;
          best=e;
        }
        return best;
      }
      const nc=markCell(t,'name'), cells=[nc];
      for(const k of Object.keys(cols)){if(k==='name')continue;const a=by(k)[0];if(a)cells.push(markCell(a,k));}
      // If the grid has a real row container, highlight the full row as well.
      const row=t.el.closest('[role="row"],tr,[data-row-key]');
      if(row){const rr=row.getBoundingClientRect();if(rr.height>8&&rr.height<Math.max(80,step+15))cells.push(row);}
      const record={key,id,name,active,delivery,spend:spend??0,n,message,resultSource,budget:metric('budget'),daily:/hang ngay|daily/.test(norm(budgetRaw)),cost:metaCost,frequency:metric('frequency',true),ctr:metric('ctr',true),cpc:metric('cpc'),cpm:metric('cpm'),reach:metric('reach'),impressions:metric('impressions'),clicks:metric('clicks'),nc,cells};
      // The name text is the stable anchor; a guessed cell can extend into Delivery.
      const nameLeft=cols.name.header.left;
      const next=cols.delivery||Object.values(cols).filter(v=>v.left>cols.name.left).sort((a,b)=>a.left-b.left)[0];
      const nameRight=next?Math.min(next.left,next.header.left):cols.name.right;
      const headerBottom=Math.max(cols.name.header.bottom,sh.r.bottom);
      const right=Math.max(nameRight,...Object.values(cols).map(v=>v.right));
      rememberGeometry(record,{anchor:t.el,node:t.node,anchorText:t.s,baseline:t.y,step,nameLeft,nameRight,right,headerBottom,maxY,metricAnchor:by('spend')[0]?.el||sh.el,headerAnchor:sh.el});
      out.push(record);
    }
    return {out,cols};
  }
  function resolveResult({name,resultRaw,costRaw,spend,metaCost,n}){
    const label=norm(resultRaw+' '+costRaw);
    const explicitMessage=/cuoc tro chuyen|bat dau cuoc tr|tin nhan|messag|conversation|luot bat dau cuoc|tren moi luot bat dau/.test(label);
    const other=/khach hang tiem nang|lead|luot nhap|link click|luot mua|purchase|luot xem|video view|luot tuong tac|engagement|landing page|luot hien thi|impression/.test(label);
    const nameMessage=/tin nhan|messag|conversation|(?:^|\s)ads\s+\d+\s+tin(?:\s|$)/.test(norm(name));
    let resultSource='column';
    const q=spend>0&&metaCost>0?spend/metaCost:null;
    const rounded=q===null?null:Math.round(q);
    const agrees=rounded!==null&&rounded>=1&&Math.abs(spend-rounded*metaCost)<=Math.max(1,rounded);
    if(agrees&&(n===null||n!==rounded)&&!other&&(explicitMessage||nameMessage)){
      n=rounded;resultSource='spend/cost';
    }
    const message=explicitMessage||(!other&&nameMessage&&n!==null&&(n===0||agrees&&n===rounded));
    if(message&&!explicitMessage)resultSource=resultSource==='spend/cost'?'spend/cost + name':'column + name';
    return {message,n,resultSource};
  }
  function scan(force=false){
    if(destroyed)return;
    if(lastRoute!==route()){clearMarks();clearPaint();metaHover=null;hoverKey=null;pinned=null;expanded='';lastRoute=route();rows=[];}
    const h=headers();
    const semanticReady=!!(h.name&&h.spend);
    const all=[...document.querySelectorAll('[role="gridcell"],[role="cell"],td')].filter(e=>e.getBoundingClientRect().width>0&&visible(e)&&!e.parentElement.closest('[role="gridcell"],[role="cell"],td'));
    const groups=new Map();
    for(const c of (semanticReady?all:[])){const r=c.getBoundingClientRect();if(r.top<h.name.r.bottom-4)continue;const y=(r.top+r.bottom)/2;let key=[...groups.keys()].find(v=>Math.abs(v-y)<5);if(key===undefined)key=y;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c);}
    const out=[], seen=new Set();
    for(const [y,cells] of groups){
      const nc=cellFor(cells,h.name),sc=cellFor(cells,h.spend);
      if(!nc||!sc||nc===sc)continue;
      const anchor=nc.querySelector('a,[role="link"]');
      const name=first(anchor?.getAttribute('title')||anchor?.getAttribute('aria-label')||txt(anchor)||nc.querySelector('[title]')?.getAttribute('title')||txt(nc));
      if(!name||/^(ket qua tu|results from|tong cong|total|chien dich$|campaign$)/.test(norm(name)))continue;
      const get=k=>txt(cellFor(cells,h[k]));
      const rawSpend=get('spend'), spend=parse(rawSpend);
      if(spend===null&&!/^[-—–]+$/.test(first(rawSpend)))continue;
      const delivery=get('delivery'), nd=norm(delivery), resultsRaw=get('results');
      const active=/dang hoat dong|active|learning|dang tim hieu/.test(nd)&&!/khong hoat dong|inactive|not active/.test(nd)?true:/dang tat|off|paused|completed|da hoan thanh|inactive/.test(nd)?false:null;
      const resultNum=parse(resultsRaw);
      const {message,n,resultSource}=resolveResult({name,resultRaw:resultsRaw,costRaw:get('cost'),spend,metaCost:parse(get('cost')),n:resultNum??(/^[-—–]+$/.test(first(resultsRaw))?0:null)});
      const budgetRaw=get('budget'), budget=parse(budgetRaw), daily=/hang ngay|daily/.test(norm(budgetRaw));
      const href=anchor?.getAttribute('href')||'', id=(href.match(/(?:campaign_id|adset_id|ad_id|selected_campaign_ids|selected_adset_ids|selected_ad_ids)=(\d+)/)||[])[1]||nc.closest('[data-row-key]')?.getAttribute('data-row-key')||'';
      const key=id?'id:'+id:'row:'+Math.round(y)+':'+name;
      if(seen.has(key))continue;seen.add(key);
      const r={key,id,name,active,delivery,spend:spend??0,n,message,resultSource,budget,daily,cost:parse(get('cost')),frequency:parse(get('frequency'),true),ctr:parse(get('ctr'),true),cpc:parse(get('cpc')),cpm:parse(get('cpm')),reach:parse(get('reach')),impressions:parse(get('impressions')),clicks:parse(get('clicks')),nc,cells};
      const nr=nc.getBoundingClientRect();
      const nameRight=h.delivery?Math.min(h.delivery.r.left,h.name.r.right):h.name.r.right;
      rememberGeometry(r,{anchor:nc,baseline:nr.top+nr.height/2,step:nr.height||40,nameLeft:h.name.r.left,nameRight,right:Math.max(nameRight,...Object.values(h).map(v=>v.r.right),...cells.map(e=>e.getBoundingClientRect().right)),headerBottom:h.name.r.bottom,maxY:innerHeight,semantic:true,metricAnchor:sc,headerAnchor:h.spend.el});
      out.push(r);
    }
    let mode='Grid', columns=h;
    if(out.length===0){const g=geometryRows(h);rows=g.out;columns=g.cols;mode='DIV';}else rows=out;
    clearMarks();
    if(pinned){const r=rows.find(a=>a.key===pinned);if(r)locate(r);else pinned=null;}
    if(metaHover&&!rows.some(r=>r.key===metaHover))metaHover=null;
    applyPaint();
    const footer=[...document.querySelectorAll('[role="status"],span')].map(e=>first(txt(e))).find(s=>/^(ket qua tu|results from)\s+\d+/i.test(norm(s)));
    const count=footer?parse(footer.match(/\d[\d.,]*/)?.[0]):null;
    warning='Đọc '+rows.length+(count?' / '+count:'')+' dòng · '+mode+' · Chỉ tính dữ liệu đang hiển thị.';
    if(!columns.results||!columns.delivery||!columns.budget)warning+=' Thiếu cột Kết quả / Phân phối / Ngân sách.';
    const estimated=rows.filter(r=>r.message&&r.resultSource!=='column').length;
    if(estimated)warning+=' '+estimated+' dòng đối chiếu tên/chi phí mỗi kết quả.';
    const missing=rows.filter(r=>r.active===true&&(!r.message||r.n===null)).length;
    if(missing)warning+=' '+missing+' QC chưa xác định Mess.';
    if(!rows.length)warning='Chưa đọc được dòng Meta ('+mode+'). Cột: '+Object.keys(columns).join(', ')+'. Đóng Tạo chế độ xem nếu đang mở rồi Quét.';
    if(force)status='Quét '+new Date().toLocaleTimeString('vi-VN');
    const sig=JSON.stringify([rows.map(({nc,cells,...r})=>r),warning,route()]);
    if(force||sig!==lastSig){lastSig=sig;render();}
  }
  function brand(r){if(/vada/i.test(r.name))return 'VADA';if(/s24/i.test(r.name))return 'S24';if(/net nha/.test(norm(r.name)))return 'Nét Nhà';return 'Khác';}
  function target(r){return Number(cfg.targets?.[brand(r)]||cfg.target)||70000;}
  function price(r){return r.message&&r.n>0?r.spend/r.n:null;}
  function rank(r){if(r.active!==true)return 'unknown';const p=price(r);if(p!==null)return p<=target(r)?'good':p<=target(r)*1.5?'watch':'bad';if(r.message&&r.n===0&&r.spend>=target(r)*2)return 'bad';return 'unknown';}
  function tone(r){return {good:'var(--green)',watch:'var(--gold)',bad:'var(--red)',unknown:'var(--mut)'}[rank(r)];}
  function decision(r){return {good:'Đạt mục tiêu chi phí; kiểm tra chất lượng trước khi tăng',watch:'Theo dõi thêm',bad:'Kiểm tra xu hướng trước khi cân nhắc tắt',unknown:'Chưa đủ dữ liệu hoặc không phải Mess'}[rank(r)];}
  // Single ranking source for both tables, independent of the quality filter.
  function ranked(list){
    return [...list].sort((a,b)=>(Number(b.active===true)-Number(a.active===true))||
      ((price(a)??Infinity)-(price(b)??Infinity))||a.name.localeCompare(b.name)||a.key.localeCompare(b.key));
  }
  const ink=r=>({good:'#15803d',watch:'#a16207',bad:'#dc2626',unknown:'#707070'}[rank(r)]);
  function clearPaint(){
    for(const e of painted){e.removeAttribute('data-fbads-pro-tone');e.removeAttribute('data-fbads-pro-fill');e.removeAttribute('data-fbads-pro-name');}
    painted.clear();rowByElement=new WeakMap();rankLayer.replaceChildren();paintBounds=[];
    if(badgeFrame){cancelAnimationFrame(badgeFrame);badgeFrame=0;}
  }
  function rowElements(r){
    return [...new Set([r.nc,...r.cells])].filter(e=>e?.isConnected&&e!==document.body&&e!==document.documentElement);
  }
  // Meta separates pinned names from horizontally scrolling metrics.
  // Only a container shared by both panes may define the row's X clipping.
  function sharedAncestor(a,b){
    if(!a||!b)return null;
    for(let e=a;e&&e!==document.body;e=e.parentElement)if(e.contains(b))return e;
    return null;
  }
  function horizontalRowBounds(g){
    const common=sharedAncestor(g.anchor,g.metricAnchor)||sharedAncestor(g.anchor,g.headerAnchor);
    let left=Math.max(0,g.nameLeft),right=Math.min(innerWidth,g.right);
    const minimumRight=Math.min(innerWidth,Math.max(g.nameRight+20,g.right-5));
    if(common){
      for(let e=common;e&&e!==document.body;e=e.parentElement){
        const b=e.getBoundingClientRect(),s=getComputedStyle(e);
        if(b.width<40||b.height<8||b.left>g.nameLeft+5||b.right<minimumRight-8)continue;
        // A wide shared container is the full visible grid, not the frozen name pane.
        if(b.width>=g.nameRight-g.nameLeft+70){
          left=Math.max(0,Math.min(g.nameLeft,b.left));
          right=Math.min(innerWidth,Math.max(right,b.right));
          // Respect the actual clipping ancestors of the complete grid.
          for(let p=e;p&&p!==document.body;p=p.parentElement){
            const pr=p.getBoundingClientRect(),ps=getComputedStyle(p);
            if(/hidden|clip|scroll|auto/.test(ps.overflowX)){
              left=Math.max(left,pr.left);right=Math.min(right,pr.right);
            }
          }
          break;
        }
      }
    }
    // Never shrink the horizontal overlay to the frozen name pane.
    if(right<=g.nameRight+5&&g.right>g.nameRight+5){left=Math.max(0,g.nameLeft);right=Math.min(innerWidth,g.right);}
    return {left,right,common};
  }
  function rememberGeometry(r,g){
    const step=Math.max(20,Math.min(100,g.step||40));
    const samples=rowElements(r).map(e=>e.getBoundingClientRect()).filter(b=>b.height>=step*.78&&b.height<=step*1.17&&b.top<=g.baseline&&b.bottom>=g.baseline&&b.width>15);
    const tops=samples.map(b=>b.top).sort((a,b)=>a-b);
    let top=tops.length?tops[Math.floor(tops.length/2)]:g.baseline-(g.semantic?step*.5:step*.30);
    // Use a common height for every row. Clamp only at the visible table edge.
    if(Math.abs(top-g.headerBottom)<step*.4)top=g.headerBottom;
    const a=g.anchor.getBoundingClientRect();
    paintGeometry.set(r,{...g,step,top,anchorTop:a.top,anchorLeft:a.left});
  }
  function applyPaint(){
    clearPaint();
    rankNumbers=new Map(ranked(rows.filter(r=>!cfg.active||r.active===true)).map((r,i)=>[r.key,i+1]));
    queueBadges();
  }
  function queueBadges(){
    if(destroyed||badgeFrame)return;
    badgeFrame=requestAnimationFrame(()=>{badgeFrame=0;drawBadges();});
  }
  const tints={good:'rgba(34,197,94,.12)',watch:'rgba(234,179,8,.16)',bad:'rgba(239,68,68,.12)',unknown:'rgba(128,128,128,.07)'};
  function boundsFor(r){
    const g=paintGeometry.get(r);if(!g||!g.anchor?.isConnected)return null;
    if(g.node&&(!g.node.isConnected||g.node.nodeValue?.trim()!==g.anchorText))return null;
    const a=g.anchor.getBoundingClientRect();
    if(a.width<1||a.height<1)return null;
    const dy=a.top-g.anchorTop,dx=a.left-g.anchorLeft;
    // Geometry is measured again on scrolling, rather than extending a guessed
    // name cell into its neighbours. Do not let a band cover a clipped grid.
    if(Math.abs(dx)>2||Math.abs(dy)>2)return null;
    const horizontal=horizontalRowBounds(g);
    let {left,right}=horizontal,top=Math.max(0,g.headerBottom,g.top),bottom=Math.min(innerHeight,g.maxY,g.top+g.step);
    // Keep vertical clipping of the rows, but never use the pinned pane for X clipping.
    for(let e=g.anchor;e&&e!==document.body;e=e.parentElement){
      const b=e.getBoundingClientRect(),s=getComputedStyle(e);
      if(b.height>g.step*2&&/hidden|clip|scroll|auto/.test(s.overflowY)){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}
    }
    if(right-left<20||bottom-top<8)return null;
    const nameRight=Math.min(right,g.nameRight);
    if(nameRight-left<24)return null;
    const x=Math.max(0,Math.min(innerWidth-1,(Math.max(left,g.nameLeft)+nameRight)/2)),y=Math.max(0,Math.min(innerHeight-1,(top+bottom)/2));
    const hit=document.elementFromPoint(x,y);
    // Reject the panel or another unrelated overlay occupying the name cell.
    if(!hit||host.contains(hit))return null;
    return {r,left,right,top,bottom,nameRight};
  }
  function drawBadges(){
    rankLayer.replaceChildren();paintBounds=[];
    const frag=document.createDocumentFragment();
    for(const r of rows){
      const b=boundsFor(r);if(!b)continue;
      paintBounds.push(b);
    }
    paintBounds.sort((a,b)=>a.top-b.top);
    // Keep neighbouring bands exactly adjacent, without overlap or gaps.
    for(let i=0;i<paintBounds.length-1;i++){
      const a=paintBounds[i],b=paintBounds[i+1];
      if(Math.abs(a.bottom-b.top)<Math.max(4,(a.bottom-a.top)*.25))a.bottom=b.top;
    }
    for(const b of paintBounds){
      const r=b.r,n=rankNumbers.get(r.key),focus=r.key===(hoverKey||metaHover||pinned);
      if(cfg.paint||focus){
        const band=document.createElement('div');
        band.className='meta-band'+(focus?' focus':'');
        Object.assign(band.style,{left:b.left+'px',top:b.top+'px',width:(b.right-b.left)+'px',height:(b.bottom-b.top)+'px',background:cfg.paint&&cfg.paintMode==='row'?tints[rank(r)]:'transparent',borderLeft:cfg.paint?'3px solid '+ink(r):'none'});
        frag.append(band);
      }
      if(!cfg.paint||!n)continue;
      const badge=document.createElement('span'),w=n>=100?28:22;
      badge.className='meta-rank';badge.textContent=String(n);badge.style.background=ink(r);
      // Every number uses the exact same name-column boundary, independent
      // of whether the campaign name is short, long, or ellipsized.
      badge.style.width=w+'px';
      badge.style.left=Math.max(b.left+2,b.nameRight-w-6)+'px';
      badge.style.top=(b.top+(b.bottom-b.top-19)/2)+'px';
      frag.append(badge);
    }
    rankLayer.append(frag);
  }
  function rankChip(r){
    const n=rankNumbers.get(r.key);
    return n?'<span class="rank-chip" style="background:'+ink(r)+'">'+n+'</span>':'';
  }
  function updateMetaHover(r,scroll=false){
    const key=r?.key||null;
    if(metaHover===key)return;
    metaHover=key;
    for(const e of root.querySelectorAll('.ad[data-row]')){
      const selected=rows[Number(e.dataset.row)]?.key===key&&key!==null;
      e.classList.toggle('meta-hover',selected);
      if(selected&&scroll)e.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    if(r)locate(r);else if(pinned)locate(rows.find(a=>a.key===pinned));else clearMarks();
  }
  function eventRow(e,x,y){
    if(!e||host.contains(e)||!Number.isFinite(x)||!Number.isFinite(y))return null;
    return paintBounds.find(b=>x>=b.left&&x<b.right&&y>=b.top&&y<b.bottom)?.r||null;
  }
  function clearMarks(){for(const e of marks)e.classList.remove('fbads-pro-mark');marks=[];hoverKey=null;queueBadges();}
  function locate(r,scroll=false){
    clearMarks();if(!r)return;
    const current=rows.find(a=>a.key===r.key)||(r.id?rows.find(a=>a.id===r.id):null);
    if(!current||!current.nc.isConnected){status='Dòng không còn hiển thị; cuộn Meta và Quét lại';updateStatus();return;}
    hoverKey=current.key;queueBadges();
    if(scroll)(paintGeometry.get(current)?.anchor||current.nc).scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
  }
  function updateStatus(){const e=root.getElementById('status');if(e)e.textContent='● '+status;}
  function persist(){save('cfg',cfg);}
  function place(){if(Number.isFinite(cfg.x)&&Number.isFinite(cfg.y)){host.style.right='auto';host.style.bottom='auto';host.style.left=Math.max(0,Math.min(innerWidth-host.offsetWidth,cfg.x))+'px';host.style.top=Math.max(0,Math.min(innerHeight-host.offsetHeight,cfg.y))+'px';}}
  function render(){
    if(destroyed)return;
    applyPaint();
    const oldList=root.querySelector('.list'),sy=oldList?.scrollTop||0;
    const base=rows.filter(r=>!cfg.active||r.active===true), msg=base.filter(r=>r.message&&r.n!==null), n=msg.reduce((s,r)=>s+r.n,0), spent=base.reduce((s,r)=>s+r.spend,0), msgSpent=msg.reduce((s,r)=>s+r.spend,0), budgets=base.filter(r=>r.active&&r.daily&&r.budget!==null), budget=budgets.reduce((s,r)=>s+r.budget,0);
    const active=rows.filter(r=>r.active===true).length;
    const p=period(), periodText=p.split(',')[0].replace('_',' → ');
    let html='<div class="p '+(cfg.dark?'':'light')+'"><div class="head"><b>FB ADS PRO</b><span class="mut">v'+VERSION+'</span>'+(cfg.collapsed?'<b class="gold">'+(rows.length?fmt(spent)+'đ':'—')+'</b>':'')+'<span class="fill"></span><button data-act="paint" class="'+(cfg.paint?'sel':'')+'" title="Bật / tắt tô màu và số hạng Meta">▨</button><button data-act="theme" title="Sáng / tối">'+(cfg.dark?'☀':'☾')+'</button><button data-act="settings" title="Cài đặt">⚙</button><button data-act="collapse" title="Thu gọn">'+(cfg.collapsed?'+':'−')+'</button></div>';
    if(!cfg.collapsed){
      html+='<div class="body"><div class="tabs"><button data-act="main" class="'+(tab==='main'?'sel':'')+'">Tổng quan & Đánh giá</button><button data-act="detail" class="'+(tab==='detail'?'sel':'')+'">Chi tiết</button></div><div class="row"><select id="range" title="Đổi khoảng ngày trên Meta"><option value="">Khoảng Meta</option><option value="today">Hôm nay</option><option value="yesterday">Hôm qua</option><option value="3">3 ngày</option><option value="7">7 ngày</option><option value="30">30 ngày</option></select><span class="mut fill" title="'+esc(p)+'">'+esc(periodText)+'</span><span class="green">'+active+' chạy</span><button data-act="active" class="'+(cfg.active?'sel':'')+'">'+(cfg.active?'Đang chạy':'Tất cả')+'</button></div>';
      if(tab==='main'){
        html+='<div class="kpi"><div><label>TỔNG ĐÃ TIÊU</label><div class="big gold">'+(rows.length?fmt(spent)+'đ':'—')+'</div><span class="mut">Mess </span><span class="mid">'+(msg.length?fmt(n)+(base.some(r=>r.active===true&&(!r.message||r.n===null))?'*':''):'—')+'</span></div><div><label>NGÂN SÁCH/NGÀY</label><div class="big green">'+(budgets.length?fmt(budget)+'đ':'—')+'</div><span class="mut">đ/Mess </span><span class="mid">'+(n?fmt(msgSpent/n):'—')+'</span></div></div><div class="row"><span class="mut">Mục tiêu/Mess</span><input id="target" type="number" min="1" style="width:100px" value="'+esc(cfg.target)+'"><span class="fill"></span><button data-act="filter:all">Tất cả</button></div><div class="bar">';
        for(const [k,label,c] of [['good','Đạt','green'],['watch','Theo dõi','gold'],['bad','Xem xét tắt','red'],['unknown','Thiếu DL','mut']])html+='<button data-act="filter:'+k+'" class="'+c+' '+(filter===k?'sel':'')+'"><strong>'+base.filter(r=>rank(r)===k).length+'</strong> '+label+'</button>';
        html+='</div><div class="th"><span>CHIẾN DỊCH</span><span class="num">Đã tiêu</span><span class="num">Mess</span><span class="num">đ/Mess ↑</span><span></span></div><div class="list">';
        const shown=ranked(base).filter(r=>filter==='all'||rank(r)===filter);
        for(const r of shown){const i=rows.indexOf(r);html+='<div tabindex="0" role="button" class="ad '+(pinned===r.key?'pinned':'')+' '+(metaHover===r.key?'meta-hover':'')+'" data-row="'+i+'" style="--tone:'+tone(r)+'"><span class="name" title="'+esc(r.name)+'">'+rankChip(r)+'<span class="name-text">'+esc(r.name)+'</span></span><span class="num gold">'+fmt(r.spend)+'</span><span class="num">'+(r.message?fmt(r.n):'—')+'</span><span class="num cost">'+fmt(price(r))+'</span><span>'+(expanded===r.key?'⌃':'⌄')+'</span></div>';
          if(expanded===r.key)html+='<div class="detail"><b>'+esc(r.name)+'</b><div class="detailgrid"><span>Ngân sách: '+fmt(r.budget)+(r.daily?'đ/ngày':'')+'</span><span>Tần suất: '+dec(r.frequency)+'</span><span>CTR link: '+dec(r.ctr)+(r.ctr===null?'':'%')+'</span><span>CPC link: '+fmt(r.cpc)+'</span><span>CPM: '+fmt(r.cpm)+'</span><span>Tiếp cận: '+fmt(r.reach)+'</span><span>Nguồn Mess: '+esc(r.resultSource==='column'?'Cột kết quả':r.resultSource||'—')+'</span><span>Giá/kết quả Meta: '+fmt(r.cost)+'</span></div><div>Hôm nay / 3 ngày / 7 ngày: đổi khoảng Meta để xem</div><b style="color:'+tone(r)+'">'+esc(decision(r))+'</b></div>';
        }html+='</div>';
      }else{
        html+='<div class="th dt"><span>CHIẾN DỊCH</span><span class="num">Freq</span><span class="num">CTR%</span><span class="num">CPC</span><span class="num">CPM</span></div><div class="list">';
        for(const r of ranked(base)){const i=rows.indexOf(r);html+='<div tabindex="0" role="button" data-row="'+i+'" class="ad dt '+(metaHover===r.key?'meta-hover':'')+'" style="--tone:'+tone(r)+'"><span class="name" title="'+esc(r.name)+'">'+rankChip(r)+'<span class="name-text">'+esc(r.name)+'</span></span><span class="num">'+dec(r.frequency)+'</span><span class="num">'+dec(r.ctr)+'</span><span class="num">'+fmt(r.cpc)+'</span><span class="num">'+fmt(r.cpm)+'</span></div>';}html+='</div>';
      }
      html+='<div class="row"><button data-act="paintmode" title="Đổi kiểu tô màu Meta" class="'+(cfg.paint?'sel':'')+'">'+(cfg.paintMode==='row'?'Tô cả hàng':'Số & viền')+'</button><span class="mut fill">'+(cfg.paint?'Màu Meta đang bật':'Màu Meta đã tắt')+' · # theo đ/Mess</span></div><div class="warn">'+esc(warning)+'</div>';
      if(settings){const d=settingsDraft||cfg;html+='<div class="settings"><b>Cài đặt</b><label>Google Apps Script Web App URL<input id="endpoint" value="'+esc(d.endpoint||'')+'" placeholder="https://script.google.com/macros/s/.../exec"></label><label>Khóa đồng bộ riêng (chỉ lưu trong Tampermonkey)<input id="secret" type="password" value="'+esc(d.secret||'')+'"></label><div class="row"><button data-act="setup">Sao chép mã Apps Script</button><button data-act="copy">Sao chép TSV</button></div><span class="mut">Sheet: Extensions → Apps Script, dán mã, đặt Script property FBADS_SECRET, triển khai Web App chạy dưới tài khoản chủ Sheet. URL phải là /exec.</span>';
        for(const b of ['VADA','S24','Nét Nhà','Khác'])html+='<label>Mục tiêu '+b+' (đ, để trống dùng chung)<input type="number" min="1" data-brand="'+esc(b)+'" value="'+esc(d.targets?.[b]||'')+'"></label>';
        html+='<label style="display:flex;align-items:center"><input id="auto" type="checkbox" style="width:auto" '+(d.auto?'checked':'')+'> Tự quét bảng khi thay đổi</label><button data-act="save">Lưu cài đặt</button></div>';
      }
      html+='</div><div class="foot"><button data-act="scan">↻ Quét</button><button class="sheet fill" data-act="sync" '+(busy?'disabled':'')+'>Cập nhật Sheet</button><button data-act="load" '+(busy?'disabled':'')+'>↻ LOAD</button></div><div class="status" id="status">● '+esc(status)+'</div>';
    }
    panel.innerHTML=html+'</div>';const list=root.querySelector('.list');if(list)list.scrollTop=sy;place();
  }
  function changeRange(v){if(!v)return;const end=new Date(), start=new Date(end);if(v==='yesterday'){start.setDate(start.getDate()-1);end.setDate(end.getDate()-1);}else if(/^\d+$/.test(v))start.setDate(start.getDate()-Number(v)+1);
    const d=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
    const u=new URL(location.href), val=d(start)+'_'+d(end)+',custom';u.searchParams.set('date',val);u.searchParams.set('insights_date',val);location.assign(u.href);
  }
  function payload(){return {account:new URL(location.href).searchParams.get('act')||'',level:location.pathname.split('/').pop(),period:period(),capturedAt:new Date().toISOString(),partial:true,rows:rows.map(({nc,cells,...r})=>({id:r.id,name:r.name,brand:brand(r),active:r.active,delivery:r.delivery,spend:r.spend,results:r.n,message:r.message,budget:r.budget,daily:r.daily,cost:price(r),frequency:r.frequency,ctr:r.ctr,cpc:r.cpc,cpm:r.cpm,reach:r.reach,impressions:r.impressions}))};}
  function copyTSV(){const p=payload(), keys=['id','name','brand','active','spend','results','message','budget','daily','cost','frequency','ctr','cpc','cpm','reach','impressions'];const safe=v=>{let s=String(v??'').replace(/[\t\r\n]/g,' ');return /^[=+@-]/.test(s)?"'"+s:s;};GM_setClipboard([['account','level','period','capturedAt',...keys].join('\t'),...p.rows.map(r=>[p.account,p.level,p.period,p.capturedAt,...keys.map(k=>r[k])].map(safe).join('\t'))].join('\n'),'text');status='Đã sao chép TSV của các dòng đang đọc';updateStatus();}
  const APPS_SCRIPT=[
    'function doPost(e) {',
    '  const out = x => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);',
    '  const lock = LockService.getScriptLock();',
    '  try {',
    '    const p = JSON.parse(e.postData.contents);',
    '    const secret = PropertiesService.getScriptProperties().getProperty("FBADS_SECRET");',
    '    if (!secret || p.secret !== secret) return out({ok:false,error:"Unauthorized"});',
    '    if (!Array.isArray(p.rows) || p.rows.length > 2000) return out({ok:false,error:"Invalid rows"});',
    '    lock.waitLock(20000);',
    '    const ss = SpreadsheetApp.getActiveSpreadsheet();',
    '    const fields = ["id","name","brand","active","delivery","spend","results","message","budget","daily","cost","frequency","ctr","cpc","cpm","reach","impressions"];',
    '    const headers = ["key","account","level","period","capturedAt","partial"].concat(fields);',
    '    const safe = v => typeof v === "string" && /^[=+@-]/.test(v) ? "\\u0027"+v : v == null ? "" : v;',
    '    const sheet = ss.getSheetByName("CHIEN_DICH") || ss.insertSheet("CHIEN_DICH");',
    '    const history = ss.getSheetByName("LICH_SU") || ss.insertSheet("LICH_SU");',
    '    [sheet,history].forEach(s => {if(!s.getLastRow())s.appendRow(headers);});',
    '    const map = new Map();',
    '    if(sheet.getLastRow()>1)sheet.getRange(2,1,sheet.getLastRow()-1,1).getDisplayValues().forEach((v,i)=>map.set(v[0],i+2));',
    '    const counts={}; let skipped=0; const hist=[];',
    '    p.rows.forEach(r=>{counts[r.name]=(counts[r.name]||0)+1;});',
    '    p.rows.forEach(r=>{',
    '      if(!r.id && counts[r.name]>1){skipped++;return;}',
    '      const key=JSON.stringify([p.account,p.level,p.period,r.id||r.name]);',
    '      const row=[key,p.account,p.level,p.period,p.capturedAt,true].concat(fields.map(f=>r[f])).map(safe);',
    '      if(map.has(key))sheet.getRange(map.get(key),1,1,headers.length).setValues([row]);',
    '      else {sheet.appendRow(row);map.set(key,sheet.getLastRow());}',
    '      hist.push(row);',
    '    });',
    '    if(hist.length)history.getRange(history.getLastRow()+1,1,hist.length,headers.length).setValues(hist);',
    '    return out({ok:true,count:hist.length,skipped:skipped});',
    '  } catch(err){return out({ok:false,error:String(err)});} finally {if(lock.hasLock())lock.releaseLock();}',
    '}'
  ].join('\n');
  function sync(){
    if(busy)return;if(!rows.length){status='Không có dữ liệu để gửi';updateStatus();return;}
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(cfg.endpoint||'')||!cfg.secret){settings=true;settingsDraft={...cfg,targets:{...cfg.targets}};status='Cần cấu hình URL Web App và khóa riêng';render();return;}
    busy=true;status='Đang gửi các dòng đang đọc...';render();
    const finish=s=>{busy=false;status=s;render();};
    GM_xmlhttpRequest({method:'POST',url:cfg.endpoint,headers:{'Content-Type':'application/json'},data:JSON.stringify({...payload(),secret:cfg.secret}),timeout:30000,onload:r=>{try{const x=JSON.parse(r.responseText);finish(x.ok?'Đã cập nhật '+x.count+' dòng; bỏ qua '+(x.skipped||0)+' trùng tên, không ID':'Sheet: '+(x.error||'Lỗi'));}catch{finish('Sheet trả về dữ liệu không hợp lệ');}},onerror:()=>finish('Không kết nối được Sheet'),ontimeout:()=>finish('Sheet quá thời gian')});
  }
  function hotload(){if(busy)return;busy=true;status='Đang tải GitHub...';render();
    GM_xmlhttpRequest({method:'GET',url:RAW+'?_='+Date.now(),headers:{'Cache-Control':'no-store, no-cache','Pragma':'no-cache'},nocache:true,timeout:20000,onload:r=>{try{if(r.status!==200||!r.responseText.includes('@name         FB ADS PRO'))throw Error('Raw không hợp lệ');const run=new Function('GM_getValue','GM_setValue','GM_xmlhttpRequest','GM_setClipboard',r.responseText);run(GM_getValue,GM_setValue,GM_xmlhttpRequest,GM_setClipboard); }catch(e){busy=false;status='LOAD lỗi: '+e.message;render();}},onerror:()=>{busy=false;status='LOAD lỗi kết nối';render();},ontimeout:()=>{busy=false;status='LOAD quá thời gian';render();}});
  }
  on(root,'click',e=>{
    const ad=e.target.closest('[data-row]');if(ad){const r=rows[Number(ad.dataset.row)];if(!r)return;if(pinned===r.key){pinned=null;clearMarks();}else{pinned=r.key;locate(r,true);}expanded=expanded===r.key?'':r.key;render();return;}
    const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
    if(a==='paint'){cfg.paint=!cfg.paint;persist();render();}
    else if(a==='paintmode'){cfg.paintMode=cfg.paintMode==='row'?'minimal':'row';cfg.paint=true;persist();render();}
    else if(a==='theme'){cfg.dark=!cfg.dark;persist();render();}
    else if(a==='collapse'){cfg.collapsed=!cfg.collapsed;persist();if(cfg.collapsed){pinned=null;clearMarks();}render();}
    else if(a==='settings'){cfg.collapsed=false;settings=!settings;settingsDraft=settings?{...cfg,targets:{...cfg.targets}}:null;render();}
    else if(a==='main'||a==='detail'){tab=a;render();}
    else if(a==='active'){cfg.active=!cfg.active;persist();render();}
    else if(a.startsWith('filter:')){const k=a.split(':')[1];filter=filter===k?'all':k;render();}
    else if(a==='scan')scan(true);
    else if(a==='sync')sync();
    else if(a==='copy')copyTSV();
    else if(a==='setup'){GM_setClipboard(APPS_SCRIPT,'text');status='Đã sao chép mã Apps Script';updateStatus();}
    else if(a==='save'){if(settingsDraft){cfg={...cfg,...settingsDraft};persist();}settings=false;settingsDraft=null;status='Đã lưu cấu hình';render();}
    else if(a==='load')hotload();
  });
  on(root,'input',e=>{const t=e.target;if(t.id==='target'){const v=Number(t.value);if(v>0){cfg.target=v;persist();}}if(settingsDraft){if(t.id==='endpoint'||t.id==='secret')settingsDraft[t.id]=t.value.trim();if(t.id==='auto')settingsDraft.auto=t.checked;if(t.dataset.brand)settingsDraft.targets[t.dataset.brand]=Number(t.value)||0;}});
  on(root,'change',e=>{if(e.target.id==='target')render();if(e.target.id==='range')changeRange(e.target.value);});
  on(root,'pointerover',e=>{const ad=e.target.closest('[data-row]');if(ad&&!ad.contains(e.relatedTarget))locate(rows[Number(ad.dataset.row)]);});
  on(document,'pointermove',e=>{
    if(host.contains(e.target))return;
    const r=eventRow(e.target,e.clientX,e.clientY);
    if(r)updateMetaHover(r,true);else if(metaHover)updateMetaHover(null);
  },{passive:true});
  on(document,'pointerout',e=>{if(!e.relatedTarget&&metaHover)updateMetaHover(null);});
  on(document,'scroll',e=>{
    if(host.contains(e.target))return;
    rankLayer.replaceChildren();paintBounds=[];
    clearTimeout(scrollScan);
    scrollScan=setTimeout(()=>{if(!destroyed)scan(false);},160);
  },{capture:true,passive:true});
  on(root,'pointerout',e=>{const ad=e.target.closest('[data-row]');if(ad&&!ad.contains(e.relatedTarget)){if(pinned)locate(rows.find(r=>r.key===pinned));else clearMarks();}});
  on(root,'keydown',e=>{const ad=e.target.closest('[data-row]');if(ad&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ad.click();}if(e.key==='Escape'){pinned=null;clearMarks();render();}});
  on(root,'pointerdown',e=>{if(!e.target.closest('.head')||e.target.closest('button')||e.button!==0)return;const r=host.getBoundingClientRect();drag={dx:e.clientX-r.left,dy:e.clientY-r.top};e.preventDefault();});
  on(window,'pointermove',e=>{if(!drag)return;cfg.x=Math.max(0,Math.min(innerWidth-host.offsetWidth,e.clientX-drag.dx));cfg.y=Math.max(0,Math.min(innerHeight-host.offsetHeight,e.clientY-drag.dy));place();});
  on(window,'pointerup',()=>{if(drag){drag=null;persist();}});
  on(window,'resize',()=>{place();clearTimeout(scrollScan);scrollScan=setTimeout(()=>scan(false),160);});
  let scheduled=0;
  function schedule(){if(destroyed||!cfg.auto||settings||root.activeElement?.matches('input,select')||drag)return;clearTimeout(scheduled);scheduled=setTimeout(()=>scan(false),450);}
  observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  timer=setInterval(()=>{if(!settings&&!drag&&!root.activeElement?.matches('input,select')&&(cfg.auto||route()!==lastRoute))scan(false);},3500);
  scope[KEY]={destroy(){destroyed=true;abort.abort();observer?.disconnect();clearInterval(timer);clearTimeout(scheduled);clearTimeout(scrollScan);clearMarks();clearPaint();markStyle.remove();host.remove();if(scope[KEY]===this)delete scope[KEY];}};
  render();scan(true);
})();
