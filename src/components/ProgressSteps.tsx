'use client';

import { Check } from 'lucide-react';
import { WizardStep } from '@/types/database';

interface ProgressStepsProps {
  currentStep: WizardStep;
  characterCount?: number;
  locationCount?: number;
  eventCount?: number;
}

const STEPS: { key: WizardStep; label: string; shortLabel: string }[] = [
  { key: 'upload', label: 'Upload', shortLabel: '📜' },
  { key: 'processing', label: 'Analysis', shortLabel: '🔮' },
  { key: 'review_work', label: 'Work Details', shortLabel: '📖' },
  { key: 'review_characters', label: 'Characters', shortLabel: '👥' },
  { key: 'review_locations', label: 'Locations', shortLabel: '🗺️' },
  { key: 'review_events', label: 'Events', shortLabel: '⏳' },
  { key: 'complete', label: 'Complete', shortLabel: '✨' },
];

export function ProgressSteps({ 
  currentStep, 
  characterCount = 0, 
  locationCount = 0, 
  eventCount = 0 
}: ProgressStepsProps) {
  const currentIndex = STEPS.findIndex(s => s.key === currentStep);

  const getStepStatus = (index: number) => {
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'active';
    return 'pending';
  };

  const getStepLabel = (step: typeof STEPS[0], index: number) => {
    if (step.key === 'review_characters' && characterCount > 0) {
      return `${step.label} (${characterCount})`;
    }
    if (step.key === 'review_locations' && locationCount > 0) {
      return `${step.label} (${locationCount})`;
    }
    if (step.key === 'review_events' && eventCount > 0) {
      return `${step.label} (${eventCount})`;
    }
    return step.label;
  };

  return (
    <div className="w-full">
      {/* Desktop view */}
      <div className="hidden md:flex items-center justify-between">
        {STEPS.map((step, index) => (
          <div key={step.key} className="flex items-center">
            {/* Step indicator */}
            <div className="flex flex-col items-center">
              <div className={`step-indicator ${getStepStatus(index)}`}>
                {getStepStatus(index) === 'completed' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <span className={`mt-2 text-xs font-medium ${
                getStepStatus(index) === 'active' 
                  ? 'text-mystic-400' 
                  : getStepStatus(index) === 'completed'
                    ? 'text-green-400'
                    : 'text-parchment-500'
              }`}>
                {getStepLabel(step, index)}
              </span>
            </div>
            
            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div className={`w-12 lg:w-20 h-0.5 mx-2 ${
                index < currentIndex ? 'bg-green-600' : 'bg-tome-700'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Mobile view */}
      <div className="md:hidden">
        <div className="flex items-center justify-center gap-2 mb-2">
          {STEPS.map((step, index) => (
            <div
              key={step.key}
              className={`w-2 h-2 rounded-full transition-all ${
                getStepStatus(index) === 'completed'
                  ? 'bg-green-500'
                  : getStepStatus(index) === 'active'
                    ? 'bg-mystic-500 w-4'
                    : 'bg-tome-700'
              }`}
            />
          ))}
        </div>
        <p className="text-center text-sm text-parchment-400">
          Step {currentIndex + 1} of {STEPS.length}: {STEPS[currentIndex]?.label}
        </p>
      </div>
    </div>
  );
}
