import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  type RouterHistory,
} from '@tanstack/react-router'
import { NoteBackdrop } from './components/NoteBackdrop'
import { Home } from './Home'
import { SiteHeader } from './sections/SiteHeader'
import { ThemeProvider } from './theme/ThemeContext'

function Layout() {
  return (
    <ThemeProvider>
      <div className="site-shell">
        <NoteBackdrop />
        <SiteHeader />
        <Outlet />
      </div>
    </ThemeProvider>
  )
}

const root = createRootRoute({
  component: Layout,
  notFoundComponent: () => (
    <main className="not-found">
      <span className="awmc-pill">404</span>
      <h1>找不到这个页面</h1>
      <p>你访问的地址不存在，可以回到 AWMCharter 首页继续浏览。</p>
      <Link className="btn-primary" to="/">回到首页</Link>
    </main>
  ),
})

const home = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: Home,
})

const routeTree = root.addChildren([home])

export function createSiteRouter(history: RouterHistory) {
  return createRouter({ routeTree, history })
}
