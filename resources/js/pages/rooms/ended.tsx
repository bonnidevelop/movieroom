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
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9FA] p-4 text-[#1A1D21]">
                <div className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F4F6] text-sm font-semibold text-[#4B5563]">
                        End
                    </div>
                    <h1 className="text-xl font-semibold tracking-tight">
                        {room.name}
                    </h1>
                    <p className="mt-2 text-sm text-[#4B5563]">
                        This movie room session has ended. Video playback and
                        chat are now closed.
                    </p>
                    <div className="mt-6">
                        <Link
                            href="/"
                            className="inline-block rounded-lg bg-[#0B5CFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094EDB]"
                        >
                            Return Home
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
