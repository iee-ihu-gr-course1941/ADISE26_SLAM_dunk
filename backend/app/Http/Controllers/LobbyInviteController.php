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
            ->where('g.mode', 'pvp')
            ->whereNull('g.player2_id')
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
    public function store(Request $request, int $id): JsonResponse{
        $userId = (int) $request->user()->getAuthIdentifier();
    }

    /**
     * POST /api/v1/lobby-invites/{inviteId}/accept
     * Accept a pending invite and atomically join the lobby as Player 2
     */
    public function accept(Request $request, int $inviteId): JsonResponse{
        $userId = (int) $request->user()->getAuthIdentifier();
    }

    /**
     * POST /api/v1/lobby-invites/{inviteId}/decline
     * Decline an incoming pending lobby invite
     */
    public function decline(Request $request, int $inviteId): JsonResponse{
        $userId = (int) $request->user()->getAuthIdentifier();

        return DB::transaction(function () use ($inviteId, $userId){
           $invite = DB::table('lobby_invites')
               -> where('id', $inviteId)->lockForUpdate()->first();

           if (!$invite){
               return response()->json(['message' => 'Invite not found or already processed.'], 404);
           }
           if ((int) $invite->receiver_id !== $userId) {
               return response()->json(['message' => 'You can only decline invites sent to you.'], 403);
           }
           if ($invite->status !== 'pending') {
               return response()->json(['message' => 'This invite is no longer pending.'], 409);
           }
           DB::table('lobby_invites')
               ->where('id', $inviteId)->update([
                   'status' => 'declined',
                   'updated_at' => now(),
               ]);
           return response()->json(['message' => 'Invite declined.']);
        });
    }
}
