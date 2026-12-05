import { Link, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '../../Components/Icons';
import { Button, Card, Field, HeroCard, IconButton, Input, ListRow, PageSection, PasswordInput, ProgressRing, ReadOnlyValue, Select, Skeleton, Textarea, useConfirm, useToast } from '../../Components/UI';
import ProfilePhoto from '../../Components/ProfilePhoto';
import AppShell from '../../Layouts/AppShell';
import { api } from '../../lib/api';
import { ADMISSION_PATHS, SOCIAL_AID, SOCIAL_PLATFORMS, formatDate, label } from '../../lib/format';

export default function Profile() {
    const { auth } = usePage().props;
    const user = auth.user;
    const toast = useToast();
    const confirm = useConfirm();
    const [loading, setLoading] = useState(true);
    const [biodata, setBiodata] = useState({});
    const [self, setSelf] = useState({});
    const [completeness, setCompleteness] = useState(0);
    const [classInfo, setClassInfo] = useState(null);
    const [versions, setVersions] = useState([]);
    const [openSection, setOpenSection] = useState('biodata');
    const [busy, setBusy] = useState(false);
    const [password, setPassword] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [passwordErrors, setPasswordErrors] = useState({});
    const [passwordBusy, setPasswordBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            const [profile, versionList] = await Promise.all([
                api.get('/api/student/profile'),
                api.get('/api/student/profile/versions'),
            ]);
            setBiodata(profile.data.biodata ?? {});
            setSelf(profile.data.self_profile ?? {});
            setCompleteness(profile.data.completeness_percent ?? 0);
            setClassInfo(profile.data.class ?? null);
            setVersions(versionList.data ?? []);
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        load();
    }, [load]);

    const saveBiodata = async (event) => {
        event.preventDefault();
        const decision = await confirm({
            title: 'Simpan biodata?',
            description: 'Perubahan biodata akan disimpan.',
            confirmLabel: 'Simpan biodata',
            tone: 'primary',
            icon: 'check',
        });
        if (!decision) return;
        setBusy(true);
        try {
            const response = await api.put('/api/student/profile/biodata', biodata);
            setCompleteness(response.data.completeness_percent);
            toast.push('Biodata tersimpan.');
            await load();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const updateExtra = (index, key, value) => {
        const rows = [...(biodata.extra_fields ?? [])];
        rows[index] = { ...rows[index], [key]: value };
        setBiodata({ ...biodata, extra_fields: rows });
    };

    const updateSocial = (platform, value) => {
        setBiodata({
            ...biodata,
            social_media: { ...(biodata.social_media ?? {}), [platform]: value },
        });
    };

    const addExtra = () => {
        const rows = biodata.extra_fields ?? [];
        if (rows.length >= 5) return;
        setBiodata({ ...biodata, extra_fields: [...rows, { label: '', value: '' }] });
    };

    const removeExtra = (index) => {
        setBiodata({
            ...biodata,
            extra_fields: (biodata.extra_fields ?? []).filter((_, position) => position !== index),
        });
    };

    const saveSelf = async (publish) => {
        const decision = await confirm(publish ? {
            title: 'Publikasikan profil?',
            description: 'Guru BK kelas Anda akan dapat membaca profil diri ini.',
            confirmLabel: 'Publikasikan',
            tone: 'success',
            icon: 'send',
        } : {
            title: 'Simpan draf?',
            description: 'Profil diri akan disimpan sebagai draf dan belum dapat dibaca Guru BK.',
            confirmLabel: 'Simpan draf',
            tone: 'warning',
            icon: 'file',
        });
        if (!decision) return;
        setBusy(true);
        try {
            const response = await api.put('/api/student/profile/self', { ...self, publish });
            toast.push(publish ? 'Profil dipublikasikan ke Guru BK.' : 'Draf profil tersimpan.');
            setSelf({ ...self, version: response.data.version, published_at: response.data.published_at });
            await load();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const savePassword = async (event) => {
        event.preventDefault();
        setPasswordErrors({});
        setPasswordBusy(true);
        try {
            const response = await api.put('/api/student/account/password', password);
            setPassword({ current_password: '', password: '', password_confirmation: '' });
            toast.push(response.message ?? 'Kata sandi diperbarui.');
        } catch (error) {
            setPasswordErrors(error.details ?? {});
            toast.push(error.message, 'error');
        } finally {
            setPasswordBusy(false);
        }
    };

    const toggleSection = (section) => {
        setOpenSection((current) => (current === section ? null : section));
    };

    return (
        <AppShell title="Profil Diri" subtitle="Informasi dan Biodata (Mengenal, Menerima dan Mengevaluasi Diri)">
            <div className="space-y-5">
                <HeroCard
                    tone="soft"
                    eyebrow="Profil siswa"
                    title={user?.name ?? 'Siswa'}
                    description={`NIS ${user?.identity_number ?? '—'}`}
                    meta={classInfo ? (
                        <>
                            <span className="sd-hero-tag">
                                {classInfo.name}{classInfo.academic_year ? ` · ${classInfo.academic_year}` : ''}
                            </span>
                            <span className="sd-hero-tag">
                                Wali kelas: {classInfo.homeroom_teacher_name || 'belum diisi'}
                            </span>
                        </>
                    ) : null}
                >
                    <div className="mt-4 flex items-center gap-3">
                        <ProfilePhoto name={user?.name} url={user?.avatar_url} size={72} />
                        <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">Kelengkapan profil</p>
                            <p className="mt-0.5 text-[12px] leading-snug text-[#475569]">
                                Lengkapi agar Guru BK dapat mendampingi lebih tepat.
                            </p>
                        </div>
                        <ProgressRing value={completeness} size={68} stroke={7} label={`${completeness}%`} />
                    </div>
                </HeroCard>

                <div className="space-y-3">
                    <Card>
                        <button
                            type="button"
                            onClick={() => toggleSection('biodata')}
                            aria-expanded={openSection === 'biodata'}
                            className="flex min-h-11 w-full items-center gap-3 text-left"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3eaf6] text-[#7a4988]">
                                <Icon name="user" size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[15px] font-bold leading-tight">Biodata</span>
                                <span className="mt-0.5 block text-[11px] text-[#64748b]">Identitas, keluarga, dan kesehatan</span>
                            </span>
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[#475569] transition ${openSection === 'biodata' ? 'rotate-180' : ''}`}>
                                <Icon name="chevron" size={18} />
                            </span>
                        </button>

                        {openSection === 'biodata' ? (
                            <div className="mt-4">
                                {loading ? <Skeleton rows={6} /> : (
                                    <form onSubmit={saveBiodata} className="space-y-3">
                                        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Identitas</p>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Nama panggilan" htmlFor="nickname">
                                                <Input id="nickname" className="h-11" value={biodata.nickname ?? ''} onChange={(e) => setBiodata({ ...biodata, nickname: e.target.value })} placeholder="mis. Ayu" />
                                            </Field>
                                            <Field label="Suku" htmlFor="ethnicity">
                                                <Input id="ethnicity" className="h-11" value={biodata.ethnicity ?? ''} onChange={(e) => setBiodata({ ...biodata, ethnicity: e.target.value })} placeholder="mis. Bugis" />
                                            </Field>
                                            <Field label="Tempat lahir" htmlFor="birth_place">
                                                <Input id="birth_place" className="h-11" value={biodata.birth_place ?? ''} onChange={(e) => setBiodata({ ...biodata, birth_place: e.target.value })} placeholder="mis. Bulukumba" />
                                            </Field>
                                            <Field label="Tanggal lahir" htmlFor="birth_date">
                                                <Input id="birth_date" className="h-11" type="date" value={biodata.birth_date ?? ''} onChange={(e) => setBiodata({ ...biodata, birth_date: e.target.value })} />
                                            </Field>
                                        </div>
                                        <Field label="NISN" htmlFor="nisn" hint="Nomor Induk Siswa Nasional, 10 digit.">
                                            <Input
                                                id="nisn"
                                                className="h-11 tabular"
                                                inputMode="numeric"
                                                maxLength={10}
                                                value={biodata.nisn ?? ''}
                                                onChange={(e) => setBiodata({ ...biodata, nisn: e.target.value.replace(/\D/g, '') })}
                                                placeholder="0086865430"
                                            />
                                        </Field>
                                        <Field label="NIK (kependudukan)" htmlFor="nik" hint="16 digit sesuai KTP/KK. Disimpan terenkripsi.">
                                            <Input
                                                id="nik"
                                                className="h-11 tabular"
                                                inputMode="numeric"
                                                maxLength={16}
                                                value={biodata.nik ?? ''}
                                                onChange={(e) => setBiodata({ ...biodata, nik: e.target.value.replace(/\D/g, '') })}
                                                placeholder="16 digit angka"
                                            />
                                        </Field>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Jenis kelamin" htmlFor="gender">
                                                <Select id="gender" className="h-11" value={biodata.gender ?? ''} onChange={(e) => setBiodata({ ...biodata, gender: e.target.value })}>
                                                    <option value="">Pilih</option>
                                                    <option value="male">Laki-laki</option>
                                                    <option value="female">Perempuan</option>
                                                </Select>
                                            </Field>
                                            <Field label="Agama" htmlFor="religion">
                                                <Select id="religion" className="h-11" value={biodata.religion ?? ''} onChange={(e) => setBiodata({ ...biodata, religion: e.target.value })}>
                                                    <option value="">Pilih</option>
                                                    {['islam', 'kristen', 'katolik', 'hindu', 'buddha', 'konghucu'].map((value) => (
                                                        <option key={value} value={value}>{label('religion', value)}</option>
                                                    ))}
                                                </Select>
                                            </Field>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Status dalam keluarga" htmlFor="family_status">
                                                <Select id="family_status" className="h-11" value={biodata.family_status ?? ''} onChange={(e) => setBiodata({ ...biodata, family_status: e.target.value })}>
                                                    <option value="">Pilih</option>
                                                    {['kandung', 'angkat', 'tiri', 'wali'].map((value) => (
                                                        <option key={value} value={value}>{label('familyStatus', value)}</option>
                                                    ))}
                                                </Select>
                                            </Field>
                                            <Field label="Anak ke-" htmlFor="birth_order">
                                                <Input
                                                    id="birth_order"
                                                    className="h-11 tabular"
                                                    type="number"
                                                    min={1}
                                                    max={20}
                                                    value={biodata.birth_order ?? ''}
                                                    onChange={(e) => setBiodata({ ...biodata, birth_order: e.target.value })}
                                                />
                                            </Field>
                                        </div>

                                        <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Kontak &amp; sekolah</p>
                                        <Field label="Nomor kontak / telepon rumah" htmlFor="phone">
                                            <Input id="phone" className="h-11" inputMode="tel" value={biodata.phone ?? ''} onChange={(e) => setBiodata({ ...biodata, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
                                        </Field>
                                        <Field label="Alamat" htmlFor="address">
                                            <Textarea id="address" rows={2} value={biodata.address ?? ''} onChange={(e) => setBiodata({ ...biodata, address: e.target.value })} />
                                        </Field>
                                        <Field label="Sekolah asal" htmlFor="previous_school">
                                            <Input id="previous_school" className="h-11" value={biodata.previous_school ?? ''} onChange={(e) => setBiodata({ ...biodata, previous_school: e.target.value })} placeholder="mis. SMP Negeri 1 Bulukumba" />
                                        </Field>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Mapel favorit" htmlFor="favorite_subject">
                                                <Input id="favorite_subject" className="h-11" value={biodata.favorite_subject ?? ''} onChange={(e) => setBiodata({ ...biodata, favorite_subject: e.target.value })} placeholder="mis. Matematika" />
                                            </Field>
                                            <Field label="Hobi" htmlFor="hobby">
                                                <Input id="hobby" className="h-11" value={biodata.hobby ?? ''} onChange={(e) => setBiodata({ ...biodata, hobby: e.target.value })} placeholder="mis. Membaca" />
                                            </Field>
                                        </div>
                                        <Field label="Cita-cita" htmlFor="dream">
                                            <Input id="dream" className="h-11" value={biodata.dream ?? ''} onChange={(e) => setBiodata({ ...biodata, dream: e.target.value })} placeholder="mis. Dokter" />
                                        </Field>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Diterima di kelas" htmlFor="admission_class">
                                                <Input id="admission_class" className="h-11" value={biodata.admission_class ?? ''} onChange={(e) => setBiodata({ ...biodata, admission_class: e.target.value })} placeholder="mis. X IPA 1" />
                                            </Field>
                                            <Field label="Tanggal diterima" htmlFor="admission_date">
                                                <Input id="admission_date" className="h-11" type="date" value={biodata.admission_date ?? ''} onChange={(e) => setBiodata({ ...biodata, admission_date: e.target.value })} />
                                            </Field>
                                        </div>
                                        <Field label="Jalur masuk" htmlFor="admission_path">
                                            <Select id="admission_path" className="h-11" value={biodata.admission_path ?? ''} onChange={(e) => setBiodata({ ...biodata, admission_path: e.target.value })}>
                                                <option value="">Pilih</option>
                                                {ADMISSION_PATHS.map((value) => (
                                                    <option key={value} value={value}>{label('admissionPath', value)}</option>
                                                ))}
                                            </Select>
                                        </Field>
                                        {SOCIAL_AID.map((aid) => (
                                            <div key={aid.key} className="grid grid-cols-2 gap-3">
                                                <Field label={`Penerima ${aid.label}?`} htmlFor={`${aid.key}_recipient`}>
                                                    <Select
                                                        id={`${aid.key}_recipient`}
                                                        className="h-11"
                                                        value={biodata[`${aid.key}_recipient`] ? '1' : '0'}
                                                        onChange={(e) => setBiodata({
                                                            ...biodata,
                                                            [`${aid.key}_recipient`]: e.target.value === '1',
                                                            ...(e.target.value === '1' ? {} : { [`${aid.key}_number`]: '' }),
                                                        })}
                                                    >
                                                        <option value="0">Tidak</option>
                                                        <option value="1">Ya</option>
                                                    </Select>
                                                </Field>
                                                {biodata[`${aid.key}_recipient`] ? (
                                                    <Field label={`Nomor ${aid.label}`} htmlFor={`${aid.key}_number`}>
                                                        <Input id={`${aid.key}_number`} className="h-11" value={biodata[`${aid.key}_number`] ?? ''} onChange={(e) => setBiodata({ ...biodata, [`${aid.key}_number`]: e.target.value })} placeholder={`No. kartu ${aid.label}`} />
                                                    </Field>
                                                ) : null}
                                            </div>
                                        ))}

                                        <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Orang tua</p>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Nama ayah" htmlFor="father_name">
                                                <Input id="father_name" className="h-11" value={biodata.father_name ?? ''} onChange={(e) => setBiodata({ ...biodata, father_name: e.target.value })} />
                                            </Field>
                                            <Field label="Pekerjaan ayah" htmlFor="father_occupation">
                                                <Input id="father_occupation" className="h-11" value={biodata.father_occupation ?? ''} onChange={(e) => setBiodata({ ...biodata, father_occupation: e.target.value })} />
                                            </Field>
                                        </div>
                                        <Field label="Alamat ayah" htmlFor="father_address">
                                            <Textarea id="father_address" rows={2} value={biodata.father_address ?? biodata.parent_address ?? ''} onChange={(e) => setBiodata({ ...biodata, father_address: e.target.value })} placeholder="Kosongkan bila sama dengan alamat Anda" />
                                        </Field>
                                        <Field label="Telepon ayah" htmlFor="father_phone">
                                            <Input id="father_phone" className="h-11" inputMode="tel" value={biodata.father_phone ?? ''} onChange={(e) => setBiodata({ ...biodata, father_phone: e.target.value })} placeholder="08xxxxxxxxxx" />
                                        </Field>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Nama ibu" htmlFor="mother_name">
                                                <Input id="mother_name" className="h-11" value={biodata.mother_name ?? ''} onChange={(e) => setBiodata({ ...biodata, mother_name: e.target.value })} />
                                            </Field>
                                            <Field label="Pekerjaan ibu" htmlFor="mother_occupation">
                                                <Input id="mother_occupation" className="h-11" value={biodata.mother_occupation ?? ''} onChange={(e) => setBiodata({ ...biodata, mother_occupation: e.target.value })} />
                                            </Field>
                                        </div>
                                        <Field label="Alamat ibu" htmlFor="mother_address">
                                            <Textarea id="mother_address" rows={2} value={biodata.mother_address ?? biodata.parent_address ?? ''} onChange={(e) => setBiodata({ ...biodata, mother_address: e.target.value })} placeholder="Kosongkan bila sama dengan alamat Anda" />
                                        </Field>
                                        <Field label="Telepon ibu" htmlFor="mother_phone">
                                            <Input id="mother_phone" className="h-11" inputMode="tel" value={biodata.mother_phone ?? ''} onChange={(e) => setBiodata({ ...biodata, mother_phone: e.target.value })} placeholder="08xxxxxxxxxx" />
                                        </Field>

                                        <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Wali (opsional)</p>
                                        <Field label="Nama wali" htmlFor="guardian_name">
                                            <Input id="guardian_name" className="h-11" value={biodata.guardian_name ?? ''} onChange={(e) => setBiodata({ ...biodata, guardian_name: e.target.value })} />
                                        </Field>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="Telepon wali" htmlFor="guardian_phone">
                                                <Input id="guardian_phone" className="h-11" inputMode="tel" value={biodata.guardian_phone ?? ''} onChange={(e) => setBiodata({ ...biodata, guardian_phone: e.target.value })} />
                                            </Field>
                                            <Field label="Pekerjaan wali" htmlFor="guardian_occupation">
                                                <Input id="guardian_occupation" className="h-11" value={biodata.guardian_occupation ?? ''} onChange={(e) => setBiodata({ ...biodata, guardian_occupation: e.target.value })} />
                                            </Field>
                                        </div>
                                        <Field label="Alamat wali" htmlFor="guardian_address">
                                            <Textarea id="guardian_address" rows={2} value={biodata.guardian_address ?? ''} onChange={(e) => setBiodata({ ...biodata, guardian_address: e.target.value })} />
                                        </Field>

                                        <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748b]">Kesehatan</p>
                                        <div className="grid grid-cols-3 gap-2">
                                            <Field label="Gol. darah" htmlFor="blood_type">
                                                <Input id="blood_type" className="h-11" value={biodata.blood_type ?? ''} onChange={(e) => setBiodata({ ...biodata, blood_type: e.target.value })} maxLength={3} />
                                            </Field>
                                            <Field label="Tinggi (cm)" htmlFor="height_cm">
                                                <Input id="height_cm" className="h-11" type="number" value={biodata.height_cm ?? ''} onChange={(e) => setBiodata({ ...biodata, height_cm: e.target.value })} />
                                            </Field>
                                            <Field label="Berat (kg)" htmlFor="weight_kg">
                                                <Input id="weight_kg" className="h-11" type="number" value={biodata.weight_kg ?? ''} onChange={(e) => setBiodata({ ...biodata, weight_kg: e.target.value })} />
                                            </Field>
                                        </div>
                                        <Field label="Riwayat penyakit" htmlFor="medical_history" hint="Data sensitif. Hanya Guru BK kelas Anda yang dapat melihat.">
                                            <Textarea id="medical_history" rows={2} value={biodata.medical_history ?? ''} onChange={(e) => setBiodata({ ...biodata, medical_history: e.target.value })} />
                                        </Field>
                                        <Field label="Catatan kesehatan" htmlFor="health_notes">
                                            <Textarea id="health_notes" rows={2} value={biodata.health_notes ?? ''} onChange={(e) => setBiodata({ ...biodata, health_notes: e.target.value })} />
                                        </Field>

                                        <div className="rounded-[18px] border border-dashed border-[#cbd5e1] p-3">
                                            <p className="text-[12.5px] font-semibold">Media sosial</p>
                                            <p className="mt-0.5 text-[11px] leading-snug text-[#64748b]">
                                                Opsional. Isi nama pengguna saja, mis. <i>ayu.lestari</i>; kosongkan yang tidak dipakai.
                                            </p>
                                            <div className="mt-2 space-y-2">
                                                {SOCIAL_PLATFORMS.map((platform) => (
                                                    <div key={platform.key} className="flex items-center gap-2">
                                                        <span className="w-[86px] shrink-0 text-[12px] text-[#475569]">{platform.label}</span>
                                                        <Input
                                                            className="h-11 min-w-0 flex-1"
                                                            aria-label={`Akun ${platform.label}`}
                                                            placeholder={platform.placeholder}
                                                            value={biodata.social_media?.[platform.key] ?? ''}
                                                            onChange={(event) => updateSocial(platform.key, event.target.value)}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="rounded-[18px] border border-dashed border-[#cbd5e1] p-3">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-[12.5px] font-semibold">Data lain</p>
                                                    <p className="mt-0.5 text-[11px] leading-snug text-[#64748b]">
                                                        Tambahkan hal yang belum tercakup di atas, mis. ukuran seragam.
                                                    </p>
                                                </div>
                                                <span className="shrink-0 text-[11px] tabular text-[#64748b]">
                                                    {(biodata.extra_fields ?? []).length}/5
                                                </span>
                                            </div>

                                            <div className="mt-2 space-y-2">
                                                {(biodata.extra_fields ?? []).map((row, index) => (
                                                    <div key={index} className="flex items-start gap-2">
                                                        <Input
                                                            className="h-11 min-w-0 flex-1"
                                                            placeholder="Nama data"
                                                            value={row.label ?? ''}
                                                            aria-label={`Nama data tambahan ${index + 1}`}
                                                            onChange={(event) => updateExtra(index, 'label', event.target.value)}
                                                        />
                                                        <Input
                                                            className="h-11 min-w-0 flex-1"
                                                            placeholder="Isi"
                                                            value={row.value ?? ''}
                                                            aria-label={`Isi data tambahan ${index + 1}`}
                                                            onChange={(event) => updateExtra(index, 'value', event.target.value)}
                                                        />
                                                        <IconButton
                                                            icon="trash"
                                                            label={`Hapus data ${row.label || index + 1}`}
                                                            variant="danger"
                                                            size={44}
                                                            onClick={() => removeExtra(index)}
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="mt-2 h-11 w-full"
                                                onClick={addExtra}
                                                disabled={(biodata.extra_fields ?? []).length >= 5}
                                            >
                                                Tambah data lain
                                            </Button>
                                        </div>
                                        <Button type="submit" className="h-11 w-full" disabled={busy}>Simpan biodata</Button>
                                    </form>
                                )}
                            </div>
                        ) : null}
                    </Card>

                    <Card>
                        <button
                            type="button"
                            onClick={() => toggleSection('self')}
                            aria-expanded={openSection === 'self'}
                            className="flex min-h-11 w-full items-center gap-3 text-left"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3eaf6] text-[#7a4988]">
                                <Icon name="sparkle" size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[15px] font-bold leading-tight">Profil diri</span>
                                <span className="mt-0.5 block text-[11px] text-[#64748b]">
                                    Versi {self.version ?? 1}{self.published_at ? ` · terbit ${formatDate(self.published_at)}` : ' · draf'}
                                </span>
                            </span>
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[#475569] transition ${openSection === 'self' ? 'rotate-180' : ''}`}>
                                <Icon name="chevron" size={18} />
                            </span>
                        </button>

                        {openSection === 'self' ? (
                            <div className="mt-4">
                                {loading ? <Skeleton rows={4} /> : (
                                    <div className="space-y-3">
                                        <div className="grid gap-3">
                                            <Field label="Keunikan diri" htmlFor="psychological">
                                                <Textarea id="psychological" rows={3} value={self.psychological_summary ?? ''} onChange={(e) => setSelf({ ...self, psychological_summary: e.target.value })} placeholder="Bagaimana kamu menggambarkan dirimu akhir-akhir ini?" />
                                            </Field>
                                            <Field label="Karakter" htmlFor="character">
                                                <Textarea id="character" rows={3} value={self.character_summary ?? ''} onChange={(e) => setSelf({ ...self, character_summary: e.target.value })} />
                                            </Field>
                                            <Field label="Kelebihan" htmlFor="strengths">
                                                <Textarea id="strengths" rows={3} value={self.strengths ?? ''} onChange={(e) => setSelf({ ...self, strengths: e.target.value })} />
                                            </Field>
                                            <Field label="Kekurangan" htmlFor="weaknesses">
                                                <Textarea id="weaknesses" rows={3} value={self.weaknesses ?? ''} onChange={(e) => setSelf({ ...self, weaknesses: e.target.value })} />
                                            </Field>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="warning" className="h-11 flex-1" onClick={() => saveSelf(false)} disabled={busy}>Simpan draf</Button>
                                            <Button variant="success" className="h-11 flex-1" onClick={() => saveSelf(true)} disabled={busy}>Publikasikan</Button>
                                        </div>
                                        <p className="text-[11px] leading-snug text-[#5b6b7f]">
                                            Draf hanya terlihat oleh Anda. Publikasi membuka profil diri untuk Guru BK kelas Anda.
                                        </p>
                                    </div>
                                )}
                            </div>
                        ) : null}
                    </Card>

                    <Card>
                        <button
                            type="button"
                            onClick={() => toggleSection('akun')}
                            aria-expanded={openSection === 'akun'}
                            className="flex min-h-11 w-full items-center gap-3 text-left"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3eaf6] text-[#7a4988]">
                                <Icon name="lock" size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[15px] font-bold leading-tight">Akun & keamanan</span>
                                <span className="mt-0.5 block truncate text-[11px] text-[#64748b]">{user?.email ?? 'Email belum diisi'}</span>
                            </span>
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[#475569] transition ${openSection === 'akun' ? 'rotate-180' : ''}`}>
                                <Icon name="chevron" size={18} />
                            </span>
                        </button>

                        {openSection === 'akun' ? (
                            <div className="mt-4 space-y-5">
                                <div>
                                    <p className="sd-label">Email</p>
                                    <ReadOnlyValue>{user?.email ?? 'Belum diisi'}</ReadOnlyValue>
                                    <p className="sd-hint">
                                        Email ini dipakai untuk tautan reset kata sandi. Hubungi Guru BK bila perlu diubah.
                                    </p>
                                </div>

                                <div className="h-px bg-[#e2e8f0]" />

                                <form onSubmit={savePassword} className="space-y-3">
                                    <p className="text-[13px] font-bold">Ganti kata sandi</p>
                                    <Field label="Kata sandi saat ini" htmlFor="current_password" error={passwordErrors.current_password?.[0]}>
                                        <PasswordInput id="current_password" className="h-11" autoComplete="current-password" value={password.current_password} onChange={(event) => setPassword({ ...password, current_password: event.target.value })} />
                                    </Field>
                                    <Field label="Kata sandi baru" htmlFor="new_password" error={passwordErrors.password?.[0]} hint="Minimal 10 karakter, memuat huruf besar, huruf kecil, dan angka.">
                                        <PasswordInput id="new_password" className="h-11" value={password.password} onChange={(event) => setPassword({ ...password, password: event.target.value })} />
                                    </Field>
                                    <Field label="Ulangi kata sandi baru" htmlFor="new_password_confirmation" error={passwordErrors.password_confirmation?.[0]}>
                                        <PasswordInput id="new_password_confirmation" className="h-11" value={password.password_confirmation} onChange={(event) => setPassword({ ...password, password_confirmation: event.target.value })} />
                                    </Field>
                                    <Button type="submit" className="h-11 w-full" disabled={passwordBusy}>{passwordBusy ? 'Menyimpan…' : 'Ubah kata sandi'}</Button>
                                </form>

                                <p className="text-[11px] leading-snug text-[#5b6b7f]">
                                    Lupa kata sandi? <Link href="/lupa-sandi" className="font-semibold text-[#7a4988]">Kirim tautan reset ke email Anda</Link>.
                                </p>
                            </div>
                        ) : null}
                    </Card>
                </div>

                <div>
                    <PageSection title="Riwayat versi">
                        {versions.length === 0 ? (
                            <p className="text-[12px] text-[#475569]">Belum ada versi tersimpan.</p>
                        ) : (
                            <div className="space-y-2">
                                {versions.slice(0, 5).map((version) => (
                                    <ListRow
                                        key={version.version}
                                        leading={
                                            <span className="flex h-9 min-w-[36px] items-center justify-center rounded-full bg-[#f1f5f9] px-2 text-[11px] font-bold text-[#475569]">
                                                v{version.version}
                                            </span>
                                        }
                                        title={`Versi ${version.version}`}
                                        subtitle={version.summary ?? 'Perubahan profil'}
                                        meta={<span className="text-[11px] text-[#64748b]">{formatDate(version.created_at, true)}</span>}
                                    />
                                ))}
                            </div>
                        )}
                    </PageSection>
                </div>
            </div>
        </AppShell>
    );
}
