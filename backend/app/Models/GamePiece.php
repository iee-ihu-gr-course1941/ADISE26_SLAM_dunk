<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GamePiece extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'game_id',
        'piece_code',
        'owner',
        'type',
        'x',
        'y',
        'is_alive',
    ];

    protected function casts(): array
    {
        return [
            'id' => 'integer',
            'game_id' => 'integer',
            'owner' => 'integer',
            'x' => 'integer',
            'y' => 'integer',
            'is_alive' => 'boolean',
        ];
    }

    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }
}
