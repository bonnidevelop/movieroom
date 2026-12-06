import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import MovieRoomLayout from '@/layouts/movie-room-layout';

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

export default function Dashboard({ rooms = [] }: DashboardProps) {
    const [copiedId, setCopiedId] = useState<number | null>(null);

    function handleCopy(room: RoomSummary) {
        void navigator.clipboard.writeText(room.share_url);
        setCopiedId(room.id);
        setTimeout(() => setCopiedId(null), 2000);
    }

    return (
        <MovieRoomLayout>
            <Head title="My Movie Rooms" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-[#1A1D21]">
                            My Movie Rooms
                        </h1>
                        <p className="mt-1 text-sm text-[#4B5563]">
                            Create a room and share the invite link with
                            participants.
                        </p>
                    </div>
                    <Link
                        href="/rooms/create"
                        className="rounded-lg bg-[#0B5CFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#094EDB]"
                    >
                        + Create Movie Room
                    </Link>
                </div>

                {rooms.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white p-12 text-center">
                        <p className="text-sm text-[#4B5563]">
                            You haven&apos;t created any movie rooms yet.
                        </p>
                        <Link
                            href="/rooms/create"
                            className="mt-4 inline-block rounded-lg bg-[#0B5CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094EDB]"
                        >
                            Create Your First Room
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {rooms.map((room) => (
                            <div
                                key={room.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <h2 className="font-semibold text-[#1A1D21]">
                                            {room.name}
                                        </h2>
                                        <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-xs font-medium text-[#0B5CFF] capitalize">
                                            {room.status}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 truncate text-xs text-[#6B7280]">
                                        {room.share_url}
                                    </p>
                                </div>

                                {room.status === 'ended' ? (
                                    <div className="rounded-lg bg-[#F3F4F6] px-3 py-2 text-center text-xs font-medium text-[#6B7280]">
                                        Session Ended
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/rooms/${room.slug}`}
                                            className="flex-1 rounded-lg bg-[#0B5CFF] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#094EDB]"
                                        >
                                            Open Room
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(room)}
                                            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-medium text-[#1A1D21] hover:bg-[#F3F4F6]"
                                        >
                                            {copiedId === room.id
                                                ? 'Copied'
                                                : 'Copy Link'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </MovieRoomLayout>
    );
}
