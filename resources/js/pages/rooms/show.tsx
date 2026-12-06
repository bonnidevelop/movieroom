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
            <div className="flex min-h-screen flex-col bg-[#F7F9FA] text-[#1A1D21]">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B5CFF] text-sm font-bold text-white">
                            M
                        </span>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-base font-semibold tracking-tight">
                                    {room.name}
                                </h1>
                                <span className="rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#0B5CFF] capitalize">
                                    {playbackStatus}
                                </span>
                            </div>
                            <p className="text-xs text-[#6B7280]">
                                Joined as{' '}
                                <span className="font-medium text-[#1A1D21]">
                                    {participant.display_name}
                                </span>
                                {participant.is_host ? ' · Host' : ''}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className="rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1D21] hover:bg-[#F3F4F6]"
                        >
                            {copied ? 'Link Copied' : 'Copy Invite Link'}
                        </button>

                        {participant.is_host && (
                            <button
                                type="button"
                                onClick={handleEndSession}
                                className="rounded-lg bg-[#DC2626] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                            >
                                End Session
                            </button>
                        )}
                    </div>
                </header>

                <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-4 lg:p-5">
                    <section className="flex flex-col gap-3 lg:col-span-3">
                        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#111317] shadow-sm">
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
                            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        void videoRef.current?.play();
                                        void sendPlaybackUpdate('playing');
                                    }}
                                    className="rounded-lg bg-[#0B5CFF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#094EDB]"
                                >
                                    Play
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        videoRef.current?.pause();
                                        void sendPlaybackUpdate('paused');
                                    }}
                                    className="rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1D21] hover:bg-[#F3F4F6]"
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
                                    className="rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1D21] hover:bg-[#F3F4F6]"
                                >
                                    Stop
                                </button>
                                <span className="ml-auto text-xs text-[#6B7280]">
                                    Playback status:{' '}
                                    <span className="font-medium text-[#1A1D21] capitalize">
                                        {playbackStatus}
                                    </span>
                                </span>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs text-[#6B7280]">
                                Playback is controlled by the host · Status:{' '}
                                <span className="font-medium text-[#1A1D21] capitalize">
                                    {playbackStatus}
                                </span>
                            </div>
                        )}
                    </section>

                    <aside className="flex flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
                        <div>
                            <h2 className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                                Participants ({participantList.length})
                            </h2>
                            <ul className="mt-2.5 flex flex-col gap-2 text-xs">
                                {participantList.map((p) => (
                                    <li
                                        key={p.id}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <span className="font-medium text-[#1A1D21]">
                                            {p.display_name}
                                            {p.is_host ? (
                                                <span className="ml-1.5 rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0B5CFF]">
                                                    Host
                                                </span>
                                            ) : null}
                                            {p.is_muted ? (
                                                <span className="ml-1.5 rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] text-[#6B7280]">
                                                    Muted
                                                </span>
                                            ) : null}
                                        </span>
                                        {participant.is_host && !p.is_host && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    void handleToggleMute(p.id);
                                                }}
                                                className="rounded border border-[#D1D5DB] px-2 py-0.5 text-[11px] font-medium text-[#4B5563] hover:bg-[#F3F4F6]"
                                            >
                                                {p.is_muted ? 'Unmute' : 'Mute'}
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-1 flex-col border-t border-[#E5E7EB] pt-3">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                                    Live Chat
                                </h2>
                                {participant.is_host && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            void handleToggleChat();
                                        }}
                                        className="rounded border border-[#D1D5DB] px-2 py-0.5 text-[11px] font-medium text-[#4B5563] hover:bg-[#F3F4F6]"
                                    >
                                        {isChatEnabled
                                            ? 'Disable Chat'
                                            : 'Enable Chat'}
                                    </button>
                                )}
                            </div>

                            <div className="mt-2.5 flex max-h-96 flex-1 flex-col gap-2 overflow-y-auto text-xs">
                                {chatMessages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className="flex items-start justify-between gap-2 rounded-lg bg-[#F7F9FA] px-3 py-2"
                                    >
                                        <div>
                                            {msg.type === 'system' ? (
                                                <span className="text-[#6B7280] italic">
                                                    {msg.body}
                                                </span>
                                            ) : (
                                                <>
                                                    <span className="font-semibold text-[#1A1D21]">
                                                        {msg.sender_name}
                                                    </span>
                                                    {msg.created_at && (
                                                        <span className="ml-1.5 text-[10px] text-[#9CA3AF]">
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
                                                    <p className="mt-0.5 break-words text-[#374151]">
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
                                                    className="shrink-0 text-[10px] font-medium text-[#DC2626] hover:underline"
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
                                    className="flex-1 rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs text-[#1A1D21] outline-none focus:border-[#0B5CFF] focus:ring-2 focus:ring-[#0B5CFF]/20 disabled:bg-[#F3F4F6] disabled:opacity-60"
                                />
                                <button
                                    type="submit"
                                    disabled={
                                        !isChatEnabled ||
                                        isMuted ||
                                        isSending ||
                                        messageBody.trim() === ''
                                    }
                                    className="rounded-lg bg-[#0B5CFF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#094EDB] disabled:opacity-50"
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
