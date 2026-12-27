import * as THREE from 'three';
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createBoardBlocks } from '../game-files/createBoardBlocks.js';
import { createGrid } from '../game-files/createBoardGrid.js';
import { launchFireworks } from '../game-files/fireworks.js';
import { forfeitGame, getGameStatus, handleWaitingExit, movePawn, selectedPawn, startGame } from '../game-files/gameTools.js';
import { createGrass, uTime } from '../game-files/grass.js';
import { createAmbientLights, createSun } from '../game-files/lighting.js';
import { createPieces, modelsLoaded } from '../game-files/pieceFactory.js';
//γραφικα του game: καρτες, ναοι, παπυρος, ηχοι και highlight κινησεων
import { returnCameraGuide } from '../game-files/cameraControlsPopup.js';
import { cardsFactory, setCardHighlight } from '../game-files/cardsFactory.js';
import { returnConfirm } from '../game-files/confirm.js';
import { createGroundPlane } from '../game-files/createGroundPlane.js';
import { returnWinner } from "../game-files/gameWinner.js";
import { createHighlightSquares, deleteHightlightSquares, time } from '../game-files/highlightMoves.js';
import { createInfoScroll } from '../game-files/infoScroll.js';
import { returnInviteList } from "../game-files/inviteList.js";
import { createSoundEffect, createSounds, playSoundEffect } from '../game-files/sounds.js';
import { TEMPLE_POSITIONS, createTempleBlocks, createTempleGrids, loadTemple, loadTempleEnvironment } from '../game-files/temples.js';
import { playClickSound } from './clickSound.js'; //click sound effect
import { getMusicVolume } from './settings.js'; //ενταση μουσικης απ τα settings
//τα αρχεια του game βρισκονται στον φακελο public
const ASSETS = import.meta.env.BASE_URL;

async function createScene(){
  //to div mesa sto opoio tha einai to game scene mas
  //einai anejarthto apo alla divs pou tuxon na mpoune mesa sto game scene
    const canvas = document.querySelector("canvas.render");
    //το createScene καλειται και απο τον router για να μην φτιαχνεται η σκηνη δυο φορες
    if(!canvas || canvas.dataset.ready){
      return;
    }
    canvas.dataset.ready = "true";
  //XRHSHMA CONSTANTS EDO PANO
    const PAWNS_COLOR = {
        RED: "#C41E3A", //Red player piece color
        BLUE: "#1565C0", //Blue player piece color
    };
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const draggables = []; //Set gia ta pionia pou einai paralhla kai draggable
    const pieces = new Set();    //Set gia to poia pionia exoume balei mesa sthn skhnh
    const COLOR = {
      2: PAWNS_COLOR.BLUE, //Enum gia ta xromata
      1: PAWNS_COLOR.RED
    }
    const ROTATION = {
      2: {master: Math.PI, student: ((2.3*Math.PI))},
      1: {master: 0, student: -((0.7*Math.PI))}
    }
    const PAWN_TYPES = {
      master: {name: 'master',height: 0.5, factoryName: "pawn-master"},
      student: {name: 'student', height: 0.5, factoryName: "pawn-student"}
    }
    let data = null;
    let selected = null;
    let hovered = null;
    let playingCurrently = null;

    let startingGameData = await getGameStatus();
    data = startingGameData;
    
    //Button event listeners kai ids edo
    const startGameButton = document.getElementById("start-game-button");
    startGameButton.addEventListener("click",handleStartGame);

    const cameraGuideButton = document.getElementById("controls-guide-button");
    cameraGuideButton.addEventListener("click",handleOpenCameraGuide);
    const cameraGuide = returnCameraGuide();

    const inviteListButton = document.getElementById("open-friends-invites");
    inviteListButton.addEventListener("click",handleOpenInviteList);
    const inviteList = returnInviteList();

    const leaveGameButton = document.getElementById("leave-lobby-button");
    leaveGameButton.addEventListener("click",openConfirmation);
    leaveGameButton.addEventListener("click",playClickSound); //click sound effect στο Leave
    const Confirm = returnConfirm();
    
    //Gia thn dhmiourgeia mias skhnhs kanoume ena neo instance tou scene object
    const scene = new THREE.Scene();
    //Gia thn camera kanoume neo instance tou camera object
    const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        50,
    );
    //oi times einai FOV, oi diastaseis, to near kai to far clipping plane
    camera.position.z = 0; //to position einai idiothta tou Object3D superclass thn opoia thn klhronomoun ola ta antikeimena ths threejs
    camera.position.y = 6; //exei xrhsimes idiothtes opos x,y,z
    camera.position.x = 5; //auta mas epitrepoun na orisoume tis suntetagmenes x,y,z enos antikeimenou to opoio klhronomei thn Object3D
    camera.lookAt(3,0,2); //Xrhsimh idiothta cameras gia na thn baloume na koitaei ekei pou theloume arxika
    scene.add(camera); //epeita to camera instance mas prepei na mpei sto scene

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    //Gia na kanoume render mia skhnh prepei na baloume kai ena renderer object
    //Parakato dhmiourgoume ena instance tou renderer object ths Three.JS
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true, //διαφανο φοντο ωστε να φαινεται το gradient πισω απο τη σκηνη
    });
    renderer.shadowMap.enabled = true; //ENABLE SHADOWS SOS!!!
    //χρωματα για τις εικονες και τα μοντελα με χαμηλο exposure για να μην φαινονται πολυ ανοιχτα
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.render(scene, camera);

    const boardBlocks = createBoardBlocks();
    scene.add(boardBlocks);
    createGrid(scene);

    const grass = createGrass();
    scene.add(grass);

    const groundPlane = createGroundPlane();
    scene.add(groundPlane);

    const ambience = createAmbientLights();
    const sun = createSun();
    scene.add(ambience);
    scene.add(sun);

    //μουσικη background και ηχοι
    const sounds = createSounds(camera, ASSETS + "audios/background-music.mp3");
    const cardFlipSound = createSoundEffect(sounds, ASSETS + "audios/card-flip.mp3");
    const cardExchangeSound = createSoundEffect(sounds, ASSETS + "audios/card-exchange.mp3"); //ηχος οταν αλλαζουν θεση οι καρτες
    const gongStartGameSound = createSoundEffect(sounds, ASSETS + "audios/gong-start-game.mp3");
    const movePawnSound = createSoundEffect(sounds, ASSETS + "audios/pawn-move.mp3");
    const eatPawnSound = createSoundEffect(sounds, ASSETS + "audios/pawn-eat.mp3"); //ηχος για οταν τρωγεται ενα πιονι
    const winnerSoundEffect = createSoundEffect(sounds, ASSETS + "audios/winnermusic.mp3");

    //η εικονα του board πανω στα μπλοκ
    const boardTexture = new THREE.TextureLoader().load(ASSETS + "textures/board.jpg");
    boardTexture.colorSpace = THREE.SRGBColorSpace;
    const boardPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 5),
      new THREE.MeshStandardMaterial({ map: boardTexture }),
    );
    boardPlane.rotateX(-Math.PI / 2);
    boardPlane.position.set(2, -0.01, 2); //κεντρο του board 5x5 (θεσεις 0..4)
    boardPlane.receiveShadow = true;
    scene.add(boardPlane);

    //οι ναοι των δυο παικτων με το environment map
    scene.add(createTempleBlocks());
    createTempleGrids(scene);
    loadTempleEnvironment(scene, ASSETS + "hdr/environment.hdr");
    loadTemple(ASSETS + "models/player-temple/scene.gltf", TEMPLE_POSITIONS.player, scene);
    loadTemple(ASSETS + "models/opponent-temple/scene.gltf", TEMPLE_POSITIONS.opponent, scene);

    //παπυρος με τις οδηγιες
    createInfoScroll(ASSETS + "models/scroll/scene.gltf", ASSETS + "hdr/environment.hdr", {
      close: createSoundEffect(sounds, ASSETS + "audios/scroll-close.mp3"),
      reopen: createSoundEffect(sounds, ASSETS + "audios/scroll-reopen.mp3"),
    });

    //οι καρτες του καθε παικτη (μπαινουν οταν ξεκινησει το game)
    const playerCards = { 1: [], 2: [] };
    let selectedCard = null;

    let gameCards = []; //οι 5 καρτες που ειναι τωρα στη σκηνη, για να τις σβηνουμε οταν ξαναζωγραφιζουμε
    let listening = false; //αν εχουν μπει ηδη τα listeners, για να μην μπουν δυο φορες
    let capturedPawns = []; //τα πιονια που μολις φαγωθηκαν και πεφτουν/σβηνουν στο renderloop
    let secondsLeft = 0; //μετραει ποσα δευτερολεπτα μενουν στον γυρο (τα παιρνουμε απ' το backend)

    async function handleStartGame(){
      startGameButton.removeEventListener("click",handleStartGame);
      startGameButton.disabled = true;
      playSoundEffect(gongStartGameSound);
      //τα πιονια και οι καρτες ζωγραφιζονται πλεον απο την drawGame (πιο κατω)
      const result = await startGame();
      await modelsLoaded; //περιμενουμε να φορτωσουν τα πιονια
      drawGame(result);
      startListening();
    }

    //αν το game ειναι ηδη in progress το φορτωνουμε χωρις start
    async function loadExistingGame(){
      const existing = await getGameStatus();
      if(!existing || !existing.game || existing.game.status !== "in_progress"){
        return;
      }
      startGameButton.removeEventListener("click",handleStartGame);
      startGameButton.disabled = true;
      await modelsLoaded; //στο refresh τα μοντελα δεν εχουν φορτωσει ακομα, αλλιως βγαινουν μονο τα κουτακια
      drawGame(existing);
      startListening();
    }

    //ζωγραφιζει ξανα πιονια, καρτες και σειρα απο τα δεδομενα του backend
    //καλειται απο start, refresh και απο το polling
    function drawGame(newData){
      if(!newData || !newData.game){
        return;
      }
      const oldNeutralCard = data && data.game.neutral_card_id; //για να καταλαβουμε οτι αλλαξαν οι καρτες
      data = newData;
      playingCurrently = data.game.current_turn;
      renderResult(data);
      secondsLeft = getSecondsLeft(data); //με καθε νεο game state το timer ξαναπαιρνει την τιμη του backend
      showTimer(secondsLeft, data);
      //σβηνουμε ολα τα πιονια και τα ξαναφτιαχνουμε (τα φαγωμενα δεν ξαναμπαινουν)
      for(const pawn of draggables){
        //βρισκουμε το ιδιο πιονι στα νεα δεδομενα και αν εχει φαγωθει δεν το σβηνουμε αμεσως
        //το βαζουμε στα capturedPawns για να πεσει και να σβησει σιγα σιγα στο renderloop
        const newPiece = Object.values(data.game.pieces).find((piece) => piece.piece_code === pawn.userData.piece_code);
        if(newPiece && !newPiece.is_alive){
          pawn.userData.fade = 1; //1=φαινεται ολοκληρο, 0=εχει σβησει τελειως
          capturedPawns.push(pawn);
          playSoundEffect(eatPawnSound);
        }
        else{
          scene.remove(pawn);
        }
      }
      draggables.length = 0;
      pieces.clear();
      selected = null;
      for(const piece of Object.values(data.game.pieces)){
        if(!piece.is_alive){
          continue;
        }
        const colorForPlayer = COLOR[piece.owner];
        const piece_code = piece.piece_code;
        const piece_owner = piece.owner;
        const game_id = piece.game_id;
        const is_alive = piece.is_alive;
        const model = piece.type === PAWN_TYPES.master.name ? PAWN_TYPES.master.factoryName : PAWN_TYPES.student.factoryName;
        const piece_y = piece.type === PAWN_TYPES.master.name ? PAWN_TYPES.master.height : PAWN_TYPES.student.height;
        const rotation = ROTATION[piece.owner][piece.type];
        const pawn = createPieces(model,colorForPlayer,4 - piece.x,piece_y,piece.y,piece_code,game_id,piece_owner,is_alive,rotation);
        //αν σε αυτο το τετραγωνο υπαρχει πιονι που μολις φαγωθηκε αυτο το πιονι ειναι αυτο που το εφαγε
        //ξεκιναμε κατα 1.2 πιο ψηλα (οσο και στο drag) και κατεβαινει μαζι με το φαγωμενο πιονι στο renderloop
        const ateSomething = capturedPawns.some((captured) => captured.position.x === pawn.position.x && captured.position.z === pawn.position.z);
        if(ateSomething){
          pawn.userData.groundY = pawn.position.y;
          pawn.position.y = pawn.position.y + 1.2;
          pawn.userData.landing = true;
        }
        pieces.add(pawn.userData.piece_code);
        draggables.push(pawn);
        scene.add(pawn);
      }
      //το ιδιο και με τις καρτες
      scene.remove(...gameCards);
      selectedCard = null;
      createGameCards(data.game);
      if(oldNeutralCard && oldNeutralCard !== data.game.neutral_card_id){
        playSoundEffect(cardExchangeSound);
      }
      if(data.game.status === "finished"){
        showGameWinner(data,sounds,winnerSoundEffect);
        //Pername ta draggables kai to function reference ths handleSelectCard oste na akurosoume ton owner tous
        //Dhladh na mhn mporeis na ta janapiaseis, kai na akurosoume ton event listener ths kartas
        blockPiecesAndCards(draggables, handleSelectCard);
      }
      showLegalMoves();
    }

    //τα listeners και το polling μπαινουν μια φορα (ειτε απο start ειτε απο refresh)
    function startListening(){
      if(listening){
        return;
      }
      listening = true;
      window.addEventListener("pointerdown",handleSelectItem);//Function gia otan kapoios epilegei to pioni pou thelei na paijei
      //prosoxh prepei na mporei na epilejei mono ta dika tou pionia
      //to function auto tha doume pou tha mpei, mallon mesa sto gameTools.js
      window.addEventListener("mousemove", handleMovePawn);
      window.addEventListener("pointerdown",handleSelectCard);//Function gia otan kapoios epilegei thn karta pou thelei na paijei
      //prosoxh prepei na mporei na epilejei mono dikes tou kartes
      //to function auto tha doume pou tha mpei, mallon mesa sto gameTools.js
      setTimeout(pollGame, 2000); //ξεκιναει το polling
      setTimeout(countDown, 1000); //ξεκιναει η αντιστροφη μετρηση του timer
    }

    //μειωνουμε τον χρονο ανα 1 δευτερολεπτο και το εμφανιζουμε στο banner (ιδια λογικη με pollGame)
    function countDown(){
      if(!canvas.isConnected){ //οταν φευγουμε απ τη σελιδα σταματαμε
        return;
      }
      if(secondsLeft > 0){
        secondsLeft = secondsLeft - 1;
      }
      showTimer(secondsLeft, data);
      setTimeout(countDown, 1000);
    }

    //καθε 2 δευτ. ρωταμε το backend, και αν αλλαξε το game (updated_at) το ξαναζωγραφιζουμε
    async function pollGame(){
      if(!canvas.isConnected){ //φυγαμε απο τη σελιδα, σταματαμε
        return;
      }
      if(!data || !data.game){
        data = await getGameStatus();
        setTimeout(pollGame,2000);
        return;
      }
      if(data.game.status === "finished"){ //με το που τελειωνει το game σταματαμε το polling
        showGameWinner(data,sounds,winnerSoundEffect);
        blockPiecesAndCards(draggables, handleSelectCard);
        return;
      }
      const newData = await getGameStatus();
      if(newData && newData.game){ //Elegxoume an exoume nea dedomen
        const updateChanged = newData.game.updated_at !== data.game.updated_at; //Metablhtes gia ta updated at ton neon data boolean
        const statusChanged = newData.game.status !== data.game.status;
        if(updateChanged || statusChanged){ //An allaje katholou to updated at (exoume pali allagh sthn bash dhladh)
          if(newData.game.status === "in_progress"){ //an to paixnidi paizei 
            startGameButton.removeEventListener("click", handleStartGame); //Bgale to start game (dhladh na mhn kaneis reset)
            startGameButton.disabled = true; //epishs to button
            await modelsLoaded;
          }
          renderResult(newData); //an allajan ta dedomena kane render to result (grapse sto hud dhladh)
          drawGame(newData); //kane draw ta nea data tou game
        }
      }
      setTimeout(pollGame, 2000);
    }

    function handleSelectItem(event){
      selected = selectedPawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard,movePawnSound,drawGame,renderer);
      showLegalMoves();
    }

    //οι καρτες μπαινουν στις θεσεις τους με τις εικονες απο το id της καθε καρτας
    function createGameCards(game){
      const p1Card1 = cardsFactory("player1-card1", 0, 0, -3, game.p1_card1_id, true);
      const p1Card2 = cardsFactory("player1-card2", 4, 0, -3, game.p1_card2_id, true);
      for(const card of [p1Card1, p1Card2]){
        card.rotateY(Math.PI / 2);
        card.rotateZ(Math.PI / 3);
        card.rotateX(-Math.PI / 2);
      }
      const p2Card1 = cardsFactory("player2-card1", 0, 0, 7, game.p2_card1_id, true);
      const p2Card2 = cardsFactory("player2-card2", 4, 0, 7, game.p2_card2_id, true);
      for(const card of [p2Card1, p2Card2]){
        card.rotateY(Math.PI / 2);
        card.rotateZ(-Math.PI / 3);
        card.rotateX(Math.PI / 2);
      }
      const neutralCard = cardsFactory("card-neutral", -3, 0, 2, game.neutral_card_id, true);
      //κραταμε το id της καθε καρτας για να βρισκουμε τις επιτρεπτες κινησεις
      p1Card1.userData.card_id = game.p1_card1_id;
      p1Card2.userData.card_id = game.p1_card2_id;
      p2Card1.userData.card_id = game.p2_card1_id;
      p2Card2.userData.card_id = game.p2_card2_id;
      neutralCard.userData.card_id = game.neutral_card_id;
      playerCards[1] = [p1Card1, p1Card2];
      playerCards[2] = [p2Card1, p2Card2];
      scene.add(p1Card1, p1Card2, p2Card1, p2Card2, neutralCard);
      gameCards = [p1Card1, p1Card2, p2Card1, p2Card2, neutralCard]; //τις κραταμε για να τις σβηνουμε οταν ξαναζωγραφιζουμε
    }

    //highlight στα τετραγωνα που μπορει να παει το πιονι με την καρτα που εχουμε διαλεξει
    function showLegalMoves(){
      deleteHightlightSquares(scene);
      if(!selected || !selectedCard || !data){
        return;
      }
      for(const legal_moves of data.legal_moves){
        if(selected.userData.piece_code === legal_moves.piece_code && legal_moves.card_id === selectedCard.userData.card_id){
          createHighlightSquares(4 - legal_moves.x, legal_moves.y, scene, selected.userData.x, selected.userData.z);
        }
      }
    }

    //επιλογη καρτας (μονο του παικτη που παιζει) με glow και ηχο, οταν ξαναπαταμε την ιδια καρτα "ξε-επιλεγεται"
    function handleSelectCard(event){
      const myCards = playerCards[playingCurrently] || [];
      //mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      //mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      const rect = renderer.domElement.getBoundingClientRect();
      const x = event.clientX - rect.left; //afairoume ta pano kai aristera tou canvas mexri thn thesi tou pontikiou mas
      const y = event.clientY - rect.top;
      mouse.x = (x / window.innerWidth) * 2 - 1;
      mouse.y = -(y / window.innerHeight) * 2 + 1;
      
      raycaster.setFromCamera(mouse, camera);
      const found = raycaster.intersectObjects(myCards, false);
      if(found.length === 0){
        return;
      }
      const clickedCard = found[0].object;
      if(selectedCard){
        selectedCard.position.y = selectedCard.position.y - 0.25;
        selectedCard.rotateY(-(Math.PI/10));
        setCardHighlight(selectedCard, false);
      }
      selectedCard = selectedCard === clickedCard ? null : clickedCard;
      if(selectedCard){
        selectedCard.position.y = selectedCard.position.y + 0.25;
        selectedCard.rotateY(Math.PI/10);
        setCardHighlight(selectedCard, true);
        playSoundEffect(cardFlipSound);
      }
      showLegalMoves();
      return selectedCard;
    }

    function handleMovePawn(event){
       movePawn(event,mouse,camera,raycaster,canvas,scene,draggables,playingCurrently,selectedCard);
    }

    function openConfirmation(){
      Confirm.open({
        title: "Exit Game",
        message: "By clicking this button after the game has already begun you forfeit, meaning you lose the game and your opponent get the win, do you still wish to leave?",
        okText: "Ok",
        cancelText: "Cancel",
        onOk: () => handleForfeit(data),
        onCancel: () => console.log("canceled"),
      })
    }

    function handleOpenCameraGuide(){
      cameraGuide.open({
        title: "Gamera Guide",
        message: "Short guide to camera controls in the game scene",
        okText: "Ok",
      });
    }

    function handleOpenInviteList(){
      inviteList.open({
        title: "Friends",
        gameId: startingGameData.game.id,
        gameMode: startingGameData.game.mode,
        onCancel: () => console.log("closed")
      });
    }

    const clock = new THREE.Clock();
    const renderloop = () => {
      //οταν φυγουμε απο τη σελιδα του game σταματαει η μουσικη και το render
      if(!canvas.isConnected){
        if(sounds.backgroundSound.isPlaying){
          sounds.backgroundSound.stop();
        }
        return;
      }

      //το πιονι που εφαγε κατεβαινει σε καθε frame με την ιδια ταχυτητα με το φαγωμενο μεχρι να φτασει στο εδαφος
      for(const pawn of draggables){
        if(pawn.userData.landing){
          pawn.position.y -= 0.05;
          if(pawn.position.y <= pawn.userData.groundY){
            pawn.position.y = pawn.userData.groundY;
            pawn.userData.landing = false;
          }
        }
      }
      //σε καθε frame τα φαγωμενα πιονια κατεβαινουν λιγο πιο κατω και γινονται πιο διαφανα
      for(const pawn of capturedPawns){
        pawn.position.y -= 0.05; //ιδια ταχυτητα με το πιονι που το εφαγε, μενουν παντα 1.2 μακρια
        pawn.userData.fade -= 0.05;
        pawn.traverse((child) => {
          if(child.isMesh){
            child.material.transparent = true;
            child.material.opacity = pawn.userData.fade;
          }
        });
        if(pawn.userData.fade <= 0){
          scene.remove(pawn); //οταν σβησει τελειως το πιονι βγαινουμε απο τη σκηνη
        }
      }

      uTime.value = clock.getElapsedTime();
      time.value = clock.getElapsedTime();
      capturedPawns = capturedPawns.filter((pawn) => pawn.userData.fade > 0); //κραταμε μονο οσα δεν εχουν σβησει ακομα
      controls.update(); //Poly sos, an theloume na kanoume smooth ta orbit controls prepei na kanoume thn update function tous
      renderer.render(scene, camera);
      window.requestAnimationFrame(renderloop);
    }

    window.addEventListener("resize", () =>{
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    renderloop();
    loadExistingGame(); //αν το game τρεχει ηδη (πχ μετα απο refresh) το φορτωνουμε
    startListening(); //Gia na mhn kanei refresh o 2os paikths pou den jekinaei to game
}

function handleForfeit(data){
  if(data.game.status === "waiting"){
    handleWaitingExit();
    return;
  }
  else{
    forfeitGame();
  }
}


function renderResult(data){
  const gameMode = data.game.mode;
  const gameStatus = data.game.status;
  const status = document.getElementById("game-status");
  const convertedStatusText = gameStatus.replace("_"," ");
  status.textContent = convertedStatusText;
  const classOfGameStatus = decideGameStatusColor(gameStatus);
  status.classList.remove("in_progress","waiting","finished");
  status.classList.add(classOfGameStatus);
  document.getElementById("game-mode").textContent = gameMode;
  const playingCurrently = data.game.current_turn;
  const player2 = playingCurrently === 2;
  const textCurrenltyPlaying = document.getElementById("currently-playing-text");
  const orb = document.getElementById("currently-playing-orb");
  let name = player2 ? data.game.p2_username : data.game.p1_username;
  textCurrenltyPlaying.textContent = "Playing: " + name;
  //βγαζουμε το παλιο χρωμα πριν βαλουμε το νεο, γιατι η σειρα αλλαζει
  orb.classList.remove("banner-color-blue", "banner-color-red");
  if(player2){
    orb.classList.add("banner-color-blue");
  }
  else{
    orb.classList.add("banner-color-red");
  }
  document.getElementById("playerblue-username").textContent = data.game.p2_username;
  document.getElementById("playerred-username").textContent = data.game.p1_username;
}

//ποσα δευτερα μενουν στον γυρο = ποτε ληγει ο γυρος (turn_expires_at) - τι ωρα ειναι στον server (server_time)
//παιρνουμε την ωρα του server γιατι αν παιρναμε του υπολογιστη μας μπορει να υπηρχε καθυστερηση
function getSecondsLeft(data){
  if(!data.game.turn_expires_at){ //πριν το start δεν υπαρχει χρονος
    return 0;
  }
  const expires = new Date(data.game.turn_expires_at.replace(" ", "T")); //απ την ημερομηνια που στελνει το backend κραταμε μονο την ωρα και μετατρεπουμε το κειμενο σε date object
  const now = new Date(data.server_time.replace(" ", "T")); 
  return Math.max(0, Math.round((expires - now)/1000)); //μετατροπη απο ms σε δευτερολεπτα και ποτε κατω απο 0
}

//γραφουμε τον χρονο σε μορφη: λεπτα:δευτερολεπτα
function showTimer(secondsLeft, data){
  const timer = document.getElementById("turn-timer");
  if(!data || data.game.status !== "in_progress"){
    timer.textContent = "";
    return;
  }
  const minutes = Math.floor(secondsLeft/60); //για να βγει δεκαδικος
  const seconds = secondsLeft%60;
  timer.textContent = "Time left: " + minutes + ":" + String(seconds).padStart(2, "0"); //παντα 2 ψηφια στα δευτερολεπτα και αμα δεν υπαρχει 2ο βαζουμε το 0
}

function decideGameStatusColor(status){
  let styling = '';
  switch(status){
    case 'in_progress':
      styling = 'in_progress';
      break;
    case 'in progress':
      styling = 'in_progress';
      break;
    case 'waiting':
      styling = 'waiting';
      break;
    case 'finished':
      styling = 'finished';
      break;
  }
  console.log(styling,status);
  return styling;
}

function showGameWinner(data,sounds,winnerSoundEffect){
  if(sounds.backgroundSound.isPlaying){
    sounds.backgroundSound.stop();
  }
  winnerSoundEffect.setVolume(getMusicVolume()); //εφαρμοζουμε την ενταση μουσικης απ τα settings
  playSoundEffect(winnerSoundEffect);
  const winnerPopup = returnWinner();
  winnerPopup.open({
    winner: data.game.winner_username,
    winType: data.game.win_type,
  });
  launchFireworks();
}

function blockPiecesAndCards(draggables,handleSelectCard){
  let i = 0;
  for(i=0;i<draggables.length;i++){
    draggables[i].userData.owner = null;
  }
  window.removeEventListener("pointerdown",selectedPawn);
  window.removeEventListener("pointerdown",handleSelectCard);
  window.removeEventListener("pointerdown",movePawn);
}

window.createScene = createScene;
window.addEventListener('DOMContentLoaded', () => {
  window.createScene();
});
