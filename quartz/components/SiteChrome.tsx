// Шапка й підвал сайту курсів ОФККТ (за зразком MIT OpenCourseWare):
// темна смуга з назвою й меню, під нею кольорова смуга курсу з назвою сторінки.

const NAV: [string, string][] = [
  ["Курси", "courses"],
  ["Бібліотека", "biblioteka"],
  ["Пісочниця коду", "pisochnytsia"],
  ["Здача робіт", "zdacha-robit"],
  ["Корисне", "korysne"],
]

// Коли й для кого читається курс (1-й / 2-й семестр навчального року)
export const COURSE_META: Record<string, string> = {
  "computer-architecture": "2 курс · 1–2 семестри",
  "computer-networks": "3 курс · 1–2 семестри",
  "operating-systems": "3 курс · 1-й семестр",
  "web-programming": "4 курс · 1-й семестр",
  "neural-networks": "4 курс · 1-й семестр",
  "computer-architecture-coursework": "Курсова робота · 2 курс · 2-й семестр",
  "computer-architecture-practice": "Навчальна практика · 2 курс · 2-й семестр",
  "computer-networks-practice": "Навчальна практика · 3 курс · 2-й семестр",
  "web-programming-coursework": "Курсова робота · 3 курс · 2-й семестр",
}

export const THEMES: [string, string, string][] = [
  ["college", "Кольори коледжу", "#0f7fc2"],
  ["classic", "Класична синя", "#204a80"],
  ["green", "Смарагдова", "#1f6b55"],
  ["graphite", "Графіт", "#3a3f47"],
  ["sepia", "Сепія (м'яка для читання)", "#8a5a2b"],
]

// Застосувати збережену тему до першого малювання сторінки
export const THEME_BOOT = `(function(){var t="college";try{t=localStorage.getItem("rv-theme")||t}catch(e){}document.documentElement.setAttribute("data-rv-theme",t)})()`

type FileLike = { slug?: string; frontmatter?: { title?: unknown } }

export function bandFor(slug: string, title: string, files: FileLike[]) {
  const m = slug.match(/^courses\/([^/]+)/)
  if (m && COURSE_META[m[1]]) {
    const course = m[1]
    const idx = files.find((f) => f.slug === `courses/${course}/index` || f.slug === `courses/${course}`)
    const courseTitle = String(idx?.frontmatter?.title ?? title)
    const isCourseHome = slug === `courses/${course}/index` || slug === `courses/${course}`
    return { meta: COURSE_META[course], title: courseTitle, href: `courses/${course}`, sameAsPage: isCourseHome }
  }
  if (slug === "index") {
    return { meta: "Одеський фаховий коледж комп'ютерних технологій", title: "Матеріали курсів", href: null as string | null, sameAsPage: true }
  }
  return { meta: "Матеріали курсів ОФККТ", title, href: null as string | null, sameAsPage: true }
}

function active(slug: string, target: string) {
  return slug === target || slug.startsWith(target + "/")
}

export function TopBar({
  slug,
  basePath,
  title,
  files,
}: {
  slug: string
  basePath: string
  title: string
  files: FileLike[]
}) {
  const band = bandFor(slug, title, files)
  return (
    <header class="rv-top">
      <div class="rv-bar">
        <div class="rv-in">
          <a class="rv-brand" href={basePath + "/"}>
            <img src={basePath + "/static/brand/okkt-logo-160.png"} alt="" width={40} height={40} />
            <span>
              <b>ОФККТ</b>
              <small>Матеріали курсів</small>
            </span>
          </a>
          <nav class="rv-nav" aria-label="Розділи сайту">
            {NAV.map(([label, target]) => (
              <a href={basePath + "/" + target} class={active(slug, target) ? "is-active" : ""}>
                {label}
              </a>
            ))}
            <details class="rv-theme">
              <summary aria-label="Кольорова тема">Тема</summary>
              <div class="rv-theme-menu">
                {THEMES.map(([id, label, color]) => (
                  <button type="button" data-theme={id}>
                    <i style={`background:${color}`}></i>
                    {label}
                  </button>
                ))}
              </div>
            </details>
          </nav>
        </div>
      </div>
      <div class="rv-band">
        <div class="rv-in">
          <div class="rv-band-meta">{band.meta}</div>
          <div class="rv-band-title">
            {band.href !== null && !band.sameAsPage ? (
              <a href={basePath + "/" + band.href}>{band.title}</a>
            ) : (
              band.title
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export function TitleBlock({ basePath }: { slug: string; title: string; basePath: string }) {
  const year = new Date().getFullYear()
  return (
    <footer class="rv-foot">
      <div class="rv-in rv-foot-in">
        <div class="rv-foot-brand">
          <img src={basePath + "/static/brand/okkt-logo-160.png"} alt="" width={36} height={36} />
          <span>
            <b>Матеріали курсів</b>
            Одеський фаховий коледж комп'ютерних технологій
          </span>
        </div>
        <nav class="rv-foot-links" aria-label="Посилання">
          <a href="https://okkt.od.ua/">Сайт коледжу</a>
          <a href={basePath + "/biblioteka"}>Бібліотека</a>
          <a href={basePath + "/zdacha-robit"}>Здача робіт</a>
          <a href={basePath + "/pisochnytsia"}>Пісочниця коду</a>
          <a href={basePath + "/resursy"}>Ресурси</a>
        </nav>
      </div>
      <div class="rv-in rv-foot-copy">© {year} ОФККТ · матеріали для навчання студентів коледжу</div>
    </footer>
  )
}
