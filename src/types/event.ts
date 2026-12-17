export interface PlannerEvent {
  id: string
  title: string
  description?: string
  startDate: string
  startTime?: string
  endDate: string
  endTime?: string
  category: string
  people?: string
  location?: string
  createdAt: string
  updatedAt: string
}

export type PlannerEventInput = Pick<
  PlannerEvent,
  'title' | 'description' | 'startDate' | 'startTime' | 'endDate' | 'endTime' | 'category' | 'people' | 'location'
>
