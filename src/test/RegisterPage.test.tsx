import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import RegisterPage from '../pages/RegisterPage'

vi.mock('../hooks/useSubscriptions', () => ({
  useAddSubscription: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient()
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(MemoryRouter, null, children)
  )
}

describe('RegisterPage', () => {
  it('서비스 이름과 종료일 입력 필드가 있다', () => {
    render(<RegisterPage />, { wrapper })
    expect(screen.getByPlaceholderText(/서비스 이름/i)).toBeInTheDocument()
    expect(screen.getByText(/종료일/i)).toBeInTheDocument()
  })

  it('서비스 이름 없이 등록하면 등록 버튼이 비활성화된다', () => {
    render(<RegisterPage />, { wrapper })
    const button = screen.getByRole('button', { name: /등록/i })
    expect(button).toBeDisabled()
  })

  it('과거 날짜는 선택할 수 없다 (min 속성)', () => {
    render(<RegisterPage />, { wrapper })
    const dateInput = screen.getByLabelText(/종료일/i)
    const today = new Date().toISOString().split('T')[0]
    expect(dateInput).toHaveAttribute('min', today)
  })
})
