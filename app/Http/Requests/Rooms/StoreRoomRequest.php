<?php

namespace App\Http\Requests\Rooms;

use Closure;
use Illuminate\Foundation\Http\FormRequest;

class StoreRoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'video_url' => [
                'required',
                'url',
                'max:2048',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value)) {
                        $fail('The video URL must be a valid URL.');

                        return;
                    }

                    $path = parse_url($value, PHP_URL_PATH);
                    $extension = is_string($path) ? strtolower(pathinfo($path, PATHINFO_EXTENSION)) : '';

                    if (! in_array($extension, ['mp4', 'webm', 'ogg', 'm3u8'], true)) {
                        $fail('The video URL must point to a valid video file (e.g., .mp4, .webm, .ogg).');
                    }
                },
            ],
        ];
    }
}
