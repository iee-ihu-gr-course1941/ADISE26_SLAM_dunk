import { getMusicVolume, getSfxVolume } from "./settings.js";
const LOGOUT_ENDPOINT = "/api/v1/logout"; 
//συνδεουμε τα κουμπια της σελιδας με τον router και γινεται logout οταν παταμε το exit

window.initMenu = initMenu; //για να μπορει να την καλει ο router οταν φορτωνει την σελιδα menu

//Neo audio object instance gia na paijoume to audio otan patietai ena koumpi sto menu
const audio = new Audio();
audio.src = "/audios/user-click.mp3";

//η μουσικη του main menu σε λουπα
const menuMusic = new Audio("/audios/menu-music.mp3");
menuMusic.loop = true;
menuMusic.preload = "none";

//η μουσικη ξεκιναει με την αναλογη ενταση που οριστηκε στα settings
//EN comments: Plays the music when the page loads with the settings
function playMenuMusic() {
  menuMusic.volume = getMusicVolume();
  if (!menuMusic.paused) return; //αν παιζει ηδη συνεχιζει απο εκει που ηταν
  //EN comments: if it is already playing start from that point
  menuMusic.play().catch(() => {
    //ο browser δεν αφηνει να παιχτει ενας ηχος πριν κανει ο χρηστης καποιο κλικ, οποτε η μουσικη ξεκιναει στο πρωτο κλικ
    //EN comments: Browser dosent let user make any sound before the first click
    window.addEventListener("pointerdown", () => {
      if (window.location.pathname !== "/game") menuMusic.play();
    }, { once: true });
  });
}

//ο router την ξεκιναει σε καθε σελιδα μετα το login
window.playMenuMusic = playMenuMusic;

//ο router την καλει οταν ανοιγει το game
window.stopMenuMusic = () => menuMusic.pause();

//το καλει το Apply των settings για να εφαρμοσει την ενταση
window.updateMenuMusicVolume = () => {
  menuMusic.volume = getMusicVolume();
};

//EN comments: Initialiaze the menu components
export function initMenu() {
  const menu = document.getElementById("main-menu");
  if (!menu) return; //αν δεν ειμαστε στην σελιδα menu σταματαμε
  if (menu.dataset.ready) return; //αν η σελιδα εχει ηδη ξεκινησει δεν ξαναβαζουμε listeners
  menu.dataset.ready = "true";
  playMenuMusic();
  menu.querySelectorAll("a.menu-button").forEach((link) => { //τα links (Find Lobby, Profile, Leaderboard) αλλαζουν σελιδα μεσω του router
    link.addEventListener("click", () => {
      audio.volume = getSfxVolume(); //ενταση μουσικης απο τα settings
      audio.play(); //to sound effect tha paijei me kathe link click
    });
    link.addEventListener("click", window.route);
  });
  document.getElementById("exit-button").addEventListener("click", logout);
}

//οταν παταμε exit σβηνει το token του backend (POST /api/v1/logout) και στο sessionStorage και γυρναμε στην αρχικη
//EN comments: Log out the logged in user
async function logout() {
  audio.volume = getSfxVolume(); //click sound effect στο Exit
  audio.play();
  const token = JSON.parse(sessionStorage.getItem("token"));
  if (token) {
    try {
      await fetch(LOGOUT_ENDPOINT, {
        method: "POST",
        credentials: 'include',
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
      });
    } catch (error) {
      show_error_message(error);
      console.log(error); //αν δεν τρεχει το backend βγαινουμε παλι απο το frontend
    }
  }
  setTimeout(() => { //περιμενουμε λιγο για να ακουστει ο ηχος πριν φυγουμε απο τη σελιδα
    window.location.replace("/");   //replace για να μην γυρναει το back στο menu μετα το logout
  }, 200);
}

//EN comments: In case of error show this
function show_error_message(error){
  const menu = document.getElementById("main-menu");
  const errorMessage = document.createElement("div");
  errorMessage.textContent = error;
  errorMessage.classList.add("error");
  menu.appendChild(errorMessage);
}

initMenu(); //αν η σελιδα εχει ηδη μπει απο τον router πριν φορτωσει αυτο το αρχειο την ξεκιναμε εδω
//EN comments: if the page is in the router before we load it start here
