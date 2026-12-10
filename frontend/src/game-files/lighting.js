import * as THREE from 'three';

export function createAmbientLights(){
  const ambience = new THREE.AmbientLight("#ffffff", 0.3);
  return ambience;
}

export function createSun(){
  const sun = new THREE.DirectionalLight('#FFDAB0', 3.0);
  sun.position.set(10, 10, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  return sun;
}