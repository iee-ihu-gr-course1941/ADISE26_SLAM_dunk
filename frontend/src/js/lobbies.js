import { playClickSound } from "./clickSound.js"; //click sound effects
import { initFriendslist } from "./friendslist.js";
const GET_LOBBIES_ENDPOINT = "/api/v1/lobbies"; //get all the lobbies //create a new lobby
const DELETE_LOBBY_ENDPOINT = "/api/v1/lobbies"; //delete a lobby you own
const GET_INVITES_ENDPOINT = "/api/v1/lobby-invites" //get the lobby invites of the user

let listOfLobbies;
let listOfLobbyInvites;
let errorTimeout = null;
let errorMessage = null;
let exists;
let backButton;
let timer;
let overlay;
let input;
let cancelButton;
let confirmButton;
let inputError;
let hideTimeout;
let currentMode;
let prevLob;
let nextLob;
let prevInv;
let nextInv;
let lobbyPageNumber=1;
let invitePageNumber=1;
let lobbyText;
let inviteText;
const GAME_MODES = {
  pvc: "pvc",
  pvp: "pvp"
}
window.initializeLobbies = initializeLobbies;

function initializeLobbies(){
  listOfLobbies = $("#list-lobbies");
  listOfLobbyInvites = $("#list-lobbies-invites");
  if(listOfLobbies.length === 0){
    return;
  }
  overlay = document.getElementById("create-lobby-overlay");
  cancelButton = document.getElementById("cancel-create-lobby");
  confirmButton = document.getElementById("confirm-create-lobby");
  confirmButton.addEventListener("click",confirmation); //Confirm button gia koino popup apla analoga me to game mode pou exoume auto tha kalesei thn antistoixh methodo dhmiourgeias game eite PVP eite CPU
  inputError = document.getElementById("input-error");
  prevLob = document.getElementById("prev-page-button");
  nextLob = document.getElementById("next-page-button");
  nextLob.addEventListener("click", handleLobbyPageIncrease);
  prevLob.addEventListener("click", handleLobbyPageDecrease);
  prevInv = document.getElementById("prev-page-button-invites");
  nextInv = document.getElementById("next-page-button-invites");
  nextInv.addEventListener("click",handleInvitePageIncrease);
  prevInv.addEventListener("click",handleInvitePageDecrease);
  inviteText = document.getElementById("invite-page-number");
  lobbyText = document.getElementById("lobby-page-number");
  cancelButton.addEventListener("click",closeLobbyCreation);
  document.body.addEventListener("keydown",handleKeypress);

  //To create lobby button anoigei to popup pernontas mesa to pvp game mode apla san string
  $("#create-lobby-button").click(openPvPLobbyCreation);

  //To cpu lobby button anoigei to popup pernontas mesa to pvc game mode apla san string
  $(".cpugame").click(openCPULobbyCreation);
  $("#delete-lobby-button").click(deleteLobby);
  //εφαρμοζουμε το click sound effect σε ολα τα κουμπια της σελιδας
  $("#create-lobby-button, #delete-lobby-button, .cpugame, .findlobby, #cancel-create-lobby, #confirm-create-lobby, #prev-page-button, #next-page-button, #send-friend-request").click(playClickSound);
  backButton = document.getElementById("back");
  timer = null;
  initFriendslist();
  updateState(lobbyPageNumber,invitePageNumber);
  console.log(lobbyPageNumber);
}

function handleLobbyPageIncrease(){
  lobbyPageNumber = lobbyPageNumber + 1;
  getLobbies(lobbyPageNumber);
}

function handleLobbyPageDecrease(){
  lobbyPageNumber = lobbyPageNumber - 1;
  getLobbies(lobbyPageNumber);
}

function handleInvitePageIncrease(){
  invitePageNumber = invitePageNumber + 1;
  getAllMyLobbyInvites(invitePageNumber);
}

function handleInvitePageDecrease(){
  invitePageNumber = invitePageNumber - 1;
  getAllMyLobbyInvites(invitePageNumber);
}

//Anoigei to lobby popup me pvp sto currentmode perasmeno
function openPvPLobbyCreation(){
  openLobbyCreation(GAME_MODES.pvp);
}

//Anoigei to lobby popup me pvc sto currentmode perasmeno
function openCPULobbyCreation(){
  openLobbyCreation(GAME_MODES.pvc);
}

//Anoigei to lobby popup me to mode pou perasame analoga me to koumpi pou pathsame
function openLobbyCreation(mode){
  currentMode = mode;
  overlay.classList.remove("is-hidden");
}

//Kleinei to lobby creation popup
function closeLobbyCreation(){
  overlay.classList.add('is-hidden');
}

//Elegxei pio game mode perasame kai analoga kalei to antistoixo function gia na kanei tous elegxous kai epeita na kalesei to api gia na to dhmiourghsei
function confirmation(){
  if(currentMode === GAME_MODES.pvc){
    handleCPULobbyCreation();
  }
  else{
    handlePvPLobbyCreation();
  }
}

function handleKeypress(event){
  if(event.code === "Escape" && overlay.classList.contains("is-hidden")){
    closeLobbyCreation();
  }
  else if(event.code === "Enter" && !overlay.classList.contains("is-hidden")){
    confirmation();
  }
}

//Dhmiourgei neo pvp lobby
function handlePvPLobbyCreation(){
  input = document.getElementById("turn-seconds-input");
  let inputValue = Number(input.value);
  if(inputValue > 6000 || inputValue < 15){
    showInputError("Invalid input, please try between 15 and 6000");
    return;
  }
  else{
    createLobby(inputValue);
  }
}

//Dhmiourgei neo pvc lobby
function handleCPULobbyCreation(){
  input = document.getElementById("turn-seconds-input");
  let inputValue = Number(input.value);
  if(inputValue > 6000 || inputValue < 15){
    showInputError("Invalid input, please try between 15 and 6000");
    return;
  }
  else{
    createCpuGame(inputValue);
  }
}


//Deixnei error an tuxon dosoume lathos dedomena sto textfield tou lobby creation
function showInputError(message){
  inputError.classList.remove('is-hidden');
  inputError.textContent = message;

  clearTimeout(hideTimeout);

  hideTimeout = setTimeout(() => {
    inputError.classList.add('is-hidden');
  }, 3000);
}

function updateState(lobbiesPage,invitesPage){
   $.ajax({
    url: `${GET_LOBBIES_ENDPOINT}?page=${lobbiesPage}`,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createLobbiesList,
    error: show_error_message,
    complete: scheduleStateUpdate
  });

  $.ajax({
    url: `${GET_INVITES_ENDPOINT}?page=${invitesPage}`,
    method: 'GET',
    accepts: "application/json",
    credentials: 'include',
    success: createInvitesList,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}

function getLobbies(lobbiesPage){
  $.ajax({
    url: `${GET_LOBBIES_ENDPOINT}?page=${lobbiesPage}`,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: createLobbiesList,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}

function createLobby(input){
  let data = {turn_duration_seconds:input};
  $.ajax({
    url: GET_LOBBIES_ENDPOINT,
    method: 'POST',
    accepts: "application/json",
    "Content-Type": "application/json",
    data: data,
    credentials: 'include',
    success: navigateToGame,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}

//ιδια λογικη με την createLobby αλλα στελνουμε και mode pvc για να μπορει να παιξει σαν player 2 ο CPU
function createCpuGame(input){
  let data = {turn_duration_seconds:input, mode:GAME_MODES.pvc};
  $.ajax({
    url: GET_LOBBIES_ENDPOINT,
    method: 'POST',
    accepts: "application/json",
    "Content-Type": "application/json",
    data: data,
    credentials: 'include',
    success: navigateToGame,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}

function navigateToGame(){
  window.location.href = "/game";
}

function deleteLobby(){
  $.ajax({
    url: DELETE_LOBBY_ENDPOINT,
    method: 'DELETE',
    accepts: "application/json",
    credentials: 'include',
    success: getLobbies,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}

function getAllMyLobbyInvites(invitesPage){
  $.ajax({
    url: `${GET_INVITES_ENDPOINT}?page=${invitesPage}`,
    method: 'GET',
    accepts: "application/json",
    credentials: 'include',
    success: createInvitesList,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}

function acceptInvite(inviteId){
  $.ajax({
    url: `/api/v1/lobby-invites/${inviteId}/accept`,
    method: 'POST',
    accepts: "application/json",
    "Content-Type": "application/json",
    credentials: 'include',
    success: navigateToGame,
    error: show_error_message,
  });
}

function declineInvite(inviteId){
  $.ajax({
    url: `/api/v1/lobby-invites/${inviteId}/decline`,
    method: 'POST',
    accepts: "application/json",
    "Content-Type": "application/json",
    credentials: 'include',
    success: getAllMyLobbyInvites,
    error: show_error_message,
    complete: scheduleStateUpdate
  });
}



function show_error_message(data){
  if(errorTimeout !==null){
    //An to timeoute den einai null, svise to timeout
    clearTimeout(errorTimeout);
  }
  //An uparxei to error message div mesa sto DOM
  if(exists){
      exists = false;
      errorMessage.remove();
      //Svisto kai bale to exists false, dhladh oti pleon den uparxei
  }
  
  errorMessage = document.createElement("div");
  exists = true;//metablhth gia na doume an uparxei to errormessage div mesa sto DOM
  //profanos otan to dhmiourgoume to thetoume iso me true
  if(data.status === 409){
    errorMessage.textContent = "You already have an active or waiting game";
  }
  else if(data.status === 404){
    errorMessage.textContent = "No waiting lobby found to cancel"
  }
  else{
    var x = data.responseJSON;
    errorMessage.textContent = x.message;
  }
  errorMessage.classList.add("error-message");
  listOfLobbies.append(errorMessage);
  //Setaroume 2 deuterolepta timer event oste na kanoume remove to error message
  errorTimeout = setTimeout(() => {
    errorMessage.remove();
    errorTimeout = null;
  }, 2000);
}

//AJAX function gia na kanei kapoios join to lobby me bash to id tou lobby pou pathsame
function joinLobby(id){
  $.ajax({
    url: `/api/v1/lobbies/${id}/join`,
    method: 'POST',
    accepts: "application/json",
    credentials: 'include',
    success: navigateToGame,
    error: show_error_message
  });
}

function createLobbiesList(data){
  listOfLobbies.empty();
  updateLobbyPages(data);
  if(data.data.length === 0){
    show_message("No Lobbies to join!");
    return;
  }
  let elements = data.data.map(function (lobby){
    return createLobbyListElement(lobby);
  });
  listOfLobbies.append(elements);
}


function createInvitesList(data){
  listOfLobbyInvites.empty();
  updateInvitePages(data.invites);
  if(data.invites.data.length === 0){
    show_message_invites("No invites to join!");
    return;
  }
  let elements = data.invites.data.map(function (invite){
    return createInviteElements(invite);
  });
  listOfLobbyInvites.append(elements);
}

function updateLobbyPages(data){
  lobbyText.textContent=`${data.current_page}/${data.last_page}`;
  if(data.prev_page_url===null){
    prevLob.disabled = true;
  }
  if(data.next_page_url===null){
    nextLob.disabled = true;
  }
}

function updateInvitePages(data){
  inviteText.textContent=`${data.current_page}/${data.last_page}`;
  if(data.prev_page_url===null){
    prevInv.disabled = true;
  }
  if(data.next_page_url===null){
    nextInv.disabled = true;
  }
}


function createInviteElements(invite){
  let inviteBox = document.createElement("div");
  inviteBox.classList.add("lobby-box");

  let inviteInfo = document.createElement("div");
  inviteInfo.classList.add("lobby-info");

  let inviteUsername = document.createElement("span");
  inviteUsername.textContent = "Host: "+invite.sender_username;
  inviteUsername.classList.add("lobby-host");

  let inviteCreationTime = document.createElement("span");
  inviteCreationTime.textContent = invite.created_at;
  inviteCreationTime.classList.add("lobby-time-created");


  let inviteId = document.createElement("span");
  inviteId.textContent = "id: "+invite.id;
  inviteId.classList.add("lobby-id");

  let inviteTurnDurationSeconds = document.createElement("span");
  inviteTurnDurationSeconds.textContent = "Turn time: "+invite.turn_duration_seconds + "s";
  inviteTurnDurationSeconds.classList.add("lobby-duration");

  let acceptLobbyButton = document.createElement("button");
  acceptLobbyButton.textContent = "Accept";
  acceptLobbyButton.classList.add("accept-button");

  let declineLobbyButton = document.createElement("button");
  declineLobbyButton.textContent = "Decline";
  declineLobbyButton.classList.add("decline-button");
  //Mexri edo einai apla h dhmiourgeia ton divs
  acceptLobbyButton.addEventListener("click", () => acceptInvite(invite.id));
  acceptLobbyButton.addEventListener("click", playClickSound); //click sound effect στο Join

  declineLobbyButton.addEventListener("click", () => declineInvite(invite.id));
  declineLobbyButton.addEventListener("click", playClickSound);
   //function sto join lobby
   //meso jquery

  inviteInfo.append(inviteUsername,inviteTurnDurationSeconds,inviteId,inviteCreationTime,acceptLobbyButton,declineLobbyButton);
  inviteBox.append(inviteInfo);

  return inviteBox;
}

function createLobbyListElement(lobby){
  let lobbyBox = document.createElement("div");
  lobbyBox.classList.add("lobby-box");

  let lobbyInfo = document.createElement("div");
  lobbyInfo.classList.add("lobby-info");

  let lobbyHostName = document.createElement("span");
  lobbyHostName.textContent = "Host: "+lobby.player1_username;
  lobbyHostName.classList.add("lobby-host");

  let lobbyCreationTime = document.createElement("span");
  lobbyCreationTime.textContent = lobby.created_at;
  lobbyCreationTime.classList.add("lobby-time-created");


  let lobbyId = document.createElement("span");
  lobbyId.textContent = "id: "+lobby.id;
  lobbyId.classList.add("lobby-id");

  let lobbyTurnDurationSeconds = document.createElement("span");
  lobbyTurnDurationSeconds.textContent = "Turn time: "+lobby.turn_duration_seconds + "s";
  lobbyTurnDurationSeconds.classList.add("lobby-duration");

  let joinLobbyButton = document.createElement("button");
  joinLobbyButton.textContent = "Join";
  joinLobbyButton.classList.add("join-lobby-button");
  //Mexri edo einai apla h dhmiourgeia ton divs
  joinLobbyButton.addEventListener("click", () => joinLobby(lobby.id));
  joinLobbyButton.addEventListener("click", playClickSound); //click sound effect στο Join
   //function sto join lobby
   //meso jquery

  lobbyInfo.append(lobbyHostName,lobbyTurnDurationSeconds,lobbyId,lobbyCreationTime,joinLobbyButton);
  lobbyBox.append(lobbyInfo);

  return lobbyBox;
}

function scheduleStateUpdate(){
  clearTimeout(timer);
  timer = setTimeout(() => updateState(lobbyPageNumber,invitePageNumber),newLobbies() ? 10000 : 15000);
}

function newLobbies(){
  return listOfLobbies.children().toArray().some(element => element.textContent.includes('id'));
}

function show_message(message){
  listOfLobbies.empty();
  let noLobbiesMessage = document.createElement("div");
  noLobbiesMessage.textContent = message;
  noLobbiesMessage.classList.add("no-lobbies");
  listOfLobbies.append(noLobbiesMessage);
}

function show_message_invites(message){
  listOfLobbyInvites.empty();
  let noInvitesMessage = document.createElement("div");
  noInvitesMessage.textContent = message;
  noInvitesMessage.classList.add("no-lobbies");
  listOfLobbyInvites.append(noInvitesMessage);
}

initializeLobbies();
