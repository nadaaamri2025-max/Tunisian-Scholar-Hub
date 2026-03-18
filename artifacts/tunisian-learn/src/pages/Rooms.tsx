import React, { useState } from "react";
import { useListRooms, useCreateRoom } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Users, MessageSquare, Plus, Network } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Rooms() {
  const [levelFilter, setLevelFilter] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: rooms = [], isLoading } = useListRooms({
    level: levelFilter || undefined,
  });

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Study Rooms</h1>
          <p className="text-muted-foreground">Collaborate with peers in real-time. (غرف المراجعة)</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={levelFilter} onChange={e => setLevelFilter(e.target.value)} className="w-40">
            <option value="">All Levels</option>
            <option value="secondary">Secondary</option>
            <option value="university">University</option>
          </Select>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2 shadow-xl shadow-primary/20">
            <Plus size={18} /> New Room
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-card rounded-3xl animate-pulse" />)}
        </div>
      ) : rooms.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-3xl border border-border border-dashed">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
            <Network size={32} />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">No rooms available</h3>
          <p className="text-muted-foreground mb-6">Create the first study room to start collaborating!</p>
          <Button onClick={() => setIsCreateOpen(true)}>Create Room</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {rooms.map((room, i) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/rooms/${room.id}`}>
                  <div className="bg-card rounded-3xl p-6 border border-border/60 shadow-lg shadow-black/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col cursor-pointer group hover:border-primary/40 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-500" />
                    
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-accent/10 text-accent-foreground px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">
                        {room.subject}
                      </div>
                      <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-md">{room.grade}</span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{room.name}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">{room.description}</p>
                    
                    <div className="flex items-center gap-4 pt-4 border-t border-border/50 text-sm font-medium text-muted-foreground">
                      <div className="flex items-center gap-1.5"><Users size={16} className="text-primary"/> {room.memberCount || 1} Members</div>
                      <div className="flex items-center gap-1.5"><MessageSquare size={16} className="text-accent"/> {room.messageCount || 0} Msgs</div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {isCreateOpen && <CreateRoomModal onClose={() => setIsCreateOpen(false)} />}
    </div>
  );
}

function CreateRoomModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const createMut = useCreateRoom();
  const [formData, setFormData] = useState({
    name: "", description: "", subject: "", level: "secondary" as any, grade: "", language: "fr" as any
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMut.mutateAsync({ data: formData });
    queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-card w-full max-w-lg rounded-3xl shadow-2xl border border-border p-8"
      >
        <h2 className="text-2xl font-bold mb-6">Create Study Room</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input required placeholder="Room Name (e.g. Revision Bac Math)" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <Input required placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <Input required placeholder="Subject" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
            <Input required placeholder="Grade (e.g. 4ème)" value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} />
          </div>
          <Select value={formData.level} onChange={e => setFormData({...formData, level: e.target.value as any})}>
            <option value="secondary">Secondary</option>
            <option value="university">University</option>
          </Select>
          
          <div className="flex gap-4 pt-6 mt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={createMut.isPending} className="flex-1">Create Room</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
