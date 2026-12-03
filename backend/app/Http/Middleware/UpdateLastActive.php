<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class UpdateLastActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user !== null) {
            $lastActive = $user->last_active;
            if ($lastActive !== null || now()->diffInSeconds($lastActive) >= 30) {
                DB::table('users')
                    ->where('id', $user->getAuthIdentifier())
                    ->update(['last_active' => now()]);
            }
        }

        return $next($request);
    }
}
