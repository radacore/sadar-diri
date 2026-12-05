import { useCallback, useEffect, useState } from 'react';
import {
    Badge,
    Button,
    Card,
    CardTitle,
    EmptyState,
    Field,
    IconButton,
    Input,
    ListRow,
    Progress,
    Segmented,
    Sheet,
    Skeleton,
    StatTile,
    Textarea,
    useConfirm,
    useToast,
} from '../../Components/UI';
import { Icon } from '../../Components/Icons';
import UserAvatar from '../../Components/UserAvatar';
import AppShell from '../../Layouts/AppShell';
import { api } from '../../lib/api';
import { ADMISSION_PATHS, SOCIAL_AID, SOCIAL_PLATFORMS, formatDate, initials, label, relative } from '../../lib/format';

const tabs = [
    { value: 'ringkasan', label: 'Ringkasan' },
    { value: 'jurnal', label: 'Jurnal' },
    { value: 'refleksi', label: 'Refleksi' },
    { value: 'prestasi', label: 'Prestasi' },
    { value: 'rencana', label: 'Rencana' },
    { value: 'profil', label: 'Profil' },
];

const emptyAchievement = {
    category: 'academic',
    is_competition: false,
    title: '',
    organizer: '',
    level: 'school',
    achieved_at: new Date().toISOString().slice(0, 10),
    rank: '',
    description: '',
};

const emptyBiodata = {
    birth_date: '',
    birth_place: '',
    nickname: '',
    ethnicity: '',
    religion: '',
    family_status: '',
    gender: '',
    address: '',
    phone: '',
    height_cm: '',
    weight_kg: '',
    blood_type: '',
    medical_history: '',
    health_notes: '',
    extra_fields: [],
    nik: '',
    nisn: '',
    birth_order: '',
    previous_school: '',
    favorite_subject: '',
    hobby: '',
    dream: '',
    admission_class: '',
    admission_date: '',
    admission_path: '',
    kip_recipient: false,
    kip_number: '',
    pkh_recipient: false,
    pkh_number: '',
    father_phone: '',
    mother_phone: '',
    father_name: '',
    mother_name: '',
    parent_address: '',
    father_address: '',
    mother_address: '',
    father_occupation: '',
    mother_occupation: '',
    guardian_name: '',
    guardian_phone: '',
    guardian_address: '',
    guardian_occupation: '',
    social_media: {},
};

const emptySelf = {
    psychological_summary: '',
    character_summary: '',
    strengths: '',
    weaknesses: '',
};

export default function StudentDetail({ studentId }) {
    const toast = useToast();
    const confirm = useConfirm();
    const [overview, setOverview] = useState(null);
    const [journals, setJournals] = useState([]);
    const [reflections, setReflections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [noteOpen, setNoteOpen] = useState(false);
    const [note, setNote] = useState({ title: '', summary: '', content: '', visible_to_student: false });
    const [busy, setBusy] = useState(false);
    const [tab, setTab] = useState('ringkasan');
    const [openJournal, setOpenJournal] = useState(null);
    const [achievements, setAchievements] = useState([]);
    const [planData, setPlanData] = useState(null);
    const [achievementOpen, setAchievementOpen] = useState(false);
    const [achievementForm, setAchievementForm] = useState(emptyAchievement);
    const [biodataForm, setBiodataForm] = useState(emptyBiodata);
    const [selfForm, setSelfForm] = useState(emptySelf);
    const [profileOpen, setProfileOpen] = useState(false);
    const [replyFor, setReplyFor] = useState(null);
    const [replyText, setReplyText] = useState('');

    const load = useCallback(async () => {
        try {
            const [overviewResponse, journalResponse, reflectionResponse, achievementResponse, planResponse] = await Promise.all([
                api.get(`/api/counselor/students/${studentId}/overview`),
                api.get(`/api/counselor/students/${studentId}/journals`),
                api.get(`/api/counselor/students/${studentId}/reflections`),
                api.get(`/api/counselor/students/${studentId}/achievements`),
                api.get(`/api/counselor/students/${studentId}/action-plan`),
            ]);
            setOverview(overviewResponse.data);
            setJournals(journalResponse.data ?? []);
            setReflections(reflectionResponse.data ?? []);
            setAchievements(achievementResponse.data ?? []);
            setPlanData(planResponse.data);
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [studentId, toast]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        if (!overview?.profile) return;

        const biodata = overview.profile.biodata ?? {};
        const self = overview.profile.self_profile ?? {};

        setBiodataForm({
            birth_date: biodata.birth_date ?? '',
            birth_place: biodata.birth_place ?? '',
            religion: biodata.religion ?? '',
            family_status: biodata.family_status ?? '',
            nickname: biodata.nickname ?? '',
            ethnicity: biodata.ethnicity ?? '',
            gender: biodata.gender ?? '',
            address: biodata.address ?? '',
            phone: biodata.phone ?? '',
            height_cm: biodata.height_cm ?? '',
            weight_kg: biodata.weight_kg ?? '',
            blood_type: biodata.blood_type ?? '',
            medical_history: biodata.medical_history ?? '',
            health_notes: biodata.health_notes ?? '',
            extra_fields: biodata.extra_fields ?? [],
            nik: biodata.nik ?? '',
            nisn: biodata.nisn ?? '',
            birth_order: biodata.birth_order ?? '',
            previous_school: biodata.previous_school ?? '',
            favorite_subject: biodata.favorite_subject ?? '',
            hobby: biodata.hobby ?? '',
            dream: biodata.dream ?? '',
            admission_class: biodata.admission_class ?? '',
            admission_date: biodata.admission_date ?? '',
            admission_path: biodata.admission_path ?? '',
            kip_recipient: Boolean(biodata.kip_recipient),
            kip_number: biodata.kip_number ?? '',
            pkh_recipient: Boolean(biodata.pkh_recipient),
            pkh_number: biodata.pkh_number ?? '',
            father_phone: biodata.father_phone ?? '',
            mother_phone: biodata.mother_phone ?? '',
            father_name: biodata.father_name ?? '',
            mother_name: biodata.mother_name ?? '',
            parent_address: biodata.parent_address ?? '',
            father_address: biodata.father_address ?? '',
            mother_address: biodata.mother_address ?? '',
            guardian_name: biodata.guardian_name ?? '',
            guardian_phone: biodata.guardian_phone ?? '',
            guardian_address: biodata.guardian_address ?? '',
            guardian_occupation: biodata.guardian_occupation ?? '',
            social_media: biodata.social_media ?? {},
        });

        setSelfForm({
            psychological_summary: self.psychological_summary ?? '',
            character_summary: self.character_summary ?? '',
            strengths: self.strengths ?? '',
            weaknesses: self.weaknesses ?? '',
        });
    }, [overview]);

    const saveAchievement = async (event) => {
        event.preventDefault();

        const decision = await confirm({
            title: 'Tambahkan prestasi untuk siswa?',
            description: 'Prestasi yang dicatat Guru BK langsung berstatus terverifikasi.',
            details: [
                { label: 'Siswa', value: overview?.student?.name ?? '—' },
                { label: 'Prestasi', value: achievementForm.title },
            ],
            confirmLabel: 'Simpan prestasi',
            tone: 'primary',
            icon: 'sparkle',
        });
        if (!decision) return;

        setBusy(true);

        try {
            await api.post(`/api/counselor/students/${studentId}/achievements`, {
                ...achievementForm,
                is_competition: achievementForm.category === 'soft_skill' ? false : Boolean(achievementForm.is_competition),
                rank: (achievementForm.category === 'soft_skill' || !achievementForm.is_competition) ? null : achievementForm.rank,
            });
            toast.push('Prestasi ditambahkan.');
            setAchievementOpen(false);
            setAchievementForm(emptyAchievement);
            await load();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const updateSocialBiodata = (platform, value) => {
        setBiodataForm({
            ...biodataForm,
            social_media: { ...(biodataForm.social_media ?? {}), [platform]: value },
        });
    };

    const updateExtraBiodata = (index, key, value) => {
        const rows = [...(biodataForm.extra_fields ?? [])];
        rows[index] = { ...rows[index], [key]: value };
        setBiodataForm({ ...biodataForm, extra_fields: rows });
    };

    const removeExtraBiodata = (index) => {
        setBiodataForm({
            ...biodataForm,
            extra_fields: (biodataForm.extra_fields ?? []).filter((_, position) => position !== index),
        });
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        const decision = await confirm({
            title: 'Simpan perubahan profil siswa?',
            description: 'Perubahan dicatat di audit log dan riwayat versi profil.',
            confirmLabel: 'Simpan profil',
            tone: 'warning',
            icon: 'shield',
        });
        if (!decision) return;

        setBusy(true);

        try {
            await api.put(`/api/counselor/students/${studentId}/profile/biodata`, {
                ...biodataForm,
                height_cm: biodataForm.height_cm === '' ? null : Number(biodataForm.height_cm),
                weight_kg: biodataForm.weight_kg === '' ? null : Number(biodataForm.weight_kg),
                birth_date: biodataForm.birth_date || null,
                admission_date: biodataForm.admission_date || null,
                birth_order: biodataForm.birth_order === '' ? null : Number(biodataForm.birth_order),
                gender: biodataForm.gender || null,
            });
            await api.put(`/api/counselor/students/${studentId}/profile/self`, selfForm);
            toast.push('Profil siswa diperbarui.');
            setProfileOpen(false);
            await load();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const sendReply = async (entry) => {
        if (!replyText.trim()) return;

        const decision = await confirm({
            title: 'Kirim balasan ke siswa?',
            description: 'Siswa akan menerima notifikasi dan dapat membaca balasan di riwayat jurnalnya.',
            details: [
                { label: 'Siswa', value: overview?.student?.name ?? '—' },
                { label: 'Tanggal jurnal', value: formatDate(entry.entry_date) },
            ],
            confirmLabel: 'Kirim balasan',
            tone: 'primary',
            icon: 'send',
        });
        if (!decision) return;

        setBusy(true);

        try {
            await api.post(`/api/counselor/journals/${entry.id}/replies`, { content: replyText });
            toast.push('Balasan terkirim.');
            setReplyFor(null);
            setReplyText('');
            await load();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const saveNote = async (event) => {
        event.preventDefault();

        const decision = await confirm({
            title: 'Simpan laporan konseling?',
            description: note.visible_to_student
                ? 'Jenis dan uraian masalah akan terlihat oleh siswa.'
                : 'Laporan terenkripsi dan hanya dapat dibaca Guru BK.',
            details: [
                { label: 'Siswa', value: overview?.student?.name ?? '—' },
                { label: 'Jenis masalah', value: note.title },
            ],
            confirmLabel: 'Simpan laporan',
            tone: 'primary',
            icon: 'file',
        });
        if (!decision) return;

        setBusy(true);

        try {
            await api.post('/api/counselor/counseling-notes', {
                student_id: Number(studentId),
                occurred_at: new Date().toISOString(),
                ...note,
            });
            toast.push('Laporan konseling tersimpan.');
            setNoteOpen(false);
            setNote({ title: '', summary: '', content: '', visible_to_student: false });
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    if (loading) {
        return (
            <AppShell title="Profil siswa" subtitle="Memuat data…">
                <Skeleton rows={6} />
            </AppShell>
        );
    }

    if (!overview) {
        return (
            <AppShell title="Profil siswa" subtitle="Data tidak dapat dimuat">
                <Card>
                    <p className="text-[13px] text-[#475569]">Data siswa tidak dapat dimuat. Coba muat ulang halaman.</p>
                    <Button variant="outline" className="mt-3" onClick={() => window.location.reload()}>Muat ulang</Button>
                </Card>
            </AppShell>
        );
    }

    const student = overview.student;
    const openAlerts = overview.open_alerts;

    return (
        <AppShell
            title="Profil siswa"
            subtitle="Riwayat jurnal, refleksi, dan pendampingan"
            actions={
                <>
                    <Button variant="ghost" onClick={() => (window.location.href = '/bk/siswa')}>Kembali</Button>
                    <Button onClick={() => setNoteOpen(true)}>Tulis laporan konseling</Button>
                    <Button variant="outline" onClick={() => (window.location.href = `/bk/catatan?student_id=${studentId}`)}>Lihat laporan konseling</Button>
                    <Button variant="outline" onClick={() => (window.location.href = '/bk/refleksi')}>Buat sesi refleksi</Button>
                    <Button variant="ghost" onClick={() => window.location.reload()}>Muat ulang</Button>
                </>
            }
        >
            <div className="space-y-4">
                <section className="rounded-[24px] border border-[#e2e8f0] bg-white p-4 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.12)]">
                    <div className="flex items-center gap-3">
                        <UserAvatar name={student.name} url={student.avatar_url} size={56} />
                        <div className="min-w-0">
                            <h2 className="truncate text-[18px] font-extrabold leading-tight">{student.name}</h2>
                            <p className="truncate text-[12px] text-[#64748b]">
                                {student.class?.name ?? '—'} · NIS {student.identity_number ?? '—'}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#94a3b8]">
                                Aktif {relative(overview.activity.last_activity_at)} · {overview.activity.journal_streak_days} hari menulis
                            </p>
                        </div>
                    </div>
                    <Segmented className="mt-4 [&>button]:min-h-[44px]" options={tabs} value={tab} onChange={setTab} />
                </section>

                {tab === 'ringkasan' ? (
                    <div className="grid gap-4">
                        <div className="grid grid-cols-2 gap-3">
                            <StatTile
                                label="Mood 7 hari"
                                value={`${overview.activity.mood_7d.positive_days}/${overview.activity.mood_7d.negative_days}`}
                                hint="positif / negatif"
                                tone="primary"
                                icon="sparkle"
                            />
                            <StatTile
                                label="Jurnal"
                                value={journals.length}
                                hint={`${overview.activity.journal_streak_days} hari menulis`}
                                icon="book"
                            />
                            <StatTile
                                label="Prestasi"
                                value={overview.portfolio.total}
                                hint={`${overview.portfolio.verified} terverifikasi`}
                                icon="target"
                            />
                            <StatTile
                                label="Alert terbuka"
                                value={openAlerts}
                                hint={openAlerts > 0 ? 'Perlu tindak lanjut' : 'Tidak ada alert'}
                                tone={openAlerts > 0 ? 'danger' : 'default'}
                                icon="alert"
                            />
                        </div>

                        <Card>
                            <CardTitle>Ringkasan konseling</CardTitle>
                            <dl className="space-y-3 text-[12.5px]">
                                <div>
                                    <dt className="font-semibold">Keunikan diri</dt>
                                    <dd className="break-words text-[#475569]">{overview.profile.psychological_summary || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="font-semibold">Kelebihan</dt>
                                    <dd className="break-words text-[#475569]">{overview.profile.strengths || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="font-semibold">Kekurangan</dt>
                                    <dd className="break-words text-[#475569]">{overview.profile.weaknesses || '—'}</dd>
                                </div>
                            </dl>
                            <div className="mt-4">
                                <Progress value={overview.profile.completeness_percent} label="Kelengkapan profil" />
                            </div>
                            <p className="mt-2 text-[11px] text-[#5b6b7f]">
                                {overview.profile.published_at
                                    ? `Dipublikasikan ${formatDate(overview.profile.published_at)}`
                                    : 'Belum dipublikasikan'}
                            </p>
                        </Card>
                    </div>
                ) : null}

                {tab === 'jurnal' ? (
                    <div>
                        {journals.length === 0 ? (
                            <div className="rounded-[22px] border border-dashed border-[#cbd5e1] bg-white/70">
                                <EmptyState title="Belum ada jurnal" description="Siswa belum menulis jurnal." />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {journals.map((entry) => (
                                    <div key={entry.id}>
                                        <ListRow
                                            onClick={() => setOpenJournal(openJournal === entry.id ? null : entry.id)}
                                            leading={
                                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3eaf6] text-[#7a4988]">
                                                    <Icon name="book" size={17} />
                                                </span>
                                            }
                                            title={formatDate(entry.entry_date)}
                                            subtitle={entry.activating_event}
                                            meta={
                                                <>
                                                    <Badge tone="info">Curhat ABC</Badge>
                                                    {entry.is_flagged ? <Badge tone="danger">Perlu perhatian</Badge> : null}
                                                    {entry.follow_up_requested ? <Badge tone="warning">Minta tindak lanjut</Badge> : null}
                                                    {entry.replies?.length ? <Badge tone="success">{entry.replies.length} balasan</Badge> : null}
                                                </>
                                            }
                                            trailing={
                                                <Icon
                                                    name="chevron"
                                                    size={16}
                                                    className={`text-[#94a3b8] transition ${openJournal === entry.id ? 'rotate-180' : ''}`}
                                                />
                                            }
                                        />
                                        {openJournal === entry.id ? (
                                            <div className="mt-2 space-y-1.5 break-words rounded-[16px] border border-[#e2e8f0] bg-white p-3 text-[12px]">
                                                <p><span className="font-semibold">A:</span> {entry.activating_event}</p>
                                                <p><span className="font-semibold">B:</span> {entry.belief}</p>
                                                <p><span className="font-semibold">C:</span> {entry.consequence}</p>

                                                <div className="mt-3 border-t border-[#e2e8f0] pt-3">
                                                    <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#64748b]">Balasan Anda</p>
                                                    {entry.replies?.length ? (
                                                        <div className="space-y-2">
                                                            {entry.replies.map((reply) => (
                                                                <div key={reply.id} className="rounded-2xl bg-[#f3eaf6] p-2.5">
                                                                    <p className="text-[12px] leading-relaxed">{reply.content}</p>
                                                                    <p className="mt-1 text-[10.5px] text-[#64748b]">
                                                                        {reply.counselor_name} · {formatDate(reply.created_at, true)}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-[11.5px] text-[#64748b]">Belum ada balasan.</p>
                                                    )}

                                                    {replyFor === entry.id ? (
                                                        <div className="mt-2 space-y-2">
                                                            <Textarea
                                                                rows={3}
                                                                value={replyText}
                                                                onChange={(event) => setReplyText(event.target.value)}
                                                                placeholder="Tulis tanggapan yang menenangkan dan terarah…"
                                                                aria-label="Balasan untuk siswa"
                                                            />
                                                            <div className="flex gap-2">
                                                                <Button variant="outline" className="flex-1" onClick={() => { setReplyFor(null); setReplyText(''); }}>
                                                                    Batal
                                                                </Button>
                                                                <Button variant="primary" className="flex-1" disabled={busy || !replyText.trim()} onClick={() => sendReply(entry)}>
                                                                    Kirim balasan
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            variant="soft"
                                                            className="mt-2 w-full"
                                                            onClick={() => { setReplyFor(entry.id); setReplyText(''); }}
                                                        >
                                                            Balas jurnal ini
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        )}
                        <p className="pt-1 text-[11px] text-[#5b6b7f]">
                            Setiap pembukaan data tercatat di audit log dan terlihat oleh siswa.
                        </p>
                    </div>
                ) : null}

                {tab === 'refleksi' ? (
                    <div>
                        {reflections.length === 0 ? (
                            <div className="rounded-[22px] border border-dashed border-[#cbd5e1] bg-white/70">
                                <EmptyState title="Belum ada refleksi" description="Belum ada sesi refleksi untuk siswa ini." />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {reflections.map((item) => (
                                    <ListRow
                                        key={item.id}
                                        leading={
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e0f2fe] text-[#0369a1]">
                                                <Icon name="clock" size={17} />
                                            </span>
                                        }
                                        title={label('reflection', item.type)}
                                        subtitle={item.week_start ? formatDate(item.week_start) : formatDate(item.submitted_at)}
                                        meta={
                                            <Badge tone={item.has_feedback ? 'success' : 'neutral'}>
                                                {item.has_feedback ? 'Ada umpan balik' : label('reflectionStatus', item.status)}
                                            </Badge>
                                        }
                                        trailing={<Icon name="chevron" size={16} className="text-[#94a3b8]" />}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                ) : null}
                {tab === 'prestasi' ? (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-[15px] font-bold">Portofolio prestasi</h2>
                            <Button size="sm" variant="primary" onClick={() => setAchievementOpen(true)}>Tambah prestasi</Button>
                        </div>

                        {achievements.length === 0 ? (
                            <div className="rounded-[22px] border border-dashed border-[#cbd5e1] bg-white/70">
                                <EmptyState title="Belum ada prestasi" description="Catat capaian siswa bila Anda menemukannya." />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {achievements.map((item) => (
                                    <ListRow
                                        key={item.id}
                                        leading={
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fef3c7] text-[#b45309]">
                                                <Icon name="sparkle" size={17} />
                                            </span>
                                        }
                                        title={item.title}
                                        subtitle={`${label('category', item.category)} · ${label('level', item.level)} · ${formatDate(item.achieved_at)}`}
                                        meta={
                                            <>
                                                {item.category !== 'competition' && item.is_competition ? <Badge tone="warning">Lomba</Badge> : null}
                                                <Badge tone={item.verification_status === 'verified' ? 'success' : item.verification_status === 'rejected' ? 'danger' : 'warning'}>
                                                    {label('verification', item.verification_status)}
                                                </Badge>
                                            </>
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                ) : null}

                {tab === 'rencana' ? (
                    <div className="space-y-4">
                        {planData?.plan ? (
                            <Card>
                                <CardTitle action={<Badge tone="info">{formatDate(planData.plan.period_start)} – {formatDate(planData.plan.period_end)}</Badge>}>
                                    Target bulan ini
                                </CardTitle>
                                {planData.plan.targets.length === 0 ? (
                                    <p className="text-[12.5px] text-[#64748b]">Siswa belum menetapkan target.</p>
                                ) : (
                                    <div className="space-y-2">
                                        {planData.plan.targets.map((target) => (
                                            <div key={target.id} className="rounded-2xl border border-[#e2e8f0] p-3">
                                                <p className="text-[13px] font-semibold">{target.title}</p>
                                                {target.success_indicator ? (
                                                    <p className="mt-0.5 text-[11.5px] text-[#64748b]">Indikator: {target.success_indicator}</p>
                                                ) : null}
                                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                    <Badge tone={target.status === 'achieved' ? 'success' : target.status === 'not_achieved' ? 'danger' : 'info'}>
                                                        {label('targetStatus', target.status)}
                                                    </Badge>
                                                    <Badge tone="neutral">{label('targetBasis', target.basis ?? 'general')}</Badge>
                                                    {target.due_date ? (
                                                        <Badge tone="neutral">Tenggat {formatDate(target.due_date)}</Badge>
                                                    ) : null}
                                                </div>
                                                {(target.steps ?? []).length > 0 ? (
                                                    <ul className="mt-2 space-y-1">
                                                        {target.steps.map((step) => (
                                                            <li key={step.id} className="flex items-start gap-2 text-[11.5px] text-[#475569]">
                                                                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${step.is_done ? 'bg-[#047857]' : 'bg-[#cbd5e1]'}`} aria-hidden="true" />
                                                                <span className={step.is_done ? 'line-through text-[#94a3b8]' : ''}>{step.title}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : null}
                                                {target.progress_note ? (
                                                    <p className="mt-2 text-[11.5px] text-[#64748b]">Catatan: {target.progress_note}</p>
                                                ) : null}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </Card>
                        ) : (
                            <div className="rounded-[22px] border border-dashed border-[#cbd5e1] bg-white/70">
                                <EmptyState title="Belum ada rencana aksi" description="Siswa belum menyusun target bulanan." />
                            </div>
                        )}

                        <Card>
                            <CardTitle>Rencana masa depan</CardTitle>
                            {planData?.future_plan ? (
                                <dl className="space-y-2.5 text-[12.5px]">
                                    <div>
                                        <dt className="font-semibold">Cita-cita</dt>
                                        <dd className="break-words text-[#475569]">{planData.future_plan.dream || '—'}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-semibold">Rencana karier</dt>
                                        <dd className="break-words text-[#475569]">{planData.future_plan.career_plan || '—'}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-semibold">Rencana pendidikan</dt>
                                        <dd className="break-words text-[#475569]">{planData.future_plan.education_plan || '—'}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-semibold">Langkah konkret</dt>
                                        <dd className="break-words text-[#475569]">{planData.future_plan.concrete_targets || '—'}</dd>
                                    </div>
                                </dl>
                            ) : (
                                <p className="text-[12.5px] text-[#64748b]">Siswa belum mengisi rencana masa depan.</p>
                            )}
                        </Card>
                    </div>
                ) : null}

                {tab === 'profil' ? (
                    <div className="space-y-4">
                        <Card>
                            <CardTitle action={<Button size="sm" variant="outline" onClick={() => setProfileOpen(true)}>Ubah profil</Button>}>
                                Biodata & profil diri
                            </CardTitle>
                            <dl className="space-y-2.5 text-[12.5px]">
                                <div><dt className="font-semibold">Tempat, tanggal lahir</dt><dd className="text-[#475569]">{[biodataForm.birth_place, biodataForm.birth_date ? formatDate(biodataForm.birth_date) : null].filter(Boolean).join(', ') || '—'}</dd></div>
                                <div><dt className="font-semibold">Nama panggilan</dt><dd className="break-words text-[#475569]">{biodataForm.nickname || '—'}</dd></div>
                                <div><dt className="font-semibold">Suku</dt><dd className="break-words text-[#475569]">{biodataForm.ethnicity || '—'}</dd></div>
                                <div><dt className="font-semibold">Agama</dt><dd className="text-[#475569]">{biodataForm.religion ? label('religion', biodataForm.religion) : '—'}</dd></div>
                                <div><dt className="font-semibold">Status dalam keluarga</dt><dd className="text-[#475569]">{biodataForm.family_status ? label('familyStatus', biodataForm.family_status) : '—'}</dd></div>
                                <div><dt className="font-semibold">Anak ke-</dt><dd className="text-[#475569]">{biodataForm.birth_order || '—'}</dd></div>
                                <div><dt className="font-semibold">NISN</dt><dd className="tabular text-[#475569]">{biodataForm.nisn || '—'}</dd></div>
                                <div><dt className="font-semibold">Jenis kelamin</dt><dd className="text-[#475569]">{biodataForm.gender === 'male' ? 'Laki-laki' : biodataForm.gender === 'female' ? 'Perempuan' : '—'}</dd></div>
                                <div><dt className="font-semibold">Kontak</dt><dd className="break-words text-[#475569]">{biodataForm.phone || '—'}</dd></div>
                                <div><dt className="font-semibold">NIK</dt><dd className="tabular break-words text-[#475569]">{biodataForm.nik || '—'}</dd></div>
                                <div><dt className="font-semibold">Telepon ayah</dt><dd className="break-words text-[#475569]">{biodataForm.father_phone || '—'}</dd></div>
                                <div><dt className="font-semibold">Telepon ibu</dt><dd className="break-words text-[#475569]">{biodataForm.mother_phone || '—'}</dd></div>
                                <div><dt className="font-semibold">Sekolah asal</dt><dd className="break-words text-[#475569]">{biodataForm.previous_school || '—'}</dd></div>
                                <div><dt className="font-semibold">Mapel favorit</dt><dd className="break-words text-[#475569]">{biodataForm.favorite_subject || '—'}</dd></div>
                                <div><dt className="font-semibold">Hobi</dt><dd className="break-words text-[#475569]">{biodataForm.hobby || '—'}</dd></div>
                                <div><dt className="font-semibold">Cita-cita</dt><dd className="break-words text-[#475569]">{biodataForm.dream || '—'}</dd></div>
                                <div><dt className="font-semibold">Diterima</dt><dd className="break-words text-[#475569]">{[biodataForm.admission_class, biodataForm.admission_date ? formatDate(biodataForm.admission_date) : null].filter(Boolean).join(' · ') || '—'}</dd></div>
                                <div><dt className="font-semibold">Jalur masuk</dt><dd className="break-words text-[#475569]">{biodataForm.admission_path ? label('admissionPath', biodataForm.admission_path) : '—'}</dd></div>
                                {SOCIAL_AID.map((aid) => (
                                    <div key={aid.key}><dt className="font-semibold">Penerima {aid.label}</dt><dd className="tabular break-words text-[#475569]">{biodataForm[`${aid.key}_recipient`] ? ['Ya', biodataForm[`${aid.key}_number`]].filter(Boolean).join(' · ') : 'Tidak'}</dd></div>
                                ))}
                                <div><dt className="font-semibold">Ayah</dt><dd className="break-words text-[#475569]">{[biodataForm.father_name, biodataForm.father_occupation].filter(Boolean).join(' · ') || '—'}</dd></div>
                                <div><dt className="font-semibold">Alamat ayah</dt><dd className="break-words text-[#475569]">{(biodataForm.father_address ?? biodataForm.parent_address) || '—'}</dd></div>
                                <div><dt className="font-semibold">Ibu</dt><dd className="break-words text-[#475569]">{[biodataForm.mother_name, biodataForm.mother_occupation].filter(Boolean).join(' · ') || '—'}</dd></div>
                                <div><dt className="font-semibold">Alamat ibu</dt><dd className="break-words text-[#475569]">{(biodataForm.mother_address ?? biodataForm.parent_address) || '—'}</dd></div>
                                <div><dt className="font-semibold">Wali</dt><dd className="break-words text-[#475569]">{[biodataForm.guardian_name, biodataForm.guardian_phone, biodataForm.guardian_occupation].filter(Boolean).join(' · ') || '—'}</dd></div>
                                <div><dt className="font-semibold">Alamat wali</dt><dd className="break-words text-[#475569]">{biodataForm.guardian_address || '—'}</dd></div>
                                {SOCIAL_PLATFORMS.filter((platform) => biodataForm.social_media?.[platform.key]).length > 0 ? (
                                    <div>
                                        <dt className="font-semibold">Media sosial</dt>
                                        <dd className="break-words text-[#475569]">
                                            {SOCIAL_PLATFORMS
                                                .filter((platform) => biodataForm.social_media?.[platform.key])
                                                .map((platform) => `${platform.label}: ${biodataForm.social_media[platform.key]}`)
                                                .join(' · ')}
                                        </dd>
                                    </div>
                                ) : null}
                                <div><dt className="font-semibold">Alamat</dt><dd className="break-words text-[#475569]">{biodataForm.address || '—'}</dd></div>
                                <div><dt className="font-semibold">Riwayat penyakit</dt><dd className="break-words text-[#475569]">{biodataForm.medical_history || '—'}</dd></div>
                                <div><dt className="font-semibold">Catatan kesehatan</dt><dd className="break-words text-[#475569]">{biodataForm.health_notes || '—'}</dd></div>
                                {(biodataForm.extra_fields ?? []).map((row, index) => (
                                    <div key={index}><dt className="font-semibold">{row.label}</dt><dd className="break-words text-[#475569]">{row.value}</dd></div>
                                ))}
                                <div><dt className="font-semibold">Keunikan diri</dt><dd className="break-words text-[#475569]">{selfForm.psychological_summary || '—'}</dd></div>
                                <div><dt className="font-semibold">Karakter</dt><dd className="break-words text-[#475569]">{selfForm.character_summary || '—'}</dd></div>
                                <div><dt className="font-semibold">Kelebihan</dt><dd className="break-words text-[#475569]">{selfForm.strengths || '—'}</dd></div>
                                <div><dt className="font-semibold">Kekurangan</dt><dd className="break-words text-[#475569]">{selfForm.weaknesses || '—'}</dd></div>
                            </dl>
                            <div className="mt-3">
                                <Progress value={overview.profile.completeness_percent} label="Kelengkapan profil" />
                            </div>
                        </Card>
                    </div>
                ) : null}
            </div>

            <Sheet
                open={achievementOpen}
                onClose={() => setAchievementOpen(false)}
                title="Tambah prestasi siswa"
                footer={
                    <>
                        <Button variant="outline" className="flex-1" onClick={() => setAchievementOpen(false)}>Batal</Button>
                        <Button type="submit" form="achievement-form" className="flex-1" disabled={busy}>
                            {busy ? 'Menyimpan…' : 'Simpan prestasi'}
                        </Button>
                    </>
                }
            >
                <form id="achievement-form" onSubmit={saveAchievement} className="space-y-3">
                    <Field label="Judul prestasi" required htmlFor="ach-title">
                        <Input id="ach-title" value={achievementForm.title} onChange={(event) => setAchievementForm({ ...achievementForm, title: event.target.value })} required />
                    </Field>
                    <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">Kategori (wajib)</p>
                        <Segmented
                            value={achievementForm.category}
                            onChange={(value) => setAchievementForm({ ...achievementForm, category: value, ...(value === 'soft_skill' ? { is_competition: false, rank: '' } : {}) })}
                            options={[
                                { value: 'academic', label: 'Akademik' },
                                { value: 'non_academic', label: 'Non-akademik' },
                                { value: 'soft_skill', label: 'Soft skill' },
                            ]}
                        />
                    </div>
                    {(achievementForm.category === 'academic' || achievementForm.category === 'non_academic') ? (
                        <div>
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">Apakah ini lomba?</p>
                            <Segmented
                                value={achievementForm.is_competition ? 'yes' : 'no'}
                                onChange={(value) => setAchievementForm({ ...achievementForm, is_competition: value === 'yes', ...(value === 'no' ? { rank: '' } : {}) })}
                                options={[
                                    { value: 'no', label: 'Tidak' },
                                    { value: 'yes', label: 'Ya' },
                                ]}
                            />
                            <p className="mt-2 text-[11px] text-[#64748b]">Bila ya, minta siswa mengunggah sertifikat sebagai bukti.</p>
                        </div>
                    ) : null}
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Tingkat" htmlFor="ach-level">
                            <select id="ach-level" className="sd-input" value={achievementForm.level} onChange={(event) => setAchievementForm({ ...achievementForm, level: event.target.value })}>
                                <option value="school">Sekolah</option>
                                <option value="district">Kecamatan</option>
                                <option value="city">Kota</option>
                                <option value="province">Provinsi</option>
                                <option value="national">Nasional</option>
                                <option value="international">Internasional</option>
                            </select>
                        </Field>
                        <Field label="Tanggal" required htmlFor="ach-date">
                            <Input id="ach-date" type="date" value={achievementForm.achieved_at} onChange={(event) => setAchievementForm({ ...achievementForm, achieved_at: event.target.value })} required />
                        </Field>
                    </div>
                    <Field label="Penyelenggara" htmlFor="ach-organizer">
                        <Input id="ach-organizer" value={achievementForm.organizer} onChange={(event) => setAchievementForm({ ...achievementForm, organizer: event.target.value })} />
                    </Field>
                    {achievementForm.category !== 'soft_skill' && achievementForm.is_competition ? (
                        <Field label="Peringkat" htmlFor="ach-rank">
                            <Input id="ach-rank" value={achievementForm.rank} onChange={(event) => setAchievementForm({ ...achievementForm, rank: event.target.value })} />
                        </Field>
                    ) : null}
                    <Field label="Keterangan" htmlFor="ach-desc">
                        <Textarea id="ach-desc" rows={3} value={achievementForm.description} onChange={(event) => setAchievementForm({ ...achievementForm, description: event.target.value })} />
                    </Field>
                </form>
            </Sheet>

            <Sheet
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
                title="Ubah profil siswa"
                footer={
                    <>
                        <Button variant="outline" className="flex-1" onClick={() => setProfileOpen(false)}>Batal</Button>
                        <Button type="submit" form="profile-form" className="flex-1" disabled={busy}>
                            {busy ? 'Menyimpan…' : 'Simpan profil'}
                        </Button>
                    </>
                }
            >
                <form id="profile-form" onSubmit={saveProfile} className="space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Identitas</p>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Nama panggilan" htmlFor="bio-nickname">
                            <Input id="bio-nickname" value={biodataForm.nickname} onChange={(event) => setBiodataForm({ ...biodataForm, nickname: event.target.value })} />
                        </Field>
                        <Field label="Suku" htmlFor="bio-ethnicity">
                            <Input id="bio-ethnicity" value={biodataForm.ethnicity} onChange={(event) => setBiodataForm({ ...biodataForm, ethnicity: event.target.value })} />
                        </Field>
                        <Field label="Tempat lahir" htmlFor="bio-birth-place">
                            <Input id="bio-birth-place" value={biodataForm.birth_place} onChange={(event) => setBiodataForm({ ...biodataForm, birth_place: event.target.value })} />
                        </Field>
                        <Field label="Tanggal lahir" htmlFor="bio-birth">
                            <Input id="bio-birth" type="date" value={biodataForm.birth_date} onChange={(event) => setBiodataForm({ ...biodataForm, birth_date: event.target.value })} />
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Jenis kelamin" htmlFor="bio-gender">
                            <select id="bio-gender" className="sd-input" value={biodataForm.gender} onChange={(event) => setBiodataForm({ ...biodataForm, gender: event.target.value })}>
                                <option value="">—</option>
                                <option value="male">Laki-laki</option>
                                <option value="female">Perempuan</option>
                            </select>
                        </Field>
                        <Field label="Agama" htmlFor="bio-religion">
                            <select id="bio-religion" className="sd-input" value={biodataForm.religion} onChange={(event) => setBiodataForm({ ...biodataForm, religion: event.target.value })}>
                                <option value="">—</option>
                                {['islam', 'kristen', 'katolik', 'hindu', 'buddha', 'konghucu'].map((value) => (
                                    <option key={value} value={value}>{label('religion', value)}</option>
                                ))}
                            </select>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Status dalam keluarga" htmlFor="bio-family">
                            <select id="bio-family" className="sd-input" value={biodataForm.family_status} onChange={(event) => setBiodataForm({ ...biodataForm, family_status: event.target.value })}>
                                <option value="">—</option>
                                {['kandung', 'angkat', 'tiri', 'wali'].map((value) => (
                                    <option key={value} value={value}>{label('familyStatus', value)}</option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Anak ke-" htmlFor="bio-order">
                            <Input
                                id="bio-order"
                                type="number"
                                min={1}
                                max={20}
                                value={biodataForm.birth_order}
                                onChange={(event) => setBiodataForm({ ...biodataForm, birth_order: event.target.value })}
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="NISN" htmlFor="bio-nisn">
                            <Input
                                id="bio-nisn"
                                className="tabular"
                                inputMode="numeric"
                                maxLength={10}
                                value={biodataForm.nisn}
                                onChange={(event) => setBiodataForm({ ...biodataForm, nisn: event.target.value.replace(/\D/g, '') })}
                            />
                        </Field>
                        <Field label="NIK (kependudukan)" htmlFor="bio-nik" hint="16 digit, terenkripsi.">
                            <Input
                                id="bio-nik"
                                className="tabular"
                                inputMode="numeric"
                                maxLength={16}
                                value={biodataForm.nik}
                                onChange={(event) => setBiodataForm({ ...biodataForm, nik: event.target.value.replace(/\D/g, '') })}
                            />
                        </Field>
                    </div>

                    <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Kontak &amp; sekolah</p>
                    <Field label="Nomor kontak / telepon rumah" htmlFor="bio-phone">
                        <Input id="bio-phone" value={biodataForm.phone} onChange={(event) => setBiodataForm({ ...biodataForm, phone: event.target.value })} />
                    </Field>
                    <Field label="Alamat siswa" htmlFor="bio-address">
                        <Textarea id="bio-address" rows={2} value={biodataForm.address} onChange={(event) => setBiodataForm({ ...biodataForm, address: event.target.value })} />
                    </Field>
                    <Field label="Sekolah asal" htmlFor="bio-school">
                        <Input id="bio-school" value={biodataForm.previous_school} onChange={(event) => setBiodataForm({ ...biodataForm, previous_school: event.target.value })} />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Mapel favorit" htmlFor="bio-subject">
                            <Input id="bio-subject" value={biodataForm.favorite_subject} onChange={(event) => setBiodataForm({ ...biodataForm, favorite_subject: event.target.value })} />
                        </Field>
                        <Field label="Hobi" htmlFor="bio-hobby">
                            <Input id="bio-hobby" value={biodataForm.hobby} onChange={(event) => setBiodataForm({ ...biodataForm, hobby: event.target.value })} />
                        </Field>
                    </div>
                    <Field label="Cita-cita" htmlFor="bio-dream">
                        <Input id="bio-dream" value={biodataForm.dream} onChange={(event) => setBiodataForm({ ...biodataForm, dream: event.target.value })} />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Diterima di kelas" htmlFor="bio-admission-class">
                            <Input id="bio-admission-class" value={biodataForm.admission_class} onChange={(event) => setBiodataForm({ ...biodataForm, admission_class: event.target.value })} />
                        </Field>
                        <Field label="Tanggal diterima" htmlFor="bio-admission-date">
                            <Input id="bio-admission-date" type="date" value={biodataForm.admission_date} onChange={(event) => setBiodataForm({ ...biodataForm, admission_date: event.target.value })} />
                        </Field>
                    </div>
                    <Field label="Jalur masuk" htmlFor="bio-admission-path">
                        <select id="bio-admission-path" className="sd-input" value={biodataForm.admission_path} onChange={(event) => setBiodataForm({ ...biodataForm, admission_path: event.target.value })}>
                            <option value="">Pilih</option>
                            {ADMISSION_PATHS.map((value) => (
                                <option key={value} value={value}>{label('admissionPath', value)}</option>
                            ))}
                        </select>
                    </Field>
                    {SOCIAL_AID.map((aid) => (
                        <div key={aid.key} className="grid grid-cols-2 gap-3">
                            <Field label={`Penerima ${aid.label}?`} htmlFor={`bio-${aid.key}-recipient`}>
                                <select
                                    id={`bio-${aid.key}-recipient`}
                                    className="sd-input"
                                    value={biodataForm[`${aid.key}_recipient`] ? '1' : '0'}
                                    onChange={(event) => setBiodataForm({
                                        ...biodataForm,
                                        [`${aid.key}_recipient`]: event.target.value === '1',
                                        ...(event.target.value === '1' ? {} : { [`${aid.key}_number`]: '' }),
                                    })}
                                >
                                    <option value="0">Tidak</option>
                                    <option value="1">Ya</option>
                                </select>
                            </Field>
                            {biodataForm[`${aid.key}_recipient`] ? (
                                <Field label={`Nomor ${aid.label}`} htmlFor={`bio-${aid.key}-number`}>
                                    <Input id={`bio-${aid.key}-number`} value={biodataForm[`${aid.key}_number`]} onChange={(event) => setBiodataForm({ ...biodataForm, [`${aid.key}_number`]: event.target.value })} placeholder={`No. kartu ${aid.label}`} />
                                </Field>
                            ) : null}
                        </div>
                    ))}

                    <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Orang tua</p>
                    <div className="grid grid-cols-2 gap-2">
                        <Field label="Nama ayah" htmlFor="bio-father-name">
                            <Input id="bio-father-name" value={biodataForm.father_name} onChange={(event) => setBiodataForm({ ...biodataForm, father_name: event.target.value })} />
                        </Field>
                        <Field label="Pekerjaan ayah" htmlFor="bio-father-job">
                            <Input id="bio-father-job" value={biodataForm.father_occupation} onChange={(event) => setBiodataForm({ ...biodataForm, father_occupation: event.target.value })} />
                        </Field>
                    </div>
                    <Field label="Alamat ayah" htmlFor="bio-father-address">
                        <Textarea id="bio-father-address" rows={2} value={biodataForm.father_address ?? biodataForm.parent_address} onChange={(event) => setBiodataForm({ ...biodataForm, father_address: event.target.value })} />
                    </Field>
                    <Field label="Telepon ayah" htmlFor="bio-father">
                        <Input id="bio-father" inputMode="tel" value={biodataForm.father_phone} onChange={(event) => setBiodataForm({ ...biodataForm, father_phone: event.target.value })} />
                    </Field>
                    <div className="grid grid-cols-2 gap-2">
                        <Field label="Nama ibu" htmlFor="bio-mother-name">
                            <Input id="bio-mother-name" value={biodataForm.mother_name} onChange={(event) => setBiodataForm({ ...biodataForm, mother_name: event.target.value })} />
                        </Field>
                        <Field label="Pekerjaan ibu" htmlFor="bio-mother-job">
                            <Input id="bio-mother-job" value={biodataForm.mother_occupation} onChange={(event) => setBiodataForm({ ...biodataForm, mother_occupation: event.target.value })} />
                        </Field>
                    </div>
                    <Field label="Alamat ibu" htmlFor="bio-mother-address">
                        <Textarea id="bio-mother-address" rows={2} value={biodataForm.mother_address ?? biodataForm.parent_address} onChange={(event) => setBiodataForm({ ...biodataForm, mother_address: event.target.value })} />
                    </Field>
                    <Field label="Telepon ibu" htmlFor="bio-mother">
                        <Input id="bio-mother" inputMode="tel" value={biodataForm.mother_phone} onChange={(event) => setBiodataForm({ ...biodataForm, mother_phone: event.target.value })} />
                    </Field>

                    <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Wali (opsional)</p>
                    <div className="grid grid-cols-2 gap-2">
                        <Field label="Nama wali" htmlFor="bio-guardian-name">
                            <Input id="bio-guardian-name" value={biodataForm.guardian_name} onChange={(event) => setBiodataForm({ ...biodataForm, guardian_name: event.target.value })} />
                        </Field>
                        <Field label="Telepon wali" htmlFor="bio-guardian-phone">
                            <Input id="bio-guardian-phone" value={biodataForm.guardian_phone} onChange={(event) => setBiodataForm({ ...biodataForm, guardian_phone: event.target.value })} />
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Field label="Pekerjaan wali" htmlFor="bio-guardian-job">
                            <Input id="bio-guardian-job" value={biodataForm.guardian_occupation} onChange={(event) => setBiodataForm({ ...biodataForm, guardian_occupation: event.target.value })} />
                        </Field>
                    </div>
                    <Field label="Alamat wali" htmlFor="bio-guardian-address">
                        <Textarea id="bio-guardian-address" rows={2} value={biodataForm.guardian_address} onChange={(event) => setBiodataForm({ ...biodataForm, guardian_address: event.target.value })} />
                    </Field>

                    <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Media sosial (opsional)</p>
                    <div className="space-y-2">
                        {SOCIAL_PLATFORMS.map((platform) => (
                            <div key={platform.key} className="flex items-center gap-2">
                                <span className="w-[78px] shrink-0 text-[11.5px] text-[#475569]">{platform.label}</span>
                                <Input
                                    className="min-w-0 flex-1"
                                    aria-label={`Akun ${platform.label}`}
                                    placeholder={platform.placeholder}
                                    value={biodataForm.social_media?.[platform.key] ?? ''}
                                    onChange={(event) => updateSocialBiodata(platform.key, event.target.value)}
                                />
                            </div>
                        ))}
                    </div>

                    <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Kesehatan</p>
                    <div className="grid grid-cols-3 gap-2">
                        <Field label="Gol. darah" htmlFor="bio-blood">
                            <Input id="bio-blood" value={biodataForm.blood_type} onChange={(event) => setBiodataForm({ ...biodataForm, blood_type: event.target.value })} />
                        </Field>
                        <Field label="Tinggi" htmlFor="bio-height">
                            <Input id="bio-height" type="number" value={biodataForm.height_cm} onChange={(event) => setBiodataForm({ ...biodataForm, height_cm: event.target.value })} />
                        </Field>
                        <Field label="Berat" htmlFor="bio-weight">
                            <Input id="bio-weight" type="number" value={biodataForm.weight_kg} onChange={(event) => setBiodataForm({ ...biodataForm, weight_kg: event.target.value })} />
                        </Field>
                    </div>
                    <Field label="Riwayat penyakit" htmlFor="bio-medical">
                        <Textarea id="bio-medical" rows={2} value={biodataForm.medical_history} onChange={(event) => setBiodataForm({ ...biodataForm, medical_history: event.target.value })} />
                    </Field>
                    <Field label="Catatan kesehatan" htmlFor="bio-health">
                        <Textarea id="bio-health" rows={2} value={biodataForm.health_notes} onChange={(event) => setBiodataForm({ ...biodataForm, health_notes: event.target.value })} />
                    </Field>

                    <div className="rounded-[18px] border border-dashed border-[#cbd5e1] p-3">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-[12.5px] font-semibold">Data lain</p>
                                <p className="mt-0.5 text-[11px] leading-snug text-[#64748b]">Tambahkan hal yang belum tercakup, mis. ukuran seragam.</p>
                            </div>
                            <span className="shrink-0 text-[11px] tabular text-[#64748b]">{(biodataForm.extra_fields ?? []).length}/5</span>
                        </div>
                        <div className="mt-2 space-y-2">
                            {(biodataForm.extra_fields ?? []).map((row, index) => (
                                <div key={index} className="flex items-start gap-2">
                                    <Input
                                        className="min-w-0 flex-1"
                                        placeholder="Nama data"
                                        value={row.label ?? ''}
                                        aria-label={`Nama data tambahan ${index + 1}`}
                                        onChange={(event) => updateExtraBiodata(index, 'label', event.target.value)}
                                    />
                                    <Input
                                        className="min-w-0 flex-1"
                                        placeholder="Isi"
                                        value={row.value ?? ''}
                                        aria-label={`Isi data tambahan ${index + 1}`}
                                        onChange={(event) => updateExtraBiodata(index, 'value', event.target.value)}
                                    />
                                    <IconButton
                                        icon="trash"
                                        label={`Hapus data ${row.label || index + 1}`}
                                        variant="danger"
                                        size={44}
                                        onClick={() => removeExtraBiodata(index)}
                                    />
                                </div>
                            ))}
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            className="mt-2 w-full"
                            disabled={(biodataForm.extra_fields ?? []).length >= 5}
                            onClick={() => setBiodataForm({ ...biodataForm, extra_fields: [...(biodataForm.extra_fields ?? []), { label: '', value: '' }] })}
                        >
                            Tambah data lain
                        </Button>
                    </div>

                    <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Profil diri</p>
                    <Field label="Keunikan diri" htmlFor="self-psych">
                        <Textarea id="self-psych" rows={3} value={selfForm.psychological_summary} onChange={(event) => setSelfForm({ ...selfForm, psychological_summary: event.target.value })} />
                    </Field>
                    <Field label="Karakter" htmlFor="self-char">
                        <Textarea id="self-char" rows={3} value={selfForm.character_summary} onChange={(event) => setSelfForm({ ...selfForm, character_summary: event.target.value })} />
                    </Field>
                    <Field label="Kelebihan" htmlFor="self-strength">
                        <Textarea id="self-strength" rows={2} value={selfForm.strengths} onChange={(event) => setSelfForm({ ...selfForm, strengths: event.target.value })} />
                    </Field>
                    <Field label="Kekurangan" htmlFor="self-weakness">
                        <Textarea id="self-weakness" rows={2} value={selfForm.weaknesses} onChange={(event) => setSelfForm({ ...selfForm, weaknesses: event.target.value })} />
                    </Field>
                </form>
            </Sheet>

            <Sheet
                open={noteOpen}
                onClose={() => setNoteOpen(false)}
                title="Laporan konseling"
                footer={
                    <>
                        <Button variant="outline" className="flex-1" onClick={() => setNoteOpen(false)}>Batal</Button>
                        <Button type="submit" form="note-form" className="flex-1" disabled={busy}>
                            {busy ? 'Menyimpan…' : 'Simpan laporan'}
                        </Button>
                    </>
                }
            >
                <form id="note-form" onSubmit={saveNote} className="space-y-3">
                    <Field label="Jenis masalah" required htmlFor="note-title">
                        <Input id="note-title" value={note.title} onChange={(event) => setNote({ ...note, title: event.target.value })} placeholder="mis. Masalah belajar" required />
                    </Field>
                    <Field label="Uraian masalah" htmlFor="note-summary">
                        <Textarea id="note-summary" rows={3} value={note.summary} onChange={(event) => setNote({ ...note, summary: event.target.value })} />
                    </Field>
                    <Field label="Teknik konseling yang digunakan dan tindak lanjut" required htmlFor="note-content" hint="Terenkripsi dan hanya dapat dibaca Guru BK.">
                        <Textarea id="note-content" rows={5} value={note.content} onChange={(event) => setNote({ ...note, content: event.target.value })} required />
                    </Field>
                    <label className="flex min-h-11 items-center gap-2 text-[12px]">
                        <input
                            type="checkbox"
                            checked={note.visible_to_student}
                            onChange={(event) => setNote({ ...note, visible_to_student: event.target.checked })}
                            className="h-[18px] w-[18px] accent-[#7a4988]"
                        />
                        Izinkan siswa melihat jenis dan uraian masalah
                    </label>
                </form>
            </Sheet>
        </AppShell>
    );
}
