import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { createSiteRouter } from './router'

test.each([['/', 'Play the Logo'], ['/about', 'Advanced Wheel Music-Game Charter']])('renders %s without a game server', async (path, text) => {
  const router = createSiteRouter(createMemoryHistory({ initialEntries: [path] }))
  await router.load()
  const html = renderToStaticMarkup(<RouterProvider router={router} />)
  expect(html).toContain('AWMCharter')
  expect(html).toContain(text)
})
