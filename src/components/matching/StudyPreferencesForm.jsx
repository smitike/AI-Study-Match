import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, Save, Wand2 } from 'lucide-react';

const EXAMPLE_PREFERENCES = [
  "I prefer quiet late-night study sessions focused on problem solving. I like to work through practice exams together.",
  "I'm a morning person who learns best through group discussions and whiteboard sessions. I prefer study groups of 3-4 people.",
  "I like structured study plans with clear goals. I focus best in library settings and prefer visual learning with diagrams and mind maps.",
  "I enjoy collaborative coding sessions and pair programming. I like to study in cafes with background noise and take frequent breaks."
];

export default function StudyPreferencesForm({ profile, onSave, isSaving }) {
  const [name, setName] = useState(profile?.name || '');
  const [school, setSchool] = useState(profile?.school || '');
  const [year, setYear] = useState(profile?.year || '');
  const [major, setMajor] = useState(profile?.major || '');
  const [classesText, setClassesText] = useState(profile?.classes?.join(', ') || '');
  const [studyPreferences, setStudyPreferences] = useState(profile?.study_preferences || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const classes = classesText.split(',').map(c => c.trim()).filter(Boolean);
    onSave({
      name,
      school,
      year,
      major,
      classes,
      study_preferences: studyPreferences
    });
  };

  const fillExample = () => {
    const random = EXAMPLE_PREFERENCES[Math.floor(Math.random() * EXAMPLE_PREFERENCES.length)];
    setStudyPreferences(random);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-slate-700 font-medium">Name</Label>
          <Input
            id="name"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="bg-white/80 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="school" className="text-slate-700 font-medium">School</Label>
          <Input
            id="school"
            placeholder="University or school"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            className="bg-white/80 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="year" className="text-slate-700 font-medium">Year</Label>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="bg-white/80 border-slate-200">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Freshman">Freshman</SelectItem>
              <SelectItem value="Sophomore">Sophomore</SelectItem>
              <SelectItem value="Junior">Junior</SelectItem>
              <SelectItem value="Senior">Senior</SelectItem>
              <SelectItem value="Graduate">Graduate</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="major" className="text-slate-700 font-medium">Major</Label>
          <Input
            id="major"
            placeholder="Computer Science, Biology..."
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            className="bg-white/80 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="classes" className="text-slate-700 font-medium">Classes</Label>
        <Input
          id="classes"
          placeholder="CS 101, MATH 201, BIO 110 (comma separated)"
          value={classesText}
          onChange={(e) => setClassesText(e.target.value)}
          className="bg-white/80 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="preferences" className="text-slate-700 font-medium">
            Study Preferences
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={fillExample}
            className="text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 gap-1"
          >
            <Wand2 className="w-3 h-3" />
            Try an example
          </Button>
        </div>
        <Textarea
          id="preferences"
          placeholder="Describe your ideal study style, time preferences, environment, and what you look for in a study partner..."
          value={studyPreferences}
          onChange={(e) => setStudyPreferences(e.target.value)}
          required
          rows={4}
          className="bg-white/80 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 resize-none"
        />
        <p className="text-xs text-slate-400">
          The more detail you provide, the better your matches will be. Our AI uses this to find your most compatible study partners.
        </p>
      </div>

      <Button
        type="submit"
        disabled={isSaving || !name || !studyPreferences}
        className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-lg shadow-indigo-200/50 h-11"
      >
        {isSaving ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Generating Embedding & Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4 mr-2" />
            Save & Generate AI Embedding
          </>
        )}
      </Button>
    </form>
  );
}