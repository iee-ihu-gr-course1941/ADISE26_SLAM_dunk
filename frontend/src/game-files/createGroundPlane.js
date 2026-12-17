import * as THREE from 'three';

export function createGroundPlane(){
  const DEG_ROTATION_MINUS_PI_OVER_TWO = -Math.PI/2;
  const groundPlanePosition = {
    x: 2,
    y: -1.07,
    z: 2
  }
  const groundPlaneGeometry = new THREE.PlaneGeometry(10,10);
  const groundPlaneMaterial = new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide,
    color: '#ffc685',
  });
  const groundPlaneMesh = new THREE.Mesh(groundPlaneGeometry,groundPlaneMaterial);
  groundPlaneMesh.rotateX(DEG_ROTATION_MINUS_PI_OVER_TWO);
  groundPlaneMesh.position.set(groundPlanePosition.x,groundPlanePosition.y,groundPlanePosition.z);
  return groundPlaneMesh;
}