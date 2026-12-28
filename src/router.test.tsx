import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { createSiteRouter } from './router'

test('renders the complete landing page sections without a backend', async () => {
  const router = createSiteRouter(createMemoryHistory({ initialEntries: ['/'] }))
  await router.load()
  const html = renderToStaticMarkup(<RouterProvider router={router} />)
  const text = html.replace(/<[^>]+>/g, '')

  expect(html).toContain('awmc-note-pattern')
  expect(text).toContain('AWMCharter')
  expect(text).toContain('新工具，新体验')
  expect(text).toContain('不止在电脑前，打开手机就能写谱')
  expect(text).toContain('写完这一小节，立刻上手试手感')
  expect(text).toContain('把繁琐的环节，交给顺手的工具')
  expect(text).toContain('盘面直编')
  expect(text).toContain('智能采音与测速')
  expect(text).toContain('毫秒级音画对轨')
  expect(text).toContain('第一次写谱，也不用四处找教程')
  expect(text).toContain('下载 AWMCharter')
  expect(text).toContain('或者，来这里水水群？')
  expect(text).toContain('1141885015')
})
