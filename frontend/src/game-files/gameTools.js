import * as THREE from 'three';
console.log(THREE);
const GET_GAME_STATE_ENDPOINT = "";
const START_GAME_ENDPOINT = "http://127.0.0.1:8000/api/v1/game/start";
const FORFEIT_GAME_ENDPOINT = "";
const MOVE_ENDPOINT = "";
let tokenApps = sessionStorage.getItem("token");
let token = JSON.parse(tokenApps);
let data = null;
console.log(token);

export async function startGame(){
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
    return data;
  } catch(error){
    console.log(error);
  }
}

export function selectedPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently){

}



