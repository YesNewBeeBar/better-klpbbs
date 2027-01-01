// ==UserScript==
// @name         苦力怕论坛增强 (Better KLPBBS)
// @namespace    https://github.com/YesNewBeeBar/better-klpbbs
// @version      1.0.4
// @description  手机端苦力怕论坛增强：铁粒游乐场入口、自动签到、发帖/回帖高级工具栏、页面主题色、游乐场滚动修复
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

  /* ===================== 基础样式 ===================== */
  var BASE_CSS = [
    '.klp-better-ico{display:inline-flex;align-items:center;justify-content:center;line-height:1;font-style:normal}',
    '.klp-better-ico svg{width:26px;height:26px;display:block}',
    '.comiis_sidenv_box .sidenv_li li .klp-better-ico svg{width:21px;height:21px}',
    '.comiis_gobtn_box ul li span .klp-better-ico{width:100%;height:100%}',
    '.klp-better-accent-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',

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
  function toast(msg) {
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
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 1800);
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
    updateAccentLabels();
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

  /* ===================== 页面监听 ===================== */
  function injectDomFeatures() {
    try { injectDrawerEntries(); } catch (e) {}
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
