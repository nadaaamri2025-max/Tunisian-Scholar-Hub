import React, { useState } from "react";
import { useListResources, useCreateResource, useLikeResource } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Search, Plus, FileText, Download, Heart, Clock, FilterX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function Hub() {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const { data: resources = [], isLoading } = useListResources({
    search: search || undefined,
    level: levelFilter || undefined,
    subject: subjectFilter || undefined,
    type: typeFilter || undefined,
  });

  const clearFilters = () => {
    setSearch("");
    setLevelFilter("");
    setSubjectFilter("");
    setTypeFilter("");
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Learning Hub</h1>
          <p className="text-muted-foreground">Find and share the best study materials. (منصة التعلم)</p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)} className="gap-2 shrink-0 shadow-xl shadow-primary/20">
          <Plus size={18} /> Share Resource
        </Button>
      </div>

      <div className="bg-card p-4 rounded-2xl shadow-sm border border-border flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input 
            placeholder="Search by title or topic..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-11"
          />
        </div>
        <Select value={levelFilter} onChange={e => setLevelFilter(e.target.value)} className="lg:w-48">
          <option value="">All Levels</option>
          <option value="primary">Primary</option>
          <option value="secondary">Secondary</option>
          <option value="university">University</option>
        </Select>
        <Select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)} className="lg:w-48">
          <option value="">All Subjects</option>
          <option value="Math">Math</option>
          <option value="Physics">Physics</option>
          <option value="Computer Science">Computer Science</option>
          <option value="French">French</option>
        </Select>
        <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="lg:w-48">
          <option value="">All Types</option>
          <option value="summary">Summary</option>
          <option value="exam">Past Exam</option>
          <option value="notes">Class Notes</option>
          <option value="exercise">Exercise</option>
        </Select>
        {(search || levelFilter || subjectFilter || typeFilter) && (
          <Button variant="ghost" onClick={clearFilters} className="px-3 shrink-0 text-muted-foreground" title="Clear Filters">
            <FilterX size={20} />
          </Button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-card rounded-2xl animate-pulse" />)}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-3xl border border-border border-dashed">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
            <FileText size={32} />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">No resources found</h3>
          <p className="text-muted-foreground max-w-md mx-auto">Try adjusting your filters or be the first to share a resource for this topic!</p>
          <Button onClick={clearFilters} variant="outline" className="mt-6">Clear Filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {resources.map((resource, i) => (
              <ResourceCard key={resource.id} resource={resource} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}

      {isUploadOpen && <UploadModal onClose={() => setIsUploadOpen(false)} />}
    </div>
  );
}

function ResourceCard({ resource, index }: { resource: any, index: number }) {
  const queryClient = useQueryClient();
  const likeMut = useLikeResource();

  const handleLike = async () => {
    await likeMut.mutateAsync({ id: resource.id });
    queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
  };

  const typeColors: Record<string, string> = {
    summary: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20",
    exam: "bg-rose-100 text-rose-700 dark:bg-rose-500/20",
    notes: "bg-blue-100 text-blue-700 dark:bg-blue-500/20",
    exercise: "bg-amber-100 text-amber-700 dark:bg-amber-500/20",
    other: "bg-gray-100 text-gray-700 dark:bg-gray-500/20"
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card rounded-2xl p-6 border border-border/60 shadow-lg shadow-black/5 hover:shadow-xl hover:border-primary/30 transition-all duration-300 flex flex-col group"
    >
      <div className="flex justify-between items-start mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${typeColors[resource.type] || typeColors.other}`}>
          {resource.type}
        </span>
        <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
          <Clock size={12} /> {format(new Date(resource.createdAt), "MMM d, yyyy")}
        </span>
      </div>

      <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
        {resource.title}
      </h3>
      <p className="text-muted-foreground text-sm mb-6 line-clamp-2 flex-1">
        {resource.description}
      </p>

      <div className="flex items-center gap-2 mb-6">
        <span className="bg-secondary text-secondary-foreground text-xs px-2.5 py-1 rounded-md font-medium">{resource.subject}</span>
        <span className="bg-secondary text-secondary-foreground text-xs px-2.5 py-1 rounded-md font-medium">{resource.grade}</span>
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs uppercase">
            {resource.authorName.substring(0, 2)}
          </div>
          <span className="truncate max-w-[100px]">{resource.authorName}</span>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={handleLike} className="px-2 text-muted-foreground hover:text-rose-500 hover:bg-rose-50">
            <Heart size={16} className={`mr-1 ${resource.likes > 0 ? "fill-rose-500 text-rose-500" : ""}`} /> 
            {resource.likes}
          </Button>
          <Button variant="ghost" size="sm" className="px-2 text-muted-foreground hover:text-primary hover:bg-primary/10">
            <Download size={16} className="mr-1" />
            {resource.downloads}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function UploadModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const createMut = useCreateResource();
  const [formData, setFormData] = useState({
    title: "", description: "", type: "summary" as any, subject: "Math", level: "secondary" as any, grade: "Bac", language: "fr" as any
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMut.mutateAsync({ data: formData });
    queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-card w-full max-w-lg rounded-3xl shadow-2xl border border-border p-6 md:p-8"
      >
        <h2 className="text-2xl font-bold mb-6">Share a Resource</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input required placeholder="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          <textarea 
            required 
            placeholder="Description..." 
            className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-sm focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all h-24 resize-none"
            value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
              <option value="summary">Summary</option>
              <option value="notes">Notes</option>
              <option value="exam">Exam</option>
              <option value="exercise">Exercise</option>
            </Select>
            <Input required placeholder="Subject (e.g. Physics)" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select value={formData.level} onChange={e => setFormData({...formData, level: e.target.value as any})}>
              <option value="primary">Primary</option>
              <option value="secondary">Secondary</option>
              <option value="university">University</option>
            </Select>
            <Input required placeholder="Grade (e.g. 4ème)" value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} />
          </div>
          
          <div className="flex gap-4 pt-4 mt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={createMut.isPending} className="flex-1">
              {createMut.isPending ? "Posting..." : "Share Resource"}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
