import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';
import { dashboard, logout } from '@/routes';

interface MovieRoomLayoutProps {
    children: ReactNode;
}

export default function MovieRoomLayout({ children }: MovieRoomLayoutProps) {
    const { auth } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);

    function handleLogout() {
        router.post(logout());
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#F7F9FA] text-[#1A1D21]">
            <header className="border-b border-[#E5E7EB] bg-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B5CFF] text-sm font-bold text-white">
                                M
                            </span>
                            <span className="text-lg font-semibold tracking-tight text-[#1A1D21]">
                                MovieRoom
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-1 sm:flex">
                            <Link
                                href={dashboard()}
                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#1A1D21]"
                            >
                                My Rooms
                            </Link>
                            <Link
                                href="/rooms/create"
                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#1A1D21]"
                            >
                                Create Room
                            </Link>
                        </nav>
                    </div>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-sm font-medium text-[#1A1D21] hover:bg-[#F3F4F6]"
                        >
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF4FF] text-xs font-semibold text-[#0B5CFF]">
                                {auth.user?.name?.charAt(0).toUpperCase() ??
                                    'U'}
                            </span>
                            <span className="hidden sm:inline">
                                {auth.user?.name}
                            </span>
                            <span className="text-xs text-[#6B7280]">▾</span>
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-[#E5E7EB] bg-white py-1.5 shadow-lg">
                                <Link
                                    href={dashboard()}
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2 text-sm text-[#374151] hover:bg-[#F3F4F6] sm:hidden"
                                >
                                    My Rooms
                                </Link>
                                <Link
                                    href="/rooms/create"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2 text-sm text-[#374151] hover:bg-[#F3F4F6] sm:hidden"
                                >
                                    Create Room
                                </Link>
                                <Link
                                    href="/settings/profile"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2 text-sm text-[#374151] hover:bg-[#F3F4F6]"
                                >
                                    Settings
                                </Link>
                                <div className="my-1 border-t border-[#E5E7EB]" />
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="block w-full px-4 py-2 text-left text-sm text-[#DC2626] hover:bg-[#FEF2F2]"
                                >
                                    Log out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
                {children}
            </main>
        </div>
    );
}
