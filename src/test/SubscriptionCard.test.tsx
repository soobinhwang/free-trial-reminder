import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SubscriptionCard from '../components/SubscriptionCard'
import type { Subscription } from '../types/subscription'

const mockSub: Subscription = {
  id: 'sub-1',
  user_id: 'user-uuid',
  service_name: '넷플릭스',
  trial_end_date: '2026-04-10',
  monthly_price: 17000,
  status: 'active',
  saved_amount: null,
  created_at: '2026-03-27T00:00:00Z',
  notification_3d_sent: false,
  notification_0d_sent: false,
  user_decision: 'pending',
}

describe('SubscriptionCard', () => {
  it('서비스 이름과 종료일을 표시한다', () => {
    render(<MemoryRouter><SubscriptionCard subscription={mockSub} onDelete={vi.fn()} /></MemoryRouter>)
    expect(screen.getByText('넷플릭스')).toBeInTheDocument()
    expect(screen.getByText(/2026-04-10/)).toBeInTheDocument()
  })

  it('가격이 있으면 표시한다', () => {
    render(<MemoryRouter><SubscriptionCard subscription={mockSub} onDelete={vi.fn()} /></MemoryRouter>)
    expect(screen.getByText(/17,000원/)).toBeInTheDocument()
  })

  it('status가 expired이면 "종료됨" 뱃지를 표시한다', () => {
    const expiredSub = { ...mockSub, status: 'expired' as const }
    render(<MemoryRouter><SubscriptionCard subscription={expiredSub} onDelete={vi.fn()} /></MemoryRouter>)
    expect(screen.getByText('종료됨')).toBeInTheDocument()
  })

  it('삭제 버튼 클릭 시 onDelete가 호출된다', () => {
    const onDelete = vi.fn()
    render(<MemoryRouter><SubscriptionCard subscription={mockSub} onDelete={onDelete} /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: /삭제/i }))
    expect(onDelete).toHaveBeenCalledWith('sub-1')
  })
})
