const GET_ALL_FRIENDS_ENDPOINT = "/api/v1/friends";
const GET_ALL_FRIEND_REQUESTS_ENDPOINT = "/api/v1/friend-requests";
const SEND_FRIEND_REQUEST_ENDPOINT = "/api/v1/friend-requests";

let requestlist;
let friendslist;
export function initFriendslist(){
  friendslist = document.getElementById("friends-list-ul");
  if(!friendslist){
    return;
  }
  getAllFriends();
  getAllFriendRequests();
}

//Fetcharei olous tous filous tou xrhsth kai dhmiourgei mia list me ta profile kai koumpia gia remove
function getAllFriends(){
  $.ajax({
    url: GET_ALL_FRIENDS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createFriendsList,
    error: show_error_message
  });
}

//Fetcharei ola ta requests pros kai apo to xrhsth kai dhmiourgei mia list
//Tha do pou tha thn balo thn list
function getAllFriendRequests(){
  $.ajax({
    url: GET_ALL_FRIEND_REQUESTS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createRequestList,
    error: show_error_message
  });
}

//Stelnei friend request me bash to id h to username tou allou ta opoia ta pername os parametro
//Kanoume neo object gia auth thn douleia me ta stoixeia
function sendFriendRequest(username,id){
  let data = {username:username,id:id}
  $.ajax({
    url: SEND_FRIEND_REQUEST_ENDPOINT,
    accepts: "application/json",
    method: 'POST',
    data: data,
    credentials: 'include',
    error: show_error_message
  });
}

//Apodoxh request apo thn selida ton request meso koumpiou accept pou tha einai mesa sto request kato apo to onoma tou xrhsth pou to esteile
function acceptFriendRequest(requestId){
  $.ajax({
    url: `/api/v1/friend_requests/${requestId}/accept`,
    accepts: "application/json",
    method: 'POST',
    credentials: 'include',
    error: show_error_message
  });
}

//Apodoxh request apo thn selida ton request meso koumpiou accept pou tha einai mesa sto request kato apo to onoma tou xrhsth pou to esteile
function rejectFriendRequest(requestId){
  $.ajax({
    url: `/api/v1/friend_requests/${requestId}/reject`,
    accepts: "application/json",
    method: 'POST',
    credentials: 'include',
    error: show_error_message
  });
}

//Function gia na kanoume akurosh enos friend request (gia na mhn fame akuro).
function cancelOutgoingFriendRequest(id){
  $.ajax({
    url: `/api/v1/friend_requests/${id}`,
    accepts: "application/json",
    method: 'DELETE',
    credentials: 'include',
    error: show_error_message
  });
}

//An eisai kakos to patas auto, ti na po
function removeFriend(friendUserId){
  $.ajax({
    url: `/api/v1/friends/${friendUserId}`,
    accepts: "application/json",
    method: 'DELETE',
    credentials: 'include',
    success: getAllFriends,
    error: show_error_message
  });
}

//===============================//
//Logic gia auta apo edo kai kato//

function createFriendsList(data){
  console.log(data.friends);
  friendslist.replaceChildren();
  if(data.length === 0){
    return;
  }
  const createdFriendsList = data.friends.map(function(listItem){
    return createNewFriendsListItem(listItem);
  });
  createdFriendsList.forEach(function(li){
    friendslist.append(li);
  });
}

function createNewFriendsListItem(item){
  const friendBox = document.createElement("li");
  const friendUsername = document.createElement("div");
  friendUsername.textContent = item.username;
  const buttonsRow = document.createElement("div");
  const inviteButton = document.createElement("button");
  inviteButton.textContent = "Invite";
  const removeButton = document.createElement("button");
  removeButton.textContent = "Remove";
  removeButton.addEventListener("click",() => removeFriend(item.id));
  buttonsRow.append(inviteButton,removeButton);
  friendBox.append(friendUsername,buttonsRow);
  return friendBox;
}

function createRequestList(data){
  if(requestlist.length === 0){
    return;
  }
}

function show_error_message(){

}

initFriendslist();