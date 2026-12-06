<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Card extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'id' => 'integer',
            'starting_player' => 'integer',
        ];
    }

    public function moves(): HasMany
    {
        return $this->hasMany(CardMove::class);
    }
}
