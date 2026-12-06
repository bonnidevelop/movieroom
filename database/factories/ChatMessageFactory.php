<?php

namespace Database\Factories;

use App\Enums\MessageType;
use App\Models\ChatMessage;
use App\Models\Participant;
use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChatMessage>
 */
class ChatMessageFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'room_id' => Room::factory(),
            'participant_id' => Participant::factory(),
            'type' => MessageType::Text,
            'body' => fake()->sentence(),
        ];
    }

    public function system(): static
    {
        return $this->state(fn (array $attributes): array => [
            'participant_id' => null,
            'type' => MessageType::System,
        ]);
    }
}
