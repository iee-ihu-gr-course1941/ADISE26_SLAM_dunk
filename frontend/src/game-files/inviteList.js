const GET_FRIENDS_ENDPOINT = "/api/v1/friends"

let friendsList = document.createElement("ul");
friendsList.classList.add("invite-list");

function getFriendsList(){
  $.ajax({
    url: GET_FRIENDS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createFriendsList,
    error: show_error_message,
  });
}

function createFriendsList(data){
  friendsList.replaceChildren();
  if(data.friends.length === 0){
    const message = showMessage("You have no friends");
    friendsList.append(message);
    return;
  }
  const createdFriendsList = data.friends.map(function(listItem){
    return createNewFriendsListItem(listItem);
  });
  createdFriendsList.forEach(function(li){
    friendsList.append(li);
  });
}

function sendInvite(id){
  $.ajax({
    url: `/api/v1/lobbies/${id}/invite`,
    accepts: "application/json",
    method: 'POST',
    credentials: 'include',
    success: createFriendsList,
    error: show_error_message,
  });
}

function createNewFriendsListItem(item){
    const friendBox = document.createElement("li");
    const friendInfo = document.createElement("div");
    friendInfo.classList.add("");
    const friendUsername = document.createElement("div");
    const friendIcon = document.createElement("img");
    friendIcon.src = "/css/images/profile.png";
    friendUsername.textContent = item.username;
    friendUsername.append(friendIcon);
    friendUsername.classList.add("");
    const friendLobby = document.createElement("div");
    friendLobby.textContent = item.lobby_id === null ? "No Lobby" : item.lobby_id;
    const friendActivity = document.createElement("div");
    friendActivity.textContent = item.presence;
    friendInfo.append(friendUsername,friendLobby,friendActivity);
    friendInfo.classList.add("");
    const buttonsRow = document.createElement("div");
    const inviteButton = document.createElement("button");
    inviteButton.textContent = "Invite";
    inviteButton.classList.add("create-button");
    const inviteIcon = document.createElement("img");
    inviteIcon.src = "/css/images/send.png";
    inviteIcon.classList.add("remove-friend-icon");
    inviteButton.append(inviteIcon);
    inviteButton.addEventListener("click",() => sendInvite(options.gameId));
    inviteButton.addEventListener("click", playClickSound);
    buttonsRow.append(inviteButton);
    friendBox.append(friendInfo,buttonsRow);
    return friendBox;
}

function show_error_message(){

}

const inviteList = {
  open(options){
    if(document.querySelector(".invite-list")){
      return;
    }
    options = Object.assign({},{title: "", cancelText: "", gameId: "", onCancel: function(){}}, options);
    const inviteListWindow = document.createElement("div");
    inviteListWindow.className = "inviteList";

    const closeButton = document.createElement("button");
    closeButton.className = "back-to-lobbies-button";
    closeButton.textContent = "Return to Lobbies";

    closeButton.addEventListener("click",_close);

    inviteListWindow.append(friendsList,closeButton);
    document.body.appendChild(inviteListWindow);

    const confirmEl = document.querySelector(".inviteList");
    getFriendsList();
  },
  _close(confirmEl) {
        confirmEl.classList.add("confirm--close");
        confirmEl.addEventListener("animationend", () => {
          if(confirmEl.parentNode){
            confirmEl.parentNode.removeChild(confirmEl);
          }
        });
    },
}
export function returnInviteList(){
  return inviteList;
}