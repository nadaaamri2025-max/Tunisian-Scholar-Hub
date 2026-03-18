import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Send, Bot, User, Loader2, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

type Message = { role: "user" | "assistant", content: string };

export default function Moncef() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "مرحباً! أنا منصف، مرشدك الذكي. كيف يمكنني مساعدتك في دراستك اليوم؟ هل تشعر بالضغط من الامتحانات؟\n\nBonjour! Je suis Moncef, ton mentor IA. Comment puis-je t'aider aujourd'hui ?" }
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMsg = input;
    setInput("");
    const newHistory = [...messages, { role: "user" as const, content: userMsg }];
    setMessages(newHistory);
    setIsStreaming(true);

    try {
      // Create empty assistant message
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      const params = new URLSearchParams();
      // Pass the message and history via URL for SSE (GET request limitation handling, or if it's POST we fetch directly)
      // The API spec says POST /openai/support/chat. So we use POST with body.
      // fetch API can handle SSE from POST.
      
      const response = await fetch('/api/openai/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: newHistory.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok || !response.body) throw new Error("Stream failed");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) {
                break;
              }
              if (data.content) {
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  return [...prev.slice(0, -1), { ...last, content: last.content + data.content }];
                });
              }
            } catch (e) {
              // ignore parse errors for partial chunks
            }
          }
        }
      }
    } catch (err) {
      console.error("Chat error", err);
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last.content === "") return [...prev.slice(0, -1), { role: "assistant", content: "عذراً، حدث خطأ في الاتصال. حاول مرة أخرى." }];
        return prev;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-6rem)] md:h-[calc(100vh-4rem)]">
      
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-card rounded-3xl shadow-xl border border-border/60 overflow-hidden relative">
        <div className="h-20 bg-gradient-to-r from-primary to-primary/80 flex items-center px-6 shrink-0 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner mr-4 border border-white/20">
            <img src={`${import.meta.env.BASE_URL}images/moncef-avatar.png`} alt="Moncef" className="w-10 h-10 object-contain rounded-xl" />
          </div>
          <div className="text-primary-foreground">
            <h2 className="font-bold text-lg flex items-center gap-2">Moncef AI <Sparkles size={16} className="text-amber-300" /></h2>
            <p className="text-xs text-primary-foreground/80 font-medium">Your personal academic mentor</p>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i} 
              className={`flex gap-4 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              <div className={`w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center ${
                msg.role === "assistant" ? "bg-primary/10 text-primary border border-primary/20" : "bg-accent/10 text-accent border border-accent/20"
              }`}>
                {msg.role === "assistant" ? <Bot size={20} /> : <User size={20} />}
              </div>
              <div className={`px-5 py-4 rounded-3xl shadow-sm text-[15px] leading-relaxed ${
                msg.role === "user" 
                  ? "bg-accent text-accent-foreground rounded-tr-sm" 
                  : "bg-background border border-border/50 rounded-tl-sm prose prose-sm max-w-none dark:prose-invert"
              }`}>
                {msg.role === "assistant" ? (
                  <ReactMarkdown>{msg.content || "..."}</ReactMarkdown>
                ) : (
                  <p>{msg.content}</p>
                )}
              </div>
            </motion.div>
          ))}
          {isStreaming && messages[messages.length-1].role === "user" && (
            <div className="flex gap-4 max-w-[80%] mr-auto">
               <div className="w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center bg-primary/10 text-primary">
                <Bot size={20} />
              </div>
              <div className="px-6 py-4 rounded-3xl bg-background border border-border/50 rounded-tl-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0.2s"}} />
                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0.4s"}} />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-background border-t border-border shrink-0">
          <form onSubmit={handleSend} className="relative flex items-center">
            <Input 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask Moncef anything... (اسأل منصف عن أي شيء)"
              className="h-16 rounded-3xl pr-16 bg-card border-border shadow-inner text-base"
              disabled={isStreaming}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || isStreaming}
              className="absolute right-2 h-12 w-12 rounded-2xl bg-primary text-white shadow-md hover:scale-105 transition-transform"
            >
              {isStreaming ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
            </Button>
          </form>
        </div>
      </div>

      {/* Sidebar Suggestions */}
      <div className="hidden lg:flex w-80 flex-col gap-4">
        <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Sparkles className="text-accent w-5 h-5" /> Try Asking</h3>
          <div className="space-y-3">
            <SuggestionBtn onClick={() => setInput("Can you summarize the main causes of World War 2?")} text="Summarize WW2 causes" />
            <SuggestionBtn onClick={() => setInput("أشعر بالضغط بسبب امتحانات البكالوريا، ماذا أفعل؟")} text="Stress about Bac exams" />
            <SuggestionBtn onClick={() => setInput("Explique le théorème de Thalès simplement")} text="Explain Thalès theorem" />
          </div>
        </div>
        
        <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10 flex-1">
          <h3 className="font-bold mb-2 text-primary">Why Moncef?</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Moncef understands the Tunisian educational system perfectly. He speaks Arabic, French, and Derja. He's here to help you study smarter, not harder.
          </p>
        </div>
      </div>
    </div>
  );
}

function SuggestionBtn({ text, onClick }: { text: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full text-left px-4 py-3 bg-secondary/50 hover:bg-secondary text-sm font-medium rounded-xl text-secondary-foreground transition-colors border border-border/50 hover:border-border"
    >
      "{text}"
    </button>
  );
}
