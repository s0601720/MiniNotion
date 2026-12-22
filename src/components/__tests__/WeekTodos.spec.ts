import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import WeekTodos from '../WeekTodos.vue'
import { mockBackend, request } from './helpers'

const lernen = { id: 7, title: 'Lernen', weekday: 'Freitag', done: false }

afterEach(() => vi.unstubAllGlobals())

async function setup(data: unknown[] = [], ok = true) {
  const fetchMock = mockBackend(data, ok)
  const wrapper = mount(WeekTodos)
  await flushPromises()
  return { wrapper, fetchMock }
}

describe('WeekTodos', () => {
  it('sortiert die To-dos nach Wochentagen', async () => {
    const { wrapper } = await setup([lernen, { id: 8, title: 'Sport', weekday: 'Montag', done: false }])
    expect(wrapper.findAll('h3').map((h) => h.text())).toEqual(['Montag', 'Freitag'])
  })

  it('schickt ein neues To-do mit Titel und Wochentag per POST', async () => {
    const { wrapper, fetchMock } = await setup()
    await wrapper.find('input').setValue('Tanzen')
    await wrapper.find('select').setValue('Mittwoch')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const body = JSON.parse(request(fetchMock, 'POST')![1]!.body as string)
    expect(body).toEqual({ title: 'Tanzen', weekday: 'Mittwoch', done: false })
  })

  it('speichert kein leeres To-do', async () => {
    const { wrapper, fetchMock } = await setup()
    await wrapper.find('input').setValue('   ')
    await wrapper.find('form').trigger('submit')
    expect(request(fetchMock, 'POST')).toBeUndefined()
  })

  it('hakt ein To-do per PUT ab und zeigt Herzchen', async () => {
    const { wrapper, fetchMock } = await setup([lernen])
    await wrapper.find('input[type="checkbox"]').trigger('change')
    await flushPromises()

    const [url, options] = request(fetchMock, 'PUT')!
    expect(url).toMatch(/\/api\/todos\/7$/)
    expect(JSON.parse(options!.body as string).done).toBe(true)
    expect(wrapper.find('.rain').exists()).toBe(true)
  })

  it('löscht ein To-do per DELETE', async () => {
    const { wrapper, fetchMock } = await setup([lernen])
    await wrapper.find('button[title="Löschen"]').trigger('click')
    expect(request(fetchMock, 'DELETE')![0]).toMatch(/\/api\/todos\/7$/)
  })

  it('zeigt eine Meldung, wenn das Backend nicht antwortet', async () => {
    const { wrapper } = await setup([], false)
    expect(wrapper.text()).toContain('To-dos konnten nicht geladen werden.')
  })
})
