import { playClickSound } from "../js/clickSound.js"; //click sound effect για Return to Lobbies

const Winner = {
  open(options){
    if(document.querySelector(".winner")){
      return;
    }
    options = Object.assign({},{winner:"",wintype:"",},options);
    const winner = document.createElement("div");
    winner.className = "winner";

    const image = document.createElement("img");
    image.className = "winner_image";
    image.src = "/css/images/trophy.png";

    const winnerName = document.createElement("span");
    winnerName.className = "winner_name";
    winnerName.textContent =  "Winner is " + options.winner;

    const winType = document.createElement("span");
    winType.className = "winner_type";
    winType.textContent =  "Win type: " + options.winType;

    const buttonBackToLobbies = document.createElement("button");
    buttonBackToLobbies.className = "back-to-lobbies-button";
    buttonBackToLobbies.textContent = "Return to Lobbies";

    buttonBackToLobbies.addEventListener("click",returnToLobbies);

    winner.append(image,winnerName,winType,buttonBackToLobbies);
    document.body.appendChild(winner);
  }
};

function returnToLobbies(){
  playClickSound(); //click sound effect
  setTimeout(() => { //περιμενουμε λιγο για να ακουστει ο ηχος πριν φυγουμε απο τη σελιδα (οπως στο login)
    window.location.href = "/lobbies";
  }, 200);
}

export function returnWinner(){
  return Winner;
}
