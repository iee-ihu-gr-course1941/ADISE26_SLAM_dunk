import * as THREE from 'three';
import { getMusicVolume, getSfxVolume } from '../js/settings.js'; //οι εντασεις απο τα settings
export function createSounds(camera, backgroundMusicPath) {
    //ο listener που λειτουργει σαν "μικροφωνο" πανω στην καμερα για να παρει τους ηχους
    const listener = new THREE.AudioListener();
    camera.add(listener);  
    const audioLoader = new THREE.AudioLoader(); //audio loader για τα mp3 αρχεια

    const backgroundSound = new THREE.Audio(listener);
    audioLoader.load(backgroundMusicPath, function (buffer) {
        backgroundSound.setBuffer(buffer);
        backgroundSound.setLoop(true);  //ο ηχος μπαινει σε λουπα
        backgroundSound.setVolume(0.4 * getMusicVolume());  //χαμηλη ενταση για να προηγουνται τα sound effects (ενταση ρυθμιζομενη απο settings)
        backgroundSound.play();
    });

    //η μουσικη ξεκιναει να παιζει με οποιοδηποτε κλικ
    const startAudio = () => listener.context.resume();
    window.addEventListener("pointerdown", startAudio, { once: true });
    window.addEventListener("keydown", startAudio, { once: true });
    return { listener, audioLoader, backgroundSound };
}

//sound effect χωρις loop (προφανως) και με ενταση 1 για να ακουγεται πανω απο την μουσικη
export function createSoundEffect(sounds, soundPath) {
    const sound = new THREE.Audio(sounds.listener);
    sounds.audioLoader.load(soundPath, function (buffer) {
        sound.setBuffer(buffer);
        sound.setLoop(false);
        sound.setVolume(getSfxVolume()); //η ενταση απο τα settings (πριν ηταν 1)
    });
    return sound;
}

//παιζει το effect απο την αρχη (αν παιζει ηδη το σταματαμε πρωτα)
export function playSoundEffect(sound) {
    if (!sound.buffer) return;
    if (sound.isPlaying) sound.stop();
    sound.play();
}
