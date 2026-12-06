import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Movie Room" />
            <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-foreground">
                <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-sm">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Movie Room
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Create a virtual movie room, share the link, and watch
                        videos together in real-time sync with live chat.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        {auth.user ? (
                            <>
                                <Link
                                    href="/rooms/create"
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Create Movie Room
                                </Link>
                                <Link
                                    href={dashboard()}
                                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
                                >
                                    My Rooms
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
