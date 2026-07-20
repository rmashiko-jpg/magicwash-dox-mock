/* =========================================================================
   MAGIC WASH doX 経営管理システム ― App logic & charts
   ========================================================================= */
const LAST = MONTHS.length-1, PREV = LAST-1;
const PAL = ["--s1","--s2","--s3","--s4","--s5","--s6","--s7"].map(v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim());
const cvar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ---------- formatters ---------- */
const yen = n => "¥"+Math.round(n).toLocaleString("ja-JP");
const man = n => (n/10000);
const manStr = n => (n/10000).toLocaleString("ja-JP",{maximumFractionDigits:0});
const pct = (n,d=1) => (n*100).toFixed(d)+"%";
const num = n => Math.round(n).toLocaleString("ja-JP");
const signPct = n => (n>=0?"+":"")+(n*100).toFixed(1)+"%";

/* ---------- icons ---------- */
const IC = {
  dash:'<path d="M3 13h8V3H3zM13 21h8V3h-8zM3 21h8v-6H3z"/>',
  pl:'<path d="M3 3v18h18"/><path d="M7 14l3-4 3 3 4-6"/>',
  input:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  box:'<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  tag:'<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7" cy="7" r="1.5"/>',
  users:'<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/>',
  chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
  yen:'<path d="M12 3l4 7h-3v2h3v2h-3v5h-2v-5H8v-2h3v-2H8l4-7z"/>',
  bank:'<path d="M3 21h18M4 10h16M5 10V21M19 10V21M9 10V21M15 10V21M12 3l8 5H4z"/>',
  map:'<path d="M9 3L3 6v15l6-3 6 3 6-3V3l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/>',
  bell:'<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>',
  car:'<path d="M5 13l1.5-4.5A2 2 0 018.4 7h7.2a2 2 0 011.9 1.5L19 13M5 13h14v4H5zM7 17v2M17 17v2"/><circle cx="7.5" cy="15" r="0"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  alert:'<path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L14.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  trend:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  filter:'<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
};
const icon = (k,cls="")=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const iconFill = k=>`<svg viewBox="0 0 24 24" fill="currentColor">${IC[k]}</svg>`;

/* ---------- tooltip ---------- */
const tip = document.createElement("div"); tip.className="tip"; document.body.appendChild(tip);
function bindTips(root){
  root.querySelectorAll("[data-tip]").forEach(el=>{
    el.addEventListener("mousemove",e=>{ tip.innerHTML=el.getAttribute("data-tip");
      tip.style.opacity="1"; tip.style.left=(e.clientX+14)+"px"; tip.style.top=(e.clientY-10)+"px"; });
    el.addEventListener("mouseleave",()=>tip.style.opacity="0");
  });
}

/* ---------- chart: grouped/stacked bar ---------- */
function stackedBars(data, {w=560,h=240,pad=34,fmt=yen, series, labels, axisFmt=manStr}){
  const gap=14, n=data.length, bw=(w-pad-8)/n-gap;
  const max=Math.max(...data.map(d=>d.reduce((a,b)=>a+b,0)))*1.12;
  const y=v=>h-pad-(v/max)*(h-pad-14);
  let bars="",axis="",grid="";
  for(let g=0;g<4;g++){ const gv=max*g/3, yy=y(gv);
    grid+=`<line x1="${pad}" x2="${w-4}" y1="${yy}" y2="${yy}" stroke="${cvar('--line')}"/>`;
    grid+=`<text x="${pad-6}" y="${yy+3}" text-anchor="end" font-size="9.5" fill="${cvar('--ink-3')}">${axisFmt(gv)}</text>`; }
  data.forEach((d,i)=>{
    const x=pad+8+i*(bw+gap); let acc=0;
    const tot=d.reduce((a,b)=>a+b,0);
    d.forEach((v,si)=>{
      const yTop=y(acc+v), hh=Math.max(y(acc)-y(acc+v),0);
      bars+=`<rect class="chart-bar" x="${x}" y="${yTop}" width="${bw}" height="${Math.max(hh-2,0)}" rx="3"
        fill="${PAL[si]}" data-tip="<b>${labels[i]}</b><br>${series[si]}: <b>${fmt(v)}</b>"/>`;
      acc+=v;
    });
    bars+=`<text x="${x+bw/2}" y="${y(tot)-6}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${cvar('--ink-2')}">${axisFmt(tot)}</text>`;
    axis+=`<text x="${x+bw/2}" y="${h-pad+15}" text-anchor="middle" font-size="10.5" fill="${cvar('--ink-2')}">${labels[i]}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%">${grid}${bars}${axis}</svg>`;
}

/* ---------- chart: multi-line ---------- */
function lineChart(seriesArr, labels, {w=560,h=240,pad=36,fmt=yen, names, colors, axisFmt=manStr}){
  const max=Math.max(...seriesArr.flat())*1.1, min=0;
  const x=i=>pad+i*((w-pad-10)/(labels.length-1));
  const y=v=>h-pad-((v-min)/(max-min))*(h-pad-14);
  let grid="",lines="",dots="";
  for(let g=0;g<4;g++){ const gv=max*g/3, yy=y(gv);
    grid+=`<line x1="${pad}" x2="${w-4}" y1="${yy}" y2="${yy}" stroke="${cvar('--line')}"/>`;
    grid+=`<text x="${pad-6}" y="${yy+3}" text-anchor="end" font-size="9.5" fill="${cvar('--ink-3')}">${axisFmt(gv)}</text>`; }
  labels.forEach((l,i)=>grid+=`<text x="${x(i)}" y="${h-pad+15}" text-anchor="middle" font-size="10.5" fill="${cvar('--ink-2')}">${l}</text>`);
  seriesArr.forEach((s,si)=>{
    const col=colors[si];
    const d=s.map((v,i)=>`${i?'L':'M'}${x(i)},${y(v)}`).join(" ");
    lines+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.forEach((v,i)=>dots+=`<circle class="chart-dot" cx="${x(i)}" cy="${y(v)}" r="4.5" fill="#fff" stroke="${col}" stroke-width="2"
      data-tip="<b>${names[si]} / ${labels[i]}</b><br>${fmt(v)}"/>`);
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%">${grid}${lines}${dots}</svg>`;
}

/* ---------- chart: horizontal bars (ranking) ---------- */
function hBars(rows, {fmt=yen, w=560, colorByStatus=false}){
  const max=Math.max(...rows.map(r=>r.v));
  return `<div style="display:flex;flex-direction:column;gap:11px">`+rows.map((r,i)=>{
    const col = colorByStatus ? cvar(r.status==='crit'?'--crit':r.status==='warn'?'--warn':'--good')
                              : PAL[i%PAL.length];
    return `<div class="flex" style="gap:12px">
      <div style="width:74px;font-size:12.5px;font-weight:700;color:var(--ink-2)">${r.name}</div>
      <div class="bar" style="flex:1;height:12px" data-tip="<b>${r.name}</b><br>${fmt(r.v)}">
        <span style="width:${(r.v/max*100).toFixed(1)}%;background:${col}"></span></div>
      <div class="tnum" style="width:88px;text-align:right;font-size:12.5px;font-weight:700">${fmt(r.v)}</div>
    </div>`;}).join("")+`</div>`;
}

/* ---------- chart: donut ---------- */
function donut(items, {size=176,fmt=num}){
  const total=items.reduce((a,b)=>a+b.v,0), r=size/2, ir=r*0.62; let a0=-Math.PI/2, seg="";
  items.forEach((it,i)=>{
    const a1=a0+it.v/total*Math.PI*2;
    const x0=r+r*Math.cos(a0), y0=r+r*Math.sin(a0), x1=r+r*Math.cos(a1), y1=r+r*Math.sin(a1);
    const xi0=r+ir*Math.cos(a1), yi0=r+ir*Math.sin(a1), xi1=r+ir*Math.cos(a0), yi1=r+ir*Math.sin(a0);
    const large=a1-a0>Math.PI?1:0;
    seg+=`<path d="M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} L${xi0},${yi0} A${ir},${ir} 0 ${large} 0 ${xi1},${yi1} Z"
      fill="${PAL[i%PAL.length]}" data-tip="<b>${it.name}</b><br>${fmt(it.v)}（${pct(it.v/total,0)}）"/>`;
    a0=a1;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${seg}
    <text x="${r}" y="${r-4}" text-anchor="middle" font-size="12" fill="${cvar('--ink-3')}">合計</text>
    <text x="${r}" y="${r+16}" text-anchor="middle" font-size="18" font-weight="800" fill="${cvar('--ink')}">${num(total)}</text></svg>`;
}

/* ---------- sparkline ---------- */
function spark(vals,{w=72,h=26,col}){
  const max=Math.max(...vals),min=Math.min(...vals);
  const x=i=>i*(w/(vals.length-1)), y=v=>h-2-((v-min)/((max-min)||1))*(h-4);
  const d=vals.map((v,i)=>`${i?'L':'M'}${x(i)},${y(v)}`).join(" ");
  return `<svg width="${w}" height="${h}"><path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x(vals.length-1)}" cy="${y(vals[vals.length-1])}" r="2.6" fill="${col}"/></svg>`;
}

const legend = (names)=>`<div class="legend">`+names.map((n,i)=>`<span><i style="background:${PAL[i]}"></i>${n}</span>`).join("")+`</div>`;

/* =========================================================================
   VIEWS
   ========================================================================= */
const V = {};

/* ---- 1. 経営ダッシュボード ---- */
V.dashboard = ()=>{
  const totNow = STORES.reduce((s,st)=>s+storeTotal(st.id,LAST),0);
  const totPrev= STORES.reduce((s,st)=>s+storeTotal(st.id,PREV),0);
  const opNow  = STORES.reduce((s,st)=>s+plOf(st.id,LAST).op,0);
  const carsNow= STORES.reduce((s,st)=>s+MONTHLY[st.id].washCars[LAST],0);
  const newNow = STORES.reduce((s,st)=>s+MONTHLY[st.id].newC[LAST],0);
  const grossNow=STORES.reduce((s,st)=>s+plOf(st.id,LAST).gross,0);
  const kpis=[
    {lab:"全店 総売上",ic:"yen",c:"--s1",val:"¥"+manStr(totNow),u:"万",d:(totNow-totPrev)/totPrev,sp:allStoresTotalSeries()},
    {lab:"全店 営業利益",ic:"trend",c:"--s2",val:"¥"+manStr(opNow),u:"万",d:0.084,sp:MONTHS.map((_,mi)=>STORES.reduce((s,st)=>s+plOf(st.id,mi).op,0))},
    {lab:"荒利率（全店平均）",ic:"pl",c:"--s5",val:pct(grossNow/totNow,1),u:"",d:0.021,sp:MONTHS.map((_,mi)=>{const t=STORES.reduce((s,st)=>s+storeTotal(st.id,mi),0);const g=STORES.reduce((s,st)=>s+plOf(st.id,mi).gross,0);return g/t;})},
    {lab:"新規顧客数",ic:"users",c:"--s7",val:num(newNow),u:"人",d:0.12,sp:MONTHS.map((_,mi)=>STORES.reduce((s,st)=>s+MONTHLY[st.id].newC[mi],0))},
  ];
  const kpiHtml = kpis.map(k=>{
    const up=k.d>=0;
    return `<div class="kpi">
      <div class="lab"><span class="ic" style="background:${cvar(k.c)}1a;color:${cvar(k.c)}">${icon(k.ic)}</span>${k.lab}</div>
      <div class="val tnum">${k.val}<small>${k.u}</small></div>
      ${k.d!==0?`<div class="delta ${up?'up':'down'}">${up?'▲':'▼'} ${signPct(k.d)} <span style="color:var(--ink-3);font-weight:600">前月比</span></div>`:'<div class="delta" style="color:var(--ink-3)">前月比 ―</div>'}
      <div class="spark">${spark(k.sp,{col:cvar(k.c)})}</div></div>`;
  }).join("");

  // 全店 売上構成（洗車 / コーティング）by store, last month
  const barData = STORES.map(s=>[MONTHLY[s.id].wash[LAST],MONTHLY[s.id].coat[LAST]]);
  const barChart = stackedBars(barData,{series:["洗車売上","コーティング売上"],labels:STORES.map(s=>s.name),w:600,h:260});

  // 売上推移（上位4店 line）
  const top4=[...STORES].sort((a,b)=>storeTotal(b.id,LAST)-storeTotal(a.id,LAST)).slice(0,4);
  const lineData=top4.map(s=>MONTHS.map((_,mi)=>storeTotal(s.id,mi)));
  const lc=lineChart(lineData,MONTHS,{names:top4.map(s=>s.name),colors:top4.map((_,i)=>PAL[i]),w:600,h:260});

  // ランキング（営業利益率で色分け）
  const rankRows=[...STORES].map(s=>{const pl=plOf(s.id,LAST);return{name:s.name,v:pl.sales,
    status: pl.pass?'good':(pl.near?'warn':'crit')};}).sort((a,b)=>b.v-a.v);

  const alertsTop = ALERTS.slice(0,7).map(a=>`
    <div class="alert ${a.level==='critical'?'critical':'warning'}">
      <span class="ai">${icon(a.type==='在庫'?'box':a.type==='入金'?'bank':'alert')}</span>
      <div class="txt"><b>${a.store}</b> <span class="tag-type">${a.type}</span><small>${a.msg}</small></div>
      <button class="btn sm">${a.action}</button></div>`).join("");

  return `
  <div class="note">${icon('drop')}<div><b>doXダッシュボード：</b>各店がスマホで入力した月報が即時集約され、全7店舗の売上・利益・在庫・アラートを本部がリアルタイムで把握できます。従来のLINE報告→手入力・集計の手間をゼロにします。</div></div>
  <div class="grid g4">${kpiHtml}</div>

  <div class="split" style="margin-top:16px">
    <div class="card">
      <div class="card-head"><div><h3>店舗別 売上構成（${MONTHS[LAST]}）</h3><div class="desc">洗車売上とコーティング売上の内訳</div></div></div>
      ${barChart}${legend(["洗車売上","コーティング売上"])}
    </div>
    <div class="card">
      <div class="card-head"><div><h3>要対応アラート</h3><div class="desc">在庫・収支・入金の自動検知</div></div><span class="chip crit">${ALERTS.filter(a=>a.level==='critical').length} 件 緊急</span></div>
      <div class="alerts" style="margin:-4px -6px 0">${alertsTop}</div>
    </div>
  </div>

  <div class="split" style="margin-top:16px">
    <div class="card">
      <div class="card-head"><div><h3>売上推移（上位4店）</h3><div class="desc">${MONTHS[0]}〜${MONTHS[LAST]}・月次総売上</div></div></div>
      ${lc}${legend(top4.map(s=>s.name))}
    </div>
    <div class="card">
      <div class="card-head"><div><h3>店舗ランキング（総売上）</h3><div class="desc">色＝営業利益率の基準判定</div></div></div>
      ${hBars(rankRows,{colorByStatus:true})}
      <div class="legend"><span><i style="background:var(--good)"></i>基準クリア</span><span><i style="background:var(--warn)"></i>要注意</span><span><i style="background:var(--crit)"></i>基準未達</span></div>
    </div>
  </div>`;
};

/* ---- 2. 店舗別収支（PL） ---- */
V.pl = ()=>{
  const rows=STORES.map(s=>{const pl=plOf(s.id,LAST);return{s,pl};});
  const tot=rows.reduce((a,{pl})=>({sales:a.sales+pl.sales,cogs:a.cogs+pl.cogs,labor:a.labor+pl.labor,other:a.other+pl.other,gross:a.gross+pl.gross,op:a.op+pl.op}),{sales:0,cogs:0,labor:0,other:0,gross:0,op:0});
  const tbody=rows.map(({s,pl})=>{
    const st=pl.pass?'good':(pl.near?'warn':'crit');
    const stTxt=pl.pass?'クリア':(pl.near?'要注意':'未達');
    return `<tr>
      <td><span class="store-tag"><span class="dot ${st}"></span>${s.name}</span></td>
      <td class="tnum">${yen(pl.sales)}</td>
      <td class="tnum">${yen(pl.cogs)}</td>
      <td class="tnum">${yen(pl.labor)}</td>
      <td class="tnum">${yen(pl.other)}</td>
      <td class="tnum" style="font-weight:700">${yen(pl.gross)}<div class="mini">${pct(pl.grossRate,0)}</div></td>
      <td class="tnum" style="font-weight:800;color:${cvar(pl.op>=0?'--good-ink':'--crit')}">${yen(pl.op)}</td>
      <td class="tnum">${pct(pl.opRate,1)}</td>
      <td>${pct(pl.target,0)}</td>
      <td><span class="chip ${st}">${stTxt}</span></td></tr>`;
  }).join("");
  const opRateTot=tot.op/tot.sales;
  return `
  <div class="note">${icon('pl')}<div><b>収支の見える化：</b>これまでブラックボックスだった各店の<b>原価・人件費・営業利益</b>を可視化。本部が設定した<b>合格ライン（基準利益率）</b>に対する達成状況を自動判定し、未達店を早期に発見できます。</div></div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="lab">全店 総売上（${MONTHS[LAST]}）</div><div class="val tnum">${yen(tot.sales)}</div></div>
    <div class="kpi"><div class="lab">全店 荒利</div><div class="val tnum">${yen(tot.gross)}</div><div class="delta up">${pct(tot.gross/tot.sales,1)}</div></div>
    <div class="kpi"><div class="lab">全店 営業利益</div><div class="val tnum" style="color:var(--good-ink)">${yen(tot.op)}</div><div class="delta up">${pct(opRateTot,1)}</div></div>
    <div class="kpi"><div class="lab">基準未達 店舗</div><div class="val tnum" style="color:var(--crit)">${rows.filter(r=>!r.pl.pass).length}<small>店</small></div><div class="delta down">要改善</div></div>
  </div>
  <div class="card pad0"><div class="t-wrap"><table>
    <thead><tr><th>店舗</th><th>売上</th><th>原価</th><th>人件費</th><th>その他経費</th><th>荒利</th><th>営業利益</th><th>利益率</th><th>基準</th><th>判定</th></tr></thead>
    <tbody>${tbody}</tbody>
    <tfoot><tr><td>全店合計</td><td class="tnum">${yen(tot.sales)}</td><td class="tnum">${yen(tot.cogs)}</td><td class="tnum">${yen(tot.labor)}</td><td class="tnum">${yen(tot.other)}</td><td class="tnum">${yen(tot.gross)}</td><td class="tnum">${yen(tot.op)}</td><td class="tnum">${pct(opRateTot,1)}</td><td>―</td><td></td></tr></tfoot>
  </table></div></div>
  <div class="section-title">店舗別 営業利益の推移（月次）</div>
  <div class="card">${lineChart(STORES.slice(0,4).map(s=>MONTHS.map((_,mi)=>plOf(s.id,mi).op)),MONTHS,{names:STORES.slice(0,4).map(s=>s.name),colors:STORES.slice(0,4).map((_,i)=>PAL[i]),w:900,h:240})}${legend(STORES.slice(0,4).map(s=>s.name))}</div>`;
};

/* ---- 3. 月次実績入力（スマホ最適化） ---- */
V.input = ()=>{
  const f=(l,v,u,req)=>`<div class="field"><label>${l}${req?' <span class="req">*</span>':''}</label><div class="unit" data-u="${u||''}"><input value="${v}" ${u?'style="padding-right:38px"':''}></div></div>`;
  return `
  <div class="note">${icon('input')}<div><b>月報のデジタル化（脱LINE報告）：</b>各店オーナーがスマホで入力するだけ。<b>総売上・利益は自動計算</b>、前月値をプレースホルダ表示、未入力は警告。送信すると本部ダッシュボードへ即時反映され、手入力・集計が不要になります。</div></div>
  <div class="split">
    <div>
      <div class="phone">
        <div class="pbar"><i></i></div>
        <div class="pbody">
          <div class="phead"><span class="lg">${icon('drop')}</span><div><b>月次実績レポート</b><br><small>横須賀店 / 2026年 7月度</small></div></div>
          <div class="form-sec">売上</div>
          <div class="form-grid">
            ${f('洗車売上','1,480,000','円',1)}
            ${f('コーティング売上','1,920,000','円',1)}
          </div>
          <div class="field" style="margin-top:11px"><label>総売上（自動計算）</label>
            <div class="unit" data-u="円"><input value="3,400,000" readonly style="background:#eef7ee;font-weight:700;color:var(--good-ink);padding-right:38px"></div></div>
          <div class="form-sec">施工台数</div>
          <div class="form-grid">
            ${f('洗車台数','470','台',1)}
            ${f('AQUA 施工','43','台')}
            ${f('MG COAT 施工','28','台')}
            ${f('MG PRO 施工','16','台')}
            ${f('メンテナンス','54','台')}
          </div>
          <div class="form-sec">顧客</div>
          <div class="form-grid">
            ${f('新規顧客数','160','人',1)}
            ${f('リピート顧客数','310','人',1)}
          </div>
          <div class="form-sec">来店動機（新規）</div>
          <div class="form-grid">
            ${f('Instagram','61','人')}
            ${f('Googleマップ','45','人')}
            ${f('HP','19','人')}
            ${f('YouTube','11','人')}
            ${f('紹介','17','人')}
            ${f('その他','7','人')}
          </div>
          <button class="btn pri" style="width:100%;margin-top:18px;padding:12px">本部へ送信する</button>
          <div class="mini" style="text-align:center;margin-top:8px">送信済みデータは本部ダッシュボードへ即時反映されます</div>
        </div>
      </div>
    </div>
    <div>
      <div class="card">
        <div class="card-head"><div><h3>入力状況モニター（本部ビュー）</h3><div class="desc">${MONTHS[LAST]}度 月報の提出状況</div></div></div>
        <div class="alerts" style="margin:0 -6px">
          ${STORES.map((s,i)=>{const done=i<5;return `<div class="alert ${done?'':'warning'}" style="border-color:var(--line)">
            <span class="ai" style="background:${done?'var(--good-bg)':'var(--warn-bg)'};color:${done?'var(--good)':'#8a6400'}">${icon(done?'check':'clock')}</span>
            <div class="txt"><b>${s.name}店</b><small>${done?'提出済み・自動集計反映済み':'未提出（リマインド送信可）'}</small></div>
            ${done?'<span class="chip good">完了</span>':'<button class="btn sm">催促</button>'}</div>`;}).join("")}
        </div>
        <div class="note" style="margin:16px 0 0">${icon('bell')}<div>未提出店には期日にLINE／アプリ通知で自動リマインド（将来のLINE連携で完全自動化）。</div></div>
      </div>
    </div>
  </div>`;
};

/* ---- 4. 在庫管理 ---- */
let invFilter="all";
V.inventory = ()=>{
  const crit=PRODUCTS.filter(p=>p.status==="critical"), warn=PRODUCTS.filter(p=>p.status==="warning");
  const list = invFilter==="crit"?crit : invFilter==="warn"?warn : invFilter==="order"?[...crit,...warn]:PRODUCTS;
  const rows=list.map(p=>`<tr>
    <td><span class="store-tag"><span class="dot ${p.status}"></span>${p.name}</span></td>
    <td>${p.size}</td>
    <td class="tnum" style="font-weight:800;color:${p.status==='critical'?'var(--crit)':p.status==='warning'?'#8a6400':'var(--ink)'}">${p.stock}</td>
    <td class="tnum">${p.reorder}</td>
    <td style="min-width:120px"><div class="bar" data-tip="在庫 ${p.stock} / 発注点 ${p.reorder}"><span style="width:${Math.min(p.stock/(p.reorder*2)*100,100)}%;background:${cvar(p.status==='critical'?'--crit':p.status==='warning'?'--warn':'--good')}"></span></div></td>
    <td>${p.supplier}</td>
    <td class="tnum">${yen(p.cost)}</td>
    <td>${p.status==='good'?'<span class="chip good">十分</span>':p.status==='warning'?'<span class="chip warn">残少</span>':'<span class="chip crit">要発注</span>'}</td>
    <td>${p.status!=='good'?'<button class="btn sm pri">発注</button>':'<button class="btn sm">入庫</button>'}</td></tr>`).join("");
  const orderTotal=[...crit,...warn].reduce((a,p)=>a+p.cost*(p.reorder*2-p.stock),0);
  return `
  <div class="note">${icon('box')}<div><b>在庫の自動監視と発注アラート：</b>約130品目の在庫が<b>発注点を下回ると自動でアラート</b>。仕入先別に発注リストを自動生成し、在庫切れ・欠品による機会損失と、現場任せの属人的発注を解消します。</div></div>
  <div class="grid g4" style="margin-bottom:18px">
    <div class="kpi"><div class="lab">${icon('box')} 管理品目</div><div class="val tnum">${PRODUCTS.length}<small>品目</small></div></div>
    <div class="kpi" style="border-color:#f3c6c6"><div class="lab" style="color:var(--crit)">要発注（在庫切れ寸前）</div><div class="val tnum" style="color:var(--crit)">${crit.length}<small>品目</small></div></div>
    <div class="kpi" style="border-color:#f0dca6"><div class="lab" style="color:#8a6400">残少（要注意）</div><div class="val tnum" style="color:#8a6400">${warn.length}<small>品目</small></div></div>
    <div class="kpi"><div class="lab">推定 発注金額</div><div class="val tnum">${yen(orderTotal)}</div><div class="delta" style="color:var(--ink-3)">自動発注リスト</div></div>
  </div>
  <div class="pills">
    ${[["all","すべて"],["order","要対応のみ"],["crit","要発注"],["warn","残少"]].map(([k,l])=>`<button class="pill ${invFilter===k?'on':''}" data-inv="${k}">${l}${k==='crit'?` (${crit.length})`:k==='warn'?` (${warn.length})`:''}</button>`).join("")}
    <div style="flex:1"></div><button class="btn pri">${icon('box')}&nbsp; 発注リストを出力</button>
  </div>
  <div class="card pad0"><div class="t-wrap"><table>
    <thead><tr><th>商品名</th><th>容量</th><th>在庫</th><th>発注点</th><th>在庫水準</th><th>仕入先</th><th>仕入単価</th><th>状態</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
};

/* ---- 5. 商品マスタ（仕入れリスト） ---- */
V.products = ()=>{
  const rows=PRODUCTS.map(p=>`<tr>
    <td>${p.id}</td>
    <td style="font-weight:600">${p.name}</td>
    <td>${p.size}</td>
    <td class="tnum">${yen(p.cost)}</td>
    <td class="tnum">${p.fcPrice!=null?yen(p.fcPrice):'—'}</td>
    <td class="tnum">${p.retailPrice!=null?yen(p.retailPrice):'—'}</td>
    <td class="tnum" style="color:var(--good-ink);font-weight:700">${p.fcProfit!=null?yen(p.fcProfit):'—'}</td>
    <td class="tnum" style="color:var(--good-ink);font-weight:700">${p.retailProfit!=null?yen(p.retailProfit):'—'}</td>
    <td>${p.supplier}</td></tr>`).join("");
  const avgFc=PRODUCTS.filter(p=>p.fcProfit!=null).reduce((a,p)=>a+p.fcProfit/p.fcPrice,0)/PRODUCTS.filter(p=>p.fcProfit!=null).length;
  return `
  <div class="note">${icon('tag')}<div><b>商品マスタ（仕入れリスト連動）：</b>全品目の<b>仕入単価・FC売値・一般売値・利益</b>を一元管理。在庫管理・収支管理の原価計算と連動し、値付けや粗利改善の判断材料になります。</div></div>
  <div class="grid g3" style="margin-bottom:18px">
    <div class="kpi"><div class="lab">${icon('tag')} 登録品目</div><div class="val tnum">${PRODUCTS.length}<small>品目</small></div></div>
    <div class="kpi"><div class="lab">仕入先</div><div class="val tnum">${new Set(PRODUCTS.map(p=>p.supplier)).size}<small>社</small></div></div>
    <div class="kpi"><div class="lab">平均 FC粗利率</div><div class="val tnum">${pct(avgFc,0)}</div></div>
  </div>
  <div class="card pad0"><div class="t-wrap"><table>
    <thead><tr><th>ID</th><th>商品名</th><th>容量</th><th>仕入(税別)</th><th>FC売値</th><th>一般売値</th><th>FC利益</th><th>一般利益</th><th>仕入先</th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
};

/* ---- 6. 集客チャネル分析 ---- */
V.channels = ()=>{
  const ch=channelTotals(LAST);
  const names={ig:"Instagram",gmap:"Googleマップ",hp:"HP",yt:"YouTube",intro:"紹介",other:"その他"};
  const items=Object.keys(names).map(k=>({name:names[k],v:ch[k]})).sort((a,b)=>b.v-a.v);
  // 月次推移（主要3チャネル）
  const keys=["ig","gmap","intro"];
  const lineData=keys.map(k=>MONTHS.map((_,mi)=>STORES.reduce((s,st)=>s+MONTHLY[st.id][k][mi],0)));
  // 店舗×チャネル（スタック）
  const stackData=STORES.map(s=>[MONTHLY[s.id].ig[LAST],MONTHLY[s.id].gmap[LAST],MONTHLY[s.id].intro[LAST],MONTHLY[s.id].hp[LAST]+MONTHLY[s.id].yt[LAST]+MONTHLY[s.id].other[LAST]]);
  const totalNew=items.reduce((a,b)=>a+b.v,0);
  return `
  <div class="note">${icon('trend')}<div><b>集客チャネル分析：</b>新規顧客の来店動機（Instagram／Googleマップ／HP／YouTube／紹介）を店舗別・時系列で可視化。<b>どの販促が効いているか</b>が数字でわかり、広告投資の最適配分と成功店のノウハウ横展開につながります。</div></div>
  <div class="split">
    <div class="card"><div class="card-head"><div><h3>チャネル別 新規獲得（${MONTHS[LAST]}）</h3><div class="desc">全店合計 ${num(totalNew)}人の内訳</div></div></div>
      <div class="flex" style="gap:24px;flex-wrap:wrap"><div>${donut(items,{fmt:n=>num(n)+"人"})}</div>
      <div style="flex:1;min-width:180px">${items.map((it,i)=>`<div class="between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="flex"><i style="width:11px;height:11px;border-radius:3px;background:${PAL[i]}"></i>${it.name}</span><b class="tnum">${num(it.v)}人 <span class="mini">${pct(it.v/totalNew,0)}</span></b></div>`).join("")}</div></div>
    </div>
    <div class="card"><div class="card-head"><div><h3>主要チャネルの推移</h3><div class="desc">全店合計・月次</div></div></div>
      ${lineChart(lineData,MONTHS,{names:["Instagram","Googleマップ","紹介"],colors:[PAL[0],PAL[1],PAL[2]],fmt:n=>num(n)+"人",axisFmt:num,w:520,h:230})}${legend(["Instagram","Googleマップ","紹介"])}
    </div>
  </div>
  <div class="section-title">店舗別 チャネル構成（${MONTHS[LAST]}）</div>
  <div class="card">${stackedBars(stackData,{series:["Instagram","Googleマップ","紹介","その他"],labels:STORES.map(s=>s.name),fmt:n=>num(n)+"人",axisFmt:num,w:900,h:250})}${legend(["Instagram","Googleマップ","紹介","その他"])}</div>`;
};

/* ---- 7. ロイヤリティ・入出金 ---- */
V.royalty = ()=>{
  const byStore={};
  ACCOUNT.forEach(r=>{byStore[r.storeId]=byStore[r.storeId]||{roy:0,paid:0};byStore[r.storeId].roy+=r.royalty;byStore[r.storeId].paid+=r.paid;});
  const unpaid=ACCOUNT.reduce((a,r)=>a+(r.royalty-r.paid),0);
  const totalRoy=ACCOUNT.reduce((a,r)=>a+r.royalty,0);
  const bal=ACCOUNT[ACCOUNT.length-1].balance;
  const rows=ACCOUNT.slice(-14).reverse().map(r=>{
    const nm=STORES.find(s=>s.id===r.storeId).name; const unp=r.royalty-r.paid;
    return `<tr><td>${r.month}</td><td><span class="store-tag">${nm}</span></td>
      <td class="tnum">${yen(r.sales)}</td><td class="tnum">${yen(r.royalty)}</td>
      <td class="tnum" style="color:${unp>0?'var(--crit)':'var(--good-ink)'}">${yen(r.paid)}</td>
      <td class="tnum">${r.out?yen(r.out):'—'}</td>
      <td class="tnum" style="font-weight:700">${yen(r.balance)}</td>
      <td>${unp>0?'<span class="chip crit">未入金</span>':'<span class="chip good">入金済</span>'}${r.note?` <span class="mini">${r.note}</span>`:''}</td></tr>`;
  }).join("");
  return `
  <div class="note">${icon('bank')}<div><b>ロイヤリティ・入出金管理：</b>店舗別のロイヤリティ発生・入金状況と口座残高を自動集計。<b>未入金を即座に検知</b>し、督促漏れや資金繰りの見落としを防ぎます。</div></div>
  <div class="grid g4" style="margin-bottom:18px">
    <div class="kpi"><div class="lab">口座残高</div><div class="val tnum">${yen(bal)}</div></div>
    <div class="kpi"><div class="lab">ロイヤリティ計上（累計）</div><div class="val tnum">${yen(totalRoy)}</div></div>
    <div class="kpi" style="border-color:#f3c6c6"><div class="lab" style="color:var(--crit)">未入金額</div><div class="val tnum" style="color:var(--crit)">${yen(unpaid)}</div><div class="delta down">堺店 2ヶ月分</div></div>
    <div class="kpi"><div class="lab">ロイヤリティ率</div><div class="val tnum">${pct(ROYALTY_RATE,0)}</div></div>
  </div>
  <div class="card pad0"><div class="t-wrap"><table>
    <thead><tr><th>月</th><th>店舗</th><th>売上金額</th><th>ロイヤリティ</th><th>入金額</th><th>出金</th><th>口座残高</th><th>状態</th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
};

/* ---- 8. 顧客管理 ---- */
V.customers = ()=>{
  const newTot=STORES.reduce((s,st)=>s+MONTHLY[st.id].newC[LAST],0);
  const repTot=STORES.reduce((s,st)=>s+MONTHLY[st.id].repeatC[LAST],0);
  const repRate=repTot/(newTot+repTot);
  const newSeries=MONTHS.map((_,mi)=>STORES.reduce((s,st)=>s+MONTHLY[st.id].newC[mi],0));
  const repSeries=MONTHS.map((_,mi)=>STORES.reduce((s,st)=>s+MONTHLY[st.id].repeatC[mi],0));
  const stackData=STORES.map(s=>[MONTHLY[s.id].newC[LAST],MONTHLY[s.id].repeatC[LAST]]);
  return `
  <div class="note">${icon('users')}<div><b>顧客管理（新規／リピート）：</b>新規とリピートの推移を店舗別に把握。<b>リピート率</b>を経営指標として可視化し、将来的には顧客台帳・再来店施策（クーポン・メンテ案内）へ発展させます。</div></div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="lab">新規顧客（${MONTHS[LAST]}）</div><div class="val tnum">${num(newTot)}<small>人</small></div><div class="spark">${spark(newSeries,{col:PAL[0]})}</div></div>
    <div class="kpi"><div class="lab">リピート顧客</div><div class="val tnum">${num(repTot)}<small>人</small></div><div class="spark">${spark(repSeries,{col:PAL[1]})}</div></div>
    <div class="kpi"><div class="lab">リピート率</div><div class="val tnum">${pct(repRate,0)}</div><div class="delta up">▲ +2.4% 前月比</div></div>
    <div class="kpi"><div class="lab">延べ来店客数</div><div class="val tnum">${num(newTot+repTot)}<small>人</small></div></div>
  </div>
  <div class="split">
    <div class="card"><div class="card-head"><div><h3>新規・リピート推移（全店）</h3><div class="desc">月次</div></div></div>
      ${lineChart([newSeries,repSeries],MONTHS,{names:["新規","リピート"],colors:[PAL[0],PAL[1]],fmt:n=>num(n)+"人",axisFmt:num,w:520,h:230})}${legend(["新規","リピート"])}</div>
    <div class="card"><div class="card-head"><div><h3>店舗別 新規／リピート（${MONTHS[LAST]}）</h3><div class="desc">来店客数の構成</div></div></div>
      ${stackedBars(stackData,{series:["新規","リピート"],labels:STORES.map(s=>s.name),fmt:n=>num(n)+"人",axisFmt:num,w:520,h:230})}${legend(["新規","リピート"])}</div>
  </div>`;
};

/* ---- 9. 出店戦略・分析 ---- */
V.strategy = ()=>{
  // 店舗別 効率指標：1台あたり単価、コーティング比率、利益率
  const rows=STORES.map(s=>{
    const pl=plOf(s.id,LAST);
    const total=storeTotal(s.id,LAST);
    const cars=MONTHLY[s.id].washCars[LAST];
    const coatRatio=MONTHLY[s.id].coat[LAST]/total;
    const growth=(storeTotal(s.id,LAST)/storeTotal(s.id,0)-1);
    return {s,pl,total,cars,unit:total/cars,coatRatio,growth};
  });
  const best=[...rows].sort((a,b)=>b.pl.opRate-a.pl.opRate)[0];
  const bestGrowth=[...rows].sort((a,b)=>b.growth-a.growth)[0];
  const tb=rows.sort((a,b)=>b.pl.opRate-a.pl.opRate).map((r,i)=>`<tr>
    <td>${i+1}</td><td><span class="store-tag">${r.s.name}</span></td><td>${r.s.area}</td>
    <td class="tnum">${yen(r.total)}</td><td class="tnum">${yen(r.unit)}</td>
    <td class="tnum">${pct(r.coatRatio,0)}</td>
    <td class="tnum" style="font-weight:700;color:${r.pl.op>=0?'var(--good-ink)':'var(--crit)'}">${pct(r.pl.opRate,1)}</td>
    <td class="tnum" style="color:var(--good-ink)">${signPct(r.growth)}</td>
    <td>${r.pl.pass?'<span class="chip good">優良</span>':r.pl.near?'<span class="chip warn">標準</span>':'<span class="chip crit">要支援</span>'}</td></tr>`).join("");
  const scatter=rows.map(r=>({name:r.s.name,x:r.coatRatio,y:r.pl.opRate}));
  // simple scatter svg
  const w=560,h=280,pad=44;
  const xr=[0.45,0.62],yr=[-0.02,0.24];
  const X=v=>pad+((v-xr[0])/(xr[1]-xr[0]))*(w-pad-14);
  const Y=v=>h-pad-((v-yr[0])/(yr[1]-yr[0]))*(h-pad-14);
  let sc="";
  for(let g=0;g<5;g++){const gy=yr[0]+(yr[1]-yr[0])*g/4;sc+=`<line x1="${pad}" x2="${w-4}" y1="${Y(gy)}" y2="${Y(gy)}" stroke="${cvar('--line')}"/><text x="${pad-6}" y="${Y(gy)+3}" text-anchor="end" font-size="9.5" fill="${cvar('--ink-3')}">${pct(gy,0)}</text>`;}
  scatter.forEach((p,i)=>{sc+=`<circle class="chart-dot" cx="${X(p.x)}" cy="${Y(p.y)}" r="8" fill="${PAL[i%PAL.length]}" opacity=".85" data-tip="<b>${p.name}</b><br>コーティング比率 ${pct(p.x,0)}<br>営業利益率 ${pct(p.y,1)}"/><text x="${X(p.x)}" y="${Y(p.y)-12}" text-anchor="middle" font-size="10" font-weight="700" fill="${cvar('--ink-2')}">${p.name}</text>`;});
  sc+=`<text x="${w/2}" y="${h-8}" text-anchor="middle" font-size="10.5" fill="${cvar('--ink-3')}">コーティング売上比率 →（高いほど高単価型）</text>`;
  return `
  <div class="note">${icon('map')}<div><b>データに基づく事業推進：</b>蓄積した全店データから<b>勝ちパターン</b>（高単価・高利益・高成長）を抽出。成功店の指標を基準化して横展開し、次の出店エリア選定や新商品投資の判断に活用します。</div></div>
  <div class="grid g3" style="margin-bottom:16px">
    <div class="card" style="background:linear-gradient(150deg,#0c1a2e,#132743);color:#fff;border:0">
      <div class="desc" style="color:#8fa4c2">最優良モデル店</div><div class="hero-num">${best.s.name}店</div>
      <div style="margin-top:8px;color:#cfe0f4">営業利益率 <b style="color:#5fe0c0">${pct(best.pl.opRate,1)}</b> ／ コーティング比率 ${pct(best.coatRatio,0)}</div>
      <div class="mini" style="color:#8fa4c2;margin-top:6px">→ この収益構造を全店の基準（合格ライン）に設定</div></div>
    <div class="kpi"><div class="lab">${icon('trend')} 最成長店</div><div class="val tnum">${bestGrowth.s.name}</div><div class="delta up">${signPct(bestGrowth.growth)}（${MONTHS[0]}比）</div></div>
    <div class="kpi"><div class="lab">${icon('map')} 展開エリア候補</div><div class="val" style="font-size:20px">福島・関東圏</div><div class="mini">高成長店の周辺商圏を優先</div></div>
  </div>
  <div class="split">
    <div class="card"><div class="card-head"><div><h3>収益ポジショニング</h3><div class="desc">コーティング比率 × 営業利益率（右上ほど優良モデル）</div></div></div>
      <svg viewBox="0 0 ${w} ${h}" width="100%">${sc}</svg></div>
    <div class="card"><div class="card-head"><div><h3>成功パターンの示唆</h3></div></div>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${[["コーティング比率が高い店ほど営業利益率が高い","高単価メニュー（MG COAT／PRO）への誘導が収益の鍵。優良店の接客・提案を横展開。"],
           ["Instagram経由の新規が最も多い","SNS強化店のノウハウを全店へ。広告費はGoogleマップ×Instagramに集中。"],
           ["立ち上げ店（堺）は原価率・人件費率が高い","本部の基準値と比較し、初期の運営を伴走支援。教育コンテンツで早期黒字化。"]].map(([t,d],i)=>`
          <div class="flex" style="align-items:flex-start;gap:11px"><span class="ic" style="width:26px;height:26px;border-radius:8px;background:${cvar(PAL_KEY(i))}1a;color:${cvar(PAL_KEY(i))};display:grid;place-items:center;flex:none">${icon('check')}</span>
          <div><b style="font-size:13px">${t}</b><div class="mini" style="margin-top:2px">${d}</div></div></div>`).join("")}
      </div></div>
  </div>
  <div class="section-title">全店 効率指標ランキング</div>
  <div class="card pad0"><div class="t-wrap"><table>
    <thead><tr><th>順位</th><th>店舗</th><th>エリア</th><th>総売上</th><th>客単価</th><th>コート比率</th><th>営業利益率</th><th>成長率</th><th>評価</th></tr></thead>
    <tbody>${tb}</tbody></table></div></div>`;
};
function PAL_KEY(i){return ["--s1","--s2","--s4"][i]||"--s1";}

/* =========================================================================
   NAV / ROUTER
   ========================================================================= */
const NAV=[
  {sec:"経営管理"},
  {id:"dashboard",label:"ダッシュボード",ic:"dash",title:"経営ダッシュボード",sub:"全7店舗の実績をリアルタイム集約"},
  {id:"pl",label:"店舗別収支（PL）",ic:"pl",title:"店舗別収支管理",sub:"原価・人件費・営業利益の見える化と基準判定"},
  {id:"channels",label:"集客チャネル分析",ic:"trend",title:"集客チャネル分析",sub:"来店動機の可視化と販促最適化"},
  {id:"customers",label:"顧客管理",ic:"users",title:"顧客管理",sub:"新規・リピートの推移とリピート率"},
  {sec:"現場オペレーション"},
  {id:"input",label:"月次実績入力",ic:"input",title:"月次実績入力",sub:"月報のデジタル化（脱・LINE報告）"},
  {id:"inventory",label:"在庫管理",ic:"box",title:"在庫管理",sub:"発注点アラートと自動発注リスト",badge:()=>PRODUCTS.filter(p=>p.status==='critical').length},
  {id:"products",label:"商品マスタ",ic:"tag",title:"商品マスタ",sub:"仕入れリスト・価格・利益の一元管理"},
  {sec:"経営企画"},
  {id:"royalty",label:"ロイヤリティ・入出金",ic:"bank",title:"ロイヤリティ・入出金管理",sub:"口座残高と未入金の管理"},
  {id:"strategy",label:"出店戦略・分析",ic:"map",title:"データ分析・出店戦略支援",sub:"勝ちパターンの抽出と横展開"},
];
let current="dashboard";
function buildNav(){
  const el=document.getElementById("nav");
  el.innerHTML=NAV.map(n=>{
    if(n.sec) return `<div class="sec">${n.sec}</div>`;
    const b=n.badge?n.badge():0;
    return `<a data-view="${n.id}" class="${n.id===current?'active':''}">${icon(n.ic)}<span>${n.label}</span>${b?`<span class="badge">${b}</span>`:''}</a>`;
  }).join("");
  el.querySelectorAll("a[data-view]").forEach(a=>a.onclick=()=>route(a.dataset.view));
}
function route(id){
  if(!V[id]) id="dashboard";
  current=id; location.hash=id; const meta=NAV.find(n=>n.id===id);
  document.getElementById("pgTitle").textContent=meta.title;
  document.getElementById("pgSub").textContent=meta.sub;
  const c=document.getElementById("content"); c.innerHTML=`<div class="view on">${V[id]()}</div>`;
  buildNav(); bindTips(c);
  // inventory filter pills
  c.querySelectorAll("[data-inv]").forEach(p=>p.onclick=()=>{invFilter=p.dataset.inv;route("inventory");});
  window.scrollTo(0,0);
}
buildNav(); route((location.hash||"").replace("#","")||"dashboard");
window.addEventListener("hashchange",()=>{const h=(location.hash||"").replace("#","");if(h&&h!==current)route(h);});
