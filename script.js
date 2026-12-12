const filters = [...document.querySelectorAll('[data-filter]')]
const projects = [...document.querySelectorAll('[data-category]')]
const projectCount = document.querySelector('#project-count')
const header = document.querySelector('[data-header]')
const hero = document.querySelector('.hero')
const heroField = document.querySelector('.hero-field')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const mobileViewport = window.matchMedia('(max-width: 760px)')

const syncScrollPosition = (event) => {
  const hasAnchor = Boolean(window.location.hash)
  if (mobileViewport.matches) {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = hasAnchor ? 'auto' : 'manual'
    }
    if (!hasAnchor) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  // On fresh loads, align after layout instead of restoring a half-finished scroll.
  if (hasAnchor && event?.type === 'pageshow' && !event.persisted) {
    window.requestAnimationFrame(() => {
      document.querySelector(':target')?.scrollIntoView({ behavior: 'instant' })
    })
  }
}

syncScrollPosition()
window.addEventListener('pageshow', syncScrollPosition)
window.addEventListener('hashchange', syncScrollPosition)

if (projectCount) projectCount.textContent = `${projects.length} 个项目`

filters.forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.dataset.filter

    filters.forEach((filter) => {
      const isActive = filter === button
      filter.classList.toggle('is-active', isActive)
      filter.setAttribute('aria-pressed', String(isActive))
    })

    let visibleCount = 0

    projects.forEach((project) => {
      const categories = project.dataset.category.split(' ')
      const isVisible = selected === 'all' || categories.includes(selected)
      project.hidden = !isVisible
      visibleCount += Number(isVisible)
    })

    if (projectCount) projectCount.textContent = `${visibleCount} 个项目`
  })
})

const revealHashTarget = (hash) => {
  if (!hash || hash.length < 2) return
  let target = null
  try {
    target = document.querySelector(hash)
  } catch (error) {
    return
  }
  if (target && target.hidden) {
    const all = filters.find((filter) => filter.dataset.filter === 'all')
    if (all) all.click()
  }
}

document.querySelectorAll('a[href^="#p-"]').forEach((link) => {
  link.addEventListener('click', () => revealHashTarget(link.getAttribute('href')))
})

const syncHeader = () => {
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 24 || header.hasAttribute('data-solid'))
}

syncHeader()
window.addEventListener('scroll', syncHeader, { passive: true })

if (!reducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('has-motion')

  const revealTargets = [
    ...document.querySelectorAll('.facts > div'),
    ...document.querySelectorAll('.section-intro'),
    ...document.querySelectorAll('.project'),
    ...document.querySelectorAll('.patent-feature'),
    ...document.querySelectorAll('.patent-item'),
    ...document.querySelectorAll('.paper'),
    ...document.querySelectorAll('.method-list li'),
    ...document.querySelectorAll('.service'),
    ...document.querySelectorAll('.stage'),
    ...document.querySelectorAll('.promises li'),
    ...document.querySelectorAll('.flow-stage'),
    ...document.querySelectorAll('.open-card'),
    ...document.querySelectorAll('.sub-card'),
    ...document.querySelectorAll('.faq > div'),
    ...document.querySelectorAll('.callout'),
    ...document.querySelectorAll('.profile-grid article'),
    ...document.querySelectorAll('.contact'),
  ]

  revealTargets.forEach((element, index) => {
    element.classList.add('reveal')
    element.style.setProperty('--reveal-delay', `${(index % 4) * 55}ms`)
  })

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
  )

  revealTargets.forEach((element) => revealObserver.observe(element))

  let frame = 0
  let targetX = 0
  let targetY = 0

  if (hero && heroField) {

  const paintParallax = () => {
    heroField.style.setProperty('--hero-x', `${targetX}px`)
    heroField.style.setProperty('--hero-y', `${targetY}px`)
    frame = 0
  }

  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect()
    targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 14
    targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 10
    if (!frame) frame = window.requestAnimationFrame(paintParallax)
  })

  hero.addEventListener('pointerleave', () => {
    targetX = 0
    targetY = 0
    if (!frame) frame = window.requestAnimationFrame(paintParallax)
  })
  }
}

const yearNode = document.querySelector('[data-year]')
if (yearNode) yearNode.textContent = new Date().getFullYear()

// ---------- 首屏：产品画面（班表助理日历） ----------
// 只在首页存在 .hp-hero 时运行。班次为虚构的六天轮转；2026 年 12 月，周一为一周第一天，1 日是周二。
;(() => {
  const hpHero = document.querySelector('.hp-hero')
  if (!hpHero) return

  const root = document.documentElement
  root.classList.add('hp-js')
  const ua = navigator.userAgent
  const inWechat = /MicroMessenger/i.test(ua)
  const onMobile = mobileViewport.matches || /Android|iPhone|iPad|iPod/i.test(ua)
  if (inWechat) root.classList.add('hp-wechat')
  else if (onMobile) root.classList.add('hp-mobile-web')

  const grid = hpHero.querySelector('[data-hp-grid]')
  const lunar = ['廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '大雪', '三十', '冬月', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '冬至', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三']
  const shiftColor = { 白: '#00818C', 夜: '#5968CF', 下: '#AC711A', 休: '#64748B' }
  const cycle = ['白', '白', '夜', '下', '休', '休']
  const today = 12
  if (grid) {
    let html = '<div class="hp-c hp-blank"></div>'
    for (let d = 1; d <= 31; d += 1) {
      const col = d % 7
      const weekend = col === 5 || col === 6
      const label = cycle[(((d - 5) % 6) + 6) % 6]
      html += `<div class="hp-c${weekend ? ' hp-we' : ''}${d === today ? ' hp-today' : ''}" data-d="${d}"><b>${d}</b><em>${lunar[d - 1]}</em><span style="background:${shiftColor[label]}">${label}</span></div>`
    }
    grid.innerHTML = html
  }

  // 手机画面按可用空间缩放
  const fitPhone = () => {
    const narrow = window.innerWidth <= 760
    const scale = narrow
      ? Math.min(1, (window.innerWidth - 40) / 375)
      : Math.max(0.62, Math.min(1, (window.innerHeight - 64 - 140) / 667, (window.innerWidth * 0.36) / 375))
    hpHero.style.setProperty('--hp-s', scale.toFixed(3))
  }
  fitPhone()
  window.addEventListener('resize', fitPhone)

  // 产品动作：今天那格亮起并弹出上班提醒；随后 19 日与 20 日换班，换班卡随之出现
  const remind = hpHero.querySelector('.hp-remind')
  const swapCard = hpHero.querySelector('.hp-swap')
  const tag19 = hpHero.querySelector('[data-d="19"] span')
  const tag20 = hpHero.querySelector('[data-d="20"] span')
  const swapShifts = (animate) => {
    if (!tag19 || !tag20) return
    const finish = () => {
      const label = tag19.textContent
      const color = tag19.style.background
      tag19.textContent = tag20.textContent
      tag19.style.background = tag20.style.background
      tag20.textContent = label
      tag20.style.background = color
      tag19.style.transform = ''
      tag20.style.transform = ''
    }
    if (!animate) {
      finish()
      return
    }
    const dx = tag20.parentElement.offsetLeft - tag19.parentElement.offsetLeft
    tag19.style.transform = `translateX(${dx}px)`
    tag20.style.transform = `translateX(${-dx}px)`
    window.setTimeout(() => {
      tag19.style.transition = 'none'
      tag20.style.transition = 'none'
      finish()
      window.requestAnimationFrame(() => {
        tag19.style.transition = ''
        tag20.style.transition = ''
      })
    }, 720)
  }

  if (reducedMotion) {
    swapShifts(false)
    remind?.classList.add('hp-show')
    swapCard?.classList.add('hp-show')
  } else {
    window.setTimeout(() => {
      hpHero.querySelector('.hp-today')?.classList.add('hp-pulse')
      remind?.classList.add('hp-show')
    }, 900)
    window.setTimeout(() => swapShifts(true), 1900)
    window.setTimeout(() => swapCard?.classList.add('hp-show'), 2500)
  }

  // 加微信：桌面弹窗、手机底部抽屉；没有脚本时链接仍跳到联系区
  const sheet = document.querySelector('[data-hp-sheet-root]')
  if (sheet) {
    let lastFocus = null
    const openSheet = (event) => {
      event.preventDefault()
      lastFocus = document.activeElement
      sheet.hidden = false
      sheet.querySelector('[data-hp-close]')?.focus()
    }
    const closeSheet = () => {
      sheet.hidden = true
      lastFocus?.focus?.()
    }
    document.querySelectorAll('[data-hp-sheet]').forEach((trigger) => trigger.addEventListener('click', openSheet))
    sheet.addEventListener('click', (event) => {
      if (event.target === sheet || event.target.closest('[data-hp-close]')) closeSheet()
    })
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !sheet.hidden) closeSheet()
    })
    sheet.querySelectorAll('[data-hp-copy]').forEach((button) => {
      button.addEventListener('click', async () => {
        const text = button.getAttribute('data-hp-copy')
        try {
          await navigator.clipboard.writeText(text)
          button.textContent = '已复制，去邮箱粘贴'
        } catch (error) {
          button.textContent = text
        }
      })
    })
  }
})()
