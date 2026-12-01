<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    protected $table = 'users';
    const CREATED_AT = 'created_at';
    const UPDATED_AT = 'last_active';


    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'iee_id',
        'username',
        'full_name',
        'api_token',
        'last_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'api_token', // δεν doxxαρουμε τον χρήστη
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'last_active' => 'datetime',
        ];
    }

    // Requests sent by the user
    public function sentFriendRequests()
    {
        return $this->hasMany(Friend::class, 'sender_id');
    }

    public function leaderboard(): HasOne
    {
        return $this->hasOne(Leaderboard::class, 'username', 'username');
    }
    // Requests received by the user
    public function receivedFriendRequests()
    {
        return $this->hasMany(Friend::class, 'receiver_id');
    }

    // All accepted friends, both sent and received
    public function friends()
    {
        $sent = $this->belongsToMany(User::class, 'friends', 'sender_id', 'receiver_id')
            ->wherePivot('status', 'accepted')
            ->get();

        $received = $this->belongsToMany(User::class, 'friends', 'receiver_id', 'sender_id')
            ->wherePivot('status', 'accepted')
            ->get();

        return $sent->merge($received);
    }
}
