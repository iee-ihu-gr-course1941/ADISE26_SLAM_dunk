<?php

namespace App\Http\Controllers;

class LobbyInviteController extends Controller
{
    /**
     * GET /api/v1/lobby-invites
     * List incoming pending invites for waiting PvP lobbies
     */
    public function index(){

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
