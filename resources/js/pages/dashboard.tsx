import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

interface RoomSummary {
    id: number;
    name: string;
    slug: string;
    status: string;
    share_url: string;
    created_at: string | null;
}

interface DashboardProps {
    rooms?: RoomSummary[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'My Movie Rooms',
        href: dashboard(),
    },
];

export default function Dashboard({ rooms = [] }: DashboardProps) {
    const [copiedId, setCopiedId] = useState<number | null>(null);

    function handleCopy(room: RoomSummary) {
        void navigator.clipboard.writeText(room.share_url);
        setCopiedId(room.id);
        setTimeout(() => setCopiedId(null), 2000);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Movie Rooms" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            My Movie Rooms
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Create a room and share the link with participants.
                        </p>
                    </div>
                    <Link
                        href="/rooms/create"
                        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        + Create Movie Room
                    </Link>
                </div>

                {rooms.length === 0 ? (
                    <div className="rounded-xl border border-dashed p-10 text-center">
                        <p className="text-sm text-muted-foreground">
                            You haven&apos;t created any movie rooms yet.
                        </p>
                        <Link
                            href="/rooms/create"
                            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            Create Your First Room
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {rooms.map((room) => (
                            <div
                                key={room.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-5 shadow-sm"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <h2 className="font-semibold">
                                            {room.name}
                                        </h2>
                                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs capitalize">
                                            {room.status}
                                        </span>
                                    </div>
                                    <p className="mt-1 truncate text-xs text-muted-foreground">
                                        {room.share_url}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/rooms/${room.slug}`}
                                        className="flex-1 rounded-md bg-primary px-3 py-1.5 text-center text-xs font-medium text-primary-foreground hover:opacity-90"
                                    >
                                        Open Room
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => handleCopy(room)}
                                        className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                                    >
                                        {copiedId === room.id
                                            ? 'Copied!'
                                            : 'Copy Link'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
