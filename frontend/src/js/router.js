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
const publicPages = ["/", "/about"];

const handleLocation = async () => {
  let path = window.location.pathname;
  //αν η σελιδα χρειαζεται login ρωταμε το backend αν ειμαστε συνδεδεμενοι (αλλιως γυρναμε στην αρχικη)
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
  if (path === "/game" && window.stopMenuMusic) {
    window.stopMenuMusic();
  }
  //σε ολες τις σελιδες μετα το login (εκτος του game) παιζει η main menu μουσικη
  const musicPages = ["/menu", "/lobbies", "/rules", "/profile", "/leaderboard", "/settings"];
  if (musicPages.includes(path) && window.playMenuMusic) {
    window.playMenuMusic();
  }
  //τα links με class router-link (π.χ. τα Back) παιζουν τον ηχο click και αλλαζουν σελιδα μεσω του router
  //χωρις αυτο το link ξαναφορτωνε ολη τη σελιδα και σταματουσε η μουσικη
  document.querySelectorAll("#main-page a.router-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      playClickSound();
      window.history.pushState({}, "", link.href); //link.href και οχι event.target γιατι μπορει να πατηθει το βελακι που ειναι img
      handleLocation();
    });
  });

  //αν η σελιδα εχει το κουμπι του IEE login το συνδεουμε με το login.js
  if (window.getLoginReady) {
    window.getLoginReady();
  }

  //οταν ανοιγει το leaderboard φερνουμε τους παικτες απο το backend
  if (path === "/leaderboard" && window.initLeaderboard) {
    window.initLeaderboard();
  }

  //Otan anoigei to profile fernoume tis plhrofories tou paikth apo to backend
  if(path === "/profile" && window.initializePlayerProfile){
    window.initializePlayerProfile();
  }

  //Otan anoigei to lobbies fernoume tis plhrofories ton lobbies apo to backend
  if(path === "/lobbies" && window.initializeLobbies){
    window.initializeLobbies();
  }

  //οταν ανοιγει το main menu συνδεουμε τα κουμπια του
  if (path === "/menu" && window.initMenu) {
    window.initMenu();
  }

  //οταν ο χρηστης ανοιγει τα settings δειχνουμε και αποθηκευουμε τις ρυθμισεις
  if (path === "/settings" && window.initSettings) {
    window.initSettings();
  }

  //Otan anoigei to game scene tha kanei render, create kai topothetisi ton paikton mesa sto game
  if(path === "/game" && window.createScene){
    window.createScene();
  }

  //το fit.js ξαναπροσαρμοζει την νεα σελιδα στο παραθυρο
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
