import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSubscriptions, useUpdateDecision } from '../hooks/useSubscriptions'

export default function DecisionPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { subscriptions } = useSubscriptions()
  const { mutate: updateDecision, isPending } = useUpdateDecision()
  const [decided, setDecided] = useState<'cancel' | 'continue' | null>(null)

  const subscription = subscriptions.find((s) => s.id === id)

  if (!subscription) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-gray-400">서비스를 찾을 수 없어요</p></div>
  }

  function handleDecision(decision: 'cancel' | 'continue') {
    if (!id) return
    updateDecision(
      { id, decision, monthly_price: subscription?.monthly_price ?? null },
      { onSuccess: () => setDecided(decision) }
    )
  }

  if (decided === 'cancel') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-gray-50">
        <div className="text-5xl mb-6">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-3">잘 하셨어요!</h2>
        {subscription.monthly_price ? (
          <p className="text-xl font-semibold text-primary mb-2">{subscription.monthly_price.toLocaleString()}원 아꼈어요</p>
        ) : (
          <p className="text-lg text-gray-600 mb-2">무료체험을 취소했어요</p>
        )}
        <p className="text-sm text-gray-400 mb-10">{subscription.service_name} 무료체험을 취소했어요.</p>
        <Button onClick={() => navigate('/list')} className="w-full max-w-sm h-14 text-base font-semibold bg-primary text-white rounded-2xl">목록으로</Button>
      </div>
    )
  }

  if (decided === 'continue') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-gray-50">
        <div className="text-5xl mb-6">✅</div>
        <h2 className="text-xl font-bold text-gray-900 mb-3">계속 사용하기로 했어요</h2>
        <p className="text-sm text-gray-400 mb-10">{subscription.service_name} 유료 이용이 시작돼요.</p>
        <Button onClick={() => navigate('/list')} className="w-full max-w-sm h-14 text-base font-semibold bg-primary text-white rounded-2xl">목록으로</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen px-6 pt-10 pb-8 bg-gray-50">
      <h2 className="text-xl font-bold text-gray-900 mb-2">{subscription.service_name}</h2>
      <p className="text-sm text-gray-400 mb-10">
        무료체험이 {subscription.trial_end_date}에 종료돼요.
        {subscription.monthly_price && ` 계속 쓰면 월 ${subscription.monthly_price.toLocaleString()}원이 결제돼요.`}
      </p>
      <div className="flex flex-col gap-3 flex-1 justify-end">
        <Button onClick={() => handleDecision('cancel')} disabled={isPending} className="w-full h-14 text-base font-semibold bg-primary text-white rounded-2xl">취소했어요</Button>
        <Button onClick={() => handleDecision('continue')} disabled={isPending} variant="outline" className="w-full h-14 text-base font-semibold border-gray-200 text-gray-700 rounded-2xl">계속 쓸게요</Button>
      </div>
    </div>
  )
}
