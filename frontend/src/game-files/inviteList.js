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

function sendInvite(id,username,userId){
  let data = {username:username,id:userId};
  $.ajax({
    url: `/api/v1/lobbies/${id}/invite`,
    accepts: "application/json",
    method: 'POST',
    data:data,
    credentials: 'include',
    success: createFriendsList,
    error: show_error_message,
  });
}

function createNewFriendsListItem(item){
    const friendBox = document.createElement("li");
    const friendInfo = document.createElement("div");
    friendInfo.classList.add("friendInfo");
    const friendUsername = document.createElement("div");
    const friendIcon = document.createElement("img");
    friendIcon.src = "/css/images/profile.png";
    friendUsername.textContent = item.username;
    friendUsername.append(friendIcon);
    friendUsername.classList.add("friendUsername");
    const friendLobby = document.createElement("div");
    friendLobby.textContent = item.lobby_id === null ? "No Lobby" : item.lobby_id;
    const friendActivity = document.createElement("div");
    friendActivity.textContent = item.presence;
    friendInfo.append(friendUsername,friendLobby,friendActivity);
    const buttonsRow = document.createElement("div");
    const inviteButton = document.createElement("button");
    inviteButton.textContent = "Invite";
    inviteButton.classList.add("create-button");
    const inviteIcon = document.createElement("img");
    inviteIcon.src = "/css/images/send.png";
    inviteIcon.classList.add("remove-friend-icon");
    inviteButton.append(inviteIcon);
    inviteButton.addEventListener("click",() => sendInvite(options.gameId,item.username,item.id));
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
    options = Object.assign({},{title: "", cancelText: "", gameId: "", gameMode: "", onCancel: function(){}}, options);
    getFriendsList();
    const inviteListWindow = document.createElement("div");
    inviteListWindow.className = "inviteList";

    const cpuGameText = document.createElement("span");
    cpuGameText.textContent = "Cannot invite anyone in a cpu game";
    cpuGameText.classList.add("cpuGameText");

    const closeButton = document.createElement("button");
    closeButton.className = "back-to-lobbies-button";
    closeButton.textContent = "Close";

    if(options.gameMode === "pvp"){
      inviteListWindow.append(friendsList,closeButton);
    }
    else{
      inviteListWindow.append(cpuGameText,closeButton);
    }

    document.body.appendChild(inviteListWindow);

    const confirmEl = document.querySelector(".inviteList");

    confirmEl.addEventListener("click", (event) => {
            if (event.target === confirmEl) {
                this._close(confirmEl);
            }
      });

      closeButton.addEventListener("click",() =>{
          options.onCancel();
          this._close(confirmEl);
      });
  },
  _close(confirmEl) {
          if(confirmEl.parentNode){
            confirmEl.parentNode.removeChild(confirmEl);
          }
        ;
    },
}
export function returnInviteList(){
  return inviteList;
}