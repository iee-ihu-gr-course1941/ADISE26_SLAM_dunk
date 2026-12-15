<?php

namespace App\Http\Controllers;

use App\Models\Friend;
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
            ->paginate(3);
        return response()->json(['invites' => $invites,]);
    }

    /**
     * POST /api/v1/lobbies/{id}/invite
     * Invite a friend to the authenticated user's waiting PvP lobby
     */
    public function store(Request $request, int $id): JsonResponse{
        $userId = (int) $request->user()->getAuthIdentifier();
        $data = $request->validate([
            'receiver_id' => 'required_without:username|prohibits:username|integer|exists:users,id',
            'username' => 'required_without:receiver_id|prohibits:receiver_id|string|max:50|exists:users,username',
        ]);

        $receiver = isset($data['receiver_id'])
            ? DB::table('users')
                ->where('id', (int) $data['receiver_id'])
                ->first(['id', 'username'])
            : DB::table('users')
                ->where('username', $data['username'])
                ->first(['id', 'username']);

        $receiverId = (int) $receiver->id;

        if ($userId === $receiverId) {
            return response()->json(['message' => 'You cannot invite yourself.'], 422);
        }

        // Friendship Guardrail
        $areFriends = Friend::betweenUsers($userId, $receiverId)
            ->where('status', 'accepted')
            ->exists();
        if (!$areFriends) {
            return response()->json(['message' => 'You can only invite accepted friends.'], 403);
        }

        return DB::transaction(function () use ($id, $userId, $receiverId, $receiver){
            $game = DB::table('games')
                ->where('id', $id)
                ->lockForUpdate()
                ->first();

            if (!$game) {
                return response()->json(['message' => 'Lobby not found.'], 404);
            }
            if ((int) $game->player1_id !== $userId) {
                return response()->json(['message' => 'Only a lobby host can send invites.'], 403);
            }
            if($game->mode !== 'pvp' || $game->status !== 'waiting' || $game->player2_id !== null){
                return response()->json(['message' => 'This lobby is no longer available.'], 409);
            }

            $existing = DB::table('lobby_invites')
                ->where('game_id', $id)
                ->where('receiver_id', $receiverId)
                ->lockForUpdate()
                ->first();

            if ($existing) {
                if ($existing->status === 'pending') {
                    return response()->json(['message' => 'An invite has already been sent to this friend.'], 409);
                }
                // Re-send if previously declined
                DB::table('lobby_invites')->where('id', $existing->id)->update([
                    'status' => 'pending',
                    'updated_at' => now(),
                ]);
                $inviteId = (int) $existing->id;
            } else {
                $inviteId = DB::table('lobby_invites')->insertGetId([
                    'game_id' => $id,
                    'sender_id' => $userId,
                    'receiver_id' => $receiverId,
                    'status' => 'pending',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return response()->json([
                'message' => 'Invite sent.',
                'invite' => [
                    'id' => $inviteId,
                    'game_id' => $id,
                    'receiver_id' => $receiverId,
                    'receiver_username' => $receiver->username,
                    'status' => 'pending',
                ],
            ], 201);
        });
    }

    /**
     * POST /api/v1/lobbies/{inviteId}/accept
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
                    'status' => 'rejected',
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
                   'status' => 'rejected',
                   'updated_at' => now(),
               ]);
           return response()->json(['message' => 'Invite rejected.']);
        });
    }
}
