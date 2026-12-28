import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  type RouterHistory,
} from '@tanstack/react-router'
import { About } from './About'
import { AppMark } from './motion/BrandMotion'
import { Player } from './Player'

function Layout() {
  return (
    <>
      <header>
        <div className="nav">
          <Link className="brand" to="/"><AppMark />AWMCharter</Link>
          <nav aria-label="站点导航">
            <Link to="/" activeOptions={{ exact: true }}>动效预览</Link>
            <Link to="/about">项目介绍</Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  )
}

const root = createRootRoute({
  component: Layout,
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
  component: Player,
})

const about = createRoute({
  getParentRoute: () => root,
  path: '/about',
  component: About,
})

const routeTree = root.addChildren([home, about])

export function createSiteRouter(history: RouterHistory) {
  return createRouter({ routeTree, history })
}
