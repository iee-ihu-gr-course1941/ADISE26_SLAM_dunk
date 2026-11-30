import * as THREE from "three";
console.log(THREE);

export const CARD_WIDTH = 2;
//υψος συμφωνο με την αναλογια της εικονας
export const CARD_HEIGHT = 3.3;
export const CARD_THICKNESS = 0.03;

//κοινη συναρτηση που φτιαχνει μια καρτα με παχος (το παχος μετραει μαλλον.. χα..) και 6 επιφανειες: [+X, -X, +Y, -Y, +Z, -Z] (πρακτικα ειναι σαν λεπτο "κουτι")
//το +Z ειναι η πανω οψη της καρτας και το -Z η πισω (οι 4 πλευρες μοιραζονται μια επιφανεια)
const createCard = (assetId, x, y, z) => {
    const DEG_PI_OVER_TWO_ROTATION = -Math.PI / 2;
    const geometry = new THREE.BoxGeometry(
        CARD_WIDTH,
        CARD_HEIGHT,
        CARD_THICKNESS,
    );
    const sideMaterial = new THREE.MeshBasicMaterial({ color: "#D3D3D3" });
    const faceMaterial = new THREE.MeshBasicMaterial({ color: "#D3D3D3" });
    const backMaterial = new THREE.MeshBasicMaterial({ color: "#D3D3D3" });
    const board = new THREE.Mesh(geometry, [
        sideMaterial,
        sideMaterial,
        sideMaterial,
        sideMaterial,
        faceMaterial,
        backMaterial,
    ]);
    board.receiveShadow = true;
    board.castShadow = true;
    board.name = assetId;
    board.rotateX(DEG_PI_OVER_TWO_ROTATION);
    board.position.set(x, y, z);
    return board;
};

const pieces = {
    "player1-card1": (x, y, z) => createCard("player1-card1", x, y, z),
    "player1-card2": (x, y, z) => createCard("player1-card2", x, y, z),
    "player2-card1": (x, y, z) => createCard("player2-card1", x, y, z),
    "player2-card2": (x, y, z) => createCard("player2-card2", x, y, z),
    "card-neutral": (x, y, z) => createCard("card-neutral", x, y, z),
};

//το cardId ειναι το id της καρτας που παιρνουμε απ το base
//showFace=true για να βλεπουμε την εικονα αν ειναι δικη μας και false αν ειναι του αντιπαλου (βλεπουμε την πισω οψη)
export function cardsFactory(assetId, x, y, z, cardId, showFace = true) {
    if (assetId in pieces) {
        const card = pieces[assetId](x, y, z);
        //βαζουμε εικονες αναλογα το id της καρτας
        if (cardId !== undefined) {
            setCardTextures(card, cardId, showFace);
        }
        return card;
    } else {
        console.warn("piece id not found");
        return undefined;
    }
}

//ιδιο ονομα με την παλια συναρτηση του cardsFactory
export const createCards = cardsFactory;

//texture καρτας στην μπροστα οψη
export function setCardImage(card, texture) {
    if (!Array.isArray(card.material)) {
        console.warn(`setCardImage: ${card.name} has no per-face materials.`);
        return;
    }
    const faceMat = card.material[4];
    faceMat.map = texture;
    faceMat.color.set(0xffffff);
    faceMat.needsUpdate = true;
}

//texture καρτας στην πισω οψη
export function setCardBackImage(card, texture) {
    if (!Array.isArray(card.material)) {
        console.warn(`setCardBackImage: ${card.name} has no per-face materials.`);
        return;
    }
    const backMat = card.material[5];
    backMat.map = texture;
    backMat.color.set(0xffffff);
    backMat.needsUpdate = true;
}

//μετατροπη του id της καρτας σε ονομα
export function getCardName(cardId) {
    switch (cardId) {
        case 1:
            return "frog";
        case 2:
            return "rabbit";
        case 3:
            return "goose";
        case 4:
            return "rooster";
        case 5:
            return "horse";
        case 6:
            return "ox";
        case 7:
            return "eel";
        case 8:
            return "cobra";
        case 9:
            return "dragon";
        case 10:
            return "tiger";
        case 11:
            return "elephant";
        case 12:
            return "crab";
        case 13:
            return "mantis";
        case 14:
            return "monkey";
        case 15:
            return "boar";
        case 16:
            return "crane";
        default:
            console.warn("card id not found", cardId);
            return null;
    }
}

//φορτωση εικονας καρτας απο το public/cards και γυρισμενη κατα 90 μοιρες
const cardLoader = new THREE.TextureLoader();
//rotation για την πισω μερια για να μην φαινεται αναποδα το logo
function loadCardTexture(fileName, rotation) {
    const texture = cardLoader.load(import.meta.env.BASE_URL + "cards/" + fileName);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.center.set(0.5, 0.5);
    texture.rotation = rotation;
    return texture;
}

//λευκο glow (ΟΥ- Α- ΟΥ) -> πρακτικα ενα λευκο ορθογωνιο (canvas) που με shadowBlur γινονται πιο smooth οι ακρες και δεν φαινεται σαν ορθογωνιο 
const GLOW_SIZE = 0.8; //μεγεθος του glow
function createGlowTexture() {
    const pixelsPerUnit = 100;
    const canvas = document.createElement("canvas");
    canvas.width = (CARD_WIDTH + GLOW_SIZE) * pixelsPerUnit;
    canvas.height = (CARD_HEIGHT + GLOW_SIZE) * pixelsPerUnit;
    const ctx = canvas.getContext("2d");
    const margin = (GLOW_SIZE / 2) * pixelsPerUnit;
    ctx.shadowColor = "white";
    ctx.shadowBlur = 35;
    ctx.fillStyle = "white";
    //2 φορες για πιο εντονο glow (smort)
    ctx.fillRect(margin, margin, canvas.width - margin * 2, canvas.height - margin * 2);
    ctx.fillRect(margin, margin, canvas.width - margin * 2, canvas.height - margin * 2);
    return new THREE.CanvasTexture(canvas);
}

//οταν διαλεγουμε καρτα φαινεται ενα πιο μεγαλο διαφανο επιπεδο πισω απο την καρτα ωστε να φαινεται μονο γυρω γυρω
export function setCardHighlight(card, on) {
    let glow = card.getObjectByName("card-glow");
    if (!glow) {
        glow = new THREE.Mesh(
            new THREE.PlaneGeometry(CARD_WIDTH + GLOW_SIZE, CARD_HEIGHT + GLOW_SIZE),
            new THREE.MeshBasicMaterial({
                map: createGlowTexture(),
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide,
                toneMapped: false, //για να μενει καθαρο λευκο
            }),
        );
        glow.name = "card-glow";
        card.add(glow);
    }
    glow.visible = on;
}

//showFace=true για μπροστα εικονα και back πισω, showFace=false για back και στις δυο πλευρες
function setCardTextures(card, cardId, showFace) {
    const name = getCardName(cardId);
    const backTexture = loadCardTexture("back.png", -Math.PI/2);
    if (showFace && name) {
        setCardImage(card, loadCardTexture(name + ".png", Math.PI/2));
    } else {
        setCardImage(card, loadCardTexture("back.png", Math.PI/2));
    }
    setCardBackImage(card, backTexture);
}
