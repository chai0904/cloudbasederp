import { useState, useEffect } from 'react';
import { GraduationCap } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import { api } from '@/lib/utils';

const MyMarks = () => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await api.get<any[]>('/api/student/marks'); if (r.success) setData(r.data); } catch { } };

  return (
    <div>
      <PageHeader title="My Marks" description="View locked/published internal marks" />
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-border bg-muted/50">
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Subject</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Code</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Marks</th>
            <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">%</th>
          </tr></thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground"><GraduationCap size={32} className="mx-auto mb-2 opacity-30" />No marks available yet</td></tr>
            ) : data.map(m => {
              const pct = m.subjects?.max_marks ? Math.round((m.marks_obtained / m.subjects.max_marks) * 100) : 0;
              return (
                <tr key={m.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-4 text-sm font-medium">{m.subjects?.name || '—'}</td>
                  <td className="p-4 text-sm font-mono text-muted-foreground">{m.subjects?.code || '—'}</td>
                  <td className="p-4 text-sm"><span className="font-bold">{m.marks_obtained}</span> / {m.subjects?.max_marks || 100}</td>
                  <td className="p-4"><span className={`text-sm font-bold ${pct >= 50 ? 'text-success' : 'text-destructive'}`}>{pct}%</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default MyMarks;
