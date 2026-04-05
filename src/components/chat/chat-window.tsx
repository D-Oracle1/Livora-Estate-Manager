'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Users, MoreVertical } from 'lucide-react';
import { cn, timeAgo } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Avatar } from '@/components/ui/avatar';
import type { Profile, Message } from '@/types';

interface ChatWindowProps {
  conversationId: string;
  conversation: ConversationWithParticipants | null;
  initialMessages: MessageWithSender[];
  currentUser: Profile;
}

interface MessageWithSender extends Omit<Message, 'sender'> {
  sender: { id: string; first_name: string; last_name: string; avatar_url?: string } | null;
}

interface ConversationWithParticipants {
  id: string;
  name?: string;
  is_group: boolean;
  participants: Array<{ user_id: string; user: { id: string; first_name: string; last_name: string; avatar_url?: string } }>;
}

export function ChatWindow({ conversationId, conversation, initialMessages, currentUser }: ChatWindowProps) {
  const [messages, setMessages] = useState<MessageWithSender[]>(initialMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  // Supabase Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        async (payload) => {
          // Only add messages from others (own messages already added optimistically)
          if (payload.new.sender_id === currentUser.id) return;

          const { data } = await supabase
            .from('messages')
            .select('*, sender:profiles(id, first_name, last_name, avatar_url)')
            .eq('id', payload.new.id)
            .single();

          if (data) {
            setMessages(prev => [...prev, data as MessageWithSender]);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId, currentUser.id]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const content = input.trim();
    setInput('');
    setSending(true);

    // Optimistic update
    const tempMessage: MessageWithSender = {
      id: `temp-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: currentUser.id,
      content,
      is_deleted: false,
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      sender: {
        id: currentUser.id,
        first_name: currentUser.first_name,
        last_name: currentUser.last_name,
        avatar_url: currentUser.avatar_url,
      },
    };
    setMessages(prev => [...prev, tempMessage]);

    const { data, error } = await supabase
      .from('messages')
      .insert({ conversation_id: conversationId, sender_id: currentUser.id, content })
      .select('*, sender:profiles(id, first_name, last_name, avatar_url)')
      .single();

    if (!error && data) {
      setMessages(prev => prev.map(m => m.id === tempMessage.id ? data as MessageWithSender : m));
      // Update conversation preview
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString(), last_message_preview: content })
        .eq('id', conversationId);
    }

    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const otherParticipant = !conversation?.is_group
    ? conversation?.participants.find(p => p.user_id !== currentUser.id)?.user
    : null;

  const conversationName = conversation?.name
    ?? (otherParticipant ? `${otherParticipant.first_name} ${otherParticipant.last_name}` : 'Conversation');

  // Group messages by date and consecutive sender
  const groupedMessages = messages.reduce<Array<{ date: string; messages: MessageWithSender[] }>>((groups, msg) => {
    const date = new Date(msg.created_at).toLocaleDateString('en-NG', { weekday: 'long', month: 'long', day: 'numeric' });
    const last = groups[groups.length - 1];
    if (last?.date === date) { last.messages.push(msg); return groups; }
    return [...groups, { date, messages: [msg] }];
  }, []);

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
        {conversation?.is_group ? (
          <div className="w-9 h-9 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
        ) : otherParticipant ? (
          <Avatar firstName={otherParticipant.first_name} lastName={otherParticipant.last_name} src={otherParticipant.avatar_url} size="sm" />
        ) : null}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{conversationName}</p>
          {conversation?.is_group && (
            <p className="text-xs text-muted-foreground">{conversation.participants.length} members</p>
          )}
        </div>
        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {groupedMessages.map(group => (
          <div key={group.date}>
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">{group.date}</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="space-y-1">
              {group.messages.map((msg, idx) => {
                const isOwn = msg.sender_id === currentUser.id;
                const prevMsg = group.messages[idx - 1];
                const showAvatar = !isOwn && prevMsg?.sender_id !== msg.sender_id;

                return (
                  <div key={msg.id} className={cn('flex items-end gap-2', isOwn && 'flex-row-reverse')}>
                    {!isOwn && (
                      <div className="w-7 shrink-0">
                        {showAvatar && msg.sender && (
                          <Avatar firstName={msg.sender.first_name} lastName={msg.sender.last_name} src={msg.sender.avatar_url} size="xs" />
                        )}
                      </div>
                    )}
                    <div className={cn('max-w-[70%] px-3.5 py-2 rounded-2xl text-sm', isOwn ? 'bg-[#2563EB] text-white rounded-br-sm' : 'bg-card border border-border text-foreground rounded-bl-sm')}>
                      {msg.is_deleted ? (
                        <span className="italic text-xs opacity-60">Message deleted</span>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 px-4 py-3 border-t border-border bg-card">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              className="form-input w-full px-3.5 py-2.5 text-sm resize-none min-h-[40px] max-h-32 overflow-y-auto"
              style={{ height: 'auto' }}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!input.trim() || sending}
            className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
