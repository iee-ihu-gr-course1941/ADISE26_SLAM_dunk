import * as THREE from 'three';
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

//ΙΔΟΥ ΤΑ TEMPLES RAHHHHH!!
//θεσεις: x=2 (στη μεση του board), z=-1 για τον παικτη και z=5 για τον αντιπαλο
export const TEMPLE_POSITIONS = {
    //ΑΛΛΑΓΗ του rotationY γιατι το ασπρο temple ηταν λιγο στραβο
    player: { x: 2, z: -1, rotationY: -3 },
    opponent: { x: 2, z: 5, rotationY: 0 },
};

//γκρι μπλοκ με ιδιο μεγεθος/χρωμα/υψος με τα μπλοκ του board
export function createTempleBlocks() {
    const blocksGroup = new THREE.Group();
    for (const pos of Object.values(TEMPLE_POSITIONS)) {
        const blockGeometry = new THREE.BoxGeometry(1, 1, 1);
        const blockMaterial = new THREE.MeshStandardMaterial({
            visible: true,
            //πιο σκουρο γκρι για να ξεχωριζει απο το board
            color: "#6E6E6E",
        });
        const block = new THREE.Mesh(blockGeometry, blockMaterial);
        block.position.set(pos.x, -0.52, pos.z);
        block.receiveShadow = true;
        blocksGroup.add(block);
    }
    return blocksGroup;
}

//grid πανω στα μπλοκς
export function createTempleGrids(scene) {
    for (const pos of Object.values(TEMPLE_POSITIONS)) {
        const gridPane = new THREE.GridHelper(1, 1);
        gridPane.position.set(pos.x, 0, pos.z);
        gridPane.userData = { ground: true, x: pos.x, z: pos.z };
        scene.add(gridPane);
    }
}

//environment map: βαζουμε το αρχειο .hdr με RGBELoader (βγαινει ΚΥΡΙΟΛΕΚΤΙΚΑ μαυρο το temple χωρις αυτο),
//το ορίζουμε ως EquirectangularReflectionMapping και το βαζουμε στο scene.environment
export function loadTempleEnvironment(scene, path) {
    new RGBELoader().load(path, (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        scene.environment = texture;
        //μειωνουμε την ενταση του environment map, αλλιως φωτιζεται υπερβολικα η σκηνη
        scene.environmentIntensity = 0.1;
    });
}

//φορτωνουμε το μοντελο gltf και βαζουμε το temple στο κουτακι (επιστρεφεται ενα "Promise" με το μοντελο)
export function loadTemple(path, pos, scene, targetHeight = 1.4) {
    const loader = new GLTFLoader();
    return new Promise((resolve, reject) => {
        loader.load(
            path,
            (gltf) => {
                const model = gltf.scene;

                //προσαρμοζουμε αναλογα το υψος του μοντελου ωστε να εχει το targetHeight
                const size = new THREE.Box3()
                    .setFromObject(model)
                    .getSize(new THREE.Vector3());
                model.scale.setScalar(targetHeight / size.y);
                model.updateMatrixWorld(true);

                //ισιωνουμε το μοντελο ωστε οι πλευρες να ειναι παραλληλες με αυτες του κουτιου (η γωνια μενει σταθερη)
                model.rotation.y = THREE.MathUtils.degToRad(pos.rotationY);
                model.updateMatrixWorld(true);

                //κεντραρουμε με το κουτι γυρω απο το μοντελο και το βαζουμε στο y=0
                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                model.position.set(pos.x - center.x, 0 - box.min.y, pos.z - center.z);

                model.traverse((child) => {
                    if (!child.isMesh) return;
                    child.castShadow = true;
                });

                scene.add(model);
                resolve(model);
            },
            undefined,
            (error) => {
                console.warn("temple model not loaded", error);
                reject(error);
            },
        );
    });
}
