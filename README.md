# MovieRoom

A real-time synchronized watch-party web application built with **Laravel**, **Inertia.js (React + TypeScript)**, and **Laravel Reverb**.

## Features

- **Room Creation (Host)**
    - Authenticated users can create a movie room with a room name and a publicly accessible video URL (`.mp4` / `.webm`).
    - Generates a unique, shareable room link (`/rooms/{slug}`).
- **Participant Access**
    - Anyone with the invite link can join by entering a display name (no account required for guests).
    - Broadcasts a system message when a participant joins.
- **Host-Only Playback Control & Real-Time Sync**
    - Host has exclusive control over **Play**, **Pause**, **Stop**, **Seek**, and **End Session** (enforced via `RoomPolicy`).
    - Playback state is broadcast in real time via Laravel Reverb (`PlaybackUpdated`) to all connected participants.
- **Session Lifecycle**
    - Host can end the session at any time (`SessionEnded`), immediately notifying participants and restricting further room access and chat.
- **Live Chat & Moderation**
    - Real-time chat panel with sender display names and timestamps (`MessageSent`).
    - Input validation, XSS sanitization (`strip_tags`), and rate limiting (`throttle:30,1`).
    - Host moderation controls: delete messages (`MessageDeleted`), mute/unmute participants (`ParticipantMuted`), and toggle chat on/off (`ChatToggled`).

## Tech Stack

- **Backend:** Laravel, PHP 8.5, Laravel Reverb, PHPUnit, PHPStan, Laravel Pint
- **Frontend:** React, TypeScript, Inertia.js v3, `@laravel/echo-react`, Tailwind CSS

## Local Setup

1. **Install dependencies**

    ```bash
    composer install
    npm install
    ```

2. **Environment & Database**

    ```bash
    cp .env.example .env
    php artisan key:generate
    php artisan migrate
    ```

    Ensure your `.env` has Reverb configured (`BROADCAST_CONNECTION=reverb` and `REVERB_*` / `VITE_REVERB_*` variables).

3. **Build frontend & start servers**
    ```bash
    npm run build
    composer run dev
    ```
    Or run the servers separately:
    ```bash
    php artisan serve
    php artisan reverb:start
    npm run dev
    ```

## Testing

Run the MovieRoom feature test suite:

```bash
php artisan test tests/Feature/MovieRoomTest.php
```

## Architecture & Assumptions

- **Authorization:** Host-only actions (playback control, ending a session, deleting messages, muting participants, toggling chat) are enforced on the backend via `RoomPolicy` and `ChatMessagePolicy`.
- **Chat Lifecycle:** Chat messages are scoped to the room/session. Once a session is ended, access to the room and chat is closed.
- **Broadcasting:** Events (`PlaybackUpdated`, `SessionEnded`, `MessageSent`, `MessageDeleted`, `ParticipantMuted`, `ChatToggled`) implement `ShouldBroadcastNow` on the `room.{slug}` channel for low-latency delivery.
