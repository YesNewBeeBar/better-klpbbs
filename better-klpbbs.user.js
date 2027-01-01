// ==UserScript==
// @name         苦力怕论坛增强 (Better KLPBBS)
// @namespace    https://github.com/YesNewBeeBar/better-klpbbs
// @version      1.1.0
// @description  手机端苦力怕论坛增强：铁粒游乐场入口、自动签到、发帖/回帖高级工具栏、页面主题色、游乐场滚动修复、回复提醒（帖子/引用/楼中楼）、强制切换手机/电脑界面
// @author       YesNewBeeBar
// @match        https://klpbbs.com/*
// @match        https://www.klpbbs.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_notification
// @grant        GM_xmlhttpRequest
// @connect      klpbbs.com
// @connect      www.klpbbs.com
// @run-at       document-start
// @noframes
// @updateURL    https://raw.githubusercontent.com/YesNewBeeBar/better-klpbbs/main/better-klpbbs.user.js
// @downloadURL  https://raw.githubusercontent.com/YesNewBeeBar/better-klpbbs/main/better-klpbbs.user.js
// ==/UserScript==

(function () {
  'use strict';

  var PLAY_URL = 'klpbbs_game-play.html';
  var ACCENT_KEY = 'klp_better_accent';
  var GAMEPAD_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10a5 5 0 0 1 4.8 6.4l-.9 3a2.6 2.6 0 0 1-4.4 1L15 16H9l-1.5 1.4a2.6 2.6 0 0 1-4.4-1l-.9-3A5 5 0 0 1 7 7Z"/><path d="M8 10v3M6.5 11.5h3M15.5 11h.01M17.5 13h.01"/></svg>';
  var PALETTE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4a5 5 0 0 0 5-5 4.5 4.5 0 0 0-9-4Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="6.5" r="1"/><circle cx="15" cy="7" r="1"/></svg>';
  var BELL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>';
  var REFRESH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
  var DEVICE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="10" rx="2"/><path d="M8 20h5M10.5 14v6"/><rect x="16" y="9" width="5" height="8" rx="1"/></svg>';
  var notifyWatch = null;
  var uiModeWatch = null;

  /* ===================== 基础样式 ===================== */
  var BASE_CSS = [
    '.klp-better-ico{display:inline-flex;align-items:center;justify-content:center;line-height:1;font-style:normal}',
    '.klp-better-ico svg{width:26px;height:26px;display:block}',
    '.comiis_sidenv_box .sidenv_li li .klp-better-ico svg{width:21px;height:21px}',
    '.comiis_gobtn_box ul li span .klp-better-ico{width:100%;height:100%}',
    '.klp-better-accent-label,.klp-better-notify-label,.klp-better-uimode-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.klp-better-drawer-space{height:120px;margin:0;padding:0;pointer-events:none}',

    '.klp-better-panel{box-sizing:border-box;margin:8px 14px 12px;padding:8px 10px 4px;border-radius:12px;background:var(--kt-soft,#f2f3f5);color:var(--kt-text,#1f2329);font-size:13px;line-height:1.4;max-height:none;overflow:visible;clear:both;position:relative;z-index:2}',
    '.klp-better-panel[hidden]{display:none!important}',
    '.klp-better-panel-hd{display:flex;align-items:center;justify-content:space-between;margin:2px 2px 8px;font-size:12px;color:var(--kt-text-2,#4e5969)}',
    '.klp-better-panel-hd b{font-weight:600;color:var(--kt-text,#1f2329)}',
    '.klp-better-close{border:0;background:transparent;color:var(--kt-text-2,#4e5969);font-size:12px;padding:4px 6px;cursor:pointer}',
    '.klp-better-sec{margin:0 0 8px}',
    '.klp-better-sec-t{margin:0 2px 5px;font-size:11px;color:var(--kt-text-2,#4e5969);letter-spacing:.02em}',
    '.klp-better-btns{display:flex;flex-wrap:wrap;gap:6px}',
    '.klp-better-btn{appearance:none;-webkit-appearance:none;border:0;min-height:32px;padding:0 10px;border-radius:9px;background:var(--kt-head-solid,#fff);color:var(--kt-text,#1f2329);font-size:12.5px;font-weight:500;line-height:32px;box-shadow:0 0 0 1px var(--kt-head-line,rgba(0,0,0,.06));cursor:pointer;white-space:nowrap}',
    '.klp-better-btn:active{transform:scale(.97)}',
    '.klp-better-more-btn{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--kt-text-2,#4e5969);font-size:12px;padding:6px 8px;cursor:pointer}',
    '.klp-better-toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(6px);z-index:2147483647;max-width:82vw;padding:8px 14px;border-radius:20px;background:rgba(20,22,26,.92);color:#fff;font-size:13px;line-height:1.45;text-align:center;opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease}',
    '.klp-better-toast.is-show{opacity:1;transform:translateX(-50%) translateY(0)}',

    'html[data-klp-better-accent] .comiis_sidenv_box .sidenv_li li i{color:var(--klp-accent)!important}',
    'html[data-klp-better-accent] #comiis_foot_memu li:not(.comiis_fbigbtn) a i{color:var(--klp-accent)!important}',
    'html[data-klp-better-accent] #comiis_foot_memu li.comiis_fbigbtn a i,html[data-klp-better-accent] #comiis_foot_memu li.comiis_fbigbtn a i.foot_btn{color:#fff!important}',
    'html[data-klp-better-accent] .comiis_post_ico a i{color:var(--klp-accent)!important}',
    'html[data-klp-better-accent] .comiis_bbs_show h2 code:before{background:var(--klp-accent)!important}'
  ].join('\n');

  var GAME_SCROLL_CSS = [
    '@media (max-width:760px){',
    '  body.mc .mc-win{overflow:hidden!important;',
    '    max-height:calc(100vh - 28px)!important;',
    '    max-height:calc(100dvh - 28px)!important}',
    '  body.mc .mc-win > *{min-height:0}',
    '  body.mc .mc-layer{overflow-y:auto!important;overflow-x:hidden!important;',
    '    -webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
    '  body.mc .mc-app{height:100vh;height:100dvh}',
    '  body.mc .mc-world{padding-bottom:calc(70px + env(safe-area-inset-bottom))}',
    '}',
    '@media (max-width:560px){',
    '  body.mc .mc-win{max-height:100vh!important;max-height:100dvh!important;height:100%}',
    '  body.mc .mc-layer{padding:0;place-items:stretch}',
    '  body.mc .mc-layer.is-ask .mc-win{',
    '    max-height:calc(100vh - 32px)!important;',
    '    max-height:calc(100dvh - 32px)!important;height:auto}',
    '}'
  ].join('\n');

  function injectStyle(id, css) {
    if (document.getElementById(id)) return;
    var style = document.createElement('style');
    style.id = id;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function isGamePage() {
    var u = location.pathname + location.search;
    return /klpbbs_game-play\.html/.test(u) || /\/plugin\.php\?(?:.*&)?id=klpbbs_game/.test(u);
  }

  injectStyle('klp-better-base-style', BASE_CSS);
  if (isGamePage()) injectStyle('klp-better-native-scroll', GAME_SCROLL_CSS);

  /* ===================== 主题色 ===================== */
  var ACCENTS = [
    { id: 'default', name: '默认', color: '' },
    { id: 'blue', name: '蓝', color: '#3B82F6' },
    { id: 'pink', name: '粉', color: '#EC4899' },
    { id: 'green', name: '绿', color: '#10B981' },
    { id: 'purple', name: '紫', color: '#8B5CF6' },
    { id: 'orange', name: '橙', color: '#F59E0B' }
  ];

  function readAccent() {
    try {
      return localStorage.getItem(ACCENT_KEY) || 'default';
    } catch (e) {
      return 'default';
    }
  }

  function accentName(id) {
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].id === id) return ACCENTS[i].name;
    }
    return '默认';
  }

  function updateAccentLabels() {
    var id = readAccent();
    var list = document.querySelectorAll('.klp-better-accent-label');
    for (var i = 0; i < list.length; i++) {
      list[i].textContent = '主题色：' + accentName(id);
    }
  }

  function applyAccent(id, silent) {
    var theme = ACCENTS[0];
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].id === id) { theme = ACCENTS[i]; break; }
    }
    var html = document.documentElement;
    if (theme.color) {
      html.setAttribute('data-klp-better-accent', theme.id);
      html.style.setProperty('--kt-brand', theme.color);
      html.style.setProperty('--klp-accent', theme.color);
    } else {
      html.removeAttribute('data-klp-better-accent');
      html.style.removeProperty('--kt-brand');
      html.style.removeProperty('--klp-accent');
    }
    try { localStorage.setItem(ACCENT_KEY, theme.id); } catch (e) {}
    updateAccentLabels();
    if (!silent) toast('主题色：' + theme.name);
  }

  function cycleAccent() {
    var cur = readAccent();
    var idx = 0;
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].id === cur) { idx = i; break; }
    }
    applyAccent(ACCENTS[(idx + 1) % ACCENTS.length].id);
  }

  try { applyAccent(readAccent(), true); } catch (e) {}

  /* ===================== 小提示 ===================== */
  var toastTimer = 0;
  function toast(msg, onClick, ms) {
    if (!document.body) return;
    var el = document.getElementById('klp-better-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'klp-better-toast';
      el.className = 'klp-better-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.pointerEvents = onClick ? 'auto' : 'none';
    el.style.cursor = onClick ? 'pointer' : 'default';
    el.onclick = onClick || null;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-show');
      el.onclick = null;
      el.style.pointerEvents = 'none';
    }, ms || 1800);
  }

  /* ===================== 铁粒游乐场入口 & 主题色入口 ===================== */
  function injectDrawerEntries() {
    var drawer = document.querySelector('.comiis_sidenv_box');
    if (!drawer) return;
    var ul = drawer.querySelector('.sidenv_li ul');
    if (!ul) return;

    if (!ul.querySelector('.klp-better-play-item')) {
      var pcLi = null;
      var children = ul.children;
      for (var i = 0; i < children.length; i++) {
        if (/访问电脑版/.test(children[i].textContent || '')) { pcLi = children[i]; break; }
      }
      if (pcLi) {
        var li = document.createElement('li');
        li.className = 'comiis_left_Touch klp-better-play-item';
        li.innerHTML = '<a href="' + PLAY_URL + '" class="comiis_left_Touch">' +
          '<i class="klp-better-ico" style="color:#26A69A;">' + GAMEPAD_SVG + '</i>铁粒游乐场</a>';
        pcLi.parentNode.insertBefore(li, pcLi.nextSibling);
      }
    }

    if (!ul.querySelector('.klp-better-accent-item')) {
      var anchorLi = ul.querySelector('.klp-better-play-item');
      if (anchorLi) {
        var colorLi = document.createElement('li');
        colorLi.className = 'comiis_left_Touch klp-better-accent-item';
        colorLi.innerHTML = '<a href="javascript:;" class="comiis_left_Touch">' +
          '<i class="klp-better-ico" style="color:#8B5CF6;">' + PALETTE_SVG + '</i>' +
          '<span class="klp-better-accent-label">主题色：' + accentName(readAccent()) + '</span></a>';
        colorLi.querySelector('a').addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          cycleAccent();
        });
        anchorLi.parentNode.insertBefore(colorLi, anchorLi.nextSibling);
      }
    }

    if (!ul.querySelector('.klp-better-notify-toggle')) {
      var notifyAfter = ul.querySelector('.klp-better-accent-item') ||
        ul.querySelector('.klp-better-play-item');
      if (notifyAfter) {
        var notifyLi = document.createElement('li');
        notifyLi.className = 'comiis_left_Touch klp-better-notify-toggle';
        notifyLi.innerHTML = '<a href="javascript:;" class="comiis_left_Touch">' +
          '<i class="klp-better-ico" style="color:#F59E0B;">' + BELL_SVG + '</i>' +
          '<span class="klp-better-notify-label">回复提醒：开</span></a>';
        notifyLi.querySelector('a').addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (notifyWatch) notifyWatch.toggle();
        });
        notifyAfter.parentNode.insertBefore(notifyLi, notifyAfter.nextSibling);

        var checkLi = document.createElement('li');
        checkLi.className = 'comiis_left_Touch klp-better-notify-check';
        checkLi.innerHTML = '<a href="javascript:;" class="comiis_left_Touch">' +
          '<i class="klp-better-ico" style="color:#3B82F6;">' + REFRESH_SVG + '</i>' +
          '<span>检查新回复</span></a>';
        checkLi.querySelector('a').addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (notifyWatch) notifyWatch.checkNow();
        });
        notifyLi.parentNode.insertBefore(checkLi, notifyLi.nextSibling);
      }
    }
    if (!ul.querySelector('.klp-better-uimode-item')) {
      var modeBefore = ul.querySelector('.klp-better-play-item') ||
        ul.querySelector('.klp-better-accent-item') ||
        ul.querySelector('.klp-better-notify-toggle');
      var modeLi = document.createElement('li');
      modeLi.className = 'comiis_left_Touch klp-better-uimode-item';
      modeLi.innerHTML = '<a href="javascript:;" class="comiis_left_Touch">' +
        '<i class="klp-better-ico" style="color:#0EA5E9;">' + DEVICE_SVG + '</i>' +
        '<span class="klp-better-uimode-label">界面：跟随论坛</span></a>';
      modeLi.querySelector('a').addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (uiModeWatch) uiModeWatch.cycle();
      });
      if (modeBefore) modeBefore.parentNode.insertBefore(modeLi, modeBefore);
      else ul.appendChild(modeLi);
    }
    var spacer = ul.querySelector('.klp-better-drawer-space');
    if (!spacer) {
      spacer = document.createElement('li');
      spacer.className = 'klp-better-drawer-space';
      spacer.setAttribute('aria-hidden', 'true');
    }
    if (spacer !== ul.lastElementChild) ul.appendChild(spacer);
    if (uiModeWatch && uiModeWatch.updateUI) uiModeWatch.updateUI();
    if (notifyWatch && notifyWatch.updateUI) notifyWatch.updateUI();
    updateAccentLabels();
  }

  function injectDesktopEntries() {
    var links = document.querySelector('#klp-side-links');
    if (!links) return;
    if (!links.querySelector('.klp-better-uimode-item')) {
      var a = document.createElement('a');
      a.className = 'k-nv klp-better-uimode-item';
      a.href = 'javascript:;';
      a.innerHTML = DEVICE_SVG.replace('<svg ', '<svg class="k-ic" width="18" height="18" ') +
        '<span class="k-ellip klp-better-uimode-label">界面：跟随论坛</span>';
      a.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (uiModeWatch) uiModeWatch.cycle();
      });
      links.appendChild(a);
    }
    if (uiModeWatch && uiModeWatch.updateUI) uiModeWatch.updateUI();
  }

  function injectSheetEntry() {
    var lists = document.querySelectorAll('.comiis_gobtn_box ul');
    for (var i = 0; i < lists.length; i++) {
      var ul = lists[i];
      if (ul.querySelector('.klp-better-play-sheet')) continue;
      var toolsLi = null;
      for (var j = 0; j < ul.children.length; j++) {
        var li = ul.children[j];
        if (/工具/.test(li.textContent || '') || li.querySelector('a[href*="page-3.html"]')) {
          toolsLi = li;
          break;
        }
      }
      if (!toolsLi) continue;
      var newLi = document.createElement('li');
      newLi.className = 'klp-better-play-sheet';
      newLi.innerHTML = '<a href="' + PLAY_URL + '"><span style="background:#26A69A;">' +
        '<i class="klp-better-ico f_f">' + GAMEPAD_SVG + '</i></span>铁粒游乐场</a>';
      toolsLi.parentNode.insertBefore(newLi, toolsLi.nextSibling);
    }
  }

  /* ===================== 手机端发帖 / 回帖编辑器增强 ===================== */
  var EDITOR_LABELS = ['表情', '@朋友', '插入', '附件', '权限', '高级'];

  function normText(el) {
    return (el.textContent || '').replace(/\s+/g, '');
  }

  function getEditorTextarea() {
    var list = document.querySelectorAll('textarea#needmessage, textarea[name="message"]');
    var visible = null, any = null;
    for (var i = 0; i < list.length; i++) {
      var ta = list[i];
      if (ta.disabled || ta.readOnly) continue;
      if (!any) any = ta;
      if (ta.offsetParent !== null) { visible = ta; break; }
    }
    return visible || any;
  }

  function findLabelLeaf(scope, label) {
    var all = scope.querySelectorAll('em, span, a, button, div, li, i, b, strong, p');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.children.length === 0 && normText(el) === label) return el;
    }
    return null;
  }

  function findLabelLeafLoose(scope, label) {
    var all = scope.querySelectorAll('[title], [aria-label]');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var t = (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || '');
      if (t.indexOf(label) >= 0) return el;
    }
    return null;
  }

  function stripCloneAttrs(node) {
    var nodes = [node];
    var sub = node.querySelectorAll ? node.querySelectorAll('*') : [];
    for (var i = 0; i < sub.length; i++) nodes.push(sub[i]);
    for (var j = 0; j < nodes.length; j++) {
      var n = nodes[j];
      if (!n.attributes) continue;
      var attrs = Array.prototype.slice.call(n.attributes);
      for (var k = 0; k < attrs.length; k++) {
        var name = attrs[k].name.toLowerCase();
        if (name === 'id' || /^on/.test(name) || name === 'href' || name === 'formaction') {
          n.removeAttribute(attrs[k].name);
        }
      }
      if (n.tagName === 'A') n.setAttribute('href', 'javascript:;');
      if (n.tagName === 'BUTTON') n.setAttribute('type', 'button');
    }
  }

  function replaceCloneLabel(node, oldLabel, newLabel) {
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null, false);
    var n, done = false;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.trim() === oldLabel) {
        n.nodeValue = n.nodeValue.replace(oldLabel, newLabel);
        done = true;
        break;
      }
    }
    if (!done && node.querySelectorAll) {
      var els = node.querySelectorAll('*');
      for (var i = 0; i < els.length; i++) {
        if (els[i].children.length === 0 && normText(els[i]) === oldLabel) {
          els[i].textContent = newLabel;
          done = true;
          break;
        }
      }
    }
    return done;
  }

  function panelHTML(isThread) {
    var g = [];
    g.push({ title: '文字', items: [
      ['bold', '粗体'], ['italic', '斜体'], ['underline', '下划线'], ['strike', '删除线'],
      ['quote', '引用'], ['code', '代码'], ['link', '链接'], ['image', '图片'], ['hr', '分割线']
    ] });
    g.push({ title: '排版', items: [
      ['font', '字体'], ['size', '字号'], ['color', '文字颜色'], ['backcolor', '文字背景'],
      ['unlink', '取消链接'], ['clean', '清除格式'], ['autotypeset', '整理排版'],
      ['align-left', '左对齐'], ['align-center', '居中'], ['align-right', '右对齐'],
      ['float-left', '左浮'], ['float-right', '右浮'], ['list-ul', '无序列表'], ['list-ol', '有序列表'],
      ['table', '表格']
    ] });
    var postItems = [];
    if (isThread) {
      postItems.push(['hide', '隐藏'], ['free', '免费段'], ['page', '分页'], ['index', '目录']);
    }
    postItems = postItems.concat([
      ['password', '帖子密码'], ['postbg', '帖子背景'], ['fly', '滚动字'], ['qq', 'QQ'],
      ['sup', '上标'], ['sub', '下标'], ['spoiler', '折叠'], ['wyy', '网易云']
    ]);
    g.push({ title: '帖子', items: postItems });
    g.push({ title: '媒体', items: [['audio', '音频'], ['video', '视频'], ['word', 'Word粘贴']] });

    var html = '<div class="klp-better-panel-hd"><b>更多功能</b><button type="button" class="klp-better-close" data-act="close">收起</button></div>';
    for (var i = 0; i < g.length; i++) {
      html += '<div class="klp-better-sec"><div class="klp-better-sec-t">' + g[i].title + '</div><div class="klp-better-btns">';
      for (var j = 0; j < g[i].items.length; j++) {
        var item = g[i].items[j];
        html += '<button type="button" class="klp-better-btn" data-act="' + item[0] + '">' + item[1] + '</button>';
      }
      html += '</div></div>';
    }
    return html;
  }

  function dispatchEdit(ta) {
    try { ta.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    try { ta.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
  }

  function doInsert(open, close, placeholder) {
    var ta = getEditorTextarea();
    if (!ta) return;
    var v = ta.value;
    var s = typeof ta.selectionStart === 'number' ? ta.selectionStart : v.length;
    var e = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : s;
    if (s > e) { var tmp = s; s = e; e = tmp; }
    var sel = v.slice(s, e);
    var inner = sel || placeholder || '';
    var text = open + inner + close;
    ta.value = v.slice(0, s) + text + v.slice(e);
    var start = s + open.length;
    ta.focus();
    try { ta.setSelectionRange(start, start + inner.length); } catch (err) {}
    dispatchEdit(ta);
  }

  function doInsertRaw(text) {
    var ta = getEditorTextarea();
    if (!ta) return;
    var v = ta.value;
    var s = typeof ta.selectionStart === 'number' ? ta.selectionStart : v.length;
    var e = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : s;
    if (s > e) { var tmp = s; s = e; e = tmp; }
    ta.value = v.slice(0, s) + text + v.slice(e);
    var pos = s + text.length;
    ta.focus();
    try { ta.setSelectionRange(pos, pos); } catch (err) {}
    dispatchEdit(ta);
  }

  function doList(ordered) {
    var ta = getEditorTextarea();
    if (!ta) return;
    var v = ta.value;
    var s = typeof ta.selectionStart === 'number' ? ta.selectionStart : v.length;
    var e = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : s;
    if (s > e) { var tmp = s; s = e; e = tmp; }
    var sel = v.slice(s, e) || '列表项';
    var lines = sel.split(/\r?\n/);
    var body = [];
    for (var i = 0; i < lines.length; i++) body.push('[*]' + lines[i]);
    var open = ordered ? '[list=1]' : '[list]';
    var text = open + '\n' + body.join('\n') + '\n[/list]';
    ta.value = v.slice(0, s) + text + v.slice(e);
    ta.focus();
    var start = s + open.length + 1;
    try { ta.setSelectionRange(start, s + text.length - 8); } catch (err) {}
    dispatchEdit(ta);
  }

  function stripTags(text) {
    return text.replace(/\[\/?[a-z0-9]+(?:=[^\]]*)?\]/gi, '');
  }

  function transformSelection(fn, emptyMsg) {
    var ta = getEditorTextarea();
    if (!ta) return;
    var v = ta.value;
    var s = typeof ta.selectionStart === 'number' ? ta.selectionStart : v.length;
    var e = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : s;
    if (s === e) {
      if (emptyMsg) toast(emptyMsg);
      return;
    }
    var sel = v.slice(s, e);
    var out = fn(sel);
    ta.value = v.slice(0, s) + out + v.slice(e);
    ta.focus();
    try { ta.setSelectionRange(s, s + out.length); } catch (err) {}
    dispatchEdit(ta);
  }

  function ask(label, def) {
    var v = window.prompt(label, def || '');
    if (v === null) return null;
    return v.trim();
  }

  function currentIsThread() {
    return /(?:[?&])action=newthread(?:&|$)/.test(location.search);
  }

  function startWordPaste() {
    var ta = getEditorTextarea();
    if (!ta) return;
    ta.focus();
    toast('请直接粘贴，下一次粘贴会转为纯文本');
    var done = false;
    function handler(ev) {
      if (done) return;
      done = true;
      var text = ev.clipboardData && ev.clipboardData.getData('text/plain');
      if (text != null) {
        ev.preventDefault();
        doInsertRaw(text);
      }
      cleanup();
    }
    function cleanup() {
      ta.removeEventListener('paste', handler, true);
    }
    ta.addEventListener('paste', handler, true);
    setTimeout(function () { if (!done) { done = true; cleanup(); } }, 30000);
  }

  function handleEditorAction(act) {
    switch (act) {
      case 'close': return;
      case 'bold': return doInsert('[b]', '[/b]', '加粗文字');
      case 'italic': return doInsert('[i]', '[/i]', '斜体文字');
      case 'underline': return doInsert('[u]', '[/u]', '下划线文字');
      case 'strike': return doInsert('[s]', '[/s]', '删除线文字');
      case 'quote': return doInsert('[quote]', '[/quote]', '引用内容');
      case 'code': return doInsert('[code]', '[/code]', '代码内容');
      case 'hr': return doInsertRaw('\n[hr]\n');
      case 'image': {
        var img = ask('请输入图片地址');
        if (img) doInsert('[img]' + img, '[/img]', '');
        return;
      }
      case 'link': {
        var url = ask('请输入链接地址');
        if (!url) return;
        doInsert('[url=' + url + ']', '[/url]', '链接文字');
        return;
      }
      case 'font': {
        var font = ask('请输入字体名称（如 微软雅黑、宋体、楷体）', '微软雅黑');
        if (font) doInsert('[font=' + font + ']', '[/font]', '文字');
        return;
      }
      case 'size': {
        var size = ask('请输入字号（1-7，例如 4）', '4');
        if (size) doInsert('[size=' + size + ']', '[/size]', '文字');
        return;
      }
      case 'color': {
        var color = ask('请输入文字颜色（如 red、#ff6699、#FF0000）', '#ff6699');
        if (color) doInsert('[color=' + color + ']', '[/color]', '文字');
        return;
      }
      case 'backcolor': {
        var bg = ask('请输入文字背景颜色（如 #ffff00、#eeeeee）', '#ffff88');
        if (bg) doInsert('[backcolor=' + bg + ']', '[/backcolor]', '文字');
        return;
      }
      case 'unlink': return transformSelection(function (s) {
        return s.replace(/\[url(?:=[^\]]*)?\]/gi, '').replace(/\[\/url\]/gi, '');
      }, '请先选中要取消链接的文字');
      case 'clean': return transformSelection(stripTags, '请先选中要清除格式的文字');
      case 'autotypeset': {
        var ta = getEditorTextarea();
        if (!ta) return;
        var text = ta.value.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '');
        ta.value = text;
        dispatchEdit(ta);
        toast('已整理空行和行尾空格');
        return;
      }
      case 'align-left': return doInsert('[align=left]', '[/align]', '文字');
      case 'align-center': return doInsert('[align=center]', '[/align]', '文字');
      case 'align-right': return doInsert('[align=right]', '[/align]', '文字');
      case 'float-left': return doInsert('[float=left]', '[/float]', '文字');
      case 'float-right': return doInsert('[float=right]', '[/float]', '文字');
      case 'list-ul': return doList(false);
      case 'list-ol': return doList(true);
      case 'table': {
        var rows = parseInt(ask('表格行数（1-30）', '2'), 10) || 2;
        var cols = parseInt(ask('表格列数（1-30）', '2'), 10) || 2;
        rows = Math.max(1, Math.min(30, rows));
        cols = Math.max(1, Math.min(30, cols));
        var t = '[table]\n';
        for (var r = 0; r < rows; r++) {
          t += '[tr]';
          for (var c = 0; c < cols; c++) t += '[td][/td]';
          t += '[/tr]\n';
        }
        t += '[/table]\n';
        doInsertRaw('\n' + t);
        return;
      }
      case 'audio': {
        var a = ask('请输入音频地址（mp3 等）');
        if (a) doInsertRaw('[audio]' + a + '[/audio]');
        return;
      }
      case 'video': {
        var v = ask('请输入视频地址或 BV 号');
        if (!v) return;
        if (/^BV[0-9A-Za-z]{10}$/.test(v)) {
          doInsertRaw('[bilibili]' + v + '[/bilibili]');
        } else {
          doInsertRaw('[media=x,500,375]' + v + '[/media]');
        }
        return;
      }
      case 'hide': {
        var credit = ask('隐藏内容积分门槛（留空=回复可见）', '');
        if (credit === null) return;
        var open = /^\d+$/.test(credit) && parseInt(credit, 10) > 0 ? '[hide=' + credit + ']' : '[hide]';
        doInsert(open, '[/hide]', '隐藏内容');
        return;
      }
      case 'free': return doInsert('[free]', '[/free]', '购买前免费可见的内容');
      case 'page': return doInsertRaw('\n[page]\n');
      case 'index': return doInsertRaw('[index]\n[#1]标题一\n[#2]标题二\n[/index]\n');
      case 'password': {
        var pwd = ask('请输入帖子密码');
        if (pwd) doInsertRaw('[password]' + pwd + '[/password]');
        return;
      }
      case 'postbg': {
        var bgName = ask('请输入背景图片名（预设如 bg7.png）', 'bg7.png');
        if (bgName) doInsertRaw('[postbg]' + bgName + '[/postbg]');
        return;
      }
      case 'fly': return doInsert('[fly]', '[/fly]', '滚动文字');
      case 'qq': {
        var qq = ask('请输入 QQ 号码');
        if (qq) doInsertRaw('[qq]' + qq.replace(/[^\d]/g, '') + '[/qq]');
        return;
      }
      case 'sup': return doInsert('[sup]', '[/sup]', '上标');
      case 'sub': return doInsert('[sub]', '[/sub]', '下标');
      case 'spoiler': return doInsert('[spoiler]', '[/spoiler]', '折叠内容');
      case 'wyy': {
        var song = ask('请输入网易云音乐 ID（歌曲网址 id= 后面的数字）');
        if (song) doInsertRaw('[wyy=0]' + song.replace(/[^\d]/g, '') + '[/wyy]');
        return;
      }
      case 'word': return startWordPaste();
    }
  }

  function initEditorEnhance() {
    var ta = getEditorTextarea();
    if (!ta) return;
    var scope = ta.closest('form') || ta.closest('.comiis_postbox') || document;
    var leaves = {};
    var i;
    for (i = 0; i < EDITOR_LABELS.length; i++) {
      var label = EDITOR_LABELS[i];
      var leaf = findLabelLeaf(scope, label);
      if (!leaf) leaf = findLabelLeafLoose(scope, label);
      if (leaf) leaves[label] = leaf;
    }

    var row = null;
    var advLeaf = leaves['高级'];
    if (advLeaf) {
      row = advLeaf.parentNode;
      while (row && row !== scope && row !== document.body) {
        var count = 0;
        for (i = 0; i < EDITOR_LABELS.length; i++) {
          if (leaves[EDITOR_LABELS[i]] && row.contains(leaves[EDITOR_LABELS[i]])) count++;
        }
        if (count >= 3 && normText(row).length < 200) break;
        row = row.parentNode;
      }
      if (row === scope || row === document.body) row = null;
    }
    if (!row) {
      row = scope.querySelector('.comiis_post_ico');
      if (row && advLeaf && !row.contains(advLeaf)) advLeaf = null;
    }
    if (!row || row === document.body || row._klpBetterDone) return;

    var advItem = null;
    if (advLeaf) {
      advItem = advLeaf.closest ? (advLeaf.closest('a, button, li, [role="button"]') || advLeaf) : advLeaf;
    }
    if (!advItem) {
      var anchors = row.querySelectorAll('a');
      advItem = anchors.length ? anchors[anchors.length - 1] : row.lastElementChild;
    }
    if (!advItem) return;

    row._klpBetterDone = true;

    var more = advItem.cloneNode(true);
    stripCloneAttrs(more);
    var renamed = replaceCloneLabel(more, '高级', '更多');
    if (!renamed) {
      var w = document.createTreeWalker(more, NodeFilter.SHOW_TEXT, null, false);
      var tn, replaced = false;
      while ((tn = w.nextNode())) {
        if (tn.nodeValue.trim() === '高级') {
          tn.nodeValue = tn.nodeValue.replace('高级', '更多');
          replaced = true;
          break;
        }
      }
      if (!replaced) {
        var lbl = more.querySelector('em, span');
        if (lbl) lbl.textContent = '更多';
      }
    }
    if (!advLeaf) {
      // 速回工具栏的最后一项通常是「图片」按钮，克隆后去掉它的数量角标和功能类名
      more.classList.remove('comiis_pictitle');
      var direct = more.children;
      for (var di = direct.length - 1; di >= 0; di--) {
        var child = direct[di];
        if (child.tagName === 'SPAN' && /^\s*\d+\s*$/.test(child.textContent || '')) {
          more.removeChild(child);
        }
      }
    }
    more.classList.add('klp-better-more');
    more.setAttribute('aria-expanded', 'false');
    if (more.getAttribute('aria-label')) more.setAttribute('aria-label', '更多功能');
    if (more.getAttribute('title')) more.setAttribute('title', '更多功能');
    if (more.tagName === 'A') more.setAttribute('href', 'javascript:;');
    if (more.tagName === 'BUTTON') more.setAttribute('type', 'button');

    var panel = document.createElement('div');
    panel.className = 'klp-better-panel';
    panel.id = 'klp-better-editor-panel';
    panel.hidden = true;
    panel.innerHTML = panelHTML(currentIsThread());

    var panelAnchor = row;
    if (advItem && advItem.closest) {
      var toolbarCard = advItem.closest('.comiis_post_ico');
      if (toolbarCard) panelAnchor = toolbarCard;
    }
    // 找到工具栏上方最近的「会裁切内容」的容器（Swiper、固定高度的卡片等），
    // 把展开面板放到它外面，避免只能看到前几行。
    var form = ta.closest ? ta.closest('form') : null;
    if (form && advItem && form.contains(advItem)) {
      var clip = null;
      var node = advItem;
      while (node && node !== form) {
        var cs = window.getComputedStyle ? window.getComputedStyle(node) : null;
        if (cs) {
          var ov = (cs.overflowY || '') + ' ' + (cs.overflowX || '');
          if (/(hidden|auto|scroll|clip)/.test(ov)) clip = node;
        }
        node = node.parentNode;
      }
      var fcs = window.getComputedStyle ? window.getComputedStyle(form) : null;
      if (fcs) {
        var fov = (fcs.overflowY || '') + ' ' + (fcs.overflowX || '');
        if (/(hidden|auto|scroll|clip)/.test(fov)) clip = form;
      }
      if (clip && clip.parentNode) panelAnchor = clip;
    } else if (panelAnchor.closest && panelAnchor.closest('.swiper-wrapper')) {
      var swiperBox = panelAnchor.closest('.swiper-container');
      if (swiperBox) panelAnchor = swiperBox;
    }

    advItem.parentNode.insertBefore(more, advItem.nextSibling);
    panelAnchor.parentNode.insertBefore(panel, panelAnchor.nextSibling);

    // 手机端工具栏可能是一个 Swiper：新增一项后让它重新计算宽度/数量
    function refreshSwiper() {
      try {
        var sw = more.closest ? more.closest('.swiper-container') : null;
        if (!sw) return;
        var inst = sw.swiper || sw._swiper;
        if (inst && typeof inst.update === 'function') inst.update();
      } catch (err) {}
    }
    refreshSwiper();
    setTimeout(refreshSwiper, 80);

    function paint() {
      more.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
    }

    more.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      panel.hidden = !panel.hidden;
      paint();
      if (!panel.hidden && panel.scrollIntoView) {
        try { panel.scrollIntoView({ block: 'nearest' }); } catch (err) {}
      }
    });

    panel.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-act]') : null;
      if (!btn) return;
      e.preventDefault();
      var act = btn.getAttribute('data-act');
      if (act === 'close') {
        panel.hidden = true;
        paint();
        return;
      }
      try {
        handleEditorAction(act);
      } catch (err) {
        toast('操作失败：' + (err && err.message ? err.message : err));
      }
    });
  }

  /* ===================== 回复通知补全 ===================== */
  (function notifyWatchIIFE() {
    'use strict';
    // 不请求 home.php?mod=space&do=notice：GET 会把论坛提醒标成已读。
    // 这里改为观察“我的帖子”回复数、帖子末页的引用/提及，以及 replyfloor 接口。

    var STORE_KEY = 'klpbetter_notify_state';
    var SEEN_KEY = 'klpbetter_notify_seen';
    var HAS_GM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
    var T = {
      threadsMs: 180000,
      repliesMs: 300000,
      floorMs: 240000,
      firstMs: 300000,
      extraMs: 600000,
      loopMs: 20000,
      batchFloor: 8,
      batchFirst: 2,
      maxThreads: 150,
      maxPosts: 40,
      maxFirst: 8,
      requestTimeout: 20000
    };
    var pollBusy = false;
    var eventsThisRun = 0;
    var loopTimer = 0;
    var pageUid = null;
    var hiddenEvents = [];
    var pageQueue = [];
    var pageBusy = false;
    var SITE = location.origin;

    function makeState() {
      return {
        v: 1,
        uid: '',
        username: '',
        enabled: true,
        initialized: false,
        threads: {},
        posts: {},
        firstQueue: [],
        lastThreads: 0,
        lastReplies: 0,
        lastFloor: 0,
        lastFirst: 0,
        lastExtraThreads: 0,
        lastExtraReplies: 0,
        nextPageThreads: 2,
        nextPageReplies: 2,
        threadsHasMore: false,
        repliesHasMore: false
      };
    }

    function loadState() {
      var s = null;
      try {
        s = HAS_GM ? GM_getValue(STORE_KEY, null) : JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
        if (typeof s === 'string') s = JSON.parse(s);
      } catch (e) {
        s = null;
      }
      if (!s || typeof s !== 'object' || s.v !== 1) s = makeState();
      if (!s.threads || typeof s.threads !== 'object') s.threads = {};
      if (!s.posts || typeof s.posts !== 'object') s.posts = {};
      if (!Array.isArray(s.firstQueue)) s.firstQueue = [];
      if (typeof s.enabled !== 'boolean') s.enabled = true;
      if (typeof s.initialized !== 'boolean') s.initialized = false;
      if (typeof s.uid !== 'string') s.uid = s.uid ? String(s.uid) : '';
      if (typeof s.username !== 'string') s.username = '';
      s.lastThreads = Number(s.lastThreads) || 0;
      s.lastReplies = Number(s.lastReplies) || 0;
      s.lastFloor = Number(s.lastFloor) || 0;
      s.lastFirst = Number(s.lastFirst) || 0;
      s.lastExtraThreads = Number(s.lastExtraThreads) || 0;
      s.lastExtraReplies = Number(s.lastExtraReplies) || 0;
      s.nextPageThreads = Number(s.nextPageThreads) || 2;
      s.nextPageReplies = Number(s.nextPageReplies) || 2;
      s.threadsHasMore = !!s.threadsHasMore;
      s.repliesHasMore = !!s.repliesHasMore;
      return s;
    }

    var state = loadState();

    function saveState() {
      try {
        if (HAS_GM) GM_setValue(STORE_KEY, state);
        else localStorage.setItem(STORE_KEY, JSON.stringify(state));
      } catch (e) {}
    }

    function recentlyDelivered(key) {
      if (!key) return false;
      var seen = null;
      try {
        seen = HAS_GM ? GM_getValue(SEEN_KEY, null) : JSON.parse(localStorage.getItem(SEEN_KEY) || 'null');
        if (typeof seen === 'string') seen = JSON.parse(seen);
      } catch (e) {
        seen = null;
      }
      if (!seen || typeof seen !== 'object') seen = {};
      var now = Date.now();
      var k = (state.uid || '') + ':' + key;
      if (seen[k] && now - seen[k] < 86400000) return true;
      seen[k] = now;
      var keys = Object.keys(seen);
      if (keys.length > 300) {
        keys.sort(function (a, b) { return seen[a] - seen[b]; });
        while (keys.length > 300) delete seen[keys.shift()];
      }
      try {
        if (HAS_GM) GM_setValue(SEEN_KEY, seen);
        else localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
      } catch (e) {}
      return false;
    }

    function resetTracking(uid, username) {
      var enabled = state.enabled !== false;
      state = makeState();
      state.enabled = enabled;
      state.uid = uid || '';
      state.username = username || '';
      saveState();
    }

    function sleep(ms) {
      return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function shortText(s, n) {
      s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
      n = n || 100;
      return s.length > n ? s.slice(0, n) + '…' : s;
    }

    function readPageUser() {
      var html = '';
      try { html = document.documentElement ? document.documentElement.innerHTML : ''; } catch (e) {}
      var uid = '', hasVar = false, uname = '';
      var m = html.match(/discuz_uid\s*=\s*['"](\d+)['"]/);
      if (m) { hasVar = true; uid = m[1]; }
      var um = html.match(/(?:^|[\s,;])username\s*=\s*['"]([^'"]*)['"]/);
      if (um) uname = um[1];
      if (!uname) {
        try {
          var el = document.querySelector('.comiis_sidenv_top .user_tit, .vwmy, #um .vwmy, .klp-user-name');
          if (el) {
            uname = (el.textContent || '').replace(/请登录|或注册|注册|早上好|中午好|下午好|晚上好|[!！]/g, '').trim();
          }
        } catch (e) {}
      }
      return { uid: uid, username: uname, hasVar: hasVar };
    }

    function usernameFromDoc(doc) {
      if (!doc) return '';
      var el = doc.querySelector('.vwmy, .klp-user-name, .klp-usermenu-name, #um .vwmy');
      if (el) {
        var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (t && t.length < 40) return t;
      }
      if (state.uid) {
        var a = doc.querySelector('a[href*="uid=' + state.uid + '"], a[href*="space-uid-' + state.uid + '.html"]');
        if (a) {
          var t2 = (a.textContent || '').replace(/\s+/g, ' ').trim();
          if (t2 && t2.length < 30) return t2;
        }
      }
      return '';
    }

    function ensureIdentity() {
      if (pageUid === null) {
        var cur = readPageUser();
        pageUid = cur.hasVar ? cur.uid : '';
        if (cur.hasVar && cur.uid === '0') return false;
        if (cur.uid) {
          if (state.uid && state.uid !== cur.uid) resetTracking(cur.uid, cur.username);
          else {
            state.uid = cur.uid;
            if (cur.username && cur.username !== state.username) state.username = cur.username;
          }
          saveState();
          return true;
        }
        return !!state.uid;
      }
      if (pageUid === '0') return false;
      if (pageUid) {
        if (!state.uid) {
          state.uid = pageUid;
          saveState();
        }
        return true;
      }
      return !!state.uid;
    }

    function fetchText(url, timeoutMs) {
      return new Promise(function (resolve, reject) {
        if (typeof fetch !== 'function') return reject(new Error('NO_FETCH'));
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctl ? setTimeout(function () { ctl.abort(); }, timeoutMs || T.requestTimeout) : null;
        fetch(url, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
          headers: { 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
          signal: ctl ? ctl.signal : undefined
        }).then(function (r) {
          if (timer) clearTimeout(timer);
          if (!r.ok) throw new Error('HTTP_' + r.status);
          return r.text().then(function (text) {
            resolve({ text: text, url: r.url || url });
          });
        }).catch(function (e) {
          if (timer) clearTimeout(timer);
          reject(e);
        });
      }).catch(function (err) {
        if (typeof GM_xmlhttpRequest !== 'function') throw err;
        return new Promise(function (resolve, reject) {
          GM_xmlhttpRequest({
            method: 'GET',
            url: url,
            timeout: timeoutMs || T.requestTimeout,
            withCredentials: true,
            onload: function (res) {
              if (res.status >= 200 && res.status < 300) {
                resolve({ text: res.responseText || '', url: url });
              } else {
                reject(new Error('HTTP_' + res.status));
              }
            },
            onerror: function () { reject(new Error('GM_XHR_ERROR')); },
            ontimeout: function () { reject(new Error('GM_XHR_TIMEOUT')); }
          });
        });
      });
    }

    function makeDoc(html) {
      try {
        return new DOMParser().parseFromString(html, 'text/html');
      } catch (e) {
        return null;
      }
    }

    function isAuthPage(doc) {
      if (!doc) return false;
      if (doc.querySelector('.klp-app-auth, #loginform, .klp-auth, .pg_logging')) return true;
      var title = doc.title || '';
      var body = doc.body ? (doc.body.textContent || '').slice(0, 500) : '';
      return /登录\s*-|请先登录|请登录后/.test(title + ' ' + body);
    }

    function tidFromHref(href) {
      try {
        var u = new URL(href, SITE);
        var tid = u.searchParams.get('ptid') || u.searchParams.get('tid');
        if (tid) return tid;
      } catch (e) {}
      var m = String(href || '').match(/thread-(\d+)/);
      return m ? m[1] : '';
    }

    function pidFromHref(href) {
      try {
        var u = new URL(href, SITE);
        var pid = u.searchParams.get('pid');
        if (pid) return pid;
      } catch (e) {}
      var m = String(href || '').match(/[?&]pid=(\d+)/);
      return m ? m[1] : '';
    }

    function parseThreadCards(doc) {
      var out = [];
      if (!doc) return out;
      var cards = doc.querySelectorAll('article.klp-tp, tr.klp-trow');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var isRow = /(^|\s)klp-trow(\s|$)/.test(card.className || '');
        var title = isRow ?
          card.querySelector('.klp-trow-title a[href*="mod=viewthread"], .klp-trow-title a.xst[href]') :
          card.querySelector('.klp-tp-title a[href]');
        if (!title) continue;
        var tid = tidFromHref(title.href);
        if (!tid) continue;
        var subject = (title.textContent || '').replace(/\s+/g, ' ').trim();
        var replies = null;
        if (isRow) {
          var numCell = card.querySelector('td.num');
          if (numCell) {
            var replyLink = numCell.querySelector('a[href*="mod=viewthread"]');
            var countEl = replyLink ? replyLink.querySelector('.k-mono') : numCell.querySelector('.k-mono');
            if (countEl) {
              var cm = (countEl.textContent || '').replace(/[^\d]/g, '');
              if (cm) replies = parseInt(cm, 10);
            }
          }
        } else {
          var stats = card.querySelector('.klp-tp-stats');
          if (stats) {
            var sm = (stats.textContent || '').match(/(\d+)\s*回复/);
            if (sm) replies = parseInt(sm[1], 10);
          }
        }
        var pids = [];
        var links = isRow ?
          card.querySelectorAll('.klp-my-quotes a[href*="goto=findpost"]') :
          card.querySelectorAll('.klp-tp-title a[href*="goto=findpost"], a.klp-prow-quote[href*="goto=findpost"]');
        for (var j = 0; j < links.length; j++) {
          var pid = pidFromHref(links[j].href);
          if (pid && pids.indexOf(pid) < 0) pids.push(pid);
        }
        var lpA = isRow ?
          card.querySelector('.klp-dot-sep a[href*="goto=lastpost"]') :
          card.querySelector('.klp-tp-stats a[href*="goto=lastpost"]');
        var lpSpan = lpA ? lpA.querySelector('span[title]') : null;
        var lastpostKey = lpSpan ? (lpSpan.getAttribute('title') || '') : '';
        if (!lastpostKey && lpA) {
          var lpText = (lpA.textContent || '').replace(/\s+/g, ' ').trim();
          if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(lpText)) lastpostKey = lpText;
        }
        out.push({ tid: tid, subject: subject, replies: replies, pids: pids, lastpostKey: lastpostKey });
      }
      return out;
    }

    function addPost(pid, tid, subject, fromStarter) {
      if (!pid || !tid) return;
      var p = state.posts[pid];
      if (!p) {
        p = state.posts[pid] = {
          tid: tid,
          subject: subject || '',
          mine: true,
          fromStarter: !!fromStarter,
          lastReplyId: 0,
          lastPage: 1,
          asc: true,
          initialized: false,
          lastChecked: 0,
          rank: 1e9,
          page1SeenAt: 0,
          added: Date.now()
        };
      } else {
        p.mine = true;
        if (subject && !p.subject) p.subject = subject;
        if (fromStarter) p.fromStarter = true;
      }
    }

    function ensureThread(t, mineFlag, trackPosts) {
      var th = state.threads[t.tid];
      if (!th) {
        th = state.threads[t.tid] = {
          replies: null,
          subject: '',
          mine: false,
          lastSeenPid: 0,
          firstPid: '',
          lastpostKey: '',
          page1SeenAt: 0,
          order: 999,
          seenAt: 0
        };
      }
      if (t.subject) th.subject = t.subject;
      if (mineFlag) th.mine = true;
      if (mineFlag) th.order = t.order != null ? t.order : th.order;
      th.seenAt = Date.now();
      if (trackPosts && t.pids && t.pids.length) {
        for (var i = 0; i < t.pids.length; i++) {
          addPost(t.pids[i], t.tid, t.subject, false);
          var p = state.posts[t.pids[i]];
          if (p) {
            p.rank = (t.order || 0) * 1000 + i;
            p.page1SeenAt = Date.now();
          }
        }
      }
      return th;
    }

    function getMyPids(tid) {
      var set = {};
      var keys = Object.keys(state.posts);
      for (var i = 0; i < keys.length; i++) {
        var p = state.posts[keys[i]];
        if (p && p.tid === tid && p.mine) set[keys[i]] = 1;
      }
      return set;
    }

    function isMePost(p) {
      if (!p) return false;
      if (state.uid && p.uid) return String(p.uid) === String(state.uid);
      if (state.username && p.author) return p.author === state.username;
      return false;
    }

    function isMeFloor(item) {
      if (!item) return false;
      if (state.uid && item.uid) return String(item.uid) === String(state.uid);
      if (state.username && item.user) return item.user === state.username;
      return false;
    }

    function parseThreadPosts(doc) {
      var out = [];
      if (!doc) return out;
      var nodes = doc.querySelectorAll('.klp-post[id^="post_"]');
      var myUid = state.uid ? String(state.uid) : '';
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var pid = node.id.slice(5);
        if (!pid) continue;
        var a = node.querySelector('.klp-author[href], .klp-floor-name a[href]');
        var author = '', uid = '';
        if (a) {
          author = (a.textContent || '').replace(/\s+/g, ' ').trim();
          var href = a.getAttribute('href') || '';
          var um = href.match(/(?:space-uid-|uid=)(\d+)/);
          if (um) uid = um[1];
        }
        var cel = node.querySelector('td.t_f, .t_f, #postmessage_' + pid + ', .klp-post-content');
        var ownText = '', quoteText = '', quotePids = [], contentUids = [];
        if (cel) {
          var qlinks = cel.querySelectorAll('.quote a[href*="pid="], blockquote a[href*="pid="]');
          for (var qi = 0; qi < qlinks.length; qi++) {
            var qp = pidFromHref(qlinks[qi].href);
            if (qp && quotePids.indexOf(qp) < 0) quotePids.push(qp);
          }
          var qnodes = cel.querySelectorAll('.quote, blockquote');
          for (var qj = 0; qj < qnodes.length; qj++) {
            quoteText += ' ' + (qnodes[qj].textContent || '');
          }
          var clone = cel.cloneNode(true);
          var cq = clone.querySelectorAll('.quote, blockquote');
          for (var cqi = cq.length - 1; cqi >= 0; cqi--) {
            if (cq[cqi].parentNode) cq[cqi].parentNode.removeChild(cq[cqi]);
          }
          ownText = clone.textContent || '';
          var links = clone.querySelectorAll('a[href*="uid="], a[href*="space-uid-"]');
          for (var li = 0; li < links.length; li++) {
            var lu = (links[li].getAttribute('href') || '').match(/(?:space-uid-|uid=)(\d+)/);
            if (lu) contentUids.push(lu[1]);
          }
        }
        out.push({
          pid: pid,
          uid: uid,
          author: author,
          ownText: shortText(ownText, 300),
          quoteText: shortText(quoteText, 300),
          quotePids: quotePids,
          contentUids: contentUids,
          isMe: !!myUid && uid === myUid
        });
      }
      return out;
    }

    function makeFloorUrl(tid, pid, page) {
      return SITE + '/plugin.php?id=replyfloor:index&tid=' + encodeURIComponent(tid) +
        '&pid=' + encodeURIComponent(pid) + '&page=' + encodeURIComponent(page) + '&inajax=1';
    }

    function parseFloorFragment(text, page) {
      var html = String(text || '');
      var cm = html.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
      if (cm) html = cm[1];
      var doc = makeDoc(html);
      var items = [];
      var maxLink = 1;
      if (doc) {
        var lis = doc.querySelectorAll('.replyfloor_content_li');
        for (var i = 0; i < lis.length; i++) {
          var el = lis[i];
          var idm = String(el.id || '').match(/(\d+)$/);
          if (!idm) continue;
          var a = el.querySelector('.replyfloor_content_user a[href]');
          var user = a ? (a.textContent || '').replace(/\s+/g, ' ').trim() : '';
          var uid = '';
          if (a) {
            var um = (a.getAttribute('href') || '').match(/(?:space-uid-|uid=)(\d+)/);
            if (um) uid = um[1];
          }
          var tx = el.querySelector('.replyfloor_content_text');
          var tm = el.querySelector('.replyfloor_content_time');
          items.push({
            id: parseInt(idm[1], 10),
            uid: uid,
            user: user,
            text: shortText(tx ? tx.textContent : '', 200),
            time: tm ? (tm.textContent || '').trim() : ''
          });
        }
        var pgs = doc.querySelectorAll('.replyfloor_content_pager a[href*="page="], .replyfloor_content_pg a[href*="page="], .replyfloor_content_pgs a[href*="page="], .pg a[href*="page="]');
        for (var j = 0; j < pgs.length; j++) {
          var pm = (pgs[j].getAttribute('href') || '').match(/[?&]page=(\d+)/);
          if (pm) {
            var n = parseInt(pm[1], 10);
            if (n > maxLink) maxLink = n;
          }
        }
        var pagerRoot = doc.querySelector('.replyfloor_content_pager, .replyfloor_content_pgs');
        if (pagerRoot) {
          var totalM = (pagerRoot.textContent || '').match(/共\s*(\d+)\s*页/);
          if (totalM) {
            var total = parseInt(totalM[1], 10);
            if (total > maxLink) maxLink = total;
          }
        }
      }
      var maxPage = Math.max(parseInt(page, 10) || 1, maxLink);
      return { items: items, maxLink: maxLink, maxPage: maxPage };
    }

    async function fetchFloorPage(tid, pid, page) {
      var res = await fetchText(makeFloorUrl(tid, pid, page));
      return parseFloorFragment(res.text, page);
    }

    function postLink(tid, pid) {
      return SITE + '/forum.php?mod=redirect&goto=findpost&ptid=' + encodeURIComponent(tid) +
        '&pid=' + encodeURIComponent(pid);
    }

    function threadLink(tid) {
      return SITE + '/forum.php?mod=viewthread&tid=' + encodeURIComponent(tid);
    }

    function queuePageEvent(ev) {
      if (document.hidden) {
        hiddenEvents.push(ev);
        if (hiddenEvents.length > 20) hiddenEvents.shift();
        return;
      }
      pageQueue.push(ev);
      pumpPageQueue();
    }

    function pumpPageQueue() {
      if (pageBusy || !pageQueue.length) return;
      pageBusy = true;
      var ev = pageQueue.shift();
      var msg = '🔔 ' + ev.title + '：' + ev.text;
      toast(msg, function () { location.href = ev.url; }, 6500);
      setTimeout(function () {
        pageBusy = false;
        pumpPageQueue();
      }, 6600);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      while (hiddenEvents.length) pageQueue.push(hiddenEvents.shift());
      pumpPageQueue();
    });

    function deliver(ev) {
      if (!ev || !ev.title) return;
      if (ev.key && recentlyDelivered(ev.key)) return;
      eventsThisRun++;
      try { console.log('[Better KLPBBS 回复提醒]', ev.title, ev.text); } catch (e) {}
      try { if (navigator.vibrate) navigator.vibrate([110, 60, 110]); } catch (e) {}
      var shown = false;
      if (typeof GM_notification === 'function') {
        try {
          GM_notification({
            title: '苦力怕论坛 · ' + ev.title,
            text: ev.text,
            timeout: 9000,
            onclick: function () { location.href = ev.url; }
          });
          shown = true;
        } catch (e) {}
      }
      if (!shown && typeof Notification === 'function' && Notification.permission === 'granted') {
        try {
          var n = new Notification('苦力怕论坛 · ' + ev.title, { body: ev.text, tag: ev.key || ('klp-better-' + Date.now()) });
          n.onclick = function () {
            try { window.focus(); } catch (e) {}
            location.href = ev.url;
            n.close();
          };
        } catch (e) {}
      }
      queuePageEvent(ev);
    }

    function quoteOrMention(post, myPids) {
      if (post.isMe) return false;
      if (state.username) {
        if (post.quoteText && post.quoteText.indexOf(state.username) >= 0) return true;
        if (post.ownText && post.ownText.indexOf('@' + state.username) >= 0) return true;
      }
      if (state.uid && post.contentUids && post.contentUids.indexOf(String(state.uid)) >= 0) return true;
      for (var i = 0; i < post.quotePids.length; i++) {
        if (myPids[post.quotePids[i]]) return true;
      }
      return false;
    }

    async function handleThreadIncrease(t, th, delta) {
      var doc = null, posts = null;
      try {
        var res = await fetchText(SITE + '/forum.php?mod=redirect&goto=lastpost&tid=' + encodeURIComponent(t.tid) + '&mobile=no');
        doc = makeDoc(res.text);
        if (isAuthPage(doc)) throw new Error('AUTH');
        posts = parseThreadPosts(doc);
      } catch (e) {
        if (e && e.message === 'AUTH') throw e;
        if (th.mine) {
          th.replies = t.replies;
          th.seenAt = Date.now();
          saveState();
          deliver({
            title: '帖子新回复',
            text: '《' + shortText(th.subject || t.subject, 40) + '》有新回复（+' + delta + '）',
            url: threadLink(t.tid),
            key: 'thread:' + t.tid + ':' + t.replies
          });
          return;
        }
        th.replies = t.replies;
        th.seenAt = Date.now();
        return;
      }

      var fresh;
      if (th.lastSeenPid) {
        fresh = posts.filter(function (p) { return parseInt(p.pid, 10) > parseInt(th.lastSeenPid, 10); });
      } else {
        fresh = posts.slice(-Math.min(delta, posts.length));
      }
      var maxPid = th.lastSeenPid || 0;
      for (var i = 0; i < posts.length; i++) {
        var idn = parseInt(posts[i].pid, 10);
        if (idn > maxPid) maxPid = idn;
      }
      fresh = fresh.filter(function (p) { return !p.isMe; });

      var ev = null;
      if (th.mine) {
        if (fresh.length) {
          var latest = fresh[fresh.length - 1];
          ev = {
            title: '帖子新回复',
            text: '《' + shortText(th.subject || t.subject, 40) + '》' +
              (delta > 1 ? '（+' + delta + '）' : '') + '：' +
              shortText(latest.author, 16) + '：' + shortText(latest.ownText, 90),
            url: postLink(t.tid, latest.pid),
            key: 'thread:' + t.tid + ':' + latest.pid
          };
        }
      } else {
        var myPids = getMyPids(t.tid);
        var matched = fresh.filter(function (p) { return quoteOrMention(p, myPids); });
        if (matched.length) {
          var lm = matched[matched.length - 1];
          ev = {
            title: '回复了你',
            text: '《' + shortText(th.subject || t.subject, 40) + '》' +
              shortText(lm.author, 16) + '：' + shortText(lm.ownText, 100),
            url: postLink(t.tid, lm.pid),
            key: 'quote:' + lm.pid
          };
        }
      }

      th.replies = t.replies;
      th.lastSeenPid = maxPid;
      th.seenAt = Date.now();
      saveState();
      if (ev) deliver(ev);
    }

    async function processThreadList(list, mineFlag, page) {
      page = page || 1;
      for (var i = 0; i < list.length; i++) {
        var t = list[i];
        if (!t || !t.tid) continue;
        t.order = (page - 1) * 1000 + i;
        var th = ensureThread(t, mineFlag, page === 1);
        if (page === 1) th.page1SeenAt = Date.now();
        if (t.replies == null) continue;
        if (th.replies == null || typeof th.replies !== 'number') {
          th.replies = t.replies;
          th.lastpostKey = t.lastpostKey || '';
          continue;
        }
        if (!state.initialized) {
          th.replies = t.replies;
          if (t.lastpostKey) th.lastpostKey = t.lastpostKey;
          continue;
        }
        var countDelta = t.replies > th.replies ? t.replies - th.replies : 0;
        var activityChanged = !!(t.lastpostKey && th.lastpostKey && t.lastpostKey !== th.lastpostKey);
        if (countDelta > 0 || activityChanged) {
          var delta = Math.max(1, countDelta);
          try {
            await handleThreadIncrease(t, th, delta);
            await sleep(250);
          } catch (e) {
            if (e && e.message === 'AUTH') throw e;
            saveState();
            continue;
          }
        }
        th.replies = t.replies;
        if (t.lastpostKey) th.lastpostKey = t.lastpostKey;
        saveState();
      }
      if (mineFlag) {
        refillFirstQueue();
      }
      pruneState();
      saveState();
    }

    function pruneState() {
      var tids = Object.keys(state.threads);
      if (tids.length > T.maxThreads) {
        var nonPage1 = tids.filter(function (tid) { return !state.threads[tid].page1SeenAt; });
        var page1 = tids.filter(function (tid) { return !!state.threads[tid].page1SeenAt; });
        nonPage1.sort(function (a, b) { return (state.threads[a].seenAt || 0) - (state.threads[b].seenAt || 0); });
        page1.sort(function (a, b) { return (state.threads[a].page1SeenAt || 0) - (state.threads[b].page1SeenAt || 0); });
        var tOrdered = nonPage1.concat(page1);
        var tExcess = tids.length - T.maxThreads;
        for (var td = 0; td < tExcess && tOrdered.length; td++) delete state.threads[tOrdered.shift()];
      }
      var pids = Object.keys(state.posts);
      if (pids.length > T.maxPosts) {
        var lessImportant = function (a, b) {
          var pa = state.posts[a], pb = state.posts[b];
          var sa = pa.page1SeenAt || 0, sb = pb.page1SeenAt || 0;
          if (sa !== sb) return sa - sb;
          var ra = pa.rank == null ? 1e9 : pa.rank;
          var rb = pb.rank == null ? 1e9 : pb.rank;
          return rb - ra;
        };
        var nonStarters = pids.filter(function (pid) { return !state.posts[pid].fromStarter; });
        var starters = pids.filter(function (pid) { return !!state.posts[pid].fromStarter; });
        nonStarters.sort(lessImportant);
        starters.sort(lessImportant);
        var ordered = nonStarters.concat(starters);
        var excess = pids.length - T.maxPosts;
        for (var d = 0; d < excess && ordered.length; d++) delete state.posts[ordered.shift()];
      }
    }

    async function fetchList(type, page) {
      page = page || 1;
      var url = SITE + '/forum.php?mod=guide&view=my&type=' + type + '&page=' + page + '&mobile=no';
      var res = await fetchText(url);
      var doc = makeDoc(res.text);
      if (isAuthPage(doc)) throw new Error('AUTH');
      var uname = usernameFromDoc(doc);
      if (uname && uname !== state.username) {
        state.username = uname;
        saveState();
      }
      var items = parseThreadCards(doc);
      var maxPage = page;
      try {
        var pgl = doc.querySelectorAll('.pgs a[href*="page="]');
        for (var i = 0; i < pgl.length; i++) {
          var pm = (pgl[i].getAttribute('href') || '').match(/[?&]page=(\d+)/);
          if (pm) maxPage = Math.max(maxPage, parseInt(pm[1], 10));
        }
      } catch (e) {}
      return { items: items, hasMore: maxPage > page || items.length >= 50 };
    }

    async function pollThreads() {
      var res = await fetchList('thread', 1);
      state.threadsHasMore = res.hasMore;
      if (!res.hasMore) state.nextPageThreads = 2;
      if (!state.lastExtraThreads) state.lastExtraThreads = Date.now();
      await processThreadList(res.items, true, 1);
      saveState();
    }

    async function pollReplies() {
      var res = await fetchList('reply', 1);
      state.repliesHasMore = res.hasMore;
      if (!res.hasMore) state.nextPageReplies = 2;
      if (!state.lastExtraReplies) state.lastExtraReplies = Date.now();
      await processThreadList(res.items, false, 1);
      state.initialized = true;
      saveState();
    }

    async function pollThreadsExtra() {
      if (!state.threadsHasMore) return;
      var page = state.nextPageThreads || 2;
      var res = await fetchList('thread', page);
      await processThreadList(res.items, true, page);
      if (!res.items.length || !res.hasMore) {
        state.nextPageThreads = 2;
        state.threadsHasMore = false;
      } else {
        state.nextPageThreads = page + 1;
      }
      saveState();
    }

    async function pollRepliesExtra() {
      if (!state.repliesHasMore) return;
      var page = state.nextPageReplies || 2;
      var res = await fetchList('reply', page);
      await processThreadList(res.items, false, page);
      if (!res.items.length || !res.hasMore) {
        state.nextPageReplies = 2;
        state.repliesHasMore = false;
      } else {
        state.nextPageReplies = page + 1;
      }
      saveState();
    }

    function refillFirstQueue() {
      var starters = 0;
      var pkeys = Object.keys(state.posts);
      for (var i = 0; i < pkeys.length; i++) {
        if (state.posts[pkeys[i]].fromStarter) starters++;
      }
      if (starters >= T.maxFirst) {
        state.firstQueue = [];
        return;
      }
      state.firstQueue = state.firstQueue.filter(function (tid) {
        var th = state.threads[tid];
        return th && th.mine && !th.firstPid && (th.order || 0) < 1000;
      });
      var have = {};
      for (var q = 0; q < state.firstQueue.length; q++) have[state.firstQueue[q]] = 1;
      var tids = Object.keys(state.threads).filter(function (tid) {
        var th = state.threads[tid];
        return th.mine && !th.firstPid && !have[tid];
      });
      tids.sort(function (a, b) {
        return (state.threads[a].order || 999) - (state.threads[b].order || 999);
      });
      var room = T.maxFirst - starters - state.firstQueue.length;
      state.firstQueue = state.firstQueue.concat(tids.slice(0, Math.max(0, room)));
    }

    async function pollFirstPid(batch) {
      var left = batch || T.batchFirst;
      while (left-- > 0 && state.firstQueue.length) {
        var tid = state.firstQueue[0];
        var th = state.threads[tid];
        if (!th) {
          state.firstQueue.shift();
          continue;
        }
        try {
          var res = await fetchText(SITE + '/forum.php?mod=viewthread&tid=' + encodeURIComponent(tid) + '&page=1&mobile=no');
          var doc = makeDoc(res.text);
          if (isAuthPage(doc)) throw new Error('AUTH');
          var first = doc.querySelector('.klp-post[id^="post_"]');
          if (first) {
            var pid = first.id.slice(5);
            th.firstPid = pid;
            addPost(pid, tid, th.subject, true);
          }
          state.firstQueue.shift();
          saveState();
          await sleep(300);
        } catch (e) {
          if (e && e.message === 'AUTH') throw e;
          break;
        }
      }
    }

    function eventForFloor(p, fresh) {
      var latest = fresh[0];
      for (var i = 1; i < fresh.length; i++) {
        if (fresh[i].id > latest.id) latest = fresh[i];
      }
      var subject = p.subject || (state.threads[p.tid] && state.threads[p.tid].subject) || '';
      return {
        title: '楼中楼回复',
        text: (subject ? '《' + shortText(subject, 36) + '》' : '') +
          (fresh.length > 1 ? '（' + fresh.length + ' 条）' : '') +
          shortText(latest.user, 16) + '：' + shortText(latest.text, 100),
        url: postLink(p.tid, p.pid),
        key: 'floor:' + p.pid + ':' + latest.id
      };
    }

    async function checkFloorPost(pid) {
      var p = state.posts[pid];
      if (!p) return;
      p.pid = pid;
      if (!p.initialized) {
        var first = await fetchFloorPage(p.tid, pid, 1);
        var items = first.items;
        var asc = true;
        if (items.length > 1) asc = items[0].id < items[items.length - 1].id;
        var lastPage = 1;
        if (asc && first.maxPage > 1) {
          lastPage = first.maxPage;
          var last = await fetchFloorPage(p.tid, pid, lastPage);
          if (last.maxPage > lastPage) {
            lastPage = last.maxPage;
            last = await fetchFloorPage(p.tid, pid, lastPage);
          }
          items = last.items;
        }
        var maxId = 0;
        for (var i = 0; i < items.length; i++) if (items[i].id > maxId) maxId = items[i].id;
        p.asc = asc;
        p.lastPage = lastPage;
        p.lastReplyId = maxId;
        p.initialized = true;
        p.lastChecked = Date.now();
        saveState();
        return;
      }

      var res;
      if (p.asc) {
        var page = p.lastPage || 1;
        res = await fetchFloorPage(p.tid, pid, page);
        if (res.maxPage > page) {
          page = res.maxPage;
          res = await fetchFloorPage(p.tid, pid, page);
          if (res.maxPage > page) {
            page = res.maxPage;
            res = await fetchFloorPage(p.tid, pid, page);
          }
        } else if (!res.items.length && page > 1) {
          page = 1;
          res = await fetchFloorPage(p.tid, pid, 1);
        }
        p.lastPage = page;
      } else {
        res = await fetchFloorPage(p.tid, pid, 1);
        p.lastPage = 1;
      }

      var fresh = [];
      var oldMax = p.lastReplyId || 0;
      var currentMax = oldMax;
      for (var j = 0; j < res.items.length; j++) {
        var it = res.items[j];
        if (it.id > oldMax && !isMeFloor(it)) fresh.push(it);
        if (it.id > currentMax) currentMax = it.id;
      }
      var ev = fresh.length ? eventForFloor(p, fresh) : null;
      p.lastReplyId = Math.max(p.lastReplyId || 0, currentMax);
      p.lastChecked = Date.now();
      saveState();
      if (ev) deliver(ev);
    }

    async function pollFloors(manual) {
      var pids = Object.keys(state.posts);
      if (!pids.length) return 0;
      pids.sort(function (a, b) {
        return (state.posts[a].lastChecked || 0) - (state.posts[b].lastChecked || 0);
      });
      var limit = manual ? Math.min(pids.length, T.batchFloor * 2) : Math.min(pids.length, T.batchFloor);
      var done = 0;
      for (var i = 0; i < limit; i++) {
        var pid = pids[i];
        try {
          await checkFloorPost(pid);
          done++;
        } catch (e) {
          if (e && e.message === 'AUTH') throw e;
        }
        await sleep(350);
      }
      return done;
    }

    function hasUninitializedPosts() {
      var keys = Object.keys(state.posts);
      for (var i = 0; i < keys.length; i++) {
        if (state.posts[keys[i]] && !state.posts[keys[i]].initialized) return true;
      }
      return false;
    }

    function updateUI() {
      var labels = document.querySelectorAll('.klp-better-notify-label');
      var text = '回复提醒：' + (state.enabled ? '开' : '关');
      for (var i = 0; i < labels.length; i++) labels[i].textContent = text;
    }

    function requestSystemPermission() {
      try {
        if (typeof Notification !== 'function') return;
        if (Notification.permission === 'default') {
          var p = Notification.requestPermission();
          if (p && typeof p.then === 'function') {
            p.then(function (perm) {
              if (perm === 'granted') toast('系统通知已开启');
              else toast('系统通知未授权，会继续用页内提醒');
            }).catch(function () {});
          }
        } else if (Notification.permission === 'denied') {
          toast('系统通知已被拒绝，会继续用页内提醒');
        }
      } catch (e) {}
    }

    function toggle() {
      state.enabled = !state.enabled;
      saveState();
      updateUI();
      if (state.enabled) {
        requestSystemPermission();
        toast('回复提醒：开');
        setTimeout(loop, 600);
      } else {
        toast('回复提醒：关');
      }
    }

    async function checkNow() {
      if (!state.enabled) {
        toast('回复提醒已关闭，先在抽屉里开启');
        return;
      }
      if (!ensureIdentity()) {
        toast('请先登录论坛');
        return;
      }
      if (pollBusy) {
        toast('正在检查新回复…');
        return;
      }
      toast('正在检查新回复…');
      requestSystemPermission();
      var wasInitialized = state.initialized;
      pollBusy = true;
      eventsThisRun = 0;
      try {
        await pollThreads();
        await sleep(300);
        await pollReplies();
        await sleep(300);
        if (state.threadsHasMore) await pollThreadsExtra();
        if (state.repliesHasMore) await pollRepliesExtra();
        await sleep(300);
        await pollFirstPid(1);
        await sleep(300);
        await pollFloors(true);
      } catch (e) {
        if (e && e.message === 'AUTH') toast('登录状态失效，请重新登录论坛');
        else toast('检查失败，请稍后再试');
      }
      pollBusy = false;
      saveState();
      updateUI();
      if (hasUninitializedPosts()) {
        state.lastFloor = 0;
        saveState();
      }
      if (!wasInitialized && state.initialized) toast('提醒基线已建立，之后有新回复会提醒你');
      else if (eventsThisRun > 0) toast('检查完成，发现 ' + eventsThisRun + ' 条新提醒');
      else toast('检查完成，没有新回复');
    }

    async function loop() {
      if (pollBusy || !state.enabled) return;
      if (!document.body) return;
      var now = Date.now();
      var due = (!state.lastThreads || now - state.lastThreads >= T.threadsMs) ||
        (!state.lastReplies || now - state.lastReplies >= T.repliesMs) ||
        (!state.lastFirst || now - state.lastFirst >= T.firstMs) ||
        (!state.lastFloor || now - state.lastFloor >= T.floorMs) ||
        (state.threadsHasMore && (!state.lastExtraThreads || now - state.lastExtraThreads >= T.extraMs)) ||
        (state.repliesHasMore && (!state.lastExtraReplies || now - state.lastExtraReplies >= T.extraMs));
      if (!due) return;
      if (!ensureIdentity()) return;
      pollBusy = true;
      try {
        if (!state.lastThreads || now - state.lastThreads >= T.threadsMs) {
          state.lastThreads = now;
          saveState();
          try { await pollThreads(); } catch (e) {
            state.lastThreads = now - T.threadsMs + 60000;
            saveState();
          }
          await sleep(350);
        }
        if (!state.lastReplies || now - state.lastReplies >= T.repliesMs) {
          state.lastReplies = now;
          saveState();
          try { await pollReplies(); } catch (e) {
            state.lastReplies = now - T.repliesMs + 60000;
            saveState();
          }
          await sleep(350);
        }
        if (!state.lastFirst || now - state.lastFirst >= T.firstMs) {
          state.lastFirst = now;
          saveState();
          try { await pollFirstPid(T.batchFirst); } catch (e) {
            state.lastFirst = now - T.firstMs + 60000;
            saveState();
          }
        }
        if (!state.lastFloor || now - state.lastFloor >= T.floorMs) {
          state.lastFloor = now;
          saveState();
          try { await pollFloors(false); } catch (e) {
            state.lastFloor = now - T.floorMs + 60000;
            saveState();
          }
          await sleep(350);
        }
        if (state.threadsHasMore && (!state.lastExtraThreads || now - state.lastExtraThreads >= T.extraMs)) {
          state.lastExtraThreads = now;
          saveState();
          try { await pollThreadsExtra(); } catch (e) {
            state.lastExtraThreads = now - T.extraMs + 60000;
            saveState();
          }
          await sleep(300);
        }
        if (state.repliesHasMore && (!state.lastExtraReplies || now - state.lastExtraReplies >= T.extraMs)) {
          state.lastExtraReplies = now;
          saveState();
          try { await pollRepliesExtra(); } catch (e) {
            state.lastExtraReplies = now - T.extraMs + 60000;
            saveState();
          }
        }
      } finally {
        if (hasUninitializedPosts()) {
          state.lastFloor = 0;
          saveState();
        }
        pollBusy = false;
        saveState();
      }
    }

    function start() {
      if (loopTimer) clearInterval(loopTimer);
      loopTimer = setInterval(function () { loop(); }, T.loopMs);
      setTimeout(function () { loop(); }, 2500);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) setTimeout(function () { loop(); }, 800);
      });
      updateUI();
    }

    notifyWatch = {
      toggle: toggle,
      checkNow: checkNow,
      updateUI: updateUI,
      start: start
    };
    start();
  })();

  /* ===================== 强制界面版本 ===================== */
  (function uiModeWatchIIFE() {
    'use strict';
    var KEY = 'klp_better_ui_mode';
    var GUARD_KEY = 'klp_better_ui_redirect';
    var HAS_GM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
    var LABELS = { auto: '跟随论坛', mobile: '强制手机版', desktop: '强制电脑版' };
    var state = loadState();
    var suppressUntil = 0;
    var checking = false;

    function loadState() {
      var v = null;
      try {
        v = HAS_GM ? GM_getValue(KEY, null) : localStorage.getItem(KEY);
        if (typeof v === 'string') {
          try { v = JSON.parse(v); } catch (e) { v = null; }
        }
      } catch (e) { v = null; }
      var mode = v && typeof v === 'object' ? v.mode : 'auto';
      if (mode !== 'auto' && mode !== 'mobile' && mode !== 'desktop') mode = 'auto';
      var anchor = v && typeof v === 'object' ? v.anchor : '';
      if (mode === 'auto') anchor = '';
      if (mode !== 'auto' && anchor !== 'mobile' && anchor !== 'desktop') anchor = mode;
      return { mode: mode, anchor: anchor };
    }

    function saveState() {
      try {
        if (HAS_GM) GM_setValue(KEY, state);
        else localStorage.setItem(KEY, JSON.stringify(state));
      } catch (e) {}
    }

    function labelOf(mode) {
      return '界面：' + (LABELS[mode] || LABELS.auto);
    }

    function detectUi() {
      try {
        var mobile = !!document.querySelector('.comiis_sidenv_box, .comiis_foot_memu, .comiis_bodybg, .comiis_leftnv0, .comiis_leftnv3');
        var desktop = !!document.querySelector('.klp-top, .klp-rail, .klp-main');
        if (mobile && !desktop) return 'mobile';
        if (desktop && !mobile) return 'desktop';
        if (document.body && document.body.classList.contains('comiis_bodybg')) return 'mobile';
        if (document.querySelector('.klp-top, .klp-rail')) return 'desktop';
        return '';
      } catch (e) {
        return '';
      }
    }

    function isGamePage() {
      return /klpbbs_game-play\.html/.test(location.pathname) ||
        /(?:^|[?&])id=klpbbs_game/.test(location.search);
    }

    function targetUrl(target) {
      try {
        var u = new URL(location.href);
        u.searchParams.set('mobile', target === 'mobile' ? '2' : 'no');
        return u.href;
      } catch (e) {
        return '';
      }
    }

    function resetGuard() {
      try { sessionStorage.removeItem(GUARD_KEY); } catch (e) {}
    }

    function guardNavigation() {
      try {
        var now = Date.now();
        var rec = null;
        try { rec = JSON.parse(sessionStorage.getItem(GUARD_KEY) || 'null'); } catch (e) { rec = null; }
        if (rec && now - rec.at < 60000) {
          rec.count = (rec.count || 1) + 1;
          if (rec.count > 3) return false;
        } else {
          rec = { at: now, count: 1 };
        }
        sessionStorage.setItem(GUARD_KEY, JSON.stringify(rec));
      } catch (e) {}
      return true;
    }

    function enforce() {
      if (state.mode === 'auto') return false;
      if (Date.now() < suppressUntil) return false;
      if (isGamePage()) return false;
      var ui = detectUi();
      if (!ui) return false;
      if (ui === state.mode) {
        resetGuard();
        return false;
      }
      var target = targetUrl(state.mode);
      if (!target || target === location.href) return false;
      if (!guardNavigation()) return false;
      location.replace(target);
      return true;
    }

    function cycle() {
      var ui = detectUi();
      if (state.mode === 'auto') {
        if (!ui) {
          try { toast('当前页面无法识别界面版本'); } catch (e) {}
          return;
        }
        state.anchor = ui;
        state.mode = ui;
      } else if (state.mode === state.anchor) {
        state.mode = state.anchor === 'mobile' ? 'desktop' : 'mobile';
      } else {
        state.mode = 'auto';
        state.anchor = '';
      }
      saveState();
      updateUI();
      suppressUntil = 0;
      resetGuard();
      try { toast(labelOf(state.mode), null, 1800); } catch (e) {}
      if (state.mode !== 'auto') enforce();
    }

    function onDocumentClick(e) {
      if (state.mode === 'auto') return;
      if (!e || !e.target || typeof e.target.closest !== 'function') return;
      var a = e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      var text = (a.textContent || '').replace(/\s+/g, '');
      var target = '';
      if (/mobile=no(?:&|$)/.test(href) && /访问电脑版/.test(text)) target = 'desktop';
      else if (/mobile=(?:yes|2)(?:&|$)/.test(href) && /手机版/.test(text)) target = 'mobile';
      if (!target || target === state.mode) return;
      state.mode = target;
      state.anchor = target;
      saveState();
      updateUI();
      suppressUntil = Date.now() + 2500;
      resetGuard();
      try { toast(labelOf(target), null, 1800); } catch (e) {}
    }

    function updateUI() {
      var labels = document.querySelectorAll('.klp-better-uimode-label');
      var text = labelOf(state.mode);
      for (var i = 0; i < labels.length; i++) labels[i].textContent = text;
    }

    function check() {
      if (checking) return;
      checking = true;
      try { enforce(); } catch (e) {}
      checking = false;
    }

    function start() {
      document.addEventListener('click', onDocumentClick, true);
      document.addEventListener('DOMContentLoaded', check);
      window.addEventListener('popstate', check);
      window.addEventListener('hashchange', check);
      ['pjax:end', 'pjax:complete', 'pjax:success'].forEach(function (name) {
        document.addEventListener(name, check, true);
      });
      setInterval(check, 800);
      updateUI();
      check();
    }

    uiModeWatch = {
      cycle: cycle,
      updateUI: updateUI
    };
    start();
  })();

  /* ===================== 页面监听 ===================== */
  function injectDomFeatures() {
    try { injectDrawerEntries(); } catch (e) {}
    try { injectDesktopEntries(); } catch (e) {}
    try { injectSheetEntry(); } catch (e) {}
    try { initEditorEnhance(); } catch (e) {}
  }

  var domTimer = 0;
  function scheduleDom() {
    clearTimeout(domTimer);
    domTimer = setTimeout(injectDomFeatures, 250);
  }

  function bootDom() {
    injectDomFeatures();
    if (window.MutationObserver) {
      new MutationObserver(scheduleDom).observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDom, { once: true });
  } else {
    bootDom();
  }

  /* ===================== 自动签到（整合自 自动签到.user.js，无面板） ===================== */
  (function autoSign() {
    // ============================ 用户配置 ============================
    var CONFIG = {
      SIGN_URL: 'https://klpbbs.com/k_misign-sign.html',
      HOME_URL: 'https://klpbbs.com/',
      FORMHASH_URLS: [
        'https://klpbbs.com/forum.php?mod=forumdisplay&fid=41&mobile=2',
        'https://klpbbs.com/'
      ],

      RUSH: {
        ENABLED: true,
        FROM: '23:59:50',
        TO: '23:59:59',
        EVERY_SEC: 1,
        IGNORE_ALREADY_SIGNED: true
      },
      SCHEDULE: ['00:00:00', '00:00:10'],
      MIDNIGHT_WINDOW_MIN: 720,
      LATE_SHOT_WINDOW_MIN: 5,
      RETRY_DELAYS_SEC: [5, 10],
      DRY_RUN: false,
      SKIP_IF_ALREADY_SIGNED: true,
      NOTIFY: true,
      POLL_MS: 5000,
      TIGHT_POLL_MS: 250,
      MAX_LOGS: 120
    };

    var LOG_PREFIX = '[Better KLPBBS 自动签到]';
    var STORE_PREFIX = 'klpbetter_autosign:';
    var GM_STATE_KEY = 'klpbetter_autosign_state';
    var GM_LOCK_KEY = 'klpbetter_autosign_lock';
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var hhmm = function (d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    var hhmmss = function (d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
    var dateKey = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

    function parseSlot(slot) {
      var p = String(slot).split(':').map(Number);
      return { h: p[0] || 0, m: p[1] || 0, s: p[2] || 0 };
    }

    var RUSH_SLOTS = (function () {
      var set = new Set();
      var r = CONFIG.RUSH;
      if (r && r.ENABLED) {
        var a = parseSlot(r.FROM), b = parseSlot(r.TO);
        var from = a.h * 3600 + a.m * 60 + a.s;
        var to = b.h * 3600 + b.m * 60 + b.s;
        var step = Math.max(1, Number(r.EVERY_SEC) || 5);
        for (var t = from; t <= to; t += step) {
          set.add(pad(Math.floor(t / 3600)) + ':' + pad(Math.floor((t % 3600) / 60)) + ':' + pad(t % 60));
        }
      }
      return set;
    })();
    var SLOTS = (function () {
      var out = Array.from(RUSH_SLOTS);
      for (var i = 0; i < CONFIG.SCHEDULE.length; i++) {
        if (out.indexOf(CONFIG.SCHEDULE[i]) < 0) out.push(CONFIG.SCHEDULE[i]);
      }
      return out;
    })();
    var isRushSlot = function (slot) { return RUSH_SLOTS.has(slot); };

    /* ----------------------------- 存储 ----------------------------- */
    var HAS_GM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
    var store = {
      get: function (key, def) {
        try {
          if (HAS_GM) {
            var v = GM_getValue(key, undefined);
            return v === undefined ? def : v;
          }
          var raw = localStorage.getItem(STORE_PREFIX + key);
          return raw === null ? def : JSON.parse(raw);
        } catch (e) {
          return def;
        }
      },
      set: function (key, val) {
        try {
          if (HAS_GM) GM_setValue(key, val);
          else localStorage.setItem(STORE_PREFIX + key, JSON.stringify(val));
        } catch (e) {}
      }
    };

    var state = Object.assign(
      {
        attempts: {},
        signedDate: null,
        logs: [],
        lastResult: null,
        dryRun: CONFIG.DRY_RUN
      },
      store.get(GM_STATE_KEY, {})
    );
    var save = function () { store.set(GM_STATE_KEY, state); };

    /* ----------------------------- 日志 ----------------------------- */
    function log(msg, kind) {
      var text = '[' + hhmmss(new Date()) + '] ' + msg;
      try { console.log(LOG_PREFIX, msg); } catch (e) {}
      state.logs.push({ t: Date.now(), msg: msg, kind: kind || 'info' });
      if (state.logs.length > CONFIG.MAX_LOGS) state.logs = state.logs.slice(-CONFIG.MAX_LOGS);
      save();
    }

    function notify(title, text) {
      if (!CONFIG.NOTIFY) return;
      try {
        if (typeof GM_notification === 'function') {
          GM_notification({ title: title, text: text, timeout: 8000 });
          return;
        }
        if (typeof Notification === 'function' && Notification.permission === 'granted') {
          new Notification(title, { body: text });
        }
      } catch (e) {}
    }

    /* --------------------------- HTTP 层 --------------------------- */
    var SAME_ORIGIN = (function () {
      try { return new URL(CONFIG.SIGN_URL).origin === location.origin; } catch (e) { return false; }
    })();

    function viaFetch(url) {
      return new Promise(function (resolve, reject) {
        if (typeof fetch !== 'function') return reject(new Error('环境不支持 fetch'));
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctl ? setTimeout(function () { ctl.abort(); }, 30000) : null;
        fetch(url, { method: 'GET', credentials: 'include', cache: 'no-store', signal: ctl ? ctl.signal : undefined })
          .then(function (r) {
            if (timer) clearTimeout(timer);
            return r.text().then(function (text) { resolve({ status: r.status, text: text, via: 'fetch' }); });
          })
          .catch(function (e) {
            if (timer) clearTimeout(timer);
            reject(new Error('fetch 失败：' + ((e && e.message) ? e.message : e)));
          });
      });
    }

    function viaGM(url) {
      return new Promise(function (resolve, reject) {
        if (typeof GM_xmlhttpRequest !== 'function') return reject(new Error('环境不支持 GM_xmlhttpRequest'));
        GM_xmlhttpRequest({
          method: 'GET',
          url: url,
          timeout: 30000,
          onload: function (res) { resolve({ status: res.status, text: res.responseText || '', via: 'GM_xhr' }); },
          onerror: function () { reject(new Error('网络错误（GM_xmlhttpRequest 失败）')); },
          ontimeout: function () { reject(new Error('请求超时')); }
        });
      });
    }

    function request(url) {
      if (SAME_ORIGIN) {
        return viaFetch(url).catch(function (e) {
          if (typeof GM_xmlhttpRequest === 'function') return viaGM(url);
          throw e;
        });
      }
      if (typeof GM_xmlhttpRequest === 'function') {
        return viaGM(url).catch(function () { return viaFetch(url); });
      }
      return viaFetch(url);
    }

    function verifySigned() {
      return request(CONFIG.SIGN_URL).then(function (res) {
        var t = String(res.text || '');
        var m = t.match(/class="[^"]*\bfont\b[^"]*"[^>]*>\s*([^<]{1,20})/);
        if (m) {
          var label = m[1].trim();
          if (label.indexOf('已签到') >= 0) return true;
          if (label.indexOf('签到') >= 0) return false;
        }
        return null;
      }).catch(function () { return null; });
    }

    /* --------------------------- formhash --------------------------- */
    var cachedFormhash = null;

    function formhashFromHtml(html) {
      if (!html) return null;
      var m = html.match(/k_misign-sign\.html\?[^"'<>\\]*?formhash=([0-9a-zA-Z]{8})/i);
      if (m) return m[1];
      m = html.match(/name=["']formhash["'][^>]*value=["']([0-9a-zA-Z]{8})["']/i);
      if (m) return m[1];
      m = html.match(/formhash\s*=\s*['"]([0-9a-zA-Z]{8})['"]/i);
      if (m) return m[1];
      m = html.match(/formhash=([0-9a-zA-Z]{8})/i);
      if (m) return m[1];
      return null;
    }

    function getFormhash(force) {
      if (force) cachedFormhash = null;
      if (cachedFormhash) return Promise.resolve(cachedFormhash);

      var a = document.querySelector('a.midaben_sign, a[href*="k_misign-sign.html"]');
      if (a && a.getAttribute('href')) {
        var fh = formhashFromHtml(a.getAttribute('href'));
        if (fh) { cachedFormhash = fh; return Promise.resolve(fh); }
      }
      var domFh = formhashFromHtml(document.documentElement.innerHTML);
      if (domFh) { cachedFormhash = domFh; return Promise.resolve(domFh); }

      log('当前页面没有 formhash，正在抓取版块页/首页…');
      var urls = CONFIG.FORMHASH_URLS && CONFIG.FORMHASH_URLS.length ? CONFIG.FORMHASH_URLS : [CONFIG.HOME_URL];
      var tryUrl = function (idx) {
        if (idx >= urls.length) {
          return Promise.reject(new Error('拿不到 formhash，可能未登录论坛'));
        }
        return request(urls[idx]).then(function (res) {
          var fh2 = formhashFromHtml(res.text);
          if (fh2) {
            cachedFormhash = fh2;
            return fh2;
          }
          return tryUrl(idx + 1);
        });
      };
      return tryUrl(0);
    }

    function looksLoggedOut() {
      try {
        if (document.querySelector('a[href*="action=logout"], #um .vwmy, .vwmy a')) return false;
        var user = document.querySelector('.comiis_sidenv_top .sidenv_user');
        if (user && user.getAttribute('href') && user.getAttribute('href').indexOf('action=login') < 0) return false;
        if (document.querySelector('.comiis_head .kmuser')) return false;
        return true;
      } catch (e) {
        return false;
      }
    }

    /* ------------------------ 返回内容判定 ------------------------ */
    function classify(body) {
      var t = String(body || '').replace(/\s+/g, ' ');
      var cdata = (t.match(/<!\[CDATA\[([\s\S]*?)\]\]>/) || [])[1];
      var s = (cdata || t).replace(/\s+/g, ' ').trim();
      var looksHtml = /<[a-z][^>]*>/i.test(s);
      var alreadyMsg = { ok: false, already: true, msg: '今天已经签到过了（服务器：' + s.slice(0, 20) + '）' };

      if (/midaben_signpanel|连续\s*\d+\s*天/.test(s)) return { ok: true, msg: '签到成功 🎉' };
      if (!looksHtml && /已签|签过|请勿重复|不能重复/.test(s)) return alreadyMsg;
      if (/签到成功|成功|恭喜|获得|奖励/.test(s)) return { ok: true, msg: '签到成功 🎉' };
      if (/已签|签过|请勿重复|不能重复/.test(s)) return alreadyMsg;
      if (/请先登录|需要登录|登录后|未登录|非法|抱歉|错误|失败|formhash/.test(s)) {
        return { ok: false, msg: '服务器拒绝（登录可能已过期，或 formhash 失效）' };
      }
      return { ok: false, unknown: true, msg: '返回内容无法识别，请查看原始片段' };
    }

    /* --------------------------- 发送签到 --------------------------- */
    function signOnce(label, forceFormhash) {
      if (state.dryRun) {
        log('【演练】本应请求：' + CONFIG.SIGN_URL + '?operation=qiandao&format=button&formhash=*** （' + label + '）');
        return Promise.resolve({ ok: true, dry: true, msg: '演练模式，未发送请求', time: Date.now() });
      }
      return getFormhash(!!forceFormhash).then(function (formhash) {
        var url = CONFIG.SIGN_URL + '?operation=qiandao&format=button&formhash=' + encodeURIComponent(formhash);
        return request(url).then(function (res) {
          var c = classify(res.text);
          var raw = String(res.text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
          var finish = function (final) {
            var result = Object.assign({}, final, {
              label: label,
              time: Date.now(),
              httpStatus: res.status,
              via: res.via,
              raw: raw
            });
            if (final.ok || final.already) {
              state.signedDate = dateKey(new Date());
              state.lastResult = result;
              save();
            }
            return result;
          };
          if (c.unknown) {
            return verifySigned().then(function (v) {
              if (v === true) c = { ok: true, msg: '响应内容陌生，但签到页显示已签到 → 判定成功' };
              else if (v === false) c = { ok: false, msg: '响应内容陌生，且签到页仍显示未签到' };
              return finish(c);
            });
          }
          return finish(c);
        });
      });
    }

    /* --------------------------- 跨标签锁 --------------------------- */
    function acquireLock(ttlMs) {
      var now = Date.now();
      try {
        if (HAS_GM) {
          var curGm = GM_getValue(GM_LOCK_KEY, null);
          if (curGm && now - curGm.t < ttlMs) return false;
          GM_setValue(GM_LOCK_KEY, { t: now });
          return true;
        }
        var cur = JSON.parse(localStorage.getItem(STORE_PREFIX + 'lock') || 'null');
        if (cur && now - cur.t < ttlMs) return false;
        localStorage.setItem(STORE_PREFIX + 'lock', JSON.stringify({ t: now }));
        return true;
      } catch (e) {
        return true;
      }
    }

    function releaseLock() {
      try {
        if (HAS_GM) {
          if (typeof GM_deleteValue === 'function') GM_deleteValue(GM_LOCK_KEY);
        } else {
          localStorage.removeItem(STORE_PREFIX + 'lock');
        }
      } catch (e) {}
    }

    /* ---------------------------- 执行一次 ---------------------------- */
    function diag(res) {
      if (!res) return '';
      var parts = [];
      if (res.httpStatus) parts.push('HTTP ' + res.httpStatus);
      if (res.via) parts.push(res.via);
      return parts.length ? '（' + parts.join(' / ') + '）' : '';
    }

    function settlePendingRetries() {
      var changed = false;
      var keys = Object.keys(state.attempts);
      for (var i = 0; i < keys.length; i++) {
        var r = state.attempts[keys[i]];
        if (r && r.done === false && r.result === 'failed') {
          r.done = true;
          r.result = 'settled';
          r.retryAfter = 0;
          changed = true;
        }
      }
      if (changed) save();
    }

    function runAttempt(slot) {
      if (!acquireLock(180000)) {
        log('另一个标签页正在签到，本次跳过（建议只留一个 klpbbs 标签）', 'warn');
        return Promise.resolve({ skipped: true });
      }
      log('⏰ 触发时间点 ' + slot + '，开始签到…', 'run');
      var res;
      var chain = signOnce(slot).then(function (r) { res = r; }).catch(function (e) {
        res = { ok: false, msg: (e && e.message) ? e.message : String(e) };
      });
      return chain.then(function () {
        var retryPlan = (slot === '00:00:00') ? CONFIG.RETRY_DELAYS_SEC : [];
        var retry = function (i) {
          if (res.ok || res.already || res.dry || i >= retryPlan.length) return Promise.resolve();
          var wait = retryPlan[i];
          log('↻ 失败：' + res.msg + diag(res) + ' → ' + wait + ' 秒后重试（第 ' + (i + 1) + ' 次，会重新取 formhash）', 'warn');
          if (res.raw) log('↩ 返回片段：' + res.raw, 'dim');
          return sleep(wait * 1000).then(function () {
            cachedFormhash = null;
            return signOnce(slot + ' 重试' + (i + 1), true);
          }).then(function (r) { res = r; }).catch(function (e) {
            res = { ok: false, msg: (e && e.message) ? e.message : String(e) };
          }).then(function () { return retry(i + 1); });
        };
        return retry(0);
      }).then(function () {
        if (res.dry) {
          log('【演练】' + slot + ' 流程走完（未真正签到）', 'dim');
        } else if (res.already) {
          if (isRushSlot(slot)) {
            log('· ' + slot + ' 仍是「已签」→ 新一天还没开放，继续试探', 'dim');
          } else {
            log('✅ ' + res.msg + '（无需重复签到）', 'ok');
            notify('KLPBBS 签到', '今天已经签到过了');
          }
        } else if (res.ok) {
          log(isRushSlot(slot) ? '🎯 抢跑成功（' + slot + '）：新的一天已经签到！' : '✅ ' + res.msg, 'ok');
          notify('KLPBBS 签到成功', '已连续签到，来源：' + slot);
        } else {
          log('❌ 签到失败：' + res.msg + diag(res), 'err');
          notify('KLPBBS 签到失败', res.msg);
        }
        if (res.raw) log('↩ 返回片段：' + res.raw, 'dim');
        if (res.ok || res.already) settlePendingRetries();
        releaseLock();
        return res;
      });
    }

    /* ---------------------------- 调度器 ---------------------------- */
    function atSlot(day, slot) {
      var p = parseSlot(slot);
      var t = new Date(day);
      t.setHours(p.h, p.m, p.s, 0);
      return t;
    }

    function midnightAfter(t) {
      var d = new Date(t);
      d.setHours(24, 0, 0, 0);
      return d.getTime();
    }

    function windowMinutesFor(slot, target) {
      if (slot === '00:00:00') return CONFIG.MIDNIGHT_WINDOW_MIN;
      if (target.getHours() === 23) {
        return Math.max(0.1, (midnightAfter(target) - target.getTime()) / 60000);
      }
      return CONFIG.LATE_SHOT_WINDOW_MIN;
    }

    function fmtWindow(min) {
      return min >= 1 ? Math.round(min) + ' 分钟' : Math.max(1, Math.round(min * 60)) + ' 秒';
    }

    function targetsFor(now) {
      return SLOTS.map(function (slot) {
        var target = atSlot(now, slot);
        return { slot: slot, target: target, windowMin: windowMinutesFor(slot, target) };
      });
    }

    function isNearMidnight(d) {
      var t = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
      var r = CONFIG.RUSH;
      if (r && r.ENABLED && r.FROM) {
        var a = parseSlot(r.FROM);
        var from = a.h * 3600 + a.m * 60 + a.s;
        if (t >= from) return true;
      } else if (d.getHours() === 23 && d.getMinutes() === 59 && d.getSeconds() >= 45) {
        return true;
      }
      if (d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() <= 20) return true;
      return false;
    }

    function nextFire(now) {
      var best = null;
      var consider = function (t) { if (t && (!best || t < best)) best = t; };

      var targets = targetsFor(now);
      for (var i = 0; i < targets.length; i++) {
        var rec = state.attempts[dateKey(targets[i].target) + '#' + targets[i].slot];
        if (rec && rec.retryAfter && rec.retryAfter > now.getTime()) consider(new Date(rec.retryAfter));
      }

      for (var offset = 0; offset <= 1; offset++) {
        var base = new Date(now);
        base.setDate(base.getDate() + offset);
        for (var j = 0; j < SLOTS.length; j++) {
          var t = atSlot(base, SLOTS[j]);
          if (t <= now) continue;
          var r2 = state.attempts[dateKey(t) + '#' + SLOTS[j]];
          if (r2 && r2.done && r2.result !== 'expired') continue;
          consider(t);
        }
      }
      return best;
    }

    function pruneAttempts() {
      var keys = Object.keys(state.attempts).sort(function (a, b) {
        return (state.attempts[a].t || 0) - (state.attempts[b].t || 0);
      });
      while (keys.length > 80) delete state.attempts[keys.shift()];
    }

    var busy = false;
    var LATE_RETRY_MIN = 15;
    var LATE_RETRY_MAX = 3;

    function tick() {
      var now = new Date();
      if (busy) return Promise.resolve();
      var targets = targetsFor(now);
      var chain = Promise.resolve();
      var handled = false;
      targets.forEach(function (item) {
        chain = chain.then(function () {
          if (busy || handled) return;
          var key = dateKey(item.target) + '#' + item.slot;
          var rec = state.attempts[key] || {};
          if (now < item.target) return;
          if (rec.retryAfter && now.getTime() < rec.retryAfter) return;
          if (rec.done && rec.result !== 'failed') return;

          if (now - item.target > item.windowMin * 60000) {
            state.attempts[key] = { done: true, result: 'expired', t: Date.now(), lateTries: rec.lateTries || 0 };
            pruneAttempts();
            save();
            log('⌛ ' + item.slot + ' 已超出补签窗口（' + fmtWindow(item.windowMin) + '），本次跳过', 'dim');
            return;
          }

          var skip = CONFIG.SKIP_IF_ALREADY_SIGNED &&
            !(isRushSlot(item.slot) && CONFIG.RUSH && CONFIG.RUSH.IGNORE_ALREADY_SIGNED);
          if (skip && state.signedDate === dateKey(item.target)) {
            state.attempts[key] = { done: true, result: 'already-signed', t: Date.now(), lateTries: rec.lateTries || 0 };
            pruneAttempts();
            save();
            log('⏭ ' + item.slot + '：' + dateKey(item.target) + ' 已签到，跳过', 'dim');
            return;
          }

          var lateTries = rec.lateTries || 0;
          handled = true;
          busy = true;
          state.attempts[key] = { done: true, result: 'running', t: Date.now(), lateTries: lateTries };
          save();

          return runAttempt(item.slot).then(function (res) {
            busy = false;
            var failed = !!res && res.ok === false && !res.already && !res.dry;
            if (failed && item.slot === '00:00:00' && !res.skipped && lateTries < LATE_RETRY_MAX &&
                now - item.target < item.windowMin * 60000) {
              state.attempts[key] = {
                done: false,
                result: 'failed',
                t: Date.now(),
                retryAfter: Date.now() + LATE_RETRY_MIN * 60000,
                lateTries: lateTries + 1
              };
              save();
              log('🕘 ' + LATE_RETRY_MIN + ' 分钟后会自动再试一次（0 点那次不能就这么错过）', 'warn');
            } else {
              state.attempts[key] = { done: true, result: failed ? 'failed' : 'finished', t: Date.now(), lateTries: lateTries };
              pruneAttempts();
              save();
            }
          }, function () {
            busy = false;
          });
        });
      });
      // 一次 tick 只处理一个到期时间点
      return chain;
    }

    function syncFromDom() {
      var a = document.querySelector('a.midaben_sign, .midaben_signpanel, #JD_sign');
      if (!a) return;
      var font = a.querySelector('.font');
      var txt = ((font ? font.textContent : a.textContent) || '').trim();
      if (/^已签到/.test(txt) && state.signedDate !== dateKey(new Date())) {
        state.signedDate = dateKey(new Date());
        save();
        log('从页面按钮状态同步：今天已签到', 'dim');
      }
    }

    function start() {
      syncFromDom();
      var r = CONFIG.RUSH;
      var rushInfo = (r && r.ENABLED) ? '抢跑 ' + r.FROM + '~' + r.TO + ' 每 ' + r.EVERY_SEC + 's 一发 + ' : '';
      log('脚本已启动 · ' + rushInfo + '正点 ' + CONFIG.SCHEDULE.join(' / ') + '（共 ' + SLOTS.length + ' 个时间点）· 模式=' + (state.dryRun ? '演练' : '正式'));
      if (state.dryRun) log('提示：现在是演练模式，到点不会真正签到', 'warn');
      if (looksLoggedOut()) log('⚠ 未检测到登录状态，请确认浏览器已登录 klpbbs.com', 'warn');
      var nf = nextFire(new Date());
      log('下一次触发：' + (nf ? nf.toLocaleString() : '（暂无待办，明天继续）'), 'dim');

      setInterval(function () { tick(); }, CONFIG.POLL_MS);
      setInterval(function () { if (isNearMidnight(new Date())) tick(); }, CONFIG.TIGHT_POLL_MS);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
      window.addEventListener('focus', function () { tick(); });
      tick();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  })();
})();
