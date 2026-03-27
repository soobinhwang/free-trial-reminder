import { describe, it, expect } from 'vitest'
import type { Subscription, SubscriptionStatus } from '../types/subscription'

describe('Subscription 타입', () => {
  it('status는 active | expired | cancelled 중 하나여야 한다', () => {
    const validStatuses: SubscriptionStatus[] = ['active', 'expired', 'cancelled']
    validStatuses.forEach(status => {
      const sub: Subscription = {
        id: 'test-id',
        user_id: 'user-uuid',
        service_name: '넷플릭스',
        trial_end_date: '2026-04-01',
        monthly_price: 17000,
        status,
        saved_amount: null,
        created_at: new Date().toISOString(),
        notification_3d_sent: false,
        notification_0d_sent: false,
        user_decision: 'pending',
      }
      expect(sub.status).toBe(status)
    })
  })

  it('monthly_price는 null일 수 있다 (선택 입력)', () => {
    const sub: Subscription = {
      id: 'test-id',
      user_id: 'user-uuid',
      service_name: '클로드',
      trial_end_date: '2026-04-01',
      monthly_price: null,
      status: 'active',
      saved_amount: null,
      created_at: new Date().toISOString(),
      notification_3d_sent: false,
      notification_0d_sent: false,
      user_decision: 'pending',
    }
    expect(sub.monthly_price).toBeNull()
  })
})
