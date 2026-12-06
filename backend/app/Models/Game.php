<?php

namespace App\Models;

use DateTimeInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
class Game extends Model
{
    protected $fillable = [
        'mode',
        'player1_id',
        'player2_id',
        'status',
        'current_turn',
        'winner_id',
        'win_type',
        'p1_card1_id',
        'p1_card2_id',
        'p2_card1_id',
        'p2_card2_id',
        'neutral_card_id',
        'turn_duration_seconds',
        'turn_started_at',
        'turn_expires_at',
    ];
    protected function casts(): array
    {
        return [
            'id' => 'integer',
            'player1_id' => 'integer',
            'player2_id' => 'integer',
            'winner_id' => 'integer',
            'current_turn' => 'integer',
            'p1_card1_id' => 'integer',
            'p1_card2_id' => 'integer',
            'p2_card1_id' => 'integer',
            'p2_card2_id' => 'integer',
            'neutral_card_id' => 'integer',
            'turn_duration_seconds' => 'integer',
        ];
    }

    protected function serializeDate(DateTimeInterface $date): string
    {
        return $date->format('Y-m-d H:i:s');
    }

    public function scopeForUser(Builder $query, int $userId): Builder
    {
        return $query->where(function (Builder $players) use ($userId) {
            $players->where('player1_id', $userId)
                ->orWhere('player2_id', $userId);
        });
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn('status', ['waiting', 'in_progress']);
    }

    public function player1(): BelongsTo
    {
        return $this->belongsTo(User::class, 'player1_id');
    }

    public function player2(): BelongsTo
    {
        return $this->belongsTo(User::class, 'player2_id');
    }

    public function winner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    public function pieces(): HasMany
    {
        return $this->hasMany(GamePiece::class);
    }

    public function player1Card1(): BelongsTo
    {
        return $this->belongsTo(Card::class, 'p1_card1_id');
    }

    public function player1Card2(): BelongsTo
    {
        return $this->belongsTo(Card::class, 'p1_card2_id');
    }

    public function player2Card1(): BelongsTo
    {
        return $this->belongsTo(Card::class, 'p2_card1_id');
    }

    public function player2Card2(): BelongsTo
    {
        return $this->belongsTo(Card::class, 'p2_card2_id');
    }

    public function neutralCard(): BelongsTo
    {
        return $this->belongsTo(Card::class, 'neutral_card_id');
    }

}
