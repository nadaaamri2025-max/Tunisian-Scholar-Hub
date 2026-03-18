import React, { useState } from "react";
import { useLocation } from "wouter";
import { useLocalAuth } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BookOpen, GraduationCap, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const [username, setUsername] = useState("");
  const [, setLocation] = useLocation();
  const { login } = useLocalAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      login(username.trim());
      setLocation("/hub");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-accent/10 rounded-full blur-3xl pointer-events-none" />
      
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center p-6 lg:p-12 max-w-7xl mx-auto w-full gap-12 z-10">
        
        {/* Left Column: Copy & Form */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex-1 flex flex-col justify-center max-w-xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-14 h-14 bg-card shadow-lg rounded-2xl flex items-center justify-center border border-border">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10 object-contain" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-extrabold text-primary">Mazad</h1>
              <p className="text-sm text-muted-foreground font-medium">The Tunisian Student Platform</p>
            </div>
          </div>

          <h2 className="text-5xl lg:text-6xl font-display font-bold leading-tight mb-6 text-foreground">
            Excel Together. <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              نجح مع بعضنا
            </span>
          </h2>
          
          <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
            Join thousands of Tunisian students sharing summaries, collaborating in study rooms, and getting emotional support from our AI mentor, Moncef.
          </p>

          <div className="bg-card p-8 rounded-3xl shadow-xl shadow-black/5 border border-border/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-full pointer-events-none" />
            
            <h3 className="text-xl font-bold mb-2">Get Started / ابدأ الآن</h3>
            <p className="text-sm text-muted-foreground mb-6">Enter a username to join the community.</p>
            
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="relative">
                <Input 
                  placeholder="E.g. ahmed_tn or sarah123" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-12 h-14 text-lg"
                  autoFocus
                />
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              </div>
              <Button type="submit" size="lg" className="w-full gap-2 text-lg group">
                Continue to Hub
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>
          </div>
        </motion.div>

        {/* Right Column: Hero Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="flex-1 hidden lg:flex items-center justify-center relative"
        >
          <div className="relative w-full aspect-square max-w-lg">
            {/* Using the generated hero image */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[3rem] transform rotate-3" />
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Students learning" 
              className="absolute inset-0 w-full h-full object-cover rounded-[3rem] shadow-2xl shadow-primary/20 transform -rotate-2 hover:rotate-0 transition-transform duration-500 border-4 border-card"
            />
            
            {/* Floating Badges */}
            <div className="absolute -left-8 top-1/4 bg-card px-6 py-4 rounded-2xl shadow-xl border border-border flex items-center gap-3 animate-bounce" style={{ animationDuration: '4s' }}>
              <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center text-accent">
                <BookOpen size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">10k+ Resumes</p>
                <p className="text-xs text-muted-foreground">Shared by students</p>
              </div>
            </div>
            
            <div className="absolute -right-8 bottom-1/4 bg-card px-6 py-4 rounded-2xl shadow-xl border border-border flex items-center gap-3 animate-bounce" style={{ animationDuration: '5s', animationDelay: '1s' }}>
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <GraduationCap size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Bac 2025</p>
                <p className="text-xs text-muted-foreground">Study rooms active</p>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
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
