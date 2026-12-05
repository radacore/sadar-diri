import { useCallback, useEffect, useState } from 'react';
import {
    Badge,
    Button,
    Chip,
    EmptyState,
    Field,
    Input,
    ListRow,
    PageSection,
    Select,
    Sheet,
    Skeleton,
    Textarea,
    useConfirm,
    useToast,
} from '../../Components/UI';
import { Icon } from '../../Components/Icons';
import AppShell from '../../Layouts/AppShell';
import { api } from '../../lib/api';
import { formatDate, initials } from '../../lib/format';

export default function Notes() {
    const toast = useToast();
    const confirm = useConfirm();
    const [notes, setNotes] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [query, setQuery] = useState('');
    // Dibuka dari profil siswa atau alert: /bk/catatan?student_id=ID langsung memfilter siswa tersebut.
    const [studentFilter, setStudentFilter] = useState(() => new URLSearchParams(window.location.search).get('student_id') ?? '');
    const [detail, setDetail] = useState(null);
    const [form, setForm] = useState({
        student_id: '',
        title: '',
        summary: '',
        content: '',
        visible_to_student: false,
        is_sensitive: false,
    });

    const load = useCallback(async () => {
        try {
            const [noteList, studentList] = await Promise.all([
                api.get('/api/counselor/counseling-notes'),
                api.get('/api/counselor/students?per_page=100'),
            ]);
            setNotes(noteList.data ?? []);
            setStudents(studentList.data ?? []);
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        load();
    }, [load]);

    const submit = async (event) => {
        event.preventDefault();

        const decision = await confirm({
            title: 'Simpan laporan konseling?',
            description: 'Laporan tersimpan terenkripsi dan dapat dibuka kembali di halaman Laporan Konseling.',
            details: [
                { label: 'Siswa', value: students.find((item) => String(item.id) === String(form.student_id))?.name ?? '—' },
                { label: 'Jenis masalah', value: form.title || '—' },
            ],
            confirmLabel: 'Simpan laporan',
            tone: 'primary',
            icon: 'file',
        });
        if (!decision) return;

        setBusy(true);

        try {
            await api.post('/api/counselor/counseling-notes', {
                ...form,
                student_id: Number(form.student_id),
                occurred_at: new Date().toISOString(),
                status: 'open',
            });
            toast.push('Laporan konseling tersimpan.');
            setOpen(false);
            setForm({ student_id: '', title: '', summary: '', content: '', visible_to_student: false, is_sensitive: false });
            await load();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const openNote = async (note) => {
        if (note.is_sensitive) {
            const decision = await confirm({
                title: 'Buka laporan sensitif?',
                description: 'Laporan ini ditandai sensitif. Setiap pembukaan tercatat di log akses.',
                confirmLabel: 'Buka laporan',
                tone: 'warning',
                icon: 'shield',
            });
            if (!decision) return;
        }

        setDetail({ note, data: null });

        try {
            const response = await api.get(`/api/counselor/counseling-notes/${note.id}${note.is_sensitive ? '?confirm_sensitive=1' : ''}`);
            setDetail({ note, data: response.data });
        } catch (error) {
            toast.push(error.message, 'error');
            setDetail(null);
        }
    };

    const term = query.trim().toLowerCase();
    const visibleNotes = notes.filter((note) => {
        const matchesTerm = !term || `${note.title} ${note.student.name}`.toLowerCase().includes(term);
        const matchesStudent = !studentFilter || String(note.student.id) === studentFilter;

        return matchesTerm && matchesStudent;
    });

    return (
        <AppShell
            title="Laporan Konseling"
            subtitle="Laporan konseling tiap siswa, tersimpan terenkripsi dan hanya dapat dibaca Guru BK"
            actions={<Button className="min-h-[44px]" onClick={() => setOpen(true)}>Tulis laporan</Button>}
        >
            <div className="space-y-4">
                <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#94a3b8]" aria-hidden="true">
                        <Icon name="search" size={16} />
                    </span>
                    <Input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Cari jenis masalah atau nama siswa"
                        className="pl-9"
                        aria-label="Cari laporan"
                    />
                </div>

                {students.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        <Chip active={!studentFilter} onClick={() => setStudentFilter('')}>Semua siswa</Chip>
                        {students.map((student) => (
                            <Chip
                                key={student.id}
                                active={String(student.id) === studentFilter}
                                onClick={() => setStudentFilter(String(student.id))}
                            >
                                {student.name}
                            </Chip>
                        ))}
                    </div>
                ) : null}

                {loading ? <Skeleton rows={5} /> : notes.length === 0 ? (
                    <div className="rounded-[22px] border border-[#e2e8f0] bg-white">
                        <EmptyState
                            title="Belum ada laporan"
                            description="Laporan konseling hanya dapat dibaca Guru BK."
                            action={<Button className="min-h-[44px]" onClick={() => setOpen(true)}>Tulis laporan</Button>}
                        />
                    </div>
                ) : visibleNotes.length === 0 ? (
                    <div className="rounded-[22px] border border-[#e2e8f0] bg-white">
                        <EmptyState
                            title="Tidak ada laporan cocok"
                            description="Ubah kata kunci atau pilih siswa lain."
                            action={
                                <Button
                                    variant="outline"
                                    className="min-h-[44px]"
                                    onClick={() => {
                                        setQuery('');
                                        setStudentFilter('');
                                    }}
                                >
                                    Reset filter
                                </Button>
                            }
                        />
                    </div>
                ) : (
                    <PageSection
                        title="Laporan"
                        action={<span className="text-[11px] font-semibold text-[#64748b]">{visibleNotes.length} laporan</span>}
                    >
                        <div className="grid grid-cols-1 gap-2">
                            {visibleNotes.map((note) => (
                                <ListRow
                                    key={note.id}
                                    onClick={() => openNote(note)}
                                    leading={
                                        <span className="sd-avatar flex h-10 w-10 items-center justify-center rounded-full text-[12px] font-bold">
                                            {initials(note.student.name)}
                                        </span>
                                    }
                                    title={note.title}
                                    subtitle={`${note.student.name} · ${formatDate(note.occurred_at)}`}
                                    meta={
                                        <>
                                            <Badge tone={note.status === 'open' ? 'warning' : 'success'}>
                                                {note.status === 'open' ? 'Berlangsung' : 'Selesai'}
                                            </Badge>
                                            <Badge tone={note.visible_to_student ? 'info' : 'neutral'}>
                                                {note.visible_to_student ? 'Terlihat siswa' : 'Privat'}
                                            </Badge>
                                            {note.is_sensitive ? <Badge tone="danger">Sensitif</Badge> : null}
                                        </>
                                    }
                                />
                            ))}
                        </div>
                    </PageSection>
                )}
            </div>

            <Sheet
                open={open}
                onClose={() => setOpen(false)}
                title="Laporan konseling baru"
                footer={
                    <>
                        <Button variant="outline" className="flex-1 min-h-[44px]" onClick={() => setOpen(false)}>Batal</Button>
                        <Button type="submit" form="counseling-form" className="flex-1 min-h-[44px]" disabled={busy}>
                            {busy ? 'Menyimpan…' : 'Simpan laporan'}
                        </Button>
                    </>
                }
            >
                <form id="counseling-form" onSubmit={submit} className="space-y-3">
                    <Field label="Siswa" required htmlFor="student">
                        <Select
                            id="student"
                            value={form.student_id}
                            onChange={(event) => setForm({ ...form, student_id: event.target.value })}
                            required
                        >
                            <option value="">Pilih siswa</option>
                            {students.map((item) => <option key={item.id} value={item.id}>{item.name} — {item.class?.name}</option>)}
                        </Select>
                    </Field>
                    <Field label="Jenis masalah" required htmlFor="title">
                        <Input id="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="mis. Masalah belajar" required />
                    </Field>
                    <Field label="Uraian masalah" htmlFor="summary">
                        <Textarea id="summary" rows={3} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} />
                    </Field>
                    <Field label="Teknik konseling yang digunakan dan tindak lanjut" required htmlFor="content" hint="Terenkripsi. Hanya Guru BK yang dapat membaca.">
                        <Textarea id="content" rows={5} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} required />
                    </Field>
                    <label className="flex min-h-[44px] items-center gap-2.5 text-[12px]">
                        <input
                            type="checkbox"
                            checked={form.visible_to_student}
                            onChange={(event) => setForm({ ...form, visible_to_student: event.target.checked })}
                            className="h-5 w-5 accent-[#7a4988]"
                        />
                        Jenis dan uraian masalah dapat dilihat siswa
                    </label>
                    <label className="flex min-h-[44px] items-center gap-2.5 text-[12px]">
                        <input
                            type="checkbox"
                            checked={form.is_sensitive}
                            onChange={(event) => setForm({ ...form, is_sensitive: event.target.checked })}
                            className="h-5 w-5 accent-[#7a4988]"
                        />
                        Tandai sensitif (konfirmasi tambahan saat dibuka)
                    </label>
                </form>
            </Sheet>

            <Sheet
                open={Boolean(detail)}
                onClose={() => setDetail(null)}
                title="Laporan konseling"
                footer={<Button variant="outline" className="flex-1 min-h-[44px]" onClick={() => setDetail(null)}>Tutup</Button>}
            >
                {detail ? (
                    <div className="space-y-4">
                        <div>
                            <p className="text-[15px] font-bold leading-snug text-[#1e293b]">{detail.note.title}</p>
                            <p className="mt-0.5 text-[12px] text-[#64748b]">{detail.note.student.name} · {formatDate(detail.note.occurred_at)}</p>
                        </div>
                        {detail.data ? (
                            <dl className="space-y-3 text-[13px]">
                                <div>
                                    <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748b]">Uraian masalah</dt>
                                    <dd className="mt-1 whitespace-pre-line leading-relaxed text-[#1e293b]">{detail.data.summary || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748b]">Teknik konseling yang digunakan dan tindak lanjut</dt>
                                    <dd className="mt-1 whitespace-pre-line leading-relaxed text-[#1e293b]">{detail.data.content}</dd>
                                </div>
                            </dl>
                        ) : <Skeleton rows={3} />}
                    </div>
                ) : null}
            </Sheet>
        </AppShell>
    );
}
