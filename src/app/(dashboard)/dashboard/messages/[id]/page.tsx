import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { ConversationList } from '@/components/chat/conversation-list';
import { ChatWindow } from '@/components/chat/chat-window';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ConversationPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  // Verify user is a participant
  const { data: participant } = await supabase
    .from('conversation_participants')
    .select('*')
    .eq('conversation_id', id)
    .eq('user_id', user.id)
    .single();

  if (!participant) notFound();

  // Load conversations for list
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      *,
      participants:conversation_participants(
        user_id,
        last_read_at,
        user:profiles(id, first_name, last_name, avatar_url)
      )
    `)
    .eq('estate_id', profile.estate_id)
    .order('last_message_at', { ascending: false, nullsFirst: false });

  const userConversations = (conversations ?? []).filter(c =>
    c.participants?.some((p: { user_id: string }) => p.user_id === user.id)
  );

  // Load conversation details
  const { data: conversation } = await supabase
    .from('conversations')
    .select(`*, participants:conversation_participants(*, user:profiles(id, first_name, last_name, avatar_url, role))`)
    .eq('id', id)
    .single();

  // Load initial messages
  const { data: messages } = await supabase
    .from('messages')
    .select('*, sender:profiles(id, first_name, last_name, avatar_url)')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true })
    .limit(50);

  // Mark as read
  await supabase
    .from('conversation_participants')
    .update({ last_read_at: new Date().toISOString() })
    .eq('conversation_id', id)
    .eq('user_id', user.id);

  return (
    <div className="h-[calc(100vh-9rem)] flex gap-0 -m-6 overflow-hidden">
      <ConversationList
        conversations={userConversations}
        currentUserId={user.id}
        profile={profile}
      />
      <div className="flex-1 min-w-0">
        <ChatWindow
          conversationId={id}
          conversation={conversation}
          initialMessages={messages ?? []}
          currentUser={profile}
        />
      </div>
    </div>
  );
}
