<?php

namespace App\Http\Requests\Rooms;

use App\Enums\RoomStatus;
use App\Models\Room;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlaybackRequest extends FormRequest
{
    public function authorize(): bool
    {
        $room = $this->route('room');

        return $this->user() !== null
            && $room instanceof Room
            && $this->user()->can('controlPlayback', $room);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'required',
                'string',
                Rule::in([
                    RoomStatus::Playing->value,
                    RoomStatus::Paused->value,
                    RoomStatus::Stopped->value,
                ]),
            ],
            'playback_position' => ['required', 'numeric', 'min:0'],
        ];
    }
}
