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
    winnerName.textContent = options.winner;

    const winType = document.createElement("span");
    winType.className = "winner_type";
    winType.textContent = options.winType;

    winner.append(image,winnerName,winType);
    document.body.appendChild(winner);
  }
};

export function returnWinner(){
  return Winner;
}
