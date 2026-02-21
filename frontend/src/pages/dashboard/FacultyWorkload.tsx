import { useState, useEffect } from 'react';
import { Clock, Loader2 } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import StatCard from '@/components/dashboard/StatCard';
import { api } from '@/lib/utils';

const FacultyWorkload = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);
  const load = async () => { setLoading(true); try { const r = await api.get<any[]>('/api/institution/faculty-workload'); if (r.success) setData(r.data); } catch { } setLoading(false); };

  const utilColor = (p: number) => p > 90 ? 'text-destructive' : p > 70 ? 'text-warning' : 'text-success';
  const utilBg = (p: number) => p > 90 ? 'bg-destructive' : p > 70 ? 'bg-warning' : 'bg-success';

  return (
    <div>
      <PageHeader title="Faculty Workload" description="View teaching load and subject assignments" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard label="Total Faculty" value={data.length} icon={<Clock size={22} />} color="bg-primary/10 text-primary" />
        <StatCard label="Under-loaded" value={data.filter(w => w.utilization < 70).length} icon={<Clock size={22} />} color="bg-success/10 text-success" delay={0.05} />
        <StatCard label="Optimal" value={data.filter(w => w.utilization >= 70 && w.utilization <= 90).length} icon={<Clock size={22} />} color="bg-warning/10 text-warning" delay={0.1} />
        <StatCard label="Over-loaded" value={data.filter(w => w.utilization > 90).length} icon={<Clock size={22} />} color="bg-destructive/10 text-destructive" delay={0.15} />
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-border bg-muted/50">
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Faculty</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Email</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Hours</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Utilization</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Subjects</th>
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto text-muted-foreground" /></td></tr> :
              data.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-sm">No faculty found</td></tr> :
                data.map(f => (
                  <tr key={f.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{f.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{f.email}</td>
                    <td className="p-4 text-sm"><span className="font-bold">{f.current_hours_per_week}</span><span className="text-muted-foreground"> / {f.max_hours_per_week}</span></td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden"><div className={`h-full rounded-full ${utilBg(f.utilization)} transition-all`} style={{ width: `${Math.min(f.utilization, 100)}%` }} /></div>
                        <span className={`text-xs font-bold ${utilColor(f.utilization)}`}>{f.utilization}%</span>
                      </div>
                    </td>
                    <td className="p-4"><div className="flex flex-wrap gap-1">{f.assigned_subjects?.length > 0 ? f.assigned_subjects.map((s: any, i: number) => <span key={i} className="badge-role badge-admin text-[9px]">{s.subjects?.code || '?'}</span>) : <span className="text-xs text-muted-foreground">None</span>}</div></td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default FacultyWorkload;
