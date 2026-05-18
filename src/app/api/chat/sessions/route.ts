import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sessionKey = searchParams.get('session_key')

  if (!sessionKey) {
    return Response.json({ error: 'session_key required' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('session_key', sessionKey)
    .order('updated_at', { ascending: false })

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(request: Request) {
  const { session_key } = await request.json() as { session_key: string }

  if (!session_key) {
    return Response.json({ error: 'session_key required' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ session_key })
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
