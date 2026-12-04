<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { usePageLang, useRouter } from 'vuepress/client'

// The version here is embedded in the client bundle and stays fixed for this tab.
declare const __DOCS_BUILD_VERSION__: number

const router = useRouter()
const lang = usePageLang()
const notice = ref<{ href: string; updated: boolean } | null>(null)
const chunkError = /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css/i
let navigation = 0
let removeErrorHandler: (() => void) | undefined
let removeNavigationHandler: (() => void) | undefined

async function hasNewBuild(): Promise<boolean> {
  try {
    const response = await fetch('/build-version.json', {
      cache: 'no-store',
      signal: AbortSignal.timeout?.(4000),
    })
    if (!response.ok) return false
    const { version } = await response.json()
    return typeof version === 'number' && version > __DOCS_BUILD_VERSION__
  } catch {
    return false
  }
}

onMounted(() => {
  if (!__DOCS_BUILD_VERSION__) return
  removeErrorHandler = router.onError(async (error, to) => {
    const attempt = ++navigation
    if (!chunkError.test(error.message)) return
    const target = new URL(router.resolve(to.fullPath).href, location.href)
    if (target.origin !== location.origin) return

    const updated = await hasNewBuild()
    if (attempt === navigation) notice.value = { href: target.href, updated }
  })
  removeNavigationHandler = router.afterEach((_to, _from, failure) => {
    if (failure) return
    navigation++
    notice.value = null
  })
})

onUnmounted(() => {
  navigation++
  removeErrorHandler?.()
  removeNavigationHandler?.()
})

function reloadTarget() {
  if (!notice.value) return
  // Reload the selected URL so the browser revalidates its HTML.
  if (notice.value.href !== location.href) history.pushState(null, '', notice.value.href)
  location.reload()
}

function stayOnPage() {
  navigation++
  notice.value = null
}
</script>

<template>
  <aside v-if="notice" class="page-update-notice">
    <p role="status">
      <template v-if="lang.startsWith('en')">
        {{ notice.updated ? 'The documentation has been updated.' : 'The requested page could not load.' }}
      </template>
      <template v-else>
        {{ notice.updated ? '文档已更新。' : '目标页面加载失败。' }}
      </template>
    </p>
    <div class="page-update-actions">
      <button class="page-update-reload" type="button" @click="reloadTarget">
        {{ lang.startsWith('en') ? 'Reload and continue' : '刷新并继续' }}
      </button>
      <button type="button" @click="stayOnPage">
        {{ lang.startsWith('en') ? 'Stay on this page' : '留在此页' }}
      </button>
    </div>
  </aside>
</template>

<style scoped>
.page-update-notice {
  position: fixed;
  inset-block-start: calc(var(--navbar-height, 3.75rem) + 0.75rem);
  inset-inline-start: 50%;
  z-index: 200;
  box-sizing: border-box;
  width: max-content;
  max-width: calc(100vw - 2rem);
  transform: translateX(-50%);
  padding: 0.75rem 1rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 0.5rem;
  color: var(--vp-c-text);
  background: var(--vp-c-bg);
  box-shadow: 0 0.25rem 1rem rgb(0 0 0 / 15%);
}

.page-update-notice p {
  margin: 0 0 0.5rem;
}

.page-update-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.page-update-actions button {
  padding: 0.35rem 0.65rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 0.3rem;
  color: inherit;
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.page-update-actions .page-update-reload {
  border-color: var(--vp-c-accent);
  color: var(--vp-c-accent);
}
</style>
