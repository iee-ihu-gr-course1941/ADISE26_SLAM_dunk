import * as THREE from 'three';
console.log(THREE);
//Constants gia tis kartes
const DEG_PI_OVER_TWO_ROTATION = -Math.PI / 2;
const cardGeometry = new THREE.PlaneGeometry(2,3); //Oles oi kartes exoun tis idies diastaseis
const cardMaterial = new THREE.MeshStandardMaterial({ //Oles oi kartes exoun koino material
  color: '#FFFFFF',
  side: THREE.DoubleSide
});
const card = new THREE.Mesh(cardGeometry,cardMaterial); //Ftiaxnoume 1 instances kai to xrhsimopoioume polles fores
card.receiveShadow = true; //Shadow
card.rotateX(DEG_PI_OVER_TWO_ROTATION);
//Endexomenos na allajoume to userData ths kartas gia kathe karta na jexorizei

const cards = {
      "player1-card1":(x,y,z) => {
        card.position.set(x,y,z);
        return card;
      },
      "player1-card2":(x,y,z) => {
        card.position.set(x,y,z);
        return card;
      },
      "player2-card1":(x,y,z) => {
        card.position.set(x,y,z);
        return card;
      },
      "player2-card2":(x,y,z) => {
        card.position.set(x,y,z);
        return card;
      },
      "neutral-card":(x,y,z) => {
        card.position.set(x,y,z);
        return card;
      }   
}

export function createCards(assetId,x,y,z){
  if(assetId in cards){
    return cards[assetId](x,y,z);
  }
  else{
    console.warn("Card does not exist");
    return undefined;
  }
}