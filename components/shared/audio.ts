export const SOUNDS = {
  CLOSE_SOUND: new Audio('assets/audio/closeSound.mp3'),
  NORMAL_CLICK: new Audio('assets/audio/normalClick.mp3'),
  CLAIM_SOUND: new Audio('assets/audio/claimSound.mp3'),
};

const PLAY_CLOSE_SOUND = () => SOUNDS.CLOSE_SOUND.play();
const PLAY_NORMAL_CLICK = () => {
  // SOUNDS.NORMAL_CLICK.volume = 0.15;
  SOUNDS.NORMAL_CLICK.play();
};

const PLAY_CLAIM_SOUND = () => {
  SOUNDS.CLAIM_SOUND.play();
};

export {
  PLAY_CLOSE_SOUND,
  PLAY_NORMAL_CLICK,
  PLAY_CLAIM_SOUND,
};
