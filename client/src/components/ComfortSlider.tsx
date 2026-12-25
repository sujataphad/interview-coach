'use client';

import { ComfortLevel } from '@/types/interview';

interface ComfortSliderProps {
  level: ComfortLevel;
  onChange: (level: ComfortLevel) => void;
}

const LEVELS: { value: ComfortLevel; label: string; title: string; desc: string }[] = [
  { value: 1, label: 'Level 1', title: 'Hidden', desc: 'Text & Mic only — zero camera' },
  { value: 2, label: 'Level 2', title: 'Blurred', desc: 'Soft blur to ease into the lens' },
  { value: 3, label: 'Level 3', title: 'Full Cam', desc: 'Simulated real interview view' },
];

export default function ComfortSlider({ level, onChange }: ComfortSliderProps) {
  const active = LEVELS.find((l) => l.value === level);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-sm">
      <div>
        <div className="flex items-center justify-between">
          <span className="font-serif text-base font-medium text-[#2B2E2C]">
            Camera Comfort Mode
          </span>
          <span className="rounded-full border border-[#D4DFD9] bg-[#EDF2EF] px-2.5 py-0.5 text-xs font-medium text-[#4A6B5D]">
            {active?.title}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#6E726E]">{active?.desc}</p>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-[#F7F5F0] p-1">
        {LEVELS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${
              level === item.value
                ? 'bg-[#4A6B5D] text-white shadow-sm'
                : 'text-[#6E726E] hover:bg-white hover:text-[#2B2E2C]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-[#8C908C]">
        Your webcam stays strictly in your browser — nothing is recorded or uploaded.
      </p>
    </div>
  );
}