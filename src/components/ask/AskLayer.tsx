import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Send,
  Loader2,
  Calendar,
  AlertCircle,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../../api/client';
import { RoutineCard } from '../ui/RoutineCard';
import { Button } from '../ui/Button';
import type {
  ChatSource,
  ProposedAction,
  RoutineResponse,
} from '../../api/types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  proposedActions?: ProposedAction[];
  routine?: RoutineResponse;
}

interface AskLayerProps {
  isOpen: boolean;
  initialQuery?: string | null;
  activeCollectionId?: string | null;
  activeCollectionName?: string | null;
  onClose: () => void;
  onOpenSaveDetail: (vaultId: string) => void;
  onSuccessAction?: (message: string) => void;
  isDetailOpen?: boolean;
}

const STORAGE_KEY = 'relore_chat_history_v1';

export function AskLayer({
  isOpen,
  initialQuery,
  activeCollectionId,
  activeCollectionName,
  onClose,
  onOpenSaveDetail,
  onSuccessAction,
  isDetailOpen = false,
}: AskLayerProps) {
  const queryClient = useQueryClient();
  const [input, setInput] = useState('');
  const [isRoutineMode, setIsRoutineMode] = useState(false);
  const [collectionScope, setCollectionScope] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Initialize messages from sessionStorage
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return [];
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [prevQuery, setPrevQuery] = useState(initialQuery);
  const [prevCollectionId, setPrevCollectionId] = useState(activeCollectionId);

  if (initialQuery !== prevQuery) {
    setPrevQuery(initialQuery);
    if (initialQuery) {
      setInput(initialQuery);
    }
  }

  if (activeCollectionId !== prevCollectionId) {
    setPrevCollectionId(activeCollectionId);
    if (activeCollectionId && activeCollectionName) {
      setCollectionScope({ id: activeCollectionId, name: activeCollectionName });
    }
  }

  // Save to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  // Close on Escape key (only if save detail drawer is not currently open)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isDetailOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDetailOpen, onClose]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Chat Mutation
  const chatMutation = useMutation({
    mutationFn: async ({
      text,
      history,
      colId,
    }: {
      text: string;
      history: Array<{ role: 'user' | 'assistant'; content: string }>;
      colId?: string;
    }) => {
      return await api.chat(text, history, colId);
    },
    onSuccess: (data) => {
      setErrorMessage(null);
      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        sources: data.sources || [],
        proposedActions: data.proposed_actions || [],
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.statusCode === 429) {
        const retrySec = err.retryAfterSeconds || 3600;
        setErrorMessage(
          `You've reached your hourly chat limit (${retrySec > 60 ? `${Math.ceil(retrySec / 60)} minutes` : `${retrySec} seconds`} cooldown). Please wait before asking again.`
        );
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to receive answer. Please check your network and retry.');
      }
    },
  });

  // Routine Mutation
  const routineMutation = useMutation({
    mutationFn: async (text: string) => {
      return await api.routine(text);
    },
    onSuccess: (data) => {
      setErrorMessage(null);
      const routineMessage: Message = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: data.summary || data.title,
        routine: data,
      };
      setMessages((prev) => [...prev, routineMessage]);
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.statusCode === 429) {
        setErrorMessage('You have reached the hourly routine limit (10 per hour). Please try again later.');
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to generate routine. Please try again.');
      }
    },
  });

  // Confirm Action Mutation
  const confirmActionMutation = useMutation({
    mutationFn: async (actions: ProposedAction[]) => {
      return await api.confirmChatActions(
        actions.map((a) => ({
          type: a.type,
          vault_entry_id: a.vault_entry_id,
          collection_id: a.collection_id,
        }))
      );
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['vault'] });
      onSuccessAction?.(data.summary || 'Applied proposed collection changes ✦');
    },
  });

  const isPending = chatMutation.isPending || routineMutation.isPending;

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isPending) return;

    setErrorMessage(null);
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (isRoutineMode) {
      routineMutation.mutate(trimmed);
    } else {
      // Build server history: last 6 turns (role: user/assistant, content)
      const recentHistory = messages
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      chatMutation.mutate({
        text: trimmed,
        history: recentHistory,
        colId: collectionScope?.id,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
  };

  /**
   * Safe Text Formatter (PRD 5.7 & 9):
   * NEVER parses HTML. Parses markdown-style bold (**text**) and [n] citations into clickable chips.
   */
  const renderSafeAnswerText = (text: string, sources: ChatSource[] = []) => {
    const paragraphs = text.split('\n\n');

    return (
      <div className="space-y-3 font-sans text-sm sm:text-base text-ink leading-relaxed">
        {paragraphs.map((p, pIdx) => {
          // Tokenize by citation pattern [1], [2] and bold **text**
          const parts = p.split(/(\[\d+\]|\*\*[^*]+\*\*)/g);

          return (
            <p key={pIdx}>
              {parts.map((part, partIdx) => {
                // Citation token: [1], [2], etc.
                const citMatch = part.match(/^\[(\d+)\]$/);
                if (citMatch) {
                  const citNum = parseInt(citMatch[1], 10);
                  const source = sources[citNum - 1];

                  return (
                    <button
                      key={partIdx}
                      type="button"
                      aria-label={`Citation [${citNum}]`}
                      onClick={() => {
                        if (source?.vault_id || source?.reel_id) {
                          onOpenSaveDetail(source.vault_id || source.reel_id);
                        }
                      }}
                      title={source ? source.title : `Source [${citNum}]`}
                      className="inline-flex items-center justify-center mx-1 px-1.5 py-0.2 rounded-md bg-[#FFEAA7] border border-ink text-xs font-bold text-ink hover:bg-accent hover:text-white transition-colors cursor-pointer select-none align-middle"
                    >
                      [{citNum}]
                    </button>
                  );
                }

                // Bold token: **text**
                if (part.startsWith('**') && part.endsWith('**')) {
                  const boldText = part.slice(2, -2);
                  return <strong key={partIdx} className="font-bold text-ink">{boldText}</strong>;
                }

                // Literal text (HTML special chars remain pure literal strings)
                return <span key={partIdx}>{part}</span>;
              })}
            </p>
          );
        })}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Container (Desktop Right / Mobile Bottom Drawer) */}
      <div
        className="fixed z-50 inset-y-0 right-0 w-full sm:w-[480px] lg:w-[480px] xl:w-[500px] bg-canvas border-l-2 border-ink shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Ask your lore"
      >
        {/* Layer Header */}
        <div className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-fraunces font-bold text-lg text-ink">
              Ask your lore
            </h2>
            <span className="text-[#9A3412] font-bold">✦</span>

            {/* Removable Scope Pill */}
            {collectionScope && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-canvas border border-ink text-xs font-bold text-ink">
                <span>In: {collectionScope.name}</span>
                <button
                  type="button"
                  onClick={() => setCollectionScope(null)}
                  aria-label="Remove collection filter"
                  className="hover:text-[#9A3412] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close ask panel"
            className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Conversation Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white border-2 border-ink flex items-center justify-center mx-auto sticker-shadow">
                <span className="text-3xl text-[#9A3412]">✦</span>
              </div>
              <div>
                <h3 className="font-fraunces text-xl font-bold text-ink">
                  Ask anything about your saves
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted max-w-sm mx-auto mt-1 leading-relaxed">
                  Relore cross-references your Instagram saves, extracting exact steps, recipes, workouts, and products.
                </p>
              </div>

              {/* Quick Prompt Starters */}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {[
                  'Build a routine',
                  'What did I save about pasta recipes?',
                  'Recommend movies from my watchlist',
                  'Show my Inbox',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleQuickPrompt(prompt)}
                    className="px-3 py-1.5 rounded-full bg-white border-2 border-ink text-xs font-bold text-ink hover:bg-canvas transition-colors sticker-shadow cursor-pointer select-none"
                  >
                    ✦ {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message List */}
          {messages.map((msg) => (
            <div key={msg.id} className="space-y-4">
              {msg.role === 'user' ? (
                /* User Bubble */
                <div className="flex justify-end">
                  <div className="bg-ink text-canvas border-2 border-ink rounded-[22px] rounded-br-xs px-5 py-3 max-w-[85%] sm:max-w-md sticker-shadow">
                    <p className="font-sans text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ) : (
                /* Assistant Bubble */
                <div className="space-y-4">
                  {/* Routine Card if present */}
                  {msg.routine ? (
                    <RoutineCard
                      title={msg.routine.title}
                      summary={msg.routine.summary}
                      sections={msg.routine.sections}
                      gaps={msg.routine.gaps}
                      disclaimer={msg.routine.disclaimer}
                      onStepClick={(id) => onOpenSaveDetail(id)}
                    />
                  ) : (
                    /* Regular Answer Card */
                    <div className="bg-white border-2 border-ink rounded-[24px] rounded-tl-xs p-5 sm:p-6 sticker-shadow space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-ink text-primary-yellow flex items-center justify-center text-xs font-bold border border-ink">
                          ✦
                        </div>
                        <span className="font-fraunces font-bold text-sm text-ink">
                          relore assistant
                        </span>
                      </div>

                      {renderSafeAnswerText(msg.content, msg.sources)}
                    </div>
                  )}

                  {/* Sources Carousel: "From your saves (N)" */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="space-y-2 pl-2">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold text-ink-muted uppercase tracking-wider">
                        <span>From your saves ({msg.sources.length})</span>
                      </h3>

                      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                        {msg.sources.map((src, srcIdx) => (
                          <div
                            key={srcIdx}
                            className="bg-white border-2 border-ink rounded-2xl p-2.5 flex items-center gap-3 min-w-[240px] max-w-xs shrink-0 sticker-shadow shadow-sm"
                          >
                            <div className="w-12 h-12 rounded-xl border border-ink overflow-hidden bg-[#EFE8D8] shrink-0">
                              {src.thumbnail_url ? (
                                <img
                                  src={src.thumbnail_url}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#9A3412] font-bold">
                                  ✦
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-bold text-[#9A3412]">
                                [{srcIdx + 1}]
                              </span>
                              <p className="font-sans font-bold text-xs text-ink truncate">
                                {src.title}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenSaveDetail(src.vault_id || src.reel_id)
                                }
                                className="text-[11px] font-bold text-ink underline flex items-center gap-1 mt-0.5 cursor-pointer hover:opacity-80"
                              >
                                <span>Open save</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Proposed Actions Confirmation Card */}
                  {msg.proposedActions && msg.proposedActions.length > 0 && (
                    <div className="bg-[#FFF8F7] border-2 border-ink rounded-2xl p-4 sm:p-5 sticker-shadow space-y-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <h3 className="font-fraunces font-bold text-sm text-ink">
                          Suggested Organization
                        </h3>
                      </div>

                      <div className="space-y-1.5 text-xs text-ink">
                        {msg.proposedActions.map((act, aIdx) => (
                          <div key={aIdx} className="flex items-center gap-2">
                            <span>✦</span>
                            <span>
                              {act.type === 'add_to_collection' ? 'File' : 'Remove'}{' '}
                              <strong>{act.reel_title || 'save'}</strong> in{' '}
                              <strong>{act.collection_name || 'folder'}</strong>
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            confirmActionMutation.mutate(msg.proposedActions!)
                          }
                          isLoading={confirmActionMutation.isPending}
                        >
                          Confirm & Apply
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Thinking State */}
          {isPending && (
            <div className="bg-white border-2 border-ink rounded-[24px] rounded-tl-xs p-5 sticker-shadow max-w-sm space-y-3">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-accent animate-spin" />
                <span className="font-fraunces font-bold text-sm text-ink">
                  {isRoutineMode ? 'Synthesizing routine...' : 'Thinking...'}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Synthesizing knowledge from your saved reels and transcripts...
              </p>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="bg-[#FFF8F7] border-2 border-ink rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[#B91C1C]">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={handleSend}
                  className="text-xs font-bold text-ink underline cursor-pointer"
                >
                  Retry request
                </button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Composer Footer */}
        <div className="p-4 sm:px-5 sm:pt-5 pb-28 sm:pb-28 lg:pb-5 border-t-2 border-ink bg-white shrink-0 space-y-3">
          {/* Controls: Mode Switch and Scope */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {/* Routine Mode Toggle Chip */}
            <button
              type="button"
              onClick={() => setIsRoutineMode(!isRoutineMode)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border-2 border-ink transition-colors cursor-pointer select-none ${
                isRoutineMode
                  ? 'bg-primary-yellow text-ink'
                  : 'bg-canvas text-ink-muted hover:text-ink'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Routine Mode</span>
              {isRoutineMode && <span className="text-[10px]">●</span>}
            </button>

            {/* Clear History */}
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  sessionStorage.removeItem(STORAGE_KEY);
                }}
                className="text-xs font-bold text-ink-muted hover:text-ink flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear chat</span>
              </button>
            )}
          </div>

          {/* Input Box */}
          <div className="relative border-2 border-ink rounded-2xl bg-canvas focus-within:ring-3 focus-within:ring-accent overflow-hidden transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={2000}
              placeholder={
                isRoutineMode
                  ? 'Describe the routine you want to build (e.g. 3-step morning skincare)...'
                  : 'Ask about any saved reel or topic...'
              }
              rows={2}
              className="w-full bg-transparent px-4 py-3 text-sm sm:text-base text-ink placeholder:text-ink-faint focus:outline-none resize-none font-sans"
            />

            <div className="px-3 pb-2 flex items-center justify-between">
              {/* Character counter (visible when approaching limit) */}
              <span className="text-[11px] text-ink-muted">
                {input.length > 1800 ? `${input.length}/2000` : ''}
              </span>

              <button
                type="button"
                onClick={handleSend}
                disabled={!input.trim() || isPending}
                aria-label="Send message"
                className="p-2 rounded-xl bg-ink text-canvas hover:bg-[#3d3834] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-ring transition-transform active:scale-95 ml-auto"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
