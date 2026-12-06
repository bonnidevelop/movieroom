<?php

namespace App\Models;

use App\Enums\RoomStatus;
use Carbon\CarbonInterface;
use Database\Factories\RoomFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property RoomStatus $status
 * @property CarbonInterface|null $playback_updated_at
 * @property CarbonInterface|null $ended_at
 */
class Room extends Model
{
    /** @use HasFactory<RoomFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'host_id',
        'name',
        'slug',
        'video_url',
        'status',
        'playback_position',
        'playback_updated_at',
        'is_chat_enabled',
        'ended_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => RoomStatus::class,
            'playback_position' => 'float',
            'playback_updated_at' => 'datetime',
            'is_chat_enabled' => 'boolean',
            'ended_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function host(): BelongsTo
    {
        return $this->belongsTo(User::class, 'host_id');
    }

    /**
     * @return HasMany<Participant, $this>
     */
    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class);
    }

    /**
     * @return HasMany<Participant, $this>
     */
    public function activeParticipants(): HasMany
    {
        return $this->hasMany(Participant::class)->whereNull('left_at');
    }

    /**
     * @return HasMany<ChatMessage, $this>
     */
    public function chatMessages(): HasMany
    {
        return $this->hasMany(ChatMessage::class);
    }

    public function isEnded(): bool
    {
        return $this->status === RoomStatus::Ended || $this->ended_at !== null;
    }

    public function isHostedBy(?User $user): bool
    {
        return $user !== null && $this->host_id === $user->id;
    }
}
