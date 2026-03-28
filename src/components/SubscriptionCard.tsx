import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useUpdateDecision } from '../hooks/useSubscriptions'
import type { Subscription } from '../types/subscription'

interface Props {
  subscription: Subscription
  onDelete: (id: string) => void
}

function getDaysLeft(trialEndDate: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(trialEndDate)
  return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export default function SubscriptionCard({ subscription, onDelete }: Props) {
  const daysLeft = getDaysLeft(subscription.trial_end_date)
  const isExpired = subscription.status === 'expired' || daysLeft < 0
  const isUrgent = daysLeft >= 0 && daysLeft <= 3
  const showActions = !isExpired

  const { mutate: updateDecision, isPending: isUpdating } = useUpdateDecision()
  const [result, setResult] = useState<'cancel' | 'continue' | null>(null)

  function handleDecision(decision: 'cancel' | 'continue') {
    updateDecision(
      { id: subscription.id, decision, monthly_price: subscription.monthly_price ?? null },
      { onSuccess: () => setResult(decision) }
    )
  }

  return (
    <>
      <div className={cn('bg-white rounded-2xl border border-gray-200', isExpired && 'opacity-60')}>
        {/* 카드 상단 */}
        <div className="flex items-start justify-between px-4 pt-4 pb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg font-bold text-gray-900">{subscription.service_name}</span>
              {isExpired && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">종료됨</span>}
              {!isExpired && isUrgent && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold">D-{daysLeft}</span>}
              {!isExpired && !isUrgent && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">D-{daysLeft}</span>}
            </div>
            <p className="text-sm text-gray-500">
              <span className="text-gray-400">종료일</span>{' '}
              {subscription.trial_end_date}
            </p>
            {subscription.monthly_price && (
              <p className="text-sm text-gray-500 mt-0.5">
                <span className="text-gray-400">월 이용료</span>{' '}
                {subscription.monthly_price.toLocaleString()}원
              </p>
            )}
          </div>
          <button
            onClick={() => onDelete(subscription.id)}
            aria-label="삭제"
            className="p-1.5 text-gray-300 hover:text-red-400 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* 결정 버튼 */}
        {showActions && (
          <div className="flex border-t border-gray-100">
            <button
              onClick={() => handleDecision('continue')}
              disabled={isUpdating}
              className="flex-1 py-3 text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors rounded-bl-2xl border-r border-gray-100 disabled:opacity-40"
            >
              계속 쓸게요
            </button>
            <button
              onClick={() => handleDecision('cancel')}
              disabled={isUpdating}
              className="flex-1 py-3 text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors rounded-br-2xl disabled:opacity-40"
            >
              취소했어요
            </button>
          </div>
        )}
      </div>

      {/* 결과 모달 */}
      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
          <div className="bg-white rounded-3xl p-8 w-full max-w-sm text-center shadow-xl">
            {result === 'cancel' ? (
              <>
                <div className="text-5xl mb-4">🎉</div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">잘 하셨어요!</h2>
                {subscription.monthly_price && (
                  <p className="text-lg font-semibold text-primary mb-1">
                    {subscription.monthly_price.toLocaleString()}원 아꼈어요
                  </p>
                )}
                <p className="text-sm text-gray-400 mb-8">{subscription.service_name} 무료체험을 취소했어요.</p>
              </>
            ) : (
              <>
                <div className="text-5xl mb-4">✅</div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">계속 사용하기로 했어요</h2>
                <p className="text-sm text-gray-400 mb-8">{subscription.service_name} 유료 이용이 시작돼요.</p>
              </>
            )}
            <Button
              onClick={() => setResult(null)}
              className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white rounded-2xl"
            >
              확인
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
