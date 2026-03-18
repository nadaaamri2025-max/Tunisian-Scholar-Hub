import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "wouter";
import { useGetRoom, useGetRoomMessages, useSendRoomMessage } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalAuth } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, Send, Hash, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function RoomDetail() {
  const { id } = useParams();
  const roomId = parseInt(id || "0");
  const { username } = useLocalAuth();
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState("");

  const { data: room, isLoading: roomLoading } = useGetRoom(roomId);
  const { data: messages = [], isLoading: msgsLoading } = useGetRoomMessages(roomId, { limit: 100 });
  const sendMut = useSendRoomMessage();

  // Poll for new messages every 3s to simulate realtime
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: [`/api/rooms/${roomId}/messages`] });
    }, 3000);
    return () => clearInterval(interval);
  }, [roomId, queryClient]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const msg = content;
    setContent("");
    await sendMut.mutateAsync({ id: roomId, data: { content: msg } });
    queryClient.invalidateQueries({ queryKey: [`/api/rooms/${roomId}/messages`] });
  };

  if (roomLoading) return <div className="p-8 text-center flex items-center justify-center h-full"><Loader2 className="animate-spin" /></div>;
  if (!room) return <div className="p-8">Room not found</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] md:h-[calc(100vh-4rem)] bg-card rounded-3xl border border-border shadow-xl overflow-hidden relative">
      
      {/* Header */}
      <div className="h-16 px-6 border-b border-border flex items-center justify-between bg-card shrink-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/rooms">
            <Button variant="ghost" size="icon" className="rounded-full -ml-2"><ArrowLeft size={20} /></Button>
          </Link>
          <div>
            <h2 className="font-bold flex items-center gap-2">
              <Hash size={18} className="text-muted-foreground" />
              {room.name}
            </h2>
            <p className="text-xs text-muted-foreground">{room.subject} • {room.grade}</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-secondary/30">
        {msgsLoading ? (
          <div className="text-center text-muted-foreground">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
            <MessageSquare size={48} className="mb-4 opacity-20" />
            <p>No messages yet. Be the first to say hello!</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.authorName === username;
            const showHeader = i === 0 || messages[i-1].authorName !== msg.authorName;
            
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                {showHeader && (
                  <span className="text-xs font-semibold text-muted-foreground mb-1 ml-2 mr-2">
                    {msg.authorName} <span className="font-normal opacity-50 ml-2">{format(new Date(msg.createdAt), "HH:mm")}</span>
                  </span>
                )}
                <div className={`px-5 py-3 rounded-2xl max-w-[80%] ${
                  isMe 
                    ? "bg-primary text-primary-foreground rounded-tr-sm shadow-md shadow-primary/10" 
                    : "bg-card border border-border/50 text-foreground rounded-tl-sm shadow-sm"
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap text-sm">{msg.content}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-card border-t border-border shrink-0">
        <form onSubmit={handleSend} className="flex gap-3">
          <Input 
            autoFocus
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={`Message #${room.name}...`}
            className="flex-1 h-14 rounded-full px-6 bg-secondary/50 border-transparent focus-visible:bg-card focus-visible:border-primary shadow-inner"
          />
          <Button type="submit" disabled={!content.trim() || sendMut.isPending} size="icon" className="h-14 w-14 rounded-full shrink-0 shadow-lg">
            {sendMut.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
          </Button>
        </form>
      </div>
    </div>
  );
}

function MessageSquare(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}
