import { Head, router } from '@inertiajs/react';
import { useEchoPublic } from '@laravel/echo-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';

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
    const [playbackStatus, setPlaybackStatus] = useState(room.status);
    const [chatMessages, setChatMessages] =
        useState<ChatMessageData[]>(messages);
    const [participantList, setParticipantList] =
        useState<ParticipantData[]>(participants);
    const [isChatEnabled, setIsChatEnabled] = useState(room.is_chat_enabled);
    const [isMuted, setIsMuted] = useState(participant.is_muted);
    const [messageBody, setMessageBody] = useState('');
    const [isSending, setIsSending] = useState(false);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const isSyncingRef = useRef(false);

    function applyPlaybackState(status: string, position: number) {
        const video = videoRef.current;
        if (!video) {
            return;
        }

        isSyncingRef.current = true;
        setPlaybackStatus(status);

        if (
            Math.abs(video.currentTime - position) > 1.5 ||
            status === 'stopped'
        ) {
            video.currentTime = position;
        }

        if (status === 'playing') {
            void video.play().catch(() => {});
        } else {
            video.pause();
        }

        setTimeout(() => {
            isSyncingRef.current = false;
        }, 250);
    }

    useEffect(() => {
        applyPlaybackState(room.status, room.playback_position);
    }, [room.status, room.playback_position]);

    useEchoPublic<{ status: string; playback_position: number }>(
        `room.${room.slug}`,
        'PlaybackUpdated',
        (payload) => {
            if (!participant.is_host) {
                applyPlaybackState(payload.status, payload.playback_position);
            } else {
                setPlaybackStatus(payload.status);
            }
        },
    );

    useEchoPublic(`room.${room.slug}`, 'SessionEnded', () => {
        router.reload();
    });

    useEchoPublic<ChatMessageData>(
        `room.${room.slug}`,
        'MessageSent',
        (payload) => {
            setChatMessages((prev) =>
                prev.some((m) => m.id === payload.id)
                    ? prev
                    : [...prev, payload],
            );
        },
    );

    useEchoPublic<{ message_id: number }>(
        `room.${room.slug}`,
        'MessageDeleted',
        (payload) => {
            setChatMessages((prev) =>
                prev.filter((m) => m.id !== payload.message_id),
            );
        },
    );

    useEchoPublic<{ participant_id: number; is_muted: boolean }>(
        `room.${room.slug}`,
        'ParticipantMuted',
        (payload) => {
            setParticipantList((prev) =>
                prev.map((p) =>
                    p.id === payload.participant_id
                        ? { ...p, is_muted: payload.is_muted }
                        : p,
                ),
            );
            if (payload.participant_id === participant.id) {
                setIsMuted(payload.is_muted);
            }
        },
    );

    useEchoPublic<{ is_chat_enabled: boolean }>(
        `room.${room.slug}`,
        'ChatToggled',
        (payload) => {
            setIsChatEnabled(payload.is_chat_enabled);
        },
    );

    async function handleSendMessage(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const trimmed = messageBody.trim();
        if (!trimmed || isSending || !isChatEnabled || isMuted) {
            return;
        }

        setIsSending(true);
        const csrfToken =
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content ?? '';

        try {
            const response = await fetch(`/rooms/${room.slug}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                credentials: 'same-origin',
                body: JSON.stringify({ body: trimmed }),
            });

            if (response.ok) {
                setMessageBody('');
            }
        } finally {
            setIsSending(false);
        }
    }

    async function handleDeleteMessage(messageId: number) {
        const csrfToken =
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content ?? '';
        await fetch(`/rooms/${room.slug}/messages/${messageId}`, {
            method: 'DELETE',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            credentials: 'same-origin',
        });
    }

    async function handleToggleMute(participantId: number) {
        const csrfToken =
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content ?? '';
        await fetch(`/rooms/${room.slug}/participants/${participantId}/mute`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            credentials: 'same-origin',
        });
    }

    async function handleToggleChat() {
        const csrfToken =
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content ?? '';
        await fetch(`/rooms/${room.slug}/chat/toggle`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            credentials: 'same-origin',
        });
    }

    async function sendPlaybackUpdate(
        status: 'playing' | 'paused' | 'stopped',
        position?: number,
    ) {
        if (!participant.is_host || isSyncingRef.current) {
            return;
        }

        const currentPosition = position ?? videoRef.current?.currentTime ?? 0;
        const csrfToken =
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content ?? '';

        setPlaybackStatus(status);

        await fetch(`/rooms/${room.slug}/playback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                status,
                playback_position: status === 'stopped' ? 0 : currentPosition,
            }),
        });
    }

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
                                ref={videoRef}
                                src={room.video_url}
                                controls={participant.is_host}
                                onPlay={() => {
                                    void sendPlaybackUpdate('playing');
                                }}
                                onPause={() => {
                                    void sendPlaybackUpdate('paused');
                                }}
                                onSeeked={() => {
                                    const isPaused =
                                        videoRef.current?.paused ?? true;
                                    void sendPlaybackUpdate(
                                        isPaused ? 'paused' : 'playing',
                                    );
                                }}
                                className="aspect-video w-full"
                            />
                        </div>
                        {participant.is_host ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        void videoRef.current?.play();
                                        void sendPlaybackUpdate('playing');
                                    }}
                                    className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Play
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        videoRef.current?.pause();
                                        void sendPlaybackUpdate('paused');
                                    }}
                                    className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                                >
                                    Pause
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (videoRef.current) {
                                            videoRef.current.pause();
                                            videoRef.current.currentTime = 0;
                                        }
                                        void sendPlaybackUpdate('stopped', 0);
                                    }}
                                    className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                                >
                                    Stop
                                </button>
                                <span className="ml-auto text-xs text-muted-foreground">
                                    Status: {playbackStatus}
                                </span>
                            </div>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                Playback is controlled by the host. Status:{' '}
                                {playbackStatus}
                            </p>
                        )}
                    </section>

                    <aside className="flex flex-col gap-4 rounded-xl border bg-card p-4">
                        <div>
                            <h2 className="text-sm font-semibold">
                                Participants ({participantList.length})
                            </h2>
                            <ul className="mt-2 flex flex-col gap-1.5 text-xs">
                                {participantList.map((p) => (
                                    <li
                                        key={p.id}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <span>
                                            {p.display_name}{' '}
                                            {p.is_host ? '(Host)' : ''}
                                            {p.is_muted ? ' (Muted)' : ''}
                                        </span>
                                        {participant.is_host && !p.is_host && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    void handleToggleMute(p.id);
                                                }}
                                                className="rounded border px-2 py-0.5 text-[11px] hover:bg-accent"
                                            >
                                                {p.is_muted ? 'Unmute' : 'Mute'}
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-1 flex-col border-t pt-3">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold">
                                    Live Chat
                                </h2>
                                {participant.is_host && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            void handleToggleChat();
                                        }}
                                        className="rounded border px-2 py-0.5 text-[11px] hover:bg-accent"
                                    >
                                        {isChatEnabled
                                            ? 'Disable Chat'
                                            : 'Enable Chat'}
                                    </button>
                                )}
                            </div>

                            <div className="mt-2 flex max-h-96 flex-1 flex-col gap-2 overflow-y-auto text-xs">
                                {chatMessages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className="flex items-start justify-between gap-2 rounded-md bg-muted/50 px-2.5 py-1.5"
                                    >
                                        <div>
                                            {msg.type === 'system' ? (
                                                <span className="text-muted-foreground italic">
                                                    {msg.body}
                                                </span>
                                            ) : (
                                                <>
                                                    <span className="font-semibold">
                                                        {msg.sender_name}
                                                    </span>
                                                    {msg.created_at && (
                                                        <span className="ml-1.5 text-[10px] text-muted-foreground">
                                                            {new Date(
                                                                msg.created_at,
                                                            ).toLocaleTimeString(
                                                                [],
                                                                {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                },
                                                            )}
                                                        </span>
                                                    )}
                                                    <p className="mt-0.5 break-words">
                                                        {msg.body}
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                        {participant.is_host &&
                                            msg.type !== 'system' && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        void handleDeleteMessage(
                                                            msg.id,
                                                        );
                                                    }}
                                                    className="shrink-0 text-[10px] text-destructive hover:underline"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                    </div>
                                ))}
                            </div>

                            <form
                                onSubmit={(e) => void handleSendMessage(e)}
                                className="mt-3 flex gap-2"
                            >
                                <input
                                    type="text"
                                    value={messageBody}
                                    onChange={(e) =>
                                        setMessageBody(e.target.value)
                                    }
                                    disabled={!isChatEnabled || isMuted}
                                    placeholder={
                                        !isChatEnabled
                                            ? 'Chat is disabled by host'
                                            : isMuted
                                              ? 'You are muted'
                                              : 'Type a message...'
                                    }
                                    maxLength={500}
                                    className="flex-1 rounded-md border bg-background px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                                />
                                <button
                                    type="submit"
                                    disabled={
                                        !isChatEnabled ||
                                        isMuted ||
                                        isSending ||
                                        messageBody.trim() === ''
                                    }
                                    className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                                >
                                    Send
                                </button>
                            </form>
                        </div>
                    </aside>
                </main>
            </div>
        </>
    );
}
