import { useState } from 'react';
import { Check, Sparkles, AlertCircle, Info, ExternalLink } from 'lucide-react';
import { Badge } from './Badge';
import type {
  RoutineSection,
  RoutineStep,
  RoutineResolvedSource,
  RoutineResponse,
} from '../../api/types';

interface RoutineCardProps {
  routine?: RoutineResponse;
  title?: string;
  summary?: string;
  sections?: RoutineSection[];
  steps?: RoutineStep[];
  gaps?: string[];
  gapsNote?: string | null;
  disclaimer?: string;
  onStepClick?: (sourceReelId: string) => void;
  onSelectSource?: (source: RoutineResolvedSource) => void;
  className?: string;
}

export function RoutineCard({
  routine,
  title,
  summary,
  sections,
  steps,
  gaps,
  gapsNote,
  disclaimer,
  onStepClick,
  onSelectSource,
  className = '',
}: RoutineCardProps) {
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  const effectiveTitle = routine?.title || title || 'Your Personalized Routine';
  const effectiveSummary = routine?.summary || summary;
  const effectiveSections = routine?.sections || sections;
  const effectiveSteps = steps;
  const effectiveGaps = routine?.gaps || gaps;
  const effectiveGapsNote = gapsNote;
  const effectiveDisclaimer =
    routine?.disclaimer ||
    disclaimer ||
    'Generated based on your personal lore. Always consult professionals for health, fitness, or financial guidance.';

  const toggleItem = (key: string) => {
    setCompletedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Harmonize sections and steps
  const displaySections: RoutineSection[] =
    effectiveSections && effectiveSections.length > 0
      ? effectiveSections
      : effectiveSteps && effectiveSteps.length > 0
        ? [
            {
              label: 'Protocol Steps',
              time_of_day: null,
              items: effectiveSteps.map((s, idx) => ({
                text: `${s.title ? `${s.title}: ` : ''}${s.description}`,
                source_numbers: s.source_reel_id ? [idx + 1] : [],
                from_saves: s.from_saves,
                sources: s.source_reel_id
                  ? [
                      {
                        reel_id: s.source_reel_id,
                        title: s.title || `Save ${idx + 1}`,
                        thumbnail_url: null,
                        permalink: '',
                      },
                    ]
                  : undefined,
              })),
            },
          ]
        : [];

  const displayGaps =
    effectiveGaps && effectiveGaps.length > 0
      ? effectiveGaps
      : effectiveGapsNote
        ? [effectiveGapsNote]
        : [];

  return (
    <div
      className={`bg-white border-2 border-ink rounded-[28px] p-6 sm:p-8 sticker-shadow max-w-2xl w-full select-none space-y-6 ${className}`}
    >
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-[#9A3412]" />
          <span className="font-sans text-xs font-bold uppercase tracking-wider text-ink">
            Personal Lore Routine
          </span>
        </div>

        <h3 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink tracking-tight">
          {effectiveTitle}
        </h3>

        {effectiveSummary && (
          <p className="mt-2 text-sm text-ink-muted leading-relaxed font-sans">
            {effectiveSummary}
          </p>
        )}
      </div>

      {/* Sections and Items */}
      <div className="space-y-6">
        {displaySections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-3">
            <div className="flex items-center justify-between border-b border-ink/10 pb-1.5">
              <h4 className="font-fraunces font-bold text-base text-ink">
                {section.label}
              </h4>
              {section.time_of_day && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-canvas border border-ink text-ink-muted">
                  {section.time_of_day}
                </span>
              )}
            </div>

            <div className="space-y-3">
              {section.items.map((item, iIdx) => {
                const itemKey = `${sIdx}-${iIdx}`;
                const isDone = !!completedItems[itemKey];

                return (
                  <div
                    key={itemKey}
                    className={`p-4 rounded-2xl border-2 border-ink transition-all ${
                      isDone ? 'bg-[#F5EEDB] opacity-75' : 'bg-canvas'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        onClick={() => toggleItem(itemKey)}
                        aria-label={`Mark item as ${isDone ? 'incomplete' : 'complete'}`}
                        className={`mt-0.5 w-6 h-6 rounded-lg border-2 border-ink flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          isDone ? 'bg-deepgreen text-white' : 'bg-white hover:bg-primary-yellow'
                        }`}
                      >
                        {isDone && <Check className="w-4 h-4" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                          <p
                            className={`font-sans font-medium text-sm text-ink leading-relaxed ${
                              isDone ? 'line-through text-ink-muted' : ''
                            }`}
                          >
                            {item.text}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap pt-1">
                          {item.from_saves ? (
                            <Badge variant="pastel" pastelColor="#A9D5B5">
                              From your saves
                            </Badge>
                          ) : (
                            <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full border-2 border-dashed border-ink bg-white text-ink">
                              not from your saves
                            </span>
                          )}

                          {item.sources && item.sources.length > 0 && (onStepClick || onSelectSource) && (
                            <div className="flex items-center gap-1.5">
                              {item.sources.map((src, srcIdx) => (
                                <button
                                  key={srcIdx}
                                  type="button"
                                  onClick={() => {
                                    onSelectSource?.(src);
                                    if (onStepClick) onStepClick(src.reel_id || src.vault_id || '');
                                  }}
                                  className="text-xs font-bold text-ink underline inline-flex items-center gap-1 cursor-pointer hover:opacity-80"
                                >
                                  <span>{src.title || 'View save'}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Gaps in Lore (Handwritten Note style) */}
      {displayGaps.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#FFEAA7] border-2 border-ink space-y-1.5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-ink shrink-0" />
            <span className="font-sans text-xs font-bold uppercase tracking-wider text-ink">
              Gaps in your lore
            </span>
          </div>
          <div className="font-caveat text-lg text-ink leading-snug pl-6">
            {displayGaps.map((gap: string, gIdx: number) => (
              <p key={gIdx}>✦ {gap}</p>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer - ALWAYS visible per PRD 5.7 */}
      {effectiveDisclaimer && (
        <div className="pt-2 border-t border-ink/10 flex items-start gap-2 text-ink-muted text-xs leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-ink-muted" />
          <p className="italic">{effectiveDisclaimer}</p>
        </div>
      )}
    </div>
  );
}
