<?php

namespace App\Services;

use App\Models\Leaderboard;
use App\Models\User;
use LogicException;

class LeaderboardService
{
    private const K_FACTOR = 32;

    //called when game finishes
    public function recordResult(array $game): void{
        if($game['mode'] !== 'pvp'){
            return;
        }

        $player1ID = (int) $game['player1_id'];
        $player2ID = (int) $game['player2_id'];
        $winnerID = (int) $game['winner_id'];

        if ($player1ID === $player2ID) {
            throw new LogicException('A game needs two different users');
        }

        if (!in_array($winnerID, [$player1ID, $player2ID], true)) {
            throw new LogicException('Winner must be a game within the game');
        }
        //lock users
        $ids = [$player1ID, $player2ID];
        sort($ids, SORT_NUMERIC);
        $ratings = [];

        foreach ($ids as $id){
            $user = User::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            Leaderboard::firstOrCreate([
                'username' => $user->username,
            ]);

            $ratings[$id] = Leaderboard::whereKey($user->username)
                ->lockForUpdate()
                ->firstOrFail();
        }
        //select winner and loser
        if ($winnerID === $player1ID) {
            $winner = $ratings[$player1ID];
            $loser = $ratings[$player2ID];
        }else{
            $winner = $ratings[$player2ID];
            $loser = $ratings[$player1ID];
        }

        //expected chance of winner winning before this result
        $expected = 1 / (1+10**(($loser->elo - $winner->elo)/400));
        //calc the rating change usin og ratings
        $change = (int) round(
            self::K_FACTOR * (1 - $expected)
        );

        $winner->wins++;
        $winner->elo += $change;

        $loser->losses++;
        $loser->elo -= $change;

        $winner->save();
        $loser->save();
    }
}
