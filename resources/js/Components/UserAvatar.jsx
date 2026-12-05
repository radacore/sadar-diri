import { useState } from 'react';
import { initials } from '../lib/format';

/**
 * Foto profil bulat; jatuh ke inisial bila belum ada foto atau gambar gagal dimuat
 * (mis. URL bertanda tangan sudah kedaluwarsa).
 */
export default function UserAvatar({ name, url, size = 40, className = '' }) {
    const [failedUrl, setFailedUrl] = useState(null);
    const style = { width: size, height: size };

    if (url && failedUrl !== url) {
        return (
            <img
                src={url}
                alt={name ? `Foto ${name}` : 'Foto profil'}
                className={`shrink-0 rounded-full bg-[#f3eaf6] object-cover ${className}`}
                style={style}
                onError={() => setFailedUrl(url)}
            />
        );
    }

    return (
        <span
            className={`sd-avatar flex shrink-0 items-center justify-center rounded-full font-bold ${className}`}
            style={{ ...style, fontSize: Math.max(11, Math.round(size * 0.34)) }}
            aria-hidden="true"
        >
            {initials(name)}
        </span>
    );
}
