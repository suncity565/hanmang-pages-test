window.createTerminalViews = function createTerminalViews(api) {
  const { data, manifest, app, escapeHtml: h, assetFrame, assetUrl, stancePanel, stamp, orderedTimeline, focusRoute, academyEquipmentButton } = api;
  const coordinates = window.SYS774_MAP_COORDS;
  const read = id => data.entities.find(item => item.archiveId === id);
  const motion = () => !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const navButton = (label, jump, id = '') => `<button type="button" class="sys-button" data-terminal-jump="${jump}" data-target="${id}">${label}</button>`;
  const openButton = (label, id) => `<button type="button" class="sys-button" data-open="${id}">${label}</button>`;
  const choose = (label, key, value, active) => `<button type="button" class="sys-button" data-space="${key}" data-value="${value}" aria-pressed="${String(active)}">${label}</button>`;
  const formal = item => stamp(item.canonStatus, /条件|待|独立|创作/.test(item.canonStatus) ? 'conditional' : 'verified');

  const eras = [
    { label:'战后风暴', years:'1035–1038', start:1035, end:1038 },
    { label:'第一次学院战争', years:'1025–1034', start:1025, end:1034 },
    { label:'战前秩序', years:'995–1024', start:995, end:1024 }
  ];
  const ice = { mode:'spatial', era:0, depth:0 };
  const eventYear = item => (item.dateParts ?? [Number(item.dateLabel.split('.')[0])])[0];
  const eraEvents = () => {
    const { start, end } = eras[ice.era];
    return orderedTimeline(data.events).filter(event => eventYear(event) >= start && eventYear(event) <= end).reverse();
  };

  function iceContent() {
    const events = eraEvents();
    const layers = [null, ...events, null];
    return `<div class="ice-layout"><div class="ice-stage tunnel-stage" tabindex="0" role="region" aria-label="历史冰层。滚轮或上下方向键切换深度">
      <div class="ice-grid" aria-hidden="true"></div>
      ${layers.map((event, index) => {
        const position = index - ice.depth;
        return `<article class="ice-monolith z-monolith chamfer" data-depth-card="${index}" data-position="${position}" style="--depth:${position}"${position ? ' inert aria-hidden="true"' : ''}>
          ${event ? `<p class="eyebrow">历史事件 / ${event.archiveId}</p><time class="z-monolith-year">${h(event.dateLabel)}</time><h2 class="z-monolith-title" data-stance-title="${event.archiveId}">${h(api.stanceFor(event).title || event.name)}</h2>
            <div class="ice-badges">${formal(event)}${stamp(event.narrativeScope || '1038年既成历史')}</div>
            ${stancePanel(event, false, true)}
            <div class="space-actions">${openButton('展开事件详情',event.archiveId)}${navButton('在活体沙盘定位该时期','war-map',event.archiveId)}</div>` : index === 0 ?
            `<p class="eyebrow">DEPTH 00 / ${eras[ice.era].years}</p><h2>${eras[ice.era].label}</h2><p>沿冰层向下穿行，读取按时间倒序排列的历史档案。</p><div class="space-actions">${choose('进入下一层','ice-depth',1,false)}</div>` :
            `<p class="eyebrow">DEPTH ${String(index).padStart(2,'0')} / 学院枢纽</p><h2>核心六校</h2><div class="space-actions">${data.academies.slice(0,6).map(item=>navButton(h(item.name),'blade-array',item.archiveId)).join('')}</div>`}
        </article>`;
      }).join('')}</div>
      <aside class="ice-ruler z-depth-gauge" aria-label="穿行深度">
        <p class="eyebrow">深度标尺</p><div>${layers.map((item,index)=>`<button type="button" class="sys-button gauge-btn" data-space="ice-depth" data-value="${index}" aria-current="${index===ice.depth}" aria-label="${index ? item ? `${h(item.dateLabel)} ${h(item.name)}` : '六校枢纽' : '冰层入口'}"><span>${String(index).padStart(2,'0')}</span> ${item ? h(item.dateLabel) : index===0 ? '入口' : '枢纽'}</button>`).join('')}</div>
      </aside></div>`;
  }

  function history() {
    return `<section class="space-shell ice-shell">
      <div class="space-bar" role="group" aria-label="纪年浏览模式">
        ${eras.map((era,index)=>choose(`${era.label} ${era.years}`,'ice-era',index,ice.mode==='spatial' && ice.era===index)).join('')}${choose(`${data.events.length} 条纪年全表`,'ice-mode','list',ice.mode==='list')}
      </div>${ice.mode==='spatial' ? iceContent() : `<div class="ice-ledger">${api.timeline()}</div>`}</section>`;
  }

  function iceDepth(value) {
    const stage = app.querySelector('.ice-stage');
    if (!stage) return;
    ice.depth = Math.max(0, Math.min(value, eraEvents().length + 1));
    stage.querySelectorAll('[data-depth-card]').forEach(node => {
      const delta = Number(node.dataset.depthCard) - ice.depth;
      node.dataset.position = delta;
      node.style.setProperty('--depth', delta);
      node.inert = delta !== 0;
      node.setAttribute('aria-hidden', String(delta !== 0));
    });
    app.querySelectorAll('.ice-ruler button').forEach(node => node.setAttribute('aria-current',String(Number(node.dataset.value)===ice.depth)));
    if (stage.contains(document.activeElement)) stage.focus({preventScroll:true});
    api.syncUv();
  }

  function bindIce() {
    const stage = app.querySelector('.ice-stage');
    if (!stage) return;
    const mountedAt = performance.now();
    let wheel = 0, last = -Infinity;
    stage.addEventListener('wheel', event => {
      if (event.ctrlKey) return;
      const delta = event.deltaY * (event.deltaMode ? 16 : 1);
      if ((ice.depth === 0 && delta < 0) || (ice.depth === eraEvents().length + 1 && delta > 0)) return;
      event.preventDefault();
      if (performance.now() - mountedAt < 350 || performance.now() - last < 320) return;
      if (wheel * delta < 0) wheel = 0;
      wheel += delta;
      if (Math.abs(wheel) < 32) return;
      iceDepth(ice.depth + Math.sign(wheel));
      last = performance.now();
      wheel = 0;
    }, {passive:false});
    let touch;
    stage.addEventListener('pointerdown', event => {
      if (event.pointerType==='touch' && !event.target.closest('button')) touch=event.clientY;
    });
    stage.addEventListener('pointerup', event => {
      if (touch !== undefined && Math.abs(event.clientY-touch)>45) iceDepth(ice.depth+Math.sign(touch-event.clientY));
      touch=undefined;
    });
    stage.addEventListener('pointercancel',()=>{touch=undefined;});
  }

  const mapYears = [
    [1025,'一战爆发与西线拉锯','ww1-early'],
    [1027,'一战中后期与停战前夕','ww1-late'],
    [1035,'清障行动','academies'],
    [1036,'阵营极化','academies'],
    [1037,'1037年开局局势','academies'],
    [1038,'砺铁秘密协定曝光','academies']
  ];
  const map = { id:'academies', year:1037, holo:true, markers:true, organizations:false, lines:true, pulses:true, calibrating:false,
    mobileLayersOpen:false, mobileBriefOpen:false,
    selected:data.academies[0].archiveId, coords:{}, zoom:1, x:0, y:0, highlighted:'', showFuture:false };
  const mapWidth=2752, mapHeight=1536;
  const scenarioMaps = manifest.maps[0]?.scenarios ?? [];
  const scenarioMeta = {
    federation: {
      code: 'CONDITIONAL',
      era: '未来联邦路线',
      overlayId: 'HM-SCEN-FEDERATION',
      fallbackTitle: '阿伦多学院联邦（三层级格局）',
      tension: 34
    },
    'north-crisis': {
      code: 'CONDITIONAL',
      era: '极寒之盾危机',
      overlayId: 'HM-SCEN-NORTH-CRISIS',
      fallbackTitle: '极寒之盾行动 · 北境再扩张危机',
      tension: 88
    },
    coldwar: {
      code: 'CONDITIONAL',
      era: '南北冷战分支',
      overlayId: 'HM-SCEN-COLDWAR',
      fallbackTitle: '联约—高校联盟冷战两极格局',
      tension: 92
    }
  };
  const mapYearOverlayRecord = {
    1025: () => read('HM-EVT-0035') || read('HM-EVT-0018'),
    1027: () => read('HM-EVT-0021') || read('HM-EVT-0022'),
    1035: () => read('HM-EVT-0030'),
    1036: () => read('HM-EVT-0031'),
    1037: () => ({ archiveId: 'HM-MAP-1037', name: '1037 年开局局势 · 各校现状', summary: '1037 年阿伦多处于一战后脆弱和平的最后一年：砺锋实力居首但制度僵化显现，乌尔斯叶至明接掌联合阵线，康科斯维系跨阵营缓冲，北方五校依联约保持中立。' }),
    1038: () => read('HM-EVT-0033')
  };
  const findMapEntry = id => manifest.maps.find(item => item.id === id) || scenarioMaps.find(item => item.id === id);
  const activeHoloSrc = () => findMapEntry(map.id)?.holoSrc || '';
  const hasHolo = () => Boolean(activeHoloSrc());
  const isWw1Era = () => map.id === 'ww1-early' || map.id === 'ww1-late' || (map.id === 'academies' && map.year <= 1027);
  const isFederation = () => map.id === 'federation';
  const isNorthCrisis = () => map.id === 'north-crisis';
  const isColdWar = () => map.id === 'coldwar';
  const isScenario = () => isFederation() || isNorthCrisis() || isColdWar();
  const wursArtImage = 'assets/wurs-art-emblem.png';
  const expandedPactImage = 'assets/joint-self-defense-pact-expanded.png';
  const richText = text => h(text || '')
    .replace(/~~([^~]+)~~/g, '<del class="rebel-strike">$1</del>')
    .replace(/\[\[([^\]]+)\]\]/g, '<span class="inline-redacted" title="官方涂黑审查">$1</span>');
  const holoLabels = [
    { id:'brent', name:'布伦特', lx:695, ly:435 },
    { id:'capeward', name:'凯普沃德', lx:895, ly:470 },
    { id:'north', name:'北境联合学院', sub:'NORTHERN UNION', major:true, lx:1235, ly:448 },
    { id:'born', name:'博恩', sub:'BORN', lx:1372, ly:534 },
    { id:'thule', name:'图勒', northSeven:true, lx:1595, ly:255 },
    { id:'coldcape', name:'寒岬', northSeven:true, lx:1765, ly:195 },
    { id:'grayrock', name:'灰岩', northSeven:true, lx:1688, ly:328 },
    { id:'tyr', name:'提尔', northSeven:true, lx:1810, ly:338 },
    { id:'jaeger', name:'耶格', northSeven:true, lx:1585, ly:442 },
    { id:'regen', name:'雷根', northSeven:true, lx:1705, ly:448 },
    { id:'northport', name:'诺斯波特', sub:'NORTHPORT', major:true, lx:1880, ly:582 },
    { id:'pharos', name:'法罗斯', lx:2085, ly:735 },
    { id:'plainwell', name:'普林韦尔', lx:745, ly:582 },
    { id:'stonewall', name:'斯通沃尔', lx:878, ly:668 },
    { id:'mercury', name:'墨丘利', lx:628, ly:725 },
    { id:'valen', name:'瓦伦', lx:816, ly:774 },
    { id:'libra', name:'利布拉', lx:1018, ly:742 },
    { id:'korte', name:'科尔特', sub:'KORTE', major:true, lx:1422, ly:650 },
    { id:'danzig', name:'丹茨', northSeven:true, lx:1615, ly:552 },
    { id:'concos', name:'康科斯', sub:'CONCOS', lx:1406, ly:744 },
    { id:'tielv', name:'铁律', sub:'TIELV', major:true, lx:1596, ly:752 },
    { id:'whitereef', name:'白礁', lx:604, ly:848 },
    { id:'flora', name:'弗洛拉', lx:664, ly:988 },
    { id:'carlisle', name:'卡莱尔', lx:642, ly:1165 },
    { id:'oxy', name:'奥克西', lx:732, ly:1362 },
    { id:'concord', name:'协和联合学院', sub:'CONCORD UNION', major:true, lx:902, ly:1126 },
    { id:'aksen', name:'阿克森', sub:'AKSEN', major:true, lx:1174, ly:924 },
    { id:'lifeng', name:'砺锋', sub:'LIFENG', major:true, lx:1508, ly:1022 },
    { id:'stonepass', name:'石关', lx:1126, ly:1094 },
    { id:'wurs', name:'乌尔斯', sub:'WURS', major:true, lx:1236, ly:1244 },
    { id:'silva', name:'希尔瓦', lx:1495, ly:1185 },
    { id:'ragusa', name:'拉古萨', lx:1475, ly:1312 },
    { id:'argo', name:'阿尔戈', lx:1618, ly:1432 },
    { id:'veris', name:'维里斯', sub:'VERIS', major:true, lx:1885, ly:1224 }
  ];
  function renderHoloOverlaySvg() {
    const ww1 = isWw1Era();
    const fedLike = isFederation() || isNorthCrisis();
    const crisis = isNorthCrisis();
    const cold = isColdWar();
    return `<svg class="map-holo-annotations${isFederation()?' is-fed-lod':''}" viewBox="0 0 2752 1536" preserveAspectRatio="none" aria-hidden="true">
      <g class="holo-inland-sea">
        <text x="1078" y="594" text-anchor="middle" fill="#6DB6E0" font-family="Microsoft YaHei UI, PingFang SC, sans-serif" font-size="26" font-weight="700" letter-spacing="8" opacity="0.82">内 海</text>
        <text x="1078" y="618" text-anchor="middle" fill="#4E85AD" font-family="Cascadia Code, Consolas, monospace" font-size="12" letter-spacing="3" opacity="0.78">INLAND SEA</text>
      </g>
      <g class="holo-impassable-zone">
        <text x="1272" y="1034" text-anchor="middle" class="holo-ridge-label">▲ 禁行山脉</text>
      </g>
      <g class="holo-labels">
        ${holoLabels.map(t => {
          let label = t.name;
          let sub = t.sub || '';
          let major = Boolean(t.major);
          let lx = t.lx, ly = t.ly;
          let extraCls = '';
          if (t.id === 'wurs' && ww1) {
            label = '乌尔斯艺术学院';
            sub = 'WURS ART ACADEMY';
          } else if (t.id === 'tielv' && ww1) {
            lx = 1592; ly = 782;
          } else if (t.id === 'northport' && ww1) {
            lx = 1860; ly = 602;
          } else if (fedLike && t.id === 'concos') {
            label = '阿伦多中央区';
            sub = 'CENTRAL DISTRICT';
            major = true;
            lx = 1390; ly = 768;
            extraCls = ' holo-label--fed-core';
          } else if (fedLike && t.id === 'tielv') {
            label = '南诺斯波特特区';
            sub = 'S. NORTHPORT SAR';
            major = true;
            lx = 1650; ly = 762;
            extraCls = ' holo-label--fed-core';
          } else if (crisis && t.id === 'north') {
            label = '北境联合学院';
            sub = 'OPERATION FROST SHIELD // 极寒之盾';
            extraCls = ' holo-label--crisis';
          } else if (cold && t.id === 'northport') {
            label = '北诺斯波特';
            sub = 'N. NORTHPORT // 联约托管';
            lx = 1898; ly = 456;
            extraCls = ' holo-label--pact';
          } else if (cold && t.id === 'tielv') {
            label = '诺斯波特';
            sub = 'NORTHPORT // 原铁律宣称政权';
            lx = 1720; ly: 696;
            extraCls = ' holo-label--alliance';
          }
          const isMinor = !major && !extraCls;
          return `<g class="holo-label-node${isMinor?' is-minor':''}${t.northSeven?' is-north-seven':''}" transform="translate(${lx} ${ly})"><text text-anchor="middle" class="holo-label${major?' holo-label--major':''}${extraCls}">${label}</text>${sub && (major || t.id === 'born' || extraCls)?`<text y="${major?21:16}" text-anchor="middle" class="holo-sublabel${extraCls}">${sub}</text>`:''}</g>`;
        }).join('')}
      </g>
    </svg>`;
  }
  const mapPoint = id => map.coords[map.id]?.[id] ?? coordinates.historical[map.id]?.[id] ?? coordinates.academies[id] ?? coordinates.organizations[id] ?? coordinates.regions?.[id];
  const point = id => { const [x,y]=mapPoint(id); return [x*mapWidth/100,y*mapHeight/100]; };
  const archivalRelations = year => data.relations.filter(item => item.dateStart !== null && item.dateStart <= year && (!item.dateEnd || item.dateEnd >= year));
  const connections = () => [
    ...archivalRelations(map.year).map(item=>({id:item.archiveId,from:item.fromId,to:item.toId,label:item.relationType,secret:item.visibility==='秘密'})),
    ...coordinates.lines.filter(line=>line.year===map.year),
  ].filter(item=>mapPoint(item.from)&&mapPoint(item.to));

  function drawConnection(item,index) {
    const [x1,y1] = point(item.from), [x2,y2] = point(item.to);
    const mx = (x1+x2)/2, my = (y1+y2)/2;
    const bend = item.bend ?? ((index % 2 ? -1 : 1) * (90 + index * 27));
    return `<g data-map-line="${item.id}" data-from="${item.from}" data-to="${item.to}" class="map-connection${item.secret?' map-classified':''}"${item.secret?' data-secret="true"':''}>
      <path class="dash-march" d="M${x1} ${y1} Q${mx} ${my+bend} ${x2} ${y2}"/>
      <text x="${mx}" y="${my+bend/2-14}">${h(item.label)}</text></g>`;
  }
  function mapVectors() {
    const pulseByYear = {
      1025:['HM-ACA-0003','HM-ACA-0011'],
      1027:['HM-ACA-0001','HM-ACA-0011'],
      1035:['HM-ACA-0001'],
      1036:['HM-ACA-0004','HM-ORG-0006'],
      1037:['HM-ACA-0001','HM-ACA-0004','HM-ACA-0010'],
      1038:['HM-ACA-0005','HM-ACA-0003']
    };
    const scenarioPulses = isNorthCrisis() ? ['HM-ACA-0009'] : isColdWar() ? ['HM-ACA-0011','HM-ACA-0005'] : isFederation() ? ['HM-ORG-0007'] : null;
    const annual = isScenario() ? [] : connections();
    const clean = annual.filter(item=>!item.secret);
    const secret = annual.filter(item=>item.secret);
    const pulses = scenarioPulses ?? pulseByYear[map.year] ?? [];
    return `<svg class="map-vectors" viewBox="0 0 2752 1536" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="mapUvSpot" clipPathUnits="userSpaceOnUse"><circle r="0"/></clipPath></defs>
      <g class="map-public-lines"${map.lines?'':' hidden'}>${clean.map(drawConnection).join('')}</g>
      <g class="map-secret-lines"${map.lines?'':' hidden'}>${secret.map(drawConnection).join('')}</g>
      <g class="map-pulses"${map.pulses?'':' hidden'}>${pulses.map(id=>{const [x,y]=point(id);return `<circle class="pulse-circle" cx="${x}" cy="${y}" r="40"/>`;}).join('')}</g>
    </svg>`;
  }
  function mapMarkers() {
    const future = id => ['HM-ACA-0007','HM-ACA-0008','HM-ORG-0007'].includes(id);
    const status = {'HM-ORG-0001':'1000.8–1019.11 · 康科斯总部','HM-ORG-0004':'战后解散','HM-ORG-0005':'北方五校 · 中立','HM-ORG-0006':'1034.2 成立','HM-ORG-0008':'理事会体系','HM-TOP-0044':'1033 自由地区 · 跨阵营枢纽'};
    const ww1 = isWw1Era();
    const fedLike = isFederation() || isNorthCrisis();
    const cold = isColdWar();
    const concos = read('HM-TOP-0044');
    const markers = [...data.academies, ...(concos ? [concos] : []), ...data.organizations];
    return markers.map(item=>{
      const id=item.archiveId, isFuture=future(id);
      const isConcos = id==='HM-TOP-0044';
      const isWursArt = id==='HM-ACA-0001' && ww1;
      const isExpandedPact = id==='HM-ORG-0005' && cold;
      let pinName = isWursArt ? '乌尔斯艺术学院' : item.name;
      let pinImage = isWursArt ? wursArtImage : isExpandedPact ? expandedPactImage : item.image;
      let pinSub = isFuture ? 'CONDITIONAL // 未来路线' : isWursArt ? '学院同盟核心 · 一战时期' : (status[id] || item.camp || item.name);
      let [x,y] = mapPoint(id);
      if (fedLike && id==='HM-ACA-0005') { pinName = '南诺斯波特特区'; pinSub = '联邦核心直辖区 · 原铁律辖区'; }
      if (fedLike && id==='HM-ORG-0007') { pinName = '联邦学生会 · 阿伦多中央区'; pinSub = '核心直辖区中枢'; x = 50.5; y = 49.5; }
      if (cold && id==='HM-ORG-0005') { pinName = '联合自卫公约（扩张版）'; pinSub = '北方阵营 · 四芒星联约'; x = 37.2; y = 26.8; }
      if (cold && id==='HM-ORG-0003') { pinName = '高校联盟（南方阵营）'; pinSub = '两极冷战南方主导集团'; x = 58.6; y = 67.8; }
      if (cold && id==='HM-ACA-0011') { pinName = '北诺斯波特'; pinSub = '联约托管区'; x = 68.8; y = 25.0; }
      if (cold && id==='HM-ACA-0005') { pinName = '诺斯波特（原铁律宣称政权）'; pinSub = '南半部合并政权'; x = 62.5; y = 42.5; }
      let visible = map.calibrating || ((id.startsWith('HM-ORG') ? map.organizations : map.markers) && (!isFuture || map.showFuture));
      if (isConcos && fedLike) visible = false;
      if (cold && (id==='HM-ORG-0005' || id==='HM-ORG-0003')) visible = map.markers || map.organizations;
      if (fedLike && id==='HM-ORG-0007') visible = map.markers || map.showFuture;
      return `<button type="button" class="map-pin ${isFuture?'map-pin--conditional':''}${isExpandedPact?' map-pin--pact-expanded':''}${isConcos?' map-pin--region':''}" data-map-pin="${id}" style="left:${x}%;top:${y}%" ${visible?'':'hidden'} aria-label="${h(pinName)}${isFuture?' · 联邦未来条件档案，示意位置':''}" title="${h(pinName)}${isFuture?' · 条件路线示意点':''}">
        ${assetFrame(pinImage,'',{slot:'map-pin-image',eager:true})}<span class="map-tag">${h(pinName)}<small>${h(pinSub)}</small></span>${isFuture && !fedLike?'<b class="conditional-pin">CONDITIONAL // 未来路线</b>':''}</button>`;
    }).join('');
  }
  function scenarioLegendMarkup() {
    if (isFederation()) {
      return `<strong>阿伦多学院联邦 · 三层级行政图例</strong>
        <span class="leg-item"><i style="background:#56A3F5"></i>核心直辖区（科尔特 · 阿伦多中央区 · 南诺斯波特特区）</span>
        <span class="leg-item"><i style="background:#377BB8"></i>联邦直辖自治区 · 北方七校</span>
        <span class="leg-item"><i style="background:#1F3F5E"></i>普通自治区（各自治学院区）</span>`;
    }
    if (isNorthCrisis()) {
      return `<strong>极寒之盾行动 // 北境再扩张危机</strong>
        <span class="leg-item"><i style="background:#8E262A"></i>北境自治区叛乱战区</span>
        <span class="leg-item"><i style="background:#56A3F5"></i>联邦核心直辖区</span>
        <span class="leg-item"><i style="background:#377BB8"></i>北方七校直辖防线</span>`;
    }
    if (isColdWar()) {
      return `<strong>联约—高校联盟冷战两极格局</strong>
        <span class="leg-item"><i style="background:#1E5278"></i>北方阵营 · 扩张版联合自卫公约（含北诺斯波特托管区）</span>
        <span class="leg-item"><i style="background:#4C5661"></i>南方阵营 · 高校联盟（含诺斯波特 / 原铁律宣称政权）</span>`;
    }
    return '';
  }
  const mapSwitch = (label,key,value,active) => `<button type="button" class="layer-toggle" data-space="${key}" data-value="${value}" aria-pressed="${active}"><span class="switch-label">${label}</span><span class="switch-track" aria-hidden="true"><span class="switch-knob"></span></span></button>`;
  function warMap() {
    const legendHtml = scenarioLegendMarkup();
    return `<section class="space-shell map-shell map-stage"><div class="map-glitch-overlay" aria-hidden="true"></div>
      <div class="map-console">
        <button type="button" class="sys-button map-mobile-fab" data-space="map-mobile-layers" aria-controls="mapLayers" aria-expanded="${map.mobileLayersOpen}">图层 / 格局</button>
        <aside id="mapLayers" class="layer-panel${map.mobileLayersOpen ? ' is-mobile-open' : ''}">
          <div class="map-mobile-layer-close"><button type="button" class="sys-button" data-space="map-mobile-layers" data-value="close">× 收起</button></div>
          <div class="chamfer-box"><div class="chamfer-inner">
            <fieldset><legend>历史与实绘底图</legend>${manifest.maps.map(item=>choose(h(item.label),'map-base',item.id,map.id===item.id)).join('')}</fieldset>
            <fieldset><legend>未来 / 条件格局</legend>${scenarioMaps.map(item=>choose(h(item.label),'map-base',item.id,map.id===item.id)).join('')}</fieldset>
            <fieldset><legend>光学显示</legend>${mapSwitch(map.holo && hasHolo()?'电子全息图':'实绘原图','map-tone','',map.holo && hasHolo())}
              ${mapSwitch('学院旗徽节点','map-layer','markers',map.markers)}${mapSwitch('跨校组织','map-layer','organizations',map.organizations)}${mapSwitch('战略与秘密连线','map-layer','lines',map.lines)}
              ${mapSwitch('事件热区','map-layer','pulses',map.pulses)}${mapSwitch('未来条件示意','map-layer','showFuture',map.showFuture)}
            </fieldset>
            <div class="map-panel-actions">
              <a class="sys-button" data-map-original href="${h(assetUrl(activeHoloSrc() || manifest.maps[0].src))}" target="_blank" rel="noopener">原尺寸底图</a>
              <button type="button" class="sys-button map-calibration-toggle" data-space="map-calibrate" aria-expanded="${map.calibrating}">校准坐标</button>
            </div>
          </div></div>
          <div class="perspective-badge-hud"><div class="p-tag">ACTIVE CALIBRATION // 当前口径</div><div class="p-name"></div></div>
        </aside>
        <div class="map-desk${isFederation() && map.holo?' is-federation':''}">
          <div id="mapCamera" class="map-camera" tabindex="0" role="region" aria-label="实绘地图，可拖动和缩放，方向键平移">
            <div class="map-world">
              <div class="map-art${map.holo && hasHolo()?' map-art--holo':''}">${manifest.maps.map(item=>{
                return `<img ${item.id===map.id?`src="${h(assetUrl(item.src))}"`:`data-map-file="${h(item.src)}"`} class="asset-image${item.id===map.id?' map-art--current':''}" data-base="${item.id}" aria-hidden="${item.id!==map.id}" alt="${h(item.label)}" width="2752" height="1536" decoding="async" draggable="false">`;
              }).join('')}<img src="${h(assetUrl(activeHoloSrc() || manifest.maps[0].holoSrc || manifest.maps[0].src))}" class="asset-image map-holo-img" alt="阿伦多大陆电子全息战术图" width="2752" height="1536" decoding="async" draggable="false">${renderHoloOverlaySvg()}</div>
              <div class="map-overlay">${mapVectors()}<div class="map-pins">${mapMarkers()}</div></div>
              <div class="fed-macro-title" aria-hidden="true"><div class="fed-macro-cn">阿伦多学院联邦</div><div class="fed-macro-en">ALONDO ACADEMY FEDERATION</div></div>
            </div>
          </div>
          <div class="map-scenario-legend" ${legendHtml?'':'hidden'}>${legendHtml}</div>
          <div class="map-inspection" hidden></div>
          <div class="map-zoom-box"><div class="map-zoom-actions">${choose("+","map-zoom","in",false)}${choose("−","map-zoom","out",false)}${choose("RST","map-reset","",false)}</div>
            <span id="mapReadout" aria-live="polite"></span>
          </div>
          <div class="map-calibration" ${map.calibrating?'':'hidden'}>
            <label>选节点后点击地图，或拖动旗钉 <select id="mapCalSchool">${[...data.academies, ...(read('HM-TOP-0044')?[read('HM-TOP-0044')]:[]), ...data.organizations].map(item=>`<option value="${item.archiveId}" ${map.selected===item.archiveId?'selected':''}>${h(item.name)}</option>`).join('')}</select></label>
            <button type="button" class="sys-button" data-space="map-copy">复制 map-coords.js 坐标配置</button>
            <output id="mapCalReadout"></output><textarea id="mapConfig" aria-label="坐标配置文本" readonly hidden></textarea>
          </div>
        </div>
      </div>
      <div class="map-timeline-deck chamfer" role="group" aria-label="活体纪年推演">
        <div class="tl-cell"><strong class="big-year-num"></strong><span class="alondo-era">ALONDO ERA</span><div class="tension-meta"><span>TENSION</span><output></output></div><div class="tension-track"><div class="tension-fill"></div></div><button type="button" class="sys-button map-mobile-brief-btn" data-space="map-mobile-brief" aria-controls="mapBrief" aria-expanded="${map.mobileBriefOpen}">简报</button></div>
        <div class="tl-cell"><div class="tl-detents">${mapYears.map(([year,label])=>`<button class="tl-year-btn" type="button" data-space="map-year" data-value="${year}" aria-pressed="${map.year===year}" title="${label}"><i class="tl-diamond"></i>${year}</button>`).join('')}</div>
          <button type="button" class="autoplay-btn" data-space="map-play" aria-label="自动推演" aria-pressed="false">▶ 自动推演</button></div>
        <div id="mapBrief" class="tl-cell timeline-briefing-box${map.mobileBriefOpen ? ' is-mobile-open' : ''}"><div class="briefing-header"><strong class="briefing-title"></strong><a href="#relations">关系档案 ↗</a></div><p class="briefing-desc"></p></div>
      </div>
      </section>`;
  }

  const mapDom = () => app.querySelector('.map-camera');
  const isNarrowMap = () => (typeof window.innerWidth === 'number' ? window.innerWidth : 1440) <= 640;
  let mapObserver;

  function activeStageSize(camera) {
    const holo = map.holo && hasHolo();
    const img = camera.querySelector(holo ? '.map-holo-img' : '.map-art--current');
    const { naturalWidth, naturalHeight } = img ?? {};
    let stageH = mapHeight;
    if (img?.complete && naturalWidth > 0 && naturalHeight > 0) {
      stageH = Math.round(mapWidth * naturalHeight / naturalWidth);
    } else if (holo && (map.id === 'academies' || isScenario())) {
      stageH = Math.round(mapWidth * 1080 / 1920);
    } else if (!holo && map.id === 'academies') {
      stageH = Math.round(mapWidth * 1072 / 1920);
    }
    return { stageW: mapWidth, stageH };
  }

  function mapMetrics(camera) {
    const rect = camera.getBoundingClientRect?.();
    const width = rect?.width || 1280;
    const height = rect?.height || 720;
    const narrow = isNarrowMap();
    const { stageW, stageH } = activeStageSize(camera);
    if (!narrow) {
      return { rect, width, height, stageW, stageH, fit: Math.min(width / stageW, height / stageH), baseY: 0, narrow };
    }
    const deckHeight = app.querySelector('.map-timeline-deck')?.getBoundingClientRect?.()?.height || 92;
    const topPad = 48;
    const safeHeight = Math.max(200, height - deckHeight - topPad);
    const fit = Math.min(width / (stageW * 0.62), safeHeight / (stageH * 0.84));
    const baseY = (topPad - deckHeight) / 2 - 10;
    return { rect, width, height, stageW, stageH, fit, baseY, narrow };
  }

  function updateMobileMapPanels() {
    app.querySelector('#mapLayers')?.classList.toggle('is-mobile-open', map.mobileLayersOpen);
    app.querySelector('#mapBrief')?.classList.toggle('is-mobile-open', map.mobileBriefOpen);
    app.querySelector('.map-mobile-fab')?.setAttribute('aria-expanded', String(map.mobileLayersOpen));
    app.querySelector('.map-mobile-brief-btn')?.setAttribute('aria-expanded', String(map.mobileBriefOpen));
  }

  function revealMapYears() {
    if (!isNarrowMap()) return;
    const rail = app.querySelector('.tl-detents');
    const year = rail?.querySelector(`[data-value="${map.year}"]`);
    const bounds = rail?.getBoundingClientRect?.();
    const target = year?.getBoundingClientRect?.();
    if (!bounds || !target) return;
    if (map.year === 1037 || map.year === 1038) rail.scrollLeft = rail.scrollWidth;
    else if (target.left < bounds.left) rail.scrollLeft += target.left - bounds.left - 4;
    else if (target.right > bounds.right) rail.scrollLeft += target.right - bounds.right + 4;
  }

  function applyMapCamera(smooth=false) {
    const camera=mapDom();
    if(!camera)return;
    const world=camera.querySelector('.map-world');
    const {width,height,stageW,stageH,fit,baseY,narrow}=mapMetrics(camera);
    const scale=fit*map.zoom;
    world.style.width = stageW + 'px';
    world.style.height = stageH + 'px';
    world.style.left = `calc(50% - ${stageW / 2}px)`;
    world.style.top = `calc(50% - ${stageH / 2}px)`;
    world.style.setProperty('--pin-scale',(narrow ? .86 : 1)/scale);
    world.classList.toggle('is-enlarged',map.zoom>1.45);
    const deskEl = app.querySelector('.map-desk');
    const isFed = isFederation() && map.holo;
    if (deskEl) {
      deskEl.classList.toggle('is-federation', isFed);
      const t = Math.max(0, Math.min(1, (map.zoom - 1.15) / 0.5));
      const s = t * t * (3 - 2 * t);
      deskEl.style.setProperty('--fed-title-opacity', (0.92 * (1 - s)).toFixed(3));
      deskEl.style.setProperty('--fed-title-scale', (1 + s * 0.14).toFixed(3));
      deskEl.style.setProperty('--fed-title-track', `${(0.36 + s * 0.18).toFixed(3)}em`);
      world.style.setProperty('--fed-minor-opacity', isFed ? (0.34 + s * 0.66).toFixed(3) : '1');
    }
    const xMax=Math.max(width*.2,(stageW*scale-width)/2+width*.22);
    const yMax=Math.max(height*.2,(stageH*scale-height)/2+height*.22);
    const panX = narrow ? Math.max(xMax, stageW * scale / 2) : xMax;
    const panY = narrow ? Math.max(yMax, stageH * scale / 2) : yMax;
    map.x=Math.max(-panX,Math.min(panX,map.x));
    map.y=Math.max(-panY,Math.min(panY,map.y));
    world.classList.toggle('map-world--smooth',smooth&&motion());
    world.style.transform=`translate3d(${map.x}px,${map.y + baseY}px,0) scale(${scale})`;
    const status=app.querySelector('#mapReadout');
    const lat = 46.2 + map.y / (stageH * scale) * 180;
    const lon = 118.4 - map.x / (stageW * scale) * 360;
    status.textContent=narrow ? `${map.zoom.toFixed(2)}x` : `LAT ${Math.abs(lat).toFixed(1)}°${lat < 0 ? 'S' : 'N'} // LON ${Math.abs(lon).toFixed(1)}°${lon < 0 ? 'W' : 'E'} // ${map.zoom.toFixed(2)}x`;
    updateBriefing();
    api.syncUv();
  }
  let playback = 0;
  function updateBriefing() {
    app.querySelectorAll('[data-stance-title]').forEach(title => {
      const record = read(title.dataset.stanceTitle);
      title.textContent = api.stanceFor(record).title || record.name;
    });
    app.querySelectorAll('[data-evidence-intel]').forEach(node => {
      node.innerHTML = richText(api.stanceFor(read(node.dataset.evidenceIntel)).text);
    });
    const deck = app.querySelector('.map-timeline-deck');
    if (!deck) return;
    const scenario = scenarioMeta[map.id];
    const yearEl = deck.querySelector('.big-year-num');
    const eraEl = deck.querySelector('.alondo-era');
    deck.classList.toggle('is-conditional-timeline', Boolean(scenario));
    if (scenario) {
      const record = { archiveId: scenario.overlayId, name: scenario.fallbackTitle, summary: scenario.fallbackTitle };
      const briefing = api.stanceFor(record);
      app.querySelector('.perspective-badge-hud .p-name').textContent = briefing.stance.full;
      yearEl.textContent = scenario.code;
      eraEl.textContent = `CONDITIONAL // ${scenario.era}`;
      deck.querySelector('.tension-meta output').textContent = scenario.tension + '%';
      deck.querySelector('.tension-fill').style.width = scenario.tension + '%';
      deck.querySelector('.briefing-title').textContent = briefing.title || scenario.fallbackTitle;
      deck.querySelector('.briefing-desc').innerHTML = richText(briefing.text);
      return;
    }
    const step = mapYears.findIndex(([year]) => year === map.year);
    const record = mapYearOverlayRecord[map.year]?.() || orderedTimeline(data.events).filter(event => eventYear(event) <= map.year).at(-1);
    const briefing = api.stanceFor(record);
    app.querySelector('.perspective-badge-hud .p-name').textContent = briefing.stance.full;
    const tension = [22, 42, 56, 70, 82, 95][step < 0 ? 4 : step];
    yearEl.textContent = map.year;
    eraEl.textContent = 'ALONDO ERA';
    deck.querySelector('.tension-meta output').textContent = tension + '%';
    deck.querySelector('.tension-fill').style.width = tension + '%';
    deck.querySelector('.briefing-title').textContent = briefing.title || record.name;
    deck.querySelector('.briefing-desc').innerHTML = richText(briefing.text);
  }

  function stopPlayback() {
    if (!playback) return;
    clearInterval(playback);
    playback = 0;
    const button = app.querySelector('[data-space="map-play"]');
    if (!button) return;
    button.textContent = '▶ 自动推演';
    button.setAttribute('aria-pressed','false');
  }

  function togglePlayback(button) {
    if (playback) return stopPlayback();
    if (map.year === mapYears.at(-1)[0]) setMapYear(mapYears[0][0]);
    button.textContent = '❚❚ 暂停';
    button.setAttribute('aria-pressed','true');
    playback = setInterval(() => {
      const next = mapYears[mapYears.findIndex(([year]) => year === map.year) + 1];
      if (next) setMapYear(next[0]);
      if (!next || next === mapYears.at(-1)) stopPlayback();
    }, 1800);
  }
  function updateMap() {
    const camera=mapDom();
    if(!camera)return;
    app.querySelector('.map-inspection').hidden=true;
    camera.querySelectorAll('[data-base]').forEach(image=>{
      const active=image.dataset.base===map.id;
      if(active&&!image.getAttribute('src')) image.src=assetUrl(image.dataset.mapFile);
      image.classList.toggle('map-art--current',active);
      image.setAttribute('aria-hidden',String(!active));
    });
    const holoReady = map.holo && hasHolo();
    const holoImg = camera.querySelector('.map-holo-img');
    if (holoImg && activeHoloSrc()) holoImg.src = assetUrl(activeHoloSrc());
    const holoSvg = camera.querySelector('.map-holo-annotations');
    if (holoSvg) holoSvg.outerHTML = renderHoloOverlaySvg();
    camera.querySelector('.map-art').classList.toggle('map-art--holo', holoReady);
    camera.querySelector('.map-overlay').innerHTML=mapVectors()+`<div class="map-pins">${mapMarkers()}</div>`;
    api.bindAssets(camera.querySelector('.map-overlay'));
    const entry = findMapEntry(map.id);
    app.querySelector('[data-map-original]').href=assetUrl(holoReady ? activeHoloSrc() : (entry?.src || manifest.maps[0].src));
    const legendEl = app.querySelector('.map-scenario-legend');
    if (legendEl) {
      const legendHtml = scenarioLegendMarkup();
      legendEl.innerHTML = legendHtml;
      legendEl.hidden = !legendHtml;
    }
    app.querySelectorAll('[data-space^="map-"]').forEach(button=>{
      const value=button.dataset.value;
      if(button.dataset.space==='map-tone') {
        button.querySelector('.switch-label').textContent=holoReady?'电子全息图':'实绘原图';
        button.setAttribute('aria-pressed',String(holoReady));
      } else if(button.dataset.space==='map-base')button.setAttribute('aria-pressed',String(value===map.id));
      else if(button.dataset.space==='map-year')button.setAttribute('aria-pressed',String(!isScenario() && Number(value)===map.year));
      else if(button.dataset.space==='map-layer')button.setAttribute('aria-pressed',String(map[value]));
    });
    app.querySelector('.map-calibration').hidden=!map.calibrating;
    app.querySelector('.map-calibration-toggle').setAttribute('aria-expanded',String(map.calibrating));
    updateUv(0,0,false);
    refreshCalibration();
    applyMapCamera();
  }
  function setMapYear(year) {
    const step=mapYears.find(item=>item[0]===year);
    if(!step)return;
    map.year=year;
    map.id=step[2];
    Object.assign(map,{zoom:1,x:0,y:0});
    updateMap();
    revealMapYears();
  }
  function zoomMap(factor, clientX, clientY) {
    const camera = mapDom();
    if (!camera) return;
    const {rect,width,height,baseY}=mapMetrics(camera);
    const x=clientX===undefined?0:clientX-(rect?.left ?? 0)-width/2;
    const y=clientY===undefined?0:clientY-(rect?.top ?? 0)-height/2-baseY;
    const next=Math.max(.65,Math.min(3.2,map.zoom*factor));
    const ratio=next/map.zoom;
    map.x=x+(map.x-x)*ratio;
    map.y=y+(map.y-y)*ratio;
    map.zoom=next;
    applyMapCamera();
  }
  function focusMap(id) {
    const camera=mapDom(), source=mapPoint(id);
    if(!camera||!source)return;
    const {stageW,stageH,fit}=mapMetrics(camera);
    map.zoom=Math.max(1.18,map.zoom);
    // Mobile focus centers the pin in the safe area established by the camera's baseY.
    const scale=fit*map.zoom;
    map.x=(50-source[0])*stageW*scale/100;
    map.y=(50-source[1])*stageH*scale/100;
    camera.querySelectorAll('[data-map-pin]').forEach(pin=>pin.classList.toggle('is-localized',pin.dataset.mapPin===id));
    applyMapCamera(true);
  }
  function refreshCalibration() {
    const output=app.querySelector('#mapCalReadout');
    if(!output)return;
    const [x,y]=mapPoint(map.selected);
    output.textContent=`${map.selected} · ${x.toFixed(2)}%, ${y.toFixed(2)}%`;
  }
  function mapConfiguration() {
    const historical = { ...coordinates.historical };
    for (const [id, values] of Object.entries(map.coords)) {
      if(id!=='academies') historical[id]={...historical[id],...values};
    }
    return `window.SYS774_MAP_COORDS = ${JSON.stringify({
      academies:{...coordinates.academies,...Object.fromEntries(Object.entries(map.coords.academies??{}).filter(([id])=>id.startsWith('HM-ACA')))},
      organizations:{...coordinates.organizations,...Object.fromEntries(Object.entries(map.coords.academies??{}).filter(([id])=>id.startsWith('HM-ORG')))}, historical, lines:coordinates.lines
    },null,2)};`;
  }
  async function copyMap() {
    const field=app.querySelector('#mapConfig');
    field.value=mapConfiguration();
    field.hidden=false;
    field.select();
    let copied=false;
    try {
      if(navigator.clipboard?.writeText){
        await navigator.clipboard.writeText(field.value);
        copied=true;
      }
    } catch { /* file:// hosts can deny the async clipboard */ }
    if(!copied)try{copied=document.execCommand('copy');}catch{ /* expose the text for keyboard copying */ }
    if(field.isConnected)app.querySelector('#mapCalReadout').textContent=copied?'已复制坐标配置。':'坐标已选中，可按 Ctrl+C 复制。';
  }
  function bindMap() {
    const camera=mapDom();
    if(!camera)return;
    camera.querySelectorAll('.map-art img').forEach(img => {
      img.addEventListener('load', () => applyMapCamera());
    });
    mapObserver?.disconnect();
    if (typeof ResizeObserver === 'function') {
      mapObserver = new ResizeObserver(() => applyMapCamera());
      mapObserver.observe(camera);
    }
    applyMapCamera();
    revealMapYears();
    updateUv(0,0,false);
    const markLinks=id=>{
      const labels=[];
      camera.querySelectorAll('[data-map-line]').forEach(line=>{
        const visible=map.lines && (!line.dataset.secret || document.body.dataset.stance!=='1');
        const active=visible && !!id && [line.dataset.from,line.dataset.to].includes(id);
        line.classList.toggle('is-lit',active);
        if(active)labels.push(read(line.dataset.from).name+' · '+line.textContent.trim()+' · '+read(line.dataset.to).name);
      });
      const panel=app.querySelector('.map-inspection');
      panel.hidden=!labels.length;
      panel.textContent=labels.join('\n');
    };
    for(const [enter,leave] of [['pointerover','pointerout'],['focusin','focusout']]){
      camera.addEventListener(enter,e=>markLinks(e.target.closest('[data-map-pin]')?.dataset.mapPin));
      camera.addEventListener(leave,e=>markLinks(e.relatedTarget?.closest?.('[data-map-pin]')?.dataset.mapPin));
    }
    const pointers=new Map();
    let drag, suppressClick=false;
    camera.addEventListener('wheel',event=>{
      event.preventDefault();
      zoomMap(Math.exp(-event.deltaY*(event.deltaMode?15:1)/650),event.clientX,event.clientY);
    },{passive:false});
    camera.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      suppressClick=false;
      pointers.set(event.pointerId,[event.clientX,event.clientY]);
      if(!drag)drag={x:event.clientX,y:event.clientY,move:false,pin:map.calibrating && event.target.closest('[data-map-pin]')};
      if(drag.pin){map.selected=drag.pin.dataset.mapPin;app.querySelector('#mapCalSchool').value=map.selected;}
    });
    camera.addEventListener('pointermove',event=>{
      const old=pointers.get(event.pointerId);
      if(!old||!drag)return;
      const current=[event.clientX,event.clientY];
      pointers.set(event.pointerId,current);
      if(drag.pin){
        const bounds=camera.querySelector('.map-world')?.getBoundingClientRect?.();
        if (!bounds?.width || !bounds.height) return;
        const percent=v=>Number(Math.max(0,Math.min(100,v)).toFixed(2));
        const x=percent((current[0]-bounds.left)/bounds.width*100),y=percent((current[1]-bounds.top)/bounds.height*100);
        map.coords[map.id]??={};map.coords[map.id][map.selected]=[x,y];
        drag.pin.style.left=x+'%';drag.pin.style.top=y+'%';refreshCalibration();drag.move=true;
      }else if(pointers.size===2){
        const other=[...pointers.entries()].find(([id])=>id!==event.pointerId)[1];
        zoomMap(Math.hypot(current[0]-other[0],current[1]-other[1])/Math.max(1,Math.hypot(old[0]-other[0],old[1]-other[1])),(current[0]+other[0])/2,(current[1]+other[1])/2);
        drag.move=true;
      }else{
        if(!drag.move&&Math.hypot(current[0]-drag.x,current[1]-drag.y)<5)return;
        map.x+=current[0]-old[0];map.y+=current[1]-old[1];
        drag.move=true;
        applyMapCamera();
      }
      if(!camera.hasPointerCapture(event.pointerId))camera.setPointerCapture(event.pointerId);
    });
    const end=event=>{
      if(!pointers.delete(event.pointerId))return;
      if(!pointers.size){suppressClick=drag?.move; if(drag?.pin && drag.move)updateMap(); drag=null;}
    };
    camera.addEventListener('pointerup',end);
    camera.addEventListener('pointercancel',end);
    camera.addEventListener('pointerleave',event=>{if(!camera.hasPointerCapture(event.pointerId))end(event);});
    camera.addEventListener('click',event=>{
      if(suppressClick){suppressClick=false;return;}
      const pin=event.target.closest('[data-map-pin]');
      if(map.calibrating && event.detail!==0){
        const rect=camera.querySelector('.map-world')?.getBoundingClientRect?.();
        if (!rect?.width || !rect.height) return;
        const x=(event.clientX-rect.left)/rect.width*100,y=(event.clientY-rect.top)/rect.height*100;
        if(x<0||x>100||y<0||y>100)return;
        map.coords[map.id]??={};
        map.coords[map.id][map.selected]=[Number(x.toFixed(2)),Number(y.toFixed(2))];
        updateMap();
        return;
      }
      const targetId = pin?.dataset.mapPin ?? event.target.closest('[data-holo-entity]')?.dataset.holoEntity;
      if (!targetId) return;
      pin?.focus({preventScroll:true});
      map.highlighted = targetId;
      focusMap(targetId);
      const openOpts = targetId === 'HM-ACA-0001' && isWw1Era()
        ? { era: 'ww1' }
        : targetId === 'HM-ORG-0005' && isColdWar()
          ? { scenario: 'coldwar' }
          : undefined;
      api.openEntity(targetId, openOpts);
    });
    app.querySelector('#mapCalSchool').onchange=event=>{map.selected=event.target.value;refreshCalibration();};
  }
  function updateUv(x,y,active) {
    const world=app.querySelector('.map-world');
    if(!world)return;
    const svg=world.querySelector('.map-vectors');
    const secret=svg?.querySelector('.map-secret-lines');
    if(!svg||!secret)return;
    if(document.body.dataset.stance==='1'){
      const panel=app.querySelector('.map-inspection');
      if(!panel.hidden && svg.querySelector('.map-classified.is-lit'))panel.hidden=true;
    }
    secret.toggleAttribute('hidden', !map.lines && !(active && map.year === 1038));
    if(!map.lines || document.body.dataset.stance==='1')secret.setAttribute('clip-path','url(#mapUvSpot)');
    else secret.removeAttribute('clip-path');
    const circle=svg.querySelector('#mapUvSpot circle');
    const bounds=world.getBoundingClientRect?.();
    if(!active||!bounds?.width||!bounds.height){circle.setAttribute('r','0');return;}
    circle.setAttribute('cx', (x-bounds.left)/bounds.width*mapWidth);
    circle.setAttribute('cy', (y-bounds.top)/bounds.height*mapHeight);
    circle.setAttribute('r', 120/bounds.width*mapWidth);
  }

  const chronoId = 'CHRONO-1035-1038';
  const chronoEvents = [
    [1035,'清障行动开始','HM-EVT-0030'],
    [1036,'阵营合作加深','HM-EVT-0031'],
    [1037,'叶至明担任领导人','HM-EVT-0032'],
    [1038,'砺铁秘密协定曝光','HM-EVT-0033']
  ];

  const mergedTopicMap = {
    'HM-TOP-0031':'HM-ACA-0001','HM-TOP-0032':'HM-ACA-0002','HM-TOP-0033':'HM-ACA-0003',
    'HM-TOP-0034':'HM-ACA-0004','HM-TOP-0035':'HM-ACA-0006','HM-TOP-0036':'HM-ACA-0005',
    'HM-TOP-0037':'HM-ACA-0010','HM-TOP-0038':'HM-ACA-0011','HM-TOP-0039':'HM-ACA-0009'
  };
  const caseLayouts = [
    {
      'HM-ORG-0003': [1.8, 5, -1.2], 'HM-ORG-0002': [19.8, 6, 0.9],
      'HM-ACA-0004': [1.8, 36, 1.1], 'HM-ACA-0005': [19.8, 37, -1.0],
      'HM-ORG-0008': [1.8, 67, -0.8], 'HM-ACA-0006': [19.8, 68, 1.3],
      'HM-ACA-0010': [41.2, 5, 0.6], 'HM-TOP-0046': [40.0, 35, -0.9],
      'HM-TOP-0044': [41.2, 68, 1.0],
      'HM-ORG-0004': [62.6, 5, -1.1], 'HM-ACA-0011': [80.6, 6, 1.2],
      'HM-ACA-0003': [62.6, 36, 0.8], 'HM-ACA-0002': [80.6, 37, -1.3],
      'HM-ORG-0006': [62.6, 67, -0.9], 'HM-ACA-0001': [80.6, 68, 1.1]
    },
    {
      'HM-TOP-0043': [3.0, 10, -1.4], 'HM-TOP-0040': [23.0, 7, 1.0],
      'HM-TOP-0041': [3.0, 54, 1.2], 'HM-TOP-0042': [23.0, 56, -0.9],
      'HM-ORG-0005': [44.5, 12, -0.7], 'HM-ACA-0009': [44.5, 53, 0.9],
      'HM-ACA-0011': [76.0, 32, -1.3]
    },
    {
      'HM-ORG-0007': [40.0, 7, 0],
      'HM-ACA-0008': [8.0, 26, -1.3], 'HM-ACA-0007': [72.0, 26, 1.3],
      'HM-TOP-0044': [22.0, 56, 0.8], 'HM-ACA-0010': [58.0, 56, -0.8]
    }
  ];
  const caseALinks = [
    ['HM-ORG-0003', 'HM-ACA-0004', '高校联盟主导'],
    ['HM-ORG-0003', 'HM-ACA-0005', '军事成员'],
    ['HM-ORG-0002', 'HM-ACA-0004', '亲砺锋协作'],
    ['HM-ACA-0004', 'HM-TOP-0046', '774-29 原件', '秘密'],
    ['HM-ACA-0004', 'HM-ACA-0005', '秘密协定 / 暗中援助', '秘密'],
    ['HM-ACA-0005', 'HM-ACA-0003', '1038 边界救助与曝光', '秘密'],
    ['HM-ACA-0004', 'HM-ORG-0008', '高压托管支持'],
    ['HM-ACA-0010', 'HM-TOP-0044', '中立走廊缓冲'],
    ['HM-ORG-0004', 'HM-ACA-0002', '同盟核心'],
    ['HM-ORG-0004', 'HM-ACA-0011', '战时盟友'],
    ['HM-ACA-0002', 'HM-ORG-0006', '1036 学生线合作'],
    ['HM-ORG-0008', 'HM-ORG-0006', '乌尔斯清障对抗']
  ];
  const caseBLinks = [
    ['HM-ORG-0005', 'HM-ACA-0009', '联约核心成员'],
    ['HM-ORG-0005', 'HM-TOP-0040', '齐尔曼事件发起校'],
    ['HM-ORG-0005', 'HM-TOP-0043', '西北联约成员'],
    ['HM-ORG-0005', 'HM-TOP-0041', '西北联约成员'],
    ['HM-ORG-0005', 'HM-TOP-0042', '西北联约成员'],
    ['HM-ACA-0009', 'HM-TOP-0040', '西扩停战与转和'],
    ['HM-ACA-0009', 'HM-ACA-0011', '东线摩擦 / 东扩对峙', '秘密'],
    ['HM-ORG-0005', 'HM-ACA-0011', '东线防务警戒']
  ];
  const caseCLinks = [
    ['HM-ORG-0007', 'HM-ACA-0008', '联邦直属学院'],
    ['HM-ORG-0007', 'HM-ACA-0007', '联邦直属 · 治安防卫'],
    ['HM-ORG-0007', 'HM-TOP-0044', '中央驻地 · 阿伦多中央区'],
    ['HM-ORG-0007', 'HM-ACA-0010', '协商并入核心直辖区'],
    ['HM-ACA-0010', 'HM-TOP-0044', '原中立走廊纽带']
  ];
  const cases = [
    { label:'砺铁密约', links:caseALinks, zones:['高校联盟', '中立缓冲走廊', '学院同盟'] },
    { label:'北境格局', links:caseBLinks, zones:['联约合作圈 // WEST PACT CLUSTER', '东线对峙 // NORTHPORT'] },
    { label:'未来联邦', links:caseCLinks, zones:['公衡学院', '联邦中枢', '守望学院'] }
  ].map((item, index)=>({...item, ids:Object.keys(caseLayouts[index])}));
  const evidence={preset:0,lamp:true,lines:true,positions:[{},{},{}],z:0,extra:[],selected:'',mouseX:720,mouseY:460};
  const evidenceIds=()=>[...cases[evidence.preset].ids,...evidence.extra];
  const desk=()=>app.querySelector('.evidence-field');
  const positions=()=>evidence.positions[evidence.preset];
  const evidenceTarget=id=>{
    const mapped = mergedTopicMap[id] ?? id;
    return chronoEvents.some(([, ,eventId])=>eventId===mapped)?chronoId:mapped;
  };
  const pin='<i class="pushpin" aria-hidden="true"></i>';
  const deskRedaction=item=>{
    const {note}=api.stanceFor(item);
    return `<div class="redacted-block">${api.uvNote(note || '',true,'[REDACTED // UV-365]')}</div>`;
  };

  function evidenceCard(id) {
    const item=read(id);
    const chrono=id===chronoId;
    const treaty=id==='HM-TOP-0046';
    const title=chrono?'时代断面记录 // 1035–1038':treaty?'《砺铁互助协议》残页':item.name;
    const kind=chrono?'chrono':treaty?'treaty':'folder';
    const start=`<article class="evidence-item ${kind}-card${id===evidence.selected?' locate-pulse':''}" data-evidence-card="${id}" tabindex="0" aria-label="${h(title)}">`;
    if(chrono) return `${start}<div class="chrono-body">${pin}<h2 class="chrono-title">${title}</h2>
      <div>${chronoEvents.map(([year,label,eventId])=>`<button type="button" class="chrono-row" data-open="${eventId}"><span class="chrono-yr">${year}</span><span class="chrono-ev-title">${label}</span></button>`).join('')}</div>
      ${deskRedaction(read('HM-EVT-0033'))}</div></article>`;
    const footer=`<div class="folder-footer"><span class="folder-code-mini">${id}</span><button type="button" class="open-dossier-btn" data-open="${id}">摊开卷宗</button></div>`;
    const faction=evidence.preset===2&&id==='HM-TOP-0044'?'中央驻地 · 阿伦多中央区':item.camp || item.dateLabel || '';
    const intel=`<p class="folder-intel" data-evidence-intel="${id}">${richText(api.stanceFor(item).text)}</p>`;
    if(treaty) return `${start}${pin}<div class="treaty-body"><i class="treaty-crease" aria-hidden="true"></i><span class="crimson-stamp">CONFIDENTIAL</span><h2 class="folder-name">${title}</h2>
      ${intel}${deskRedaction(item)}${footer}</div></article>`;
    return `${start}<i class="folder-tab" aria-hidden="true">${id}</i><div class="folder-body"><i class="tape-strip" aria-hidden="true"></i>${pin}
      <header class="folder-header"><div class="emblem-frame">${item.image?assetFrame(item.image,''):''}</div><div class="folder-title-wrap"><div class="folder-faction">${h(faction)}</div><h2 class="folder-name">${h(title)}</h2></div></header>
      ${intel}${deskRedaction(item)}${footer}</div></article>`;
  }
  function trackDeskPointer(x,y) {
    if(!desk())return;
    evidence.mouseX=x;
    evidence.mouseY=y;
    document.body.style.setProperty('--mx',x+'px');
    document.body.style.setProperty('--my',y+'px');
    updateDeskHud();
  }
  function updateDeskHud() {
    const readout=app.querySelector('.desk-bottom-hud output');
    const coordinate=value=>String(Math.round(value)).padStart(4,'0');
    if(readout)readout.textContent=`X: ${coordinate(evidence.mouseX)} Y: ${coordinate(evidence.mouseY)} // LAMP: ${evidence.lamp?'COLD-TUNGSTEN':'AMBIENT'}`;
  }
  function evidenceDesk() {
    return `<section class="space-shell evidence-shell">
      <div class="space-bar desk-toolbar" role="group" aria-label="案卷">${cases.map((item,index)=>choose(`案卷 ${['A', 'B', 'C'][index]} · ${item.label}`,'case-preset',index,evidence.preset===index)).join('')}
      ${choose(evidence.lamp?'全局照明':'暗室台灯','case-lamp','',evidence.lamp)}${choose('关系红线','case-lines','',evidence.lines)}${choose('复位桌面','case-reset','',false)}</div>
      <div class="desk-ruler-top" aria-hidden="true"><span>SYS 774-29 // DESK 03</span><span>ARCHIVE LEVEL 3</span></div><div class="desk-ruler-left" aria-hidden="true"></div>
      <div class="evidence-scroll desk-viewport"><div class="evidence-field desk-canvas case-${['a', 'b', 'c'][evidence.preset]}${evidence.lamp?' evidence-field--lamp':''}" role="region" aria-label="可拖动的卷宗桌面">
        <div class="desk-zones" aria-hidden="true">${cases[evidence.preset].zones.map(zone=>`<span>${h(zone)}</span>`).join('')}</div>
        <div class="desk-etched-mark" aria-hidden="true"><b class="big-cn">寒芒终尽</b><span class="sub-en">THE LAST COLD GLEAM // DESK 03</span></div><svg class="evidence-wires yarn-svg-layer" aria-hidden="true"></svg>${evidenceIds().map(evidenceCard).join('')}</div></div>
        <div class="cold-lamp-overlay" aria-hidden="true"></div>
        <div class="desk-bottom-hud"><span>DRAG CARDS TO INSPECT // DOUBLE-CLICK TO OPEN BINDER // HOLD RIGHT-CLICK OR UV-365 TO REVEAL</span><output></output></div></section>`;
  }
  function evidencePosition(card) {
    return positions()[card.dataset.evidenceCard] ??= {x:Number(card.dataset.deskX),y:Number(card.dataset.deskY),z:0};
  }
  function positionCard(field,card,state) {
    state.x=Math.max(5,Math.min(state.x,field.offsetWidth-card.offsetWidth-5));
    state.y=Math.max(5,Math.min(state.y,field.offsetHeight-card.offsetHeight-5));
    card.dataset.deskX=state.x;
    card.dataset.deskY=state.y;
    card.style.transform=`translate3d(${state.x}px,${state.y}px,0) rotate(var(--angle))`;
    card.style.zIndex=Math.min(32,22+state.z);
  }
  function layoutEvidence(animate=false) {
    const field=desk();
    if(!field)return;
    field.classList.toggle('evidence-field--return',animate&&motion());
    const layout=caseLayouts[evidence.preset];
    const viewportHeight=field.parentElement?.clientHeight ?? 0;
    const baseHeight=Math.max(viewportHeight,evidence.preset===0?820:620);
    const width=field.offsetWidth;
    const cards=[...field.querySelectorAll('[data-evidence-card]')].map((card,z)=>{
      const id=card.dataset.evidenceCard;
      const [x,y,angle]=layout[id] ?? [3,100,0];
      card.style.setProperty('--rest-angle',angle+'deg');
      return {card,id,x:x*width/100,y:y*baseHeight/100,z,extra:!layout[id]};
    }).sort((a,b)=>a.y-b.y);
    const placed=[];
    let maxCardBottom=0;
    cards.forEach(entry=>{
      const {card,id,x,z,extra}=entry;
      let y=extra ? Math.max(baseHeight,maxCardBottom+32) : entry.y;
      // Keep the listed coordinates wherever the measured cards leave enough clearance.
      for(const previous of placed){
        if(x<previous.x+previous.card.offsetWidth+12 && x+card.offsetWidth+12>previous.x){
          y=Math.max(y,previous.y+previous.card.offsetHeight+16);
        }
      }
      placed.push({...entry,y});
      maxCardBottom=Math.max(maxCardBottom,y+card.offsetHeight,(positions()[id]?.y ?? 0)+card.offsetHeight);
    });
    const height=`${Math.ceil(Math.max(baseHeight,maxCardBottom+32))}px`;
    if(field.style.height!==height)field.style.height=height;
    placed.forEach(({card,id,x,y,z})=>positionCard(field,card,positions()[id] ?? {x,y,z}));
    drawWires();
  }
  function drawWires() {
    const field=desk();
    if(!field)return;
    const svg=field.querySelector('.evidence-wires');
    const cards=new Map([...field.querySelectorAll('[data-evidence-card]')].map(card=>[card.dataset.evidenceCard,card]));
    const relations=evidence.lines?cases[evidence.preset].links
      .filter(([fromId,toId])=>cards.has(fromId)&&cards.has(toId))
      .map(([fromId,toId,relationType,visibility])=>({archiveId:fromId+'_'+toId,fromId,toId,relationType,visibility})):[];
    const bounds=field.getBoundingClientRect?.();
    svg.setAttribute('viewBox',`0 0 ${field.clientWidth} ${field.clientHeight}`);
    const anchors=new Map();
    if(bounds&&relations.length)cards.forEach((card,id)=>{
      const pin=card.querySelector('.pushpin')?.getBoundingClientRect?.();
      if(pin)anchors.set(id,[pin.left+pin.width/2-bounds.left,pin.top+pin.height/2-bounds.top]);
    });
    svg.innerHTML=relations.filter(row=>anchors.has(row.fromId)&&anchors.has(row.toId)).map(row=>{
      const [x1,y1]=anchors.get(row.fromId),[x2,y2]=anchors.get(row.toId);
      const sag=Math.min(72,Math.max(24,Math.hypot(x2-x1,y2-y1)*.14));
      const x=(x1+x2)/2,y=(y1+y2)/2+sag;
      const tagWidth=Math.max(76,row.relationType.length*10.5+16);
      return `<g data-wire="${row.archiveId}" data-endpoints="${row.fromId} ${row.toId}" class="${[row.fromId,row.toId].includes(field.dataset.activeCard)?'wire-active ':''}${row.visibility==='秘密'?'evidence-wire-secret':''}"><path class="yarn-shadow" d="M${x1} ${y1+5} Q${x} ${y+5} ${x2} ${y2+5}"/><path class="yarn-string${row.visibility==='秘密'?' secret-line':''}" d="M${x1} ${y1} Q${x} ${y} ${x2} ${y2}"/><g class="yarn-tag-group${row.visibility==='秘密'?' is-secret':''}" transform="translate(${x} ${(y1+y2+2*y)/4})"><rect class="yarn-tag-bg" x="${-tagWidth/2}" y="-9.5" width="${tagWidth}" height="19"/><text class="yarn-tag-text" text-anchor="middle" y="0.5">${h(row.relationType)}</text></g></g>`;
    }).join('');
  }
  let wireFrame=0;
  function refreshWires() {
    if(wireFrame)return;
    wireFrame=requestAnimationFrame(()=>{wireFrame=0;drawWires();api.syncUv();});
  }
  let evidenceObserver;
  function bindEvidence() {
    const field=desk();if(!field)return;
    layoutEvidence();
    requestAnimationFrame(()=>{if(field.isConnected)drawWires();});
    evidenceObserver?.disconnect();
    evidenceObserver=new ResizeObserver(()=>layoutEvidence());
    evidenceObserver.observe(field);
    updateDeskHud();
    let drag;
    let lastClick;
    const emphasis=id=>{
      field.dataset.activeCard=id||'';
      field.querySelectorAll('[data-endpoints]').forEach(g=>g.classList.toggle('wire-active',g.dataset.endpoints.split(' ').includes(id)));
    };
    field.addEventListener('pointerover',e=>{if(!drag)emphasis(e.target.closest('[data-evidence-card]')?.dataset.evidenceCard);});
    field.addEventListener('pointerleave',()=>{if(!drag)emphasis('');});
    field.addEventListener('pointerdown',event=>{
      const card=event.target.closest('[data-evidence-card]');
      if (!card || drag || event.button !== 0 || event.target.closest('button, a, input, textarea, select')) return;
      event.preventDefault();
      field.classList.add('is-dragging');
      window.getSelection?.()?.removeAllRanges?.();
      try { field.setPointerCapture(event.pointerId); } catch { /* Pointer already ended. */ }
      const state=evidencePosition(card);
      state.z=++evidence.z;positionCard(field,card,state);
      drag={id:event.pointerId,card,state,x:event.clientX-state.x,y:event.clientY-state.y,startX:event.clientX,startY:event.clientY,moved:false};
      field.classList.remove('evidence-field--return');
      card.classList.add('is-dragged');emphasis(card.dataset.evidenceCard);refreshWires();
      card.focus({preventScroll:true});
    });
    field.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId)return;
      drag.moved ||= Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4;
      drag.state.x=event.clientX-drag.x;drag.state.y=event.clientY-drag.y;
      positionCard(field,drag.card,drag.state);refreshWires();
    });
    const release=event=>{
      if(drag?.id!==event.pointerId)return;
      const { card, moved } = drag;
      const hovered = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-evidence-card]');
      drag = null;
      card.classList.remove('is-dragged');
      field.classList.remove('is-dragging');
      emphasis(hovered?.dataset.evidenceCard);
      refreshWires();
      // Field capture retargets click events, so pair stationary releases on the same card.
      if (event.type !== 'pointerup' || moved || hovered !== card) {
        lastClick = undefined;
        return;
      }
      if (lastClick?.card === card && event.timeStamp - lastClick.time < 500) {
        lastClick = undefined;
        if(card.dataset.evidenceCard!==chronoId)api.openEntity(card.dataset.evidenceCard);
      } else lastClick = { card, time: event.timeStamp };
    };
    field.addEventListener('transitionend',event=>{if(event.propertyName==='transform')refreshWires();});
    field.addEventListener('pointerup',release);
    field.addEventListener('pointercancel',release);
    field.addEventListener('lostpointercapture',release);
  }

  const blade={tab:'schools',group:0,selected:'HM-ACA-0001',galleryId:'HM-ACA-0001',galleryIndex:{}};
  const galleryIds=Object.keys(manifest.academyGalleries);
  const groups = [
    ['HM-ACA-0001', 'HM-ACA-0002', 'HM-ACA-0003', 'HM-ACA-0004', 'HM-ACA-0005', 'HM-ACA-0006'],
    ['HM-ACA-0009', 'HM-TOP-0043', 'HM-TOP-0040', 'HM-TOP-0041', 'HM-TOP-0042'],
    ['HM-ACA-0010', 'HM-ACA-0011', 'HM-ACA-0008', 'HM-ACA-0007']
  ].map(ids => ids.map(read).filter(Boolean));
  const bladeRoleTag = {
    'HM-ACA-0010': { text: '中立独立强校', tone: 'verified' },
    'HM-ACA-0011': { text: '东线独立强校', tone: 'verified' },
    'HM-ACA-0008': { text: '未来联邦直属', tone: 'conditional' },
    'HM-ACA-0007': { text: '未来联邦直属', tone: 'conditional' }
  };
  function bladeSchool(school) {
    const id=school.archiveId;
    const role = bladeRoleTag[id];
    const issues = school.issues?.length ? school.issues : school.paragraphs?.length ? school.paragraphs : [school.summary];
    const mapLink = mapPoint(id) ? navButton('沙盘定位','war-map',id) : navButton('沙盘定位 · 联约','war-map','HM-ORG-0005');
    const gallery=manifest.academyGalleries[id];
    const people=data.people.filter(p=>p.affiliation===school.name || id==='HM-ACA-0001' && p.affiliation==='乌尔斯联合阵线');
    return `<div class="blade-content blade-school slice-expanded">
      ${school.image ? assetFrame(school.image, '', { slot: 'blade-watermark slice-watermark' }) : ''}
      <div class="blade-content__inner">${assetFrame(school.image,school.name,{slot:'school-standard'})}<span class="file-no">${id}</span><h2>${h(school.name)}</h2>
      <div class="ice-badges">${role ? stamp(role.text,role.tone) : ''}${stamp(school.camp || '联合自卫公约','verified')}${formal(school)}${stamp(school.archiveStatus || '西北联约四校 · 学生会体制',school.playable===false?'conditional':'verified')}</div>
      <p class="blade-government">${h(school.summary)}</p>${stancePanel(school,false,true)}
      <div class="space-actions">${mapLink}${navButton('证物台定位','evidence-desk',id)}
      ${academyEquipmentButton(school)}${openButton('展开完整档案',id)}</div></div>
      <aside class="blade-intel"><h3>核心议题</h3><ol>${issues.slice(0,3).map(x=>`<li>${h(x)}</li>`).join('')}</ol>
      ${people.length?`<h3>关联人物</h3><div class="space-actions">${people.map(p=>openButton(h(p.name)+(p.narrativeScope?.includes('路线')?' · 路线':''),p.archiveId)).join('')}</div>`:''}
      ${gallery?`<button class="group-preview" data-gallery-optics="${id}">${assetFrame(gallery[0].src,gallery[0].title,{slot:'group-thumb'})}<span>学院群像 · ${gallery.length} 图 ↗</span></button>`:''}</aside></div>`;
  }
  function bladeGallery(school) {
    const gallery=manifest.academyGalleries[school.archiveId], index=blade.galleryIndex[school.archiveId]??0;
    const image=gallery[index],label=image.label??image.title;
    const isUlrs=school.archiveId==='HM-ACA-0001';
    const title=isUlrs?'乌尔斯艺术学院':school.name;
    const subtitle=isUlrs?'学生群像 · 艺术学院时期':label;
    return `<div class="blade-content blade-content--gallery slice-expanded" data-aspect="${image.width>=image.height?'wide':'tall'}">${assetFrame(image.src,label,{slot:'blade-portrait',original:true,eager:true})}
      <div class="blade-gallery-caption"><span class="file-no">${school.archiveId} · ${index+1}/${gallery.length}</span><h2>${h(title)}</h2><p>${h(subtitle)}</p>
      <div class="space-actions">${gallery.length>1?gallery.map((photo,i)=>choose(`第 ${i+1} 张`,'blade-photo',i,i===index)).join(''):''}
      <button type="button" class="sys-button" data-gallery-optics="${school.archiveId}">阅片台无裁切看原图</button>${openButton('展开学院档案',school.archiveId)}</div></div></div>`;
  }
  const factionColorById = {
    'HM-ACA-0001': '#AB4D53', 'HM-ACA-0002': '#7E708E', 'HM-ACA-0003': '#738F9F',
    'HM-ACA-0004': '#B18B54', 'HM-ACA-0005': '#A55A43', 'HM-ACA-0006': '#839C88',
    'HM-ACA-0007': '#647EAB', 'HM-ACA-0008': '#B39474', 'HM-ACA-0009': '#7297A2',
    'HM-ACA-0010': '#93937A', 'HM-ACA-0011': '#73658C',
    'HM-TOP-0043': '#648695', 'HM-TOP-0040': '#6A8C9A', 'HM-TOP-0041': '#5E808E', 'HM-TOP-0042': '#608493'
  };
  function slices(records,selected,mode,content) {
    return `<div class="blade-slices slices-gallery has-active" tabindex="0" aria-label="刀锋阵列，左右方向键切换">${records.map((school,index)=>{
      const id=school.archiveId,active=selected===id;
      const num = String(index + 1).padStart(2, '0');
      const role = mode==='blade-school' ? bladeRoleTag[id] : null;
      return `<article class="blade-slice${active?' blade-slice--active is-active':''}" data-blade-id="${id}" tabindex="-1" style="--faction-color:${factionColorById[id]}"><i class="slice-razor-top"></i><i class="slice-razor-bottom"></i><i class="slice-glow-wash"></i>
        <button type="button" class="blade-handle slice-collapsed" data-space="${mode}" data-value="${id}" aria-expanded="${active}"><small class="slice-v-code">${num} // ${id}</small>${role ? `<em class="slice-v-role${role.tone==='conditional'?' is-conditional':''}">${role.text}</em>` : ''}<span class="slice-v-title">${h(mode==='blade-gallery'&&id==='HM-ACA-0001'?'乌尔斯艺术学院':school.name)}</span>${assetFrame(school.image,"",{slot:"blade-insignia slice-mini-emblem"})}</button>
        ${active?content(school):''}</article>`;
    }).join('')}</div>`;
  }
  function peopleArray() {
    return `<div class="blade-people">${data.people.map(person=>{
      const school=[...data.academies,...data.organizations].find(item=>item.name===person.affiliation);
      const scope=person.narrativeScope??(person.canonStatus==='正式设定'?'1038年既成历史':person.canonStatus);
      return `<article class="blade-person" data-person="${person.archiveId}"><header>${school?.image?assetFrame(school.image,'',{slot:'blade-person-mark'}):''}
        <span class="file-no">${person.archiveId}</span></header>${formal(person)}<h2>${h(person.name)}</h2><p>${h(person.role)}</p>
        <p class="person-scope">${h(scope)}</p><p>${h(person.affiliation)}${person.aliases?.length?` · 别名 ${person.aliases.map(h).join('、')}`:''}</p>
        <p>${h(person.summary)}</p><div class="space-actions">${openButton('打开人物档案',person.archiveId)}
        ${school?.entityType==='academy'?navButton('定位所属学院','blade-array',school.archiveId):''}</div></article>`;
    }).join('')}</div>`;
  }
  function bladeArray() {
    return `<section class="space-shell blade-shell">
      <div class="space-bar" role="group" aria-label="刀锋阵列分类">${['核心六校 (6 校)', '北境与联约五校 (5 校)', '独立强校与联邦直属 (4 校)'].map((label,index)=>choose(label,'blade-group',index,blade.tab==='schools' && blade.group===index)).join('')}
      ${choose('学院群像 (9 校 13 图)','blade-tab','gallery',blade.tab==='gallery')}${choose('人物档案 (12)','blade-tab','people',blade.tab==='people')}</div>
      ${blade.tab==='schools'?`${slices(groups[blade.group],blade.selected,'blade-school',bladeSchool)}`:blade.tab==='gallery'?slices(galleryIds.map(read),blade.galleryId,'blade-gallery',bladeGallery):peopleArray()}</section>`;
  }
  function selectBlade(key,id,restore=true) {
    if(key==='blade-school')blade.selected=id;
    else blade.galleryId=id;
    const next = app.querySelector(`[data-blade-id="${id}"]`);
    const previous = app.querySelector('.blade-slice.is-active');
    if (!next || next === previous) return;
    const oldContent = previous?.querySelector('.slice-expanded');
    if (oldContent) oldContent.remove();
    previous?.classList.remove('is-active','blade-slice--active');
    previous?.querySelector('.blade-handle').setAttribute('aria-expanded','false');
    next.querySelector('.slice-expanded')?.remove();
    next.insertAdjacentHTML('beforeend',key==='blade-school'?bladeSchool(read(id)):bladeGallery(read(id)));
    api.bindAssets(next);
    void next.offsetWidth;
    next.classList.add('is-active','blade-slice--active');
    next.querySelector('.blade-handle').setAttribute('aria-expanded','true');
    if (restore) {
      if ((typeof window.innerWidth === 'number' ? window.innerWidth : 1440) <= 640) {
        next.querySelector('.blade-handle')?.scrollIntoView?.({block:'nearest'});
      }
      next.focus({preventScroll:true});
    }
    api.syncUv();
  }
  function bindBlade() {
    if (typeof window.innerWidth === 'number' && window.innerWidth <= 768) {
      const bar = app.querySelector('.blade-shell > .space-bar');
      const active = bar?.querySelector?.('[aria-pressed="true"]');
      const barRect = bar?.getBoundingClientRect?.();
      const activeRect = active?.getBoundingClientRect?.();
      if (barRect && activeRect && (activeRect.left < barRect.left || activeRect.right > barRect.right)) {
        active.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
      }
    }
    const row=app.querySelector('.blade-slices');
    if(!row||!window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches)return;
    let timer;
    row.addEventListener('pointerover',event=>{
      const handle=event.target.closest('[data-space=blade-school]');
      if(!handle||handle.getAttribute('aria-expanded')==='true'||handle.contains(event.relatedTarget))return;
      clearTimeout(timer);
      timer=setTimeout(()=>{if(handle.isConnected&&handle.matches(':hover'))selectBlade('blade-school',handle.dataset.value,false);},160);
    });
  }

  const renders={'history-ice':history,'war-map':warMap,'evidence-desk':evidenceDesk,'blade-array':bladeArray};
  function rerender(focus='') {
    api.mount(renders[app.dataset.view]());
    if(focus)app.querySelector(focus)?.focus({preventScroll:true});
    api.syncUv();
  }
  function bind(view) {
    if(view!=='evidence-desk')evidenceObserver?.disconnect();
    if(view!=='war-map')mapObserver?.disconnect();
    if(view==='history-ice')bindIce();
    if(view==='war-map')bindMap();
    if(view==='evidence-desk')bindEvidence();
    if(view==='blade-array')bindBlade();
  }
  function key(event) {
    const view=app.dataset.view;
    const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(view==='war-map'){
      if(event.altKey&&event.shiftKey&&event.code==='KeyC'){
        map.calibrating=!map.calibrating;updateMap();
        app.querySelector(map.calibrating?'#mapCalSchool':'.map-calibration-toggle').focus();return true;
      }
      if(mapDom()?.contains(event.target)){
        if(offset){map.x-=offset[0]*36;map.y-=offset[1]*36;applyMapCamera();return true;}
        if(event.key==='+'||event.key==='='){zoomMap(1.16);return true;}
        if(event.key==='-'){zoomMap(1/1.16);return true;}
      }
    }
    if(view==='history-ice'&&ice.mode==='spatial'&&offset?.[1]&&app.contains(event.target)){iceDepth(ice.depth+offset[1]);return true;}
    const card=event.target.closest('[data-evidence-card]');
    if(view==='evidence-desk'&&card===event.target&&offset){
      const state=evidencePosition(card);
      state.x+=offset[0]*16;state.y+=offset[1]*16;state.z=++evidence.z;
      positionCard(desk(),card,state);refreshWires();return true;
    }
    if(view==='blade-array'&&event.target.closest('.blade-slices')&&offset?.[0]){
      const gallery=blade.tab==='gallery',ids=gallery?galleryIds:groups[blade.group].map(item=>item.archiveId);
      if (!ids.length) return false;
      const current=ids.indexOf(gallery?blade.galleryId:blade.selected);
      selectBlade(gallery?'blade-gallery':'blade-school',ids[(current+ids.length+offset[0])%ids.length]);return true;
    }
    return false;
  }
  function click(event) {
    const jump=event.target.closest('[data-terminal-jump]');
    if(jump){focusRoute(jump.dataset.terminalJump,jump.dataset.target);return true;}
    const optics=event.target.closest('[data-gallery-optics]');
    if(optics){
      const id=optics.dataset.galleryOptics;
      const images=manifest.academyGalleries[id].map(photo=>({src:photo.src,title:id==='HM-ACA-0001'?'乌尔斯艺术学院 · 学生群像（艺术学院时期）':photo.label??photo.title}));
      optics.focus({preventScroll:true});api.openOptics({images,appearance:'none',initialIndex:blade.galleryIndex[id]??0});return true;
    }
    const button=event.target.closest('[data-space]');
    if(!button)return false;
    const key=button.dataset.space,value=button.dataset.value;
    const rerenderButton=()=>rerender(value===undefined?`[data-space="${key}"]`:`[data-space="${key}"][data-value="${value}"]`);
    switch(key){
      case 'ice-mode':ice.mode=value;rerenderButton();break;
      case 'ice-era':Object.assign(ice,{mode:'spatial',era:Number(value),depth:0});rerenderButton();break;
      case 'ice-depth':iceDepth(Number(value));break;
      case 'map-mobile-layers':
        if (!isNarrowMap()) return false;
        map.mobileLayersOpen = value !== 'close' && !map.mobileLayersOpen;
        if (map.mobileLayersOpen) map.mobileBriefOpen = false;
        updateMobileMapPanels();
        if (value === 'close') app.querySelector('.map-mobile-fab')?.focus({preventScroll:true});
        break;
      case 'map-mobile-brief':
        if (!isNarrowMap()) return false;
        map.mobileBriefOpen = !map.mobileBriefOpen;
        if (map.mobileBriefOpen) map.mobileLayersOpen = false;
        updateMobileMapPanels();
        break;
      case 'map-base':
        stopPlayback();
        map.id=value;
        if(value==='ww1-early') map.year=1025;
        else if(value==='ww1-late') map.year=1027;
        else if(value==='academies') map.year=1037;
        else if(value==='terrain' && isScenario()) map.year=1037;
        if(isScenario()){map.holo=true;Object.assign(map,{zoom:1,x:0,y:0});}
        else if(!hasHolo())map.holo=false;
        if (isNarrowMap() && map.mobileLayersOpen) {
          map.mobileLayersOpen = false;
          updateMobileMapPanels();
          app.querySelector('.map-mobile-fab')?.focus({preventScroll:true});
        }
        updateMap();
        revealMapYears();
        break;
      case 'map-tone':if(isScenario()){map.id='academies';map.holo=false;}else{map.holo=!map.holo;if(map.holo&&!hasHolo())map.id='academies';}updateMap();break;
      case 'map-layer':map[value]=!map[value];updateMap();break;
      case 'map-year':stopPlayback();setMapYear(Number(value));break;
      case 'map-play':togglePlayback(button);break;
      case 'map-zoom':zoomMap(value==='in'?1.22:1/1.22);break;
      case 'map-reset':Object.assign(map,{zoom:1,x:0,y:0});applyMapCamera(true);break;
      case 'map-calibrate':map.calibrating=!map.calibrating;updateMap();break;
      case 'map-copy':copyMap();break;
      case 'case-preset':evidence.preset=Number(value);evidence.extra=[];evidence.selected='';rerenderButton();break;
      case 'case-lamp':evidence.lamp=!evidence.lamp;desk().classList.toggle('evidence-field--lamp',evidence.lamp);
        button.textContent=evidence.lamp?'全局照明':'暗室台灯';button.setAttribute('aria-pressed',String(evidence.lamp));updateDeskHud();break;
      case 'case-lines':evidence.lines=!evidence.lines;button.setAttribute('aria-pressed',String(evidence.lines));drawWires();break;
      case 'case-reset':evidence.positions[evidence.preset]={};layoutEvidence(true);break;
      case 'blade-tab':blade.tab=value;rerenderButton();break;
      case 'blade-group': {
        const groupIndex = Number(value);
        const firstSchool = groups[groupIndex]?.[0];
        if (!firstSchool) return false;
        blade.tab = 'schools';
        blade.group = groupIndex;
        blade.selected = firstSchool.archiveId;
        rerenderButton();
        break;
      }
      case 'blade-school':
      case 'blade-gallery':selectBlade(key,value);break;
      case 'blade-photo':blade.galleryIndex[blade.galleryId]=Number(value);rerenderButton();break;
      default:return false;
    }
    return true;
  }
  function highlight(selector) {
    const node=app.querySelector(selector);
    if(!node)return;
    node.classList.add('is-localized');
    node.scrollIntoView({block:'nearest',inline:'nearest',behavior:motion()?'smooth':'instant'});
    node.focus({preventScroll:true});
  }
  function prepare(view,id) {
    const item=read(id);
    if(view==='war-map'){
      if(item?.entityType==='event'){
        const year=eventYear(item);
        setMapYear(year<=1025?1025:year<=1034?1027:year<=1035?1035:year<=1036?1036:year<=1037?1037:1038);
        map.highlighted=({'HM-EVT-0030':'HM-ACA-0001','HM-EVT-0031':'HM-ACA-0004','HM-EVT-0032':'HM-ORG-0006','HM-EVT-0033':'HM-ACA-0005','HM-EVT-0034':'HM-TOP-0044','HM-EVT-0037':'HM-TOP-0044', 'HM-EVT-0036':'HM-ACA-0011'})[id]??'';
      }else map.highlighted=id;
      if(map.highlighted.startsWith('HM-ORG'))map.organizations=true;
      if(['HM-ACA-0007','HM-ACA-0008','HM-ORG-0007'].includes(map.highlighted))map.showFuture=true;
    }
    if(view==='history-ice'&&item?.entityType==='event'){
      ice.mode='spatial';ice.era=eras.findIndex(era=>eventYear(item)>=era.start&&eventYear(item)<=era.end);
      ice.depth=eraEvents().findIndex(event=>event.archiveId===id)+1;
    }
    if(view==='evidence-desk'){
      const target=evidenceTarget(id);
      const preset=cases.findIndex(c=>c.ids.includes(target));
      if(preset!==-1)evidence.preset=preset;
      evidence.extra=preset===-1&&item?[target]:[];
      evidence.selected=target;
    }
    if(view==='blade-array'){
      const groupIndex = groups.findIndex(group => group.some(entry => entry.archiveId === id));
      if(item?.entityType==='person')blade.tab='people';
      else if(id.startsWith('gallery:')){blade.tab='gallery';blade.galleryId=id.slice(8);}
      else if (groupIndex !== -1) {
        blade.tab = 'schools';
        blade.group = groupIndex;
        blade.selected = id;
      }
    }
  }
  function locate(view,id) {
    if(view==='war-map'&&map.highlighted){
      focusMap(map.highlighted);app.querySelector(`[data-map-pin="${map.highlighted}"]`)?.focus({preventScroll:true});
    }else if(view==='war-map'){
      const step=app.querySelector(`[data-space="map-year"][data-value="${map.year}"]`);
      step?.classList.add('is-localized');step?.focus({preventScroll:true});
    }
    if(view==='history-ice'){
      app.querySelector('.ice-stage')?.focus({preventScroll:true});app.querySelector('[data-position="0"]')?.classList.add('is-localized');
    }
    if(view==='evidence-desk')highlight(`[data-evidence-card="${evidenceTarget(id)}"]`);
    if(view==='blade-array'){
      if(id.startsWith('gallery:'))highlight(`[data-blade-id="${id.slice(8)}"] button`);
      else if(blade.tab==='people')highlight(`[data-person="${id}"] [data-open]`);
      else highlight(`[data-blade-id="${id}"] button`);
    }
  }
  function resetView(view) {
    evidenceObserver?.disconnect();
    mapObserver?.disconnect();
    stopPlayback();
    if(view==='evidence-desk'){evidence.extra=[];evidence.selected='';}
    if (view === 'history-ice') Object.assign(ice, { mode: 'spatial', era: 0, depth: 0 });
  }
  return {renders,bind,click,key,prepare,locate,resetView,updateUv,updateBriefing,trackDeskPointer,resize(){applyMapCamera();layoutEvidence();}};
};
