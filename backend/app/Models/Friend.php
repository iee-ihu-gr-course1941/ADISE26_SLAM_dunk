<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class Friend extends Model
{
    public $timestamps = false; // Αφου δεν εχουμε updated_at, αν υπαρξουν timestamps θα πεταξει errors
    protected $fillable = [
        'sender_id',
        'receiver_id',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'sender_id' => 'integer',
            'receiver_id' => 'integer',
            'created_at' => 'datetime',
        ];
    }
    // requests involving this user in either direction
    public function scopeUserRequests(Builder $query, int $userId): Builder{
        return $query->where(function (Builder $players) use ($userId){
            $players->where('sender_id',$userId)
                ->orWhere('receiver_id',$userId);
        });
    }

    // requests involving two users in either direction
    public function scopeBetweenUsers(Builder $query, int $firstId, int $secondId): Builder{
        return $query->where(function (Builder $pair) use ($firstId, $secondId){
            $pair->where([
                'sender_id' => $firstId,
                'receiver_id' => $secondId,
            ])->orWhere([
                'sender_id' => $secondId,
                'receiver_id' => $firstId,
            ]);
        });
    }
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }

}
