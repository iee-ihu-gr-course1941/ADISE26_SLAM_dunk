import { playClickSound } from "./clickSound.js"; //click sound effect
const GET_ALL_FRIENDS_ENDPOINT = "/api/v1/friends";
const GET_ALL_FRIEND_REQUESTS_ENDPOINT = "/api/v1/friend-requests";
const SEND_FRIEND_REQUEST_ENDPOINT = "/api/v1/friend-requests";

let requestlist;
let outgoingRequestList;
let friendslist;
let sendFriendRequestButton;
let usernameInput;
let idInput;
let timer;
export function initFriendslist(){
  friendslist = document.getElementById("friends-list-ul");
  requestlist = document.getElementById("request-list-ul");
  sendFriendRequestButton = document.getElementById("send-friend-request");
  outgoingRequestList = document.getElementById("out-request-list-ul");
  usernameInput = document.getElementById("username-input");
  idInput = document.getElementById("id-input");
  if(!friendslist){
    return;
  }
  sendFriendRequestButton.addEventListener("click",handleFriendRequest);
  timer = null;
  updateStateHandler();
}

//Fetcharei olous tous filous tou xrhsth kai dhmiourgei mia list me ta profile kai koumpia gia remove

function updateStateHandler(){
  $.ajax({
    url: GET_ALL_FRIENDS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createFriendsList,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });

  $.ajax({
    url: GET_ALL_FRIEND_REQUESTS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createRequestLists,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

//Fetcharei ola ta requests pros kai apo to xrhsth kai dhmiourgei mia list
//Tha do pou tha thn balo thn list
function getAllFriends(){
  $.ajax({
    url: GET_ALL_FRIENDS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createFriendsList,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

function getAllFriendRequests(){
  $.ajax({
    url: GET_ALL_FRIEND_REQUESTS_ENDPOINT,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createRequestLists,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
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
    success: getAllFriendRequests,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

//Apodoxh request apo thn selida ton request meso koumpiou accept pou tha einai mesa sto request kato apo to onoma tou xrhsth pou to esteile
function acceptFriendRequest(requestId){
  $.ajax({
    url: `/api/v1/friend-requests/${requestId}/accept`,
    accepts: "application/json",
    method: 'POST',
    credentials: 'include',
    success: getAllFriendRequests,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

//Apodoxh request apo thn selida ton request meso koumpiou accept pou tha einai mesa sto request kato apo to onoma tou xrhsth pou to esteile
function rejectFriendRequest(requestId){
  $.ajax({
    url: `/api/v1/friend-requests/${requestId}/reject`,
    accepts: "application/json",
    method: 'POST',
    credentials: 'include',
    success: getAllFriendRequests,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

//Function gia na kanoume akurosh enos friend request (gia na mhn fame akuro).
function cancelOutgoingFriendRequest(id){
  $.ajax({
    url: `/api/v1/friend-requests/${id}`,
    accepts: "application/json",
    method: 'DELETE',
    credentials: 'include',
    success: getAllFriendRequests,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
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
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

function sendInvite(id){
  $.ajax({
    url: `/api/v1/lobbies/${id}/invite`,
    accepts: "application/json",
    method: 'POST',
    credentials: 'include',
    success: getAllFriends,
    error: show_error_message,
    complete: schedule_friends_and_requests_update
  });
}

function createRequestLists(data){
  createOutgoingRequestList(data);
  createIncomingRequestList(data);
}

//===============================//
//Logic gia auta apo edo kai kato//
//==============================//
//Ola douleuoun apla thelei jexoristes listes gia ta outgoing kai incoming//
//mono to cancel den dokimasa akoma//

function createFriendsList(data){
  console.log(data.friends);
  friendslist.replaceChildren();
  if(data.friends.length === 0){
    const message = showMessage("You have no friends");
    friendslist.append(message);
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
  friendInfo.classList.add("friendInfo");
  const buttonsRow = document.createElement("div");
  const inviteButton = document.createElement("button");
  const inviteIcon = document.createElement("img");
  inviteIcon.src = "/css/images/send.png";
  inviteButton.textContent = "Invite";
  inviteButton.classList.add("invite-button");
  inviteButton.append(inviteIcon);
  const removeButton = document.createElement("button");
  removeButton.textContent = "Remove";
  removeButton.classList.add("remove-button");
  const removeIcon = document.createElement("img");
  removeIcon.src = "/css/images/trashcan.png";
  removeIcon.classList.add("remove-friend-icon");
  removeButton.append(removeIcon);
  removeButton.addEventListener("click",() => removeFriend(item.id));
  inviteButton.addEventListener("click",() => sendInvite(item.id));
  inviteButton.addEventListener("click", playClickSound); //click sound effect στα κουμπια Invite/Remove
  removeButton.addEventListener("click", playClickSound); 
  buttonsRow.append(inviteButton,removeButton);
  friendBox.append(friendInfo,buttonsRow);
  return friendBox;
}

function createIncomingRequestList(data){
  console.log(data.incoming);
  requestlist.replaceChildren();
  if(data.incoming.length === 0){
    const message = showMessage("You have no incoming requests");
    requestlist.append(message);
    return;
  }
  const createdRequestList = data.incoming.map(function(listItem){
    return createNewIncomingRequestListItem(listItem);
  });
  createdRequestList.forEach(function(li){
    requestlist.append(li);
  });
}

function createOutgoingRequestList(data){
  console.log(data.outgoing);
  outgoingRequestList.replaceChildren();
  if(data.outgoing.length === 0){
    const message = showMessage("You have no outgoing requests");
    outgoingRequestList.append(message);
    return;
  }
  const createdRequestList = data.outgoing.map(function(listItem){
    return createNewOutgoingRequestListItem(listItem);
  });
  createdRequestList.forEach(function(li){
    outgoingRequestList.append(li);
  });
}

function createNewOutgoingRequestListItem(item){
  const requestBox = document.createElement("li");
  const requestInfo = document.createElement("div");
  requestInfo.classList.add("requestInfo");
  const requestUsername = document.createElement("div");
  const requestStatus = document.createElement("div");
  const requestLastActive = document.createElement("div");
  requestStatus.textContent = item.status;
  requestUsername.textContent = "To: " + item.receiver.username;
  const requestProfileImage = document.createElement("img");
  requestProfileImage.src = "/css/images/profile.png";
  requestProfileImage.classList.add("profile-image");
  requestUsername.append(requestProfileImage);
  let date = item.receiver.last_active.slice(0,10);
  requestLastActive.textContent = "Last Active: " + date;
  requestInfo.append(requestUsername,requestStatus,requestLastActive);
  const buttonsRow = document.createElement("div");
  const cancelImage = document.createElement("img");
  cancelImage.src = "/css/images/trashcan.png";
  cancelImage.classList.add("cancel-image");
  const cancelButton = document.createElement("button");
  cancelButton.classList.add("cancel-button");
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click",() => cancelOutgoingFriendRequest(item.id));
  cancelButton.addEventListener("click", playClickSound); //click sound effect στο κουμπι cancel
  cancelButton.append(cancelImage);
  buttonsRow.append(cancelButton);
  requestBox.append(requestInfo,buttonsRow);
  return requestBox;
}

function createNewIncomingRequestListItem(item){
  const requestBox = document.createElement("li");
  const requestInfo = document.createElement("div");
  const requestUsername = document.createElement("div");
  const requestStatus = document.createElement("div");
  const requestLastActive = document.createElement("div");
  requestStatus.textContent = item.status;
  requestUsername.textContent = "From: " + item.sender.username;
  const requestProfileImage = document.createElement("img");
  requestProfileImage.src = "/css/images/profile.png";
  requestUsername.append(requestProfileImage);
  let date = item.receiver.last_active.slice(0,10);
  requestLastActive.textContent = "Last Active: " + date;
  requestInfo.append(requestUsername,requestStatus,requestLastActive);
  const buttonsRow = document.createElement("div");
  const acceptButton = document.createElement("button");
  acceptButton.textContent = "Accept";
  const acceptImage = document.createElement("img");
  acceptImage.src = "/css/images/check.png";
  acceptButton.addEventListener("click",() => acceptFriendRequest(item.id));
  acceptButton.classList.add("accept-button");
  acceptButton.append(acceptImage);
  const declineButton = document.createElement("button");
  declineButton.textContent = "Decline";
  declineButton.classList.add("decline-button");
  const declineImage = document.createElement("img");
  declineImage.src = "/css/images/decline.png";
  declineButton.append(declineImage);
  declineButton.addEventListener("click",() => rejectFriendRequest(item.id));
  acceptButton.addEventListener("click", playClickSound); //click sound effect στα κουμπια Accept/Decline
  declineButton.addEventListener("click", playClickSound);
  buttonsRow.append(acceptButton,declineButton);
  requestBox.append(requestInfo,buttonsRow);
  return requestBox;
}

function handleFriendRequest(){
  let username = usernameInput.value;
  let id = idInput.value; 
  sendFriendRequest(username,id);
  clearInputs(usernameInput,idInput);
}

function clearInputs(usernameInput,idInput){
  usernameInput.value = "";
  idInput.value = "";
}

function showMessage(message){
  const messageDiv = document.createElement("div");
  messageDiv.textContent = message;
  return messageDiv
}

function schedule_friends_and_requests_update(){
  clearTimeout(timer);
  timer = setTimeout(updateStateHandler,doIhavePending() ? 2000 : 15000);
}

function doIhavePending(){
  return Array.from(requestlist.children).some(element => element.textContent.includes('pending'));
}

function show_error_message(){

}

initFriendslist();