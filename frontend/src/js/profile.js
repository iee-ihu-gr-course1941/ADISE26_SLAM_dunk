import { readResponse } from "./login.js";
import { getSfxVolume } from "./settings.js"; //η ενταση των ηχων στα settings
const APPS_USER_PROFILE_ENDPOINT = "/api/v1/profile";
let me;
let profile;
let wins; // metablhth gia ta wins pou tha paroume apo to response tou server
let losses; // metablhth gia ta losses pou tha paroume apo to response tou server
let draws; // metablhth gia tis isopalies tou xrhsth pou tha paroume apo to response tou server
let elo; // metablhth gia to elo apo to response tou server
let username; // metablhth gia to username tou xrhsth sto apps
let full_name; // metablhth gia to plhrh onoma tou xrhsth sto apps
let iee_id; // metablhth gia to iee_id tou xrhsth sto apps
let backButton;
window.initializePlayerProfile = initializePlayerProfile;
const audio = new Audio();
audio.src = "/audios/user-click.mp3";

//Logos pou janastelno get gia to player profile info
//Epeidh ta data (px to token kai to username) ta apothikeuoume arxika sto session storage
//otan kapoios kanei succesfull login, alla auto to info den ginete update (dioti den kaneis kapoios monimos login)
//ara oi nikes,httes,isopalies kai to elo menei idio me auth thn methodo, ara ta janazhtame apo to server pou epikoinonei me thn bash dedomenon mas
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
  draws = document.getElementById("profile-draws"); //html id for draws text
  full_name = document.getElementById("profile-full_name"); //html id for full_name text
  iee_id = document.getElementById("iee-id"); //html id for iee_id text
  backButton = document.getElementById("profile-back-button");
  backButton.addEventListener("click", playSound);
  getUserInfo();
}

function playSound(e){
  e.preventDefault();
  audio.currentTime = 0;
  audio.volume = getSfxVolume(); //ενταση απο τα settings once again
  audio.play();
  window.route(e);
}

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

function inputUserData(me) {
  username.textContent = me.username;
  wins.textContent = me.leaderboard.wins;
  elo.textContent = me.leaderboard.elo;
  draws.textContent = me.leaderboard.draws;
  losses.textContent = me.leaderboard.losses;
  full_name.textContent = me.full_name;
  iee_id.textContent = me.iee_id;
}

function displayError(error){
  const errorMessage = document.createElement("div");
  errorMessage.textContent = error;
  errorMessage.classList.add("error");
  profile.appendChild(errorMessage);
}

initializePlayerProfile();
