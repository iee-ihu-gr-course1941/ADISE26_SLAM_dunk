import * as THREE from 'three';
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createBoardBlocks } from '../game-files/createBoardBlocks';
import { createGrid } from '../game-files/createBoardGrid';

import { createAmbientLights, createSun } from '../game-files/lighting';
const START_GAME_ENDPOINT = "http://127.0.0.1:8000/api/v1/game/start";
let tokenApps = sessionStorage.getItem("token");
let token = JSON.parse(tokenApps);
let data = null;

function createScene(){
  //to div mesa sto opoio tha einai to game scene mas
  //einai anejarthto apo alla divs pou tuxon na mpoune mesa sto game scene
    const canvas = document.querySelector("canvas.render");
    if(!canvas){
      return;
    }
    console.log(canvas);
  //XRHSHMA CONSTANTS EDO PANO
    const PAWNS_COLOR = {
        RED: "#C41E3A", //Red player piece color
        BLUE: "#1565C0", //Blue player piece color
    };
    
    //Button event listeners kai ids edo
    const startGameButton = document.getElementById("start-game-button");
    startGameButton.addEventListener("click",startGame);
    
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

async function startGame(){
  try{
    const response = await fetch(START_GAME_ENDPOINT,{
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    if(!response.ok){
      throw new Error("Failed to load game state");
    }
    data = await response.json();
    console.log(data);
    renderResult(data);
  } catch(error){
    console.log(error);
  }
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