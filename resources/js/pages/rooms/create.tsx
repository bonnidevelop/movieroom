import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import MovieRoomLayout from '@/layouts/movie-room-layout';

export default function CreateRoom() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        video_url: '',
    });

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        post('/rooms');
    }

    return (
        <MovieRoomLayout>
            <Head title="Create Movie Room" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[#1A1D21]">
                        Create a Movie Room
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                        Set up a room and share the generated link with your
                        participants.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm"
                >
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="name"
                            className="text-sm font-medium text-[#1A1D21]"
                        >
                            Room Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Friday Night Movie"
                            className="rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#1A1D21] outline-none focus:border-[#0B5CFF] focus:ring-2 focus:ring-[#0B5CFF]/20"
                            required
                        />
                        {errors.name && (
                            <p className="text-xs text-[#DC2626]">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="video_url"
                            className="text-sm font-medium text-[#1A1D21]"
                        >
                            Public Video URL
                        </label>
                        <input
                            id="video_url"
                            type="url"
                            value={data.video_url}
                            onChange={(e) =>
                                setData('video_url', e.target.value)
                            }
                            placeholder="https://domain.com/path/video.mp4"
                            className="rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#1A1D21] outline-none focus:border-[#0B5CFF] focus:ring-2 focus:ring-[#0B5CFF]/20"
                            required
                        />
                        <p className="text-xs text-[#6B7280]">
                            Direct link to an MP4 or WebM video file accessible
                            over the internet.
                        </p>
                        {errors.video_url && (
                            <p className="text-xs text-[#DC2626]">
                                {errors.video_url}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Link
                            href="/dashboard"
                            className="rounded-lg border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-medium text-[#1A1D21] hover:bg-[#F3F4F6]"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-[#0B5CFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#094EDB] disabled:opacity-50"
                        >
                            {processing ? 'Creating...' : 'Create Room'}
                        </button>
                    </div>
                </form>
            </div>
        </MovieRoomLayout>
    );
}
