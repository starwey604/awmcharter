import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  type RouterHistory,
} from '@tanstack/react-router'
import { About } from './About'

const root = createRootRoute({
  notFoundComponent: () => (
    <main className="intro">
      <h1>找不到这个页面</h1>
      <Link to="/">回到首页</Link>
    </main>
  ),
})

const home = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: About,
})

export function createSiteRouter(history: RouterHistory) {
  return createRouter({ routeTree: root.addChildren([home]), history })
}
