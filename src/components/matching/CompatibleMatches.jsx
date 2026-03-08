import React from 'react';
import { motion } from 'framer-motion';
import { Users, Sparkles, GraduationCap, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function getMatchColor(score) {
  if (score >= 90) return 'from-emerald-500 to-teal-500';
  if (score >= 80) return 'from-violet-500 to-indigo-500';
  if (score >= 70) return 'from-blue-500 to-cyan-500';
  if (score >= 60) return 'from-amber-500 to-orange-500';
  return 'from-slate-400 to-slate-500';
}

function getMatchLabel(score) {
  if (score >= 90) return 'Excellent Match';
  if (score >= 80) return 'Great Match';
  if (score >= 70) return 'Good Match';
  if (score >= 60) return 'Fair Match';
  return 'Potential Match';
}

export default function CompatibleMatches({ matches, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse flex items-center gap-4 p-5 rounded-2xl bg-white/60 border border-slate-100">
            <div className="w-12 h-12 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
            <div className="h-8 w-20 bg-slate-200 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-slate-100 flex items-center justify-center">
          <Users className="w-10 h-10 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-700 mb-2">No Matches Yet</h3>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Update your study preferences to find compatible study partners.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {matches.map((match, index) => {
        const score = Math.round(match.similarity * 100);
        const colorClass = getMatchColor(score);
        const label = getMatchLabel(score);

        return (
          <motion.div
            key={match.profile.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.4, ease: 'easeOut' }}
            className="group relative flex items-center gap-4 p-5 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-100/50 transition-all duration-300"
          >
            {/* Rank */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold text-sm shadow-md`}>
              {index + 1}
            </div>

            {/* Avatar */}
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden">
              {match.profile.profile_pic_url ? (
                <img src={match.profile.profile_pic_url} alt={match.profile.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-slate-500">
                  {match.profile.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-slate-800 truncate">{match.profile.name}</h3>
                {index === 0 && (
                  <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                {match.profile.major && (
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-3 h-3" />
                    {match.profile.major}
                  </span>
                )}
                {match.profile.year && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {match.profile.year}
                  </span>
                )}
              </div>
              {match.profile.classes && match.profile.classes.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {match.profile.classes.slice(0, 3).map((cls, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] px-2 py-0 bg-slate-50 text-slate-600 border-slate-200">
                      {cls}
                    </Badge>
                  ))}
                  {match.profile.classes.length > 3 && (
                    <Badge variant="secondary" className="text-[10px] px-2 py-0 bg-slate-50 text-slate-500">
                      +{match.profile.classes.length - 3}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Score */}
            <div className="flex-shrink-0 text-right">
              <div className={`text-2xl font-bold bg-gradient-to-r ${colorClass} bg-clip-text text-transparent`}>
                {score}%
              </div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                {label}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}