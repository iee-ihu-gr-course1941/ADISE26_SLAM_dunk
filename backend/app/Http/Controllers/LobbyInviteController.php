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

        // Single Game Guardrail
        $hasActiveGame = DB::table('games')
            ->where(function ($query) use ($userId) {
                $query->where('player1_id', $userId)
                    ->orWhere('player2_id', $userId);
            })
            ->whereIn('status', ['waiting', 'in_progress'])
            ->exists();

        if ($hasActiveGame) {
            return response()->json(['message' => 'Cannot accept invite while in an active game.'], 400);
        }

        return DB::transaction (function () use ($inviteId, $userId) {
            $invite = DB::table('lobby_invites')
                ->where('id', $inviteId)->lockForUpdate()->first();

            // Error handling
            if (!$invite) {
                return response()->json(['message' => 'Invite not found'], 404);
            }
            if ((int) $invite->receiver_id !== $userId) {
                return response()->json(['message' => 'You can only accept invites sent to you.'], 403);
            }
            if ($invite->status !== 'pending') {
                return response()->json(['message' => 'This invite is no longer pending.'], 409);
            }

            $game = DB::table('games')->where('id', $invite->game_id)->lockForUpdate()->first();
            if (!$game || $game->status !== 'waiting' || $game->mode !== 'pvp' || $game->player2_id !== null) {
                return response()->json(['message' => 'This lobby is no longer available.'], 409);
            }

            DB::table('games')->where('id', $game->id)->update([
                'player2_id' => $userId,
                'updated_at' => now(),
            ]);

            DB::table('lobby_invites')->where('id', $inviteId)->update([
                'status' => 'accepted',
                'updated_at' => now(),
            ]);

            // Decline any other pending invites
            DB::table('lobby_invites')
                ->where('game_id', $game->id)
                ->where('id', '!=', $inviteId)
                ->where('status', 'pending')
                ->update([
                    'status' => 'declined`',
                    'updated_at' => now(),
                ]);

            $updatedGame = DB::table('games')->where('id', $game->id)->first();
            return response()->json([
                'message' => 'Invite accepted.',
                'game' => $updatedGame,
            ]);
        });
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
