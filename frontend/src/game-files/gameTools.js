import * as THREE from 'three';
import { playSoundEffect } from './sounds';
const GET_GAME_STATE_ENDPOINT = "/api/v1/game";
const START_GAME_ENDPOINT = "/api/v1/game/start";
const MOVE_ENDPOINT = "/api/v1/game/move";
const FORFEIT_GAME_ENDPOINT = "/api/v1/game/forfeit";
const DELETE_LOBBY_AFTER_EXIT_ENDPOINT = "/api/v1/lobbies"; 
let data = null;
let draggable = null;
let previousX = null; 
let previousZ = null;
let errorTimeout = null;
let errorMessage = null;
let exists;

export async function startGame(){
  try{
    const response = await fetch(START_GAME_ENDPOINT,{
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: "application/json",
        "Content-Type":"application/json"
      },
    });
    if(!response.ok){
      let text = await response.json();
      throw new Error(text.message);
    }
    data = await response.json();
    console.log(data);
    return data;
  } catch(error){
    show_error_message(error);
  }
}

async function move(piece_code,card_id,x,y){
  let body = JSON.stringify({piece_code, card_id, x, y});
  console.log(body);
  try{
    const response = await fetch(MOVE_ENDPOINT,{
      method: 'POST',
      credentials: 'include',
      headers:{
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body,
    });
    if(!response.ok){
      const text = await response.text();
      throw new Error(`move failed: ${response.status} ${response.statusText} — ${text}`);
    }
    await getGameStatus();
  } catch(error){
    show_error_message(error);
  }
}

export async function getGameStatus() {
  try{
    const response = await fetch(GET_GAME_STATE_ENDPOINT,{
      method: 'GET',
      credentials: 'include',
      headers:{
        Accept: "application/json",
        "Content-Type": "application/json"
      }
    });
    //αν δεν υπαρχει game (πχ 404) επιστρεφουμε null
    if(!response.ok){
      return null;
    }
    return await response.json();
  } catch(error){
    show_error_message(error);
    return null; //και σε σφαλμα επιστρεφουμε null
  }
}

export function selectedPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard,movePawnSoundEffect, drawGame,renderer){
  if(draggable){ //An exoume kapoio pioni epilegemeno, to afhnoume
    playSoundEffect(movePawnSoundEffect);
    const convertedX = 4 - draggable.position.x;
    const convertedY = draggable.position.z;
    if(convertedX !==(4 - previousX) || convertedY !== previousZ){
      move(draggable.userData.piece_code,selectedCard.userData.card_id,convertedX,convertedY)
      .then(() => getGameStatus())
      .then((newData) => drawGame(newData)) //"ζωγραφιζουμε" κατευθειαν τα νεα δεδομενα χωρις να περιμενουμε το polling
      .catch(err => console.log(err));
    }
    highlightSelectedPawn(draggable,false);
    //αν στο τετραγωνο υπαρχει αλλο πιονι (δλδ το τρωμε) το αφηνουμε ψηλα και κατεβαινει μαζι με το φαγωμενο στο renderloop
    const eating = draggables.some((pawn) => pawn !== draggable && pawn.position.x === draggable.position.x && pawn.position.z === draggable.position.z);
    if(!eating){
      draggable.position.y = draggable.position.y - 1.2; //ιδιο νουμερο με το πανω (1.2) για να γυρισει στο υψος του
    }
    draggable = null;
    return null;
  }
  //O parakato kodikas einai gia na metatrepsoume tis suntetagmenes tou mouse se kanonikpoihmenes anamesa sto -1 kai 1
  //Mhn me rotate giati douleuei mathimatika, apla douleuei
  //An theloume na allajoume megethos tou canvas profanos to window.innerWidth/innerHeight prepei na to kanoume analogo tou megethous tou canvas mas

  //mouse.x = (event.clientX / window.innerWidth) * 2 - 1; //Auto edo tha doulepsei alla den tha doulepsei an kapoios den paizei to paixnidi se plhrh analush othonis
  //mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  // o logos pou auto einai gia tis 99.9% ton periptoseon einai epeidh anti na pairnoume tou event.clientX/Y dimensions
  //pairnoume to domElement (canvas) megethos (ara ekei pou trexei ontos h skhnh mas)
  const rect = renderer.domElement.getBoundingClientRect();
  const x = event.clientX - rect.left; //afairoume ta pano kai aristera tou canvas mexri thn thesi tou pontikiou mas
  const y = event.clientY - rect.top;
  mouse.x = (x / window.innerWidth) * 2 - 1;
  mouse.y = -(y / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse,camera);
  const found = raycaster.intersectObjects(draggables, true); //Leme ston raycaster na epistrepsei enan pinaka me ola ta paidia tou scene (dhladh ola ta objects) epano sta opoia petuxe to ray
  //tajinomimeno apo to pio kontino (poio xtuphse to array proto)
  if(found.length === 0){ //profanos an to mhkos tou pinaka found einai 0, den kaname kanena object raycast, ara epistrefoume ejo apo to function
    return null;
  }
  let obj = found[0].object; //to object mas dinei prosbasi sto threejs object, profanos theloume to 1o pou kaname raycast mias pou einai to pio kontino
  while(obj && !obj.userData.draggable){ //psaxnoume gia ena object to opoio na einai epishs draggable, epeidh sto piece factory kaname ta pionia draggable, ara eimaste sigouroi oti mono ta pionia tha piasei
    obj = obj.parent; //pane ena epipedo pio pano sthn anazhthsh
  }
  if(!obj){
    return null; //An meta apo thn anazhthsh ftaseis null, eftases sthn korufh olon, dhladh to scene kai meta to scene deixnei null, ara den brikes kati
  }
  //An to object draggable pou pathsame den anhkei se auton pou paizei auth thn stigmh, dhladh den einai to pioni tou
  //Mhn ton afhseis na to epilejei
  
  draggable = obj;
  if(draggable.userData.owner !== playingCurrently){
    console.log("A Warrior without honor is not welcomed to play");
    draggable = null;
    return;
  }
  previousX = draggable.position.x;
  previousZ = draggable.position.z;
  draggable.position.y = draggable.position.y + 1.2; //1.2 υψος για να περναει παντα πανω απο τα αλλα πιονια
  highlightSelectedPawn(draggable,true);
  return draggable;
}

export async function movePawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard){
  if(!draggable){
    return;
  }
  
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse,camera);
  const found = raycaster.intersectObjects(scene.children, true);
  if(found.length > 0){
    for(let o of found){
      if(!o.object.userData.legal_move){
        continue;
      }
      const pos = new THREE.Vector3().copy(o.object.position).floor();
      draggable.position.set(pos.x, draggable.position.y,pos.z);
      draggable.userData.x = pos.x;
      draggable.userData.z = pos.z;
      draggable.userData.y = draggable.position.y;
    }
  }
}

function highlightSelectedPawn(obj, on){
  obj.traverse((child) => {
    if(!child.isMesh || !child.material){
      return;
    }
    if(child.material.emissive){
      child.material.emissive.setHex(on ? 0x998538 : 0x000001);
    }
    else{
      if(child.userData._origColor === undefined){
        child.userData._origColor = child.material.color.getHex();
      }
      child.material.color.setHex(on ? 0x998538 : child.userData._origColor);
    }
  });
}

export function forfeitGame(){
  console.log("AAAAA");
  $.ajax({
    url: FORFEIT_GAME_ENDPOINT,
    method: 'POST',
    accepts: "application/json",
    credentials: 'include',
    success: changeWindow,
  });
}

export function handleWaitingExit(){
  $.ajax({
    url: DELETE_LOBBY_AFTER_EXIT_ENDPOINT,
    method: 'DELETE',
    accepts: "application/json",
    credentials: 'include',
    success: changeWindow
  })
}

function show_error_message(data){
  const gameScreen = document.getElementById("root-window");
  console.log(gameScreen);
  if(errorTimeout !==null){
    //An to timeoute den einai null, svise to timeout
    clearTimeout(errorTimeout);
  }
  //An uparxei to error message div mesa sto DOM
  if(exists){
      exists = false;
      errorMessage.remove();
      //Svisto kai bale to exists false, dhladh oti pleon den uparxei
  }
  console.log(data.message);
  
  errorMessage = document.createElement("div");
  exists = true;//metablhth gia na doume an uparxei to errormessage div mesa sto DOM
  //profanos otan to dhmiourgoume to thetoume iso me true
  var x = data;
  errorMessage.textContent = x.message;
  errorMessage.classList.add("error-message");
  gameScreen.append(errorMessage);
  //Setaroume 2 deuterolepta timer event oste na kanoume remove to error message
  errorTimeout = setTimeout(() => {
    errorMessage.remove();
    errorTimeout = null;
  }, 2000);
}

function changeWindow(){
  console.log("a");
  window.location.href = "/lobbies";
}

