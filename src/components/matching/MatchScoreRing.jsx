import React from 'react';

export default function MatchScoreRing({ score, size = 120 }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const remaining = circumference - progress;

  const getColor = () => {
    if (score >= 90) return '#10b981';
    if (score >= 80) return '#8b5cf6';
    if (score >= 70) return '#3b82f6';
    if (score >= 60) return '#f59e0b';
    return '#94a3b8';
  };

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth="6"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${remaining}`}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-slate-800">{score}%</span>
        <span className="text-[10px] text-slate-400 uppercase tracking-wider">match</span>
      </div>
    </div>
  );
}