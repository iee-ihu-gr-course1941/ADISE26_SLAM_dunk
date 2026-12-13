<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class LeaderboardController extends Controller
{
    /**
     * GET /api/v1/leaderboard
     * Επιστρέφει το leaderboard με βάση το ELO με σελιδοποίηση 13 ανά σελίδα
     */
    public function index(): JsonResponse
    {
        $leaderboard = DB::table('leaderboard')
            ->select('username', 'wins', 'losses', 'elo')
            ->orderByDesc('elo')
            ->paginate(13)
            ->through(function ($row) {
                $wins = $row->wins;
                $losses = $row->losses;
                $total = $wins + $losses;
                $row->wins = $wins;
                $row->losses = $losses;
                $row->elo = (int) $row->elo;
                $row->win_rate = $total > 0 ? round($wins / $total * 100, 1) : 0;

                return $row;
            });

        return response()->json($leaderboard);
    }
}
