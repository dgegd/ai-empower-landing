/* 由 _build-engine.mjs 自动生成，勿手改。源：lib/layout-stats.mjs + lib/report-detail.mjs */
(function () {
  "use strict";

  // ---------- layout-stats ----------
  var LayoutStats = (function () {
    const OVERDONE = new Set([
      '悲观', '逆来顺受', '情绪多变', '情绪化', '缺乏主见', '内心保守',
      '以自我为中心', '随意', '批判性强',
    ]);
    
    const COLOR_CN = { red: '红', blue: '蓝', yellow: '黄', green: '绿' };
    
    function flattenLayout(layout) {
      const rows = layout?.rows || {};
      const all = [];
      for (const key of ['top', 'mid', 'bot']) {
        (rows[key] || []).forEach((card, idx) => {
          all.push({ ...card, row: key, index: idx, score: key === 'top' ? 1 : key === 'mid' ? 2 : 3 });
        });
      }
      return all;
    }
    
    function analyzeLayout(layout) {
      const cards = flattenLayout(layout);
      const colorCount = { red: 0, blue: 0, yellow: 0, green: 0 };
      for (const c of cards) {
        if (colorCount[c.color] != null) colorCount[c.color] += 1;
      }
      const sortedColors = Object.entries(colorCount).sort((a, b) => b[1] - a[1]);
      const mainColor = sortedColors[0]?.[0];
      const missing = sortedColors.filter(([, n]) => n === 0).map(([k]) => k);
      const singles = sortedColors.filter(([, n]) => n === 1).map(([k]) => k);
      const top = cards.filter((c) => c.row === 'top');
      const mid = cards.filter((c) => c.row === 'mid');
      const bot = cards.filter((c) => c.row === 'bot');
      const overdoneTop = top.filter((c) => OVERDONE.has(c.word));
      const overdoneBot = bot.filter((c) => OVERDONE.has(c.word));
      const botSameColor = bot.length === 4 && bot.every((c) => c.color === bot[0].color);
      const topAllOverdone = top.length === 4 && overdoneTop.length === 4;
      const words = cards.map((c) => c.word);
    
      // contradiction hints
      const wordSet = new Set(words);
      const contradictions = [];
      const pairs = [
        ['随意', '条理'],
        ['乐观', '悲观'],
        ['以自我为中心', '以他人为中心'],
        ['越挫越勇', '逆来顺受'],
        ['批判性强', '平和宽容'],
        ['目标坚定', '缺乏主见'],
      ];
      for (const [a, b] of pairs) {
        const ca = cards.find((c) => c.word === a);
        const cb = cards.find((c) => c.word === b);
        // same pair can't both show; look for color tension instead via scores of opposite tendencies in top vs bot
      }
      // red-blue / yellow-green tension by row
      const has = (color, row) => cards.some((c) => c.color === color && c.row === row);
      if ((has('red', 'top') && has('blue', 'bot')) || (has('blue', 'top') && has('red', 'bot'))) {
        contradictions.push('红蓝拉扯：外显随性/热情与内在严谨/谨慎可能在互相拉锯');
      }
      if ((has('yellow', 'top') && has('green', 'bot')) || (has('green', 'top') && has('yellow', 'bot'))) {
        contradictions.push('黄绿拉扯：进取要结果与求安稳避冲突，可能正在内耗');
      }
    
      const patterns = [];
      if (botSameColor) patterns.push({ id: 1, name: '最后一排同色', hint: '常对应「得不到或已失去」的主题，适合用选项核对：更像旧事未放下，还是近来的空缺感' });
      if (singles.length && mid.some((c) => singles.includes(c.color))) {
        patterns.push({ id: 2, name: '第二排少色', hint: '单张色在中排，可能受环境影响；可用选项核对：更像他人期待，还是场景逼出来的' });
      }
      if (topAllOverdone) patterns.push({ id: 4, name: '第一排全过当', hint: '可能能量偏低或在求安慰；先共情，再用选项确认是「求安慰」还是「自我加压」' });
      if (missing.length) patterns.push({ id: 7, name: '缺失某色', hint: `缺少${missing.map((c) => COLOR_CN[c]).join('、')}，往往是重要信号；用选项核对缺失色被放到何处，而不是开放追问` });
      if (top.every((c) => c.color === top[0]?.color) && top.length === 4) {
        patterns.push({ id: 9, name: '第一排同色', hint: '外在呈现很集中，连读该色优势' });
      }
    
      return {
        cards,
        colorCount,
        mainColor,
        mainColorLabel: COLOR_CN[mainColor] || '',
        missing,
        singles,
        top,
        mid,
        bot,
        overdoneTop,
        overdoneBot,
        contradictions,
        patterns,
        words,
        colorLine: sortedColors.map(([k, n]) => `${COLOR_CN[k]}${n}`).join(' · '),
      };
    }
    return { analyzeLayout: analyzeLayout, flattenLayout: flattenLayout, COLOR_CN: COLOR_CN, OVERDONE: OVERDONE };
  })();

  // ---------- report-detail ----------
  var ReportDetail = (function () {
    /**
     * 色彩性格方法论 · 详细初读报告（本地兜底生成器）
     *
     * 依据：E:/KUKU/agen/心理知识库/色彩性格/
     *   00-总览与分析人格 / 01-四色与钻石法则 / 03-解牌底层逻辑
     *   04-十大牌阵 / 05-反牌正说与特殊阵 / 24牌词条
     *
     * 输出八个维度：当下状态、情感、生活、家庭关系、事业、优势、压力模式、行动方向。
     * 原则：反牌正说先看见礼物；3 分在第三排＝已意识到正在修；0 色/少色是重要信号；
     *       当下状态不是终身标签；不打分、不审讯、不贴死标签。
     */
    
    const DIMENSION_TITLES = [
      '当下状态', '情感', '生活', '家庭关系', '事业', '优势', '压力模式', '行动方向',
    ];
    
    const COLOR_CN = { red: '红', blue: '蓝', yellow: '黄', green: '绿' };
    
    /** 四色速写：动机频道 + 八个维度里的基本倾向（来自 01 / 各词条） */
    const COLOR_PROFILE = {
      red: {
        name: '红', label: '热情', channel: '情与看见', motive: '赞美、舞台、新鲜感',
        emotion: '红色能量让情绪来得快、也走得快：开心时很亮，委屈时也容易外溢。你更在意「被看见、被回应」，而不是被纠正。',
        life: '生活里你更在意新鲜感和连接感——有没有人回应、日子有没有滋味，往往比整齐划一更重要。',
        family: '亲密关系中你想要热情与陪伴，怕冷落，也怕被当头泼冷水。你给出去的热，其实很希望被接住。',
        career: '事业上你靠感染力打开局面，适合需要带动气氛、与人打交道的场；热情需要落点，否则容易同时铺太多摊子。',
        advantage: '感染力、共情和带动氛围是你的天赋。你让事情有温度，这是很难被替代的能力。',
        stress: '压力下容易情绪先行、拍脑门做决定，或被一句认可牵着走；情绪过去后，常觉得自己当时太急。',
        action: '保住你的感受力，同时练「表达前停半拍」——先让情绪被看见，再决定是否要立刻回应。',
        weekly: '这一周只抓一件：把一句「我其实有点…」说完整，别急着用热闹盖过去。',
        avoid: '当众泼冷水、长期冷暴力、死板规矩、反复翻旧账',
      },
      blue: {
        name: '蓝', label: '完美', channel: '理与细节', motive: '逻辑、细节、守时、安全感',
        emotion: '蓝色能量让情绪多向内走：细、沉、反复想，外表未必看得出来。你在意的往往不是事情本身，而是其中的分寸与可靠性。',
        life: '生活里你需要秩序和确定性；混乱、临时变卦、模糊承诺，会先耗掉你的安全感。',
        family: '亲密里你看重靠谱、细节与兑现；含糊和「差不多」最伤你。你的付出常默默做，却希望对方能懂。',
        career: '事业上你的审慎、严谨与风险意识是底层能力；适合要规划、要数据、要专业的事，只是别让完美把行动拖住。',
        advantage: '条理、细节和把事情想周全的能力是你的礼物。别人放心交付给你，是因为你靠得住。',
        stress: '压力下容易反复思虑、内耗、把一件事翻来覆去想；外表平静，心里已经演了很多遍。',
        action: '继续用审慎当礼物，同时给行动设个「够好就出发」的截止点，别等所有细节齐了才动。',
        weekly: '这一周只抓一件：给一件犹豫中的事定个「够好就出发」的时间点，到点就动。',
        avoid: '临时变动、粗糙大意、过度吹捧、情绪化、模糊承诺',
      },
      yellow: {
        name: '黄', label: '力量', channel: '利与结果', motive: '结果、效率、话语权',
        emotion: '黄色能量让情绪常和目标受阻绑在一起：急、火、不服，但很少示弱。你不是没感受，只是习惯先解决事。',
        life: '生活节奏偏结果导向，容易把「做成」当成安心；停下来反而比忙起来更不自在。',
        family: '家里人事上你可能更想主导；冲突时谈事实多、谈感受少。你以为在解决问题，对方可能只想要一句「我懂」。',
        career: '事业是你能量最顺的场：目标、效率、话语权、攻坚都合你的频道。要小心的是把成功率当唯一标准，忽略人和代价。',
        advantage: '目标感、执行力和抗挫力是你的礼物。团队卡住的时候，你常常是那个把大家往前推的人。',
        stress: '压力下容易急躁、强势、为赢而赢；该止损时因为不甘心继续硬冲，也容易把自己的疲惫当成软弱。',
        action: '把「成功率」留着，同时给关系留一个柔软入口——先问一句「你怎么看」，再给答案。',
        weekly: '这一周只抓一件：在一个决定前多问一句「你怎么看」，听完再拍板。',
        avoid: '推诿磨蹭、强行管控、情绪化吵架、画大饼无落地',
      },
      green: {
        name: '绿', label: '和平', channel: '安与陪伴', motive: '温暖、耐心、安全感、无冲突',
        emotion: '绿色能量让情绪起伏不夸张，委屈常常积着；爆发之前，别人可能毫无察觉——包括你自己。',
        life: '生活求稳、怕麻烦，变化一大就想先缓缓。你需要的不是刺激，是「别被打乱」的余地。',
        family: '家庭关系里你常做缓冲垫，怕冲突，也怕被推到台前做决定；你照顾了全场，自己的需要却常排到最后。',
        career: '事业上你稳、耐久、能扛漫长的压力；适合需要耐心与协作的事。只是不主动争取，机会常等你开口才来。',
        advantage: '包容、耐心和维系关系的能力是你的礼物。有你在，场子不容易散，这是很稀有的稳定力量。',
        stress: '压力下容易过度忍让、回避冲突、把真实感受压到临界点才一次性爆发；长期下来积攒无力感。',
        action: '练习把自己的需要说完整一句，而不是先照顾全场——从小事开始，拒绝一次不想答应的邀约。',
        weekly: '这一周只抓一件：拒绝一件本来不想答应的小事，并把理由说清楚。',
        avoid: '强势施压、当众催促、制造矛盾、频繁改计划',
      },
    };
    
    /** 24 牌：放在第一排（1 分位）时「想被看见的是什么」 */
    const WORD_LEAD = {
      '乐观': '想把轻松和好心情先递出去，你希望别人看见你还在好好地热爱',
      '悲观': '先把风险看在眼里，不是扫兴，是想稳住',
      '乐于分享': '想用自己的热络把关系焐起来，好东西你愿意分给人',
      '内心保守': '先把安全的边界立好，再决定要不要靠近',
      '情绪化': '感受力走在前头，你想被看见的是「我在意」，不是「我难搞」',
      '情绪多变': '感受力走在前头，你想被看见的是「我在意」，不是「我难搞」',
      '自律': '用秩序感撑住局面，你希望事情在自己的节奏里',
      '随意': '想给自己和别人松一点空间，别把日子绷太紧',
      '条理': '把事情理顺才安心，你想被看见的是可控与靠谱',
      '他人认可': '身边人的回应对你很重要，你想先确认「我被接住了」',
      '事情结果': '想先证明「这事我做成了」，行动比解释更能让你安心',
      '主动帮助他人': '习惯先伸手帮一把，别人安稳了你才踏实',
      '静待问题过去': '先不激化，给事情一点自己缓下来的时间',
      '目标坚定': '方向感是你现在的锚，你不想被杂音带跑',
      '缺乏主见': '不想一个人拍板，怕压错，也愿意给别人机会',
      '越挫越勇': '越被顶住越想争一口气，韧性正在台前',
      '逆来顺受': '先接住，不硬碰，你把力气留在了后面',
      '批判性强': '一眼看到问题，是因为你在意这件事该更好',
      '平和宽容': '想把场子压住、别闹僵，先让关系有回旋余地',
      '以自我为中心': '先把自己站稳，才有余力顾别人',
      '以他人为中心': '你先看见的通常是别人，而不是自己',
      '发现问题先解决': '先动手处理，别拖着把小事拖大',
      '发现问题先研究': '先想明白再动，你要的是判断站得住',
      '坚持原则': '有底线你才觉得安全，有些事你不想拿来交换',
      '相安无事': '少起波澜就是好日子，你先把平安排在第一位',
    };
    
    /** 反牌正说：过当牌先看见礼物（来自 05-反牌正说与特殊阵） */
    const REFRAME = {
      '悲观': '全面、冷静、未雨绸缪；有时候悲观也是一种智慧',
      '逆来顺受': '无攻击、善意接纳、顺势而为；承载力与隐忍本身就是一种能力',
      '情绪化': '真实不伪装，有情绪说明在意；感知力强、生命热烈',
      '情绪多变': '真实不伪装，有情绪说明在意；感知力强、生命热烈',
      '缺乏主见': '愿意给别人机会，是托举者、倾听者；适应与合作能力强',
      '内心保守': '安全细腻靠谱，苦自己吃甜给出去；有原则、持续力强',
      '以自我为中心': '自信果断、能扛全局，先做好自己；只是提醒自己别太累',
      '随意': '随意但不随便，给人空间与授权；是格局与幸福感',
      '批判性强': '刀子嘴菩萨心，尖锐是因为在意；为结果负责，把对方看大了',
    };
    
    /** 过当牌在压力下的卡点 + 一个小练习（来自 24 牌词条「过当陷阱」提炼） */
    const OVERDONE_TIP = {
      '悲观': ['先看到最坏，好事也先打个折，容易把自己和身边人一起拖低', '给「担心」设个期限：想三分钟，然后只写下今天能做的一步'],
      '逆来顺受': ['过度忍让，委屈攒着不说，最后连自己都要不到了', '这周只练一次：把「都可以」换成一句明确的小偏好'],
      '情绪化': ['情绪来了就做决定、说重话，事后局面已经造成', '情绪上来时先说「我现在有点感受，晚点回你」，再决定要不要回应'],
      '情绪多变': ['情绪来了就做决定、说重话，事后局面已经造成', '情绪上来时先说「我现在有点感受，晚点回你」，再决定要不要回应'],
      '缺乏主见': ['过度依赖别人拍板，关键时候收起自己的判断', '一件小事上先给出你的答案，哪怕只是「我更想这样」'],
      '内心保守': ['过度谨慎错过机会，也把心事闷得太久', '挑一件风险很小的事，试一次不按老规矩来'],
      '以自我为中心': ['只顾自己站稳，看不见别人也在用力', '每天问一句对方「你觉得呢」，并真的听完'],
      '随意': ['答应过的事容易随心情变动，别人不好接', '把承诺写下来，变动前先说一声'],
      '批判性强': ['话太直，对方听到的是刺，不是你的好意', '开口前先说一句肯定，再讲问题；只讲事实，不给对方冠帽子'],
    };
    
    /** 缺失色：0 色往往是底层刚需（来自 03 / 04-牌阵 7） */
    const MISSING_HINT = {
      red: '少了几分热烈与情调，日子可能偏闷、少被点燃的时刻——嘴上说不需要，心里未必不想热闹',
      blue: '少了几分斟酌与秩序，做事可能偏糙，别人跟你在一起很轻松，但你自己也容易少了沉淀',
      yellow: '少了几分目标与推进，更散、更求自由，不太爱被结果追着跑；想要的时候，得先给自己一个明确的方向',
      green: '少了几分缓和与陪伴，标准高、容易累，生活里少了「慢慢来」的余地',
    };
    
    /** 非过当词出现在第三排（3 分位）时的压力含义 */
    const BOT_WORD_HINT = {
      '目标坚定': '方向上的执念开始冒头，越是认定，越难允许自己调整路线',
      '越挫越勇': '肯扛，但也可能把「不能输」放在了休息和身体前面',
      '发现问题先解决': '习惯先动手，压力大的时候来不及听人把话说完',
      '发现问题先研究': '想得太周全才开始，压力会卡在「还没想清楚」',
      '坚持原则': '底线是好的，压力下可能变成不肯变通',
      '乐观': '总想先把气氛撑住，自己的低落就没地方放',
      '乐于分享': '一直在给，压力是「给出去太多、留给自己太少」',
      '主动帮助他人': '先照顾别人成了本能，自己的事反而排在最后',
      '事情结果': '把结果当成唯一交代，过程里的累就被忽略了',
      '他人认可': '太依赖外界的回应来确认自己，一冷就慌',
      '条理': '秩序感用过了头，计划被打乱就特别烦',
      '自律': '对自己要求很紧，压力来自「不该松」的念头',
      '平和宽容': '为了不闹僵而一次次让步，自己的界限被慢慢磨掉',
      '相安无事': '表面平静，底下压着没说出口的话',
      '以他人为中心': '照顾了全场，自己的需要被持续搁置',
      '以自我为中心': '先站稳自己，压力下容易听不见别人',
    };
    
    /** 第三排每张牌的可执行小动作：让测试者拿到就能练、能验证 */
    const BOT_ACTION = {
      '目标坚定': '挑一件已定的事，主动问自己「如果换个方向会怎样」，允许纸上改一次路线',
      '越挫越勇': '这周给自己留一个「可以输」的小场，输了就停，不追加',
      '发现问题先解决': '遇到一个小问题，先听完对方说完再动手，忍住前十秒',
      '发现问题先研究': '给「想清楚」设个闹钟，到点先做最小的一步再完善',
      '坚持原则': '选一件无关紧要的小事，试着按对方的想法来一次',
      '乐观': '今天把一句真实的低落说给一个信得过的人，不用先撑住场面',
      '乐于分享': '这周留一份好东西只给自己，不急着分出去',
      '主动帮助他人': '有人求助时，先问一句「你现在最需要我做什么」，别直接接手',
      '事情结果': '为一件正在进行的事写下过程里的一点收获，不只写结果',
      '他人认可': '今天做一件自己认可的小事，不发出去、不等回应',
      '条理': '故意留一处计划不安排，看自己能不能和「没那么整齐」相处',
      '自律': '给自己放一个不打折的休息，不把它排进任务清单',
      '平和宽容': '遇到分歧时，把真实想法先说一句，不急着让场子和气',
      '相安无事': '写下一句一直没说出口的话，先给自己看，再决定要不要说',
      '以他人为中心': '这周拒绝一件本不想答应的小事，把理由说完整',
      '以自我为中心': '每天问一句对方「你觉得呢」，并真的听完再回应',
    };
    
    /** 24 牌的「这个人怎么样」——报告主体用它做具体分析，而非讲规则 */
    const WORD_PROFILE = {
      '乐观': '你习惯先把轻松和好心情递出去，哪怕心里有起伏，也先让场面暖起来。别人觉得你好接近，可有些低落你并不轻易给人看。',
      '悲观': '你会先把最坏的情况想在前面，这不是扫兴，是提前给自己留退路。好处是少有措手不及，代价是好事来了也先打个折扣。',
      '乐于分享': '你愿意把好东西分出去，看到别人因为自己受益，你会跟着高兴。你用分享建立连接，不太习惯把好东西只留给自己。',
      '内心保守': '你对新的人和事会先看一看，确认安全了再靠近。你给人的稳是慢慢建立的；有些话你宁可自己在心里过，也不轻易说出口。',
      '情绪化': '你的感受力很强，别人的一句话、一个表情都会在心里过一遍。在意的东西你会很投入，也容易因为太在意而起伏。',
      '情绪多变': '你的感受力很强，别人的一句话、一个表情都会在心里过一遍。在意的东西你会很投入，也容易因为太在意而起伏。',
      '自律': '你对自己有一套要求，做得到才安心。别人看到的是你的稳和坚持，看不到的是你偶尔也想松一下。',
      '随意': '你给人空间，也不爱把事情绷得太紧。好处是灵活、让人放松，代价是答应过的事有时会随心情变动，别人不好接。',
      '条理': '你喜欢把事情理顺才踏实，乱了就想先收拾好。你靠这个赢得信任，也容易因为计划被打乱而烦。',
      '他人认可': '身边人的回应对你很重要，被接住的时候你整个人会亮起来。冷场或被忽略，会比事情本身更让你难受。',
      '事情结果': '你更相信做出来的东西，而不是说出来的漂亮话。事情有交代你才安心，过程里的累常常被你自己略过。',
      '主动帮助他人': '看到别人有难处你会先伸手，别人安稳了你才踏实。你很少开口麻烦人，却常被当成可以依靠的那个。',
      '静待问题过去': '你不想把事情闹大，遇到冲突宁可先退一步，等它自己缓。多数时候这很稳，偶尔也会让该说清的话继续搁着。',
      '目标坚定': '你心里定了方向就不太会改，外界的杂音很难把你带跑。这份笃定很珍贵，只是太认准时，调整路线会让你难受。',
      '缺乏主见': '你不喜欢一个人拍板，愿意听别人的、给别人机会。代价是有些明明你有想法的时刻，最后也跟着大家的决定了。',
      '越挫越勇': '你越被顶住越想争一口气，摔了会自己爬起来。韧性是你很强的底子，但你也会把「不能输」放在休息前面。',
      '逆来顺受': '你习惯先接住、不硬碰，把力气留在后面。你扛得住很多，只是扛久了，自己的需要会被挤到很后面。',
      '批判性强': '你一眼就能看到问题在哪，因为你在意事情该更好。话说得直，对方听到的常常是刺，不是你的好意。',
      '平和宽容': '你不想常吵架，愿意先让一步把场子稳住。关系因此少有波澜，代价是有些话你一直没说出口。',
      '以自我为中心': '你先把自己站稳，才腾得出手顾别人。这不是自私，是你知道根基稳了才扛得住；只是有时会看不见别人也在用力。',
      '以他人为中心': '你先看见的通常是别人，不是自己。你很会体谅、成全，代价是自己的需要被排到后面，久了会积攒无力感。',
      '发现问题先解决': '你习惯先动手处理，别把小事拖大。行动力强是你的底子，急起来也会来不及听人把话说完。',
      '发现问题先研究': '你要先想明白才肯动，判断站得住比快更重要。代价是容易卡在「还没想清楚」，让机会从手边过去。',
      '坚持原则': '有些事你不愿意拿来交换，底线在，你就觉得安全。压力下这份坚持会变硬，不太肯变通。',
      '相安无事': '你觉得少起波澜就是好日子，先把平安排在第一位。表面很稳，底下压着的话有时会积成疲惫。',
    };
    
    /** 24 牌的礼物（优势面）：一句话点出这份特质原本的好 */
    const WORD_GIFT = {
      '乐观': '让场面亮起来的能力', '悲观': '预见风险、把事情想周全',
      '乐于分享': '用分享建立连接', '内心保守': '细腻可靠、苦自己吃甜给人',
      '情绪化': '真实不伪装、感知力强', '情绪多变': '真实不伪装、感知力强',
      '自律': '把承诺兑现的稳定', '随意': '给人空间与授权',
      '条理': '把复杂理顺的可靠', '他人认可': '让关系有温度的回应',
      '事情结果': '把事做成的执行力', '主动帮助他人': '先伸手的善意',
      '静待问题过去': '不激化的耐心', '目标坚定': '穿越杂音的方向感',
      '缺乏主见': '愿给机会的包容', '越挫越勇': '扛住压力的韧性',
      '逆来顺受': '承载力与隐忍', '批判性强': '为结果负责的锐利',
      '平和宽容': '让关系有回旋的余地', '以自我为中心': '能扛全局的自信',
      '以他人为中心': '体谅与成全', '发现问题先解决': '先动手的行动力',
      '发现问题先研究': '审慎的判断力', '坚持原则': '有底线的可靠',
      '相安无事': '维稳的耐心',
    };
    
    function fmtRow(arr) {
      // 报告正文只描述人，不标颜色代号这类方法论记号
      return (arr || []).map((c) => c.word).join('、');
    }
    
    function pk(profile, key) {
      return profile?.[key] || '';
    }
    
    function leadLine(top) {
      const first = top?.[0];
      if (!first) return '';
      const lead = WORD_LEAD[first.word];
      return lead ? `把「${first.word}」放在最前，${lead}。` : `「${first.word}」放在最前，挺像你此刻想被看见的一面。`;
    }
    
    function reframeLine(cards) {
      // 反牌正说只用于「生成内容」：把过当牌先讲成一份礼物，正文不出现方法论术语
      const hits = (cards || []).filter((c) => REFRAME[c.word]);
      if (!hits.length) return '';
      return hits.map((c) => `「${c.word}」看着有些刺眼，其实${REFRAME[c.word]}。`).join('');
    }
    
    function stressDetail(bot) {
      return (bot || []).map((c) => {
        const tip = OVERDONE_TIP[c.word];
        if (tip) return `「${c.word}」在压力下容易${tip[0]}。`;
        const hint = BOT_WORD_HINT[c.word];
        return hint ? `「${c.word}」：${hint}。` : '';
      }).filter(Boolean).join('');
    }
    
    function actionDetail(bot) {
      // 优先用过当牌的小练习，其余第三排牌用可执行动作兜底，保证每位测试者都拿到能落地的建议
      const items = (bot || []).map((c) => OVERDONE_TIP[c.word]?.[1] || BOT_ACTION[c.word]).filter(Boolean);
      if (!items.length) return '';
      return `这几张牌可以各练一个小动作：${items.join('；')}。`;
    }
    
    function missingLine(missing) {
      if (!missing?.length) return '';
      // 不写「牌面上没有X这一面」这类规则话术，直接说这个人的状态
      return missing.map((m) => `${COLOR_CN[m] || m}色这一面你身上比较少，${MISSING_HINT[m] || ''}`).filter(Boolean).join('；') + '。';
    }
    
    function patternLine(patterns) {
      if (!patterns?.length) return '';
      return `你身上有「${patterns.map((p) => p.name).join('、')}」这几股力量在同时起作用，值得拿生活里的事去对一对。`;
    }
    
    /** 优势按 1 分牌连读：方法论要求按颜色分别读出该色天赋，而非只讲主色 */
    function advantageLine(top) {
      const groups = new Map();
      for (const c of top || []) {
        if (!groups.has(c.color)) groups.set(c.color, []);
        groups.get(c.color).push(c.word);
      }
      return [...groups.entries()].map(([color, words]) => {
        const name = COLOR_CN[color] || color;
        return `${name}色的「${words.join('、')}」：${pk(COLOR_PROFILE[color], 'advantage')}`;
      }).join('；') + '。';
    }
    
    function dominantColor(cards) {
      const count = {};
      for (const c of cards || []) count[c.color] = (count[c.color] || 0) + 1;
      return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    }
    
    function tensionLine(contradictions) {
      if (!contradictions?.length) return '';
      const c = contradictions[0];
      if (c.includes('红蓝')) return '你心里有两股力气在拉：想热络、松一点，又想把事情想清楚、稳住。你常在这两种需要之间找位置。';
      if (c.includes('黄绿')) return '你心里有两股力气在拉：想往前拿结果，又想家里人事少起波澜。不少内耗就发生在这中间。';
      return '你心里好像有两种力气在轻轻拉着，先记着这份感觉，等生活里的事来对证。';
    }
    
    /**
     * 生成详细初读报告（本地兜底）
     * @param {object} stats analyzeLayout() 的输出
     * @returns {{title:string, summary:string, sections:Array<{title:string,body:string}>}}
     */
    function buildDetailedReport(stats) {
      const mainKey = stats.mainColor || '';
      const p = COLOR_PROFILE[mainKey] || {};
      const mainName = COLOR_CN[mainKey] || stats.mainColorLabel || '均衡';
      const top = stats.top || [];
      const mid = stats.mid || [];
      const bot = stats.bot || [];
      const sections = [];
    
      // 主体是「这个人怎么样」：逐张牌展开成具体刻画；方法论规则只留一两句笼统带过。
      const prof = (arr, limit = 99) => (arr || []).slice(0, limit)
        .map((c) => (WORD_PROFILE[c.word] ? `「${c.word}」${WORD_PROFILE[c.word]}` : ''))
        .filter(Boolean).join('');
      const uniq = (arr) => [...new Map((arr || []).map((c) => [c.word, c])).values()];
    
      // 去重：同一张牌的具体刻画只在「当下状态」展开一次，其余维度只点它与本维度相关的那一面
      const seen = new Set(top.map((c) => c.word));
      const profFresh = (arr, limit = 99) => {
        const fresh = (arr || []).filter((c) => !seen.has(c.word)).slice(0, limit);
        fresh.forEach((c) => seen.add(c.word));
        return prof(fresh);
      };
      const hintOf = (c) => WORD_LEAD[c.word] || WORD_GIFT[c.word] || `${c.word}这一面`;
    
      sections.push({
        title: '当下状态',
        body: [
          `你此刻最顺手、也最想让人看见的，是${fmtRow(top)}这几样。`,
          prof(top),
          tensionLine(stats.contradictions),
          `整体看你带着一股${mainName}色的底子，遇事更习惯靠「${pk(p, 'channel') || '自己的方式'}」去应对。这只是你这段时间的样子，不是给你下定义。`,
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '情感',
        body: [
          pk(p, 'emotion') || '你的情绪不是单一色调，几股力气可能轮流上场。',
          (() => {
            const words = ['情绪化', '情绪多变', '乐观', '悲观', '内心保守', '相安无事', '平和宽容', '静待问题过去'];
            const emo = uniq([...top, ...bot].filter((c) => words.includes(c.word)));
            if (!emo.length) return '你的感受更多藏在做事的方式里，情绪来了自己也未必第一时间察觉。';
            return `这几种感受你格外熟悉：${emo.slice(0, 3).map((c) => `「${c.word}」——${hintOf(c)}`).join('；')}。`;
          })(),
          `提醒自己一处：${pk(p, 'avoid') || '别把感受都憋着'}，这些处境最容易让你在关系里受伤；能提前认出来，就已经能少走一点弯路。`,
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '生活',
        body: [
          `过日子的时候，你更常倚仗的是${fmtRow(mid)}这几样。`,
          profFresh(mid),
          pk(p, 'life'),
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '家庭关系',
        body: [
          pk(p, 'family'),
          (() => {
            const words = ['以他人为中心', '以自我为中心', '平和宽容', '乐于分享', '主动帮助他人', '相安无事', '他人认可', '静待问题过去'];
            const rel = uniq([...top, ...mid].filter((c) => words.includes(c.word)));
            return rel.length ? `相处里大家最能感受到的，是${rel.slice(0, 4).map((c) => `「${c.word}」那份${WORD_GIFT[c.word] || '用心'}`).join('、')}。` : '你在亲密关系里更习惯先看对方的反应，再决定自己怎么表达。';
          })(),
          `你最难忍受的是${pk(p, 'avoid') || '被误解'}，这也是关系里最容易卡住的地方。`,
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '事业',
        body: [
          pk(p, 'career'),
          (() => {
            const words = ['目标坚定', '越挫越勇', '事情结果', '发现问题先解决', '发现问题先研究', '批判性强', '自律', '条理', '坚持原则', '以自我为中心'];
            const work = uniq([...mid, ...bot].filter((c) => words.includes(c.word)));
            return work.length ? `做事时你习惯带着${work.slice(0, 4).map((c) => `「${c.word}」的${WORD_GIFT[c.word] || '劲头'}`).join('、')}。` : '做事时你更愿意自己拿主意，不太喜欢被太多人盯着。';
          })(),
          bot.length && bot.every((c) => c.color === 'yellow')
            ? '你那股想往前冲的劲头还憋着，不是你不行，是还没等到合适的出口。'
            : '',
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '优势',
        body: [
          `你身上有几种别人不容易替代的本事：${top.map((c) => `「${c.word}」，${WORD_GIFT[c.word] || pk(COLOR_PROFILE[c.color], 'advantage')}`).join('；')}。`,
          reframeLine([...top, ...bot]),
          '这些是你立身的长处；用过了头，才成了压力里那副样子。',
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '压力模式',
        body: [
          `压力上来时，最容易在你身上冒出来的，是${fmtRow(bot)}这几样。`,
          stressDetail(bot),
          missingLine(stats.missing),
          tensionLine(stats.contradictions),
          '这几样你愿意摆在明面上看，说明你已经在留意它们了——看见，本身就是一种清醒。',
        ].filter(Boolean).join(''),
      });
    
      sections.push({
        title: '行动方向',
        body: [
          pk(p, 'stress'),
          actionDetail(bot),
          `${pk(p, 'weekly') || '这一周只抓一件：多说半句真实感受。'}做不到也没关系，看见就已经在改。`,
        ].filter(Boolean).join(''),
      });
    
      return {
        title: '牌面解读',
        summary: '', // 主人要求：不写总览，标题下直接进八维
        sections,
      };
    }
    
    /**
     * 保证报告含全部八个维度；LLM 漏掉的维度用本地对应内容补齐。
     * 供 coach.mjs 的 normalizeReport 调用。
     */
    function fillMissingDimensions(report, fallback) {
      if (!report || typeof report !== 'object') return fallback;
      const existing = Array.isArray(report.sections) ? report.sections : [];
      const byTitle = new Map(existing.map((s) => [String(s.title || '').trim(), s]));
      const sections = DIMENSION_TITLES.map((t) => {
        const hit = byTitle.get(t);
        if (hit && String(hit.body || '').trim()) return hit;
        return (fallback.sections || []).find((s) => s.title === t) || { title: t, body: '' };
      }).filter((s) => String(s.body || '').trim());
      return { ...report, sections };
    }
    
    return {
      buildDetailedReport: buildDetailedReport,
      fillMissingDimensions: fillMissingDimensions,
      DIMENSION_TITLES: DIMENSION_TITLES,
      COLOR_PROFILE: COLOR_PROFILE
    };
  })();

  function buildCharts(stats) {
    var keys = ['red', 'blue', 'yellow', 'green'];
    var total = stats.cards.length || 12;
    var colors = keys.map(function (k) {
      return {
        key: k,
        name: LayoutStats.COLOR_CN[k] || k,
        count: stats.colorCount[k] || 0,
        pct: Math.round(((stats.colorCount[k] || 0) / total) * 100)
      };
    });
    var rows = [
      { name: '第一排', short: '1 分位', colors: stats.top.map(function (c) { return c.color; }) },
      { name: '第二排', short: '2 分位', colors: stats.mid.map(function (c) { return c.color; }) },
      { name: '第三排', short: '3 分位', colors: stats.bot.map(function (c) { return c.color; }) }
    ];
    return { colors: colors, rows: rows, main: stats.mainColorLabel || '均衡', missing: stats.missing || [], total: total };
  }

  window.ReportEngine = {
    analyzeLayout: LayoutStats.analyzeLayout,
    buildDetailedReport: ReportDetail.buildDetailedReport,
    buildCharts: buildCharts,
    // 生成完整报告：统计 -> 八维文案 -> 图表
    makeReport: function (layout) {
      var stats = LayoutStats.analyzeLayout(layout);
      var report = ReportDetail.buildDetailedReport(stats);
      report.charts = buildCharts(stats);
      return report;
    }
  };
})();
