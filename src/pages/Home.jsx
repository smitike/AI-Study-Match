import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Brain, Users, Zap, ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const load = async () => {
      const u = await base44.auth.me();
      setUser(u);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
            <Zap className="w-3 h-3" />
            AI-Powered Study Matching
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight mb-4 leading-tight">
            Find Your Perfect<br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Study Partner
            </span>
          </h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto mb-8">
            Our AI analyzes your study preferences to match you with the most compatible partners using semantic similarity.
          </p>
          <Link to={createPageUrl('StudyMatching')}>
            <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-lg shadow-indigo-200/50 h-12 px-8 text-base gap-2">
              Get Matched Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: Brain,
              title: 'AI Embeddings',
              desc: 'Your study preferences are converted into semantic vectors for intelligent matching.',
              color: 'from-indigo-500 to-violet-500',
              bg: 'bg-indigo-50',
            },
            {
              icon: Users,
              title: 'Smart Matching',
              desc: 'Cosine similarity finds the most compatible partners from the entire user base.',
              color: 'from-emerald-500 to-teal-500',
              bg: 'bg-emerald-50',
            },
            {
              icon: BookOpen,
              title: 'Ranked Results',
              desc: 'See your top 5 matches with compatibility scores and study profile details.',
              color: 'from-amber-500 to-orange-500',
              bg: 'bg-amber-50',
            },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
            >
              <Card className="border-slate-200/60 bg-white/70 backdrop-blur-sm hover:shadow-lg hover:shadow-slate-100/50 transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4`}>
                    <feature.icon className={`w-6 h-6 bg-gradient-to-br ${feature.color} bg-clip-text`} style={{ color: feature.color.includes('indigo') ? '#6366f1' : feature.color.includes('emerald') ? '#10b981' : '#f59e0b' }} />
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Welcome */}
        {user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 text-center"
          >
            <p className="text-sm text-slate-400">
              Welcome back, <span className="text-slate-600 font-medium">{user.full_name || user.email}</span>
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}