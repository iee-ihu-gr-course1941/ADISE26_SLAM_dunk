import { playClickSound } from "./clickSound.js";

const route = (event) => {
  event = event || window.event;
  event.preventDefault();
  window.history.pushState({}, "", event.target.href);
  handleLocation();
};

const routes = {
  404: "/pages/404.html",
  "/": "/pages/index.html",
  "/about": "/pages/about.html",
  "/lobbies": "/pages/lobbies.html",
  "/profile": "/pages/profile.html",
  "/leaderboard": "/pages/leaderboard.html",
  "/game": "/pages/game.html",
  "/menu": "/pages/menu.html",
  "/rules": "/pages/rules.html",
  "/settings": "/pages/settings.html"
};

//σελιδες που ανοιγουν χωρις login 
//EN comments: Pages that load without being logged in
const publicPages = ["/", "/about"];

const handleLocation = async () => {
  let path = window.location.pathname;
  //αν η σελιδα χρειαζεται login ρωταμε το backend αν ειμαστε συνδεδεμενοι (αλλιως γυρναμε στην αρχικη)
  //EN comments: function that returns the user back to the index page if they are not logged in
  if (!publicPages.includes(path)) {
    const response = await fetch("/api/v1/profile", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      window.history.replaceState({}, "", "/");
      path = "/";
    }
  }
  const route = routes[path] || routes[404];
  const html = await fetch(route).then((data) => data.text());
  document.getElementById("main-page").innerHTML = html;
  //η μουσικη του menu σταματαει μονο οταν μπαινουμε σε game (παιζει αλλη μουσικη εκει)
  //EN comments: Menu music stops when inside the game and play the game music there
  if (path === "/game" && window.stopMenuMusic) {
    window.stopMenuMusic();
  }
  //σε ολες τις σελιδες μετα το login (εκτος του game) παιζει η main menu μουσικη
  //EN comments: In all pages except for game page play the menu music
  const musicPages = ["/menu", "/lobbies", "/rules", "/profile", "/leaderboard", "/settings"];
  if (musicPages.includes(path) && window.playMenuMusic) {
    window.playMenuMusic();
  }
  //τα links με class router-link (π.χ. τα Back) παιζουν τον ηχο click και αλλαζουν σελιδα μεσω του router
  //EN comments: Links from router class router-link play the sound
  //χωρις αυτο το link ξαναφορτωνε ολη τη σελιδα και σταματουσε η μουσικη
  //EN comments: without this the page would reload and music would stop
  document.querySelectorAll("#main-page a.router-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      playClickSound();
      window.history.pushState({}, "", link.href); //link.href και οχι event.target γιατι μπορει να πατηθει το βελακι που ειναι img
      handleLocation();
    });
  });

  //αν η σελιδα εχει το κουμπι του IEE login το συνδεουμε με το login.js
  //EN comments: When the user opens the IEE login we call login.js
  if (window.getLoginReady) {
    window.getLoginReady();
  }

  //οταν ανοιγει το leaderboard φερνουμε τους παικτες απο το backend
  //EN comments: When the user opens the leaderboard we load the info from the backend
  if (path === "/leaderboard" && window.initLeaderboard) {
    window.initLeaderboard();
  }

  //Otan anoigei to profile fernoume tis plhrofories tou paikth apo to backend
  //EN comments: When the user opens the profile we load the info of the user from the backend
  if(path === "/profile" && window.initializePlayerProfile){
    window.initializePlayerProfile();
  }

  //Otan anoigei to lobbies fernoume tis plhrofories ton lobbies apo to backend
  //EN comments: When the user opens the lobbies we load them from the backend
  if(path === "/lobbies" && window.initializeLobbies){
    window.initializeLobbies();
  }

  //οταν ανοιγει το main menu συνδεουμε τα κουμπια του
  //EN comments: When the user loads the menu we init the buttons
  if (path === "/menu" && window.initMenu) {
    window.initMenu();
  }

  //οταν ο χρηστης ανοιγει τα settings δειχνουμε και αποθηκευουμε τις ρυθμισεις
  //EN comments: When the user opens the settings we show the page and store the user prefences
  if (path === "/settings" && window.initSettings) {
    window.initSettings();
  }

  //Otan anoigei to game scene tha kanei render, create kai topothetisi ton paikton mesa sto game
  //EN comments: renders the game scene, creates the game and places players in it
  if(path === "/game" && window.createScene){
    window.createScene();
  }

  //το fit.js ξαναπροσαρμοζει την νεα σελιδα στο παραθυρο
  //EN comments: fit.js changes window dimensions when changes are made to the browser window
  if (window.fitSetup) {
    window.fitSetup();
    document
      .querySelectorAll("#main-page link[rel=stylesheet]")
      .forEach((link) => link.addEventListener("load", window.fitSetup));
  }
};

window.onpopstate = handleLocation;
window.route = route;

handleLocation();
