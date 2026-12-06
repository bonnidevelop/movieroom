import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Create Movie Room',
        href: '/rooms/create',
    },
];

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
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Movie Room" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Create a Movie Room
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Enter a room name and a publicly accessible video URL to
                        start watching together.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 rounded-xl border bg-card p-6 shadow-sm"
                >
                    <div className="flex flex-col gap-2">
                        <label htmlFor="name" className="text-sm font-medium">
                            Room Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Friday Night Movie"
                            className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                            required
                        />
                        {errors.name && (
                            <p className="text-sm text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="video_url"
                            className="text-sm font-medium"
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
                            className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                            required
                        />
                        {errors.video_url && (
                            <p className="text-sm text-destructive">
                                {errors.video_url}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                        >
                            {processing ? 'Creating...' : 'Create Room'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
