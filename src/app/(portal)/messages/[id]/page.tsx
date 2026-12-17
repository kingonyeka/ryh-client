import type { Metadata } from 'next';

import { ConversationScreen } from '@/features/messages';

export const metadata: Metadata = { title: 'Conversation' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ConversationPage({ params }: PageProps) {
  const { id } = await params;
  return <ConversationScreen conversationId={id} />;
}
