# Onitama Game 
Browser-based multiplayer implementation of **Onitama**
# How to play
- Step 1: Download the vpn config from this link https://1941.iee.ihu.gr/site/index.php?p=InstructionsCloud2026 (This is a different config from the old one, make sure you download it or else this will not work)
- Step 2: Download openVPN (if you have it already skip this part) from here https://openvpn.net/client/
- Step 3: Place the config file you downloaded in the vpn config files, it should be visible in your desktop as "users-new2026"
- Step 4: Once Loged in the vpn go to this url: Play at: http://10.100.98.151/
- Step 5: Enjoy :)
---
# Features
- **Game Modes:** Player vs Player (PvP) and Player vs Computer (PvC)
- **Lobby System:** Create, join, and manage game lobbies for PvP matches
- **Real-time Gameplay:** Interactive game board with piece movement and piece capture animations
- **Friend System:** Send, accept/reject, and manage friend requests
- **Leaderboard:** Track player rankings based on ELO, wins and losses
- **Authentication:** Secure login via login.iee OAuth2 platform
- **3D Gameplay:** 3D textures, shaders, and models deliver a richer, more immersive experience.
---
## Created By:
- Athanasiadis Sotirios
- Vourvoutsiotis Eleftherios
- Karagiannhs Alexios
- Tsiamh Maria

---
# 🛠️ Tech Stack

- **Backend**
  - ![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white) **PHP 8**
  - ![Laravel](https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white) **Laravel**
  - ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white) **MySQL**

- **Frontend**
  - ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) **JavaScript**
  - ![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white) **Three.js**
  - ![jQuery](https://img.shields.io/badge/jQuery-0769AD?style=for-the-badge&logo=jquery&logoColor=white) **AJAX / jQuery**

- **Authentication**
  - ![OAuth2](https://img.shields.io/badge/OAuth2-3C3C3D?style=for-the-badge&logo=auth0&logoColor=white) **Token-based authentication** (via OAuth2 at apps)

---
# API Endpoints
Endpoints marked with **Auth: Yes** require a valid 'api_token' cookie.

| Category | Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Leaderboard** | `GET` | `/api/v1/leaderboard` | No | Fetch player rankings sorted by ELO, wins, losses, and draws. |
| **Auth** | `GET` / `POST` | `/api/v1/apps-login` | No | Redirect the user to the IEE OAuth2 authorization endpoint. |
| **Auth** | `GET` | `/api/v1/apps-callback` | No | Handle the IEE OAuth2 callback, create/update the user, and issue the session cookie. |
| **Auth** | `POST` | `/api/v1/dev-login` | No | Authenticate or create a local test account and issue an `api_token` cookie. |
| **Auth** | `POST` | `/api/v1/logout` | Yes | Invalidate the current session token and clear the authentication cookie. |
| **Profile** | `GET` | `/api/v1/profile` | Yes | Retrieve the currently authenticated user's profile details. |
| **Lobbies** | `GET` | `/api/v1/lobbies` | Yes | List all open (`waiting`) PvP game lobbies available to join. |
| **Lobbies** | `POST` | `/api/v1/lobbies` | Yes | Create a new PvP or PvC game lobby. |
| **Lobbies** | `POST` | `/api/v1/lobbies/{id}/join` | Yes | Join an existing open PvP lobby as Player 2. |
| **Lobbies** | `DELETE` | `/api/v1/lobbies` | Yes | Cancel and delete the authenticated user's current `waiting` lobby. |
| **Game** | `GET` | `/api/v1/game` | Yes | Fetch the active (or most recently finished) game state, pieces, cards, and legal moves. |
| **Game** | `POST` | `/api/v1/game/start` | Yes | Start a `waiting` lobby (Player 1 only), deal cards, initialize pieces, and start the turn timer. |
| **Game** | `POST` | `/api/v1/game/move` | Yes | Submit a piece movement (or pass turn if `pass: true` and no legal moves exist). |
| **Game** | `POST` | `/api/v1/game/forfeit` | Yes | Forfeit the current `in_progress` match, immediately awarding the win to the opponent. |
| **Friends** | `GET` | `/api/v1/friends` | Yes | List accepted friends sorted by live presence (`in_game`, `in_lobby`, `online`, `offline`). |
| **Friends** | `DELETE` | `/api/v1/friends/{id}` | Yes | Remove an accepted friend from the authenticated user's friend list. |
| **Friend Requests** | `GET` | `/api/v1/friend-requests` | Yes | Retrieve incoming and outgoing `pending` friend requests. |
| **Friend Requests** | `POST` | `/api/v1/friend-requests` | Yes | Send a new friend request by `username` or `receiver_id`. |
| **Friend Requests** | `POST` | `/api/v1/friend-requests/{requestId}/accept` | Yes | Accept an incoming `pending` friend request. |
| **Friend Requests** | `POST` | `/api/v1/friend-requests/{requestId}/reject` | Yes | Reject an incoming `pending` friend request. |
| **Friend Requests** | `DELETE` | `/api/v1/friend-requests/{requestId}` | Yes | Cancel an outgoing `pending` friend request sent by the authenticated user. |
