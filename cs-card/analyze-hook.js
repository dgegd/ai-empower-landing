/**
 * 纯前端分析口（静态版 / GitHub Pages）。
 * 不依赖任何后端：报告由 report-engine.js 在浏览器里直接生成，历史存 localStorage。
 * 接口与服务端版 LejiaAnalyze 保持一致，app.js 无需改动。
 */
(function () {
  "use strict";

  var HISTORY_KEY = "lejia_color_history_v1";
  var SESSION_KEY = "lejia_color_session_v1";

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

  function previewOf(layout) {
    var rows = (layout && layout.rows) || {};
    var top = rows.top || [];
    return top.slice(0, 4).map(function (c) { return c.word; }).join(' · ') || '牌面会话';
  }

  window.LejiaAnalyze = {
    CONFIG: { enabled: true, endpoint: "", mode: "static" },
    sessionId: null,

    isReady: function () {
      return Boolean(window.ReportEngine && this.CONFIG.enabled);
    },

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
      var self = this;
      return new Promise(function (resolve) {
        // 让加载动画有机会渲染出来
        setTimeout(function () {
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
