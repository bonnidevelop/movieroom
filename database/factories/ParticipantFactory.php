<?php

namespace Database\Factories;

use App\Models\Participant;
use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Participant>
 */
class ParticipantFactory extends Factory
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
            'user_id' => null,
            'session_token' => Str::random(40),
            'display_name' => fake()->name(),
            'is_host' => false,
            'is_approved' => true,
            'is_muted' => false,
            'joined_at' => now(),
            'left_at' => null,
        ];
    }

    public function host(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_host' => true,
            'is_approved' => true,
        ]);
    }

    public function muted(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_muted' => true,
        ]);
    }
}
