import { playClickSound } from "./clickSound.js";
window.initSettings = initSettings; //για να την καλει ο router οταν ανοιγει η σελιδα settings
//EN comments: calls the router when the settings pages opens

//ενταση μουσικης απο 0 εως 1 (0 αν ειναι mute) //EN comments: music volume from 0 to 1
export function getMusicVolume() {
  if (localStorage.getItem("muteAll") === "true") return 0;
  return Number(localStorage.getItem("musicVolume") ?? 100) / 100;
}

//ενταση των sound effects απο 0 εως 1 (0 αν ειναι mute) //EN comments: sound effects volume from 0 to 1
export function getSfxVolume() {
  if (localStorage.getItem("muteAll") === "true") return 0;
  return Number(localStorage.getItem("sfxVolume") ?? 100) / 100;
}

//ρυθμιση για οταν ο παικτης δεν θελει να ανοιγει ο παπυρος με τις οδηγιες //EN comments: Close the info scroll
export function getHideInfo() {
  return localStorage.getItem("hideInfo") === "true";
}

export function initSettings() {
  const page = document.getElementById("settings-page");
  if (!page) return; //αν δεν ειμαστε στην σελιδα settings σταματαμε //EN comments: Stop init if not in the settings page

  const music = document.getElementById("music-volume");
  const sfx = document.getElementById("sfx-volume");
  const mute = document.getElementById("mute-all");
  const hideInfo = document.getElementById("hide-info");

  //δειχνουμε τις αποθηκευμενες τιμες (αν δεν υπαρχουν αυτοματα ειναι στο 100 και ολα off)
  //EN comments: Show the stored info, if not stored, automatically 100 and everything is off
  music.value = localStorage.getItem("musicVolume") ?? 100;
  sfx.value = localStorage.getItem("sfxVolume") ?? 100;
  mute.checked = localStorage.getItem("muteAll") === "true";
  hideInfo.checked = getHideInfo();

  const musicIcon = document.getElementById("music-icon");
  const sfxIcon = document.getElementById("sfx-icon");
  musicIcon.src = decideMusicIcon(music.value);
  sfxIcon.src = decideSfxIcon(sfx.value);

  //διπλα σε καθε slider φαινεται η τιμη του σε %
  //EN comments: show a % symbol besides each slider
  const musicValue = document.getElementById("music-value");
  const sfxValue = document.getElementById("sfx-value");
  function showValues() {
    musicValue.textContent = music.value + "%";
    sfxValue.textContent = sfx.value + "%";
  }

  //αν ειναι mute, οι μπαρες ξεκινανε στο 0%
  //EN comments: if muted, slider bars start at 0%
  if (mute.checked) {
    music.value = 0;
    sfx.value = 0;
    musicIcon.src = decideMusicIcon(music.value);
    sfxIcon.src = decideSfxIcon(sfx.value);
  }
  showValues();

  //Mute all τσεκαρισμενο -> ολες οι μπαρες στο 0%, ξετσεκαρισμενο -> ξανα στο 100%
  //EN comments: mute all checked bars must be at 0% otherwise at 100%
  mute.addEventListener("change", () => {
    music.value = mute.checked ? 0 : 100;
    sfx.value = mute.checked ? 0 : 100;
    musicIcon.src = decideMusicIcon(music.value);
    sfxIcon.src = decideSfxIcon(sfx.value);
    showValues();
  });

  //οταν κουναμε μια μπαρα αλλαζει το % και, αν ηταν mute, φευγει το Mute all
  //EN comments: When we move a bar the % changes, if mute, then remove mute all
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
  //EN comments: Store changes on apply
  document.getElementById("settings-apply").addEventListener("click", () => {
    localStorage.setItem("musicVolume", music.value);
    localStorage.setItem("sfxVolume", sfx.value);
    localStorage.setItem("muteAll", mute.checked);
    localStorage.setItem("hideInfo", hideInfo.checked);
    //η μουσικη του menu αλλαζει ενταση αμεσως
    //EN comments: music in the menu changes
    if (window.updateMenuMusicVolume) {
      window.updateMenuMusicVolume();
    }
    playClickSound();
  });
  //το Back (ηχος και αλλαγη σελιδας) το συνδεει ο router, οπως ολα τα router-link
}

//Apofasizei to eikonidio dipla apo to slider ths mousikhs
//EN comments: Decides the icon next to the music slider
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

//Apofasizei to eikonidio dipla apo to slider ths mousikhs
//EN comments: Decides the icon next to the music slider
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
