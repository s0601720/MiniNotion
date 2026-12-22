import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PageList from '../PageList.vue'
import { mockBackend, request } from './helpers'

const pages = [{ id: 3, title: 'Einkauf', content: 'Wasser' }]

afterEach(() => vi.unstubAllGlobals())

async function clickDelete(ok: boolean) {
  const fetchMock = mockBackend([], ok)
  const wrapper = mount(PageList, { props: { pages } })
  await wrapper.find('button').trigger('click')
  await flushPromises()
  return { wrapper, fetchMock }
}

describe('PageList', () => {
  it('zeigt Titel und Inhalt jeder Notiz', () => {
    const wrapper = mount(PageList, { props: { pages } })
    expect(wrapper.find('li').text()).toContain('Einkauf: Wasser')
  })

  it('löscht per DELETE und meldet das weiter', async () => {
    const { wrapper, fetchMock } = await clickDelete(true)
    expect(request(fetchMock, 'DELETE')![0]).toMatch(/\/api\/notes\/3$/)
    expect(wrapper.emitted('deleted')).toHaveLength(1)
  })

  it('meldet nichts, wenn das Löschen fehlschlägt', async () => {
    const { wrapper } = await clickDelete(false)
    expect(wrapper.emitted('deleted')).toBeUndefined()
  })
})
