import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
let masterTemplate = null;
let studentTemplate = null;
//OBJLoaders edo pano gia na kanoume load obj 3d antikeimena
const masterloader = new OBJLoader();
masterloader.setPath('/models/master/');

const studentLoader = new OBJLoader();
studentLoader.setPath('/models/student/');

//loadAsync αντι για load για να ξερουμε ποτε τελειωσε το load
//το modelsLoaded τελειωνει οταν φορτωσουν και τα δυο μοντελα (το περιμενει το game.js πριν ζωγραφισει τα πιονια)
//to parakato jekinaei 2 async loads parallhla
//to promise all perimenei mexri na kanoun resolve kai ta 2 promises, an 1 apotuxei, olo kanei fail
//Epeita dinoume stis metablhtes master kai student tis metablhtes master template kai student template, otan ginontai resolve ta promises
export const modelsLoaded = Promise.all([
  masterloader.loadAsync('master.obj'),
  studentLoader.loadAsync('student.obj'),
]).then(([master, student]) => {
  masterTemplate = master;
  studentTemplate = student;
});

const DEG_ROTATION_MINUS_PI_OVER_TWO = -Math.PI/2;
const scaleOfPawns = 0.02;
const yPosition = -0.5;

const pieces = {
    "pawn-master":(color,x,y,z, piece_code, game_id, owner, is_alive,rotation) => {
      const master = new THREE.Group();
      const hitboxGeometry = new THREE.BoxGeometry(0.5,1.65,0.5);
      const hitboxMaterial = new THREE.MeshBasicMaterial({
        visible: false,
        wireframe: true
      });
      const hitbox = new THREE.Mesh(hitboxGeometry,hitboxMaterial);
      master.add(hitbox);
      const masterPawnMaterial = new THREE.MeshStandardMaterial({
          color: color,
          side: THREE.DoubleSide
      });
     
      if(masterTemplate){
        const masterPawnGeometry = masterTemplate.clone(true);
        masterPawnGeometry.rotateX(DEG_ROTATION_MINUS_PI_OVER_TWO);
        masterPawnGeometry.rotateZ(rotation);
        masterPawnGeometry.position.y = yPosition;
        masterPawnGeometry.scale.setScalar(scaleOfPawns);
        masterPawnGeometry.traverse((child) => {
          if(child.isMesh){
            child.material = masterPawnMaterial;
            child.castShadow = true;
          }
        });
        master.add(masterPawnGeometry);
      }

      master.position.set(x,y,z);
      master.userData = {
          id: "pawn-master",
          x: x,
          y: y,
          z: z,
          name: "master",
          draggable: true,
          game_id: game_id,
          owner: owner,
          piece_code: piece_code,
          is_alive: is_alive
      };
      return master;
    },
    "pawn-student":(color,x,y,z, piece_code, game_id, owner, is_alive,rotation) => {
      const student = new THREE.Group();
      const hitboxGeometry = new THREE.BoxGeometry(0.5,1,0.5);
      const hitboxMaterial = new THREE.MeshBasicMaterial({
        visible: false,
        wireframe: true
      });
      const hitbox = new THREE.Mesh(hitboxGeometry,hitboxMaterial);
      student.add(hitbox);

      const studentPawnMaterial = new THREE.MeshStandardMaterial({
          color: color,
          side: THREE.DoubleSide
      });

      if(studentTemplate){
        const studentPawnGeometry = studentTemplate.clone(true);
        studentPawnGeometry.rotateX(DEG_ROTATION_MINUS_PI_OVER_TWO);
        studentPawnGeometry.rotateZ(rotation);
        studentPawnGeometry.position.y = yPosition;
        studentPawnGeometry.scale.setScalar(scaleOfPawns);
        studentPawnGeometry.traverse((child) => {
          if(child.isMesh){
            child.material = studentPawnMaterial;
            child.castShadow = true;
          }
        });
        student.add(studentPawnGeometry);
      }

      student.position.set(x,y,z);
      student.userData = {
          id: "pawn-student",
          x: x,
          y: y,
          z: z,
          name: "student",
          draggable: true,
          game_id: game_id,
          owner: owner,
          piece_code: piece_code,
          is_alive: is_alive
      };
      return student;
    }
};

export function createPieces(assetId,color,x,y,z, piece_code, game_id, owner, is_alive, rotation){
  if(assetId in pieces){
    return pieces[assetId](color,x,y,z,piece_code, game_id, owner, is_alive,rotation);
  }
  else{
    console.warn("Not a piece of the game");
    return undefined;
  }
}