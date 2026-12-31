//το click sound effect των κουμπιων με την αντιστοιχη ενταση του απο τα settings
//απο την στιγμη που ο ιδιος ηχος χρειαζεται σε 3 αρχεια αντι να το γραφουμε ολο απο την αρχη φτιαχνουμε αυτη τη συναρτηση
import { getSfxVolume } from "./settings.js";

const clickSound = new Audio("/audios/user-click.mp3");

//EN Comments: Plays the click sound effect in the app
export function playClickSound() {
  clickSound.volume = getSfxVolume();
  clickSound.currentTime = 0; //αυτο γινεται ετσι ωστε αν πατηθει πολυ γρηγορα 2,3 κλπ φορες να παιζει απ την αρχη
  clickSound.play();
}
