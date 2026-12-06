import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="MovieRoom — Watch Together" />
            <div className="flex min-h-screen flex-col bg-white text-[#1A1D21]">
                <header className="border-b border-[#E5E7EB] bg-white">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B5CFF] text-sm font-bold text-white">
                                M
                            </span>
                            <span className="text-lg font-semibold tracking-tight text-[#1A1D21]">
                                MovieRoom
                            </span>
                        </Link>

                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <>
                                    <Link
                                        href={dashboard()}
                                        className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#1A1D21]"
                                    >
                                        My Rooms
                                    </Link>
                                    <Link
                                        href="/rooms/create"
                                        className="rounded-lg bg-[#0B5CFF] px-4 py-2 text-sm font-medium text-white hover:bg-[#094EDB]"
                                    >
                                        Create Room
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#1A1D21]"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="rounded-lg bg-[#0B5CFF] px-4 py-2 text-sm font-medium text-white hover:bg-[#094EDB]"
                                    >
                                        Sign Up Free
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="flex flex-1 items-center bg-[#F7F9FA]">
                    <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-[#0B5CFF] uppercase">
                                Synchronized Watch Parties
                            </p>
                            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#1A1D21] sm:text-5xl">
                                Watch videos together, in real time.
                            </h1>
                            <p className="mt-4 text-base leading-relaxed text-[#4B5563]">
                                Host a virtual movie room with a single link.
                                Control playback for everyone, chat live, and
                                moderate your session effortlessly.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {auth.user ? (
                                    <>
                                        <Link
                                            href="/rooms/create"
                                            className="rounded-lg bg-[#0B5CFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094EDB]"
                                        >
                                            Host a Movie Room
                                        </Link>
                                        <Link
                                            href={dashboard()}
                                            className="rounded-lg border border-[#D1D5DB] bg-white px-5 py-2.5 text-sm font-semibold text-[#1A1D21] hover:bg-[#F3F4F6]"
                                        >
                                            View My Rooms
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href={register()}
                                            className="rounded-lg bg-[#0B5CFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094EDB]"
                                        >
                                            Get Started
                                        </Link>
                                        <Link
                                            href={login()}
                                            className="rounded-lg border border-[#D1D5DB] bg-white px-5 py-2.5 text-sm font-semibold text-[#1A1D21] hover:bg-[#F3F4F6]"
                                        >
                                            Sign In
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
                            <div className="flex aspect-video w-full flex-col justify-between rounded-lg bg-[#111317] p-4">
                                <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                                    <span className="font-medium text-white">
                                        Friday Night Screening
                                    </span>
                                    <span className="rounded bg-[#1F2937] px-2 py-0.5 text-[11px] text-[#D1D5DB]">
                                        Synced
                                    </span>
                                </div>
                                <div className="flex items-center justify-center">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0B5CFF] text-white">
                                        ▶
                                    </div>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#374151]">
                                    <div className="h-full w-2/5 bg-[#0B5CFF]" />
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-[#4B5563]">
                                <div className="rounded-lg bg-[#F7F9FA] p-3">
                                    <p className="font-semibold text-[#1A1D21]">
                                        Host Controls
                                    </p>
                                    <p className="mt-0.5">
                                        Play, pause &amp; stop
                                    </p>
                                </div>
                                <div className="rounded-lg bg-[#F7F9FA] p-3">
                                    <p className="font-semibold text-[#1A1D21]">
                                        Instant Sync
                                    </p>
                                    <p className="mt-0.5">Powered by Reverb</p>
                                </div>
                                <div className="rounded-lg bg-[#F7F9FA] p-3">
                                    <p className="font-semibold text-[#1A1D21]">
                                        Live Chat
                                    </p>
                                    <p className="mt-0.5">
                                        Built-in moderation
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
