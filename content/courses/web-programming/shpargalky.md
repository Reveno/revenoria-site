---
title: "Шпаргалки: HTML, CSS, JavaScript"
date: 2026-12-10
draft: false
semester: 7
tags:
  - web
  - довідник
---

Короткий довідник для лабораторних і практичних. Під кожним прикладом коду є кнопка **«Спробувати тут»**: вона відкриває приклад у редакторі прямо на сторінці. Великі роботи зручніше робити в [[pisochnytsia|Пісочниці]]. Картинки й тексти-заглушки є в [[resursy|Ресурсах]].

> [!tip] Зміст
> [Каркас сторінки](#каркас-сторінки) · [Теги HTML](#теги-html) · [Форми](#форми) · [Селектори CSS](#селектори-css) · [Блокова модель](#блокова-модель-і-одиниці) · [Flexbox](#flexbox) · [Grid](#grid) · [Адаптивність](#адаптивність) · [JavaScript і DOM](#javascript-і-dom) · [Emmet](#emmet) · [Де шукати більше](#де-шукати-більше)

## Каркас сторінки

```html
<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Назва сторінки</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <nav><a href="#">Головна</a> <a href="#about">Про нас</a></nav>
  </header>
  <main>
    <h1>Заголовок сторінки</h1>
    <section id="about">
      <h2>Розділ</h2>
      <p>Текст абзацу.</p>
    </section>
  </main>
  <footer>© 2026</footer>
  <script src="script.js"></script>
</body>
</html>
```

> [!note] Порада
> У Пісочниці каркас можна не писати: вона сама додає `<html>`, `<head>` і `<body>`. Каркас потрібен у файлі, який здаєте. Кнопка «Завантажити index.html» додає його автоматично.

## Теги HTML

| Призначення | Теги | Коментар |
|---|---|---|
| Структура (семантика) | `header` `nav` `main` `section` `article` `aside` `footer` | Замість безликих `div`, коли є зміст |
| Заголовки | `h1` … `h6` | Один `h1` на сторінку, рівні не пропускати |
| Текст | `p` `strong` `em` `mark` `small` `br` `blockquote` `code` | `strong`/`em` — смислове виділення |
| Списки | `ul` `ol` `li` · `dl` `dt` `dd` | `dl` — пари «термін — визначення» |
| Посилання | `<a href="…" target="_blank" rel="noopener">` | `href="#id"` — перехід до елемента |
| Зображення | `<img src alt width height loading="lazy">` | `alt` обов'язковий |
| Фігура з підписом | `figure` `figcaption` | |
| Медіа | `video` `audio` `iframe` | `controls` — показати кнопки |
| Таблиці | `table` `thead` `tbody` `tr` `th` `td` `caption` | `colspan` / `rowspan` — об'єднання клітинок |
| Групування без змісту | `div` (блок) · `span` (рядок) | Лише для стилізації |

## Форми

```html
<form action="#" method="post">
  <label>Ім'я <input name="name" required placeholder="Олена"></label>
  <label>Email <input type="email" name="email" required></label>
  <label>Група
    <select name="group">
      <option>21 ПР1</option>
      <option>21 ПР2</option>
    </select>
  </label>
  <label><input type="checkbox" name="agree"> Погоджуюсь</label>
  <textarea name="msg" rows="3" placeholder="Повідомлення"></textarea>
  <button type="submit">Надіслати</button>
</form>
```

| `type` у `input` | Що робить |
|---|---|
| `text` `email` `password` `tel` `url` `search` | Текстові поля; `email` і `url` браузер перевіряє сам |
| `number` `range` | Число; атрибути `min` `max` `step` |
| `date` `time` `datetime-local` `color` `file` | Спеціальні вибирачі |
| `checkbox` `radio` | Прапорці й перемикачі; у радіокнопок однаковий `name` |
| Атрибути перевірки | `required` `minlength` `maxlength` `pattern="[0-9]{5}"` |

## Селектори CSS

| Селектор | Вибирає | Приклад |
|---|---|---|
| `p` | Усі елементи тегу | `p { line-height: 1.6; }` |
| `.card` | Елементи з класом | `.card { padding: 1rem; }` |
| `#menu` | Елемент з id | `#menu { display: flex; }` |
| `nav a` | Нащадки (на будь-якій глибині) | `nav a { color: black; }` |
| `ul > li` | Лише прямі діти | |
| `h2 + p` | Сусід одразу після | |
| `[type="email"]` | За атрибутом | |
| `a:hover` `input:focus` | Стан | `button:hover { opacity: .8; }` |
| `li:first-child` `li:nth-child(2n)` | Позиція серед сусідів | Парні рядки таблиці |
| `p::first-line` `.x::before` | Псевдоелементи | `content: "→ ";` |
| `.a, .b` | Кілька селекторів разом | |

**Пріоритет**: `!important` > інлайн-стиль `style=""` > `#id` > `.class`, `:hover`, `[attr]` > `тег`. Якщо пріоритет однаковий, діє правило, написане пізніше.

## Блокова модель і одиниці

```css
*, *::before, *::after { box-sizing: border-box; } /* ширина включає padding і border */

.box {
  width: 300px;
  padding: 16px;          /* внутрішній відступ */
  border: 1px solid #000; /* рамка */
  margin: 24px auto;      /* зовнішній; auto по боках — центрування */
}
```

| Одиниця | Відносно чого | Коли використовувати |
|---|---|---|
| `px` | Піксель екрана | Рамки, тіні |
| `rem` | Розмір шрифту `html` (зазвичай 16px) | Шрифти, відступи |
| `em` | Шрифт поточного елемента | Відступи всередині кнопок |
| `%` | Батьківський елемент | Ширина колонок |
| `vw` `vh` | 1% ширини / висоти вікна | Повноекранні блоки |
| `fr` | Частка вільного місця в Grid | `grid-template-columns: 1fr 2fr` |

**Позиціювання.** `position: relative` зсуває елемент відносно його звичайного місця. `absolute` зсуває відносно найближчого позиціонованого предка. `fixed` прив'язує до вікна. `sticky` робить елемент «липким» під час прокрутки.

## Flexbox

Flexbox розкладає елементи в **один ряд або одну колонку**. Властивості контейнера:

<div class="rv-flexdemo">
<div><code>justify-content: flex-start</code><p style="justify-content:flex-start"><i></i><i></i><i></i></p></div>
<div><code>justify-content: center</code><p style="justify-content:center"><i></i><i></i><i></i></p></div>
<div><code>justify-content: space-between</code><p style="justify-content:space-between"><i></i><i></i><i></i></p></div>
<div><code>justify-content: space-around</code><p style="justify-content:space-around"><i></i><i></i><i></i></p></div>
<div><code>align-items: flex-start</code><p style="align-items:flex-start"><i></i><i style="height:34px"></i><i></i></p></div>
<div><code>align-items: center</code><p style="align-items:center"><i></i><i style="height:34px"></i><i></i></p></div>
</div>

```css
.row {
  display: flex;
  flex-direction: row;            /* row | column */
  justify-content: space-between; /* по головній осі */
  align-items: center;            /* по поперечній осі */
  flex-wrap: wrap;                /* переносити на новий рядок */
  gap: 16px;                      /* відстань між елементами */
}
.row > .grow { flex: 1; }         /* займає все вільне місце */
.row > .fixed { flex: 0 0 200px; } /* не росте, не стискається, 200px */
```

Ідеальне центрування: `display: flex; justify-content: center; align-items: center;` (або в Grid: `display: grid; place-items: center;`).

## Grid

Grid — **двовимірна сітка**: рядки й колонки одночасно.

```html
<div class="layout">
  <header>Шапка</header>
  <aside>Меню</aside>
  <main>Контент</main>
  <footer>Підвал</footer>
</div>
<style>
  .layout {
    display: grid;
    grid-template-columns: 200px 1fr;
    grid-template-areas:
      "header header"
      "aside  main"
      "footer footer";
    gap: 8px;
    min-height: 300px;
  }
  header { grid-area: header; } aside { grid-area: aside; }
  main { grid-area: main; } footer { grid-area: footer; }
  .layout > * { border: 1px solid #000; padding: 8px; }
</style>
```

| Властивість | Що робить |
|---|---|
| `grid-template-columns: repeat(3, 1fr)` | Три рівні колонки |
| `grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))` | Адаптивні картки без медіазапитів |
| `grid-column: 1 / 3` · `grid-column: span 2` | Елемент займає дві колонки |
| `gap: 16px 8px` | Відступи між рядками / колонками |
| `place-items: center` | Центрування вмісту в клітинках |

## Адаптивність

```css
/* Mobile first: спершу стилі для телефона, потім — для більших екранів */
.cards { display: grid; gap: 1rem; }

@media (min-width: 768px) {
  .cards { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 1200px) {
  .cards { grid-template-columns: repeat(4, 1fr); }
}

img { max-width: 100%; height: auto; }   /* картинки не вилазять за екран */
h1 { font-size: clamp(1.5rem, 4vw, 3rem); } /* шрифт плавно росте */
```

Змінні CSS зручні для кольорів і тем:

```css
:root { --main: #111; --bg: #fff; }
body { color: var(--main); background: var(--bg); }
@media (prefers-color-scheme: dark) {
  :root { --main: #eee; --bg: #111; }
}
```

## JavaScript і DOM

```js
// Змінні й типи
const name = "Олена";        // не змінюється
let count = 0;               // змінюється
const user = { name, age: 19 };
const marks = [5, 4, 5, 3];

// Функції
const sum = (a, b) => a + b;
console.log(`Сума: ${sum(2, 3)}`);

// Методи масивів
console.log(marks.map((m) => m * 20));          // [100, 80, 100, 60]
console.log(marks.filter((m) => m >= 4));       // [5, 4, 5]
console.log(marks.reduce((s, m) => s + m, 0));  // 17
console.log(marks.includes(3), marks.indexOf(4));
console.log([...marks].sort((a, b) => b - a));  // копія, відсортована за спаданням
```

```html
<button id="add">Додати пункт</button>
<ul id="list"></ul>
<script>
  // Пошук елементів
  const btn = document.querySelector("#add");     // перший збіг
  const list = document.getElementById("list");

  // Подія + створення елемента
  btn.addEventListener("click", () => {
    const li = document.createElement("li");
    li.textContent = `Пункт ${list.children.length + 1}`;
    li.classList.add("item");
    list.append(li);
    console.log("Додано", li.textContent);
  });

  // Делегування: один обробник на весь список
  list.addEventListener("click", (e) => {
    if (e.target.matches("li")) e.target.remove();
  });
</script>
```

| Задача | Код |
|---|---|
| Знайти всі елементи | `document.querySelectorAll(".card")` → перебір через `.forEach` |
| Змінити текст / HTML | `el.textContent = "…"` · `el.innerHTML = "<b>…</b>"` |
| Класи | `el.classList.add / remove / toggle("active")` |
| Стиль | `el.style.color = "red"` |
| Атрибут | `el.getAttribute("href")` · `el.setAttribute("src", url)` · `el.dataset.id` |
| Значення поля | `input.value` · подія `"input"` або `"change"` |
| Зберегти в браузері | `localStorage.setItem("k", JSON.stringify(obj))` · `JSON.parse(localStorage.getItem("k"))` |
| Таймер | `setTimeout(fn, 1000)` · `setInterval(fn, 1000)` |

```js
// Запит до сервера (тестовий API)
async function loadPosts() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=3");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const posts = await res.json();
    posts.forEach((p) => console.log(p.id, p.title));
  } catch (err) {
    console.error("Помилка:", err.message);
  }
}
loadPosts();
```

## Emmet

Emmet дозволяє набрати скорочення й натиснути `Tab`. Працює в Пісочниці, VS Code і CodePen.

| Скорочення | Результат |
|---|---|
| `!` | Повний каркас HTML-сторінки |
| `div.card` · `#app` | `<div class="card">` · `<div id="app">` |
| `ul>li*3` | Список із трьох пунктів |
| `nav>a[href=#]*4{Пункт $}` | Меню з чотирьох посилань «Пункт 1…4» |
| `.card>img+h2{Назва}+p>lorem20` | Картка з картинкою, заголовком і 20 словами тексту |
| `table>tr*3>td*4` | Таблиця 3 × 4 |
| CSS: `df` · `jcc` · `aic` · `m10` · `p1r` | `display: flex` · `justify-content: center` · `align-items: center` · `margin: 10px` · `padding: 1rem` |

## Де шукати більше

> [!sources] Довідники й тренажери
> - [MDN Web Docs](https://developer.mozilla.org/uk/docs/Web/HTML) — головний довідник з HTML, CSS і JS, частково українською.
> - [uk.javascript.info](https://uk.javascript.info/) — підручник JavaScript українською, від основ до асинхронності.
> - [htmlreference.io](https://htmlreference.io/) і [cssreference.io](https://cssreference.io/) — наочні довідники з ілюстраціями.
> - [Інтерактивний посібник з Flexbox](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/) і [з Grid](https://www.joshwcomeau.com/css/interactive-guide-to-grid/) — Josh W. Comeau.
> - [CSS-Tricks: Flexbox](https://css-tricks.com/snippets/css/a-guide-to-flexbox/) і [Grid](https://css-tricks.com/snippets/css/complete-guide-grid/) — класичні шпаргалки-постери.
> - [Flexbox Froggy](https://flexboxfroggy.com/#uk) і [Grid Garden](https://cssgridgarden.com/#uk) — ігри-тренажери, є українська мова.
> - [Шпаргалка Emmet](https://docs.emmet.io/cheat-sheet/) — усі скорочення.
> - [Can I use](https://caniuse.com/) — чи підтримує браузер потрібну властивість.
> - Перевірка коду: [валідатор HTML](https://validator.w3.org/) і [валідатор CSS](https://jigsaw.w3.org/css-validator/).
