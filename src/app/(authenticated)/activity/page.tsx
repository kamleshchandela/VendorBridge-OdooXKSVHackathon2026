import { createClient } from '@/lib/supabase/server'
import { ActivityView } from './activity-view'

export default async function ActivityPage() {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('activity_logs')
    .select(`
      *,
      actor:profiles(first_name, last_name)
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  return <ActivityView logs={logs || []} />
}

