import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLocalAuth } from "@/lib/auth";
import { useGetMe, useCreateOrUpdateProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { BookOpen, MapPin, GraduationCap, Languages } from "lucide-react";
import { motion } from "framer-motion";

const SUBJECTS = ["Math", "Physics", "Chemistry", "Biology", "Arabic", "French", "English", "History", "Geography", "Computer Science", "Philosophy", "Economics"];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { username } = useLocalAuth();
  
  // Check if profile exists
  const { data: profile, isLoading: isChecking } = useGetMe();
  const createProfile = useCreateOrUpdateProfile();

  const [formData, setFormData] = useState({
    displayName: username || "",
    schoolLevel: "secondary" as "primary" | "secondary" | "university",
    grade: "3ème",
    school: "",
    language: "fr" as "ar" | "fr",
    subjects: [] as string[]
  });

  // If profile exists, redirect to hub
  useEffect(() => {
    if (profile) {
      setLocation("/hub");
    }
  }, [profile, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProfile.mutateAsync({ data: formData });
      setLocation("/hub");
    } catch (error) {
      console.error("Failed to save profile", error);
    }
  };

  const toggleSubject = (sub: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(sub) 
        ? prev.subjects.filter(s => s !== sub)
        : [...prev.subjects, sub]
    }));
  };

  if (isChecking) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card w-full max-w-2xl rounded-[2rem] shadow-2xl border border-border p-8 md:p-12 z-10"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-accent/20 text-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap size={32} />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Complete Your Profile</h1>
          <p className="text-muted-foreground">أكمل ملفك الشخصي لنقدم لك أفضل المحتويات</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-primary" /> Display Name
              </label>
              <Input 
                required 
                value={formData.displayName} 
                onChange={e => setFormData({...formData, displayName: e.target.value})} 
                placeholder="How should we call you?"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" /> School Name
              </label>
              <Input 
                required 
                value={formData.school} 
                onChange={e => setFormData({...formData, school: e.target.value})} 
                placeholder="e.g. Lycée Pilote"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> Level
              </label>
              <Select 
                value={formData.schoolLevel} 
                onChange={e => setFormData({...formData, schoolLevel: e.target.value as any})}
              >
                <option value="primary">Primary (ابتدائي)</option>
                <option value="secondary">Secondary (ثانوي)</option>
                <option value="university">University (جامعي)</option>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" /> Grade / Year
              </label>
              <Input 
                required 
                value={formData.grade} 
                onChange={e => setFormData({...formData, grade: e.target.value})} 
                placeholder="e.g. 1ère, Bac, L1..."
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Languages className="w-4 h-4 text-primary" /> Preferred Interface Language
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer p-4 border rounded-xl flex-1 hover:bg-accent/5">
                  <input type="radio" name="lang" checked={formData.language === 'fr'} onChange={() => setFormData({...formData, language: 'fr'})} className="text-primary focus:ring-primary h-4 w-4" />
                  <span className="font-medium">French (Français)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-4 border rounded-xl flex-1 hover:bg-accent/5">
                  <input type="radio" name="lang" checked={formData.language === 'ar'} onChange={() => setFormData({...formData, language: 'ar'})} className="text-primary focus:ring-primary h-4 w-4" />
                  <span className="font-medium">Arabic (العربية)</span>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-foreground">Subjects of Interest (اختصاصات)</label>
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map(sub => {
                const isSelected = formData.subjects.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubject(sub)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border-2 ${
                      isSelected 
                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" 
                        : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:bg-primary/5"
                    }`}
                  >
                    {sub}
                  </button>
                )
              })}
            </div>
          </div>

          <Button 
            type="submit" 
            size="lg" 
            className="w-full text-lg mt-8"
            disabled={createProfile.isPending || !formData.school || formData.subjects.length === 0}
          >
            {createProfile.isPending ? "Saving..." : "Join Platform"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
