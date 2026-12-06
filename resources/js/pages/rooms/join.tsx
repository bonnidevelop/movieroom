import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface JoinRoomProps {
    room: {
        name: string;
        slug: string;
    };
    defaultDisplayName: string;
}

export default function JoinRoom({ room, defaultDisplayName }: JoinRoomProps) {
    const { data, setData, post, processing, errors } = useForm({
        display_name: defaultDisplayName,
    });

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        post(`/rooms/${room.slug}/join`);
    }

    return (
        <>
            <Head title={`Join ${room.name}`} />
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9FA] p-4 text-[#1A1D21]">
                <div className="mb-6 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B5CFF] text-sm font-bold text-white">
                        M
                    </span>
                    <span className="text-lg font-semibold tracking-tight">
                        MovieRoom
                    </span>
                </div>

                <div className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
                    <h1 className="text-xl font-semibold tracking-tight">
                        {room.name}
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                        Enter your display name to join the room and participate
                        in live chat.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-6 flex flex-col gap-4"
                    >
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="display_name"
                                className="text-sm font-medium text-[#1A1D21]"
                            >
                                Display Name
                            </label>
                            <input
                                id="display_name"
                                type="text"
                                value={data.display_name}
                                onChange={(e) =>
                                    setData('display_name', e.target.value)
                                }
                                placeholder="e.g. Alex"
                                className="rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#1A1D21] outline-none focus:border-[#0B5CFF] focus:ring-2 focus:ring-[#0B5CFF]/20"
                                required
                                autoFocus
                            />
                            {errors.display_name && (
                                <p className="text-xs text-red-600">
                                    {errors.display_name}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-1 rounded-lg bg-[#0B5CFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#094EDB] disabled:opacity-50"
                        >
                            {processing ? 'Joining...' : 'Join Room'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
