import { router } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { api } from '../lib/api';
import { Icon } from './Icons';
import { useConfirm, useToast } from './UI';
import UserAvatar from './UserAvatar';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png'];

/**
 * Foto profil siswa dengan tombol kamera untuk mengganti dan tautan hapus.
 * Setelah berubah, props `auth` dimuat ulang supaya avatar di bar atas ikut berganti.
 */
export default function ProfilePhoto({ name, url, size = 72 }) {
    const toast = useToast();
    const confirm = useConfirm();
    const inputRef = useRef(null);
    const [current, setCurrent] = useState(url ?? null);
    const [busy, setBusy] = useState(false);

    const refreshShell = () => router.reload({ only: ['auth'] });

    const upload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!ACCEPTED.includes(file.type)) {
            toast.push('Foto harus berformat JPG atau PNG.', 'error');
            return;
        }
        if (file.size > MAX_BYTES) {
            toast.push('Ukuran foto maksimal 5 MB.', 'error');
            return;
        }

        const form = new FormData();
        form.append('photo', file);
        setBusy(true);

        try {
            const response = await api.upload('/api/student/profile/photo', form);
            setCurrent(response.data.avatar_url);
            toast.push(response.message ?? 'Foto profil diperbarui.');
            refreshShell();
        } catch (error) {
            toast.push(error.details?.photo?.[0] ?? error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        const decision = await confirm({
            title: 'Hapus foto profil?',
            description: 'Foto dihapus permanen dan diganti inisial nama. Kamu bisa mengunggah foto baru kapan saja.',
            confirmLabel: 'Hapus foto',
            tone: 'danger',
            icon: 'trash',
        });
        if (!decision) return;
        setBusy(true);

        try {
            await api.delete('/api/student/profile/photo');
            setCurrent(null);
            toast.push('Foto profil dihapus.');
            refreshShell();
        } catch (error) {
            toast.push(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="relative" style={{ width: size, height: size }}>
                <UserAvatar name={name} url={current} size={size} className={`ring-4 ring-white ${busy ? 'opacity-60' : ''}`} />
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={busy}
                    aria-label={current ? 'Ganti foto profil' : 'Unggah foto profil'}
                    className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#7a4988] text-white shadow-md ring-2 ring-white transition active:scale-95 disabled:opacity-60"
                >
                    {busy ? (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                    ) : (
                        <Icon name="camera" size={15} />
                    )}
                </button>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={upload}
                />
            </div>
            {current ? (
                <button type="button" onClick={remove} disabled={busy} className="text-[11px] font-semibold text-[#b42318] disabled:opacity-60">
                    Hapus foto
                </button>
            ) : (
                <span className="text-[10.5px] text-[#64748b]">JPG/PNG, maks. 5 MB</span>
            )}
        </div>
    );
}
