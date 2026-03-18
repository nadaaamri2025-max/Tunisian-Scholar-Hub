import React from "react";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import { BookOpen, Users, MessageSquare, Network, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', '#10b981', '#f43f5e', '#8b5cf6'];

export default function Analytics() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return <div className="min-h-[50vh] flex items-center justify-center text-muted-foreground">Loading Analytics...</div>;
  }

  if (!stats) return null;

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground mb-2">Platform Analytics</h1>
        <p className="text-muted-foreground">Monitor platform engagement and resource distribution. (إحصائيات المنصة)</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Resources" value={stats.totalResources} icon={BookOpen} color="text-blue-500" bg="bg-blue-500/10" delay={0.1} />
        <KpiCard title="Active Rooms" value={stats.totalRooms} icon={Network} color="text-purple-500" bg="bg-purple-500/10" delay={0.2} />
        <KpiCard title="Total Users" value={stats.totalUsers} icon={Users} color="text-emerald-500" bg="bg-emerald-500/10" delay={0.3} />
        <KpiCard title="Messages Sent" value={stats.totalMessages} icon={MessageSquare} color="text-amber-500" bg="bg-amber-500/10" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resources by Level */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card p-6 rounded-3xl border border-border shadow-sm">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><TrendingUp size={20} className="text-primary"/> Resources by Level</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.resourcesByLevel} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="level" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Resources by Type Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-card p-6 rounded-3xl border border-border shadow-sm">
          <h3 className="text-lg font-bold mb-6">Resource Distribution</h3>
          <div className="h-72 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.resourcesByType}
                  cx="50%" cy="50%"
                  innerRadius={70} outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="type"
                >
                  {stats.resourcesByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-display font-bold">{stats.totalResources}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Total</span>
            </div>
          </div>
        </motion.div>
        
        {/* Activity Line Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-card p-6 rounded-3xl border border-border shadow-sm lg:col-span-2">
          <h3 className="text-lg font-bold mb-6">Recent Activity (Last 7 Days)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.recentActivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="messages" name="Messages" stroke="hsl(var(--accent))" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="resources" name="Resources Uploaded" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, color, bg, delay }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="bg-card p-6 rounded-3xl border border-border shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
    >
      <div className={`w-14 h-14 rounded-2xl ${bg} ${color} flex items-center justify-center shrink-0`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h4 className="text-3xl font-display font-bold text-foreground">{value.toLocaleString()}</h4>
      </div>
    </motion.div>
  );
}
