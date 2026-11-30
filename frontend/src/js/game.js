import * as THREE from 'three';
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createBoardBlocks } from '../game-files/createBoardBlocks.js';
import { createGrid } from '../game-files/createBoardGrid.js';
import { hoverPawn, selectedPawn, startGame } from '../game-files/gameTools.js';
import { createAmbientLights, createSun } from '../game-files/lighting.js';
import { createPieces } from '../game-files/pieceFactory.js';

function createScene(){
  //to div mesa sto opoio tha einai to game scene mas
  //einai anejarthto apo alla divs pou tuxon na mpoune mesa sto game scene
    const canvas = document.querySelector("canvas.render");
    if(!canvas){
      return;
    }
  //XRHSHMA CONSTANTS EDO PANO
    const PAWNS_COLOR = {
        RED: "#C41E3A", //Red player piece color
        BLUE: "#1565C0", //Blue player piece color
    };
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const draggables = new Set(); //Set gia ta pionia pou einai paralhla kai draggable
    const pieces = new Set();    //Set gia to poia pionia exoume balei mesa sthn skhnh
    const COLOR = {
      1: PAWNS_COLOR.BLUE, //Enum gia ta xromata
      2: PAWNS_COLOR.RED
    }
    const PAWN_TYPES = {
      master: {name: 'master',height: 1},
      student: {name: 'student', height: 0.5}
    }
    let data = null;
    let selected = null;
    let hovered = null;
    let playingCurrently = null;
    
    //Button event listeners kai ids edo
    const startGameButton = document.getElementById("start-game-button");
    startGameButton.addEventListener("click",handleStartGame);
    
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
    });
    renderer.shadowMap.enabled = true; //ENABLE SHADOWS SOS!!!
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

    async function handleStartGame(){
      startGameButton.removeEventListener("click",handleStartGame);
      startGameButton.disabled = true;
      data = await startGame();
      playingCurrently = data.game.current_turn;
      renderResult(data);
        for(const piece of Object.values(data.game.pieces)){
          const colorForPlayer = COLOR[piece.owner];
          const piece_code = piece.piece_code;
          const piece_owner = piece.owner;
          const game_id = piece.game_id;
          const is_alive = piece.is_alive;
          const model = piece.type === PAWN_TYPES.master.name ? "pawn-master" : "pawn-student";
          const piece_y = piece.type === PAWN_TYPES.master.height ? 1 : 0.5;
          const pawn = createPieces(model,colorForPlayer,piece.x,piece_y,piece.y,piece_code,game_id,piece_owner,is_alive);
          pieces.add(pawn.userData.piece_code);
          draggables.add(pawn);
          scene.add(pawn);
        }
      window.addEventListener("pointerdown",handleSelectItem);//Function gia otan kapoios epilegei to pioni pou thelei na paijei
      //prosoxh prepei na mporei na epilejei mono ta dika tou pionia
      //to function auto tha doume pou tha mpei, mallon mesa sto gameTools.js
      window.addEventListener("mousemove",handleHoverPawn); //Function gia otan kapoios kanei hover pano apo ena pioni
      window.addEventListener("pointerdown",handleSelectCard);//Function gia otan kapoios epilegei thn karta pou thelei na paijei
      //prosoxh prepei na mporei na epilejei mono dikes tou kartes
      //to function auto tha doume pou tha mpei, mallon mesa sto gameTools.js
    }

    function handleSelectItem(event){
      selected = selectedPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently);
    }

    function handleHoverPawn(event){
      hovered = hoverPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently);
    }

    function handleSelectCard(event){

    }

    const renderloop = () => {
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

function renderResult(data){
  const gameMode = data.game.mode;
  const gameStatus = data.game.status;
  document.getElementById("game-status").textContent = gameStatus;
  document.getElementById("game-mode").textContent = gameMode;
  const playingCurrently = data.game.current_turn;
  const player1 = playingCurrently === data.game.player1_id;
  const textCurrenltyPlaying = document.getElementById("currently-playing-text");
  const orb = document.getElementById("currently-playing-orb");
  let name = player1 ? data.game.player1_id : data.game.player2_id;
  textCurrenltyPlaying.textContent = "Playing: " + name;
  if(player1){
    orb.classList.add("banner-color-blue");
  }
  else{
    orb.classList.add("banner-color-red");
  }
  document.getElementById("playerblue-username").innerHTML = data.game.player1_id;
  document.getElementById("playerred-username").innerHTML = data.game.player2_id;
}

window.createScene = createScene;
window.addEventListener('DOMContentLoaded', () => {
  window.createScene();
});