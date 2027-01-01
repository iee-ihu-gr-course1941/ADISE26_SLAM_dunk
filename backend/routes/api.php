<?php

use App\Http\Controllers\FriendController;
use App\Http\Controllers\GameController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\LeaderboardController;
use App\Http\Controllers\LobbyController;
use App\Http\Controllers\LobbyInviteController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProfileHistoryController;

Route::prefix('v1')->group(function () {

    //Independent Endpoints
    Route::get('/leaderboard', [LeaderboardController::class, 'index']);

    //Auth Endpoints
    Route::match(['get', 'post'], '/apps-login', [AuthController::class, 'redirectToIee']);
    Route::get('/apps-callback', [AuthController::class, 'handleIeeCallback']);
    Route::post('/dev-login', [AuthController::class, 'devLogin']);

    Route::middleware('auth.token')->group(function () {
        //Profile Endpoints
        Route::get('/profile', [AuthController::class, 'profile']);
        Route::get('/profile/history', [ProfileHistoryController::class, 'index']);
        Route::post('/logout', [AuthController::class, 'logout']);

        //Lobby Endpoints
        Route::get('/lobbies', [LobbyController::class, 'index']);
        Route::post('/lobbies', [LobbyController::class, 'store']);
        Route::post('/lobbies/{id}/join', [LobbyController::class, 'join']);
        Route::delete('/lobbies', [LobbyController::class, 'cancel']);

        // Game Endpoints
        Route::get('/game', [GameController::class, 'show']);
        Route::post('/game/start', [GameController::class, 'start']);
        Route::post('/game/move', [GameController::class, 'move']);
        Route::post('/game/forfeit', [GameController::class, 'forfeit']);

        // Friend Endpoints
        Route::get('/friends', [FriendController::class,'index']);
        Route::delete('/friends/{id}', [FriendController::class, 'destroy']); // authenticated user removes other user (id) from friendlist

        // Friend Request Endpoints
        Route::get('/friend-requests', [FriendController::class, 'requests']);
        Route::post('/friend-requests', [FriendController::class, 'store']);
        Route::post('/friend-requests/{requestId}/accept', [FriendController::class, 'accept'])->whereNumber('requestId');
        Route::post('/friend-requests/{requestId}/reject', [FriendController::class, 'reject'])->whereNumber('requestId');
        Route::delete('/friend-requests/{requestId}', [FriendController::class, 'cancel'])->whereNumber('requestId');


        //Lobby Invite Endpoints
        Route::get('/lobby-invites', [LobbyInviteController::class, 'index']);
        Route::post('/lobbies/{id}/invite', [LobbyInviteController::class, 'store']);
        Route::post('/lobby-invites/{inviteId}/accept', [LobbyInviteController::class, 'accept']);
        Route::post('/lobby-invites/{inviteId}/decline', [LobbyInviteController::class, 'decline']);
    });


});
