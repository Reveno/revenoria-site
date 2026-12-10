/* Клієнтські доповнення до сайту курсів:
 * - курс і семестр у рядку з датою
 * - блок «Здача роботи» з прив'язкою до Google Classroom
 * - посилання «Виконати в Пісочниці» на сторінках вебзавдань
 * - пісочниця: HTML/CSS/JS у браузері, Python, C, C++, C#, Java через Wandbox
 * Працює і при звичайному завантаженні, і при SPA-переходах Quartz (подія "nav").
 */
;(function () {
  "use strict"

  /* ------------------------------------------------------------------
   * НАЛАШТУВАННЯ GOOGLE CLASSROOM
   * url — адреса класу (https://classroom.google.com/c/XXXX), code — код курсу.
   * Поки url порожній, кнопка веде на загальний список класів.
   * Ключ — номер семестру за навчальним планом (3, 4 — другий курс і т. д.).
   * ------------------------------------------------------------------ */
  var CLASSROOM = {
    "computer-architecture": {
      3: { url: "", code: "", groups: "25 ОКС1, 25 ОКС2" },
      4: { url: "", code: "", groups: "25 ОКС1, 25 ОКС2" },
    },
    "computer-networks": {
      5: { url: "", code: "", groups: "ОКС, 3 курс" },
      6: { url: "", code: "", groups: "ОКС, 3 курс" },
    },
    "operating-systems": { 5: { url: "", code: "", groups: "24 ПР1, 24 ПР2" } },
    "web-programming": { 7: { url: "", code: "", groups: "ПР, 4 курс" } },
    "neural-networks": { 7: { url: "", code: "", groups: "ПР, 4 курс" } },
  }

  var COURSE_NAMES = {
    "computer-architecture": "Комп'ютерна схемотехніка та архітектура комп'ютерів",
    "computer-networks": "Комп'ютерні системи та мережі",
    "operating-systems": "Операційні системи",
    "web-programming": "Веб-програмування",
    "neural-networks": "Основи штучних нейронних мереж",
  }

  // Ті самі правила, що й у scripts/semesters.py (номери семестрів за навчальним планом)
  var SPLIT = {
    "computer-architecture": { lectures: [15, 3, 4], labs: [5, 3, 4], practicals: [3, 3, 4], assignments: [999, 3, 4] },
    "computer-networks": { lectures: [12, 5, 6], labs: [9, 5, 6], practicals: [9, 5, 6], classwork: [999, 5, 6] },
  }
  var SINGLE = { "operating-systems": 5, "web-programming": 7, "neural-networks": 7 }
  var KIND = { labs: "ЛР", practicals: "ПР", classwork: "ЗП", assignments: "Завдання", "self-study": "СР" }

  // Семестр навчального плану → «2 курс, 1-й семестр»
  function when(sem) { return Math.ceil(sem / 2) + " курс, " + (sem % 2 ? 1 : 2) + "-й семестр" }

  function slug() { return decodeURIComponent(document.body.getAttribute("data-slug") || "") }
  function root() {
    var b = document.body.getAttribute("data-basepath")
    return b ? b.replace(/\/$/, "") : ""
  }
  function pageInfo() {
    var m = slug().match(/^courses\/([^/]+)(?:\/([^/]+)(?:\/([^/]+))?)?/)
    if (!m) return null
    var course = m[1], folder = m[2], file = m[3], sem = null
    if (SINGLE[course]) sem = SINGLE[course]
    else if (SPLIT[course] && folder && file && SPLIT[course][folder]) {
      var r = SPLIT[course][folder]
      sem = (parseInt(file, 10) || 1) <= r[0] ? r[1] : r[2]
    }
    return { course: course, folder: folder, file: file, semester: sem }
  }

  function el(tag, attrs, html) {
    var e = document.createElement(tag)
    for (var k in attrs || {}) e.setAttribute(k, attrs[k])
    if (html != null) e.innerHTML = html
    return e
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
  function toast(msg) {
    var t = el("div", { class: "rv-toast", role: "status" }, esc(msg))
    document.body.appendChild(t)
    setTimeout(function () { t.remove() }, 2200)
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("Скопійовано") }, function () { toast(text) })
    } else toast(text)
  }

  /* ---------------- Курс і семестр у рядку з датою ---------------- */
  function semesterNote() {
    var info = pageInfo()
    var meta = document.querySelector(".page-header .content-meta")
    if (!info || !info.semester || !info.file || !meta || meta.querySelector(".rv-when")) return
    meta.appendChild(el("span", { class: "rv-when" }, when(info.semester)))
  }

  /* ---------------- «Виконати в Пісочниці» ---------------- */
  // Роботи веб-програмування, які повністю виконуються в браузері
  var SANDBOX_TASKS = { labs: [1, 2], practicals: [1, 7, 8] }

  function tryLink() {
    var info = pageInfo()
    if (!info || info.course !== "web-programming" || !info.file || !SANDBOX_TASKS[info.folder]) return
    if (SANDBOX_TASKS[info.folder].indexOf(parseInt(info.file, 10)) < 0) return
    var article = document.querySelector(".center article")
    if (!article || article.querySelector(".rv-try")) return
    var h1 = document.querySelector(".article-title")
    var url = root() + "/pisochnytsia?task=" + encodeURIComponent(info.folder + "/" + info.file) +
      "&title=" + encodeURIComponent(h1 ? h1.textContent.trim() : "")
    var p = el("p", { class: "rv-try" },
      '<a class="rv-btn primary" href="' + url + '">▶ Виконати в Пісочниці</a> ' +
      "&nbsp;код цієї роботи зберігається окремо у вашому браузері")
    article.insertBefore(p, article.firstChild)
  }

  /* ---------------- Здача роботи ---------------- */
  function submitPanel() {
    var info = pageInfo()
    if (!info || !info.file || !KIND[info.folder]) return
    var article = document.querySelector(".center article")
    if (!article || article.querySelector(".rv-submit")) return
    var cls = (CLASSROOM[info.course] || {})[info.semester] || {}
    var h1 = document.querySelector(".article-title")
    var title = h1 ? h1.textContent.trim() : document.title
    var num = parseInt(info.file, 10)
    var short = isNaN(num) ? title.slice(0, 30) : KIND[info.folder] + num
    var fileName = short + "_Прізвище_Група"

    var box = el("section", { class: "rv-submit rv-frame", "aria-label": "Здача роботи" },
      "<h3>Здача роботи</h3><ol>" +
      "<li>Оформіть звіт: мета, хід роботи зі скриншотами, висновки.</li>" +
      "<li>Назвіть файл <code>" + esc(fileName) + "</code>.</li>" +
      "<li>Прикріпіть його до завдання <b>" + esc(short) + "</b> у Google Classroom і натисніть «Здати».</li>" +
      "</ol>" +
      '<div class="rv-actions">' +
      '<a class="rv-btn primary" target="_blank" rel="noopener" href="' + esc(cls.url || "https://classroom.google.com/") + '">Відкрити Classroom</a>' +
      '<button class="rv-btn" type="button">Скопіювати назву файлу</button>' +
      "</div>" +
      '<div class="rv-submit-foot">' + esc(COURSE_NAMES[info.course] || "") +
      (info.semester ? " · " + when(info.semester) : "") +
      (cls.code ? " · код класу " + esc(cls.code) : "") + "</div>")
    box.querySelector("button").addEventListener("click", function () { copy(fileName) })
    article.appendChild(box)
  }

  /* ---------------- Сторінка «Здача робіт» ---------------- */
  function classesTable() {
    var host = document.getElementById("rv-classes")
    if (!host || host.dataset.ready) return
    host.dataset.ready = "1"
    var rows = []
    Object.keys(CLASSROOM).forEach(function (c) {
      Object.keys(CLASSROOM[c]).forEach(function (s) { rows.push({ c: c, s: +s, v: CLASSROOM[c][s] }) })
    })
    rows.sort(function (a, b) { return a.s - b.s })
    host.className = "rv-classes"
    host.innerHTML = rows.map(function (r) {
      return '<div class="rv-class"><div class="rv-class-sem">' + when(r.s).replace(", ", "<br>") + "</div>" +
        '<div class="rv-class-name">' + COURSE_NAMES[r.c] + "<small>" + esc(r.v.groups || "") + "</small></div>" +
        '<div class="rv-class-code">' +
        (r.v.url ? '<a class="rv-btn small primary" target="_blank" rel="noopener" href="' + esc(r.v.url) + '">Відкрити клас</a>' : "посилання буде додано") +
        (r.v.code ? "<br>код: <code>" + esc(r.v.code) + "</code>" : "") +
        "</div></div>"
    }).join("")
  }

  /* ==================================================================
   * ПІСОЧНИЦЯ
   * Веб (HTML/CSS/JS) виконується в браузері.
   * Python, C, C++, C#, Java компілюються сервісом Wandbox (wandbox.org).
   * Редактор — CodeMirror 5 з jsDelivr; без нього лишається звичайне поле.
   * ================================================================== */
  var CM = "https://cdn.jsdelivr.net/npm/codemirror@5.65.18/"
  var CM_FILES = [
    "mode/xml/xml.min.js", "mode/javascript/javascript.min.js", "mode/css/css.min.js",
    "mode/htmlmixed/htmlmixed.min.js", "mode/python/python.min.js", "mode/clike/clike.min.js",
    "addon/edit/closetag.min.js", "addon/edit/closebrackets.min.js", "addon/edit/matchbrackets.min.js",
    "addon/comment/comment.min.js",
  ]
  var EMMET = "https://cdn.jsdelivr.net/npm/@emmetio/codemirror-plugin@1.2.4/dist/browser.min.js"
  var cmPromise = null

  function loadScript(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement("script")
      s.src = src; s.onload = ok; s.onerror = fail
      document.head.appendChild(s)
    })
  }
  function loadEditor() {
    if (window.CodeMirror && window.CodeMirror.modes.clike) return Promise.resolve(window.CodeMirror)
    if (cmPromise) return cmPromise
    if (!document.querySelector('link[href="' + CM + 'lib/codemirror.css"]')) document.head.appendChild(el("link", { rel: "stylesheet", href: CM + "lib/codemirror.css" }))
    cmPromise = loadScript(CM + "lib/codemirror.min.js")
      .then(function () { return Promise.all(CM_FILES.slice(0, 3).map(function (f) { return loadScript(CM + f) })) })
      .then(function () { return Promise.all(CM_FILES.slice(3).map(function (f) { return loadScript(CM + f) })) })
      .then(function () { return loadScript(EMMET).catch(function () {}) })
      .then(function () { return window.CodeMirror })
      .catch(function () { cmPromise = null; return null })
    return cmPromise
  }

  var LANGS = {
    web: { name: "HTML, CSS, JavaScript", web: true },
    python: { name: "Python", mode: "python", compiler: "cpython-3.12.16", file: "main.py",
      code: 'name = input("Як вас звати? ")\nprint(f"Привіт, {name}!")\n\nfor i in range(1, 4):\n    print(i, "×", i, "=", i * i)\n',
      stdin: "Олена" },
    c: { name: "C", mode: "text/x-csrc", compiler: "gcc-13.2.0-c", file: "main.c",
      code: '#include <stdio.h>\n\nint main(void) {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("Сума: %d\\n", a + b);\n    return 0;\n}\n',
      stdin: "2 3" },
    cpp: { name: "C++", mode: "text/x-c++src", compiler: "gcc-13.2.0", file: "main.cpp",
      code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    getline(cin, name);\n    cout << "Привіт, " << name << "!" << endl;\n    return 0;\n}\n',
      stdin: "Олена" },
    csharp: { name: "C#", mode: "text/x-csharp", compiler: "mono-6.12.0.199", file: "Program.cs",
      code: 'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        string name = Console.ReadLine();\n        Console.WriteLine($"Привіт, {name}!");\n    }\n}\n',
      stdin: "Олена" },
    java: { name: "Java", mode: "text/x-java", compiler: "openjdk-jdk-21+35", file: "Main.java",
      code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String name = in.nextLine();\n        System.out.println("Привіт, " + name + "!");\n    }\n}\n',
      stdin: "Олена" },
  }
  var WEB_MODES = { html: "htmlmixed", css: "css", js: "javascript" }

  function buildDoc(html, css, js) {
    var bridge =
      "<script>(function(){var send=function(t,a){try{parent.postMessage({rv:1,t:t,a:[].map.call(a,function(x){" +
      "try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')}catch(e){}};" +
      "['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){send(k,arguments);o.apply(console,arguments)}});" +
      "window.onerror=function(m,s,l){send('error',[m+' (рядок '+l+')'])}})()<\/script>"
    html = html
      .replace(/<link[^>]+href=["']?\.?\/?style\.css["']?[^>]*>/gi, "")
      .replace(/<script[^>]+src=["']?\.?\/?script\.js["']?[^>]*>\s*<\/script>/gi, "")
    if (/<html[\s>]/i.test(html) && /<head[\s>]/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, function (m) { return m + bridge + "<style>" + css + "</style>" })
      return /<\/body>/i.test(html)
        ? html.replace(/<\/body>/i, function () { return "<script>" + js + "<\/script></body>" })
        : html + "<script>" + js + "<\/script>"
    }
    return "<!doctype html><html lang=uk><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>" +
      bridge + "<style>" + css + "</style></head><body>" + html + "<script>" + js + "<\/script></body></html>"
  }
  function webFile(st) {
    return "<!DOCTYPE html>\n<html lang=\"uk\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>Моя сторінка</title>\n  <style>\n" +
      st.css + "\n  </style>\n</head>\n<body>\n" + st.html + "\n  <script>\n" + st.js + "\n  <\/script>\n</body>\n</html>\n"
  }
  function download(name, text) {
    var a = el("a", { download: name, href: URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })) })
    document.body.appendChild(a)
    a.click()
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500)
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null")
      localStorage.setItem(key, JSON.stringify(val))
    } catch (e) { return null }
  }

  /* opts: { web: {html, css, js}, key, lang, langs: true|false } */
  function mountPlayground(host, opts) {
    if (host.dataset.ready) return
    host.dataset.ready = "1"
    var key = opts.key || null
    var saved = (key && store(key)) || {}
    var lang = saved.lang || opts.lang || "web"
    var files = {
      web: saved.web || { html: (opts.web && opts.web.html) || "", css: (opts.web && opts.web.css) || "", js: (opts.web && opts.web.js) || "" },
    }
    Object.keys(LANGS).forEach(function (l) {
      if (l !== "web") files[l] = (saved[l]) || { code: LANGS[l].code, stdin: LANGS[l].stdin }
    })
    var tab = files.web.html || (!files.web.css && !files.web.js) ? "html" : files.web.js ? "js" : "css"

    host.classList.add("rv-play")
    host.innerHTML =
      '<div class="rv-play-bar"><div class="rv-play-left">' +
      (opts.langs !== false
        ? '<select aria-label="Мова">' + Object.keys(LANGS).map(function (l) { return '<option value="' + l + '">' + LANGS[l].name + "</option>" }).join("") + "</select>"
        : "") +
      '<button class="rv-play-tab" data-k="html">index.html</button>' +
      '<button class="rv-play-tab" data-k="css">style.css</button>' +
      '<button class="rv-play-tab" data-k="js">script.js</button>' +
      '</div><div class="rv-play-actions">' +
      '<button class="rv-btn small primary" data-act="run" title="Ctrl + Enter">▶ Запустити</button>' +
      '<button class="rv-btn small" data-act="full">На весь екран</button>' +
      '<button class="rv-btn small" data-act="dl">Завантажити</button>' +
      "</div></div>" +
      '<div class="rv-play-grid"><div class="rv-play-editor"><textarea spellcheck="false" aria-label="Код"></textarea></div>' +
      '<div class="rv-play-out">' +
      '<iframe title="Результат" sandbox="allow-scripts allow-modals allow-forms"></iframe>' +
      '<div class="rv-play-stdin"><div class="rv-play-label">Вхідні дані (stdin)</div><textarea spellcheck="false" aria-label="Вхідні дані"></textarea></div>' +
      '<div class="rv-play-console"><div class="rv-play-label">Вивід</div><pre aria-live="polite"></pre></div>' +
      "</div></div>" +
      '<div class="rv-play-status"><span data-status></span><span data-hint></span></div>'

    var sel = host.querySelector("select")
    var ta = host.querySelector(".rv-play-editor textarea")
    var stdinBox = host.querySelector(".rv-play-stdin")
    var stdin = stdinBox.querySelector("textarea")
    var frame = host.querySelector("iframe")
    var outBox = host.querySelector(".rv-play-out")
    var out = host.querySelector(".rv-play-console pre")
    var tabs = host.querySelectorAll(".rv-play-tab")
    var statusEl = host.querySelector("[data-status]")
    var hintEl = host.querySelector("[data-hint]")
    var cm = null, docs = {}, timer = null, running = false

    function cur() { return cm ? cm.getValue() : ta.value }
    function docKey() { return lang === "web" ? "web:" + tab : lang }
    function pull() {
      if (lang === "web") files.web[tab] = cur()
      else { files[lang].code = cur(); files[lang].stdin = stdin.value }
    }
    function save() {
      pull()
      if (!key) return
      var o = { lang: lang }
      Object.keys(files).forEach(function (k) { o[k] = files[k] })
      store(key, o)
    }
    function textFor(k) { return k.indexOf("web:") === 0 ? files.web[k.slice(4)] : files[k].code }
    function modeFor(k) { return k.indexOf("web:") === 0 ? WEB_MODES[k.slice(4)] : LANGS[k].mode }
    function show() {
      var k = docKey()
      if (cm) {
        if (!docs[k]) docs[k] = window.CodeMirror.Doc(textFor(k), modeFor(k))
        cm.swapDoc(docs[k])
        cm.setOption("indentUnit", lang === "web" ? 2 : 4)
        cm.setOption("tabSize", lang === "web" ? 2 : 4)
      } else ta.value = textFor(k)
    }
    function layout() {
      var web = lang === "web"
      if (sel) sel.value = lang
      tabs.forEach(function (t) {
        t.hidden = !web
        t.setAttribute("aria-selected", t.dataset.k === tab ? "true" : "false")
      })
      frame.hidden = !web
      stdinBox.hidden = web
      outBox.classList.toggle("is-console", !web)
      if (!web) stdin.value = files[lang].stdin || ""
      hintEl.innerHTML = web
        ? "Tab — Emmet (напр. ul>li*3) · Ctrl+Enter — запуск"
        : "Код компілюється на сервері <a href=\"https://wandbox.org/\" target=\"_blank\" rel=\"noopener\">Wandbox</a> · Ctrl+Enter — запуск"
      show()
    }
    function print(text, cls) {
      var line = el("div", cls ? { class: cls } : {})
      line.textContent = text
      out.appendChild(line)
      out.scrollTop = out.scrollHeight
    }
    function runWeb() {
      out.textContent = ""
      frame.srcdoc = buildDoc(files.web.html, files.web.css, files.web.js)
    }
    function runRemote() {
      if (running) return
      running = true
      out.textContent = ""
      print("Компіляція й запуск…", "c-info")
      var L = LANGS[lang]
      fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: files[lang].code, compiler: L.compiler, stdin: files[lang].stdin || "", save: false }),
      }).then(function (r) { return r.json() }).then(function (d) {
        out.textContent = ""
        var err = (d.compiler_error || "") + (d.program_error || "")
        if (d.program_output) print(d.program_output.replace(/\n$/, ""))
        if (err) print(err.replace(/\n$/, ""), "c-error")
        print("— завершено, код виходу " + (d.status || (d.signal ? d.signal : "0")), "c-info")
      }).catch(function () {
        out.textContent = ""
        print("Не вдалося з'єднатися з Wandbox. Перевірте інтернет і спробуйте ще раз.", "c-error")
      }).then(function () { running = false })
    }
    function run() {
      save()
      if (lang === "web") runWeb()
      else runRemote()
    }
    function changed() {
      save()
      statusEl.textContent = key ? "Збережено в цьому браузері" : ""
      if (lang === "web") { clearTimeout(timer); timer = setTimeout(runWeb, 700) }
    }
    function onMsg(e) {
      if (e.source !== frame.contentWindow || !e.data || !e.data.rv) return
      print((e.data.t === "log" ? "› " : e.data.t + ": ") + e.data.a, e.data.t === "error" ? "c-error" : "")
    }
    function onKey(e) { if (e.key === "Escape" && host.classList.contains("rv-play-full")) toggleFull() }
    function toggleFull() {
      var on = host.classList.toggle("rv-play-full")
      document.documentElement.classList.toggle("rv-noscroll", on)
      host.querySelector('[data-act="full"]').textContent = on ? "Згорнути" : "На весь екран"
      if (cm) setTimeout(function () { cm.refresh() }, 30)
    }
    window.addEventListener("message", onMsg)
    document.addEventListener("keydown", onKey)
    if (window.addCleanup) window.addCleanup(function () {
      window.removeEventListener("message", onMsg)
      document.removeEventListener("keydown", onKey)
      document.documentElement.classList.remove("rv-noscroll")
    })

    if (sel) sel.addEventListener("change", function () { pull(); lang = sel.value; layout(); save(); if (lang === "web") runWeb(); else out.textContent = "" })
    tabs.forEach(function (t) { t.addEventListener("click", function () { pull(); tab = t.dataset.k; layout() }) })
    ta.addEventListener("input", changed)
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run() }
      else if (e.key === "Tab") {
        e.preventDefault()
        var s = ta.selectionStart
        ta.value = ta.value.slice(0, s) + "    ".slice(lang === "web" ? 2 : 0) + ta.value.slice(ta.selectionEnd)
        ta.selectionStart = ta.selectionEnd = s + (lang === "web" ? 2 : 4)
      }
    })
    stdin.addEventListener("input", changed)
    host.querySelector('[data-act="run"]').addEventListener("click", run)
    host.querySelector('[data-act="full"]').addEventListener("click", toggleFull)
    host.querySelector('[data-act="dl"]').addEventListener("click", function () {
      save()
      if (lang === "web") download("index.html", webFile(files.web))
      else download(LANGS[lang].file, files[lang].code)
    })

    layout()
    if (lang === "web") runWeb()

    loadEditor().then(function (CMr) {
      if (!CMr || !host.isConnected) return
      pull()
      var dark = document.documentElement.getAttribute("saved-theme") === "dark"
      if (dark) host.classList.add("rv-cm-dark")
      var emmet = !!CMr.commands.emmetExpandAbbreviation
      var wrap = host.querySelector(".rv-play-editor")
      cm = CMr(function (node) { wrap.replaceChild(node, ta) }, {
        lineNumbers: true, lineWrapping: true, autoCloseTags: true, autoCloseBrackets: true, matchBrackets: true,
        extraKeys: {
          "Ctrl-Enter": run, "Cmd-Enter": run, "Ctrl-/": "toggleComment", "Cmd-/": "toggleComment",
          Tab: function (c) {
            if (c.somethingSelected()) return c.execCommand("indentMore")
            if (emmet && lang === "web" && tab !== "js") {
              var r = CMr.commands.emmetExpandAbbreviation(c)
              if (r !== CMr.Pass) return r
            }
            c.execCommand("insertSoftTab")
          },
          "Shift-Tab": "indentLess",
        },
      })
      cm.on("change", changed)
      show()
    })
  }

  var WEB_START = {
    html: "<h1>Привіт, ОККТ!</h1>\n<p>Змініть цей код — результат оновиться праворуч.</p>\n<button id=\"btn\">Натисни мене</button>\n",
    css: "body {\n  font-family: system-ui, sans-serif;\n  margin: 2rem;\n}\nbutton {\n  padding: 8px 14px;\n  cursor: pointer;\n}\n",
    js: "let clicks = 0;\ndocument.getElementById('btn').addEventListener('click', () => {\n  clicks++;\n  console.log('Кліків:', clicks);\n});\n",
  }

  function playgroundPage() {
    var host = document.getElementById("rv-playground")
    if (!host || host.dataset.ready) return
    var q = new URLSearchParams(location.search)
    var task = q.get("task")
    if (task && /^[\w\/-]+$/.test(task)) {
      var note = el("p", { class: "rv-try" })
      note.innerHTML = "Робота: <b></b> · <a href=\"" + root() + "/courses/web-programming/" + task + "\">повернутися до завдання</a>"
      note.querySelector("b").textContent = q.get("title") || task
      host.parentNode.insertBefore(note, host)
      mountPlayground(host, { web: { html: "", css: "", js: "" }, key: "rv-play2:task:" + task, lang: "web" })
      return
    }
    mountPlayground(host, { web: WEB_START, key: "rv-play2:main", lang: "web" })
  }

  /* ---------------- Приклади коду у вебкурсі: «Спробувати» ---------------- */
  var LANG_OF = { html: "html", xml: "html", css: "css", js: "js", javascript: "js" }
  function codeText(pre) {
    var code = pre.querySelector("code") || pre
    var lines = code.querySelectorAll("[data-line]")
    return lines.length ? [].map.call(lines, function (l) { return l.textContent }).join("\n") : code.textContent
  }
  function codeTools() {
    var info = pageInfo()
    if (slug() !== "pisochnytsia" && (!info || info.course !== "web-programming")) return
    document.querySelectorAll("article pre").forEach(function (pre) {
      if (pre.dataset.rvTools) return
      var c = pre.querySelector("code")
      var raw = pre.getAttribute("data-language") || (c && c.getAttribute("data-language")) || ""
      var k = LANG_OF[raw.toLowerCase()]
      if (!k) return
      pre.dataset.rvTools = "1"
      var anchor = pre.closest("figure") || pre
      var bar = el("div", { class: "rv-code-tools" }, '<button class="rv-btn small" type="button">▶ Спробувати</button>')
      var web = { html: "", css: "", js: "" }
      web[k] = codeText(pre)
      bar.querySelector("button").addEventListener("click", function () {
        var next = bar.nextElementSibling
        if (next && next.classList.contains("rv-play")) { next.remove(); return }
        var host = el("div")
        bar.after(host)
        mountPlayground(host, { web: web, langs: false })
      })
      anchor.after(bar)
    })
  }

  /* ---------------- Ресурси: повні адреси й кнопки копіювання ---------------- */
  function assetsPage() {
    document.querySelectorAll(".rv-asset").forEach(function (box) {
      if (box.dataset.ready) return
      box.dataset.ready = "1"
      var url = box.dataset.url || (location.origin + root() + "/" + box.dataset.path)
      var img = box.querySelector("img")
      var row = el("div", { class: "rv-asset-url" })
      var input = el("input", { type: "text", readonly: "", "aria-label": "Адреса файлу" })
      input.value = url
      input.addEventListener("focus", function () { input.select() })
      row.appendChild(input)
      var b1 = el("button", { type: "button", title: "Скопіювати адресу" }, "URL")
      b1.addEventListener("click", function () { copy(url) })
      row.appendChild(b1)
      if (img) {
        var b2 = el("button", { type: "button", title: "Скопіювати тег img" }, "&lt;img&gt;")
        b2.addEventListener("click", function () { copy('<img src="' + url + '" alt="' + (img.getAttribute("alt") || "") + '">') })
        row.appendChild(b2)
      } else {
        row.appendChild(el("a", { class: "rv-asset-dl", href: url, download: "", title: "Завантажити" }, "↓"))
      }
      box.querySelector(".rv-asset-info").appendChild(row)
    })
  }

  /* Прибрати дубль заголовка (# Назва в markdown повторює заголовок сторінки) і «Home» */
  function tidy() {
    var t = document.querySelector(".article-title")
    var first = document.querySelector(".center article h1")
    var norm = function (s) { return s.replace(/[’']/g, "'").trim() }
    if (t && first && norm(first.textContent) === norm(t.textContent)) first.remove()
    document.querySelectorAll(".breadcrumb-element a").forEach(function (a) {
      if (a.textContent.trim() === "Home") a.textContent = "Головна"
    })
  }


  /* ---------- Вибір кольорової теми ---------- */
  function themePicker() {
    var cur = document.documentElement.getAttribute("data-rv-theme") || "college"
    document.querySelectorAll(".rv-theme-menu button").forEach(function (b) {
      b.classList.toggle("is-on", b.dataset.theme === cur)
      if (b.dataset.rvBound) return
      b.dataset.rvBound = "1"
      b.addEventListener("click", function () {
        document.documentElement.setAttribute("data-rv-theme", b.dataset.theme)
        try { localStorage.setItem("rv-theme", b.dataset.theme) } catch (e) {}
        var d = b.closest("details")
        if (d) d.open = false
        themePicker()
      })
    })
  }

  /* ---------- «Про курс» у правій панелі ---------- */
  var FOLDERS = { lectures: "Лекції", labs: "Лабораторні", practicals: "Практичні", classwork: "Заняття", assignments: "Завдання", glossary: "Глосарій" }
  var HAS = {
    "computer-architecture": ["lectures", "labs", "practicals", "assignments"],
    "computer-networks": ["lectures", "labs", "practicals", "classwork", "glossary"],
    "neural-networks": ["lectures", "labs", "practicals", "glossary"],
    "operating-systems": ["lectures", "labs", "practicals", "classwork"],
    "web-programming": ["lectures", "labs", "practicals", "glossary"],
  }
  function courseInfo() {
    var info = pageInfo()
    var right = document.querySelector(".right.sidebar")
    if (!info || !COURSE_NAMES[info.course] || !right || right.querySelector(".rv-info")) return
    var sems = []
    if (SINGLE[info.course]) sems = [SINGLE[info.course]]
    else if (SPLIT[info.course]) sems = [SPLIT[info.course].lectures[1], SPLIT[info.course].lectures[2]]
    var when2 = sems.length === 2 ? Math.ceil(sems[0] / 2) + " курс, 1–2 семестри" : sems.length ? when(sems[0]) : ""
    var base = root() + "/courses/" + info.course + "/"
    var have = {}
    ;(HAS[info.course] || []).forEach(function (k) { have[k] = 1 })
    var links = Object.keys(FOLDERS).filter(function (k) { return have[k] })
      .map(function (k) { return '<a href="' + base + k + '/">' + FOLDERS[k] + "</a>" }).join(" ")
    var cls = (CLASSROOM[info.course] || {})[info.semester || sems[0]] || {}
    var box = el("section", { class: "rv-info", "aria-label": "Про курс" },
      "<h3>Про курс</h3><dl>" +
      "<dt>Дисципліна</dt><dd>" + esc(COURSE_NAMES[info.course]) + "</dd>" +
      (when2 ? "<dt>Коли викладається</dt><dd>" + when2 + "</dd>" : "") +
      (links ? "<dt>Матеріали</dt><dd>" + links + "</dd>" : "") +
      "<dt>Здача робіт</dt><dd><a href=\"" + esc(cls.url || root() + "/zdacha-robit") + "\">Google Classroom</a></dd>" +
      "<dt>Бібліотека</dt><dd><a href=\"" + root() + "/biblioteka\">Підручники до курсу</a></dd>" +
      "</dl>")
    right.insertBefore(box, right.firstChild)
  }

  /* ---------- Бібліотека: картки з обкладинками й фільтри ---------- */
  var SUBJECTS = {
    web: ["Веб", "#1b5fa8"], os: ["ОС", "#7a3e9d"], net: ["Мережі", "#0f7f8c"], arch: ["Архітектура", "#b0532a"],
    nn: ["Нейромережі", "#2e7d4f"], python: ["Python", "#3d5a99"], git: ["Git", "#c0392b"], general: ["Загальне", "#5b6472"],
  }
  var LANGS_UI = { all: "Усі мови", uk: "Українською", en: "English" }
  var KINDS_UI = { all: "Усе", book: "Книги", pdf: "Є PDF", course: "Курси", own: "Від викладача" }

  function cover(b) {
    if (b.cover) {
      return '<div class="rv-cover rv-cover-real"><img src="' + root() + "/static/biblioteka/covers/" + esc(b.cover) +
        '" alt="Обкладинка: ' + esc(b.title) + '" loading="lazy" width="160" height="220"></div>'
    }
    var subj = SUBJECTS[b.subjects[0]] || SUBJECTS.general
    var words = b.title.replace(/[^\p{L}\p{N} ]/gu, "").split(" ").filter(Boolean)
    var mono = (words[0] ? words[0][0] : "") + (words[1] ? words[1][0] : "")
    return '<div class="rv-cover" style="--c:' + subj[1] + '" aria-hidden="true">' +
      '<span class="rv-cover-lang">' + (b.lang === "uk" ? "UA" : "EN") + "</span>" +
      '<span class="rv-cover-mono">' + esc(mono.toUpperCase()) + "</span>" +
      '<span class="rv-cover-title">' + esc(b.title) + "</span>" +
      '<span class="rv-cover-author">' + esc(b.author) + "</span></div>"
  }

  function library() {
    var host = document.getElementById("rv-library")
    if (!host || host.dataset.ready) return
    host.dataset.ready = "1"
    fetch(root() + "/static/biblioteka/books.json").then(function (r) { return r.json() }).then(function (books) {
      var st = { q: "", lang: "all", subj: "all", kind: "all" }
      var used = {}
      books.forEach(function (b) { b.subjects.forEach(function (x) { used[x] = 1 }) })
      function chips(name, map) {
        return '<div class="rv-chips" role="group" data-f="' + name + '">' + Object.keys(map).map(function (k) {
          return '<button type="button" data-v="' + k + '">' + map[k] + "</button>"
        }).join("") + "</div>"
      }
      var subjMap = { all: "Усі предмети" }
      Object.keys(SUBJECTS).forEach(function (k) { if (used[k]) subjMap[k] = SUBJECTS[k][0] })
      host.innerHTML =
        '<div class="rv-lib-tools">' +
        '<input type="search" placeholder="Пошук: назва, автор, тема…" aria-label="Пошук у бібліотеці">' +
        chips("lang", LANGS_UI) + chips("subj", subjMap) + chips("kind", KINDS_UI) +
        '</div><p class="rv-lib-count" aria-live="polite"></p><div class="rv-books"></div>'
      var grid = host.querySelector(".rv-books")
      var count = host.querySelector(".rv-lib-count")
      function match(b) {
        if (st.lang !== "all" && b.lang !== st.lang) return false
        if (st.subj !== "all" && b.subjects.indexOf(st.subj) < 0) return false
        if (st.kind === "pdf" && !b.pdf) return false
        if (st.kind === "course" && b.kind !== "course") return false
        if (st.kind === "book" && b.kind === "course") return false
        if (st.kind === "own" && !b.own) return false
        if (st.q) {
          var t = (b.title + " " + b.author + " " + (b.about || "") + " " + b.subjects.map(function (x) { return (SUBJECTS[x] || [""])[0] }).join(" ")).toLowerCase()
          if (t.indexOf(st.q) < 0) return false
        }
        return true
      }
      function render() {
        host.querySelectorAll(".rv-chips").forEach(function (g) {
          g.querySelectorAll("button").forEach(function (btn) { btn.setAttribute("aria-pressed", st[g.dataset.f] === btn.dataset.v ? "true" : "false") })
        })
        var list = books.filter(match)
        count.textContent = list.length ? "Знайдено: " + list.length : "Нічого не знайдено — спробуйте змінити фільтри."
        grid.innerHTML = list.map(function (b) {
          var tags = b.subjects.map(function (x) { return '<span class="rv-tag">' + (SUBJECTS[x] || [x])[0] + "</span>" }).join("")
          return '<article class="rv-book">' +
            '<a class="rv-book-cover" href="' + esc(b.url) + '" target="_blank" rel="noopener">' + cover(b) + "</a>" +
            '<div class="rv-book-body">' +
            '<h3><a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.title) + "</a></h3>" +
            '<div class="rv-book-by">' + esc(b.author) + "</div>" +
            (b.about ? '<p class="rv-book-about">' + esc(b.about) + "</p>" : "") +
            '<div class="rv-book-tags">' + tags + (b.kind === "course" ? '<span class="rv-tag">Курс</span>' : "") +
            (b.own ? '<span class="rv-tag">Від викладача</span>' : "") + "</div>" +
            '<div class="rv-book-foot"><span class="rv-book-lic">' + esc(b.license || "") + "</span>" +
            '<span class="rv-book-acts">' +
            '<a class="rv-btn small" href="' + esc(b.url) + '" target="_blank" rel="noopener">' + (b.kind === "course" ? "Відкрити" : "Читати") + "</a>" +
            (b.pdf ? '<a class="rv-btn small primary" href="' + esc(b.pdf) + '" target="_blank" rel="noopener">PDF</a>' : "") +
            "</span></div></div></article>"
        }).join("")
      }
      host.querySelector("input").addEventListener("input", function (e) { st.q = e.target.value.trim().toLowerCase(); render() })
      host.querySelectorAll(".rv-chips").forEach(function (g) {
        g.addEventListener("click", function (e) {
          var btn = e.target.closest("button")
          if (!btn) return
          st[g.dataset.f] = btn.dataset.v
          render()
        })
      })
      render()
    }).catch(function () { host.textContent = "Не вдалося завантажити список книг." })
  }

  /* ---------- Бібліотека: список статей ---------- */
  function articles() {
    var host = document.getElementById("rv-articles")
    if (!host || host.dataset.ready) return
    host.dataset.ready = "1"
    fetch(root() + "/static/biblioteka/articles.json").then(function (r) { return r.json() }).then(function (list) {
      var subj = "all"
      var used = {}
      list.forEach(function (a) { a.subjects.forEach(function (x) { used[x] = 1 }) })
      var map = { all: "Усі теми" }
      Object.keys(SUBJECTS).forEach(function (k) { if (used[k]) map[k] = SUBJECTS[k][0] })
      host.innerHTML = '<div class="rv-chips" role="group" aria-label="Тема статей">' + Object.keys(map).map(function (k) {
        return '<button type="button" data-v="' + k + '">' + map[k] + "</button>"
      }).join("") + '</div><ol class="rv-articles"></ol>'
      var ol = host.querySelector(".rv-articles")
      function render() {
        host.querySelectorAll(".rv-chips button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === subj ? "true" : "false") })
        ol.innerHTML = list.filter(function (a) { return subj === "all" || a.subjects.indexOf(subj) >= 0 }).map(function (a) {
          return '<li class="rv-article">' +
            '<span class="rv-article-year">' + (a.year || "—") + "</span>" +
            '<div class="rv-article-body"><a class="rv-article-title" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + "</a>" +
            '<span class="rv-article-by">' + esc(a.author) + "</span>" +
            '<p>' + esc(a.about) + "</p></div>" +
            '<div class="rv-article-meta"><span class="rv-tag">' + esc(a.type) + "</span>" +
            '<span class="rv-tag">' + (a.lang === "uk" ? "UA" : "EN") + "</span>" +
            a.subjects.map(function (x) { return '<span class="rv-tag">' + (SUBJECTS[x] || [x])[0] + "</span>" }).join("") + "</div></li>"
        }).join("")
      }
      host.querySelector(".rv-chips").addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return
        subj = b.dataset.v; render()
      })
      render()
    }).catch(function () { host.textContent = "Не вдалося завантажити список статей." })
  }

  /* ---------- Зовнішні посилання й файли — у новій вкладці ---------- */
  function newTabLinks() {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href")
      if (!href || href[0] === "#" || a.target) return
      var file = /\.(pdf|docx?|pptx?|xlsx?|zip)(\?|#|$)|\/download$/i.test(href)
      var ext = false
      try { ext = new URL(a.href, location.href).host !== location.host } catch (e) {}
      if (ext || file) { a.target = "_blank"; a.rel = "noopener" }
    })
  }

  function init() {
    ;[tidy, themePicker, courseInfo, library, articles, newTabLinks, semesterNote, tryLink, submitPanel, classesTable, playgroundPage, codeTools, assetsPage].forEach(function (f) {
      try { f() } catch (e) { console.error("[rv]", e) }
    })
  }

  document.addEventListener("nav", init)
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init)
  else init()
})()
