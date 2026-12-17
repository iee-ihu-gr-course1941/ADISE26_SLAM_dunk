import * as THREE from 'three';

export function createGrid(scene){
  const positionOfPaneY = {y:0}
  let i = 0;
  let j = 0;
  for(i = 0;i < 5; i++){
    for(j = 0;j < 5; j++){
      const pane = new THREE.GridHelper(1,1);
      pane.position.set(i,positionOfPaneY.y,j);
      pane.userData = {ground: true, x:i , z:j};
      scene.add(pane);
    }
  }
}
