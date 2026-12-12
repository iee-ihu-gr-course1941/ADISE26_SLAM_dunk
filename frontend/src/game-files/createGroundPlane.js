import * as THREE from 'three';

export function createGroundPlane(){
  const groundPlaneGeometry = new THREE.PlaneGeometry(10,10);
  const groundPlaneMaterial = new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide,
    color: '#ffc685',
  });
  const groundPlaneMesh = new THREE.Mesh(groundPlaneGeometry,groundPlaneMaterial);
  groundPlaneMesh.rotateX(-Math.PI/2);
  groundPlaneMesh.position.set(2,-1.07,2);
  return groundPlaneMesh;
}