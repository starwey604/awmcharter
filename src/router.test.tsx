import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { createSiteRouter } from './router'

test('the public site renders without a game server', async () => {
  const router = createSiteRouter(createMemoryHistory({ initialEntries: ['/'] }))
  await router.load()
  expect(renderToStaticMarkup(<RouterProvider router={router} />)).toContain('AWMCharter')
})
