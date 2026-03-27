import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import DecisionPage from '../pages/DecisionPage'

const mockSub = {
  id: 'sub-1', user_id: 'u', service_name: '노션',
  trial_end_date: '2026-04-01', monthly_price: 15000,
  status: 'active' as const, saved_amount: null,
  created_at: '2026-03-27T00:00:00Z',
  notification_3d_sent: false, notification_0d_sent: false,
  user_decision: 'pending' as const,
}

const mockMutate = vi.fn((_args: unknown, { onSuccess }: { onSuccess: () => void }) => onSuccess())

vi.mock('../hooks/useSubscriptions', () => ({
  useSubscriptions: () => ({ subscriptions: [mockSub], isLoading: false }),
  useUpdateDecision: () => ({ mutate: mockMutate, isPending: false }),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient()
  return React.createElement(
    QueryClientProvider, { client: queryClient },
    React.createElement(MemoryRouter, { initialEntries: ['/decision/sub-1'] },
      React.createElement(Routes, null,
        React.createElement(Route, { path: '/decision/:id', element: children })
      )
    )
  )
}

describe('DecisionPage', () => {
  it('취소 버튼과 계속 버튼이 있다', () => {
    render(<DecisionPage />, { wrapper })
    expect(screen.getByRole('button', { name: /취소했어요/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /계속 쓸게요/i })).toBeInTheDocument()
  })

  it('취소 클릭 후 절약 금액이 표시된다', () => {
    render(<DecisionPage />, { wrapper })
    fireEvent.click(screen.getByRole('button', { name: /취소했어요/i }))
    expect(screen.getByText(/15,000원 아꼈어요/)).toBeInTheDocument()
  })

  it('취소 클릭 후 목록으로 버튼이 표시된다', () => {
    render(<DecisionPage />, { wrapper })
    fireEvent.click(screen.getByRole('button', { name: /취소했어요/i }))
    expect(screen.getByRole('button', { name: /목록으로/i })).toBeInTheDocument()
  })

  it('계속 클릭 후 유료 이용 안내가 표시된다', () => {
    render(<DecisionPage />, { wrapper })
    fireEvent.click(screen.getByRole('button', { name: /계속 쓸게요/i }))
    expect(screen.getByText(/유료 이용이 시작돼요/)).toBeInTheDocument()
  })
})
