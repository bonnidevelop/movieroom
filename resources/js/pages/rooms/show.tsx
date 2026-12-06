import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface RoomData {
    id: number;
    name: string;
    slug: string;
    video_url: string;
    status: string;
    playback_position: number;
    playback_updated_at: string | null;
    is_chat_enabled: boolean;
}

interface ParticipantData {
    id: number;
    display_name: string;
    is_host: boolean;
    is_muted: boolean;
}

interface ChatMessageData {
    id: number;
    type: string;
    body: string;
    sender_name: string | null;
    participant_id: number | null;
    created_at: string | null;
}

interface ShowRoomProps {
    room: RoomData;
    participant: ParticipantData;
    participants: ParticipantData[];
    messages: ChatMessageData[];
    shareUrl: string;
}

export default function ShowRoom({
    room,
    participant,
    participants,
    messages,
    shareUrl,
}: ShowRoomProps) {
    const [copied, setCopied] = useState(false);

    function handleCopyLink() {
        void navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    function handleEndSession() {
        router.post(`/rooms/${room.slug}/end`);
    }

    return (
        <>
            <Head title={room.name} />
            <div className="flex min-h-screen flex-col bg-background">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-card px-6 py-3">
                    <div>
                        <h1 className="text-lg font-semibold">{room.name}</h1>
                        <p className="text-xs text-muted-foreground">
                            Joined as{' '}
                            <span className="font-medium text-foreground">
                                {participant.display_name}
                            </span>
                            {participant.is_host ? ' (Host)' : ''}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                        >
                            {copied ? 'Link Copied!' : 'Copy Share Link'}
                        </button>

                        {participant.is_host && (
                            <button
                                type="button"
                                onClick={handleEndSession}
                                className="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground hover:opacity-90"
                            >
                                End Session
                            </button>
                        )}
                    </div>
                </header>

                <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-4">
                    <section className="flex flex-col gap-3 lg:col-span-3">
                        <div className="overflow-hidden rounded-xl border bg-black">
                            <video
                                src={room.video_url}
                                controls={participant.is_host}
                                className="aspect-video w-full"
                            />
                        </div>
                        {!participant.is_host && (
                            <p className="text-xs text-muted-foreground">
                                Playback is controlled by the host.
                            </p>
                        )}
                    </section>

                    <aside className="flex flex-col gap-4 rounded-xl border bg-card p-4">
                        <div>
                            <h2 className="text-sm font-semibold">
                                Participants ({participants.length})
                            </h2>
                            <ul className="mt-2 flex flex-col gap-1 text-xs">
                                {participants.map((p) => (
                                    <li
                                        key={p.id}
                                        className="flex items-center justify-between"
                                    >
                                        <span>
                                            {p.display_name}{' '}
                                            {p.is_host ? '(Host)' : ''}
                                        </span>
                                        {p.is_muted && (
                                            <span className="text-muted-foreground">
                                                Muted
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-1 flex-col border-t pt-3">
                            <h2 className="text-sm font-semibold">Live Chat</h2>
                            <div className="mt-2 flex flex-1 flex-col gap-2 overflow-y-auto text-xs">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className="rounded-md bg-muted/50 px-2.5 py-1.5"
                                    >
                                        {msg.type === 'system' ? (
                                            <span className="text-muted-foreground italic">
                                                {msg.body}
                                            </span>
                                        ) : (
                                            <>
                                                <span className="font-semibold">
                                                    {msg.sender_name}:{' '}
                                                </span>
                                                <span>{msg.body}</span>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                </main>
            </div>
        </>
    );
}
