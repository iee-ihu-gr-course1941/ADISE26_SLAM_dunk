import * as THREE from "three";
console.log(THREE);

const highlightSquares = [];
export function deleteHightlightSquares(scene) {
    for (const mesh of highlightSquares) {
        scene.remove(mesh);
    }
    highlightSquares.length = 0;
}

export function createHighlightSquares(x, z, scene, px, pz) {
    console.log(px, pz);
    const DEG_PI_OVER_TWO_ROTATION = -Math.PI / 2;
    const moveSquareGeometry = new THREE.PlaneGeometry(1, 1);
    const moveSquareMaterial = new THREE.MeshStandardMaterial({
        color: "#FFDD29",
    });
    const playerSquareMaterial = new THREE.MeshStandardMaterial({
        color: "#02D91A",
    });
    const moveSquare = new THREE.Mesh(moveSquareGeometry, moveSquareMaterial);
    const playerSquare = new THREE.Mesh(
        moveSquareGeometry,
        playerSquareMaterial,
    );
    moveSquare.position.set(x, 0, z);
    playerSquare.position.set(px, 0, pz);
    moveSquare.rotateX(DEG_PI_OVER_TWO_ROTATION);
    playerSquare.rotateX(DEG_PI_OVER_TWO_ROTATION);
    highlightSquares.push(moveSquare);
    highlightSquares.push(playerSquare);
    highlightSquares.userData = { legal_move: true };
    console.log(highlightSquares.userData);
    scene.add(moveSquare);
    scene.add(playerSquare);
}
