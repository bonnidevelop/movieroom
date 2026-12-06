import { Head, Link } from '@inertiajs/react';

interface EndedRoomProps {
    room: {
        name: string;
        slug: string;
        ended_at: string | null;
    };
}

export default function EndedRoom({ room }: EndedRoomProps) {
    return (
        <>
            <Head title={`${room.name} — Session Ended`} />
            <div className="flex min-h-screen items-center justify-center bg-background p-4">
                <div className="w-full max-w-md rounded-xl border bg-card p-6 text-center shadow-sm">
                    <h1 className="text-xl font-semibold tracking-tight">
                        {room.name}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        This movie room session has ended. Access and chat are
                        now closed.
                    </p>
                    <div className="mt-6">
                        <Link
                            href="/"
                            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            Return Home
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
