import { useState } from 'react';
import { Check, Sparkles, AlertCircle } from 'lucide-react';
import { Badge } from './Badge';
import type { RoutineStep } from '../../api/types';

interface RoutineCardProps {
  title: string;
  steps: RoutineStep[];
  gapsNote?: string | null;
  onStepClick?: (sourceReelId: string) => void;
  className?: string;
}

export function RoutineCard({
  title,
  steps,
  gapsNote,
  onStepClick,
  className = '',
}: RoutineCardProps) {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  return (
    <div
      className={`bg-white border-2 border-ink rounded-[28px] p-6 sm:p-8 sticker-shadow max-w-2xl w-full select-none ${className}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-accent" />
        <span className="font-sans text-xs font-bold uppercase tracking-wider text-ink-muted">
          Generated Protocol
        </span>
      </div>

      <h3 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink mb-6 tracking-tight">
        {title}
      </h3>

      {/* Gaps Banner if any */}
      {gapsNote && (
        <div className="mb-6 p-4 rounded-2xl bg-[#FFEAA7] border-2 border-ink flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-sans text-ink leading-relaxed">
            {gapsNote}
          </p>
        </div>
      )}

      {/* Steps List */}
      <div className="flex flex-col gap-4">
        {steps.map((step) => {
          const isDone = !!completedSteps[step.step_number];

          return (
            <div
              key={step.step_number}
              className={`p-4 rounded-2xl border-2 border-ink transition-all ${
                isDone ? 'bg-[#F5EEDB] opacity-75' : 'bg-canvas'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleStep(step.step_number)}
                  aria-label={`Mark step ${step.step_number} as ${isDone ? 'incomplete' : 'complete'}`}
                  className={`mt-0.5 w-6 h-6 rounded-lg border-2 border-ink flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isDone ? 'bg-deepgreen text-white' : 'bg-white hover:bg-primary-yellow'
                  }`}
                >
                  {isDone && <Check className="w-4 h-4" />}
                </button>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <span
                      className={`font-sans font-bold text-sm sm:text-base text-ink ${
                        isDone ? 'line-through text-ink-muted' : ''
                      }`}
                    >
                      Step {step.step_number}: {step.title}
                    </span>

                    {step.from_saves ? (
                      <Badge variant="pastel" pastelColor="#A9D5B5">
                        From your saves
                      </Badge>
                    ) : (
                      <Badge variant="accent">AI Suggested</Badge>
                    )}
                  </div>

                  <p className="font-sans text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {step.description}
                  </p>

                  {step.source_reel_id && onStepClick && (
                    <button
                      type="button"
                      onClick={() => onStepClick(step.source_reel_id!)}
                      className="mt-2 text-xs font-bold text-[#9A3412] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>View source save</span>
                      <span>↗</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
