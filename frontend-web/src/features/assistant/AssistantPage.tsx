import React, { useEffect, useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { useAppState } from '@/store/useAppState';
import {
  assistantService,
  type AIStatusDto,
  type AssistantChatResponseDto,
} from '@/services/assistant-service';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  badge?: string;
  content: string;
}

const SUGGESTED_QUESTIONS_BY_LANG = {
  id: [
    'Bagaimana cara kerja Niacinamide untuk menjaga skin barrier?',
    'Apa keterbatasan analisis kulit berbasis foto 2D?',
    'Bahan apa saja yang cocok untuk kulit sensitif?',
  ],
  en: [
    'Explain how Niacinamide supports the stratum corneum barrier.',
    'What are the limitations of 2D camera skin assessments?',
    'Which ingredients in the catalog suit sensitive skin?',
  ],
};

export const AssistantPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [lastSendStatus, setLastSendStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [lastContext, setLastContext] = useState<AssistantChatResponseDto['context_attached'] | null>(
    null
  );
  const { authUser, authInitializing, language } = useAppState();
  const isId = language === 'id';
  const suggestedQuestions = SUGGESTED_QUESTIONS_BY_LANG[language];
  const [aiStatus, setAiStatus] = useState<AIStatusDto | null>(null);
  const isAuthenticated = Boolean(authUser);

  useEffect(() => {
    if (authInitializing) return;
    if (!authUser) {
      setAiStatus(null);
      return;
    }
    assistantService
      .getStatus()
      .then(setAiStatus)
      .catch(() => {});
  }, [authUser, authInitializing]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      badge: 'Context-Grounded Assistant',
      content:
        'Ask a skincare, ingredient, or routine question. When connected to a server LLM key, answers synthesize your live SkinProfile, facial analysis, active routines, and catalog data; otherwise the server reports unavailable status honestly.',
    },
  ]);

  const handleSend = async (text: string) => {
    const q = text.trim();
    if (!q || sending) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', content: q }]);
    setInput('');
    setLastSendStatus('idle');
    setSending(true);
    try {
      const res = await assistantService.chat(q);
      setLastContext(res.context_attached);
      setLastSendStatus('success');
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          badge:
            res.provider_status === 'connected'
              ? `Live LLM (${res.provider_name})`
              : `Provider Unavailable (${res.provider_name})`,
          content: res.reply,
        },
      ]);
    } catch (err) {
      setLastSendStatus('error');
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now() + 1}`,
          role: 'assistant',
          badge: 'Authentication / Request Error',
          content:
            err instanceof Error
              ? err.message
              : 'Please sign in to query the personalized AI Skincare Assistant.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const lumiMood = sending
    ? 'thinking'
    : lastSendStatus === 'error'
      ? 'warning'
      : input.trim()
        ? 'listening'
        : lastSendStatus === 'success'
          ? 'excited'
          : 'happy';

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Skincare Assistant"
        description="Context-aware assistant grounded in your authenticated SkinProfile, facial analysis, active routines, and verified ingredient monographs."
        badge="MODULAR LLM ADAPTER"
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'AI Skincare Assistant' }]}
      />

      <div className="clinical-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3">
          <div className="flex items-center gap-3">
            <LumiMascot size="inline" mood={lumiMood} className="shrink-0" />
            <div>
              <div className="text-xs font-bold text-[var(--sw-text-primary)]">Lumi · Personal Skincare Companion</div>
              <p className="text-[11px] text-[var(--sw-text-secondary)]">
                {sending
                  ? 'Lumi is analyzing your skincare question...'
                  : input.trim()
                    ? 'Lumi is listening closely — press Send when ready!'
                    : lastSendStatus === 'error'
                      ? 'Lumi noticed a connection or sign-in issue.'
                      : 'Ask about ingredients, routine layering, or your latest skin assessment.'}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--sw-text-accent)]">
            {!isAuthenticated
              ? 'Sign in for personalized context'
              : aiStatus?.overall_status === 'ready'
              ? 'LLM Provider Ready'
              : 'Fallback Mode (External LLM Unconfigured)'}
          </span>
        </div>

        {lastContext && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3 text-xs">
            <span className="font-semibold text-ink">Live Connected Context:</span>
            <span className="rounded bg-[var(--sw-surface-elevated)] px-2 py-0.5 font-medium text-[var(--sw-text-accent)]">
              Profile: {lastContext.skin_profile || 'Not completed'}
            </span>
            <span className="rounded bg-beige px-2 py-0.5 font-medium text-ink">
              Active Routines: {lastContext.active_routines_count}
            </span>
            <span className="rounded bg-beige px-2 py-0.5 font-medium text-ink">
              Catalog: {lastContext.catalog_products_available} products
            </span>
          </div>
        )}

        <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-clinical border p-3.5 text-xs ${
                m.role === 'user'
                  ? 'ml-auto max-w-xl border-[#5369D9] bg-[#5369D9] text-white'
                  : 'max-w-2xl border-border bg-beige/40 text-ink'
              }`}
            >
              {m.role === 'assistant' && (
                <div className="mb-1.5 flex items-center gap-2">
                  <Bot className="h-3.5 w-3.5 text-forest" />
                  <span className="font-semibold text-forest">{m.badge}</span>
                </div>
              )}
              <p className="leading-relaxed">{m.content}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleSend(q)}
              className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-muted hover:border-sage/50 hover:text-ink"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isId
                ? 'Tanyakan tentang bahan aktif, hasil scan, atau rutinitas...'
                : 'Ask about an ingredient, analysis result, or routine...'
            }
            className="flex-1 rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{sending ? (isId ? 'Mengirim...' : 'Sending...') : isId ? 'Kirim' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
