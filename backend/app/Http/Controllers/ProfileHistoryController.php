<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Game;
use Illuminate\Http\JsonResponse;

class ProfileHistoryController extends Controller
{
    public function index(Request $request): JsonResponse{
        //get the userid
        $userId = (int) $request->user()->id;

        //find completed games of user
        $history = Game::forUser($userId)
            ->where('status','finished')
            ->with(['player1:id,username', 'player2:id,username'])
            ->orderByDesc('updated_at')
            ->paginate(8)
            ->through(function (Game $game) use ($userId){

                //finding opponent
                if ($game->mode === 'pvc'){
                    $opponent = 'CPU';
                }elseif ($game->player1_id === $userId){
                    $opponent = $game->player2?->username;
                }else{
                    $opponent = $game->player1?->username;
                }

                //checking for win or loss
                $result = null;

                if ($game->winner_id === $userId) {
                    $result = 'win';
                }elseif ($game->winner_id !== null || $game->mode === 'pvc'){
                    $result = 'loss';
                }

                return [
                    'game_id' => $game->id,
                    'mode' => $game->mode,
                    'opponent' => $opponent,
                    'result' => $result,
                    'win_type' => $game->win_type,
                    'updated_at' => $game->updated_at,
                ];
        });

            return response()->json($history)
                ->header('Cache-Control', 'no-store');
    }
}
