import { Link } from '@inertiajs/react';
import LoginForm from '../../Components/LoginForm';
import AuthLayout from '../../Layouts/AuthLayout';

export default function Login() {
    return (
        <AuthLayout
            title="Masuk"
            subtitle="Gunakan email atau NIS/NIP yang terdaftar di sekolah."
            footer={
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Link href="/lupa-sandi" className="font-semibold text-[#3f51b5]">Lupa kata sandi?</Link>
                    <span>Belum punya akun? Hubungi Guru BK atau admin sekolah.</span>
                </div>
            }
        >
            <LoginForm />
        </AuthLayout>
    );
}
