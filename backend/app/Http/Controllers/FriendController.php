<?php

namespace App\Http\Controllers;

use App\Models\Friend;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class FriendController extends Controller
{
    /**
     * GET /api/v1/friends
     * get accepted friend requests from either direction
     */
    public function index(Request $request): JsonResponse{
        $userId = $this->getAuthenticatedUserId($request);
        $friendships = Friend::userRequests($userId)
            ->where('status', 'accepted')
            ->with(['sender:id,username', 'receiver:id,username'])
            ->get();

        $friends = collect();
        foreach ($friendships as $friendship) {
            if ($friendship->sender_id === $userId){
                $friend = $friendship->receiver;
            }else{
                $friend = $friendship->sender;
            }
            if ($friend !== null){
                $friends->push([
                    'id' => $friend->id,
                    'username' => $friend->username,
                ]);
            }
        }
        $friends = $friends
            ->unique('id')
            ->sortBy('username')
            ->values();

        return response()->json([
            'friends' => $friends,
        ]);
    }

    /**
     * GET /api/v1/friend_requests
     * get incoming and outgoing pending requests depending on the auth_token/cookie
     */
    public function requests(Request $request): JsonResponse{
        $userId = $this->getAuthenticatedUserId($request);

        $pending = Friend::userRequests($userId)
            ->where('status','pending')
            ->with(['sender:id,username', 'receiver:id,username'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $incoming = $pending->where('receiver_id', $userId)->values();
        $outgoing = $pending->where('sender_id', $userId)->values();

        return response()->json([
            'incoming' => $incoming,
            'outgoing' => $outgoing,
        ]);

    }

    /**
     * POST /api/v1/friend_requests
     * send a request using either username or receiver id
     */
    public function store(Request $request): JsonResponse{
        $data = $request->validate([
            'receiver_id' => 'required_without:username|prohibits:username|integer|exists:users,id',
            'username' => 'required_without:receiver_id|prohibits:receiver_id|string|max:50|exists:users,username',
        ]);

        $userId = $this->getAuthenticatedUserId($request);

        if(isset($data['receiver_id'])){
            $receiver = User::findOrFail((int) $data['receiver_id']);
        }else{
            $receiver = User::where('username', $data['username'])->firstOrFail();
        }

        $receiverId = (int) $receiver->id;

        if($userId === $receiverId){
            abort(422, 'You cannot send a friend request to yourself');
        }
        return DB::transaction(function () use ($userId, $receiverId){
            $this->lockUsers($userId, $receiverId);

            //check requests sent by current user
            $outgoing = Friend::where('sender_id', $userId)
                ->where('receiver_id', $receiverId)
                ->lockForUpdate()
                ->first();

            //check requests received from other user
            $incoming = Friend::where('sender_id', $receiverId)
                ->where('receiver_id', $userId)
                ->lockForUpdate()
                ->first();

            if(($outgoing !== null && $outgoing->status === 'accepted') || ($incoming !== null && $incoming->status === 'accepted')){
                abort(409, 'You are already friends with this user');
            }

            if($incoming !== null && $incoming->status === 'accepted'){
                abort(409, 'You are already friends with this user');
            }

            if($outgoing !== null && $outgoing->status === 'pending'){
                abort(409, 'You have already sent a friend request to this user');
            }

            if($incoming !== null && $incoming->status === 'pending'){
                abort(409, 'This user has already sent you a friend request');
            }

            // Delete rejected stale requests
            if($incoming !== null && $incoming->status === 'rejected'){
                $incoming->delete();
            }

            //reuse only an outgoing rejected request
            if ($outgoing === null){
                $friendRequest = new Friend([
                    'sender_id' => $userId,
                    'receiver_id' => $receiverId,
                ]);
            }else{
                $friendRequest = $outgoing;
            }

            $friendRequest->status = 'pending';
            $friendRequest->created_at = now();
            $friendRequest->save();

            return response()->json([
                'message' => 'Friend request sent',
                'request' => $this->withUsers($friendRequest),
                ],201);
        }, 3);
    }

    /**
     * POST /api/v1/friend_requests/{requestId}/accept
     * Accept incoming pending friend request
     */
    public function accept(Request $request, int $requestId): JsonResponse{
        $userId = $this->getAuthenticatedUserId($request);

        return DB::transaction(function () use ($userId, $requestId){
            $friendRequest = Friend::where('id', $requestId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($friendRequest === null){
                abort(404, 'Friend request not found');
            }

            if($friendRequest->receiver_id !== $userId){
                abort(403, 'You can only accept friend requests sent to you');
            }

            if($friendRequest->status !== 'pending'){
                abort(409, 'This friend request is not pending');
            }

            $friendRequest->status = 'accepted';
            $friendRequest->save();

            return response()->json([
                'message' => 'Friend request accepted',
                'request' => $this->withUsers($friendRequest),
            ]);
        }, 3);
    }

    /**
     * POST /api/v1/friend_requests/{requestId}/reject
     * Reject incoming pending friend request
     */
    public function reject(Request $request, int $requestId): JsonResponse{
        $userId = $this->getAuthenticatedUserId($request);

        return DB::transaction(function () use ($userId, $requestId){
            $friendRequest = Friend::where('id', $requestId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($friendRequest === null){
                abort(404, 'Friend request not found');
            }

            if($friendRequest->receiver_id !== $userId){
                abort(403, 'You can only reject friend requests sent to you');
            }

            if($friendRequest->status !== 'pending'){
                abort(409, 'This friend request is not pending');
            }

            $friendRequest->status = 'rejected';
            $friendRequest->save();

            return response()->json([
                'message' => 'Friend request rejected',
            ]);
        }, 3);
    }

    /**
     * DELETE /api/v1/friend_requests/{id}
     * Cancel an outgoing pending friend request
     */
    public function cancel(Request $request, int $requestId): JsonResponse{
        $userId = $this->getAuthenticatedUserId($request);

        return DB::transaction(function () use ($userId, $requestId){
            $friendRequest = Friend::where('id', $requestId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($friendRequest === null){
                abort(404, 'Friend request not found');
            }

            if($friendRequest->sender_id !== $userId){
                abort(403, 'You can only cancel friend requests sent by you');
            }

            if($friendRequest->status !== 'pending'){
                abort(409, 'This friend request is not pending');
            }

            $friendRequest->delete();

            return response()->json([
                'message' => 'Friend request canceled',
            ]);
        }, 3);
    }

    /**
     * DELETE /api/v1/friends/{friendUserId}
     * Unfriend a user (deletes accepted row)
     */
    public function destroy(Request $request, int $requestId): JsonResponse{
        $userId = $this->getAuthenticatedUserId($request);

        return DB::transaction(function () use ($userId, $requestId){
            $this->lockUsers($userId, $requestId);

            $friendRequest = Friend::betweenUsers($userId, $requestId)
                ->where('status', 'accepted')
                ->delete();

            if ($friendRequest === null){
                abort(404, 'Friend request not found');
            }

            return response()->json([
                'message' => 'Friend request deleted',
            ]);
        }, 3);

    }


    //get the authenticated user id
    private function getAuthenticatedUserId(Request $request): int
    {
        $user = $request->user();

        if ($user === null) {
            abort(401, 'Login is required');
        }

        return (int) $user->getAuthIdentifier();
    }


    //lock both users in the same order
    private function lockUsers(int $firstId, int $secondId): void
    {
        $ids = array_unique([$firstId, $secondId]);
        sort($ids, SORT_NUMERIC);

        foreach ($ids as $id) {
            User::whereKey($id)->lockForUpdate()->firstOrFail(['id']);
        }
    }

    //include sender and receiver information
    private function withUsers(Friend $friendRequest): Friend
    {
        return $friendRequest->load([
            'sender:id,username',
            'receiver:id,username',
        ]);
    }
}
