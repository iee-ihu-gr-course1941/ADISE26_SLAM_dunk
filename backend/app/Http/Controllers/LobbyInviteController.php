<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LobbyInviteController extends Controller
{
    /**
     * GET /api/v1/lobby-invites
     * List incoming pending invites for waiting PvP lobbies
     */
    public function index(Request $request): JsonResponse{
        $userId = (int) $request ->user()->getAuthIdentifier();

        $invites = DB::table('lobby_invites as li')
            ->join('games as g', 'li.game_id', '=', 'g.id')
            ->join('users as sender', 'li.sender_id', '=', 'sender.id')
            ->where('li.receiver_id', $userId)
            ->where('li.status', 'pending')
            ->where('g.status', 'waiting')
            ->where('g.type', 'pvp')
            ->select(
                'li.id',
                'li.game_id',
                'li.sender_id',
                'sender.username as sender_username',
                'g.turn_duration_seconds',
                'li.created_at'
            )
            ->orderByDesc('li.created_at')
            ->get();
        return response()->json(['invites' => $invites,]);
    }

    /**
     * POST /api/v1/lobbies/{id}/invite
     * Invite a friend to the authenticated user's waiting PvP lobby
     */
    public function store(){

    }

    /**
     * POST /api/v1/lobby-invites/{inviteId}/accept
     * Accept a pending invite and atomically join the lobby as Player 2
     */
    public function accept(){

    }

    /**
     * POST /api/v1/lobby-invites/{inviteId}/decline
     * Decline an incoming pending lobby invite
     */
    public function decline(){

    }
}
