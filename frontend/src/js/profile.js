import { readResponse, showError } from "./login.js";
import { getSfxVolume } from "./settings.js"; //η ενταση των ηχων στα settings
const APPS_USER_PROFILE_ENDPOINT = "/api/v1/profile";
const USER_GAME_HISTORY_ENDPOINT = "api/v1/profile/history";
let me;
let profile;
let wins; // metablhth gia ta wins pou tha paroume apo to response tou server
let losses; // metablhth gia ta losses pou tha paroume apo to response tou server
let elo; // metablhth gia to elo apo to response tou server
let username; // metablhth gia to username tou xrhsth sto apps
let full_name; // metablhth gia to plhrh onoma tou xrhsth sto apps
let iee_id; // metablhth gia to iee_id tou xrhsth sto apps
let win_percentage;
let backButton;
const ROWS_PER_PAGE=8;
let currentPage=1;
let list;
let pageNumber;
let prevButton;
let nextButton;
//EN comments: Variable Declarations
window.initializePlayerProfile = initializePlayerProfile;
const audio = new Audio();
audio.src = "/audios/user-click.mp3";

//EN comments: Init profile function loads the profile components
function initializePlayerProfile() {
  profile = document.getElementById("profile");
  //An den eimaste sthn selida tou profil stamatame
  if(!profile){
    return;
  }
  //tha ta gemiso me ta id ton html elements otan tha einai etoimo to html
  username = document.getElementById("profile-username"); //html id for username text
  wins = document.getElementById("profile-wins"); //html id for wins text
  losses = document.getElementById("profile-losses"); //html id for losses text
  elo = document.getElementById("profile-elo"); //html id for elo text
  full_name = document.getElementById("profile-full_name"); //html id for full_name text
  iee_id = document.getElementById("iee-id"); //html id for iee_id text
  backButton = document.getElementById("profile-back-button");
  win_percentage = document.getElementById("profile-win-percentage");
  backButton.addEventListener("click", playSound);
  list = document.getElementById("game-history-list");
  pageNumber=document.getElementById("game-history-page-number");
  prevButton=document.getElementById("prev-page-button");
  nextButton=document.getElementById("next-page-button");
  prevButton.addEventListener("click", () => getGameHistory(currentPage - 1));
  nextButton.addEventListener("click", () => getGameHistory(currentPage + 1));
  getUserInfo();
  getGameHistory(currentPage);
}

//EN comments: Play the click sound
function playSound(e){
  e.preventDefault();
  audio.currentTime = 0;
  audio.volume = getSfxVolume(); //ενταση απο τα settings once again
  audio.play();
  window.route(e);
}

//EN comments: API Call to the backend for the user info
async function getUserInfo() {
  try {
    const response = await fetch(APPS_USER_PROFILE_ENDPOINT, {
      method: "GET",
      credentials: 'include',
      headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
      },
    });
    const data = await readResponse(response);
    me = data;
    inputUserData(me);
  } catch (error) {
    displayError(error);
  }
}

function getGameHistory(page){
  $.ajax({
    url: `${USER_GAME_HISTORY_ENDPOINT}?page=${page}`,
    accepts: "application/json",
    method: 'GET',
    credentials: 'include',
    success: [showGameHistory,updatePages],
    error: showError,
  });
}

//EN comments: Put the info into the html
function inputUserData(me) {
  console.log(me);
  username.textContent = me.username;
  wins.textContent = me.leaderboard.wins;
  elo.textContent = me.leaderboard.elo;
  losses.textContent = me.leaderboard.losses;
  full_name.textContent = me.full_name;
  iee_id.textContent = me.iee_id;
  win_percentage.textContent = me.leaderboard.win_rate;
}

function showGameHistory(game_history){
  console.log(game_history.data);
  list.replaceChildren();
  if(game_history.data.length === 0){
    showGameHistoryMessage("No games played!");
    return;
  }
  const games = game_history.data.map((listitem) => {
    return createNewGameHistoryItem(listitem);
  });
  games.forEach((game) => {
    list.appendChild(game);
  });
}

function updatePages(game_history) {
  pageNumber.textContent=`${game_history.current_page}/${game_history.last_page}`;
  prevButton.disabled=game_history.prev_page_url===null;
  nextButton.disabled=game_history.next_page_url===null;
}

function createNewGameHistoryItem(item){
  const gameHistoryDiv = document.createElement("li");
  const gameInfoDiv = document.createElement("div");
  const mode = document.createElement("span");
  mode.textContent = item.mode;
  const date = document.createElement("span");
  date.textContent = item.updated_at.slice(0,10);
  const gameId = document.createElement("span");
  gameId.textContent = item.game_id;
  const winType = document.createElement("span");
  winType.textContent = item.win_type;
  gameInfoDiv.append(gameId,mode,date,winType);
  const opponentInfoDiv = document.createElement("div");
  const name = document.createElement("span");
  name.textContent = item.opponent;
  const result = document.createElement("span");
  result.textContent = item.result;
  result.classList.add(decideResult(result.textContent));
  opponentInfoDiv.append(result, " vs ", name);
  gameHistoryDiv.append(opponentInfoDiv,gameInfoDiv);
  return gameHistoryDiv;
}

function decideResult(text){
  let css = "";
  if(text==="loss"){
    css = "result-loss";
  }
  else if(text==="win"){
    css = "result-win";
  }
  return css;
}

function showGameHistoryMessage(message){
  list.empty();
  let noGamesMessage = document.createElement("div");
  noGamesMessage.textContent = message;
  noGamesMessage.classList.add("no-lobbies");
  list.append(noGamesMessage);
}

//EN comments: In case of error display it
function displayError(error){
  const errorMessage = document.createElement("div");
  errorMessage.textContent = error;
  errorMessage.classList.add("error");
  profile.appendChild(errorMessage);
  pageNumber.textContent="";
  prevButton.disabled=true;
  nextButton.disabled=true;
}

initializePlayerProfile();
