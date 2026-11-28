// Gobble's Great Escape — keyboard, mouse and touch input.
// One job: turn raw events into the game's three verbs (jump, slide, confirm)
// with edge detection, so holding a key never double-triggers a jump.

export function createInput(canvas, onFirstGesture) {
  const state = {
    jumpQueued: false,
    slideHeld: false,
    confirmQueued: false,
    interacted: false,
  };

  function gesture() {
    if (!state.interacted) {
      state.interacted = true;
      if (onFirstGesture) onFirstGesture();
    }
  }

  function pressJump() {
    gesture();
    state.jumpQueued = true;
  }
  function pressConfirm() {
    gesture();
    state.confirmQueued = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      event.preventDefault();
      pressJump();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      event.preventDefault();
      gesture();
      state.slideHeld = true;
    } else if (event.code === 'Enter' || event.code === 'KeyR') {
      pressConfirm();
    } else if (event.code === 'KeyM') {
      state.muteQueued = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') state.slideHeld = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pressJump();
    pressConfirm();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    get jumpQueued() {
      return state.jumpQueued;
    },
    consumeJump() {
      const was = state.jumpQueued;
      state.jumpQueued = false;
      return was;
    },
    get slideHeld() {
      return state.slideHeld;
    },
    consumeConfirm() {
      const was = state.confirmQueued;
      state.confirmQueued = false;
      return was;
    },
    get muteQueued() {
      return !!state.muteQueued;
    },
    consumeMute() {
      const was = !!state.muteQueued;
      state.muteQueued = false;
      return was;
    },
  };
}
