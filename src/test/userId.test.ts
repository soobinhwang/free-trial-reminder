import { describe, it, expect, beforeEach } from 'vitest'

beforeEach(() => {
  localStorage.clear()
})

describe('getUserId', () => {
  it('처음 호출 시 새 UUID를 생성하고 localStorage에 저장한다', async () => {
    const { getUserId } = await import('../lib/userId')
    const id = getUserId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(localStorage.getItem('free_trial_user_id')).toBe(id)
  })

  it('두 번 호출해도 같은 UUID를 반환한다', async () => {
    const { getUserId } = await import('../lib/userId')
    const id1 = getUserId()
    const id2 = getUserId()
    expect(id1).toBe(id2)
  })
})
