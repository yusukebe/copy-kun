// コピペ帳 — localStorage に保存するシンプルなコピー支援アプリ

type Item = {
  id: string
  text: string
}

const STORAGE_KEY = 'copy-kun.items'

const listEl = document.getElementById('list') as HTMLUListElement
const emptyEl = document.getElementById('empty') as HTMLParagraphElement
const formEl = document.getElementById('add-form') as HTMLFormElement
const inputEl = document.getElementById('add-input') as HTMLTextAreaElement
const toastEl = document.getElementById('toast') as HTMLDivElement

let items: Item[] = load()

function load(): Item[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
function toast(message: string) {
  toastEl.textContent = message
  toastEl.classList.add('toast--show')
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toastEl.classList.remove('toast--show'), 1600)
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // フォールバックへ
  }
  // 非セキュアコンテキスト向けフォールバック
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

function render() {
  listEl.replaceChildren()
  emptyEl.hidden = items.length > 0

  for (const item of items) {
    const li = document.createElement('li')
    li.className = 'card'
    li.dataset.id = item.id

    // 選択コピーもできるよう、テキストはそのまま表示
    const text = document.createElement('div')
    text.className = 'card__text'
    text.textContent = item.text
    text.title = 'クリックでコピー'

    const actions = document.createElement('div')
    actions.className = 'card__actions'

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'btn btn--copy'
    copyBtn.textContent = 'コピー'
    copyBtn.addEventListener('click', () => handleCopy(item, copyBtn))

    const delBtn = document.createElement('button')
    delBtn.type = 'button'
    delBtn.className = 'btn btn--del'
    delBtn.textContent = '削除'
    delBtn.setAttribute('aria-label', '削除')
    delBtn.addEventListener('click', () => handleDelete(item.id))

    // テキスト部分のクリックでもコピー
    text.addEventListener('click', () => handleCopy(item, copyBtn))

    actions.append(copyBtn, delBtn)
    li.append(text, actions)
    listEl.append(li)
  }
}

async function handleCopy(item: Item, btn: HTMLButtonElement) {
  const ok = await copyText(item.text)
  if (ok) {
    btn.classList.add('btn--copied')
    btn.textContent = 'コピー済み'
    setTimeout(() => {
      btn.classList.remove('btn--copied')
      btn.textContent = 'コピー'
    }, 1200)
    toast('コピーしました')
  } else {
    toast('コピーできませんでした')
  }
}

function handleDelete(id: string) {
  items = items.filter((i) => i.id !== id)
  save()
  render()
}

formEl.addEventListener('submit', (e) => {
  e.preventDefault()
  const text = inputEl.value.trim()
  if (!text) return
  items.unshift({ id: newId(), text })
  save()
  inputEl.value = ''
  inputEl.focus()
  render()
})

// Cmd/Ctrl + Enter で追加
inputEl.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
    e.preventDefault()
    formEl.requestSubmit()
  }
})

render()
