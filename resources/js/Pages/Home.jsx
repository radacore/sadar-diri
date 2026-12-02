import { Head, Link } from '@inertiajs/react';
import { Fragment, useEffect, useRef, useState } from 'react';
import LoginForm from '../Components/LoginForm';
import { BrandLockup, Icon } from '../Components/Icons';

const SECTIONS = [
    { id: 'tentang', label: 'Tentang', icon: 'home' },
    { id: 'fitur', label: 'Fitur', icon: 'sparkle' },
    { id: 'alur', label: 'Alur', icon: 'arrow-right' },
    { id: 'privasi', label: 'Privasi', icon: 'shield' },
    { id: 'kontak', label: 'Kontak', icon: 'pin' },
];

const AUDIENCES = [
    {
        who: 'Untuk siswa',
        icon: 'user',
        body: 'Ruang aman untuk mengenali diri dan memahami perkembangan siswa secara utuh.',
        points: ['Mengekspresikan emosi lewat jurnal', 'Merefleksikan pengalaman sepekan', 'Mendokumentasikan prestasi dan pencapaian', 'Menyusun target dan rencana masa depan'],
    },
    {
        who: 'Untuk Guru BK',
        icon: 'users',
        body: 'Alat untuk mendampingi siswa lebih dini, sebelum masalah menjadi besar.',
        points: ['Membaca dan membalas jurnal', 'Memberi umpan balik refleksi', 'Memverifikasi prestasi', 'Menerima tanda peringatan dini'],
    },
];

const RYFF_DIMENSIONS = [
    { name: 'Penerimaan diri', icon: 'user', body: 'Menerima kelebihan dan kekurangan diri.', via: 'Profil Diri' },
    { name: 'Relasi positif', icon: 'users', body: 'Membangun hubungan hangat dengan orang lain.', via: 'Jurnal Emosi' },
    { name: 'Kemandirian', icon: 'key', body: 'Menentukan sikap dan keputusan sendiri.', via: 'Ruang Refleksi' },
    { name: 'Penguasaan lingkungan', icon: 'settings', body: 'Mengelola diri dan tuntutan sehari-hari.', via: 'Jurnal Emosi' },
    { name: 'Tujuan hidup', icon: 'target', body: 'Punya arah dan makna yang ingin dicapai.', via: 'Rencana Aksi' },
    { name: 'Pertumbuhan pribadi', icon: 'sparkle', body: 'Terus berkembang dan menggali potensi.', via: 'Portofolio Prestasi' },
];

const STATS = [
    { value: '5', label: 'fitur untuk siswa' },
    { value: '6', label: 'dimensi kesejahteraan' },
    { value: '3', label: 'peran pengguna' },
    { value: '100%', label: 'isi jurnal terenkripsi' },
];

const FEATURES = [
    {
        title: 'Profil Diri',
        tagline: 'Informasi dan Biodata',
        body: 'Mengenal, menerima, dan mengevaluasi diri lewat biodata, kekuatan, kelemahan, dan gambaran diri yang ditulis sendiri.',
        dimension: 'Penerimaan diri',
        icon: 'user',
    },
    {
        title: 'Jurnal Emosi',
        tagline: 'Media Katarsis',
        body: 'Mencatat mood harian dan menuliskan peristiwa, pikiran, serta perasaan untuk melatih pengelolaan diri dan hubungan dengan orang lain.',
        dimension: 'Penguasaan lingkungan · Relasi positif',
        icon: 'book',
    },
    {
        title: 'Portofolio Prestasi',
        tagline: 'Temukan dan Kembangkan Potensimu',
        body: 'Menyimpan capaian akademik, non akademik, dan soft skill beserta buktinya, lalu diverifikasi Guru BK.',
        dimension: 'Pertumbuhan pribadi',
        icon: 'sparkle',
    },
    {
        title: 'Ruang Refleksi',
        tagline: 'Refleksi Mandiri dan Pendampingan Guru BK',
        body: 'Merenungkan pengalaman sepekan secara mandiri, atau menjawab sesi refleksi yang disiapkan Guru BK dan menerima umpan balik.',
        dimension: 'Kemandirian',
        icon: 'clock',
    },
    {
        title: 'Rencana Aksi',
        tagline: 'Tujuan dan Target Penyemangat',
        body: 'Menyusun target bulanan dengan langkah kecil dan tenggat waktu, serta menuliskan rencana masa depan.',
        dimension: 'Tujuan hidup',
        icon: 'target',
    },
];

const STEPS = [
    { title: 'Akun dibuat sekolah', icon: 'users', body: 'Admin sekolah mendaftarkan siswa per kelas. Siswa masuk dengan NIS dan kata sandi awal.' },
    { title: 'Ganti sandi dan beri persetujuan', icon: 'key', body: 'Saat pertama masuk, siswa mengganti kata sandi lalu membaca dan menyetujui cara data diproses.' },
    { title: 'Lengkapi Profil Diri', icon: 'edit', body: 'Siswa mengisi biodata dan profil diri agar Guru BK dapat mendampingi dengan tepat.' },
    { title: 'Gunakan fitur secara rutin', icon: 'calendar', body: 'Catat mood dan jurnal, isi refleksi pekanan, unggah prestasi, dan perbarui target bulanan.' },
    { title: 'Didampingi Guru BK', icon: 'shield', body: 'Guru BK membaca, membalas, memverifikasi prestasi, dan menindaklanjuti bila ada tanda siswa perlu bantuan.' },
];

const ACCESS = [
    {
        who: 'Siswa',
        icon: 'user',
        can: 'Melihat dan mengubah seluruh datanya sendiri, serta melihat riwayat siapa saja yang membuka datanya.',
    },
    {
        who: 'Guru BK',
        icon: 'users',
        can: 'Hanya siswa di kelas yang ia dampingi: profil, jurnal, refleksi, prestasi, dan rencana, untuk keperluan pendampingan.',
    },
    {
        who: 'Admin sekolah',
        icon: 'settings',
        can: 'Mengelola akun, kelas, dan pengaturan. Tidak memiliki akses untuk membaca jurnal, refleksi, maupun catatan konseling.',
    },
];

const SAFEGUARDS = [
    'Isi jurnal, refleksi, dan catatan konseling disimpan terenkripsi.',
    'Setiap akses Guru BK ke data siswa tercatat dan dapat dilihat siswa.',
    'Laporan untuk sekolah hanya berupa angka rekap, tanpa nama dan isi data siswa.',
    'Siswa dapat mencabut persetujuan; fitur terkait langsung tertutup.',
    'Data alumni dianonimkan setelah masa simpan berakhir.',
];

// Jeda kemunculan berurutan untuk elemen .sd-reveal.
const delay = (ms) => ({ '--reveal-delay': `${ms}ms` });

const BUTTON_LIFT = 'transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]';

/**
 * Menandai setiap .sd-reveal di dalam root sebagai terlihat saat masuk viewport,
 * sekali saja, sehingga animasi kemunculan berjalan ketika halaman di-scroll.
 */
function useReveal(rootRef) {
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;

        const elements = root.querySelectorAll('.sd-reveal');

        if (!('IntersectionObserver' in window)) {
            elements.forEach((element) => element.classList.add('is-visible'));
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
        );

        elements.forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, [rootRef]);
}

/**
 * Section yang sedang dibaca (garis tengah layar berada di dalamnya),
 * untuk menandai tautan aktif di navigasi.
 */
function useActiveSection(ids) {
    const [active, setActive] = useState(null);

    useEffect(() => {
        if (!('IntersectionObserver' in window)) return undefined;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActive(entry.target.id);
                });
            },
            { rootMargin: '-45% 0px -50% 0px' },
        );

        ids.forEach((id) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, [ids]);

    return active;
}

const SECTION_IDS = SECTIONS.map((section) => section.id);

function SectionHeading({ eyebrow, title, children, tone = 'light' }) {
    const dark = tone === 'dark';

    return (
        <div className="sd-reveal max-w-2xl">
            <p className={`text-[12px] font-bold uppercase tracking-[0.16em] ${dark ? 'text-[#d9b8e3]' : 'text-[#7A4988]'}`}>{eyebrow}</p>
            <h2 className={`mt-2 text-[26px] font-extrabold leading-tight tracking-tight sm:text-[32px] ${dark ? 'text-white' : 'text-[#1e293b]'}`}>{title}</h2>
            {children ? <p className={`mt-3 text-[15px] leading-relaxed ${dark ? 'text-white/75' : 'text-[#475569]'}`}>{children}</p> : null}
        </div>
    );
}

function IconBadge({ icon, tone = 'solid', size = 'md' }) {
    const box = size === 'sm' ? 'h-10 w-10' : 'h-11 w-11';
    const colors = {
        solid: 'bg-[#7A4988] text-white',
        soft: 'bg-[#f3eaf6] text-[#7A4988]',
        glass: 'bg-white/10 text-white',
    }[tone];

    return (
        <span className={`flex ${box} shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${colors}`}>
            <Icon name={icon} size={size === 'sm' ? 19 : 20} />
        </span>
    );
}

function ContactRow({ icon, label, children, style }) {
    return (
        <div className="sd-reveal group -m-2 flex gap-3.5 rounded-2xl p-2 hover:bg-[#faf6fb]" style={style}>
            <IconBadge icon={icon} tone="soft" size="sm" />
            <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8b6a96]">{label}</p>
                <div className="mt-0.5 break-words text-[15px] leading-relaxed text-[#1e293b]">{children}</div>
            </div>
        </div>
    );
}

export default function Home({ school }) {
    const rootRef = useRef(null);
    useReveal(rootRef);
    const activeSection = useActiveSection(SECTION_IDS);
    const [menuOpen, setMenuOpen] = useState(false);

    // Tutup menu ponsel dengan Escape atau saat layar melebar ke ukuran desktop.
    useEffect(() => {
        if (!menuOpen) return undefined;

        const onKey = (event) => event.key === 'Escape' && setMenuOpen(false);
        const desktop = window.matchMedia('(min-width: 768px)');
        const onResize = () => desktop.matches && setMenuOpen(false);

        document.addEventListener('keydown', onKey);
        desktop.addEventListener('change', onResize);

        return () => {
            document.removeEventListener('keydown', onKey);
            desktop.removeEventListener('change', onResize);
        };
    }, [menuOpen]);

    const schoolName = school?.name ?? 'Sekolah';
    const year = new Date().getFullYear();
    const mapQuery = school?.map_query || [schoolName, school?.address].filter(Boolean).join(', ');
    const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=17&output=embed`;
    const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
    const phoneHref = school?.phone ? `tel:${school.phone.replace(/[^0-9+]/g, '')}` : null;

    return (
        <div ref={rootRef} className="min-h-screen overflow-x-clip bg-[#f6f4f8] text-[#1e293b]">
            <Head title={schoolName} />

            <header className="sticky top-0 z-30 border-b border-white/10 bg-[#2b1a33] text-white md:bg-[#2b1a33]/90 md:backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:px-6 md:gap-4 md:py-3">
                    <a href="#beranda" onClick={() => setMenuOpen(false)} className="shrink-0 transition hover:opacity-85" aria-label="SADAR DIRI, ke atas">
                        <BrandLockup size={34} textSize={17} tone="light" gap={9} />
                    </a>
                    <nav aria-label="Bagian halaman" className="ml-auto hidden items-center gap-1 md:flex">
                        {SECTIONS.map((section) => {
                            const active = activeSection === section.id;

                            return (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    aria-current={active ? 'location' : undefined}
                                    className={`group relative rounded-full px-3.5 py-2 text-[14px] font-medium transition hover:bg-white/10 hover:text-white ${
                                        active ? 'text-white' : 'text-white/75'
                                    }`}
                                >
                                    {section.label}
                                    <span
                                        className={`absolute inset-x-3.5 bottom-1 h-0.5 origin-left rounded-full bg-[#d9b8e3] transition-transform duration-300 group-hover:scale-x-100 ${
                                            active ? 'scale-x-100' : 'scale-x-0'
                                        }`}
                                        aria-hidden="true"
                                    />
                                </a>
                            );
                        })}
                    </nav>
                    <a
                        href="#masuk"
                        onClick={() => setMenuOpen(false)}
                        className={`ml-auto inline-flex h-10 items-center rounded-full bg-white px-5 text-[14px] font-semibold text-[#7A4988] hover:bg-[#f3eaf6] md:ml-2 ${BUTTON_LIFT}`}
                    >
                        Masuk
                    </a>
                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-expanded={menuOpen}
                        aria-controls="menu-ponsel"
                        aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-95 md:hidden"
                    >
                        <span className={`transition-transform duration-300 ${menuOpen ? 'rotate-90' : ''}`}>
                            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
                        </span>
                    </button>
                </div>

                <div
                    id="menu-ponsel"
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out md:hidden ${
                        menuOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
                    }`}
                    inert={!menuOpen}
                >
                    <nav aria-label="Bagian halaman" className="overflow-hidden">
                        <ul className="space-y-1 border-t border-white/10 px-3 pb-4 pt-2">
                            {SECTIONS.map((section, index) => {
                                const active = activeSection === section.id;

                                return (
                                    <li
                                        key={section.id}
                                        className={`transition duration-300 ${menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`}
                                        style={{ transitionDelay: menuOpen ? `${60 + index * 40}ms` : '0ms' }}
                                    >
                                        <a
                                            href={`#${section.id}`}
                                            onClick={() => setMenuOpen(false)}
                                            aria-current={active ? 'location' : undefined}
                                            className={`flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[15px] font-semibold transition active:scale-[0.99] ${
                                                active ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10'
                                            }`}
                                        >
                                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${active ? 'bg-white text-[#7A4988]' : 'bg-white/10 text-[#e9d3f0]'}`}>
                                                <Icon name={section.icon} size={17} />
                                            </span>
                                            <span className="flex-1">{section.label}</span>
                                            <Icon name="arrow-right" size={16} className="text-white/40" />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                </div>
            </header>

            {menuOpen ? (
                <button
                    type="button"
                    aria-label="Tutup menu"
                    tabIndex={-1}
                    onClick={() => setMenuOpen(false)}
                    className="fixed inset-0 z-20 bg-[#1a0f20]/40 md:hidden"
                    style={{ animation: 'sd-fade-in 200ms ease-out' }}
                />
            ) : null}

            <section id="beranda" className="relative isolate overflow-hidden">
                <img
                    src="/images/sekolah-depan.webp"
                    alt={`Gedung ${schoolName}`}
                    className="sd-hero-img absolute inset-0 -z-20 h-full w-full object-cover object-[center_70%]"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#2b1a33]/90 via-[#3d2449]/55 to-[#3d2449]/10" aria-hidden="true" />

                <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_400px] lg:py-24">
                    <div className="text-white">
                        <p className="sd-reveal sd-reveal-left flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.02em] text-[#f3e3f8] sm:text-[14px]">
                            <span className="h-px w-6 shrink-0 bg-[#e9d3f0]" aria-hidden="true" />
                            Inovasi Layanan Bimbingan dan Konseling
                        </p>
                        <p className="sd-reveal sd-reveal-left mt-2.5 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.14em]" style={delay(60)}>
                            {schoolName}
                        </p>
                        <h1 className="sd-reveal sd-reveal-left mt-5 text-[44px] font-extrabold leading-none tracking-tight sm:text-[60px]" style={delay(100)}>
                            SADAR DIRI
                        </h1>
                        {/* Satu baris di semua ukuran layar: ukuran huruf menyesuaikan lebar layar. */}
                        <p className="sd-reveal sd-reveal-left mt-3 whitespace-nowrap text-[clamp(13px,4.3vw,22px)] font-semibold leading-snug text-white/95" style={delay(200)}>
                            Sistem Informasi dan Portofolio Diri Siswa
                        </p>
                        <p className="sd-reveal sd-reveal-left mt-4 max-w-xl text-[15px] leading-relaxed text-white/80" style={delay(300)}>
                            Ruang aman bagi siswa untuk mengenali emosi, merefleksikan pengalaman, mendokumentasikan prestasi, dan
                            menyusun rencana, didampingi Guru BK.
                        </p>
                        <div className="sd-reveal sd-reveal-left mt-7 flex flex-wrap gap-3" style={delay(400)}>
                            <a href="#fitur" className={`inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-[#7A4988] hover:bg-[#f3eaf6] ${BUTTON_LIFT}`}>
                                Lihat fitur
                                <Icon name="arrow-right" size={16} />
                            </a>
                            <a href="#privasi" className={`inline-flex h-11 items-center rounded-full border border-white/40 px-5 text-[14px] font-semibold text-white hover:border-white/70 hover:bg-white/10 ${BUTTON_LIFT}`}>
                                Cara data dilindungi
                            </a>
                        </div>
                    </div>

                    <div
                        id="masuk"
                        className="sd-reveal sd-reveal-zoom scroll-mt-28 rounded-[24px] bg-white p-6 shadow-[0_30px_60px_-20px_rgba(20,10,30,0.55)] sm:p-7"
                        style={delay(250)}
                    >
                        <h2 className="text-[22px] font-bold tracking-tight">Masuk</h2>
                        <p className="mt-1 text-[13px] text-[#475569]">Gunakan email atau NIS/NIP yang terdaftar di sekolah.</p>
                        <div className="mt-5">
                            <LoginForm idPrefix="home-" />
                        </div>
                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#475569]">
                            <Link href="/lupa-sandi" className="font-semibold text-[#7A4988] hover:underline">Lupa kata sandi?</Link>
                            <span>Belum punya akun? Hubungi Guru BK atau admin sekolah.</span>
                        </div>
                    </div>
                </div>
            </section>

            <main>
                <section id="tentang" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
                    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
                        <div className="flex flex-col">
                            <SectionHeading eyebrow="Tentang" title="Apa itu SADAR DIRI?">
                                Aplikasi Web Sekolah (platform digital BK) yang menjadi media pendukung kesejahteraan psikologis
                                siswa, sekaligus alat pendokumentasian dan monitoring perkembangan siswa oleh Guru BK.
                            </SectionHeading>

                            <div className="mt-8 grid flex-1 gap-4 sm:grid-cols-2">
                                {AUDIENCES.map((audience, index) => (
                                    <article
                                        key={audience.who}
                                        className="sd-reveal sd-reveal-left sd-lift group flex flex-col rounded-[22px] border border-[#ebe4ef] bg-white p-6 hover:border-[#dcc7e3]"
                                        style={delay(120 + index * 120)}
                                    >
                                        <div className="flex items-center gap-3">
                                            <IconBadge icon={audience.icon} tone="soft" size="sm" />
                                            <h3 className="text-[17px] font-bold">{audience.who}</h3>
                                        </div>
                                        <p className="mt-3 text-[14px] leading-relaxed text-[#475569]">{audience.body}</p>
                                        <ul className="mt-4 space-y-2 border-t border-[#f0eaf3] pt-4">
                                            {audience.points.map((point) => (
                                                <li key={point} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#1e293b]">
                                                    <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#f3eaf6] text-[#7A4988] transition-colors group-hover:bg-[#7A4988] group-hover:text-white">
                                                        <Icon name="check" size={11} strokeWidth={3} />
                                                    </span>
                                                    {point}
                                                </li>
                                            ))}
                                        </ul>
                                    </article>
                                ))}
                            </div>
                        </div>

                        <div
                            className="sd-reveal sd-reveal-right relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#7A4988] via-[#5a3469] to-[#2b1a33] p-6 text-white sm:p-8"
                            style={delay(150)}
                        >
                            <span className="pointer-events-none absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-white/[0.06]" aria-hidden="true" />
                            <span className="pointer-events-none absolute -bottom-20 -left-10 -z-10 h-48 w-48 rounded-full bg-white/[0.05]" aria-hidden="true" />

                            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#e9d3f0]">Tujuan</p>
                            <h3 className="mt-2 text-[22px] font-extrabold leading-tight tracking-tight sm:text-[24px]">
                                Enam dimensi kesejahteraan psikologis (Ryff)
                            </h3>
                            <p className="mt-2 text-[14px] leading-relaxed text-white/75">
                                Setiap fitur dirancang untuk menumbuhkan satu atau lebih dimensi berikut.
                            </p>

                            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                                {RYFF_DIMENSIONS.map((dimension, index) => (
                                    <li
                                        key={dimension.name}
                                        className="sd-reveal sd-lift group flex gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 hover:border-white/25 hover:bg-white/[0.12]"
                                        style={delay(250 + index * 80)}
                                    >
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white transition duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-white group-hover:text-[#7A4988]">
                                            <Icon name={dimension.icon} size={17} />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-[14px] font-bold leading-tight">{dimension.name}</p>
                                            <p className="mt-1 text-[12.5px] leading-snug text-white/70">{dimension.body}</p>
                                            <p className="mt-1.5 text-[11.5px] font-semibold text-[#e9d3f0]">Lewat {dimension.via}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <dl className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-3 lg:grid-cols-4">
                        {STATS.map((stat, index) => (
                            <div
                                key={stat.label}
                                className="sd-reveal sd-lift group rounded-[20px] border border-[#ebe4ef] bg-white px-5 py-4 hover:border-[#dcc7e3]"
                                style={delay(index * 100)}
                            >
                                <dt className="sr-only">{stat.label}</dt>
                                <dd className="text-[30px] font-extrabold leading-none tracking-tight text-[#7A4988] transition-transform duration-300 group-hover:scale-105 origin-left">
                                    {stat.value}
                                </dd>
                                <dd className="mt-1.5 text-[13px] font-medium text-[#475569]" aria-hidden="true">{stat.label}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section id="fitur" className="scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20">
                    <div className="mx-auto max-w-6xl">
                        <SectionHeading eyebrow="Fitur" title="Lima fitur untuk siswa">
                            Setiap fitur terkait dengan dimensi kesejahteraan psikologis yang ingin ditumbuhkan.
                        </SectionHeading>

                        <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                            {FEATURES.map((feature, index) => {
                                const featured = index === 0;
                                const span = index < 2 ? 'lg:col-span-3' : index === FEATURES.length - 1 ? 'md:col-span-2 lg:col-span-2' : 'lg:col-span-2';

                                return (
                                    <li
                                        key={feature.title}
                                        className={`sd-reveal sd-lift group relative isolate flex flex-col overflow-hidden rounded-[24px] border p-6 sm:p-7 ${span} ${
                                            featured
                                                ? 'border-transparent bg-gradient-to-br from-[#7A4988] via-[#5f3870] to-[#3d2449] text-white'
                                                : 'border-[#ebe4ef] bg-[#f8f5fa] hover:border-[#dcc7e3] hover:bg-white'
                                        }`}
                                        style={delay(index < 2 ? index * 120 : (index - 2) * 120 + 120)}
                                    >
                                        <span
                                            className={`pointer-events-none absolute -bottom-6 -right-6 -z-10 transition duration-500 group-hover:-rotate-12 group-hover:scale-110 ${
                                                featured ? 'text-white/10' : 'text-[#7A4988]/[0.07]'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            <Icon name={feature.icon} size={featured ? 180 : 140} strokeWidth={1.4} />
                                        </span>

                                        <div className="flex items-start justify-between gap-4">
                                            <IconBadge icon={feature.icon} tone={featured ? 'glass' : 'solid'} />
                                            <span
                                                className={`text-[44px] font-extrabold leading-none tracking-tight transition-colors duration-300 ${
                                                    featured ? 'text-white/25 group-hover:text-white/45' : 'text-[#e6d9eb] group-hover:text-[#cdb0d8]'
                                                }`}
                                                aria-hidden="true"
                                            >
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                        </div>

                                        <p className={`mt-5 text-[11.5px] font-bold uppercase tracking-[0.16em] ${featured ? 'text-[#e9d3f0]' : 'text-[#8b6a96]'}`}>
                                            Fitur {index + 1}
                                        </p>
                                        <h3 className={`mt-1 font-extrabold tracking-tight ${featured ? 'text-[26px]' : 'text-[21px]'}`}>{feature.title}</h3>
                                        <p className={`mt-1 text-[14.5px] font-semibold ${featured ? 'text-[#f3e3f8]' : 'text-[#7A4988]'}`}>{feature.tagline}</p>
                                        <p className={`mt-3 max-w-md flex-1 text-[14px] leading-relaxed ${featured ? 'text-white/80' : 'text-[#475569]'}`}>{feature.body}</p>

                                        <div className="mt-6 flex flex-wrap items-center gap-1.5">
                                            <span className={`text-[11.5px] font-semibold ${featured ? 'text-white/60' : 'text-[#8b6a96]'}`}>Dimensi</span>
                                            {feature.dimension.split(' · ').map((dimension) => (
                                                <span
                                                    key={dimension}
                                                    className={`rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                                                        featured
                                                            ? 'bg-white/15 text-white group-hover:bg-white/25'
                                                            : 'bg-white text-[#6b3f78] ring-1 ring-[#e7dfeb] group-hover:bg-[#f3eaf6]'
                                                    }`}
                                                >
                                                    {dimension}
                                                </span>
                                            ))}
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </section>

                <section id="alur" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
                    <div className="mx-auto max-w-6xl">
                        <SectionHeading eyebrow="Alur" title="Cara menggunakan SADAR DIRI">
                            Lima langkah dari akun pertama sampai pendampingan oleh Guru BK.
                        </SectionHeading>

                        <div role="list" className="mt-10 flex flex-col items-stretch gap-2 lg:flex-row lg:gap-0">
                            {STEPS.map((step, index) => (
                                <Fragment key={step.title}>
                                    <div
                                        role="listitem"
                                        className="sd-reveal sd-lift group relative flex flex-1 flex-col overflow-hidden rounded-[20px] border border-[#ebe4ef] bg-white p-5 hover:border-[#dcc7e3] lg:min-w-0"
                                        style={delay(index * 160)}
                                    >
                                        <span
                                            className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#7A4988] transition-transform duration-500 group-hover:scale-x-100"
                                            aria-hidden="true"
                                        />
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7A4988] text-[14px] font-bold text-white transition duration-300 group-hover:scale-110">
                                                {index + 1}
                                            </span>
                                            <span className="text-[#cdb6d6] transition duration-300 group-hover:-rotate-6 group-hover:text-[#7A4988]">
                                                <Icon name={step.icon} size={22} />
                                            </span>
                                        </div>
                                        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8b6a96]">Langkah {index + 1}</p>
                                        <h3 className="mt-1 text-[15px] font-bold leading-snug">{step.title}</h3>
                                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">{step.body}</p>
                                    </div>

                                    {index < STEPS.length - 1 ? (
                                        <div
                                            className="sd-reveal flex shrink-0 items-center justify-center py-1 lg:w-14 lg:py-0"
                                            style={delay(index * 160 + 80)}
                                            aria-hidden="true"
                                        >
                                            <span className="flex h-10 w-10 rotate-90 items-center justify-center rounded-full bg-[#7A4988] text-white shadow-[0_8px_18px_-6px_rgba(122,73,136,0.7)] ring-4 ring-[#f6f4f8] lg:rotate-0">
                                                <span className="sd-flow-arrow flex" style={{ animationDelay: `${index * 200}ms` }}>
                                                    <Icon name="arrow-right" size={18} strokeWidth={2.4} />
                                                </span>
                                            </span>
                                        </div>
                                    ) : null}
                                </Fragment>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="privasi" className="scroll-mt-24 bg-[#2b1a33] px-4 py-16 text-white sm:px-6 sm:py-20">
                    <div className="mx-auto max-w-6xl">
                        <SectionHeading eyebrow="Privasi" title="Siapa dapat melihat data siswa" tone="dark">
                            Data yang diisi siswa hanya dapat dibaca oleh pihak yang berwenang, sesuai perannya masing-masing.
                        </SectionHeading>

                        <div className="mt-10 grid gap-4 md:grid-cols-3">
                            {ACCESS.map((row, index) => (
                                <article
                                    key={row.who}
                                    className="sd-reveal sd-lift group rounded-[20px] border border-white/10 bg-white/[0.07] p-6 hover:border-white/25 hover:bg-white/[0.12]"
                                    style={delay(index * 120)}
                                >
                                    <div className="flex items-center gap-3">
                                        <IconBadge icon={row.icon} tone="glass" size="sm" />
                                        <h3 className="text-[17px] font-bold">{row.who}</h3>
                                    </div>
                                    <p className="mt-3 text-[14px] leading-relaxed text-white/80">{row.can}</p>
                                </article>
                            ))}
                        </div>

                        <div className="sd-reveal sd-lift group mt-8 rounded-[20px] bg-white p-6 text-[#1e293b] sm:p-7" style={delay(120)}>
                            <div className="flex items-center gap-3">
                                <IconBadge icon="shield" tone="soft" size="sm" />
                                <h3 className="text-[17px] font-bold">Perlindungan data</h3>
                            </div>
                            <ul className="mt-4 grid gap-x-8 gap-y-1 text-[14px] leading-relaxed text-[#475569] md:grid-cols-2">
                                {SAFEGUARDS.map((item) => (
                                    <li key={item} className="flex gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#faf6fb]">
                                        <Icon name="check" size={17} className="mt-0.5 shrink-0 text-[#7A4988]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                <section id="kontak" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
                    <div className="mx-auto max-w-6xl">
                        <SectionHeading eyebrow="Kontak" title="Kontak dan lokasi sekolah">
                            Untuk pertanyaan tentang akun atau penggunaan SADAR DIRI, hubungi Guru BK atau pimpinan sekolah.
                        </SectionHeading>

                        <div className="mt-10 grid gap-5 lg:grid-cols-[380px_1fr]">
                            <div className="sd-reveal sd-reveal-left flex flex-col gap-5 rounded-[20px] border border-[#ebe4ef] bg-white p-6 sm:p-7">
                                <ContactRow icon="home" label="Sekolah" style={delay(100)}>
                                    <span className="font-semibold">{schoolName}</span>
                                    {school?.npsn ? <span className="block text-[13.5px] text-[#64748b]">NPSN {school.npsn}</span> : null}
                                </ContactRow>
                                {school?.address ? (
                                    <ContactRow icon="pin" label="Alamat" style={delay(180)}>{school.address}</ContactRow>
                                ) : null}
                                {school?.phone ? (
                                    <ContactRow icon="phone" label="Telepon" style={delay(260)}>
                                        <a href={phoneHref} className="font-semibold text-[#7A4988] hover:underline">{school.phone}</a>
                                    </ContactRow>
                                ) : null}
                                {school?.email ? (
                                    <ContactRow icon="mail" label="Email" style={delay(340)}>
                                        <a href={`mailto:${school.email}`} className="font-semibold text-[#7A4988] hover:underline">{school.email}</a>
                                    </ContactRow>
                                ) : null}
                                {school?.service_hours ? (
                                    <ContactRow icon="clock" label="Jam layanan BK" style={delay(420)}>{school.service_hours}</ContactRow>
                                ) : null}
                                <a
                                    href={mapLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`group mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#7A4988] px-5 text-[14px] font-semibold text-white hover:bg-[#684077] ${BUTTON_LIFT}`}
                                >
                                    <Icon name="pin" size={17} />
                                    Buka di Google Maps
                                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                                        <Icon name="arrow-right" size={16} />
                                    </span>
                                </a>
                            </div>

                            <div className="sd-reveal sd-reveal-right sd-lift overflow-hidden rounded-[20px] border border-[#ebe4ef] bg-[#ebe4ef]" style={delay(150)}>
                                <iframe
                                    title={`Peta lokasi ${schoolName}`}
                                    src={mapEmbed}
                                    className="block h-[340px] w-full border-0 lg:h-full lg:min-h-[420px]"
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    allowFullScreen
                                />
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="relative isolate overflow-hidden bg-[#2b1a33] text-white">
                <span className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#7A4988]/25 blur-3xl" aria-hidden="true" />
                <span className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-72 w-72 rounded-full bg-[#7A4988]/15 blur-3xl" aria-hidden="true" />

                <div className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-6 sm:pt-16">
                    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.2fr] lg:gap-8">
                        <div className="sd-reveal">
                            <a href="#beranda" className="inline-flex transition hover:opacity-85" aria-label="SADAR DIRI, ke atas">
                                <BrandLockup size={38} textSize={19} tone="light" gap={10} />
                            </a>
                            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/70">
                                Sistem Informasi dan Portofolio Diri Siswa {schoolName}. Ruang aman untuk mengenal diri,
                                didampingi Guru BK.
                            </p>
                            <a
                                href="#masuk"
                                className={`mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-[#7A4988] hover:bg-[#f3eaf6] ${BUTTON_LIFT}`}
                            >
                                Masuk ke SADAR DIRI
                                <Icon name="arrow-right" size={16} />
                            </a>
                        </div>

                        <nav className="sd-reveal" style={delay(100)} aria-label="Navigasi footer">
                            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#d9b8e3]">Jelajahi</p>
                            <ul className="mt-4 space-y-2.5">
                                {SECTIONS.map((section) => (
                                    <li key={section.id}>
                                        <a href={`#${section.id}`} className="group inline-flex items-center gap-2 text-[14px] text-white/75 transition hover:text-white">
                                            <span className="h-px w-0 bg-[#d9b8e3] transition-all duration-300 group-hover:w-3" aria-hidden="true" />
                                            {section.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <div className="sd-reveal" style={delay(200)}>
                            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#d9b8e3]">Fitur siswa</p>
                            <ul className="mt-4 space-y-2.5">
                                {FEATURES.map((feature) => (
                                    <li key={feature.title}>
                                        <a href="#fitur" className="group inline-flex items-center gap-2.5 text-[14px] text-white/75 transition hover:text-white">
                                            <span className="text-[#d9b8e3] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                                                <Icon name={feature.icon} size={15} />
                                            </span>
                                            {feature.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="sd-reveal" style={delay(300)}>
                            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#d9b8e3]">Hubungi sekolah</p>
                            <ul className="mt-4 space-y-3.5 text-[14px] leading-relaxed text-white/75">
                                {school?.address ? (
                                    <li className="flex gap-2.5">
                                        <Icon name="pin" size={16} className="mt-[3px] shrink-0 text-[#d9b8e3]" />
                                        <a href={mapLink} target="_blank" rel="noopener noreferrer" className="transition hover:text-white">
                                            {school.address}
                                        </a>
                                    </li>
                                ) : null}
                                {school?.phone ? (
                                    <li className="flex gap-2.5">
                                        <Icon name="phone" size={16} className="mt-[3px] shrink-0 text-[#d9b8e3]" />
                                        <a href={phoneHref} className="transition hover:text-white">{school.phone}</a>
                                    </li>
                                ) : null}
                                {school?.email ? (
                                    <li className="flex gap-2.5">
                                        <Icon name="mail" size={16} className="mt-[3px] shrink-0 text-[#d9b8e3]" />
                                        <a href={`mailto:${school.email}`} className="break-all transition hover:text-white">{school.email}</a>
                                    </li>
                                ) : null}
                                {school?.service_hours ? (
                                    <li className="flex gap-2.5">
                                        <Icon name="clock" size={16} className="mt-[3px] shrink-0 text-[#d9b8e3]" />
                                        <span>Layanan BK: {school.service_hours}</span>
                                    </li>
                                ) : null}
                            </ul>
                        </div>
                    </div>

                    <div className="sd-reveal mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[13px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            © {year} SADAR DIRI · {schoolName}
                            {school?.npsn ? ` · NPSN ${school.npsn}` : ''}
                        </p>
                        <a
                            href="#beranda"
                            className="group inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-4 py-2 font-medium text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white sm:self-auto"
                        >
                            Kembali ke atas
                            <span className="-rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5">
                                <Icon name="arrow-right" size={14} />
                            </span>
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
