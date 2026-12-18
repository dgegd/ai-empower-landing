/**
 * 纯前端分析口（静态版 v2 / GitHub Pages）。
 * - 每人限测 3 次：次数存 localStorage，完成一次报告算一次，第 4 次拦截。
 * - 历史存 localStorage，key 与老版本隔离，各人各看各的。
 * 报告由 report-engine.js 在浏览器里直接生成，接口与服务端版一致，app.js 基本无需改动。
 */
(function () {
  "use strict";

  var HISTORY_KEY = "lejia_color_history_v2";
  var SESSION_KEY = "lejia_color_session_v2";
  var USE_KEY = "lejia_color_uses_v2";
  var MAX_USES = 3;

  function uid() {
    return "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function readHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function writeHistory(arr) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(arr)); } catch (_) {}
  }

  function getUses() {
    try { return parseInt(localStorage.getItem(USE_KEY) || "0", 10) || 0; }
    catch (_) { return 0; }
  }

  function bumpUses() {
    var n = getUses() + 1;
    try { localStorage.setItem(USE_KEY, String(n)); } catch (_) {}
    return n;
  }

  function previewOf(layout) {
    var rows = (layout && layout.rows) || {};
    var top = rows.top || [];
    return top.slice(0, 4).map(function (c) { return c.word; }).join(' · ') || '牌面会话';
  }

  window.LejiaAnalyze = {
    CONFIG: { enabled: true, endpoint: "", mode: "static-v2" },
    sessionId: null,
    maxUses: MAX_USES,

    isReady: function () {
      return Boolean(window.ReportEngine && this.CONFIG.enabled);
    },

    getUses: function () { return getUses(); },
    getRemaining: function () { return Math.max(0, MAX_USES - getUses()); },
    isExhausted: function () { return getUses() >= MAX_USES; },

    base: function () { return ""; },

    saveLayout: function (layout, sessionId) {
      var id = sessionId || this.sessionId || uid();
      this.sessionId = id;
      window.__lejiaAnalyzeSessionId = id;
      return Promise.resolve({ sessionId: id });
    },

    // 生成报告并写入本地历史，返回结构与服务端版一致
    startSession: function (layout) {
      var engine = window.ReportEngine;
      if (!engine) return Promise.reject(new Error("报告引擎未加载"));
      // 次数限制：完成三次后不再生成新报告
      if (getUses() >= MAX_USES) {
        return Promise.reject(new Error("USE_LIMIT_REACHED"));
      }
      var self = this;
      return new Promise(function (resolve) {
        // 让加载动画有机会渲染出来
        setTimeout(function () {
          // 二次校验，防止并发提交绕过
          if (getUses() >= MAX_USES) {
            return resolve({ ok: false, limitReached: true });
          }
          var report = engine.makeReport(layout);
          var id = self.sessionId || uid();
          var now = new Date().toISOString();
          var record = {
            id: id,
            layout: layout,
            report: report,
            createdAt: now,
            updatedAt: now,
            preview: previewOf(layout),
            messageCount: 0,
            hasReport: true
          };
          var list = readHistory();
          // 同 id 覆盖，否则插到最前
          var idx = list.findIndex(function (x) { return x.id === id; });
          if (idx >= 0) list[idx] = record; else list.unshift(record);
          writeHistory(list.slice(0, 30));
          bumpUses();
          self.sessionId = id;
          window.__lejiaAnalyzeSessionId = id;
          resolve({
            ok: true,
            saved: true,
            sessionId: id,
            report: report,
            question: "",
            options: [],
            allowOther: false,
            provider: "local-coach",
            stage: "done"
          });
        }, 420);
      });
    },

    sendReply: function () {
      return Promise.resolve({ ok: true, reply: "", report: null, done: true });
    },

    sync: function () {
      return Promise.resolve({ ok: true });
    },

    history: function () {
      var list = readHistory().map(function (r) {
        return {
          id: r.id,
          preview: r.preview,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
          messageCount: r.messageCount || 0,
          hasReport: Boolean(r.report)
        };
      });
      return Promise.resolve({ items: list });
    },

    loadSession: function (id) {
      var rec = readHistory().find(function (x) { return x.id === id; });
      if (!rec) return Promise.reject(new Error("记录不存在"));
      return Promise.resolve({ layout: rec.layout, report: rec.report });
    },

    clearHistory: function () {
      writeHistory([]);
      return Promise.resolve({ ok: true });
    },

    deleteHistory: function (id) {
      writeHistory(readHistory().filter(function (x) { return x.id !== id; }));
      return Promise.resolve({ ok: true });
    }
  };
})();
