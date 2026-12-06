import { Link } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-[#F7F9FA] p-6 text-[#1A1D21] md:p-10">
            <div className="w-full max-w-md">
                <div className="mb-6 flex justify-center">
                    <Link href={home()} className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B5CFF] text-sm font-bold text-white">
                            M
                        </span>
                        <span className="text-xl font-semibold tracking-tight text-[#1A1D21]">
                            MovieRoom
                        </span>
                    </Link>
                </div>

                <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6 text-center">
                        <h1 className="text-xl font-semibold tracking-tight text-[#1A1D21]">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-1 text-sm text-[#4B5563]">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
