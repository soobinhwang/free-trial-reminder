export type SubscriptionStatus = 'active' | 'expired' | 'cancelled'
export type UserDecision = 'pending' | 'cancel' | 'continue'

export interface Subscription {
  id: string
  user_id: string
  service_name: string
  trial_end_date: string          // ISO date (YYYY-MM-DD)
  monthly_price: number | null    // null = 입력 안 함
  status: SubscriptionStatus
  saved_amount: number | null     // 취소 시 채워짐
  created_at: string
  notification_3d_sent: boolean
  notification_0d_sent: boolean
  user_decision: UserDecision
}

// 등록 폼에서 사용하는 입력 타입 (id, created_at 등 제외)
export interface SubscriptionInput {
  service_name: string
  trial_end_date: string
  monthly_price: number | null
}
