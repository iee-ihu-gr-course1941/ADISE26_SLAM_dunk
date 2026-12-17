import * as THREE from 'three';

const intensity = {
  ambient: 0.3,
  directional: 3.0
}
const positionDirectional = {
  x:10,
  y:10,
  z:10
}
const mapSize = {
  width:2048,
  height:2048
}
export function createAmbientLights(){
  const ambience = new THREE.AmbientLight("#ffffff", intensity.ambient);
  return ambience;
}

export function createSun(){
  const sun = new THREE.DirectionalLight('#FFDAB0', intensity.directional);
  sun.position.set(positionDirectional.x, positionDirectional.y, positionDirectional.z);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mapSize.width, mapSize.height);
  sun.shadow.bias = -0.0005;
  return sun;
}