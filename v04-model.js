(() => {
  const legacy = window.ARCHIVE;
  const slug = value => String(value).toLowerCase().replace(/[\s·/／]+/g, '-').replace(/[^\w\u3400-\u9fff-]/g, '');
  const canon = '正式设定';
  const idByName = new Map();
  const academyImages = {wurs:'assets/wurs-high-emblem.png',concord:'assets/concord-emblem.png',aksen:'assets/aksen-emblem.png',lifeng:'assets/lifeng-emblem.png',iron:'assets/iron-emblem.png',viris:'assets/viris-emblem.png'};

  const academies = legacy.academies.map((item, index) => {
    const entity = {...item,image:academyImages[item.id],archiveId:`HM-ACA-${String(index + 1).padStart(4,'0')}`,slug:item.id,entityType:'academy',canonStatus:canon,archiveStatus:item.status,aliases:item.former?[item.former]:[],narrativeScope:'1038年既成历史',playable:true};
    idByName.set(item.name,entity.archiveId); return entity;
  });
  [
    {id:'watch',name:'守望学院',camp:'联邦学生会',status:'联邦直属·非独立可玩',summary:'联邦学生会体系内的直属学院之一，在游戏中不作为独立可玩势力存在。',details:'守望学院已确认为可按正常学院档案介绍的学院，并拥有独立校徽；其资料归入联邦学生会相关路线。现有资料尚未提供完整历史、治理结构与人物记录。',issues:['联邦学生会体系内的学院定位','独立校徽与学院身份','详细设定仍待原始资料拆分'],people:[],image:'assets/watch-academy-emblem.png'},
    {id:'gongheng',name:'公衡学院',camp:'联邦学生会',status:'联邦直属·非独立可玩',summary:'联邦学生会体系内的直属学院之一，在游戏中不作为独立可玩势力存在。',details:'公衡学院已确认为可按正常学院档案介绍的学院，并拥有独立校徽；其资料归入联邦学生会相关路线。现有资料尚未提供完整历史、治理结构与人物记录。',issues:['联邦学生会体系内的学院定位','独立校徽与学院身份','详细设定仍待原始资料拆分'],people:[],image:'assets/gongheng-academy-emblem.png'}
  ].forEach((item,offset)=>{const entity={...item,former:'联邦学生会直属学院',archiveId:`HM-ACA-${String(7+offset).padStart(4,'0')}`,slug:item.id,entityType:'academy',canonStatus:canon,archiveStatus:item.status,aliases:[],narrativeScope:'条件路线 / 联邦未来路线',playable:false,parentName:'联邦学生会',tone:'amber'};academies.push(entity);idByName.set(item.name,entity.archiveId);});

  const people=legacy.people.map((item,index)=>{const entity={...item,archiveId:`HM-PER-${String(index+1).padStart(4,'0')}`,slug:slug(item.name),entityType:'person',canonStatus:canon};idByName.set(item.name,entity.archiveId);return entity;});
  const organizations=legacy.orgs.map((item,index)=>{const images={'高校联盟':'assets/university-alliance.png','学院同盟':'assets/academy-alliance.png','协调发展委员会':'assets/coordination-development-committee.png','全阿伦多发展组织':'assets/alundo-development-organization.png','联合自卫公约':'assets/joint-self-defense-pact.png','乌尔斯学生联盟':'assets/student-common-line.png'};const entity={...item,image:images[item.name]||null,archiveId:`HM-ORG-${String(index+1).padStart(4,'0')}`,slug:slug(item.name),entityType:'organization',canonStatus:canon,narrativeScope:'1038年既成历史'};idByName.set(item.name,entity.archiveId);return entity;});
  [
    {name:'联邦学生会',type:'未来路线组织',summary:'未来路线中的联邦组织框架，守望学院与公衡学院包含在该体系内；二者不作为独立可玩势力存在。',image:'assets/federal-emblem.png',narrativeScope:'条件路线 / 联邦未来路线'},
    {name:'乌尔斯秩序维持委员会',type:'理事会体系内组织',summary:'隶属于乌尔斯高级中学（理事会）体系的组织，所用视觉为组织徽章而非校徽。',image:'assets/wurs-order-committee-badge.png',narrativeScope:'1038年既成历史',parentName:'乌尔斯高级中学'}
  ].forEach((item,offset)=>{const entity={...item,archiveId:`HM-ORG-${String(7+offset).padStart(4,'0')}`,slug:slug(item.name),entityType:'organization',canonStatus:canon};organizations.push(entity);idByName.set(item.name,entity.archiveId);});

  const classifyEvent=value=>/战争|战役|行动|攻势|宣战|叛乱/.test(value)?'战争与行动':/成立|革命|改革|协定|条约|联盟|组织|政变|退出|解散/.test(value)?'政治与组织':'社会与局势';
  const events=legacy.timeline.map((item,index)=>({archiveId:`HM-EVT-${String(index+1).padStart(4,'0')}`,slug:`event-${index+1}`,entityType:'event',dateLabel:item[0],dateStart:Number.parseFloat(item[0]),datePrecision:item[0].split('.').length>2?'日':item[0].includes('.')?'月':'年',name:item[1],summary:item[2],eventType:classifyEvent(item.join('')),canonStatus:canon}));
  const mechanisms=legacy.mechanisms.map((item,index)=>({...item,archiveId:`HM-MEC-${String(index+1).padStart(4,'0')}`,slug:item.id,entityType:'mechanism',canonStatus:canon}));
  const governance=legacy.governance.map((item,index)=>({...item,archiveId:`HM-GOV-${String(index+1).padStart(4,'0')}`,academyId:idByName.get(item.academy)||null,canonStatus:canon}));
  const routeImages={'学生共通线':'assets/student-common-line.png','乌尔斯群星派路线':'assets/wurs-stars-route-emblem.png'};
  const routes=legacy.futureRoutes.map((item,index)=>({...item,image:routeImages[item.name]||null,archiveId:`HM-RTE-${String(index+1).padStart(4,'0')}`,slug:slug(item.name),entityType:'route',canonStatus:item.status.includes('正式')?canon:'条件设定'}));
  const sources=legacy.sources.map((name,index)=>({archiveId:`HM-SRC-${String(index+1).padStart(4,'0')}`,name,entityType:'source',sourceType:/图|徽章|校徽/.test(name)?'视觉资料':'原始文档',archiveStatus:'已归档',access:'不随网站发布'}));

  const visualAssets=[
    ['HM-IMG-0001','联邦学生会校徽','联邦学生会','assets/federal-emblem.png','校徽','未来路线组织识别'],
    ['HM-IMG-0002','乌尔斯艺术学院历史校徽','乌尔斯高级中学','assets/wurs-art-emblem.png','历史校徽','历史视觉记录'],
    ['HM-IMG-0003','砺锋中学校徽','砺锋中学','assets/lifeng-emblem.png','校徽','学院识别'],
    ['HM-IMG-0004','寒芒终尽项目 LOGO','寒芒终尽','assets/hanmang-logo.png','项目标识','网站与项目识别'],
    ['HM-IMG-0005','学院同盟视觉标识','学院同盟','assets/academy-alliance.png','联盟标识','组织识别'],
    ['HM-IMG-0006','高校联盟视觉标识','高校联盟','assets/university-alliance.png','联盟标识','组织识别'],
    ['HM-IMG-0007','乌尔斯高级中学校徽','乌尔斯高级中学','assets/wurs-high-emblem.png','校徽','学院识别'],
    ['HM-IMG-0008','阿克森中学校徽','阿克森中学','assets/aksen-emblem.png','校徽','学院识别'],
    ['HM-IMG-0009','协和联合学院校徽','协和联合学院','assets/concord-emblem.png','校徽','学院识别'],
    ['HM-IMG-0010','维里斯中学校徽','维里斯中学','assets/viris-emblem.png','校徽','学院识别','v0.5'],
    ['HM-IMG-0011','铁律书院校徽','铁律书院','assets/iron-emblem.png','校徽','学院识别','v0.5'],
    ['HM-IMG-0012','学生共通线及学生联盟标识','学生共通线 / 乌尔斯学生联盟','assets/student-common-line.png','游戏识别标识','在正式游戏中承担校徽识别作用，并用于乌尔斯学生联盟识别；不是校徽','v0.5'],
    ['HM-IMG-0013','乌尔斯秩序维持委员会徽章','乌尔斯秩序维持委员会','assets/wurs-order-committee-badge.png','组织徽章','乌尔斯高级中学（理事会）体系内组织识别','v0.5'],
    ['HM-IMG-0014','乌尔斯群星派路线校徽','乌尔斯群星派路线','assets/wurs-stars-route-emblem.png','路线专用校徽','条件路线识别'],
    ['HM-IMG-0015','守望学院校徽','守望学院','assets/watch-academy-emblem.png','校徽','联邦学生会体系内学院识别；网站仅展示单个主校徽'],
    ['HM-IMG-0016','公衡学院校徽','公衡学院','assets/gongheng-academy-emblem.png','校徽','联邦学生会体系内学院识别；网站仅展示单个主校徽'],
    ['HM-IMG-0017','全阿伦多发展组织标识','全阿伦多发展组织','assets/alundo-development-organization.png','组织标识','组织识别',null,'v0.5'],
    ['HM-IMG-0018','协调发展委员会标识','协调发展委员会','assets/coordination-development-committee.png','组织标识','组织识别',null,'v0.5'],
    ['HM-IMG-0019','联合自卫公约标识','联合自卫公约','assets/joint-self-defense-pact.png','组织标识','组织识别',null,'v0.5']
  ].map(item=>({archiveId:item[0],name:item[1],entityName:item[2],entityId:idByName.get(item[2])||null,src:item[3],assetType:item[4],displayRole:item[5],canonStatus:canon,sourceStatus:'最新原图已归档',versionIntroduced:item[7]||'v0.4',versionUpdated:item[6]||null}));

  const relationRows=[
    ['高校联盟','砺锋中学','成员','公开',1021,null,'1038年既成历史'],['高校联盟','铁律书院','成员','公开',1021,null,'1038年既成历史'],['高校联盟','维里斯中学','成员','公开',1021,1027,'1038年既成历史'],
    ['学院同盟','协和联合学院','成员','公开',1025,1027,'1038年既成历史'],['学院同盟','乌尔斯高级中学','成员','公开',1025,1027,'1038年既成历史'],['学院同盟','阿克森中学','成员','公开',1025,1027,'1038年既成历史'],
    ['高校联盟','学院同盟','敌对','公开',1025,1027,'1038年既成历史'],['砺锋中学','铁律书院','秘密合作','秘密',1030,1038,'1038年既成历史'],['砺锋中学','乌尔斯高级中学','干涉与对抗','公开',1034,null,'1038年既成历史'],
    ['协和联合学院','乌尔斯学生联盟','合作','公开',1036,null,'1038年既成历史'],['乌尔斯高级中学','乌尔斯学生联盟','对抗','公开',1034,null,'1038年既成历史'],
    ['全阿伦多发展组织','砺锋中学','合作','公开',1021,null,'1038年既成历史'],['全阿伦多发展组织','铁律书院','合作','公开',1021,null,'1038年既成历史'],
    ['乌尔斯高级中学','乌尔斯秩序维持委员会','理事会体系内组织','公开',1034,null,'1038年既成历史'],
    ['联邦学生会','守望学院','直属学院','公开',null,null,'条件路线 / 联邦未来路线'],['联邦学生会','公衡学院','直属学院','公开',null,null,'条件路线 / 联邦未来路线']
  ];
  const relations=relationRows.map((r,index)=>({archiveId:`HM-REL-${String(index+1).padStart(4,'0')}`,from:r[0],to:r[1],fromId:idByName.get(r[0])||slug(r[0]),toId:idByName.get(r[1])||slug(r[1]),relationType:r[2],visibility:r[3],dateStart:r[4],dateEnd:r[5],narrativeScope:r[6],canonStatus:canon}));

  const entities=[...academies,...people,...organizations,...events,...mechanisms,...routes];
  window.HANMANG={
    meta:{title:'寒芒终尽 · 官方世界观资料站',version:'v0.7',archiveYear:1038,classification:'第二阶段内部预览',updatedAt:'2026-09-01'},
    academies,people,organizations,events,mechanisms,governance,routes,sources,relations,entities,
    society:legacy.society,equipment:legacy.equipmentRules,visuals:visualAssets,
    schema:{version:'0.7',entityIdFormat:'HM-{TYPE}-{NNNN}',canonStatuses:['正式设定','草案','待确认','冲突待裁定','已废弃','历史设定','资料不足']}
  };
})();
