import * as THREE from 'three';
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { playSoundEffect } from "./sounds.js"; //ηχοι του X και του "Show info"
import { getHideInfo } from "../js/settings.js"; //αν το info ειναι κρυμμενο απο τα settings

//ΑΚΟΥΣΑΤΕ ΑΚΟΥΣΑΤΕ! ΙΔΟΥ ο θαυματουργος παπυρος με τις οδηγιες του παιχνιδιου!
//φτιαχνεται σε δικο του canvas οπου απο πανω μπαινει κειμενο σε HTML, ενα Χ για κλεισιμο και ενα κουμπι "Show info" για επανεμφανιση

const RULES_TITLE = "How to play";
const RULES = [
    "Your goal is to capture the enemy's Master or move your own Master to the enemy's temple",
    "Pick one of your 2 move cards and move a piece as the card shows",
    "You can move onto an enemy piece to capture it",
    "After moving, swap your used card with the spare card",
];

//μεγεθος του παπυρου
const SCROLL_WIDTH = 500;
const SCROLL_HEIGHT = 414;

export function createInfoScroll(modelPath, hdrPath, scrollSounds) { //φορτωνουμε και τους ηχους του scroll οταν ανοιγει/κλεινει
    //το κουτι που περιεχει τον παπυρο, το κειμενο και το X
    const box = document.createElement("div");
    Object.assign(box.style, {
        position: "fixed",
        //αρνητικες τιμες γιατι το μοντελο εχει κενο μεσα στο κουτι
        right: "-30px",
        bottom: "-24px",
        width: SCROLL_WIDTH + "px",
        height: SCROLL_HEIGHT + "px",
        zIndex: "10",
    });

    //canvas για τον παπυρο
    const scrollCanvas = document.createElement("canvas");
    Object.assign(scrollCanvas.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
    });
    box.appendChild(scrollCanvas);

    //κειμενο οδηγιων πανω απο τον παπυρο
    const text = document.createElement("div");
    Object.assign(text.style, {
        position: "absolute",
        //το κειμενο μενει μεσα στο χαρτι
        left: "27%",
        right: "16%",
        top: "27%",
        bottom: "26%",
        //κεντραρισμα κειμενου μεσα στο χαρτι (οριζοντια και καθετα)
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        overflow: "hidden",
        color: "#2b1b0a",
        font: "13.5px/1.3 Georgia, serif",
        pointerEvents: "none",
    });

    const title = document.createElement("div");
    title.textContent = RULES_TITLE;
    Object.assign(title.style, {
        fontWeight: "bold",
        fontSize: "19px",
        marginBottom: "4px",
        textAlign: "center",
    });

    text.appendChild(title);
    const list = document.createElement("ul");
    Object.assign(list.style, { margin: "0", paddingLeft: "16px" });
    for (const rule of RULES) {
        const item = document.createElement("li");
        item.textContent = rule;
        list.appendChild(item);
    }
    text.appendChild(list);
    box.appendChild(text);

    //κουμπι X
    const closeButton = document.createElement("button");
    closeButton.textContent = "X";
    Object.assign(closeButton.style, {
        position: "absolute",
        top: "12%",
        right: "14.5%",
        width: "36px",
        height: "36px",
        borderRadius: "50%",
        border: "3px solid #d41111",
        background: "#d41111",
        color: "#fff",
        font: "bold 18px Arial, sans-serif",
        textShadow: "0 2px 3px rgba(0, 0, 0, 0.8)",
        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.4)",
        cursor: "pointer",
        padding: "0",
        zIndex: "2",
    });
    box.appendChild(closeButton);

    //κουμπι "Show info"
    const showButton = document.createElement("button");
    showButton.textContent = "Show info";
    Object.assign(showButton.style, {
        position: "fixed",
        right: "24px",
        bottom: "24px",
        zIndex: "10",
        display: "none",
        padding: "16px 36px",
        font: "24px Inter, Arial, sans-serif",
        color: "#000",
        border: "1px solid #070606",
        background: "linear-gradient(to bottom, #d56502, #c58700)",
        boxShadow: "0 3px 8px rgba(0, 0, 0, 0.35)",
        cursor: "pointer",
    });

    closeButton.addEventListener("click", () => {
        box.style.display = "none";
        showButton.style.display = "block";
        if (scrollSounds) playSoundEffect(scrollSounds.close); //ηχος x close
    });

    showButton.addEventListener("click", () => {
        box.style.display = "block";
        showButton.style.display = "none";
        if (scrollSounds) playSoundEffect(scrollSounds.reopen); //ηχος scroll reopen
    });

    //μπαινουν μεσα στη σελιδα του game ωστε να φευγουν οταν ο router αλλαζει σελιδα
    const gamePage = document.getElementById("root-window") || document.body;
    gamePage.appendChild(box);
    gamePage.appendChild(showButton);
    //αν στα settings εχουμε επιλεξει Hide info ο παπυρος ξεκιναει κλειστος
    if (getHideInfo()) {
        box.style.display = "none";
        showButton.style.display = "block";
    }

    //renderer/σκηνη/καμερα για τον παπυρο (μονο στατικη εικονα)
    const renderer = new THREE.WebGLRenderer({
        canvas: scrollCanvas,
        antialias: true,
        alpha: true,
    });

    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(SCROLL_WIDTH, SCROLL_HEIGHT, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        30,
        SCROLL_WIDTH / SCROLL_HEIGHT,
        0.1,
        50,
    );
    camera.position.set(0, 0, 6);

    //environment map (.hdr) για τη σκηνη του παπυρου
    new RGBELoader().load(hdrPath, (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        scene.environment = texture;
        renderer.render(scene, camera);
    });

    //φορτωση μοντελου/μεγεθος να χωραει στο κουτι/κεντραρισμα
    new GLTFLoader().load(modelPath, (gltf) => {
        const model = gltf.scene;
        //ο παπυρος ειναι οριζοντιος, τον στρεφουμε να κοιταει την καμερα
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);
        const size = new THREE.Box3()
            .setFromObject(model)
            .getSize(new THREE.Vector3());
        model.scale.setScalar(3 / Math.max(size.x, size.y));
        model.updateMatrixWorld(true);
        const center = new THREE.Box3()
            .setFromObject(model)
            .getCenter(new THREE.Vector3());
        model.position.sub(center);
        scene.add(model);
        renderer.render(scene, camera);
    });
}
