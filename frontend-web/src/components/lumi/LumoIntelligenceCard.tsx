import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, FlaskConical, Sparkles, X } from 'lucide-react';
import { LumoMascot } from '@/components/brand/LumoMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { assistantService } from '@/services/assistant-service';
import { hasInMemoryAccessToken } from '@/services/api-client';
import { playSoftClick } from '@/services/sound-effects';

export interface LumoIntelligenceCardProps {
  contextTitle: string;
  insight: string;
  suggestedQuestions: string[];
  labHint?: string;
}

export const LumoIntelligenceCard: React.FC<LumoIntelligenceCardProps> = ({
  contextTitle,
  insight,
  suggestedQuestions,
  labHint = "Open Lumo's Lab",
}) => {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (dismissed) return null;

  const handleAsk = async (question: string) => {
    playSoftClick();
    setErrorMsg(null);
    if (!hasInMemoryAccessToken()) {
      setReply(
        `Sign in to ask live AI follow-ups about "${question}", or explore verified data directly in Lumo's Lab.`,
      );
      return;
    }
    setLoading(true);
    try {
      const res = await assistantService.chat(question);
      setReply(res.reply);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach AI assistant right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="clinical-card p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <LumoMascot
            size="sm"
            mood={loading ? 'thinking' : errorMsg ? 'warning' : 'explaining'}
            className="w-10 sm:w-11"
          />
          <div>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--sw-text-primary)]">
              <FlaskConical className="h-3.5 w-3.5 text-[#5369D9]" />
              <span>Lumo · {contextTitle}</span>
            </div>
            {minimized && (
              <p className="text-[11px] text-[var(--sw-text-secondary)]">{insight}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('/lumo-lab')}
            className="inline-flex items-center gap-1 rounded-full border border-[#63D6CE]/50 bg-[#5369D9]/15 px-2.5 py-1 text-[11px] font-bold text-[var(--sw-text-accent)] hover:bg-[#5369D9] hover:text-white"
          >
            <Sparkles className="h-3 w-3" />
            <span>{labHint}</span>
          </button>
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            aria-label={minimized ? 'Expand Lumo insight' : 'Minimize Lumo insight'}
            className="rounded-lg p-1 text-[var(--sw-text-muted)] hover:bg-[var(--sw-surface-elevated)] hover:text-[var(--sw-text-primary)]"
          >
            {minimized ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Close Lumo insight"
            className="rounded-lg p-1 text-[var(--sw-text-muted)] hover:bg-[var(--sw-surface-elevated)] hover:text-[var(--sw-text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="mt-3 space-y-2.5">
          <LumiSpeechBubble tailSide="none" className="bg-[var(--sw-surface-elevated)]/90">
            <p className="text-xs leading-relaxed text-[var(--sw-text-primary)]">
              {loading ? 'Lumo is reviewing your question…' : reply ?? insight}
            </p>
            {errorMsg && (
              <p className="mt-1 text-[11px] font-medium text-[#FFB6A1]">{errorMsg}</p>
            )}
          </LumiSpeechBubble>

          <div className="flex flex-wrap items-center gap-1.5">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => void handleAsk(q)}
                className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-2.5 py-1 text-[11px] font-semibold text-[var(--sw-text-secondary)] transition-colors hover:border-[#63D6CE] hover:text-[var(--sw-text-primary)] disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
