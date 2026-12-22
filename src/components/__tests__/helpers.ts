import { vi } from 'vitest'

// Simuliert das Backend: GET liefert die Daten, alles andere antwortet mit ok
export function mockBackend(data: unknown[] = [], ok = true) {
  const fetchMock = vi.fn(async (_url: string, _options?: RequestInit) => ({
    ok,
    json: async () => data,
  }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Die erste Anfrage mit dieser Methode (POST, PUT oder DELETE)
export function request(fetchMock: ReturnType<typeof mockBackend>, method: string) {
  return fetchMock.mock.calls.find(([, options]) => options?.method === method)
}
