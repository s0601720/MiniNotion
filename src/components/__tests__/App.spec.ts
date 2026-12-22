import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import App from '../../App.vue'
import { mockBackend, request } from './helpers'

afterEach(() => vi.unstubAllGlobals())

describe('Notizen in App', () => {
  it('schickt eine neue Notiz per POST und leert das Formular', async () => {
    const fetchMock = mockBackend()
    const wrapper = mount(App)
    await flushPromises()

    const form = wrapper.find('.notes form')
    await form.find('input').setValue('Idee')
    await form.find('textarea').setValue('Dark Mode')
    await form.trigger('submit')
    await flushPromises()

    const body = JSON.parse(request(fetchMock, 'POST')![1]!.body as string)
    expect(body).toEqual({ title: 'Idee', content: 'Dark Mode' })
    expect(form.find('input').element.value).toBe('')
  })
})
