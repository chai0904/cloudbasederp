import { useState, useEffect } from 'react';
import { ClipboardCheck, Loader2 } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import { api } from '@/lib/utils';

const MarksEntry = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [marks, setMarks] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadSubjects(); }, []);
  useEffect(() => { if (selectedSubject) loadStudents(); }, [selectedSubject]);

  const loadSubjects = async () => { try { const r = await api.get<any[]>('/api/faculty/subjects'); if (r.success) setSubjects(r.data); } catch { } };
  const loadStudents = async () => { try { const r = await api.get<any[]>(`/api/faculty/subjects/${selectedSubject}/students`); if (r.success) setStudents(r.data); } catch { } };

  const handleSubmit = async () => {
    setLoading(true); setMessage('');
    const entries = Object.entries(marks).filter(([_, v]) => v >= 0).map(([student_id, marks_obtained]) => ({ student_id, subject_id: selectedSubject, marks_obtained }));
    try { await api.post('/api/faculty/marks/submit', { marks: entries }); setMessage('✓ Marks submitted for approval'); } catch (err: any) { setMessage(`✗ ${err.message}`); }
    setLoading(false);
  };

  const maxMarks = subjects.find(s => s.id === selectedSubject)?.max_marks || 100;

  return (
    <div>
      <PageHeader title="Marks Entry" description="Enter and submit marks for your subjects" />
      {message && <div className={`mb-4 p-3 rounded-lg text-sm font-medium ${message.startsWith('✓') ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>{message}</div>}
      <div className="mb-6">
        <label className="form-label">Subject</label>
        <select className="form-select w-80" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
          <option value="">Select subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code}) — Max: {s.max_marks}</option>)}
        </select>
      </div>
      {selectedSubject && (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Student</th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Email</th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Marks (/{maxMarks})</th>
            </tr></thead>
            <tbody>
              {students.length === 0 ? <tr><td colSpan={3} className="p-8 text-center text-muted-foreground"><ClipboardCheck size={32} className="mx-auto mb-2 opacity-30" />No students</td></tr> :
                students.map(s => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{s.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{s.email}</td>
                    <td className="p-4"><input type="number" min={0} max={maxMarks} className="form-input w-24 text-center" value={marks[s.id] ?? ''} onChange={e => setMarks({ ...marks, [s.id]: +e.target.value })} /></td>
                  </tr>
                ))}
            </tbody>
          </table>
          {students.length > 0 && (
            <div className="p-4 border-t border-border flex justify-end">
              <button onClick={handleSubmit} disabled={loading} className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-secondary transition-colors disabled:opacity-50 flex items-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Submit Marks
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default MarksEntry;
