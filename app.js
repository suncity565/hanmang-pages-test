const D = window.HANMANG;
const englishBrand = D.meta.brandEnglish;
const visualManifest = window.HANMANG_VISUAL_MANIFEST;
const overlays = window.HANMANG_OVERLAYS;
const app = document.querySelector('#app');
const inspector = document.querySelector('#inspector');
const inspectorBody = document.querySelector('#inspectorBody');
const backdrop = document.querySelector('#backdrop');
const searchDialog = document.querySelector('#searchDialog');
const optics = document.querySelector('#optics');
const search = document.querySelector('#search');
const searchPanel = document.querySelector('#searchPanel');
const header = document.querySelector('#sidebar');
const directory = document.querySelector('#directory');
const equipmentState = { academy: '', branch: '', category: '', query: '', compact: false };
const entityIndex = new Map(D.entities.map(item => [item.archiveId, item]));
const equipmentIndex = new Map(D.equipmentRecords.map(item => [item.archiveId, item]));
const equipmentText = new Map(D.equipmentRecords.map(item => [item.archiveId, JSON.stringify(item).toLowerCase()]));
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const stamp = (label, tone = 'verified') => `<span class="stamp ${tone}">${escapeHtml(label)}</span>`;
const fileNo = value => `<span class="file-no">${escapeHtml(value)}</span>`;
const pageLabels = {'02':'HISTORY RECORD','03':'WORLD MECHANISM','04':'SOCIAL OBSERVATION','05':'ACADEMIES & FACTIONS','06':'ORGANIZATIONS','07':'GOVERNANCE','08':'RELATION MAP','09':'CHARACTER DOSSIERS','10':'ARSENAL ARCHIVE','11':'FUTURE ROUTES','12':'VISUAL IDENTITY','13':'SOURCE REGISTER'};
const sectionHead = (code, title, intro, state = '正式档案', terminal = code) => `<header class="official-page-hero"><div class="official-page-hero__index"><span>档案</span><b>${terminal}</b></div><div class="official-page-hero__copy"><p class="eyebrow">${pageLabels[code] || 'WORLDVIEW ARCHIVE'} / ALUNDO 1038</p><h1>${title}</h1><p>${intro}</p></div><div class="official-page-hero__state">${stamp(state, state === '正式档案' ? 'verified' : 'conditional')}<b class="chapter-serial">SYS / 774-29</b></div></header>`;
const entityById = id => entityIndex.get(id);
const mergedAcademyTopics = {
  'HM-TOP-0031': 'HM-ACA-0001',
  'HM-TOP-0032': 'HM-ACA-0002',
  'HM-TOP-0033': 'HM-ACA-0003',
  'HM-TOP-0034': 'HM-ACA-0004',
  'HM-TOP-0035': 'HM-ACA-0006',
  'HM-TOP-0036': 'HM-ACA-0005',
  'HM-TOP-0037': 'HM-ACA-0010',
  'HM-TOP-0038': 'HM-ACA-0011',
  'HM-TOP-0039': 'HM-ACA-0009'
};
const academyPoliticsTopic = Object.fromEntries(Object.entries(mergedAcademyTopics).map(([topicId, academyId]) => [academyId, topicId]));
const northernAndFreeIds = ['HM-TOP-0040', 'HM-TOP-0041', 'HM-TOP-0042', 'HM-TOP-0043', 'HM-TOP-0044'];
const wursArtWw1Record = {
  archiveId: 'HM-ACA-0001-WW1',
  baseId: 'HM-ACA-0001',
  entityType: 'academy',
  name: '乌尔斯艺术学院',
  image: 'assets/wurs-art-emblem.png',
  camp: '学院同盟（创始核心成员）',
  former: '自由艺术学府 · 理事会与学生会（群星殿）共治',
  archiveStatus: '一战主战前线',
  narrativeScope: '1025–1027 第一次学院战争',
  playable: true,
  canonStatus: '正式设定',
  summary: '享誉阿伦多的自由艺术学府与学院同盟核心成员。1019 年改革后实行理事会与学生会（群星殿）共治，率先察觉高校联盟暗中备战并投入全面抗战。',
  details: '1019 年改革后，乌尔斯艺术学院以开放多元的校园文化与学生会（群星殿）高度共治闻名阿伦多。战前与协和联合学院、阿克森中学共同签署《和合和平条约》与《金耀宣言》力求和平发展；在察觉高校联盟秘密扩军后，与诺斯波特一道提前展开战备。1025 年 2 月 5 日《联合学院宣言》签署后，乌尔斯成为学院同盟对抗高校联盟「先西后北」攻势的中流砥柱，在亚丁阻击战与 1027 年「利剑行动」反攻中承担西线主力重任。',
  issues: [
    '捍卫学院自主与 1019 年理事会＋学生会（群星殿）共治体制',
    '西线迎击高校联盟「先西后北」攻势与亚丁防线拉锯',
    '1027 年「利剑行动」战略反攻与西线局势危机'
  ],
  people: []
};
const jointPactColdWarRecord = {
  archiveId: 'HM-ORG-0005-COLDWAR',
  baseId: 'HM-ORG-0005',
  entityType: 'organization',
  name: '联合自卫公约（扩张版）',
  image: 'assets/joint-self-defense-pact-expanded.png',
  type: '北方冷战阵营',
  parentName: '北境联合学院主导 · 扩张联约体系',
  narrativeScope: '条件时间线 / 冷战两极分支',
  canonStatus: '未来条件路线',
  summary: '在「联约—高校联盟冷战两极」条件路线下，北境联合学院主导扩张原五校联约框架，吸纳北方七校、北诺斯波特托管区以及西线瓦伦、墨丘利等地，与南方高校联盟形成长期对峙的北方冷战阵营。标识中央嵌入代表北境核心主导地位的纯白四芒星；该形态仅在冷战条件分支下生效，不替代 1038 年既成历史中的五校中立自卫公约。',
  details: '本条目仅呈现「联约—高校联盟冷战两极」条件分支下的战后扩张格局：扩张版联约统筹北境、西北四校、北方七校、北诺斯波特托管区与西线瓦伦、墨丘利，同南方高校联盟（及原铁律合并诺斯波特中南部后的宣称政权）隔界形成南北两极冷战态势。切回 1037/1038 既成历史图层或其他档案入口时，联合自卫公约仍维持五校武装中立原版档案。',
  topicIds: ['HM-RTE-0007']
};
const southNorthportSarRecord = {
  archiveId: 'HM-ACA-0005-FED', baseId: 'HM-ACA-0005', entityType: 'academy',
  name: '南诺斯波特特区',
  image: 'assets/flags/flag-south-northport.png',
  camp: '联邦学生会 · 核心直辖区',
  former: '原铁律书院主要管辖区 · 战后联邦直辖重建区',
  archiveStatus: '战后特殊治理与制度重建',
  narrativeScope: '未来条件路线 / 阿伦多学院联邦',
  playable: false,
  canonStatus: '未来条件路线',
  summary: '原铁律书院主要管辖区在战后相关条件成立时由联邦学生会直接治理，定名「南诺斯波特特区」。特区仅作地域称谓，与诺斯波特制造学院不存在行政隶属关系。',
  details: '南诺斯波特特区的核心定位是战后特殊治理、社会恢复与制度重建，而非永久性的“战败地区”。联邦终止原铁律高压政治与教育管理结构，同时保留可服务新制度的基础设施、专业技术与部分经验，并由守望学院等直属机构协同承担公共安全与秩序恢复。',
  issues: ['原铁律管辖区制度重建与社会秩序恢复', '联邦直辖治理框架（与诺斯波特制造学院无行政隶属）', '特区重建完成后的长期行政安排（待后续条件演进）'],
  people: [], topicIds: ['HM-RTE-0006']
};
const coldwarTheaterDossiers = {
  'cw-concord-macro': {
    title: '原协和地区（解体状态）',
    tag: '冷战断层带 / 事实解体',
    summary: '原协和联合学院在战乱与秩序崩塌后陷入事实解体，未再形成统一政权。整片区域沦为北方联合自卫公约与南方高校联盟之间的冷战断层带，内部按生存逻辑分化为五个本土割据势力、一处跨组织人道飞地，以及两支由外部阵营直接钉入边界的资产回收与军事封锁机构。协和的未来会走向何方？只有天知道。',
    image: 'assets/maps/alondo-holo-coldwar.png',
  },
  'cw-oxy-concord': {
    title: '奥克西-协和联合阵线',
    tag: '本土法统派｜奥克西半岛及西南部',
    summary: '由奥克西半岛与南撤的协和联合事务局残余正统力量合流而成。虽然拒绝承认其他割据派系的合法性，但对于可合作的对象仍然表现出合作态度，始终将“收复协和全境、恢复旧日法统”作为核心政治纲领。',
    image: 'assets/coldwar/flag-oxy-concord.png',
  },
  'cw-concord-north': {
    title: '协和北方重建委员会',
    tag: '本土战时集权 / 亲联约｜北部走廊',
    summary: '由原协和北部行政与后勤骨干重组而成的本土过渡学生会。为熬过战后寒冬与物资枯竭，委员会选择倒向北方联约，以接受粮食、煤炭与军援为代价维持辖区运转。对外宣称自己才是协和理想的接班人；为维护秩序，已终止原协和事务局的行政程序，推行高强度战时配给制、铁腕治安与基础设施抢修。',
    image: 'assets/coldwar/flag-concord-north.png',
  },
  'cw-west-commune': {
    title: '西岸社团联席公社',
    tag: '草根左派自治 / 去中心化｜中西部废墟',
    summary: '由未能撤离的基层学生社团、工坊小组与地方互助组织自发拼合而成的集体自治组织。强烈排斥北方委员会的官僚集权，对南方联合事务局态度较为中立，依靠互助会议、战时公社配给与基层武装自卫勉强维系运转。虽然物资匮乏、装备杂乱，但基层凝聚力与街头动员效率极高。',
    image: 'assets/coldwar/flag-west-commune.png',
  },
  'cw-concord-sci': {
    title: '协和科学管理区',
    tag: '技术官僚中立 / 等价交换｜中东部能源区',
    summary: '由接管了战前电站、净水厂、精密工坊与资料库的本土技术骨干控制。彻底放弃意识形态站队与政治宏大叙事，认为唯有“科学管理办法”才能维持生存。内部治理高度理性且冷血，实行严格的工分与技术配额制，对外只认等价交换——谁给粮食与原料，就给谁供电和维保。',
    image: 'assets/coldwar/flag-concord-sci.png',
  },
  'cw-aid-corps': {
    title: '志愿援助救济团',
    tag: '跨组织无武装人道飞地｜三方交界缓冲角',
    summary: '由部分协和志愿者、外校民间战地医护与跨阵营人道人员共同维系的纯救援机构，严守不站队、无差别救治底线。辖区以野战医院、净水站、难民临时收容所与中立物资转运点为核心，依靠极高辨识度的青白中立标识在战火夹缝中运转。',
    image: 'assets/coldwar/flag-aid-corps.png',
  },
  'cw-concord-res': {
    title: '协和反抗联盟',
    tag: '激进武装游击 / 反封锁｜南部海湾沿岸',
    summary: '被夹在奥克西、观察哨所与海湾封锁线之间的绝境武装派系，由激进幸存社团、旧警备残部与对各方彻底失望的底层武装拼合而成。全靠“拒降、破围、反抗遗弃”的狠劲维系存在，常年处于高烈度警戒与零星交火状态，对高校联盟和联合自卫公约都非常敌视。',
    image: 'assets/coldwar/flag-concord-res.png',
  },
  'cw-veris-recovery': {
    title: '维里斯评估回收团',
    tag: '外部企业特许清收｜观察哨所北端',
    summary: '由维里斯资本、校产评估部门及其他公司联合派遣的战地清收特遣队，由技术审计员、估值专员与重装物流安保组成。对废墟里的民生疾苦毫无兴趣，只精准锁定原协和遗留的专利图纸、精密仪器、稀有耗材与人才资产，以极低代价完成估值、拆解与转运。',
    image: 'assets/coldwar/flag-veris-recovery.png',
  },
  'cw-concord-outpost': {
    title: '协和观察哨所',
    tag: '高校联盟留守隔离带｜东南部边界',
    summary: '高校联盟钉在原协和东南沿线的重兵隔离带，在一般情况下执行纯粹冷酷的封锁、监控与危机遏制任务。辖区内遍布混凝土掩体、光学观测站、封锁闸机与巡逻防线，实行严苛的禁区管制，日常将原协和动乱死死按在防线以西，防止难民潮、武装渗透与失控冲突外溢。',
    image: 'assets/coldwar/flag-concord-outpost.png',
  },
};
const entityVariant = (id, { era, scenario } = {}) => {
  if (id === wursArtWw1Record.baseId && era === 'ww1') return wursArtWw1Record;
  if (id === jointPactColdWarRecord.baseId && scenario === 'coldwar') return jointPactColdWarRecord;
  if (id === southNorthportSarRecord.baseId && scenario === 'federation') return southNorthportSarRecord;
};
const recordById = id => {
  if (id === southNorthportSarRecord.archiveId) return southNorthportSarRecord;
  if (id === wursArtWw1Record.archiveId) return wursArtWw1Record;
  if (id === jointPactColdWarRecord.archiveId) return jointPactColdWarRecord;
  return entityById(id) ?? equipmentIndex.get(id);
};
const assetUrl = src => src.startsWith('assets/') && window.hanmangOfflineAsset ? window.hanmangOfflineAsset(src) : src;
const getAsset = src => visualManifest.assets[src] ?? {};
const previewImage = src => {
  const thumbnail = src.replace(/^assets\/([^/]+\.png)$/, 'assets/thumbnails/$1');
  return visualManifest.assets[thumbnail] ? thumbnail : src;
};
const resolveAssets = html => html.replace(/\s(href|src)="(assets\/[^"]+)"/g, (_, attribute, src) => ` ${attribute}="${escapeHtml(assetUrl(src))}"`);

function assetFrame(src, alt, { slot = '', className = '', eager = false, original = false } = {}) {
  const { visualType = 'unclassified', background = '', defaultFilter = 'none', width, height } = getAsset(src);
  const path = original ? src : previewImage(src);
  const address = window.hanmangOfflineAsset && !eager ? `data-offline-src="${escapeHtml(path)}"` : `src="${escapeHtml(assetUrl(path))}"`;
  const dimensions = width && height ? ` width="${width}" height="${height}"` : '';
  const shape = width && height ? ` style="--asset-ratio:${width}/${height}"` : '';
  return `<span class="asset-frame ${slot}" data-visual="${visualType}" data-background="${background}" data-default-filter="${defaultFilter}"${shape}><img class="asset-image ${className}" ${address}${dimensions} alt="${escapeHtml(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`;
}

// Existing views retain their layout markup and share the manifest adapter.
function previewImages(html) {
  const adapted = html.replace(/<img\b([^>]+)>/g, (tag, attrs) => {
    if (attrs.includes('asset-image')) return tag;
    const src = attrs.match(/\bsrc="(assets\/[^"]+)"/)?.[1];
    if (!src) return tag;
    const alt = attrs.match(/\balt="([^"]*)"/)?.[1] ?? '';
    const className = attrs.match(/\bclass="([^"]*)"/)?.[1] ?? '';
    return assetFrame(src, '', {className}).replace('alt=""', () => `alt="${alt}"`);
  });
  return resolveAssets(adapted);
}

const pendingAssets = new Set();
const lazyAssets = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.src = assetUrl(target.dataset.offlineSrc);
    delete target.dataset.offlineSrc;
    pendingAssets.delete(target);
    lazyAssets.unobserve(target);
  }
}, { rootMargin: '320px' }) : null;

function bindAssets(root) {
  for (const image of pendingAssets) {
    if (image.isConnected) continue;
    lazyAssets.unobserve(image);
    pendingAssets.delete(image);
  }
  root.querySelectorAll('[data-offline-src]').forEach(image => {
    if (lazyAssets) {
      lazyAssets.observe(image);
      pendingAssets.add(image);
    } else {
      image.src = assetUrl(image.dataset.offlineSrc);
      delete image.dataset.offlineSrc;
    }
  });
}

let stanceId = 4;
function getStanceView(record, id = stanceId) {
  const overlayId = record?.archiveId === southNorthportSarRecord.archiveId ? 'HM-SCEN-FEDERATION'
    : record?.archiveId === jointPactColdWarRecord.archiveId ? 'HM-SCEN-COLDWAR' : record?.archiveId;
  const overlay = overlays.items[overlayId];
  const commentary = overlay?.notes?.[id - 1];
  const note = overlay?.uvNote || '';
  return {
    stance: overlays.stances[id],
    title: overlay?.title || '',
    text: commentary || record.summary || record.details || '',
    official: !commentary,
    note,
    redacted: id === 1 && !!note
  };
}

function formatStanceText(text) {
  return escapeHtml(text || '')
    .replace(/~~([^~]+)~~/g, '<del class="rebel-strike">$1</del>')
    .replace(/\[\[([^\]]+)\]\]/g, '<span class="inline-redacted" title="官方涂黑审查">$1</span>');
}

function stanceMarkup(record, compact = false, forceUv = false) {
  const { stance, text, note } = getStanceView(record);
  if (compact) return `<small class="stance-card-label">${escapeHtml(stance.name)}</small><p>${formatStanceText(text)}</p>`;
  return `<div class="stance-heading"><strong>${escapeHtml(stance.full)}</strong><span class="classified-stamp">${escapeHtml(stance.stamp)}</span></div>
    <p class="stance-body">${formatStanceText(text)}</p>
    ${note ? uvNote(note, true) : ''}`;
}

function uvNote(note, redacted, title = '[UV-365 // 密文]') {
  return `<div class="uv-note${redacted ? ' is-redacted' : ''}"><b>${title}</b><span class="uv-cover" aria-hidden="true"></span><p class="uv-reveal" aria-hidden="true">${escapeHtml(note)}</p></div>`;
}

function stancePanel(record, compact = false, forceUv = false) {
  return `<div class="${compact ? 'stance-card' : 'stance-panel'}" data-stance-record="${record.archiveId}" data-stance-mode="${compact ? 'card' : 'full'}"${forceUv?' data-force-uv':''}>${stanceMarkup(record, compact, forceUv)}</div>`;
}

function setStance(id) {
  if (!overlays.stances[id] || id === stanceId) return;
  stanceId = id;
  document.body.dataset.stance = id;
  spatial.updateUv(0,0,false);
  document.body.style.setProperty('--stance-accent', overlays.stances[id].accent);
  header.querySelectorAll('[data-stance]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.stance) === id)));
  document.querySelectorAll('[data-stance-record]').forEach(node => {
    const record = recordById(node.dataset.stanceRecord);
    node.innerHTML = node.dataset.stanceMode === 'stamp'
      ? `<span class="classified-stamp">${escapeHtml(overlays.stances[id].stamp)}</span>`
      : stanceMarkup(record, node.dataset.stanceMode === 'card', node.hasAttribute('data-force-uv'));
  });
  document.querySelectorAll('[data-stance-current]').forEach(node => { node.textContent = overlays.stances[id].name; });
  spatial.updateBriefing();
  const scan = document.querySelector('.signal-scan');
  if (document.body.classList.contains('mode-spatial')) {
    const overlay = app.querySelector('.map-glitch-overlay') ?? scan;
    overlay.classList.remove('is-switching');
    void overlay.offsetWidth;
    overlay.classList.add('is-switching');
    scheduleUv();
    return;
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && scan.animate) {
    scan.getAnimations().forEach(animation => animation.cancel());
    scan.animate([
      { opacity: 0, transform: 'translateY(-40vh)' },
      { opacity: .65, offset: .22 },
      { opacity: .24, offset: .73 },
      { opacity: 0, transform: 'translateY(110vh)' }
    ], { duration: 220, easing: 'linear' });
  }
  scheduleUv();
}

const modalStack = [];
const inspectorHistory = [];
let inspectorCurrent = null;
const sideClose = document.querySelector('.inspector-close');
function currentModal() { return modalStack.at(-1)?.node; }

function syncModals() {
  const active = currentModal();
  const drawerOpen = modalStack.some(entry => entry.node === inspector);
  for (const node of [inspector, optics, searchDialog]) {
    node.classList.toggle('open', modalStack.some(entry => entry.node === node));
    node.setAttribute('aria-hidden', String(node !== active));
    node.inert = node !== active;
  }
  header.inert = !!active;
  document.querySelector('main').inert = !!active;
  backdrop.classList.toggle('show', !!active);
  backdrop.classList.toggle('over-drawer', !!active && active !== inspector && drawerOpen);
  document.body.classList.toggle('detail-open', !!active);
  scheduleUv();
}

function openModal(node, focusTarget) {
  if (currentModal() !== node) {
    modalStack.push({ node, restore: document.activeElement });
    syncModals();
  }
  focusTarget.focus({ preventScroll: true });
}

function closeModal(restore = true) {
  const item = modalStack.pop();
  if (!item) return;
  if (item.node === optics) resetOpticsSession();
  if (item.node === inspector) {
    spatial.clearMapUi?.();
    inspectorHistory.length = 0;
    inspectorCurrent = null;
  }
  syncModals();
  if (!restore || !item.restore?.isConnected) return;
  if (item.restore.closest?.('svg, [data-cw-region]') || item.restore.matches?.('[data-cw-dossier]')) return;
  item.restore.focus({ preventScroll: true });
}

function showInspector() {
  inspector.scrollTop = 0;
  openModal(inspector, sideClose);
  bindAssets(inspectorBody);
  scheduleUv();
}

function closeInspector(restore = true) {
  while (currentModal() && currentModal() !== inspector) closeModal(false);
  if (currentModal() === inspector) closeModal(restore);
}

function setInspectorContent(html) { inspectorBody.innerHTML = previewImages(html); }

function enableCard(node) {
  if (node.matches('button, a')) return;
  node.setAttribute('role', 'button');
  node.tabIndex = 0;
  node.onkeydown = event => {
    if (event.target === node && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      node.click();
    }
  };
}

function bindArchiveActions(container) {
  container.querySelectorAll('[data-open], [data-equipment-open]').forEach(enableCard);
}

function archiveAction(event) {
  const control = event.target.closest('[data-open], [data-equipment-open], [data-related-topic], [data-visual-src]');
  if (!control) return false;
  control.focus({ preventScroll: true });
  if (control.dataset.visualSrc) {
    event.preventDefault();
    openOptics({ images: [{src: control.dataset.visualSrc, title: control.dataset.visualTitle}], appearance: control.dataset.appearance });
  } else if (control.dataset.equipmentOpen) openEquipment(control.dataset.equipmentOpen);
  else openEntity(control.dataset.open || control.dataset.relatedTopic);
  return true;
}

function archiveCover(item) {
  if (!item.image) return '';
  return `<div class="archive-card__cover">${assetFrame(item.image, `${item.name}校徽`, { slot: 'archive-cover-slot' })}</div>`;
}
function topicCards(items, unifiedCover = false) {
  return `<section class="card-grid topic-grid${unifiedCover ? ' topic-grid--emblems' : ''}">${items.map(item=>`<article class="archive-card${item.image ? ' has-emblem-cover' : ''} clickable" data-open="${item.archiveId}">${archiveCover(item)}<div class="archive-card__body"><div class="card-top">${fileNo(item.archiveId)}${stamp(item.canonStatus, /条件|待|独立|创作/.test(item.canonStatus) ? 'conditional' : 'verified')}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p><small>${escapeHtml(item.narrativeScope || item.camp || '')}</small><button type="button" class="text-link" data-open="${item.archiveId}">阅读全文 →</button></div></article>`).join('')}</section>`;
}
function politicsCatalogItems() {
  const canonicalAcademies = D.academies;
  const regionalExtras = northernAndFreeIds.map(entityById).filter(Boolean);
  return [...canonicalAcademies, ...regionalExtras];
}
function topics() {
  return `${sectionHead('14','专题与扩展','从学院日常到未知空间，阅读近期补充的设定。主线历史、未来路线、创作方向与独立 IF 分别记录。','近期资料更新')}
    <nav class="topic-index" aria-label="专题目录">${D.topicGroups.map(group=>`<a href="#topic-${group.id}" data-topic-jump="${group.id}">${escapeHtml(group.name)}</a>`).join('')}</nav>
    ${D.topicGroups.map(group=>{
      const isPolitics = group.id === 'politics';
      const list = isPolitics ? politicsCatalogItems() : D.topics.filter(item=>item.group===group.id && !mergedAcademyTopics[item.archiveId]);
      return `<section class="topic-section" id="topic-${group.id}"><div class="section-title"><div><p class="eyebrow">${group.id.toUpperCase()} / SETTING RECORDS</p><h2>${escapeHtml(group.name)}</h2><p>${escapeHtml(group.summary)}</p></div></div>${topicCards(list, isPolitics)}</section>`;
    }).join('')}`;
}

function overview() {
  return `<section class="world-hero">
    <div class="world-hero__copy">
      <div class="release-line"><span>SYS 774-29 // ARCHIVE LEVEL 3</span></div>
      <h1 class="world-motto"><span>一场战争结束了。</span><span>它留下的时代才刚刚开始。</span><small>${englishBrand}</small></h1>
      <p class="world-hero__lead">联盟瓦解，秩序重组。学院、学生与仍未结束的历史，在同一片北境继续前行。</p>
      <div class="hero-actions"><button class="btn-primary chamfer-sm" data-go="war-map">接入活体沙盘 ↗</button><button class="btn-steel chamfer-sm" data-go="history-ice">进入历史冰层</button></div>
      <dl class="hero-telemetry"><div><dt>当前纪年</dt><dd>1038</dd></div><div><dt>归档实体与记录</dt><dd>${new Set(Object.values(D).filter(Array.isArray).flatMap(records => records.map(item => item?.archiveId).filter(Boolean))).size}</dd></div><div><dt>军械档案</dt><dd>${D.equipmentRecords.length}</dd></div></dl>
    </div>
    <div class="world-hero__visual">${["tl","tr","bl","br"].map(c=>`<i class="crosshair-corner ${c}" aria-hidden="true"></i>`).join("")}
      <div class="world-mark-wrap">${assetFrame('assets/hanmang-logo.png', '寒芒终尽站标', {slot:'logo-slot', className:'world-mark', eager:true, original:true})}</div>
      <span class="classified-stamp stamp-crimson hero-classified">CLASSIFIED // LEVEL 3</span>
    </div>
  </section>

  <nav class="atlas-shortcuts" aria-label="快速查阅档案">
    <button data-go="history-ice"><span>01</span><b>历史冰层</b><small>${D.events.length} 条历史事件</small></button>
    <button data-go="war-map"><span>02</span><b>活体战区沙盘</b><small>${visualManifest.maps.length} 张实绘底图</small></button>
    <button data-go="evidence-desk"><span>03</span><b>三号绝密证物台</b><small>两组卷宗与关系红线</small></button>
    <button data-go="blade-array"><span>04</span><b>刀锋势力与群像</b><small>${D.academies.length} 所学院 · ${D.people.length} 位人物</small></button>
    <button data-go="equipment"><span>05</span><b>军械阅片台</b><small>${D.equipmentRecords.length} 条装备记录</small></button>
    <button data-go="topics"><span>目录</span><b>专题与扩展</b><small>${D.topics.length} 篇专题</small></button>
  </nav>`;
}

function academyCard(item) {
  const isExtra = item.entityType === 'topic';
  const campText = item.camp || (item.archiveId === 'HM-TOP-0044' ? '自由缓冲地区' : '联合自卫公约 · 西北四校');
  const statusText = item.archiveStatus || (item.archiveId === 'HM-TOP-0044' ? '跨阵营自由地区' : '中立自治学院');
  const formerText = item.former || (item.archiveId === 'HM-TOP-0044' ? '康科斯委员会 · 康科斯自卫队' : '学生会管理体制 · 西北四校');
  const roleText = isExtra ? (item.archiveId === 'HM-TOP-0044' ? '自由地区档案' : '北方四校档案') : item.archiveGroup === 'regional' ? '地区学院档案' : item.playable === false ? '联邦体系学院 · 非独立可玩' : '核心学院势力';
  return `<article class="academy-dossier clickable" data-open="${item.archiveId}"><div class="academy-dossier__visual">${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.name)}校徽">` : '<span>NO EMBLEM</span>'}<small>${escapeHtml(item.archiveId)}</small></div><div class="academy-dossier__body"><div class="card-top"><span>${escapeHtml(campText)}</span>${stamp(statusText, item.tone === 'red' ? 'red' : item.tone === 'amber' ? 'conditional' : 'verified')}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p>${overlays.items[item.archiveId] ? stancePanel(item,true) : ''}<dl><div><dt>历史定位</dt><dd>${escapeHtml(formerText)}</dd></div><div><dt>游戏身份</dt><dd>${roleText}</dd></div></dl><footer><span>${item.issues?.slice(0,2).map(escapeHtml).join(' / ') || (item.archiveId === 'HM-TOP-0044' ? '跨阵营枢纽 / 康科斯委员会' : '联合自卫公约 / 学生会体制')}</span><b>进入学院档案 →</b></footer></div></article>`;
}

function orderedTimeline(events) {
  return [...events].sort((left, right) => {
    // Legacy offline builds can still be verified with their original date labels.
    const [yearA, monthA = 0, dayA = 0] = left.dateParts ?? left.dateLabel.split('.').map(Number);
    const [yearB, monthB = 0, dayB = 0] = right.dateParts ?? right.dateLabel.split('.').map(Number);
    return yearA - yearB || monthA - monthB || dayA - dayB;
  });
}

function timeline(filter='全部') {
  const items = orderedTimeline(filter === '全部' ? D.events : D.events.filter(item => item.eventType === filter));
  return `${sectionHead('02','历史时间线','从北境统一到砺铁秘密协定曝光。时间精度按原始资料保留，不自动补齐日期。')}
  <div class="section-title"><div><h2>历史背景补充</h2><p>阅读战争因果、战后政治与秘密协议曝光的新记录。</p></div></div>${topicCards(D.topics.filter(item=>item.group==='history'))}
  <div class="filter-bar">${['全部','战争与行动','政治与组织','社会与局势'].map(item => `<button class="filter ${item === filter ? 'active' : ''}" data-timeline-filter="${item}">${item}</button>`).join('')}</div>
  <div class="timeline">${items.map(item => `<article class="timeline-row clickable" data-open="${item.archiveId}"><time>${escapeHtml(item.dateLabel)}</time><span class="timeline-pin"></span><div>${fileNo(item.archiveId)}<small>${item.eventType} · 精度：${item.datePrecision}</small><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p>${overlays.items[item.archiveId] ? stancePanel(item,true) : ''} </div></article>`).join('')}</div>`;
}

function academies() {
  const core=D.academies.filter(item=>item.playable!==false && item.archiveGroup!=='regional');
  const regional=D.academies.filter(item=>item.archiveGroup==='regional');
  const extras=northernAndFreeIds.map(entityById).filter(Boolean);
  const federal=D.academies.filter(item=>item.playable===false);
  return `${sectionHead('05','学院与势力','各所学院以各自的历史、治理结构与工业体系回应战后时代。学院身份与可玩势力身份分开记录。')}<div class="chapter-intro"><span>FACTION SELECT</span><p>选择一所学院，读取其历史定位、核心议题、关联人物与档案状态。</p><div>${stamp('正式设定')}${stamp('条件路线','conditional')}${stamp('非独立可玩','red')}</div></div><div class="section-title"><div><p class="eyebrow">PLAYABLE ACADEMIES</p><h2>1038 年核心学院</h2></div><span class="section-count">${String(core.length).padStart(2,'0')}</span></div><section class="academy-dossier-grid">${core.map(academyCard).join('')}</section><div class="section-title"><div><p class="eyebrow">REGIONAL ACADEMIES</p><h2>地区学院与自由地区</h2><p>北境、科尔特、诺斯波特、联合自卫公约西北四校与康科斯自由地区，构成阿伦多另一侧的生活与政治。</p></div><span class="section-count">${String(regional.length + extras.length).padStart(2,'0')}</span></div><section class="academy-dossier-grid">${[...regional, ...extras].map(academyCard).join('')}</section><div class="section-title"><div><p class="eyebrow">FEDERAL AFFILIATES</p><h2>联邦学生会体系学院</h2><p>守望与公衡保留独立学院档案与校徽，但不作为独立可玩势力。</p></div><span class="section-count">${String(federal.length).padStart(2,'0')}</span></div><section class="academy-dossier-grid federal">${federal.map(academyCard).join('')}</section>`;
}
function mechanisms() { return `${sectionHead('03','世界基础机制','影响阿伦多人、社会与世界运行方式的基础设定。')}<section class="card-grid">${D.mechanisms.map(item => `<article class="archive-card clickable" data-open="${item.archiveId}"><div class="card-top">${fileNo(item.archiveId)}${stamp(item.canonStatus)}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p><footer><span>${escapeHtml(item.type)}</span><b>查看边界 ↗</b></footer></article>`).join('')}</section>`; }
function society() { return `${sectionHead('04','社会行为倾向','总体行为参考不是个人性格判定规则。')}<div class="warning-file"><b>解释边界</b><p>${escapeHtml(D.society.warning)}</p></div><section class="card-grid compact">${D.society.groups.map(item => `<article class="archive-card"><div class="card-top">${stamp(item.status ?? '总体倾向', item.status ? 'verified' : 'conditional')}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p></article>`).join('')}</section>`; }
function organizations() { return `${sectionHead('06','组织档案','合作组织、军事联盟、学生组织与理事会体系内组织以独立实体保存。')}<section class="card-grid topic-grid--emblems">${D.organizations.map(item => `<article class="archive-card organization-card${item.image ? ' has-emblem-cover' : ''} clickable" data-open="${item.archiveId}">${archiveCover(item)}<div class="archive-card__body"><div class="card-top">${fileNo(item.archiveId)}${stamp(item.type,'conditional')}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p><footer><span>${escapeHtml(item.narrativeScope||item.canonStatus)}</span><b>打开档案 ↗</b></footer></div></article>`).join('')}</section>`; }
function governance() { return `${sectionHead('07','学院治理结构','管理机构、学生会与武装机关保持原始命名；资料未说明处不作补写。')}<details class="warning-file"><summary>各校管理主体与最高指挥通则</summary>${D.governancePrinciples.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</details><section class="governance-list">${D.governance.map(item => `<article><div>${fileNo(item.archiveId)}<h3>${escapeHtml(item.academy)}</h3>${item.academyId ? '<small>已连接学院实体</small>' : '<small>扩展学院 · 待建立完整实体</small>'}</div><dl><dt>管理结构</dt><dd>${escapeHtml(item.management)}</dd><dt>武装力量</dt><dd>${escapeHtml(item.armed)}</dd>${item.note ? `<dt>档案备注</dt><dd>${escapeHtml(item.note)}</dd>` : ''}</dl></article>`).join('')}</section>`; }

function relations(year=1038) {
  const active = D.relations.filter(item => item.narrativeScope === '1038年既成历史' && item.dateStart <= year && (!item.dateEnd || item.dateEnd >= year));
  const positions = {
    'HM-ORG-0003':[150,105], 'HM-ACA-0004':[145,310], 'HM-ACA-0005':[345,405], 'HM-ACA-0006':[95,505],
    'HM-ORG-0004':[790,105], 'HM-ACA-0002':[700,315], 'HM-ACA-0001':[900,300], 'HM-ACA-0003':[820,500],
    'HM-ORG-0006':[595,505], 'HM-ORG-0002':[330,535]
  };
  const visibleIds = [...new Set(active.flatMap(item => [item.fromId,item.toId]))].filter(id => positions[id]);
  const lines = active.filter(item => positions[item.fromId] && positions[item.toId]).map(item => { const a=positions[item.fromId], b=positions[item.toId]; const cls=/敌对|对抗|干涉/.test(item.relationType) ? 'hostile' : item.visibility === '秘密' ? 'secret' : ''; return `<line class="relation-line ${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><title>${escapeHtml(item.from)} → ${escapeHtml(item.to)}：${escapeHtml(item.relationType)}</title></line>`; }).join('');
  const nodes = visibleIds.map(id => {
    const [x, y] = positions[id], name = entityById(id).name;
    return `<g class="relation-node" transform="translate(${x} ${y})" data-open="${id}"><circle r="38"></circle><text y="4">${escapeHtml(name.slice(0,7))}</text></g>`;
  }).join('');
  const endpoint = (name,id) => entityById(id) ? `<button class="relation-endpoint" data-open="${escapeHtml(id)}">${escapeHtml(name)}</button>` : `<span>${escapeHtml(name)}</span>`;
  return `${sectionHead('08','组织关系图','关系按年代记录；秘密合作、公开关系和敌对状态不再写死在页面中。','年代快照')}
  <div class="year-switch">${[1025,1027,1030,1038].map(item => `<button class="filter ${item === year ? 'active' : ''}" data-relation-year="${item}">${item}</button>`).join('')}</div>
  <div class="relation-legend"><span><i></i>公开关系</span><span><i class="hostile"></i>敌对／对抗</span><span><i class="secret"></i>秘密关系</span><b>${year} 年 · ${active.length} 条有效记录</b></div>
  <div class="relation-shell"><svg viewBox="0 0 1000 610" role="img" aria-label="${year}年组织关系图">${lines}${nodes}</svg></div>
  <ul class="relation-list" aria-label="${year}年组织关系列表">${active.map(item=>`<li><small>${escapeHtml(item.relationType)} · ${escapeHtml(item.visibility)}</small><div>${endpoint(item.from,item.fromId)}<span aria-hidden="true">→</span>${endpoint(item.to,item.toId)}</div></li>`).join('')}</ul>
  <div class="warning-file"><b>时间说明</b><p>仅展示该纪年内有效的关系，关系结束不表示相关实体消失。</p></div>`;
}

function people() { return `${sectionHead('09','人物档案','他们是学院、组织与历史事件之间最具体的连接。只收录现有资料中明确出现的人物，未确认身份保持原样。')}<section class="character-grid">${D.people.map((item,index) => `<article class="character-card clickable" data-open="${item.archiveId}"><div class="character-card__mark"><span>${String(index+1).padStart(2,'0')}</span><b>${escapeHtml(item.name).slice(0,1)}</b>${affiliationMark(item)}<small>${escapeHtml(item.archiveId)}</small></div><div class="character-card__body"><p>${escapeHtml(item.affiliation)}</p><h3>${escapeHtml(item.name)}</h3><h4>${escapeHtml(item.role)}</h4><div>${escapeHtml(item.summary)}</div><footer><span>${escapeHtml(item.narrativeScope || item.canonStatus)}</span><b>读取人物档案 →</b></footer></div></article>`).join('')}</section>`; }
function affiliationMark(person) {
  const entity = [...D.academies, ...D.organizations].find(item => item.name === person.affiliation);
  return entity?.image ? `<img class="character-affiliation" src="${entity.image}" alt="${escapeHtml(person.affiliation)}标识" title="${escapeHtml(person.affiliation)}">` : '';
}

function routes() { return `${sectionHead('11','未来路线','路线框架与当前1038年既成历史分开保存，不把条件结果写入时间线。','条件档案')}<div class="warning-file"><b>路线边界</b><p>正式设定的路线框架不代表路线结果必然发生；学生共通线标识不是校徽，但在游戏中承担校徽识别作用。</p></div><section class="card-grid">${D.routes.map(item => `<article class="archive-card clickable" data-open="${item.archiveId}">${item.image?`<img class="card-emblem" src="${item.image}" alt="${escapeHtml(item.name)}视觉标识">`:''}<div class="card-top">${fileNo(item.archiveId)}${stamp(item.canonStatus,'conditional')}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.summary)}</p><footer><span>${escapeHtml(item.status)}</span><b>查看路线 ↗</b></footer></article>`).join('')}</section>`; }
function visuals(showMaps = true) { const groups=[['学院校徽',D.visuals.filter(item=>['校徽','校徽设计板'].includes(item.assetType)&&!item.name.includes('联邦学生会')&&!item.name.includes('群星派'))],['组织、联盟与路线识别',D.visuals.filter(item=>['联盟标识','组织标识','组织徽章','游戏识别标识','路线专用校徽'].includes(item.assetType)||item.name.includes('联邦学生会'))],['历史与项目标识',D.visuals.filter(item=>['历史校徽','项目标识'].includes(item.assetType))]]; return `${sectionHead('12','视觉档案','实绘地图按年代查阅。校徽、组织标识与原图版本在下方同卷保存。')}${showMaps ? mapPanel() : ''}<div class="warning-file"><b>分类说明</b><p>学生共通线及乌尔斯联合阵线共用同一识别标识，该图不是校徽；乌尔斯秩序维持委员会使用组织徽章；守望与公衡拥有独立校徽。</p></div>${groups.map(group=>`<div class="section-title"><div><p class="kicker">VISUAL ASSETS</p><h2>${group[0]}</h2></div></div><section class="visual-grid">${group[1].map(item=>`<article class="visual-card"><button type="button" class="visual-open" data-visual-src="${escapeHtml(item.src)}" data-visual-title="${escapeHtml(item.name)}" aria-label="查看${escapeHtml(item.name)}大图">${assetFrame(item.src,item.name,{slot:'gallery-slot'})}</button><div>${fileNo(item.archiveId)}${stamp(item.assetType,'conditional')}<h3>${escapeHtml(item.name)}</h3><p><b>归属：</b>${escapeHtml(item.entityName)}<br><b>用途：</b>${escapeHtml(item.displayRole)}<br><b>${item.versionUpdated?'更新版本':'纳入版本'}：</b>${item.versionUpdated||item.versionIntroduced}</p></div></article>`).join('')}</section>`).join('')}`; }
function sources() { return `${sectionHead('13','资料来源','网站展示来源编号与归档状态，但不发布原始 Word、草案或冲突记录。')}<div class="source-table"><div class="source-row source-head"><span>档案编号</span><span>来源名称</span><span>类型</span><span>状态</span></div>${D.sources.map(item => `<div class="source-row"><span>${item.archiveId}</span><b>${escapeHtml(item.name)}</b><span>${item.sourceType}</span><span>${item.archiveStatus}</span></div>`).join('')}</div>`; }


function equipmentResults() {
  const { academy, branch, category, query, compact } = equipmentState;
  const term = query.trim().toLowerCase();
  const records = D.equipmentRecords;
  const filtered = records.filter(item =>
    (!academy || item.academy === academy) &&
    (!branch || (['轻型', '重型', '人员'].includes(branch) ? equipmentFamily(item) === branch : item.branch === branch)) &&
    (!category || item.category === category) &&
    (!term || equipmentText.get(item.archiveId).includes(term))
  );
  return `<div class="equipment-result-head" role="status"><span><b>${filtered.length}</b> / ${records.length} 条档案</span></div>
    ${filtered.length ? `<section class="equip-grid equipment-grid${compact ? ' equipment-grid--compact compact' : ''}">${filtered.map(item => `
      <button type="button" class="equipment-card equip-card" data-equipment-open="${item.archiveId}">
        ${assetFrame(item.image, `${item.model} ${item.name}`, {slot:'equipment-tray equip-thumb-box', className:'equip-sheet-mini'})}
        <div class="equipment-body equip-card-body"><div class="card-top"><span class="equip-serial-badge">${escapeHtml(item.archiveId)}</span>${item.extraImages?.length ? '<span class="multi-image">多图</span>' : ''}</div>
          <small class="equipment-affiliation equip-faction-tag">${escapeHtml(item.academy)} / ${escapeHtml(item.branch)} / ${escapeHtml(item.category)}</small>
          <h3>${escapeHtml(item.name)}</h3><h4 class="${item.category !== '组织标识' && item.model.includes('待') ? 'pending-model' : ''}">${escapeHtml(item.model)}</h4>
          ${stancePanel(item,true)}
        </div>
      </button>`).join('')}</section>` : '<p class="equipment-empty">没有符合当前条件的装备档案</p>'}`;
}

function equipmentFamily(item) {
  if (/公共安全形象|防卫形象|人员|制服|行政成员/.test(`${item.category} ${item.name}`)) return '人员';
  if (item.branch !== '陆军') return '';
  if (item.image.split('/')[3]?.startsWith('轻型')) return '轻型';
  if (item.image.includes('/重型装备/')) return '重型';
  return /单兵装备|单兵武器|组织标识/.test(item.category) ? '轻型' : '重型';
}

function resetEquipmentFilters(academy = '') {
  Object.assign(equipmentState, { academy, branch: '', category: '', query: '' });
}

function factionPressed(academy) {
  return academy ? equipmentState.academy === academy :
    !equipmentState.academy && !equipmentState.branch && !equipmentState.category && !equipmentState.query;
}

function resolveEquipmentAcademy(recordOrId) {
  const item = typeof recordOrId === 'string' ? recordById(recordOrId) : recordOrId;
  if (['HM-ACA-0007', 'HM-ACA-0008'].includes(item?.archiveId)) return '联邦学生会';
  const candidate = item?.academy ?? item?.name ?? '';
  return D.equipmentRecords.some(eq => eq.academy === candidate) ? candidate : '';
}

function academyEquipmentButton(item) {
  const academy = resolveEquipmentAcademy(item);
  if (!academy) return '<button type="button" class="sys-button sys-button--disabled" disabled aria-disabled="true">暂无专属装备图鉴</button>';
  const label = academy === '联邦学生会' ? '查阅联邦体系装备' : '查阅该校装备';
  return `<button type="button" class="sys-button" data-terminal-jump="equipment" data-target="${item.archiveId}">${label}</button>`;
}

function equipmentSelect(key, label, options) {
  return `<label><span>${label}</span><select data-equipment-filter="${key}"><option value="">全部</option>${options.map(value => `<option value="${escapeHtml(value)}"${value === equipmentState[key] ? ' selected' : ''}>${escapeHtml(value)}</option>`).join('')}</select></label>`;
}

function equipment() {
  const factions = [['','全部'],['联邦学生会','联邦学生会'],['砺锋中学','砺锋'],['铁律书院','铁律'],['诺斯波特制造学院','诺斯波特'],['乌尔斯高级中学','乌尔斯'],['协和联合学院','协和'],['阿克森中学','阿克森']];
  return `<section class="arsenal-scroll"><header class="arsenal-header"><div><h1><small>05 //</small> 军械光学阅片台</h1><p class="eyebrow">ORDNANCE REGISTER</p></div>      <div class="equipment-controls">
        <button type="button" class="sys-button" id="densityBtn" aria-pressed="${equipmentState.compact}">${equipmentState.compact ? '标准网格' : '紧凑网格'}</button>
        <button type="button" class="sys-button" aria-controls="arsenalRules" aria-expanded="false" data-arsenal-rules>规则</button>
      </div></header>
    <details class="warning-file" id="arsenalRules"><summary>装备命名与技术规则</summary><p>${escapeHtml(D.equipmentRules.warning)}</p><p>${escapeHtml(D.equipmentRules.technology)}</p><p>${escapeHtml(D.equipmentRules.naming)}</p>
      <ul>${[...D.equipmentRules.styles.map(([name, rule]) => `${name}：${rule}`), ...D.equipmentRules.designNotes].map(note => `<li>${escapeHtml(note)}</li>`).join('')}</ul>
      <p>保留图内标注的型号与参数状态。文件名与图内名称不一致时，以图内资料为主，来源文件名照原件登记。</p>
    </details>
    <div class="faction-quick cat-tabs" role="group" aria-label="按学院快切">${factions.map(([value,label])=>`<button type="button" class="sys-button cat-tab" data-faction="${value}" aria-pressed="${factionPressed(value)}">${label}${value?'':` (${D.equipmentRecords.length})`}</button>`).join('')}</div>
    <div class="optics-toolbar arsenal-tools">
      ${equipmentSelect('academy', '学院体系', [...new Set(D.equipmentRecords.map(item => item.academy))])}
      ${equipmentSelect('branch', '军种／分类', ['陆军','海军','空军','轻型','重型','人员'])}
      ${equipmentSelect('category', '装备类别', [...new Set(D.equipmentRecords.map(item => item.category))])}
      <label><span>档案内检索</span><input class="arsenal-search-input" id="equipmentSearch" type="search" value="${escapeHtml(equipmentState.query)}" placeholder="编号、型号、名称"></label>

    </div>
    <label class="local-dropzone">本地 PNG 真图试装 · 拖入或选择文件<input id="arsenalPng" type="file" accept=".png,image/png"></label>
    <div id="equipmentResults">${equipmentResults()}</div></section>`;
}

let mapIndex = 0;
let mapDark = true;
function mapPanel() {
  const item = visualManifest.maps[mapIndex];
  return `<section class="map-panel" id="realMaps">
    <div class="map-panel__head"><div><p class="eyebrow">ALUNDO TERRAIN REGISTER</p><h2>阿伦多实绘地图</h2></div><a class="sys-button" href="#relations">学院关系图</a></div>
    <div class="map-controls" role="group" aria-label="切换地图">${visualManifest.maps.map((map, index) => `<button class="sys-button" data-map-index="${index}" aria-pressed="${mapIndex === index}">${escapeHtml(map.label)}</button>`).join('')}</div>
    <button type="button" class="sys-button map-tone" id="mapTone" aria-pressed="${mapDark}">${mapDark ? '还原地图原色' : '暗室战术校色'}</button>
    <button type="button" class="map-image ${mapDark ? 'map-image--dark' : ''}" data-visual-src="${escapeHtml(item.src)}" data-visual-title="${escapeHtml(item.label)}" data-appearance="${mapDark ? 'tactical' : 'none'}" aria-label="放大查看${escapeHtml(item.label)}">${assetFrame(item.thumbnail, item.label, {slot:'map-slot', eager:true})}</button>
    <p class="map-meta">${escapeHtml(item.period)} · ${item.width} × ${item.height} <a href="${escapeHtml(item.src)}" target="_blank" rel="noopener">打开地图原图</a></p>
  </section>`;
}

function visualGallery(title, items) {
  if (!items?.length) return '';
  return `<div class="section-title"><h2>${escapeHtml(title)}</h2></div><section class="visual-grid">${items.map(item => {
    const label = item.label ?? item.title;
    return `<article class="visual-card"><button type="button" class="visual-open" data-visual-src="${escapeHtml(item.src)}" data-visual-title="${escapeHtml(label)}" aria-label="查看${escapeHtml(label)}大图">${assetFrame(item.thumbnail ?? item.src, label, {slot:'gallery-slot'})}</button><div><h3>${escapeHtml(label)}</h3><p>${item.width} × ${item.height}</p></div></article>`;
  }).join('')}</section>`;
}

const terminals = {
  '01': { views: ['history-ice','timeline'], links: [['history-ice','历史冰层'],['timeline','世界历史时间线']] },
  '02': { views: ['war-map','visuals','relations'], links: [['war-map','活体战区沙盘'],['visuals','原图与视觉档案'],['relations','学院关系图']] },
  '03': { views: ['evidence-desk','organizations','governance','routes','sources'], links: [['evidence-desk','三号绝密证物台'],['organizations','组织档案'],['governance','学院治理'],['routes','未来路线'],['sources','资料来源']] },
  '04': { views: ['blade-array','academies','people'], links: [['blade-array','刀锋阵列'],['academies','学院与势力'],['people','人物档案']] },
  '05': { views: ['equipment'], links: [['equipment','军械光学阅片台']] }
};
const viewAliases = Object.fromEntries(Object.entries(terminals).flatMap(([id, terminal]) => terminal.views.map(view => [view,id])));
const views = {overview, topics, timeline, academies, mechanisms, society, organizations, governance, relations, people, equipment, routes, visuals: () => visuals(true), sources};
const viewLabels = {overview:'首页',timeline:'世界历史',academies:'学院势力',mechanisms:'世界机制 · 界纹',society:'社会设定 · 构造人',organizations:'组织档案',governance:'学院治理',relations:'学院关系图',people:'人物档案',equipment:'军械光学阅片台',routes:'未来路线',visuals:'实绘地图与视觉档案',topics:'专题全文',sources:'资料来源'};
const siteFooter = () => `<footer class="official-footer"><div><b>寒芒终尽</b><small>${englishBrand} // 774-29</small></div><p>阿伦多纪年 1038 · 官方世界观档案</p><a href="#overview">返回首页</a></footer>`;
const viewState = { view: 'overview', timelineFilter: '全部', relationYear: 1038 };
const pathFor = view => `#${view}`;
const viewContent = view => view === 'timeline' ? timeline(viewState.timelineFilter) : view === 'relations' ? relations(viewState.relationYear) : views[view]();
const mountView = html => {
  app.innerHTML = previewImages(html) + (document.body.classList.contains('mode-legacy') ? siteFooter() : '');
  bindContent();
  spatial.bind(app.dataset.view);
};
const spatial = window.createTerminalViews({
  data:D, manifest:visualManifest, app, escapeHtml, assetFrame, assetUrl, orderedTimeline, stancePanel, stamp, uvNote,
  bindAssets, stanceFor:getStanceView, syncUv:scheduleUv, openEntity, openColdwarDossier, closeInspector, openOptics, focusRoute, academyEquipmentButton, mount:mountView,
  timeline:()=>timeline(viewState.timelineFilter)
});

function render(view, targeted = false) {
  if (!targeted && view === 'equipment') resetEquipmentFilters();
  if (!targeted) spatial.resetView(view);
  closeInspector(false);
  setMobileMenu(false);
  const active = Object.hasOwn(views, view) || Object.hasOwn(spatial.renders,view) ? view : 'overview';
  const spatialMode = active === 'overview' || active === 'equipment' || Object.hasOwn(spatial.renders, active);
  document.body.classList.toggle('mode-spatial', spatialMode);
  document.body.classList.toggle('mode-legacy', !spatialMode);
  viewState.view = active;
  const terminal = viewAliases[active];
  app.dataset.view = active;
  app.dataset.terminal = terminal ?? '';
  const siblings = terminals[terminal]?.links;
  const sectionLinks = siblings?.length > 1 ? `<nav class="terminal-links" aria-label="本终端的档案">${siblings.map(([key,label]) => `<a href="#${key}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>` : '';
  mountView((spatialMode ? '' : sectionLinks) + (spatial.renders[active]?.() ?? viewContent(active)));
  document.querySelectorAll('#nav [data-terminal]').forEach(link => {
    if (link.dataset.terminal === terminal) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function go(view) {
  const hash = pathFor(view);
  if (location.hash !== hash) location.hash = hash;
  else if (view === 'equipment' || view === 'history-ice') render(view);
  setMobileMenu(false);
}

let routeTarget;
function focusRoute(view, id) {
  if(location.hash===pathFor(view))renderTarget(view,id);
  else {
    routeTarget={view,id};
    go(view);
  }
}
function renderTarget(view,id) {
  if (view === 'equipment') resetEquipmentFilters(resolveEquipmentAcademy(id));
  spatial.prepare(view,id);
  render(view, true);
  if(Object.hasOwn(spatial.renders,view))spatial.locate(view,id);
  else {
    const selector=view==='equipment'? `[data-equipment-open="${id}"]`:`[data-open="${id}"]`;
    const target=app.querySelector(selector) ?? (view==='equipment'?app.querySelector('#equipmentSearch'):null);
    target?.classList.add('is-localized');
    if (!id.startsWith('HM-ACA')) target?.scrollIntoView({block:'center'});
    target?.focus({preventScroll:true});
  }
}
function loadHash() {
  const hash=(location.hash||'#overview').slice(1);
  const pending=routeTarget;
  routeTarget=undefined;
  if(pending?.view===hash){renderTarget(hash,pending.id);return;}
  if(D.topicGroups.some(group=>hash===`topic-${group.id}`)){
    render('topics');
    app.querySelector(`#${hash}`)?.scrollIntoView({block:'start'});
    return;
  }
  render(hash);
}

function replaceEquipmentResults() {
  app.querySelectorAll('[data-faction]').forEach(button => {
    button.setAttribute('aria-pressed', String(factionPressed(button.dataset.faction)));
  });
  const results = app.querySelector('#equipmentResults');
  results.innerHTML = equipmentResults();
  bindAssets(results);
}

function bindContent() {
  bindAssets(app);
  bindArchiveActions(app);
  const field = app.querySelector('#equipmentSearch');
  if (!field) return;
  let pending;
  field.addEventListener("reset-equipment-query", () => clearTimeout(pending));
  let composing = false;
  const queue = () => {
    clearTimeout(pending);
    pending = setTimeout(() => {
      if (!field.isConnected || composing) return;
      equipmentState.query = field.value;
      replaceEquipmentResults();
    }, 100);
  };
  field.oncompositionstart = () => { composing = true; clearTimeout(pending); };
  field.oncompositionend = () => { composing = false; queue(); };
  field.oninput = event => { if (!event.isComposing && !composing) queue(); };
}

const opticsFilters = [
  ['none','原版打印件'],
  ['paper','暗室护眼纸质'],
  ['blueprint','战术负片蓝图']
];
let opticsSession;

function openEquipment(id) {
  const item = equipmentIndex.get(id);
  if (!item) return;
  const title = item.imageTitle ?? (item.category === '组织标识' ? item.name : `${item.model} ${item.name}`);
  openOptics({ item, images: [{src:item.image,title}, ...(item.extraImages ?? [])] });
}

function opticsUvNote(item) {
  return getStanceView(item).note ||
    `档案编号 ${item.archiveId} · ${item.academy} / ${item.branch} · 原始图源 ${item.sourceFile}（状态：${item.status}）`;
}

function openOptics({ item, images = [], appearance = '', local = false, initialIndex = 0 }) {
  resetOpticsSession();
  opticsSession = { item, images, appearance, local, index: 0, filter: 'none', zoom: 1, x: 0, y: 0, drag: null, objectUrl: null };
  const title = item?.name ?? (local ? '本地真图试装' : images[0]?.title);
  const fileInput = local ? '<label class="sys-button file-picker">选择 PNG<input id="opticsFile" type="file" accept=".png,image/png"></label>' : '';
  const tabs = images.length > 1 ? `<div class="optics-tabs" role="group" aria-label="附图">${images.map((image, index) => `<button class="sys-button" type="button" data-equipment-image="${index}" aria-pressed="${index === 0}">${index === 0 ? '主图' : escapeHtml(image.title)}</button>`).join('')}</div>` : '';
  optics.innerHTML = `<header class="optics-head lightbox-bar"><div>${item ? fileNo(item.archiveId) : ''}<h2>${escapeHtml(title)}</h2></div>
      <div class="optics-head__actions">${item ? `<button class="sys-button" type="button" data-optics-uv aria-pressed="${uv.latched}">UV-365</button>` : ''}<button class="sys-button" type="button" data-close-optics aria-label="关闭阅片台">×</button></div></header>
    <div class="optics-layout lightbox-main${item || local ? '' : ' optics-layout--visual'}">
      <section class="optics-workbench" aria-label="光学视口">
        <div class="optics-controls optical-controls-overlay">${tabs}<div class="optics-filters optical-ctrl-pill" role="group" aria-label="光学滤镜">${opticsFilters.map(([id,label]) => `<button type="button" class="sys-button filter-pill" data-optics-filter="${id}" aria-pressed="false">${label}</button>`).join('')}</div>
        <div class="optics-zoom"><label for="opticsZoom">缩放</label><input id="opticsZoom" type="range" min="50" max="350" value="100" step="1"><output id="zoomValue" for="opticsZoom">100%</output><button class="sys-button" type="button" data-reset-optics>复位</button></div></div>
        <div class="optics-viewport optical-viewport" id="equipmentDetailImage" tabindex="0" aria-label="光学视口，可拖动；可用方向键平移">
          <div class="optics-image-holder"></div>
          ${local ? '<div class="optics-drop"><strong>将本地 PNG 拖到这里</strong><span>文件只在当前阅片台显示</span></div>' : ''}
          ${item ? `<div class="optics-corner-note uv-note"><b>[UV-365 // 图纸暗记]</b><p class="uv-reveal" aria-hidden="true">${escapeHtml(opticsUvNote(item))}</p></div>` : ''}
        </div>
      </section>
      <aside class="optics-specs lightbox-sidebar">${item ? equipmentSpecs(item) : local ? `<h3>本地图片</h3>${fileInput}<p id="opticsFileStatus" role="status">拖入或选择一张 PNG。</p>` : `<h3>${escapeHtml(title)}</h3>`}
        <a class="sys-button optics-original" target="_blank" rel="noopener" hidden>在新窗口打开原图</a>
      </aside>
    </div>`;
  const viewport = optics.querySelector('.optics-viewport');
  if (viewport) bindOpticsViewport(viewport);
  if (images.length) selectOpticsImage(initialIndex);
  else setOpticsFilter('none');
  optics.querySelector('.optics-specs').addEventListener('scroll', scheduleUv, { passive: true });
  openModal(optics, optics.querySelector('[data-close-optics]') ?? optics);
  setUvButton();
  scheduleUv();
}

function equipmentSpecs(item) {
  const fields = [[item.category === '组织标识' ? '规格类型' : '型号', item.model], ['学院', item.academy], ['军种', item.branch], ['装备类别', item.category], ['资料状态', item.status], ['来源文件', item.sourceFile]];
  return `<div class="detail-meta spec-meta-grid">${fields.map(([label,value]) => `<div class="spec-meta-box"><small class="spec-meta-k">${label}</small><span class="spec-meta-v">${escapeHtml(value)}</span></div>`).join('')}</div>
    <h3>正式设定</h3><p>${escapeHtml(item.summary)}</p>${item.designReference ? `<h3>设计与时代参考</h3><p>${escapeHtml(item.designReference)}</p>` : ''}
    ${stancePanel(item)}${getStanceView(item).note ? '' : uvNote(opticsUvNote(item), true, '[UV-365 // 光学复核]')}`;
}

function selectOpticsImage(index) {
  const session = opticsSession;
  const item = session.images[index];
  if (!item) return;
  session.index = index;
  const holder = optics.querySelector('.optics-image-holder');
  const link = optics.querySelector('.optics-original');
  const src = assetUrl(item.src);
  if (holder) holder.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(item.title)}" draggable="false" decoding="async">`;
  if (link) { link.href = src; link.hidden = false; }
  const drop = optics.querySelector('.optics-drop');
  if (drop) drop.hidden = true;
  optics.querySelectorAll('[data-equipment-image]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.equipmentImage) === index)));
  const meta = getAsset(item.src);
  const filter = session.appearance || (meta.defaultFilter === 'paper_warm' || (meta.visualType === 'equipment_photo' && meta.background === 'light') ? 'paper' : 'none');
  resetOpticsTransform();
  setOpticsFilter(filter);
}

function setOpticsFilter(filter) {
  opticsSession.filter = filter;
  optics.dataset.filter = filter;
  optics.querySelectorAll('[data-optics-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.opticsFilter === filter)));
}

function updateOpticsTransform() {
  const { zoom, x, y } = opticsSession;
  const holder = optics.querySelector('.optics-image-holder');
  if (holder) holder.style.transform = `translate3d(${x}px,${y}px,0) scale(${zoom})`;
  const percent = Math.round(zoom * 100);
  const range = optics.querySelector('#opticsZoom');
  const value = optics.querySelector('#zoomValue');
  if (range) range.value = percent;
  if (value) value.textContent = `${percent}%`;
}

function resetOpticsTransform() {
  Object.assign(opticsSession, { zoom: 1, x: 0, y: 0 });
  updateOpticsTransform();
}

function zoomOptics(zoom, originX = 0, originY = 0) {
  const session = opticsSession;
  const next = Math.min(3.5, Math.max(.5, zoom));
  const ratio = next / session.zoom;
  session.x = originX + (session.x - originX) * ratio;
  session.y = originY + (session.y - originY) * ratio;
  session.zoom = next;
  updateOpticsTransform();
}

function bindOpticsViewport(viewport) {
  viewport.addEventListener('wheel', event => {
    if (!opticsSession.images.length) return;
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1);
    zoomOptics(opticsSession.zoom * Math.exp(-delta / 650), event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2));
  }, {passive:false});
  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !opticsSession.images.length) return;
    viewport.setPointerCapture(event.pointerId);
    opticsSession.drag = { pointerId: event.pointerId, x: event.clientX - opticsSession.x, y: event.clientY - opticsSession.y };
    viewport.classList.add('is-dragging');
  });
  viewport.addEventListener('pointermove', event => {
    const drag = opticsSession.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    opticsSession.x = event.clientX - drag.x;
    opticsSession.y = event.clientY - drag.y;
    updateOpticsTransform();
  });
  viewport.addEventListener('lostpointercapture', () => {
    if (opticsSession) opticsSession.drag = null;
    viewport.classList.remove('is-dragging');
  });
  viewport.addEventListener('keydown', event => {
    const steps = {ArrowLeft:[28,0],ArrowRight:[-28,0],ArrowUp:[0,28],ArrowDown:[0,-28]};
    if (!opticsSession.images.length || !steps[event.key]) return;
    event.preventDefault();
    opticsSession.x += steps[event.key][0];
    opticsSession.y += steps[event.key][1];
    updateOpticsTransform();
  });
  viewport.addEventListener('dragover', event => { if (opticsSession.local) event.preventDefault(); });
  viewport.addEventListener('drop', event => {
    if (!opticsSession.local) return;
    event.preventDefault();
    loadLocalImage(event.dataTransfer.files[0]);
  });
}

async function loadLocalImage(file) {
  const session = opticsSession;
  const status = optics.querySelector('#opticsFileStatus');
  if (!file || !session?.local) return;
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (opticsSession !== session) return;
  const signature = [137,80,78,71,13,10,26,10];
  if (!signature.every((byte, index) => bytes[index] === byte)) {
    status.textContent = '请选择有效的 PNG 文件。';
    return;
  }
  const src = URL.createObjectURL(file);
  const preview = new Image();
  preview.src = src;
  try {
    await preview.decode();
  } catch {
    URL.revokeObjectURL(src);
    if (opticsSession === session) status.textContent = '此 PNG 无法正常解码。';
    return;
  }
  if (opticsSession !== session) {
    URL.revokeObjectURL(src);
    return;
  }
  if (session.objectUrl) URL.revokeObjectURL(session.objectUrl);
  session.objectUrl = src;
  session.images = [{src,title:file.name}];
  status.textContent = file.name;
  selectOpticsImage(0);
}

function openArsenalPng(file) {
  if (!file) return;
  openOptics({local:true});
  loadLocalImage(file);
}

app.addEventListener('dragover', event => {
  const zone = event.target.closest('.local-dropzone');
  if (!zone) return;
  event.preventDefault();
  zone.classList.add('drag-over');
});
app.addEventListener('dragleave', event => event.target.closest('.local-dropzone')?.classList.remove('drag-over'));
app.addEventListener('drop', event => {
  const zone = event.target.closest('.local-dropzone');
  if (!zone) return;
  event.preventDefault();
  zone.classList.remove('drag-over');
  openArsenalPng(event.dataTransfer.files[0]);
});
app.addEventListener('click', event => {
  const button = event.target.closest('[data-arsenal-rules]');
  if (!button) return;
  const rules = app.querySelector('#arsenalRules');
  rules.open = !rules.open;
  button.setAttribute('aria-expanded', String(rules.open));
});

function resetOpticsSession() {
  if (opticsSession?.objectUrl) URL.revokeObjectURL(opticsSession.objectUrl);
  opticsSession = null;
  optics.innerHTML = '';
}

optics.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !opticsSession) return;
  if (button.hasAttribute('data-close-optics')) closeModal();
  else if (button.hasAttribute('data-optics-uv')) toggleUv(event);
  else if (button.hasAttribute('data-reset-optics')) resetOpticsTransform();
  else if (button.dataset.opticsFilter) setOpticsFilter(button.dataset.opticsFilter);
  else if (button.dataset.equipmentImage !== undefined) selectOpticsImage(Number(button.dataset.equipmentImage));
});
optics.addEventListener('input', event => { if (event.target.id === 'opticsZoom') zoomOptics(Number(event.target.value) / 100); });
optics.addEventListener('change', event => { if (event.target.id === 'opticsFile') loadLocalImage(event.target.files[0]); });

function renderTopicBody(item) {
  return (item.blocks ?? item.paragraphs).map(block => {
    if (typeof block === 'string') return `<p>${escapeHtml(block)}</p>`;
    const headers = block.headers.map(value => `<th scope="col">${escapeHtml(value)}</th>`).join('');
    const rows = block.rows.map(row => `<tr>${row.map(value => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('');
    return `<div style="overflow-x:auto"><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }).join('');
}

function inspectorBackButton(nextEntry, opts = {}) {
  const drawerAlreadyOpen = currentModal() === inspector;
  if (!drawerAlreadyOpen) {
    inspectorHistory.length = 0;
  } else if (!opts?._fromBack && inspectorCurrent && (inspectorCurrent.id !== nextEntry.id || inspectorCurrent.era !== nextEntry.era || inspectorCurrent.scenario !== nextEntry.scenario || inspectorCurrent.dossier !== nextEntry.dossier)) {
    inspectorHistory.push(inspectorCurrent);
  }
  inspectorCurrent = nextEntry;
  const prevEntry = inspectorHistory.at(-1);
  const prevTitle = prevEntry ? (prevEntry.dossier ? coldwarTheaterDossiers[prevEntry.id].title : (entityVariant(prevEntry.id, prevEntry) ?? recordById(prevEntry.id))?.name || prevEntry.id) : '';
  return `<button type="button" class="sys-button inspector-back${prevEntry ? ' is-active' : ' is-disabled'}" data-inspector-back ${prevEntry ? `title="返回上一页：${escapeHtml(prevTitle)}"` : 'disabled aria-disabled="true"'}>← 返回上一页</button>`;
}

function openColdwarDossier(id, opts = {}) {
  if (app.dataset.view !== 'war-map' || !Object.hasOwn(coldwarTheaterDossiers, id)) return;
  const item = coldwarTheaterDossiers[id];
  const title = escapeHtml(item.title);
  const backButton = inspectorBackButton({ id, dossier: true }, opts);
  const vectorPreview = spatial.renderColdwarPreview?.(id);
  const evidence = vectorPreview
    ? `<button type="button" class="dossier-evidence cw-dossier-evidence cw-sector-preview-btn" data-space="map-coldwar-zoom" aria-label="放大查看原协和地区八方割据态势">${vectorPreview}</button>`
    : `<button type="button" class="dossier-evidence cw-dossier-evidence" data-visual-src="${escapeHtml(item.image)}" data-visual-title="${title}" aria-label="打开${title}大图">${assetFrame(item.image, item.title, { slot: 'cw-dossier-image', eager: true })}</button>`;
  const action = id === 'cw-concord-macro'
    ? '<button type="button" class="sys-button btn-primary chamfer-sm" data-space="map-coldwar-zoom">放大查看八方割据态势 ↗</button>'
    : '<button type="button" class="sys-button" data-cw-overview>返回原协和解体总览</button>';
  inspector.classList.remove('is-binder');
  setInspectorContent(`<header class="dossier-topbar"><div class="inspector-nav-left">${backButton}</div></header>
    <div class="dossier-content"><div class="detail-header"><span class="stamp conditional cw-dossier-label">CONDITIONAL // 冷战两极战区轻档案</span>
      <h1>${title}</h1><p>${escapeHtml(item.tag)}</p></div>
      ${evidence}
      <p class="detail-lead">${escapeHtml(item.summary)}</p><footer class="space-actions">${action}</footer></div>`);
  showInspector();
}

function openEntity(id, opts = {}) {
  const resolvedId = opts?._raw ? id : (mergedAcademyTopics[id] ?? id);
  const isWursWw1 = resolvedId === 'HM-ACA-0001' && opts?.era === 'ww1';
  const isPactColdWar = resolvedId === 'HM-ORG-0005' && opts?.scenario === 'coldwar';
  const item = entityVariant(resolvedId, opts ?? {}) ?? entityById(resolvedId);
  if (!item) return;
  const backButton = inspectorBackButton({ id: resolvedId, era: opts?.era || '', scenario: opts?.scenario || '' }, opts);
  const galleryKey = item.baseId || item.archiveId;
  const mergedTopicId = !isWursWw1 ? academyPoliticsTopic[item.archiveId] : null;
  const mergedTopic = mergedTopicId ? entityById(mergedTopicId) : null;
  let body = '';
  if (item.entityType === 'academy') body = `<p class="detail-lead">${escapeHtml(item.details)}</p><div class="detail-meta"><div><small>阵营／归属</small>${escapeHtml(item.camp)}</div><div><small>历史定位</small>${escapeHtml(item.former)}</div><div><small>档案状态</small>${escapeHtml(item.archiveStatus)}</div><div><small>叙事范围</small>${escapeHtml(item.narrativeScope)}</div><div><small>游戏状态</small>${isWursWw1?'一战时期档案':item.archiveGroup==='regional'?'地区学院档案':item.playable===false?'非独立可玩势力':'核心学院记录'}</div><div><small>设定状态</small>${item.canonStatus}</div></div><h2>核心议题</h2><ul class="issue-list">${item.issues.map((value, index) => `<li><span>${String(index + 1).padStart(2, '0')} //</span> ${escapeHtml(value)}</li>`).join('')}</ul>${item.people.length ? `<h2>关联人物</h2><p>${item.people.map(escapeHtml).join(' · ')}</p>` : ''}${mergedTopic ? `<h2>学院政治与社会全档</h2><div class="topic-prose">${renderTopicBody(mergedTopic)}</div>` : ''}`;
  if (item.entityType === 'person') body = `<div class="detail-meta"><div><small>身份</small>${escapeHtml(item.role)}</div><div><small>所属</small>${escapeHtml(item.affiliation)}</div>${item.narrativeScope ? `<div><small>叙事范围</small>${escapeHtml(item.narrativeScope)}</div>` : ''}</div><h2>已知记录</h2><p>${escapeHtml(item.summary)}</p>${item.details ? `<p>${escapeHtml(item.details)}</p>` : ''}<div class="warning-file"><b>资料边界</b><p>该人物档案仅依据当前资料，尚未确认的姓名、性格与经历不会补写。</p></div>`;
  if (item.entityType === 'organization') {
    body = `<div class="detail-meta"><div><small>组织类型</small>${escapeHtml(item.type)}</div><div><small>所属体系</small>${escapeHtml(item.parentName||'独立组织记录')}</div><div><small>叙事范围</small>${escapeHtml(item.narrativeScope||'1038年既成历史')}</div><div><small>设定状态</small>${item.canonStatus}</div></div>
      ${isPactColdWar ? `<div class="warning-file"><b>条件路线形态 // 冷战两极分支</b><p>${escapeHtml(item.details)}</p></div>` : ''}
      <h2>组织摘要</h2><p>${escapeHtml(item.summary)}</p>
      ${isPactColdWar ? `<div class="space-actions"><button type="button" class="sys-button" data-open="HM-ORG-0005">查看 1038 原版五校中立公约档案 →</button></div>` : visualGallery('辅助徽章', visualManifest?.auxiliaryEmblems[item.archiveId])}`;
  }
  if (item.entityType === 'event') body = `<div class="detail-meta"><div><small>纪年</small>${escapeHtml(item.dateLabel)}</div><div><small>时间精度</small>${item.datePrecision}</div><div><small>事件类型</small>${item.eventType}</div><div><small>设定状态</small>${item.canonStatus}</div></div><h2>已确认记录</h2><p>${escapeHtml(item.summary)}</p>`;
  if (item.entityType === 'mechanism') body = `<p class="detail-lead">${escapeHtml(item.details)}</p><h2>能力边界</h2><ul>${item.limits.map(value => `<li>${escapeHtml(value)}</li>`).join('')}</ul><h2>影响因素</h2><p>${escapeHtml(item.factors)}</p><h2>特殊个体</h2><p>${escapeHtml(item.exception)}</p>`;
  if (item.entityType === 'route') body = `<div class="warning-file"><b>${escapeHtml(item.status)}</b><p>本条属于未来路线档案，不写入1038年既成历史。</p></div><h2>路线摘要</h2><p>${escapeHtml(item.summary)}</p>${visualGallery('辅助徽章', visualManifest?.auxiliaryEmblems[item.archiveId])}`;
  if (item.entityType === 'topic') body = `<div class="detail-meta"><div><small>叙事范围</small>${escapeHtml(item.narrativeScope)}</div><div><small>资料来源</small>${escapeHtml(item.sourceFile)}</div></div><div class="topic-prose">${renderTopicBody(item)}</div>`;
  if (item === southNorthportSarRecord) {
    body += '<div class="space-actions"><button type="button" class="sys-button" data-open="HM-ACA-0005">查看 1038 铁律书院原档 →</button></div>';
  }
  const relatedTopicIds = (item.topicIds ?? []).filter(tid => tid !== mergedTopicId);
  if (relatedTopicIds.length) body += `<h2>更新专题</h2><div class="topic-related">${relatedTopicIds.map(tid=>{const topic=entityById(tid);return `<button type="button" class="text-link" data-related-topic="${tid}">${escapeHtml(topic.name)} →</button>`;}).join('')}</div>`;
  if (item.entityType === 'academy') {
    body += `<div class="space-actions dossier-links">${academyEquipmentButton(isWursWw1 ? entityById('HM-ACA-0001') : item)}${visualManifest.academyGalleries[galleryKey] ? `<button class="sys-button" type="button" data-terminal-jump="blade-array" data-target="gallery:${galleryKey}">进入学院群像</button>` : ''}</div>`;
    body += visualGallery('学院群像', visualManifest?.academyGalleries[galleryKey]);
    if (!isWursWw1) body += visualGallery('辅助徽章', visualManifest?.auxiliaryEmblems[item.archiveId]);
  }
  const affiliation = D.academies.find(academy => academy.name === item.affiliation);
  const image = item.image ?? affiliation?.image;
  const title = escapeHtml(item.name);
  const banner = image ? `<button type="button" class="dossier-evidence" data-visual-src="${escapeHtml(image)}" data-visual-title="${title}" aria-label="打开${title}大图">${assetFrame(image,item.name,{slot:'dossier-slot',eager:true})}</button>` : '';
  const watermark = image ? assetFrame(image,'',{slot:'dossier-watermark'}) : '';
  const comment = getStanceView(item);
  const binder = app.dataset.view === 'evidence-desk';
  inspector.classList.toggle('is-binder', binder);
  if (binder) {
    const split = body.indexOf('<h2>');
    const left = split < 0 ? body : body.slice(0, split);
    const right = split < 0 ? '' : body.slice(split);
    setInspectorContent(`<header class="binder-topbar"><div class="inspector-nav-left">${backButton}${fileNo(item.archiveId)}</div><button type="button" class="sys-button" data-optics-uv aria-pressed="${uv.latched}">UV-365</button></header>
      <div class="binder-spread"><section class="binder-page binder-page-left">${banner}<h1>${title}</h1><p>${escapeHtml(item.summary || '')}</p>${left.replace('detail-meta','detail-meta meta-grid-2x3').replaceAll('<div><small>','<div class="meta-plaque"><small class="meta-label">')}</section>
      <div class="binder-spine" aria-hidden="true"><i class="spine-clip"></i><i class="spine-clip"></i><i class="spine-clip"></i></div>
      <section class="binder-page binder-page-right">${right.replaceAll('<li>','<li class="issue-item">')}<div class="appendix-box">${stancePanel(item,false,true)}</div></section></div>`);
    showInspector();
    return;
  }
  setInspectorContent(`<header class="dossier-topbar"><div class="inspector-nav-left">${backButton}${fileNo(item.archiveId)}</div></header>
    <header class="dossier-banner">${banner}<div class="dossier-stamp" data-stance-record="${item.archiveId}" data-stance-mode="stamp"><span class="classified-stamp">${escapeHtml(comment.stance.stamp)}</span></div></header>
    <div class="dossier-content"><div class="detail-header">${fileNo(item.archiveId)}${stamp(item.canonStatus, item.canonStatus === '正式设定' ? 'verified' : 'conditional')}<h1>${title}</h1><p>${escapeHtml(item.summary || '')}</p></div>${body}
    <footer class="dossier-footer">${watermark}<div>${stancePanel(item)}${comment.note ? '<button class="sys-button" type="button" data-optics-uv aria-pressed="' + uv.latched + '">UV-365</button>' : ''}</div></footer></div>`);
  showInspector();
}

const uv = { latched:false, x:null, y:null, frame:0 };
const RIGHT_DRAG_THRESHOLD = 8;
let rightPress = null;
let lastRightActionAt = 0;
function isEditing(target) { return !!target?.closest?.('input, textarea, select, [contenteditable="true"]'); }
function setUvButton() {
  document.querySelector('#uvBtn').setAttribute('aria-pressed', String(uv.latched));
  optics.querySelector('[data-optics-uv]')?.setAttribute('aria-pressed', String(uv.latched));
  inspector.querySelector('[data-optics-uv]')?.setAttribute('aria-pressed', String(uv.latched));
}
function scheduleUv() {
  const active = uv.latched;
  if (!active && document.body.classList.contains('uv-active')) {
    document.querySelectorAll('.uv-reveal').forEach(node => node.setAttribute('aria-hidden', 'true'));
    spatial.updateUv(0,0,false);
  }
  document.body.classList.toggle('uv-active', active);
  if (!active || uv.frame) return;
  uv.frame = requestAnimationFrame(() => {
    uv.frame = 0;
    if (!uv.latched) return;
    const reveals = [...document.querySelectorAll('.uv-reveal')];
    const panel = currentModal() ?? app;
    const target = [...panel.querySelectorAll('.uv-reveal')].find(node => {
      const rect = node.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    });
    const rect = uv.x === null && target?.getBoundingClientRect();
    const x = uv.x ?? (rect ? rect.left + Math.min(rect.width / 2, 120) : window.innerWidth / 2);
    const y = uv.y ?? (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
    document.body.style.setProperty('--uv-x', `${x}px`);
    document.body.style.setProperty('--uv-y', `${y}px`);
    spatial.updateUv(x,y,!currentModal());
    const positions = reveals.map(node => [node, node.getBoundingClientRect()]);
    positions.forEach(([node, bounds]) => {
      node.style.setProperty('--lx', `${(x - bounds.left)*(node.offsetWidth/bounds.width||1)}px`);
      node.style.setProperty('--ly', `${(y - bounds.top)*(node.offsetHeight/bounds.height||1)}px`);
      const distance = Math.hypot(Math.max(bounds.left - x, 0, x - bounds.right), Math.max(bounds.top - y, 0, y - bounds.bottom));
      node.setAttribute('aria-hidden', String(distance > 122));
    });
  });
}

function setUvLatched(next, x = null, y = null) {
  uv.latched = Boolean(next);
  if (uv.latched && Number.isFinite(x) && Number.isFinite(y)) {
    uv.x = x;
    uv.y = y;
  }
  setUvButton();
  scheduleUv();
}

function toggleUv(event) {
  setUvLatched(!uv.latched, event?.detail ? event.clientX : null, event?.detail ? event.clientY : null);
}

const typeNames = {academy:'学院', person:'人物', organization:'组织', event:'事件', mechanism:'机制', route:'未来路线', equipment:'装备', topic:'专题'};
const searchEntries = [...D.entities.filter(item => !mergedAcademyTopics[item.archiveId]), ...D.equipmentRecords].map(item => {
  const mergedId = academyPoliticsTopic[item.archiveId];
  const merged = mergedId ? entityById(mergedId) : null;
  return {
    item,
    text: (JSON.stringify(item) + (merged ? ' ' + JSON.stringify(merged) : '')).toLowerCase(),
    names: [item.name, item.model, ...(item.aliases ?? []), ...(merged?.aliases ?? [])].filter(Boolean).map(value => value.toLowerCase())
  };
});

function renderSearch() {
  const query = search.value.trim().toLowerCase();
  if (!query) {
    searchPanel.innerHTML = `<p class="search-caption">检索 ${searchEntries.length - D.equipmentRecords.length} 个去重档案实体及 ${D.equipmentRecords.length} 条装备记录。</p>`;
    return;
  }
  const rank = names => names.includes(query) ? 0 : names.some(name => name.startsWith(query)) ? 1 : names.some(name => name.includes(query)) ? 2 : 3;
  const matches = searchEntries.filter(entry => entry.text.includes(query)).sort((a,b) => rank(a.names) - rank(b.names));
  const destinations={academy:'blade-array',organization:'evidence-desk',event:'history-ice',person:'blade-array',equipment:'equipment',topic:'topics',route:'routes',mechanism:'mechanisms'};
  searchPanel.innerHTML = matches.length ? `<p class="search-caption">找到 ${matches.length} 条档案${matches.length > 30 ? ' · 显示前 30 条' : ''}</p>${matches.slice(0,30).map(({item}) =>
    `<div class="search-hit"><button type="button" data-search-open="${item.archiveId}" data-search-type="${item.entityType}"><small>${typeNames[item.entityType]} · ${item.archiveId}</small><b>${escapeHtml(item.entityType === 'equipment' ? `${item.model} ${item.name}` : item.name)}</b><span>${escapeHtml(item.summary || item.role || '')}</span></button><button type="button" class="search-locate" data-search-locate="${item.archiveId}" data-destination="${destinations[item.entityType]}">定位</button></div>`
  ).join('')}` : '<p class="search-caption">没有找到相关档案</p>';
}

function showSearch() {
  setMobileMenu(false);
  renderSearch();
  openModal(searchDialog, search);
  search.select?.();
}

function setMobileMenu(expanded) {
  directory.hidden = !expanded;
  header.classList.toggle('mobile-open', expanded);
  document.querySelector('#menuBtn').setAttribute('aria-expanded', String(expanded));
}
directory.innerHTML = `<div class="directory-head"><strong>完整档案目录</strong><button type="button" class="sys-button" data-close-directory aria-label="关闭目录">×</button></div>
  <div class="directory-routes">${Object.entries(viewLabels).map(([id,label]) => `<a href="#${id}">${label}</a>`).join('')}</div>
  <div class="directory-topic-grid">${D.topicGroups.map(group => {
    const items = group.id === 'politics' ? politicsCatalogItems() : D.topics.filter(item => item.group === group.id && !mergedAcademyTopics[item.archiveId]);
    return `<details><summary>${escapeHtml(group.name)}</summary><div>${items.map(item => `<button type="button" data-open="${item.archiveId}">${escapeHtml(item.name)}</button>`).join('')}</div></details>`;
  }).join('')}</div>`;

document.querySelector('#menuBtn').onclick = () => setMobileMenu(directory.hidden);
document.querySelector('#uvBtn').onclick = toggleUv;
document.querySelector('#searchBtn').onclick = event => {
  event.currentTarget.focus({preventScroll:true});
  showSearch();
};
sideClose.onclick = () => closeModal();
backdrop.onclick = () => closeModal();
header.addEventListener('click', event => {
  const switcher = event.target.closest('[data-stance]');
  if (switcher) setStance(Number(switcher.dataset.stance));
  const route = event.target.closest('#nav a[href="#equipment"], #directory a[href="#equipment"], #nav a[href="#history-ice"], #directory a[href="#history-ice"]');
  if (route && route.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    go(route.hash.slice(1));
  }
  if (event.target.closest('a[href^="#"]')) setMobileMenu(false);
  if (event.target.closest('[data-close-directory]')) {
    setMobileMenu(false);
    document.querySelector('#menuBtn').focus();
  }
  if (!event.target.closest('#directory [data-open]')) return;
  const button = event.target.closest('[data-open]');
  setMobileMenu(false);
  document.querySelector('#menuBtn').focus();
  openEntity(button.dataset.open);
});
inspector.addEventListener('click', event => {
  if (event.target.closest('[data-inspector-back]')) {
    const prev = inspectorHistory.pop();
    if (prev?.dossier) openColdwarDossier(prev.id, { _fromBack: true });
    else if (prev) openEntity(prev.id, { era: prev.era, scenario: prev.scenario, _fromBack: true });
    return;
  }
  if (event.target.closest('[data-cw-overview]')) openColdwarDossier('cw-concord-macro');
  else if (event.target.closest('[data-optics-uv]')) toggleUv(event);
  else if(!spatial.click(event))archiveAction(event);
});
app.addEventListener('click', event => {
  if(spatial.click(event))return;
  const next = event.target.closest('[data-go], [data-topic-jump], [data-timeline-filter], [data-relation-year], [data-map-index], #mapTone, [data-faction], #densityBtn');
  if (!next) { archiveAction(event); return; }
  if (next.dataset.go) go(next.dataset.go);
  else if (next.dataset.topicJump) {
    event.preventDefault();
    document.querySelector(`#topic-${next.dataset.topicJump}`).scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  } else if (next.dataset.timelineFilter) {
    viewState.timelineFilter = next.dataset.timelineFilter;
    mountView(viewState.view==='history-ice'?spatial.renders['history-ice']():timeline(viewState.timelineFilter));
    app.querySelector('[data-timeline-filter].active')?.focus({preventScroll:true});
  } else if (next.dataset.relationYear) {
    viewState.relationYear = Number(next.dataset.relationYear);
    render('relations');
    app.querySelector('[data-relation-year].active')?.focus({preventScroll:true});
  } else if (next.id === 'mapTone' || next.dataset.mapIndex !== undefined) {
    if (next.id === 'mapTone') mapDark = !mapDark;
    else mapIndex = Number(next.dataset.mapIndex);
    const focus = next.id === 'mapTone' ? '#mapTone' : `[data-map-index="${mapIndex}"]`;
    document.querySelector('#realMaps').outerHTML = resolveAssets(mapPanel());
    app.querySelector(focus)?.focus({preventScroll:true});
  } else if (next.hasAttribute('data-faction')) {
    if (next.dataset.faction) {
      equipmentState.academy = next.dataset.faction;
      app.querySelector('[data-equipment-filter="academy"]').value = equipmentState.academy;
    } else {
      resetEquipmentFilters();
      app.querySelectorAll('[data-equipment-filter], #equipmentSearch').forEach(control => { control.value = ''; });
      app.querySelector('#equipmentSearch').dispatchEvent(new Event('reset-equipment-query'));
    }
    replaceEquipmentResults();
  } else if (next.id === 'densityBtn') {
    equipmentState.compact = !equipmentState.compact;
    next.setAttribute('aria-pressed', String(equipmentState.compact));
    next.textContent = equipmentState.compact ? '标准网格' : '紧凑网格';
    replaceEquipmentResults();

  }
});
app.addEventListener('change', event => {
  if (event.target.id === 'arsenalPng') return openArsenalPng(event.target.files[0]);
  const filter = event.target.dataset.equipmentFilter;
  if (!filter) return;
  equipmentState[filter] = event.target.value;
  replaceEquipmentResults();
});

search.addEventListener('input', event => { if (!event.isComposing) renderSearch(); });
search.addEventListener('compositionend', renderSearch);
searchDialog.addEventListener('click', event => {
  if (event.target.closest('[data-close-search]')) { closeModal(); return; }
  const locate=event.target.closest('[data-search-locate]');
  if(locate){closeModal();focusRoute(locate.dataset.destination,locate.dataset.searchLocate);return;}
  const result = event.target.closest('[data-search-open]');
  if (!result) return;
  closeModal();
  if (result.dataset.searchType === 'equipment') openEquipment(result.dataset.searchOpen);
  else openEntity(result.dataset.searchOpen);
});
search.addEventListener('keydown', event => {
  if (!event.isComposing && event.key === 'ArrowDown') {
    event.preventDefault();
    searchPanel.querySelector('button')?.focus();
  }
});

document.addEventListener('pointermove', event => {
  spatial.trackDeskPointer(event.clientX,event.clientY);
  if (rightPress && rightPress.id === event.pointerId && !rightPress.dragged &&
      Math.hypot(event.clientX - rightPress.x, event.clientY - rightPress.y) > RIGHT_DRAG_THRESHOLD) {
    rightPress.dragged = true;
  }
  if (event.pointerType === 'touch' && !uv.latched) return;
  uv.x = event.clientX;
  uv.y = event.clientY;
  scheduleUv();
}, {passive:true});
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' && uv.latched) {
    uv.x = event.clientX;
    uv.y = event.clientY;
    scheduleUv();
  }
  if (event.button !== 2 || event.pointerType === 'touch' || isEditing(event.target)) return;
  rightPress = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false, toggled: false };
});
window.addEventListener('pointerup', event => {
  if (event.button !== 2 || !rightPress || rightPress.id !== event.pointerId) return;
  const press = rightPress;
  rightPress = null;
  const moved = press.dragged || Math.hypot(event.clientX - press.x, event.clientY - press.y) > RIGHT_DRAG_THRESHOLD;
  // Suppress the context menu event that follows release on Windows, including after a drag.
  lastRightActionAt = Date.now();
  if (!moved && !press.toggled && !isEditing(event.target)) {
    press.toggled = true;
    setUvLatched(!uv.latched, event.clientX, event.clientY);
  }
});
window.addEventListener('pointercancel', () => { rightPress = null; });
window.addEventListener('blur', () => { rightPress = null; });
window.addEventListener('scroll', scheduleUv, {capture:true, passive:true});
window.addEventListener('resize', scheduleUv, {passive:true});
document.addEventListener('contextmenu', event => {
  if (isEditing(event.target)) return;
  event.preventDefault();
  if (rightPress) {
    // macOS can dispatch contextmenu before pointerup.
    const moved = rightPress.dragged || Math.hypot(event.clientX - rightPress.x, event.clientY - rightPress.y) > RIGHT_DRAG_THRESHOLD;
    if (!moved && !rightPress.toggled) {
      rightPress.toggled = true;
      lastRightActionAt = Date.now();
      setUvLatched(!uv.latched, event.clientX, event.clientY);
    }
    return;
  }
  if (event.button === 2 && Date.now() - lastRightActionAt > 120) {
    lastRightActionAt = Date.now();
    setUvLatched(!uv.latched, event.clientX, event.clientY);
  }
});

document.addEventListener('keydown', event => {
  if (event.isComposing) return;
  const active = currentModal();
  if (event.key === 'Escape') {
    if (active) closeModal();
    else if (!directory.hidden) {
      setMobileMenu(false);
      document.querySelector('#menuBtn').focus();
    } else if (uv.latched) setUvLatched(false);
    return;
  }
  if (active && event.key === 'Tab') {
    const controls = [...active.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), summary, [tabindex="0"]')].filter(node => node.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (!first) { event.preventDefault(); active.focus(); return; }
    if (!active.contains(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (active !== searchDialog) showSearch();
    return;
  }
  if(!active && !isEditing(event.target) && spatial.key(event)){event.preventDefault();return;}
  if(!active && event.altKey && event.shiftKey && event.code==='KeyC' && spatial.key(event)){event.preventDefault();return;}
  if (isEditing(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!event.repeat && event.key.toLowerCase() === 'u') {
    event.preventDefault();
    toggleUv();
    return;
  }
  if (!event.repeat && /^[1-4]$/.test(event.key)) setStance(Number(event.key));
  if (event.key === '/' && !active) { event.preventDefault(); showSearch(); }
});
document.addEventListener('click', event => {
  if (!directory.hidden && !header.contains(event.target)) setMobileMenu(false);
});
window.addEventListener('hashchange',loadHash);
window.addEventListener('resize',spatial.resize,{passive:true});
document.body.dataset.stance = stanceId;
syncModals();
bindAssets(header);
loadHash();
