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
            <div className="flex min-h-screen items-center justify-center bg-background p-4">
                <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
                    <h1 className="text-xl font-semibold tracking-tight">
                        {room.name}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Enter your display name to join the movie room and chat.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-6 flex flex-col gap-4"
                    >
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="display_name"
                                className="text-sm font-medium"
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
                                placeholder="Your name"
                                className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                                required
                                autoFocus
                            />
                            {errors.display_name && (
                                <p className="text-sm text-destructive">
                                    {errors.display_name}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                        >
                            {processing ? 'Joining...' : 'Join Room'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
