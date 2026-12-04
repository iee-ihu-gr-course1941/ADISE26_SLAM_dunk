import * as THREE from 'three';
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createBoardBlocks } from '../game-files/createBoardBlocks.js';
import { createGrid } from '../game-files/createBoardGrid.js';
import { movePawn, selectedPawn, startGame } from '../game-files/gameTools.js';
import { createAmbientLights, createSun } from '../game-files/lighting.js';
import { createPieces } from '../game-files/pieceFactory.js';
//γραφικα του game: καρτες, ναοι, παπυρος, ηχοι και highlight κινησεων
import { cardsFactory, setCardHighlight } from '../game-files/cardsFactory.js';
import { returnConfirm } from '../game-files/confirm.js';
import { createHighlightSquares, deleteHightlightSquares } from '../game-files/highlightMoves.js';
import { createInfoScroll } from '../game-files/infoScroll.js';
import { createSoundEffect, createSounds, playSoundEffect } from '../game-files/sounds.js';
import { TEMPLE_POSITIONS, createTempleBlocks, createTempleGrids, loadTemple, loadTempleEnvironment } from '../game-files/temples.js';

//τα αρχεια του game βρισκονται στον φακελο public
const ASSETS = import.meta.env.BASE_URL;

function createScene(){
  //to div mesa sto opoio tha einai to game scene mas
  //einai anejarthto apo alla divs pou tuxon na mpoune mesa sto game scene
    const canvas = document.querySelector("canvas.render");
    //το createScene καλειται και απο τον router για να μην φτιαχνεται η σκηνη δυο φορες
    if(!canvas || canvas.dataset.ready){
      return;
    }
    canvas.dataset.ready = "true";
  //XRHSHMA CONSTANTS EDO PANO
    const PAWNS_COLOR = {
        RED: "#C41E3A", //Red player piece color
        BLUE: "#1565C0", //Blue player piece color
    };
    const PAWNS_ROTATION = {
        RED: ((3 * Math.PI)/2),
        BLUE: -((3 * Math.PI)/2)
    }
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const draggables = []; //Set gia ta pionia pou einai paralhla kai draggable
    const pieces = new Set();    //Set gia to poia pionia exoume balei mesa sthn skhnh
    const COLOR = {
      2: PAWNS_COLOR.BLUE, //Enum gia ta xromata
      1: PAWNS_COLOR.RED
    }
    const ROTATION = {
      2: {master: Math.PI, student: ((2.3*Math.PI))},
      1: {master: 0, student: -((0.7*Math.PI))}
    }
    const PAWN_TYPES = {
      master: {name: 'master',height: 0.5, factoryName: "pawn-master"},
      student: {name: 'student', height: 0.5, factoryName: "pawn-student"}
    }
    let data = null;
    let selected = null;
    let hovered = null;
    let playingCurrently = null;
    
    //Button event listeners kai ids edo
    const startGameButton = document.getElementById("start-game-button");
    startGameButton.addEventListener("click",handleStartGame);

    const leaveGameButton = document.getElementById("leave-lobby-button");
    leaveGameButton.addEventListener("click",openConfirmation);
    const Confirm = returnConfirm();
    
    //Gia thn dhmiourgeia mias skhnhs kanoume ena neo instance tou scene object
    const scene = new THREE.Scene();
    //Gia thn camera kanoume neo instance tou camera object
    const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        50,
    );
    //oi times einai FOV, oi diastaseis, to near kai to far clipping plane
    camera.position.z = 5; //to position einai idiothta tou Object3D superclass thn opoia thn klhronomoun ola ta antikeimena ths threejs
    camera.position.y = 5; //exei xrhsimes idiothtes opos x,y,z
    camera.position.x = 5; //auta mas epitrepoun na orisoume tis suntetagmenes x,y,z enos antikeimenou to opoio klhronomei thn Object3D
    camera.lookAt(0,0,0); //Xrhsimh idiothta cameras gia na thn baloume na koitaei ekei pou theloume arxika
    scene.add(camera); //epeita to camera instance mas prepei na mpei sto scene

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    //Gia na kanoume render mia skhnh prepei na baloume kai ena renderer object
    //Parakato dhmiourgoume ena instance tou renderer object ths Three.JS
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true, //διαφανο φοντο ωστε να φαινεται το gradient πισω απο τη σκηνη
    });
    renderer.shadowMap.enabled = true; //ENABLE SHADOWS SOS!!!
    //χρωματα για τις εικονες και τα μοντελα με χαμηλο exposure για να μην φαινονται πολυ ανοιχτα
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.render(scene, camera);

    const axesHelper = new THREE.AxesHelper(5);
    scene.add(axesHelper);

    const boardBlocks = createBoardBlocks();
    scene.add(boardBlocks);
    createGrid(scene);

    const ambience = createAmbientLights();
    const sun = createSun();
    scene.add(ambience);
    scene.add(sun);

    //μουσικη background και ηχοι
    const sounds = createSounds(camera, ASSETS + "audios/background-music.mp3");
    const cardFlipSound = createSoundEffect(sounds, ASSETS + "audios/card-flip.mp3");
    const gongStartGameSound = createSoundEffect(sounds, ASSETS + "audios/gong-start-game.mp3");
    const movePawnSound = createSoundEffect(sounds, ASSETS + "audios/pawn-move.mp3");

    //η εικονα του board πανω στα μπλοκ
    const boardTexture = new THREE.TextureLoader().load(ASSETS + "textures/board.jpg");
    boardTexture.colorSpace = THREE.SRGBColorSpace;
    const boardPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 5),
      new THREE.MeshStandardMaterial({ map: boardTexture }),
    );
    boardPlane.rotateX(-Math.PI / 2);
    boardPlane.position.set(2, -0.01, 2); //κεντρο του board 5x5 (θεσεις 0..4)
    boardPlane.receiveShadow = true;
    scene.add(boardPlane);

    //οι ναοι των δυο παικτων με το environment map
    scene.add(createTempleBlocks());
    createTempleGrids(scene);
    loadTempleEnvironment(scene, ASSETS + "hdr/environment.hdr");
    loadTemple(ASSETS + "models/player-temple/scene.gltf", TEMPLE_POSITIONS.player, scene);
    loadTemple(ASSETS + "models/opponent-temple/scene.gltf", TEMPLE_POSITIONS.opponent, scene);

    //παπυρος με τις οδηγιες
    createInfoScroll(ASSETS + "models/scroll/scene.gltf", ASSETS + "hdr/environment.hdr", {
      close: createSoundEffect(sounds, ASSETS + "audios/scroll-close.mp3"),
      reopen: createSoundEffect(sounds, ASSETS + "audios/scroll-reopen.mp3"),
    });

    //οι καρτες του καθε παικτη (μπαινουν οταν ξεκινησει το game)
    const playerCards = { 1: [], 2: [] };
    let selectedCard = null;

    async function handleStartGame(){
      startGameButton.removeEventListener("click",handleStartGame);
      startGameButton.disabled = true;
      playSoundEffect(gongStartGameSound);
      data = await startGame();
      playingCurrently = data.game.current_turn;
      renderResult(data);
        for(const piece of Object.values(data.game.pieces)){
          const colorForPlayer = COLOR[piece.owner];
          const piece_code = piece.piece_code;
          const piece_owner = piece.owner;
          const game_id = piece.game_id;
          const is_alive = piece.is_alive;
          const model = piece.type === PAWN_TYPES.master.name ? PAWN_TYPES.master.factoryName : PAWN_TYPES.student.factoryName;
          const piece_y = piece.type === PAWN_TYPES.master.name ? PAWN_TYPES.master.height : PAWN_TYPES.student.height;
          const rotation = ROTATION[piece.owner][piece.type];
          const pawn = createPieces(model,colorForPlayer,4 - piece.x,piece_y,piece.y,piece_code,game_id,piece_owner,is_alive,rotation);
          pieces.add(pawn.userData.piece_code);
          draggables.push(pawn);
          scene.add(pawn);
      }
      createGameCards(data.game);
      window.addEventListener("pointerdown",handleSelectItem);//Function gia otan kapoios epilegei to pioni pou thelei na paijei
      //prosoxh prepei na mporei na epilejei mono ta dika tou pionia
      //to function auto tha doume pou tha mpei, mallon mesa sto gameTools.js
      window.addEventListener("mousemove", handleMovePawn);
      window.addEventListener("pointerdown",handleSelectCard);//Function gia otan kapoios epilegei thn karta pou thelei na paijei
      //prosoxh prepei na mporei na epilejei mono dikes tou kartes
      //to function auto tha doume pou tha mpei, mallon mesa sto gameTools.js
    }

    function handleSelectItem(event){
      selected = selectedPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard,movePawnSound);
      showLegalMoves();
    }

    //οι καρτες μπαινουν στις θεσεις τους με τις εικονες απο το id της καθε καρτας
    function createGameCards(game){
      const p1Card1 = cardsFactory("player1-card1", 0, 0, -3, game.p1_card1_id, true);
      const p1Card2 = cardsFactory("player1-card2", 4, 0, -3, game.p1_card2_id, true);
      for(const card of [p1Card1, p1Card2]){
        card.rotateY(Math.PI / 2);
        card.rotateZ(Math.PI / 3);
        card.rotateX(-Math.PI / 2);
      }
      const p2Card1 = cardsFactory("player2-card1", 0, 0, 7, game.p2_card1_id, true);
      const p2Card2 = cardsFactory("player2-card2", 4, 0, 7, game.p2_card2_id, true);
      for(const card of [p2Card1, p2Card2]){
        card.rotateY(Math.PI / 2);
        card.rotateZ(-Math.PI / 3);
        card.rotateX(Math.PI / 2);
      }
      const neutralCard = cardsFactory("card-neutral", -3, 0, 2, game.neutral_card_id, true);
      //κραταμε το id της καθε καρτας για να βρισκουμε τις επιτρεπτες κινησεις
      p1Card1.userData.card_id = game.p1_card1_id;
      p1Card2.userData.card_id = game.p1_card2_id;
      p2Card1.userData.card_id = game.p2_card1_id;
      p2Card2.userData.card_id = game.p2_card2_id;
      neutralCard.userData.card_id = game.neutral_card_id;
      playerCards[1] = [p1Card1, p1Card2];
      playerCards[2] = [p2Card1, p2Card2];
      scene.add(p1Card1, p1Card2, p2Card1, p2Card2, neutralCard);
    }

    //highlight στα τετραγωνα που μπορει να παει το πιονι με την καρτα που εχουμε διαλεξει
    function showLegalMoves(){
      deleteHightlightSquares(scene);
      if(!selected || !selectedCard || !data){
        return;
      }
      for(const legal_moves of data.legal_moves){
        if(selected.userData.piece_code === legal_moves.piece_code && legal_moves.card_id === selectedCard.userData.card_id){
          createHighlightSquares(4 - legal_moves.x, legal_moves.y, scene, selected.userData.x, selected.userData.z);
        }
      }
    }

    //επιλογη καρτας (μονο του παικτη που παιζει) με glow και ηχο, οταν ξαναπαταμε την ιδια καρτα "ξε-επιλεγεται"
    function handleSelectCard(event){
      const myCards = playerCards[playingCurrently] || [];
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const found = raycaster.intersectObjects(myCards, false);
      if(found.length === 0){
        return;
      }
      const clickedCard = found[0].object;
      if(selectedCard){
        selectedCard.position.y = selectedCard.position.y - 0.25;
        selectedCard.rotateY(-(Math.PI/10));
        setCardHighlight(selectedCard, false);
      }
      selectedCard = selectedCard === clickedCard ? null : clickedCard;
      if(selectedCard){
        selectedCard.position.y = selectedCard.position.y + 0.25;
        selectedCard.rotateY(Math.PI/10);
        setCardHighlight(selectedCard, true);
        playSoundEffect(cardFlipSound);
      }
      showLegalMoves();
      return selectedCard;
    }

    function handleMovePawn(event){
       movePawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard);
    }

    function openConfirmation(){
      Confirm.open({
        title: "Exit Game",
        message: "By clicking this button after the game has already begun you forfeit, meaning you lose the game and your opponent get the win, do you still wish to leave?",
        okText: "Yes",
        cancelText: "Cancel",
        onOk: () => handleForfeit(),
        onCancel: () => console.log("canceled"),
      })
    }

    const renderloop = () => {
      //οταν φυγουμε απο τη σελιδα του game σταματαει η μουσικη και το render
      if(!canvas.isConnected){
        if(sounds.backgroundSound.isPlaying){
          sounds.backgroundSound.stop();
        }
        return;
      }
      controls.update(); //Poly sos, an theloume na kanoume smooth ta orbit controls prepei na kanoume thn update function tous
      renderer.render(scene, camera);
      window.requestAnimationFrame(renderloop);
    }

    window.addEventListener("resize", () =>{
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    renderloop();
}

function handleForfeit(){}

function renderResult(data){
  const gameMode = data.game.mode;
  const gameStatus = data.game.status;
  const status = document.getElementById("game-status");
  const convertedStatusText = gameStatus.replace("_"," ");
  status.textContent = convertedStatusText;
  const classOfGameStatus = decideGameStatusColor(gameStatus);
  status.classList.add(classOfGameStatus);
  document.getElementById("game-mode").textContent = gameMode;
  const playingCurrently = data.game.current_turn;
  const player2 = playingCurrently === data.game.player2_id;
  const textCurrenltyPlaying = document.getElementById("currently-playing-text");
  const orb = document.getElementById("currently-playing-orb");
  let name = player2 ? data.game.player2_id : data.game.player1_id;
  textCurrenltyPlaying.textContent = "Playing: " + name;
  if(player2){
    orb.classList.add("banner-color-blue");
  }
  else{
    orb.classList.add("banner-color-red");
  }
  document.getElementById("playerblue-username").innerHTML = data.game.player2_id;
  document.getElementById("playerred-username").innerHTML = data.game.player1_id;
}

function decideGameStatusColor(status){
  let styling = '';
  switch(status){
    case 'in_progress':
      styling = 'in_progress';
      break;
    case 'waiting':
      styling = 'waiting';
      break;
    case 'finished':
      styling = 'finished';
      break;
  }
  return styling;
}

window.createScene = createScene;
window.addEventListener('DOMContentLoaded', () => {
  window.createScene();
});