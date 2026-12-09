(() => {
  const D = window.ARCHIVE;
  D.version = 'v0.3';
  D.visuals = [
    {name:'联邦学生会徽章',scope:'联邦未来路线',src:'assets/federal-emblem.png',status:'正式视觉资料'},
    {name:'乌尔斯艺术学院时期校徽',scope:'乌尔斯艺术学院时期',src:'assets/wurs-art-emblem.png',status:'正式视觉资料'},
    {name:'砺锋校徽',scope:'砺锋中学',src:'assets/lifeng-emblem.png',status:'正式视觉资料'}
  ];
  const academyImages = {wurs:'assets/wurs-art-emblem.png',lifeng:'assets/lifeng-emblem.png'};
  D.academies.forEach(a => { if (academyImages[a.id]) a.image = academyImages[a.id]; });
  D.society = {
    title:'阿伦多社会行为倾向',
    status:'正式参考资料',
    warning:'这些内容描述总体倾向，不是所有阿伦人的绝对规则，也不能用于推导某个具体人物必然拥有的性格、动机或固定行为。',
    groups:[
      {name:'学生',summary:'整体上更容易呈现较鲜明、激进和目标纯粹的倾向；行动可能脱离现实，但相对纯粹的目标感也可能帮助学院保持原有方向。'},
      {name:'大人',summary:'相较学生通常更成熟，倾向理性、务实和利益最大化；公开行为与真实目标可能并不完全一致。'}
    ]
  };
  D.governance = [
    {academy:'乌尔斯艺术学院／高级中学',management:'理事会＋学生会（群星殿）',armed:'巡纪部（学生路线）',note:'1019年改革后的艺术学院时期由学生会掌握更高权力；高级中学时期学生会权力明显下降。'},
    {academy:'协和联合学院',management:'联合事务处（学生会）',armed:'协律局',note:'革命后各反抗势力和谈，并于1016年10月建立协和联合学院。'},
    {academy:'阿克森中学',management:'共议会（学生会）',armed:'公序委员会',note:'1018年革命后形成。'},
    {academy:'砺锋中学',management:'理事会；整务会为理事会下辖学生会机关',armed:'砺卫部',image:'assets/lifeng-emblem.png'},
    {academy:'维里斯中学',management:'理事会；学生会为学务联合会',armed:'秩务局'},
    {academy:'铁律书院',management:'理事会／校长办公室，权力集中于杨恒恩',armed:'训纪处'},
    {academy:'科尔特',management:'理事会＋生联会，大人主导学院管理',armed:'通序署'},
    {academy:'诺斯波特制造学院',management:'衡准会（学生会）',armed:'校准执行部'},
    {academy:'北境联合学院',management:'联席会',armed:'校域巡察团'},
    {academy:'凯普沃德中学',management:'学生会',armed:'资料未进一步说明'},
    {academy:'普林韦尔学院',management:'学生会',armed:'资料未进一步说明'},
    {academy:'斯通沃尔学园',management:'学生会',armed:'资料未进一步说明'},
    {academy:'布伦特中学',management:'学生会',armed:'资料未进一步说明'},
    {academy:'康科斯自由地区',management:'康科斯委员会',armed:'康科斯自卫队'},
    {academy:'联邦学生会',management:'联邦中央学生行政机构',armed:'守望学院防卫与治安方面',note:'公衡学院、守望学院确定为联邦直属学校；是否增加其他直属学校由具体联邦路线决定。',image:'assets/federal-emblem.png'}
  ];
  D.futureRoutes = [
    {name:'北方小学院未来',status:'可能性路线集合',summary:'联合、保持现状、统一、战乱、消失、被其他学院划分、联邦直辖等方向均是可能性路线；尚未指定唯一结果。'},
    {name:'乌尔斯内战后学生路线',status:'条件路线',summary:'群星派、新艺派、荣锋派、新生派是内战后的不同路线；稳健派在内战期间和战后初期占主导。'},
    {name:'乌尔斯校方路线',status:'条件路线',summary:'牛成望、李维峻、杨恪分别代表有限改革、深化改革和维持强硬体制的路线。'},
    {name:'阿伦多学院联邦',status:'正式设定的未来路线',summary:'联邦学生会主体制度、公衡与守望两所直属学校、中央与地方关系等构成一条正式设计的未来路线，但并非当前历史必然结果。'},
    {name:'科尔特制度重组',status:'条件路线',summary:'科尔特通过协商自愿进入联邦中央直辖体系。'},
    {name:'铁律终结与南诺斯波特特区',status:'条件路线',summary:'相关变化发生在第二次学院战争之后；具体长期安排仍由后续设计决定。'},
    {name:'北境再扩张危机',status:'条件路线',summary:'扩张派重新上台并挑战联邦内部秩序只是可能出现的一条路线。'}
  ];
  D.equipmentRules = {
    status:'正式设定与长期设计参考',
    warning:'现实地区与历史风格只用于创作参考，不属于《寒芒终尽》世界内部实体；任何装备都不可直接照搬现实原型，也不能仅凭风格参考补出型号、性能或服役历史。',
    styles:[
      ['协和联合学院','现实美国风格'],['砺锋中学','现实德国风格与苏联／俄罗斯工艺'],['乌尔斯艺术学院／高级中学','现实中国装备风格'],['阿克森中学','现实法国风格'],['维里斯中学','现实意大利风格'],['铁律书院','与砺锋相近'],['诺斯波特制造学院','英联邦军事传统与瑞典工业工程思路'],['北境联合学院','现实俄罗斯风格'],['科尔特中学','现实瑞士风格'],['联邦学生会','综合现实中国、美国、俄罗斯的优点']
    ],
    naming:'联邦装备采用由设计地区、装备分系统、服役兵种、类别与性质的英文字母，加三位定型年代序号组成的编号框架；末位表示不同改型或技术状态。',
    technology:'第一次学院战争时期，军事科技大致对应现实二十世纪八十至九十年代；海军大致对应七十至八十年代。'
  };
  D.sources.push('北方地区扩展——小学院的未来.docx','北方扩展——北方5校（除诺斯波特）.docx（修改版）','科尔特和康科斯自由地区.docx','铁律书院的起源.docx','阿伦多人们行为逻辑.docx','寒芒终尽_联邦学生会设定_新版.docx','学院政治结构和学院内部局面.docx（修改版）','寒芒终尽各校武器设计相关原型.docx','三张正式徽章／校徽原图');
})();
