import React from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BookOpen, 
  MessageSquare, 
  Bot, 
  BarChart3, 
  User, 
  LogOut,
  Menu,
  X
} from "lucide-react";
import { useLocalAuth } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/hub", label: "Learning Hub", ar: "منصة التعلم", icon: BookOpen },
  { href: "/rooms", label: "Study Rooms", ar: "غرف المراجعة", icon: MessageSquare },
  { href: "/moncef", label: "Moncef AI", ar: "المرشد منصف", icon: Bot },
  { href: "/analytics", label: "Analytics", ar: "إحصائيات", icon: BarChart3 },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { logout, isAuthenticated } = useLocalAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // If not authenticated and not on landing, redirect
  React.useEffect(() => {
    if (!isAuthenticated && location !== "/") {
      setLocation("/");
    }
  }, [isAuthenticated, location, setLocation]);

  if (!isAuthenticated && location === "/") {
    return <>{children}</>;
  }

  const SidebarContent = () => (
    <>
      <div className="p-6">
        <Link href="/hub" className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10 object-contain" />
          <div>
            <h1 className="text-xl font-display font-bold text-primary">Mazad</h1>
            <p className="text-xs text-muted-foreground font-medium">Darsna • دراسنا</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/10" 
                    : "hover:bg-accent/10 text-foreground hover:text-primary"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary")} />
                <div className="flex flex-col">
                  <span className="font-semibold text-sm">{item.label}</span>
                  <span className={cn("text-[10px]", isActive ? "text-primary-foreground/80" : "text-muted-foreground")}>{item.ar}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-border/50 space-y-2">
        <Link href="/onboarding" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-accent/10 transition-colors cursor-pointer text-foreground group">
            <User className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
            <span className="font-semibold text-sm group-hover:text-primary">Profile</span>
          </div>
        </Link>
        <button 
          onClick={() => { logout(); setLocation("/"); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-destructive/10 text-destructive transition-colors cursor-pointer group"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-semibold text-sm">Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-card border-r border-border/50 shadow-sm z-10">
        <SidebarContent />
      </aside>

      {/* Mobile Header & Menu */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border/50 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-8 h-8 object-contain" />
          <span className="font-display font-bold text-primary">Mazad</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-foreground">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed inset-0 top-16 bg-card z-40 flex flex-col border-b border-border shadow-xl"
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative pt-16 md:pt-0">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-6xl mx-auto w-full h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
