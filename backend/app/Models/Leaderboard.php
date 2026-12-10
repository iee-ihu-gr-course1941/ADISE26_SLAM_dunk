<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Leaderboard extends Model
{
    protected $table = 'leaderboard';
    protected $primaryKey = 'username';
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = [
        'username',
        'wins',
        'losses',
        'elo',
    ];

    protected $appends = [
        'win_rate',
    ];

    protected function casts(): array
    {
        return [
            'username'   => 'string',
            'wins'       => 'integer',
            'losses'     => 'integer',
            'elo'        => 'integer',
        ];
    }

    protected function winRate(): Attribute{
        return Attribute::get(function (): float{
           $wins = (int) $this->wins ?? 0;
           $losses = (int) $this->losses ?? 0;
           $total = $wins + $losses;
           return $total > 0 ? round($wins / $total * 100, 1) : 0.0;
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'username');
    }
}
