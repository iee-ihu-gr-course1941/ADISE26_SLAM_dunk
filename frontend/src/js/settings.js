import { playClickSound } from "./clickSound.js";
window.initSettings = initSettings; //για να την καλει ο router οταν ανοιγει η σελιδα settings

//ενταση μουσικης απο 0 εως 1 (0 αν ειναι mute)
export function getMusicVolume() {
  if (localStorage.getItem("muteAll") === "true") return 0;
  return Number(localStorage.getItem("musicVolume") ?? 100) / 100;
}

//ενταση των sound effects απο 0 εως 1 (0 αν ειναι mute)
export function getSfxVolume() {
  if (localStorage.getItem("muteAll") === "true") return 0;
  return Number(localStorage.getItem("sfxVolume") ?? 100) / 100;
}

//ρυθμιση για οταν ο παικτης δεν θελει να ανοιγει ο παπυρος με τις οδηγιες
export function getHideInfo() {
  return localStorage.getItem("hideInfo") === "true";
}

export function initSettings() {
  const page = document.getElementById("settings-page");
  if (!page) return; //αν δεν ειμαστε στην σελιδα settings σταματαμε

  const music = document.getElementById("music-volume");
  const sfx = document.getElementById("sfx-volume");
  const mute = document.getElementById("mute-all");
  const hideInfo = document.getElementById("hide-info");

  //δειχνουμε τις αποθηκευμενες τιμες (αν δεν υπαρχουν αυτοματα ειναι στο 100 και ολα off)
  music.value = localStorage.getItem("musicVolume") ?? 100;
  sfx.value = localStorage.getItem("sfxVolume") ?? 100;
  mute.checked = localStorage.getItem("muteAll") === "true";
  hideInfo.checked = getHideInfo();

  const musicIcon = document.getElementById("music-icon");
  const sfxIcon = document.getElementById("sfx-icon");
  musicIcon.src = decideMusicIcon(music.value);
  sfxIcon.src = decideSfxIcon(sfx.value);

  //διπλα σε καθε slider φαινεται η τιμη του σε %
  const musicValue = document.getElementById("music-value");
  const sfxValue = document.getElementById("sfx-value");
  function showValues() {
    musicValue.textContent = music.value + "%";
    sfxValue.textContent = sfx.value + "%";
  }

  //αν ειναι mute, οι μπαρες ξεκινανε στο 0%
  if (mute.checked) {
    music.value = 0;
    sfx.value = 0;
    musicIcon.src = decideMusicIcon(music.value);
    sfxIcon.src = decideSfxIcon(sfx.value);
  }
  showValues();

  //Mute all τσεκαρισμενο -> ολες οι μπαρες στο 0%, ξετσεκαρισμενο -> ξανα στο 100%
  mute.addEventListener("change", () => {
    music.value = mute.checked ? 0 : 100;
    sfx.value = mute.checked ? 0 : 100;
    musicIcon.src = decideMusicIcon(music.value);
    sfxIcon.src = decideSfxIcon(sfx.value);
    showValues();
  });

  //οταν κουναμε μια μπαρα αλλαζει το % και, αν ηταν mute, φευγει το Mute all
  function onSliderMove(slider) {
    musicIcon.src = decideMusicIcon(music.value);
    sfxIcon.src = decideSfxIcon(sfx.value);
    showValues();
    if (mute.checked && Number(slider.value) > 0) {
      mute.checked = false;
    }
  }
  music.addEventListener("input", () => onSliderMove(music));
  sfx.addEventListener("input", () => onSliderMove(sfx));

  //οι ρυθμισεις αποθηκευονται μονο οταν πατηθει το Apply
  document.getElementById("settings-apply").addEventListener("click", () => {
    localStorage.setItem("musicVolume", music.value);
    localStorage.setItem("sfxVolume", sfx.value);
    localStorage.setItem("muteAll", mute.checked);
    localStorage.setItem("hideInfo", hideInfo.checked);
    //η μουσικη του menu αλλαζει ενταση αμεσως
    if (window.updateMenuMusicVolume) {
      window.updateMenuMusicVolume();
    }
    playClickSound();
  });
  //το Back (ηχος και αλλαγη σελιδας) το συνδεει ο router, οπως ολα τα router-link
}

function decideMusicIcon(volume){
  if(volume == 0){
    return "/css/images/mute.png";
  }
  else if(volume > 0 && volume < 50){
    return "/css/images/lowsound.png";
  }
  else{
    return "/css/images/speaker.png";
  }
}

function decideSfxIcon(sfxvolume){
  if(sfxvolume == 0){
    return "/css/images/mute.png";
  }
  else if(sfxvolume > 0 && sfxvolume < 50){
    return "/css/images/lowsound.png";
  }
  else{
    return "/css/images/speaker.png";
  }
}

initSettings();
