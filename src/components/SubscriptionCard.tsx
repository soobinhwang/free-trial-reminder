import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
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
  const navigate = useNavigate()
  const daysLeft = getDaysLeft(subscription.trial_end_date)
  const isExpired = subscription.status === 'expired' || daysLeft < 0
  const isUrgent = daysLeft >= 0 && daysLeft <= 3

  return (
    <div className={cn('bg-white rounded-2xl p-4 border', isExpired ? 'border-gray-200 opacity-60' : 'border-gray-100 shadow-sm')}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-semibold text-gray-900">{subscription.service_name}</span>
            {isExpired && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">종료됨</span>}
            {isUrgent && !isExpired && <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">D-{daysLeft}</span>}
          </div>
          <p className="text-sm text-gray-500">
            종료일: {subscription.trial_end_date}
            {!isExpired && daysLeft > 3 && <span className="ml-1 text-gray-400">({daysLeft}일 남음)</span>}
          </p>
          {subscription.monthly_price && (
            <p className="text-sm text-gray-400 mt-0.5">월 {subscription.monthly_price.toLocaleString()}원</p>
          )}
        </div>
        <div className="flex flex-col gap-1 ml-3">
          {!isExpired && subscription.user_decision === 'pending' && (
            <Button variant="outline" size="sm" onClick={() => navigate(`/decision/${subscription.id}`)} className="text-xs h-8 px-3">결정하기</Button>
          )}
          <Button variant="ghost" size="sm" aria-label="삭제" onClick={() => onDelete(subscription.id)} className="text-xs h-8 px-3 text-red-400 hover:text-red-600 hover:bg-red-50">삭제</Button>
        </div>
      </div>
    </div>
  )
}
