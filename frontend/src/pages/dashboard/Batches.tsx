import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Layers, Plus, X } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import { api } from '@/lib/utils';

const Batches = () => {
  const [batches, setBatches] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', program_id: '', semester: 1, max_students: 60 });

  useEffect(() => { load(); }, []);
  const load = async () => {
    const [b, p] = await Promise.all([
      api.get<any[]>('/api/institution/batches').catch(() => ({ success: false, data: [] } as any)),
      api.get<any[]>('/api/admin/programs').catch(() => ({ success: false, data: [] } as any)),
    ]);
    if (b.success) setBatches(b.data);
    if (p.success) setPrograms(p.data);
  };
  const handleCreate = async () => {
    try { await api.post('/api/institution/batches', form); setShowForm(false); setForm({ name: '', code: '', program_id: '', semester: 1, max_students: 60 }); load(); } catch { }
  };

  const selectedProgram = programs.find(p => p.id === form.program_id);
  const maxSemesters = selectedProgram ? (selectedProgram.duration_years || 4) * 2 : 8;

  return (
    <div>
      <PageHeader title="Batches & Sections" description="Manage student batches" actions={
        <button onClick={() => setShowForm(!showForm)} className="bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-secondary transition-colors"><Plus size={16} /> Create Batch</button>
      } />
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6">
          <div className="flex justify-between mb-4"><h3 className="font-bold font-heading">New Batch</h3><button onClick={() => setShowForm(false)}><X size={18} className="text-muted-foreground" /></button></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Section A" /></div>
            <div><label className="form-label">Code</label><input className="form-input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="CSE-A-2024" /></div>
            <div><label className="form-label">Program</label><select className="form-select" value={form.program_id} onChange={e => setForm({ ...form, program_id: e.target.value })}><option value="">Select</option>{programs.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}</select></div>
            <div>
              <label className="form-label">Semester</label>
              <select className="form-select" value={form.semester} onChange={e => setForm({ ...form, semester: +e.target.value })} disabled={!form.program_id}>
                {!form.program_id && <option value="">Select Program First</option>}
                {form.program_id && [...Array(maxSemesters)].map((_, i) => <option key={i + 1} value={i + 1}>Semester {i + 1}</option>)}
              </select>
            </div>
            <div><label className="form-label">Max Students</label><input type="number" className="form-input" value={form.max_students} onChange={e => setForm({ ...form, max_students: +e.target.value })} /></div>
          </div>
          <button onClick={handleCreate} disabled={!form.name || !form.code || !form.program_id || !form.semester} className="mt-4 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-secondary transition-colors disabled:opacity-50">Create</button>
        </motion.div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {batches.length === 0 ? (
          <div className="glass-card p-8 col-span-full text-center text-muted-foreground"><Layers size={32} className="mx-auto mb-2 opacity-30" /><p>No batches yet</p></div>
        ) : batches.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5">
            <div className="flex justify-between"><div><h3 className="font-bold text-foreground">{b.name}</h3><p className="text-xs text-muted-foreground font-mono">{b.code}</p></div><span className="badge-role badge-admin text-[10px]">{b.programs?.name || ''}</span></div>
            <div className="mt-3 text-xs text-muted-foreground space-y-1"><div>Semester: {b.semester || '—'}</div><div>Max: {b.max_students} students</div></div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
export default Batches;
