import React from 'react';
import { STAGES } from '../utils/formatters';
import { StageNumber } from '../types';
import { Check } from 'lucide-react';

interface StageTimelineProps {
  currentStage: StageNumber;
  onSelectStage?: (stage: StageNumber) => void;
  completedStages?: StageNumber[];
  className?: string;
}

export const StageTimeline: React.FC<StageTimelineProps> = ({
  currentStage,
  onSelectStage,
  completedStages = [],
  className = ''
}) => {
  return (
    <div className={`bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 sm:p-5 shadow-sm ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[#2E4057] font-almarai flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#A8452B] animate-pulse" />
          شريط تتبع مراحل أمر التوريد (المراحل الخمس المتتابعة)
        </h3>
        <span className="text-xs text-[#5B4E3E] font-cairo bg-[#F1E2C2] px-2.5 py-1 rounded-full font-bold">
          المرحلة الحالية: {STAGES.find(s => s.number === currentStage)?.code} - {STAGES.find(s => s.number === currentStage)?.label}
        </span>
      </div>

      <div className="relative my-2">
        {/* Background Connecting Line */}
        <div className="absolute top-5 left-8 right-8 h-1 bg-[#E6DAB9] rounded-full z-0" />
        
        {/* Active Progress Fill */}
        <div 
          className="absolute top-5 right-8 h-1 bg-gradient-to-l from-[#5F7350] via-[#B4832C] to-[#A8452B] rounded-full z-0 transition-all duration-500"
          style={{ width: `${((currentStage - 1) / 4) * 88}%` }}
        />

        {/* 5 Stage Nodes */}
        <div className="relative z-10 flex justify-between items-start">
          {STAGES.map((stage) => {
            const isCompleted = completedStages.includes(stage.number) || stage.number < currentStage;
            const isCurrent = stage.number === currentStage;
            const isInteractive = !!onSelectStage;

            return (
              <div
                key={stage.number}
                onClick={() => isInteractive && onSelectStage(stage.number)}
                className={`flex flex-col items-center group ${isInteractive ? 'cursor-pointer' : ''} max-w-[110px] text-center`}
              >
                {/* Node Circle */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-cairo font-bold text-sm transition-all duration-300 shadow-sm ${
                    isCompleted
                      ? 'bg-[#5F7350] text-white ring-4 ring-[#DEE6D6]'
                      : isCurrent
                      ? 'bg-[#A8452B] text-white ring-4 ring-[#F1DDD3] scale-110 shadow-md animate-bounce-short'
                      : 'bg-[#F4ECDA] text-[#8A7A63] border-2 border-[#D9C9A6] group-hover:border-[#B4832C]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : (
                    <span>{stage.number}</span>
                  )}
                </div>

                {/* Stage Label */}
                <span className={`text-xs mt-2 font-bold leading-tight font-almarai ${
                  isCurrent ? 'text-[#A8452B] font-extrabold' : isCompleted ? 'text-[#3E4E32]' : 'text-[#5B4E3E]'
                }`}>
                  {stage.code}
                </span>

                <span className={`text-[11px] leading-tight transition-colors line-clamp-1 ${
                  isCurrent ? 'text-[#1E2C3D] font-bold' : 'text-[#8A7A63]'
                }`}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
