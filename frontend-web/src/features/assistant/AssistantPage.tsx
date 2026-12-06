import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Check, Copy, Plus, RefreshCw, Send } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LittleBubbleBreak } from '@/components/lumi/LittleBubbleBreak';
import { LumiMaintenanceCard } from '@/components/lumi/LumiMaintenanceCard';
import {
  classifyChatFailureToMaintenance,
  evaluateAiStatusForMaintenance,
  type MaintenanceReason,
} from '@/components/lumi/lumiMaintenanceHelper';
import type { BubbleBreakCondition } from '@/components/lumi/littleBubbleBreakCopy';
import { ApiClientError } from '@/services/api-client';
import { useAppState } from '@/store/useAppState';
import {
  assistantService,
  type AIStatusDto,
  type AssistantChatResponseDto,
  type AssistantHistoryItem,
} from '@/services/assistant-service';
import { MarkdownText } from './MarkdownText';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  badge?: string;
  content: string;
  isError?: boolean;
  retryPrompt?: string;
}

const CHAT_STORAGE_KEY = 'skinwise_lumi_chat_session';

const SUGGESTED_QUESTIONS_BY_LANG = {
  id: [
    'Bagaimana cara kerja Niacinamide untuk menjaga skin barrier?',
    'Bantu susun rutinitas pagi & malam untuk kulit berminyak dan berjerawat',
    'Jelaskan cara kerja tabir surya (SPF) secara sederhana',
    'Bantu saya menulis ringkasan catatan belajar yang rapi',
  ],
  en: [
    'Explain how Niacinamide supports the skin barrier.',
    'Build a gentle AM/PM routine for oily, acne-prone skin.',
    'Explain how sunscreen SPF works in simple terms.',
    'Help me brainstorm 5 clear study tips.',
  ],
};

function getWelcomeMessage(isId: boolean): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    badge: isId ? 'Lumi AI · Asisten Umum & Skincare' : 'Lumi AI · General & Skincare Assistant',
    content: isId
      ? 'Halo! Aku **Lumi**, asisten AI di SkinWise AI. Kamu bisa bertanya apa saja — mulai dari pertanyaan umum, penulisan, terjemahan, hingga konsultasi bahan skincare (INCI), hasil scan, dan rutinitas harian. Silakan ketik pertanyaanmu di bawah!'
      : "Hi! I'm **Lumi**, your AI assistant in SkinWise AI. Ask me anything — from general questions, writing, and translation to skincare ingredients (INCI), scan results, and daily routines!",
  };
}

export const AssistantPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [includeSkinProfile, setIncludeSkinProfile] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastSendStatus, setLastSendStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [lastErrorCondition, setLastErrorCondition] = useState<BubbleBreakCondition | null>(null);
  const [lastContext, setLastContext] = useState<AssistantChatResponseDto['context_attached'] | null>(
    null
  );
  const { authUser, authInitializing, language } = useAppState();
  const isId = language === 'id';
  const suggestedQuestions = SUGGESTED_QUESTIONS_BY_LANG[language];
  const [aiStatus, setAiStatus] = useState<AIStatusDto | null>(null);
  const [maintenanceReason, setMaintenanceReason] = useState<MaintenanceReason | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const checkingStatusRef = useRef(false);
  const autoPollAttemptsRef = useRef(0);
  const isAuthenticated = Boolean(authUser);
  const isMaintenanceActive = Boolean(maintenanceReason);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const checkAiStatus = useCallback(
    async (isManualRetry = false) => {
      if (!authUser) {
        setAiStatus(null);
        setMaintenanceReason(null);
        return;
      }
      if (checkingStatusRef.current) return;
      checkingStatusRef.current = true;
      setCheckingStatus(true);
      try {
        const st = await assistantService.getStatus();
        setAiStatus(st);
        const evalResult = evaluateAiStatusForMaintenance(st);
        if (evalResult.inMaintenance) {
          setMaintenanceReason(evalResult.reason);
        } else {
          setMaintenanceReason(null);
          autoPollAttemptsRef.current = 0;
          if (isManualRetry) {
            setLastSendStatus('idle');
            setLastErrorCondition(null);
          }
        }
      } catch (err) {
        if (err instanceof ApiClientError) {
          if (err.code === 'NETWORK_ERROR' && !isManualRetry) {
            // Do not mark provider permanently down on a transient network error
            return;
          }
          if (err.status >= 500 || err.code === 'BACKEND_UNAVAILABLE') {
            setMaintenanceReason('server_unavailable');
          }
        }
      } finally {
        checkingStatusRef.current = false;
        setCheckingStatus(false);
      }
    },
    [authUser],
  );

  useEffect(() => {
    if (authInitializing) return;
    if (!authUser) {
      setAiStatus(null);
      setMaintenanceReason(null);
      return;
    }
    void checkAiStatus(false);
  }, [authUser, authInitializing, checkAiStatus]);

  // Bounded automatic recovery check while in maintenance mode (max 6 checks, every 20s)
  useEffect(() => {
    if (!isMaintenanceActive || !authUser) return;
    if (autoPollAttemptsRef.current >= 6) return;
    const timer = window.setInterval(() => {
      if (autoPollAttemptsRef.current >= 6) {
        window.clearInterval(timer);
        return;
      }
      autoPollAttemptsRef.current += 1;
      void checkAiStatus(false);
    }, 20000);
    return () => window.clearInterval(timer);
  }, [isMaintenanceActive, authUser, checkAiStatus]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [getWelcomeMessage(language === 'id')];
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage errors
    }
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const buildHistoryPayload = (source: ChatMessage[]): AssistantHistoryItem[] =>
    source
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));

  const sendWithHistory = async (promptText: string, baseMessages: ChatMessage[], appendUser: boolean) => {
    const q = promptText.trim();
    if (!q || sending) return;
    const nextMessages = appendUser
      ? [...baseMessages, { id: `u-${Date.now()}`, role: 'user' as const, content: q }]
      : baseMessages;
    setMessages(nextMessages);
    if (appendUser) setInput('');
    setLastSendStatus('idle');
    setLastErrorCondition(null);
    setSending(true);
    try {
      const history = buildHistoryPayload(baseMessages);
      const res = await assistantService.chat(q, {
        history,
        include_skin_profile: includeSkinProfile,
        language,
      });
      setLastContext(res.context_attached);
      setLastSendStatus(res.provider_status === 'connected' ? 'success' : 'error');
      if (res.provider_status !== 'connected') {
        const classified = classifyChatFailureToMaintenance(res.error_code);
        if (classified.triggerMaintenance) {
          setMaintenanceReason(classified.reason);
        }
        const ec = (res.error_code || '').toLowerCase();
        if (ec.includes('timeout')) {
          setLastErrorCondition('TIMEOUT');
        } else if (ec.includes('429') || ec.includes('rate')) {
          setLastErrorCondition('RATE_LIMIT');
        } else if (ec.includes('503') || ec.includes('maintenance')) {
          setLastErrorCondition('MAINTENANCE');
        } else {
          setLastErrorCondition('AI_PROVIDER_UNAVAILABLE');
        }
      } else {
        setMaintenanceReason(null);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          badge:
            res.provider_status === 'connected'
              ? `Lumi AI (${res.provider_name}${res.model ? ` · ${res.model}` : ''})`
              : isId
                ? 'Lumi Sedang Pemulihan'
                : 'Lumi Recovering',
          content:
            res.provider_status === 'connected'
              ? res.reply
              : isId
                ? 'Lumi sedang beristirahat sebentar karena layanan AI belum siap. Riwayat percakapanmu tetap aman dan dapat dilanjutkan setelah Lumi pulih.'
                : 'Lumi is taking a short break while the AI service recovers. Your conversation history is safely preserved.',
          isError: res.provider_status !== 'connected',
          retryPrompt: res.provider_status !== 'connected' ? q : undefined,
        },
      ]);
    } catch (err) {
      setLastSendStatus('error');
      if (err instanceof ApiClientError) {
        const classified = classifyChatFailureToMaintenance(err.code, err.status);
        if (classified.triggerMaintenance) {
          setMaintenanceReason(classified.reason);
        }
        if (err.code === 'NETWORK_ERROR') {
          setLastErrorCondition('NETWORK_ERROR');
        } else if (err.code === 'REQUEST_TIMEOUT') {
          setLastErrorCondition('TIMEOUT');
        } else if (err.status === 429) {
          setLastErrorCondition('RATE_LIMIT');
        } else if (err.status === 503 || err.code === 'BACKEND_UNAVAILABLE') {
          setLastErrorCondition('MAINTENANCE');
        } else {
          setLastErrorCondition('TEMPORARILY_UNAVAILABLE');
        }
      } else {
        setLastErrorCondition('AI_PROVIDER_UNAVAILABLE');
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now() + 1}`,
          role: 'assistant',
          badge: isId ? 'Kesalahan Koneksi / Autentikasi' : 'Authentication / Request Error',
          content:
            err instanceof Error
              ? err.message
              : isId
                ? 'Silakan login untuk menggunakan Lumi AI Assistant.'
                : 'Please sign in to query the personalized AI Skincare Assistant.',
          isError: true,
          retryPrompt: q,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSend = (text: string) => {
    void sendWithHistory(text, messages, true);
  };

  const handleNewConversation = () => {
    const fresh = [getWelcomeMessage(isId)];
    setMessages(fresh);
    setLastContext(null);
    setLastSendStatus('idle');
    try {
      window.sessionStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleRegenerate = () => {
    if (sending) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const realUserIdx = messages.length - 1 - lastUserIdx;
    const prompt = messages[realUserIdx].content;
    const trimmed = messages.slice(0, realUserIdx + 1);
    const priorHistoryMessages = messages.slice(0, realUserIdx);
    setMessages(trimmed);
    void sendWithHistory(prompt, priorHistoryMessages, true);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    } catch {
      // Ignore clipboard permission errors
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
        title={isId ? 'Lumi AI Assistant' : 'Lumi AI Assistant'}
        description={
          isId
            ? 'Asisten AI serbaguna dengan keahlian khusus skincare, kandungan INCI, rutinitas harian, dan kesehatan kulit.'
            : 'General conversational AI assistant specialized in skincare, INCI ingredients, routines, and skin health.'
        }
        badge={isId ? 'GENERAL AI × SKINCARE' : 'GENERAL AI × SKINCARE'}
        breadcrumbs={[{ label: isId ? 'Asisten Lumi' : 'Lumi Assistant' }, { label: 'Chat' }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--sw-text-primary)]">
              <input
                type="checkbox"
                checked={includeSkinProfile}
                onChange={(e) => setIncludeSkinProfile(e.target.checked)}
              />
              <span>{isId ? 'Personalisasi Skin Profile' : 'Use Skin Profile'}</span>
            </label>
            <button
              type="button"
              onClick={handleNewConversation}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Percakapan Baru' : 'New Chat'}</span>
            </button>
          </div>
        }
      />

      {isMaintenanceActive && maintenanceReason && (
        <LumiMaintenanceCard
          reason={maintenanceReason}
          checking={checkingStatus}
          onRetry={() => void checkAiStatus(true)}
        />
      )}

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
              : isMaintenanceActive
                ? 'Lumi sedang dalam pemulihan.'
                : aiStatus?.overall_status === 'ready'
                  ? 'LLM Provider Ready'
                  : 'Memeriksa Status AI...'}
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

        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {messages.map((m, idx) => {
            const isLastAssistant = m.role === 'assistant' && idx === messages.length - 1 && m.id !== 'welcome';
            return (
              <div
                key={m.id}
                className={`rounded-clinical border p-3.5 text-xs ${
                  m.role === 'user'
                    ? 'ml-auto max-w-xl border-[#5369D9] bg-[#5369D9] text-white'
                    : 'max-w-2xl border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bot className="h-3.5 w-3.5 text-[var(--sw-text-accent)]" />
                      <span className="font-semibold text-[var(--sw-text-accent)]">{m.badge}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(m.id, m.content)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--sw-text-muted)] hover:text-[var(--sw-text-primary)]"
                      >
                        {copiedId === m.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === m.id ? (isId ? 'Disalin' : 'Copied') : isId ? 'Salin' : 'Copy'}</span>
                      </button>
                      {isLastAssistant && (
                        <button
                          type="button"
                          onClick={handleRegenerate}
                          disabled={sending || isMaintenanceActive}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5369D9] hover:underline disabled:opacity-50"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>{isId ? 'Buat Ulang' : 'Regenerate'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {m.role === 'assistant' ? (
                  <MarkdownText content={m.content} />
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                )}
                {m.isError && m.retryPrompt && (
                  <button
                    type="button"
                    onClick={() => handleSend(m.retryPrompt!)}
                    disabled={sending}
                    className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#5369D9]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#5369D9] hover:bg-[#5369D9] hover:text-white"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{isId ? 'Coba Lagi' : 'Retry'}</span>
                  </button>
                )}
              </div>
            );
          })}
          {sending && (
            <div className="max-w-xs rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-3.5 py-2.5 text-xs text-[var(--sw-text-secondary)]">
              {isId ? 'Lumi sedang mengetik jawaban...' : 'Lumi is thinking...'}
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={sending || isMaintenanceActive}
              onClick={() => handleSend(q)}
              className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-muted hover:border-sage/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isMaintenanceActive) {
              handleSend(input);
            }
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            disabled={sending || isMaintenanceActive}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isMaintenanceActive
                ? isId
                  ? 'Chat dinonaktifkan sementara — Lumi sedang dalam pemulihan.'
                  : 'Chat temporarily paused while Lumi recovers.'
                : isId
                  ? 'Tanyakan tentang bahan aktif, hasil scan, atau rutinitas...'
                  : 'Ask about an ingredient, analysis result, or routine...'
            }
            className="flex-1 rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink disabled:cursor-not-allowed disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || isMaintenanceActive || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{sending ? (isId ? 'Mengirim...' : 'Sending...') : isId ? 'Kirim' : 'Send'}</span>
          </button>
        </form>
      </div>

      {!isMaintenanceActive && lastSendStatus === 'error' && lastErrorCondition && (
        <LittleBubbleBreak
          condition={lastErrorCondition}
          compact
          onRetry={handleRegenerate}
        />
      )}
    </div>
  );
};
