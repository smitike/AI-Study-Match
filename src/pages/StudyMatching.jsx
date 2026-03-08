import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Sparkles, Brain, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

import StudyPreferencesForm from '../components/matching/StudyPreferencesForm';
import CompatibleMatches from '../components/matching/CompatibleMatches';
import MatchScoreRing from '../components/matching/MatchScoreRing';

// Cosine similarity utility
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export default function StudyMatching() {
  const [currentUser, setCurrentUser] = useState(null);
  const [matches, setMatches] = useState([]);
  const [isMatching, setIsMatching] = useState(false);
  const queryClient = useQueryClient();

  // Load current user
  useEffect(() => {
    const loadUser = async () => {
      const user = await base44.auth.me();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

  // Load current user's study profile
  const { data: myProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['myStudyProfile', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return null;
      const profiles = await base44.entities.StudyProfile.filter({ email: currentUser.email });
      return profiles.length > 0 ? profiles[0] : null;
    },
    enabled: !!currentUser?.email,
  });

  // Save profile and generate embedding
  const saveProfileMutation = useMutation({
    mutationFn: async (profileData) => {
      // Step 1: Generate embedding using InvokeLLM to ask for semantic analysis
      const embeddingResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate a semantic analysis of the following study preferences. Return a JSON object with a "features" array containing exactly 50 numerical scores between -1 and 1 that represent different aspects of study habits. Consider dimensions like: time preference (morning vs night), noise tolerance, group size preference, learning style (visual, auditory, kinesthetic), pace preference, structure level, break frequency, collaboration vs solo, subject focus areas, motivation style, etc.

Study preferences: "${profileData.study_preferences}"

Additional context - Major: ${profileData.major || 'not specified'}, Year: ${profileData.year || 'not specified'}, Classes: ${profileData.classes?.join(', ') || 'not specified'}`,
        response_json_schema: {
          type: "object",
          properties: {
            features: {
              type: "array",
              items: { type: "number" },
              description: "Array of 50 numerical feature scores between -1 and 1"
            }
          }
        }
      });

      const embedding = embeddingResponse.features || [];

      // Step 2: Save or update profile with embedding
      const fullData = {
        ...profileData,
        email: currentUser.email,
        embedding
      };

      if (myProfile?.id) {
        await base44.entities.StudyProfile.update(myProfile.id, fullData);
      } else {
        await base44.entities.StudyProfile.create(fullData);
      }

      return fullData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myStudyProfile'] });
      toast.success('Profile saved and AI embedding generated!');
    },
  });

  // Find matches
  const findMatches = async () => {
    if (!myProfile?.embedding || myProfile.embedding.length === 0) {
      toast.error('Please save your study preferences first to generate an embedding.');
      return;
    }

    setIsMatching(true);

    const allProfiles = await base44.entities.StudyProfile.list();
    const otherProfiles = allProfiles.filter(p => p.email !== currentUser.email && p.embedding && p.embedding.length > 0);

    const scored = otherProfiles.map(profile => ({
      profile,
      similarity: cosineSimilarity(myProfile.embedding, profile.embedding)
    }));

    scored.sort((a, b) => b.similarity - a.similarity);
    const top5 = scored.slice(0, 5);

    setMatches(top5);
    setIsMatching(false);
  };

  // Auto-find matches when profile has embedding
  useEffect(() => {
    if (myProfile?.embedding && myProfile.embedding.length > 0) {
      findMatches();
    }
  }, [myProfile?.id]);

  const topMatch = matches.length > 0 ? Math.round(matches[0].similarity * 100) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200/50">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              AI Study Group Matching
            </h1>
          </div>
          <p className="text-slate-500 text-sm ml-[52px]">
            Powered by semantic AI to find your most compatible study partners
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: Profile Form */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <Card className="border-slate-200/80 shadow-sm bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-slate-800">Your Study Profile</CardTitle>
              </CardHeader>
              <CardContent>
                {profileLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                  </div>
                ) : (
                  <StudyPreferencesForm
                    profile={myProfile}
                    onSave={(data) => saveProfileMutation.mutate(data)}
                    isSaving={saveProfileMutation.isPending}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Right: Matches */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            <Card className="border-slate-200/80 shadow-sm bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-lg text-slate-800">
                      Most Compatible Study Partners
                    </CardTitle>
                    <Sparkles className="w-4 h-4 text-amber-500" />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={findMatches}
                    disabled={isMatching || !myProfile?.embedding}
                    className="gap-1.5 text-xs"
                  >
                    <RefreshCw className={`w-3 h-3 ${isMatching ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Top match highlight */}
                {topMatch && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100/50"
                  >
                    <div className="flex items-center gap-5">
                      <MatchScoreRing score={topMatch} size={90} />
                      <div>
                        <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wider mb-1">
                          Top Match
                        </p>
                        <p className="text-lg font-bold text-slate-800">
                          {matches[0].profile.name}
                        </p>
                        <p className="text-sm text-slate-500 mt-0.5">
                          {matches[0].profile.study_preferences?.slice(0, 80)}...
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                <CompatibleMatches matches={matches} isLoading={isMatching} />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}