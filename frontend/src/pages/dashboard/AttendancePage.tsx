import { useState, useEffect } from 'react';
import { CalendarCheck, Check, X as XIcon, Loader2 } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import { api } from '@/lib/utils';

const AttendancePage = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [session, setSession] = useState('morning');
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadSubjects(); }, []);
  useEffect(() => { if (selectedSubject) loadStudents(); }, [selectedSubject]);

  const loadSubjects = async () => {
    try { const r = await api.get<any[]>('/api/faculty/subjects'); if (r.success) setSubjects(r.data); } catch { }
  };
  const loadStudents = async () => {
    try { const r = await api.get<any[]>(`/api/faculty/subjects/${selectedSubject}/students`); if (r.success) { setStudents(r.data); const att: Record<string, string> = {}; r.data.forEach((s: any) => { att[s.id] = 'present'; }); setAttendance(att); } } catch { }
  };

  const toggleStatus = (id: string) => {
    setAttendance(prev => ({ ...prev, [id]: prev[id] === 'present' ? 'absent' : prev[id] === 'absent' ? 'od' : 'present' }));
  };

  const handleSubmit = async () => {
    setLoading(true); setMessage('');
    const records = Object.entries(attendance).map(([student_id, status]) => ({ student_id, subject_id: selectedSubject, date, session, status }));
    try { await api.post('/api/faculty/attendance/mark', { records }); setMessage('✓ Attendance marked'); } catch (err: any) { setMessage(`✗ ${err.message}`); }
    setLoading(false);
  };

  const statusColor = (s: string) => s === 'present' ? 'bg-success text-white' : s === 'absent' ? 'bg-destructive text-white' : 'bg-info text-white';

  return (
    <div>
      <PageHeader title="Mark Attendance" description="Record daily attendance for your subjects" />
      {message && <div className={`mb-4 p-3 rounded-lg text-sm font-medium ${message.startsWith('✓') ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>{message}</div>}
      <div className="flex flex-wrap gap-4 mb-6">
        <div><label className="form-label">Subject</label><select className="form-select" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}><option value="">Select</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}</select></div>
        <div><label className="form-label">Date</label><input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} /></div>
        <div><label className="form-label">Session</label><select className="form-select" value={session} onChange={e => setSession(e.target.value)}><option value="morning">Morning</option><option value="afternoon">Afternoon</option></select></div>
      </div>
      {selectedSubject && (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-border bg-muted/50">
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Student</th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Email</th>
              <th className="text-center p-4 text-xs font-semibold text-muted-foreground uppercase">Status</th>
            </tr></thead>
            <tbody>
              {students.length === 0 ? <tr><td colSpan={3} className="p-8 text-center text-muted-foreground text-sm">No students enrolled</td></tr> :
                students.map(s => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-sm font-medium">{s.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{s.email}</td>
                    <td className="p-4 text-center">
                      <button onClick={() => toggleStatus(s.id)} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide ${statusColor(attendance[s.id] || 'present')} transition-all`}>
                        {attendance[s.id] || 'present'}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {students.length > 0 && (
            <div className="p-4 border-t border-border flex justify-end">
              <button onClick={handleSubmit} disabled={loading} className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-secondary transition-colors disabled:opacity-50 flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />} Submit Attendance
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default AttendancePage;
