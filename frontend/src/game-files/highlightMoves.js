import * as THREE from 'three';
import fragmentShader from "../shaders/fragment-move-square.glsl?raw";
import vertexShader from "../shaders/vertex-move-square.glsl?raw";


export const time ={value:0.0};
const highlightSquares = [];
export function deleteHightlightSquares(scene) {
    for (const mesh of highlightSquares) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
    }
    highlightSquares.length = 0;
}

export function createHighlightSquares(x, z, scene, px, pz) {
    console.log(px, pz);
    const moveSquareGeometry = new THREE.BoxGeometry(1, 1, 1);
    const moveSquareMaterial = new THREE.ShaderMaterial({
        uniforms:{
          uColor: {value: new THREE.Color('#FAAB00')},
          uTime: time,
          uSelected: {value: 1.0},
          uIntensity: {value: 2.5},
          uHeight: {value: 0.5}
        },
        fragmentShader: fragmentShader,
        vertexShader: vertexShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    const playerSquareMaterial = new THREE.ShaderMaterial({
        uniforms:{
          uColor: {value: new THREE.Color('#008AE6')},
          uTime: time,
          uSelected: {value: 1.0},
          uIntensity: {value: 2.5},
          uHeight: {value: 0.5}
        },
        fragmentShader: fragmentShader,
        vertexShader: vertexShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    const moveSquare = new THREE.Mesh(moveSquareGeometry, moveSquareMaterial);
    const playerSquare = new THREE.Mesh(
        moveSquareGeometry,
        playerSquareMaterial,
    );
    moveSquare.position.set(x, 0.5, z);
    moveSquare.userData = { legal_move: true };
    playerSquare.position.set(px, 0.5, pz);
    highlightSquares.push(moveSquare);
    highlightSquares.push(playerSquare);
    scene.add(moveSquare);
    scene.add(playerSquare);
}
