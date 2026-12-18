/**
 * 原创图案化卡面 · 场景严格照乐嘉《三分钟看透人心》原版卡牌漫画
 * 风格（主人 2026-12-07 确认）：几何色块主体 + 虚线/描边点缀，不用火柴人。
 * 每张：svg 场景 + en 英文 + score 分值。纯矢量、无外部依赖、手机端清晰。
 * 用法：window.CARD_ART[word] -> { svg, en, score }
 */
(function () {
  const wrap = (inner) =>
    `<svg class="card-svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const halo = (cx = 50, cy = 50, r = 35) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" opacity=".07" stroke="none"/>`;
  const dot = (x, y, r, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity="${o}" stroke="none"/>`;

  const CARD_ART = {
    // ================= 红 · 快乐动机 =================
    乐观: { // 原版：压力重重仍面带微笑、半杯水"还有半杯"
      en: 'Optimistic', score: 1,
      svg: wrap(`${halo()}<circle cx="50" cy="46" r="19" fill="currentColor" opacity=".16" stroke="none"/>${dot(44, 43, 2.6, .9)}${dot(56, 43, 2.6, .9)}<path d="M43,51 q7,7 14,0" stroke-width="2.4"/><path d="M20,60 h26 v14 q-13,9 -26,0 z" fill="currentColor" opacity=".22" stroke="none"/><path d="M20,67 h26 v7 q-13,9 -26,0 z" fill="currentColor" opacity=".55" stroke="none"/><path d="M20,60 h26 v14 q-13,9 -26,0 z" stroke-width="1.8"/>${dot(78, 26, 3, .6)}${dot(84, 32, 2, .4)}`),
    },
    乐于分享: { // 原版：手持话筒站在人群中热情分享
      en: 'Sharing', score: 1,
      svg: wrap(`${halo()}<rect x="44" y="17" width="13" height="21" rx="6.5" fill="currentColor" opacity=".6" stroke="none"/><path d="M40,30 q0,13 10.5,13 q10.5,0 10.5,-13" stroke-width="2"/><path d="M50.5,43 v14 M42,60 h17" stroke-width="2.4"/><path d="M26,32 q-6,9 0,18 M74,32 q6,9 0,18" stroke-width="2"/>${dot(22, 78, 4, .5)}${dot(40, 80, 4.5, .7)}${dot(60, 80, 4.5, .7)}${dot(78, 78, 4, .5)}`),
    },
    主动帮助他人: { // 原版：和别人一起吃饭，主动喂别人
      en: 'Helping', score: 2,
      svg: wrap(`${halo()}<path d="M24,52 q6,-14 20,-6 l4,8 q-10,12 -24,6 z" fill="currentColor" opacity=".3" stroke="none"/>${dot(28, 40, 8, .6)}<path d="M52,44 l20,-8 l3,7 l-20,8 z" fill="currentColor" opacity=".8" stroke="none"/><path d="M56,50 l-2,16" stroke-width="3"/><path d="M40,70 q12,10 24,0" stroke-width="2.4" stroke-dasharray="3 3"/>${dot(76, 36, 4, .5)}`),
    },
    他人认可: { // 原版：被大家包围，开心接受鲜花赞美
      en: 'Recognition', score: 2,
      svg: wrap(`${halo()}<path d="M40,30 h20 v13 q0,12 -10,12 q-10,0 -10,-12 z" fill="currentColor" opacity=".55" stroke="none"/><path d="M40,34 q-9,0 -9,7 q0,6 9,7 M60,34 q9,0 9,7 q0,6 -9,7" stroke-width="2"/><path d="M50,55 v8 M42,65 h16" stroke-width="2.4"/>${dot(20, 26, 3, .7)}${dot(80, 26, 3, .7)}${dot(24, 70, 3, .6)}${dot(76, 70, 3, .6)}<path d="M18,40 l2,4 l4,1 l-3,3 l1,4 l-4,-2 l-4,2 l1,-4 l-3,-3 l4,-1 z" fill="currentColor" opacity=".7" stroke="none"/><path d="M82,44 l1.5,3 l3,1 l-2,2 l1,3 l-3.5,-1.5 l-3,1.5 l1,-3 l-2,-2 l3,-1 z" fill="currentColor" opacity=".5" stroke="none"/>`),
    },
    情绪化: { // 原版：以时间为坐标轴，情绪随时间快速上下波动
      en: 'Emotional', score: 3,
      svg: wrap(`${halo()}<path d="M14,84 h74 M14,84 v-60" stroke-width="1.8"/><path d="M20,62 l11,-22 l11,30 l11,-40 l11,32 l11,-20 l10,8" stroke-width="3"/><circle cx="53" cy="30" r="5" fill="currentColor" opacity=".85" stroke="none"/>${dot(20, 26, 2, .5)}${dot(84, 22, 2, .4)}`),
    },
    随意: { // 原版：面对零乱的房间，发愁"手机钥匙钱包在哪"
      en: 'Casual', score: 3,
      svg: wrap(`${halo()}<rect x="16" y="26" width="20" height="15" rx="2" fill="currentColor" opacity=".3" stroke="none" transform="rotate(-12 26 33)"/><path d="M50,24 l14,8 l-12,8 z" fill="currentColor" opacity=".45" stroke="none"/><circle cx="76" cy="34" r="8" fill="currentColor" opacity=".3" stroke="none"/><rect x="30" y="58" width="16" height="11" rx="2" fill="currentColor" opacity=".5" stroke="none" transform="rotate(15 38 63)"/><path d="M60,72 l12,-4 l3,9 z" fill="currentColor" opacity=".4" stroke="none"/>${dot(22, 76, 2.5, .6)}${dot(80, 76, 2, .5)}`),
    },

    // ================= 蓝 · 完美动机 =================
    自律: { // 原版：一面钟，1点到12点在固定时间做固定的事
      en: 'Self-disciplined', score: 1,
      svg: wrap(`${halo()}<circle cx="50" cy="50" r="30" fill="currentColor" opacity=".12" stroke="none"/><circle cx="50" cy="50" r="30" stroke-width="2.4"/>${dot(50, 24, 2.4, .9)}${dot(76, 50, 2.4, .9)}${dot(50, 76, 2.4, .9)}${dot(24, 50, 2.4, .9)}<path d="M50,50 V33 M50,50 l12,7" stroke-width="2.6"/>${dot(50, 50, 3, 1)}`),
    },
    条理: { // 原版：切西瓜每块整齐划一，背后书架整齐排列
      en: 'Organized', score: 1,
      svg: wrap(`${halo()}<path d="M18,52 a32,32 0 0,0 64,0 z" fill="currentColor" opacity=".28" stroke="none"/><path d="M18,52 h64" stroke-width="2"/><path d="M34,52 l8,-26 M50,52 v-30 M66,52 l-8,-26" stroke-width="2" opacity=".7"/>${dot(28, 62, 2, .9)}${dot(42, 64, 2, .9)}${dot(58, 64, 2, .9)}${dot(72, 62, 2, .9)}`),
    },
    坚持原则: { // 原版：坐定圈内，圈有"原则"，圈外美女财富不为所动
      en: 'Principles matter', score: 2,
      svg: wrap(`${halo()}<circle cx="50" cy="50" r="20" fill="currentColor" opacity=".14" stroke="none"/><circle cx="50" cy="50" r="20" stroke-width="2.6"/><path d="M50,40 v20 M40,50 h20" stroke-width="2.4"/>${dot(20, 30, 4, .5)}${dot(80, 30, 4, .5)}${dot(20, 72, 4, .5)}${dot(80, 72, 4, .5)}`),
    },
    发现问题先研究: { // 原版：发现地面不明痕迹，拿放大镜细细察看
      en: 'Research first', score: 2,
      svg: wrap(`${halo()}<circle cx="45" cy="44" r="19" fill="currentColor" opacity=".12" stroke="none"/><circle cx="45" cy="44" r="19" stroke-width="3"/><path d="M59,58 l17,17" stroke-width="5"/><path d="M36,40 q9,-7 18,0" stroke-width="2" opacity=".7"/>${dot(40, 48, 1.8, 1)}${dot(48, 50, 1.8, 1)}${dot(44, 56, 1.8, 1)}`),
    },
    悲观: { // 原版：拄拐杖沿斜坡慢慢爬，脑海闪现落石摔下等消极画面
      en: 'Pessimistic', score: 3,
      svg: wrap(`${halo()}<path d="M14,84 L84,44" stroke-width="2.4"/><path d="M30,74 l8,-14 M38,60 l6,9" stroke-width="2.4"/><path d="M56,24 q8,-10 16,-2 q8,-2 6,8 H52 q-2,-8 4,-6 z" fill="currentColor" opacity=".4" stroke="none"/>${dot(62, 38, 2.4, .8)}${dot(72, 42, 2, .7)}${dot(80, 36, 2, .6)}`),
    },
    内心保守: { // 原版：封闭在玻璃罩里与外界隔绝，内心有一把锁
      en: 'Reserved', score: 3,
      svg: wrap(`${halo()}<path d="M28,76 a22,26 0 0,1 44,0 z" fill="currentColor" opacity=".12" stroke="none"/><path d="M28,76 a22,26 0 0,1 44,0" stroke-width="2"/>${dot(50, 64, 2.5, .9)}<path d="M50,66 v6" stroke-width="2"/><path d="M44,72 h12 v9 h-12 z" fill="currentColor" opacity=".7" stroke="none"/><path d="M47,72 v-4 a3,3 0 0,1 6,0 v4" stroke-width="2"/>`),
    },

    // ================= 黄 · 成就动机 =================
    目标坚定: { // 原版：爬山，山顶插旗，一条清晰路线，别人说"你到不了的"
      en: 'Goals set', score: 1,
      svg: wrap(`${halo()}<path d="M16,76 L38,42 L56,64 L74,38 L92,76 Z" fill="currentColor" opacity=".18" stroke="none"/><path d="M12,82 L36,56 L54,74 L72,50 L94,82 Z" fill="currentColor" opacity=".34" stroke="none"/><path d="M28,82 Q38,68 50,60 T70,48" stroke-width="2.4" stroke-dasharray="3 4"/><path d="M70,48 V24" stroke-width="2.6"/><path d="M70,25 L88,31 L70,38 Z" fill="currentColor" stroke="none"/><circle cx="24" cy="26" r="9" stroke-width="2.2"/><circle cx="24" cy="26" r="3.5" fill="currentColor" stroke="none"/>${dot(80, 20, 2, .6)}${dot(88, 14, 1.4, .4)}`),
    },
    越挫越勇: { // 原版：攀岩，身边不断有人摔下去，依然坚定往上爬
      en: 'Try harder', score: 1,
      svg: wrap(`${halo()}<path d="M20,84 L34,32 L48,56 L62,26 L80,84 Z" fill="currentColor" opacity=".2" stroke="none"/><path d="M24,84 L38,42 L52,62 L66,36 L78,84 Z" fill="currentColor" opacity=".34" stroke="none"/><path d="M50,22 l8,13 h-5 v11 h-6 v-11 h-5 z" fill="currentColor" stroke="none"/>${dot(24, 30, 3, .5)}${dot(16, 44, 2.4, .4)}${dot(82, 40, 2.4, .4)}`),
    },
    发现问题先解决: { // 原版：发现地面钉子凸出，立刻拿大锤子敲下去
      en: 'Act on it', score: 2,
      svg: wrap(`${halo()}<rect x="30" y="22" width="30" height="16" rx="2" fill="currentColor" opacity=".75" stroke="none" transform="rotate(-30 45 30)"/><path d="M52,34 L72,68" stroke-width="5"/><path d="M72,60 v14" stroke-width="2.6"/>${dot(72, 76, 3, 1)}<path d="M22,44 l-7,-4 M20,56 h-8 M28,64 l-6,5" stroke-width="2" opacity=".6"/>`),
    },
    事情结果: { // 原版：手持火箭筒对靶射击，地上折断的箭
      en: 'Results matter', score: 2,
      svg: wrap(`${halo()}<circle cx="56" cy="46" r="25" fill="currentColor" opacity=".1" stroke="none"/><circle cx="56" cy="46" r="25" stroke-width="2"/><circle cx="56" cy="46" r="16" fill="currentColor" opacity=".18" stroke="none"/><circle cx="56" cy="46" r="16" stroke-width="2"/><circle cx="56" cy="46" r="7" fill="currentColor" opacity=".85" stroke="none"/><path d="M56,46 L16,84" stroke-width="3"/>${dot(24, 80, 2, .6)}${dot(34, 74, 2, .5)}`),
    },
    批判性强: { // 原版：坐老板椅拿笔在报告上画×，嘴里飞出刀剑
      en: 'Judgmental', score: 3,
      svg: wrap(`${halo()}<rect x="22" y="20" width="42" height="56" rx="3" fill="currentColor" opacity=".16" stroke="none"/><path d="M30,32 h26 M30,42 h26 M30,52 h18" stroke-width="2" opacity=".6"/><path d="M50,46 L82,78 M82,46 L50,78" stroke-width="4"/>${dot(88, 34, 2.4, .6)}${dot(92, 42, 2, .5)}`),
    },
    以自我为中心: { // 原版：站在宇宙中心，周围星球都围着他转
      en: 'Self-centered', score: 3,
      svg: wrap(`${halo()}<ellipse cx="50" cy="50" rx="34" ry="18" stroke-width="2" stroke-dasharray="3 4"/><ellipse cx="50" cy="50" rx="18" ry="34" stroke-width="2" stroke-dasharray="3 4" opacity=".6"/><circle cx="50" cy="50" r="12" fill="currentColor" opacity=".85" stroke="none"/>${dot(84, 50, 4, .9)}${dot(16, 50, 3, .7)}${dot(50, 16, 3, .6)}${dot(50, 84, 2.5, .5)}`),
    },

    // ================= 绿 · 稳定动机 =================
    平和宽容: { // 原版：手持橄榄枝，肚里一片水域水面一条船（宰相肚里能撑船）
      en: 'Accepting', score: 1,
      svg: wrap(`${halo()}<circle cx="50" cy="52" r="28" fill="currentColor" opacity=".12" stroke="none"/><path d="M28,60 q22,10 44,0" stroke-width="2"/><path d="M40,60 h20 l-4,7 h-12 z" fill="currentColor" opacity=".7" stroke="none"/><path d="M50,60 v-11 l9,11 z" fill="currentColor" opacity=".55" stroke="none"/><path d="M24,26 q10,6 18,2" stroke-width="2"/><path d="M28,24 q-6,-8 0,-12 q8,2 6,10 z" fill="currentColor" opacity=".5" stroke="none"/><path d="M38,26 q4,-8 12,-6 q-2,8 -10,9 z" fill="currentColor" opacity=".4" stroke="none"/>`),
    },
    以他人为中心: { // 原版：心里装着父母爱人孩子朋友，唯独没有自己
      en: 'Others first', score: 1,
      svg: wrap(`${halo()}<path d="M50,74 Q22,56 22,40 q0,-12 10,-12 q10,0 18,12 q8,-12 18,-12 q10,0 10,12 q0,16 -28,34 z" fill="currentColor" opacity=".22" stroke="none"/><path d="M50,74 Q22,56 22,40 q0,-12 10,-12 q10,0 18,12 q8,-12 18,-12 q10,0 10,12 q0,16 -28,34 z" stroke-width="2"/>${dot(33, 40, 2.4, .9)}${dot(67, 40, 2.4, .9)}${dot(50, 48, 2.4, .9)}`),
    },
    相安无事: { // 原版：和狮子兔子猫老鼠手拉手转圈跳舞
      en: 'Harmony', score: 2,
      svg: wrap(`${halo()}<circle cx="50" cy="26" r="7" fill="currentColor" opacity=".7" stroke="none"/><circle cx="76" cy="50" r="7" fill="currentColor" opacity=".7" stroke="none"/><circle cx="50" cy="74" r="7" fill="currentColor" opacity=".7" stroke="none"/><circle cx="24" cy="50" r="7" fill="currentColor" opacity=".7" stroke="none"/><path d="M56,28 q12,4 14,16 M70,56 q-4,12 -14,16 M44,72 q-12,-4 -14,-16 M30,44 q4,-12 14,-16" stroke-width="2" stroke-dasharray="3 3"/>${dot(50, 50, 4, .5)}`),
    },
    静待问题过去: { // 原版：盘腿打坐，无数箭矢从身边飞过一动不动
      en: 'Wait it out', score: 2,
      svg: wrap(`${halo()}<circle cx="50" cy="62" r="9" fill="currentColor" opacity=".6" stroke="none"/><path d="M30,84 q20,-14 40,0 z" fill="currentColor" opacity=".35" stroke="none"/><path d="M14,30 l18,6 M86,26 l-16,8 M18,50 l14,4 M82,48 l-14,6" stroke-width="2.4" stroke-dasharray="4 3"/><path d="M30,34 l5,2 l-4,3 z M70,32 l-5,3 l4,3 z" fill="currentColor" opacity=".7" stroke="none"/>`),
    },
    缺乏主见: { // 原版：要爬山面前两条路，一人说往左一人说往右
      en: 'Indecisive', score: 3,
      svg: wrap(`${halo()}<path d="M50,86 V54" stroke-width="2.4"/><path d="M50,54 Q30,48 24,30 Q40,34 50,48 z" fill="currentColor" opacity=".28" stroke="none"/><path d="M50,54 Q70,48 76,30 Q60,34 50,48 z" fill="currentColor" opacity=".28" stroke="none"/><path d="M14,24 l7,5 l-7,5 z" fill="currentColor" opacity=".7" stroke="none"/><path d="M86,24 l-7,5 l7,5 z" fill="currentColor" opacity=".7" stroke="none"/><circle cx="50" cy="54" r="5" fill="currentColor" opacity=".8" stroke="none"/>`),
    },
    逆来顺受: { // 原版：蹲在盒子里，六把宝剑插进盒子，蹲在缝隙间
      en: 'Accept adversity', score: 3,
      svg: wrap(`${halo()}<rect x="30" y="52" width="40" height="30" rx="2" fill="currentColor" opacity=".16" stroke="none"/><path d="M30,52 h40 v30 h-40 z" stroke-width="2"/><path d="M38,52 l-6,-18 M50,52 l-4,-20 M62,52 l4,-18 M34,64 l-14,-8 M66,64 l14,-8 M50,58 l0,-26" stroke-width="2.4"/><circle cx="50" cy="72" r="6" fill="currentColor" opacity=".55" stroke="none"/>`),
    },
  };

  window.CARD_ART = CARD_ART;
})();
