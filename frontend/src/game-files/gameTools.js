import * as THREE from 'three';
console.log(THREE);
const GET_GAME_STATE_ENDPOINT = "http://127.0.0.1:8000/api/v1/game";
const START_GAME_ENDPOINT = "http://127.0.0.1:8000/api/v1/game/start";
const FORFEIT_GAME_ENDPOINT = "";
const MOVE_ENDPOINT = "http://127.0.0.1:8000/api/v1/game/move";
let data = null;
let draggable = null;
let hovered = null;
console.log(token);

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
      throw new Error("Failed to load game state");
    }
    data = await response.json();
    console.log(data);
    return data;
  } catch(error){
    console.log(error);
  }
}

async function move(piece_code,card_id,x,y){
  let data = {piece_code: piece_code, card_id: card_id, x: x, y:y};
  let sendData = JSON.stringify(data);
  console.log(sendData);
  try{
    const response = await fetch(MOVE_ENDPOINT,{
      method: 'POST',
      credentials: 'include',
      headers:{
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: sendData
    });
    if(!response.ok){
      throw new Error("Failed to load game state");
    }
    getGameStatus();
  } catch(error){
    console.log(error);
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
  } catch(error){
    console.log(error);
  }
}



export function selectedPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently){
  if(draggable){ //An exoume kapoio pioni epilegemeno, to afhnoume
    highlightSelectedPawn(draggable,false);
    draggable.position.y = draggable.position.y - 0.5;
    draggable = null;
    return;
  }
  //O parakato kodikas einai gia na metatrepsoume tis suntetagmenes tou mouse se kanonikpoihmenes anamesa sto -1 kai 1
  //Mhn me rotate giati douleuei mathimatika, apla douleuei
  //An theloume na allajoume megethos tou canvas profanos to window.innerWidth/innerHeight prepei na to kanoume analogo tou megethous tou canvas mas
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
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
  draggable.position.y = draggable.position.y + 0.5;
  highlightSelectedPawn(draggable,true);
  return draggable;
}

export function movePawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard){
  if(!draggable){
    return;
  }
  let previousX = draggable.position.x;
  let previousZ = draggable.position.z;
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
  if(previousX != draggable.position.x || previousZ != draggable.position.z){
    move(draggable.userData.piece_code,selectedCard.userData.card_id,draggable.position.x,draggable.position.z);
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


