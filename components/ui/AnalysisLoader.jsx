'use client';

import { useState, useEffect } from 'react';

const STEPS = [
  'Querying Gemini and Groq…',
  'Parsing AI recommendations…',
  'Ranking your service…',
  'Scraping competitor profiles…',
  'Generating your gap analysis…',
];

const STEP_DURATION = 2800; // ms per step

export default function AnalysisLoader() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (currentStep >= STEPS.length - 1) return;
    const t = setTimeout(() => setCurrentStep((s) => s + 1), STEP_DURATION);
    return () => clearTimeout(t);
  }, [currentStep]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-8 py-16">
      {/* Animated dots */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-2.5 w-2.5 rounded-full bg-[#3C3489] animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>

      {/* Step list */}
      <div className="flex flex-col gap-2 min-w-[260px]">
        {STEPS.map((label, i) => {
          const done    = i < currentStep;
          const active  = i === currentStep;
          const pending = i > currentStep;

          return (
            <div key={i} className="flex items-center gap-3">
              {/* Status icon */}
              <div className={`flex-shrink-0 h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all
                ${done    ? 'bg-green-100 text-green-600'       : ''}
                ${active  ? 'bg-[#EEEDFE] text-[#3C3489] ring-2 ring-[#AFA9EC]' : ''}
                ${pending ? 'bg-gray-100 text-gray-300'          : ''}
              `}>
                {done ? '✓' : i + 1}
              </div>

              <span className={`text-sm transition-colors
                ${done    ? 'text-gray-400 line-through'  : ''}
                ${active  ? 'text-[#3C3489] font-medium'  : ''}
                ${pending ? 'text-gray-300'                : ''}
              `}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-gray-400">Takes about 10 seconds</p>
    </div>
  );
}
