import { Hono } from 'hono'
import { Script } from 'vite-ssr-components/hono'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)

app.get('/', (c) => {
  return c.render(
    <>
      <main class="app">
        <header class="app__header">
          <h1>コピー君 <span class="app__name-en">copy-kun</span></h1>
          <p class="app__lead">よく使うテキストを登録して、ワンタップでコピー。</p>
        </header>

        <form id="add-form" class="add">
          <textarea
            id="add-input"
            class="add__input"
            placeholder="コピーしたいテキストを入力…"
            rows={3}
            required
          ></textarea>
          <button type="submit" class="add__button">
            追加する
          </button>
        </form>

        <ul id="list" class="list" aria-live="polite"></ul>
        <p id="empty" class="empty" hidden>
          まだ何もありません。上のフォームから追加してください。
        </p>
      </main>

      <div id="toast" class="toast" role="status" aria-live="polite"></div>

      <Script src="/src/client.ts" type="module" />
    </>
  )
})

export default app
