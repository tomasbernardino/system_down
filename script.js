const levels = [
  {
    num: 1,
    objective: "Fix this code in order to recover the system's full health, and to get 6 more days for your next assignment deadline. Please note that some files are root protected and thus not accessible to you.",
    initialCode: `#include "base64.h"\n\nchar *memory_decoder() {\n\n    const char *encoded = "SGFwcHk=";\n    char *decoded = base64_decode(encoded)\n\n    return decoded;\n}`,
    check: (code) => code.includes('base64_decode(encoded);'),
    hint: "Check for missing sintax.",
    successMsg: `> SUCCESS: first secret word recovered. Memory fragment 1 synchronized.
    > The system is not yet running though...`
  },
  {
    num: 2,
    objective: "Seems like the system's core seed is corrupted. To fix it, update the change_factor variable to the number of followers you have on github.",
    initialCode: `#include <stdio.h>\n#include <stdlib.h>\n\nint seed = 42;\n\nchar *update_seed() {\n    int change_factor = 1;\n    int updated_seed = seed - change_factor;\n\n    char *buffer = malloc(32);\n    sprintf(buffer, "%dnd", updated_seed);\n\n    return buffer;\n}`,
    check: (code) => code.includes('int change_factor = 20;'),
    hint: "Go to https://github.com/<username>",
    successMsg: "> SUCCESS: second secret extracted. Memory fragment 2 synchronized."
  },
  {
    num: 3,
    objective: "Now it is clear that that the last vulnerability the system reported must be the root problem. It seems like a missing student in the system's database. Help finding out what happened to him/her. The code might seem a bit complex at first, but the fix is evaluated as a 2nd level of difficulty, so it should be rather straightforward to solve.",
    initialCode: `
char *get_field_name_by_index(int index) {

    static const char *fields[] = {
    #define X(name, type, size) #name,
            PERSON_FIELDS
    #undef X
    };

    int num_fields = sizeof(fields) / sizeof(fields[0]);

    if (index < 0 || index >= num_fields) return NULL;

    return ;
}
    `,
    check: (code) => code.includes('fields[index];' || '(fields[index]);'),
    hint: "Look closely at the supposed return type. The define basicaly creates an array of strings, where each string is the name of a field, and the objective is to return the name of the field at the given index.",
    successMsg: "> SUCCESS: third secret extracted. Memory fragment 3 synchronized. COMPILATION FINISHED.\n> The system is now running thanks to your help!"
  }
];

let currentLevel = 0;

// DOM Elements
const introScreen = document.getElementById('intro-screen');
const gameScreen = document.getElementById('game-screen');
const startBtn = document.getElementById('start-btn');
const recoveryContainer = document.getElementById('recovery-progress');
const introProgressFill = document.getElementById('intro-progress-fill');
const decryptionText = document.getElementById('decryption-text');
const compileBtn = document.getElementById('compile-btn');
const codeEditor = document.getElementById('code-editor');
const consoleOutput = document.getElementById('console-output');
const levelNumDisplay = document.getElementById('level-num');
const objectiveText = document.getElementById('objective-text');
const tipBtn = document.getElementById('tip-btn');
const tipText = document.getElementById('tip-text');
const restartBtn = document.getElementById('restart-btn');
const nextLevelBtn = document.getElementById('next-level-btn');
const prevLevelBtn = document.getElementById('prev-level-btn');
const conclusionScreen = document.getElementById('conclusion-screen');
const runFinalBtn = document.getElementById('run-final-btn');
const prevScreenBtn = document.getElementById('prev-screen-btn');
const finalBirthdayCard = document.getElementById('final-birthday-card');
const finalConsoleOutput = document.getElementById('final-console-output');
const cmatrixWindow = document.getElementById('cmatrix-window');

const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

let matrixInterval;
let drops = [];
const fontSize = 18;


// Initialize Game
startBtn.addEventListener('click', () => {
  startBtn.style.display = 'none';
  cmatrixWindow.style.display = 'none';
  recoveryContainer.style.display = 'block';

  startRecoverySequence();
});


function startRecoverySequence() {
  let progress = 0;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?";

  const interval = setInterval(() => {
    progress += 1;
    introProgressFill.style.width = `${progress}%`;

    // Decryption text effect
    let randomString = "";
    for (let i = 0; i < 30; i++) {
      randomString += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    decryptionText.innerText = `DECRYPTING: ${randomString}`;

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        introScreen.classList.remove('active');
        gameScreen.classList.add('active');
        loadLevel(0);
      }, 500);
    }
  }, 30);
}

function loadLevel(index) {
  const level = levels[index];
  levelNumDisplay.innerText = level.num;
  objectiveText.innerText = level.objective;
  codeEditor.value = level.initialCode;
  consoleOutput.innerText = "> Ready for compilation...";

  // Update hint text
  if (tipText) tipText.innerText = `TIP: ${level.hint}`;

  // Re-enable compile button for new level
  compileBtn.disabled = false;

  // Hide next level button
  nextLevelBtn.style.display = 'none';
  nextLevelBtn.innerText = "NEXT VULNERABILITY";

  // Handle Prev Button
  if (index === 0) {
    prevLevelBtn.disabled = true;
  } else {
    prevLevelBtn.disabled = false;
  }
}




function updateConsole(text) {
  consoleOutput.innerText = text;
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

// Update the compileBtn listener to use updateConsole
compileBtn.addEventListener('click', () => {
  const userCode = codeEditor.value;
  const level = levels[currentLevel];

  // Disable button during execution
  compileBtn.disabled = true;
  updateConsole("> gcc root_file_" + level.num + ".c -o out\n> Running...");


  const progressBar = document.createElement('div');
  progressBar.className = 'compiling-bar';
  progressBar.innerHTML = '<div class="progress"></div>';
  consoleOutput.appendChild(progressBar);
  progressBar.style.display = 'block';
  const progressInner = progressBar.querySelector('.progress');

  let width = 0;
  const interval = setInterval(() => {
    if (width >= 100) {
      clearInterval(interval);
      completeCompilation();
    } else {
      width += 2;
      progressInner.style.width = width + '%';
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }
  }, 20);

  function completeCompilation() {
    progressBar.style.display = 'none';
    if (level.check(userCode)) {
      updateConsole(`> gcc root_file_${level.num}.c -o out\n> Running...\n${level.successMsg}`);
      consoleOutput.style.color = '#00ff41';

      // Show the manual transition button instead of automatic timer
      if (currentLevel === levels.length - 1) {
        nextLevelBtn.innerText = "FINISH";
      } else {
        nextLevelBtn.innerText = "NEXT VULNERABILITY";
      }
      nextLevelBtn.style.display = 'inline-block';

    } else {

      updateConsole(`> gcc root_file_${level.num}.c -o out\n> Running...\n> ERROR: Compilation failed.\n> HINT: ${level.hint}`);
      consoleOutput.style.color = '#ff5f56';

      // Re-enable on failure
      compileBtn.disabled = false;
    }
  }
});

function nextLevel() {
  currentLevel++;
  if (currentLevel < levels.length) {
    loadLevel(currentLevel);
    consoleOutput.style.color = '#aaa';
  } else {
    finishGame();
  }
}

function finishGame() {
  gameScreen.classList.remove('active');
  conclusionScreen.classList.add('active');

  // Reset typing animations by re-inserting them
  const statusContainer = conclusionScreen.querySelector('.system-status');
  const originalStatus = statusContainer.innerHTML;
  statusContainer.innerHTML = '';
  setTimeout(() => {
    statusContainer.innerHTML = originalStatus;
  }, 100);

  console.log("Entering System Conclusion Stage...");
}


// Restart Logic
restartBtn.addEventListener('click', () => {
  currentLevel = 0;
  conclusionScreen.classList.remove('active');
  introScreen.classList.add('active');

  // Reset intro screen visibility
  startBtn.style.display = 'block';
  cmatrixWindow.style.display = 'flex';
  startMatrix();
  startMatrix();
  recoveryContainer.style.display = 'none';
  nextLevelBtn.style.display = 'none';
  prevLevelBtn.disabled = true;
  finalBirthdayCard.style.display = 'none';
  runFinalBtn.disabled = false;
  finalConsoleOutput.innerText = "> [SYSTEM WAITING FOR TRIGGER]";
  introProgressFill.style.width = '0%';

  decryptionText.innerText = '';

  // Reset console and editor for next run
  consoleOutput.innerText = "> Initializing system...";
  consoleOutput.style.color = '#aaa';
});


// Tip Button Logic (optional additional click behavior)
tipBtn.addEventListener('click', () => {
  updateConsole(`> SYSTEM HINT: ${levels[currentLevel].hint}`);
});

// Next Level Button Logic
nextLevelBtn.addEventListener('click', () => {
  nextLevel();
});

// Prev Level Button Logic
prevLevelBtn.addEventListener('click', () => {
  if (currentLevel > 0) {
    currentLevel--;
    loadLevel(currentLevel);
  }
});

// Conclusion Screen Logic
runFinalBtn.addEventListener('click', () => {
  runFinalBtn.disabled = true;
  finalConsoleOutput.innerText = "> Executing assembled secret data...";
  finalConsoleOutput.style.color = "#aaa";

  let dots = "";
  const interval = setInterval(() => {
    dots += ".";
    finalConsoleOutput.innerText = `> Executing assembled secret data${dots}`;
    if (dots.length > 3) dots = "";
  }, 300);

  setTimeout(() => {
    clearInterval(interval);
    finalConsoleOutput.style.color = "#00ff41";
    finalConsoleOutput.style.fontSize = "1.2rem";
    finalConsoleOutput.style.fontWeight = "bold";
    finalConsoleOutput.innerText = "> Happy 22nd birthday mpt!!";

    // Reveal the birthday content on the same screen
    if (finalBirthdayCard) {
      finalBirthdayCard.style.display = 'block';
      finalBirthdayCard.scrollIntoView({ behavior: 'smooth' });
    }
  }, 2000);
});

// Prev Screen Button Logic (from Conclusion)
prevScreenBtn.addEventListener('click', () => {
  conclusionScreen.classList.remove('active');
  gameScreen.classList.add('active');
  currentLevel = levels.length - 1; // Go to last level
  loadLevel(currentLevel);

  // Restore "SUCCESS" state for the last level so user can move forward again
  const level = levels[currentLevel];
  updateConsole(`> gcc root_file_${level.num}.c -o out\n> Running...\n${level.successMsg}`);
  consoleOutput.style.color = '#00ff41';
  nextLevelBtn.innerText = "FINISH";
  nextLevelBtn.style.display = 'inline-block';
  compileBtn.disabled = true;
});



// Simple line numbers support (visual only)
codeEditor.addEventListener('input', () => {
  // We could sync line numbers here if needed, but keeping it simple for now
});

// CMatrix Logic - Redesigned to Horizontal Decryption
function initMatrix() {
  const width = cmatrixWindow.offsetWidth;
  const height = cmatrixWindow.offsetHeight;

  if (width === 0 || height === 0) return false;

  canvas.width = width;
  canvas.height = height;

  const rows = Math.floor(canvas.height / fontSize);
  const cols = Math.floor(canvas.width / (fontSize * 0.8));

  drops = [];
  for (let r = 0; r < rows; r++) {
    drops[r] = [];
    for (let c = 0; c < cols; c++) {
      drops[r][c] = getRandomChar();
    }
  }
  return true;
}

function getRandomChar() {
  const chars = "0123456789ABCDEF!@#$%^&*()_+-=[]{}|;:,.<>?/";
  return chars.charAt(Math.floor(Math.random() * chars.length));
}

function drawMatrix() {
  ctx.fillStyle = 'rgba(25, 25, 25, 0.4)'; // Greyish tone to match terminal background
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

  for (let r = 0; r < drops.length; r++) {
    for (let c = 0; c < drops[r].length; c++) {
      if (Math.random() > 0.95) {
        drops[r][c] = getRandomChar();
      }

      const isHighlight = Math.random() > 0.99;
      ctx.fillStyle = isHighlight ? '#ffffff' : (Math.random() > 0.1 ? '#00ff41' : '#008f11');

      const x = c * (fontSize * 0.8);
      const y = (r + 1) * fontSize;
      ctx.fillText(drops[r][c], x, y);
    }
  }
}


function startMatrix() {
  if (initMatrix()) {
    if (matrixInterval) clearInterval(matrixInterval);
    matrixInterval = setInterval(drawMatrix, 50);
  } else {
    // If layout isn't ready, try again in a bit
    setTimeout(startMatrix, 100);
  }
}

function stopMatrix() {
  clearInterval(matrixInterval);
}

// Initialize everything
function initializeSystem() {
  codeEditor.focus();
  startMatrix();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSystem);
} else {
  initializeSystem();
}

window.addEventListener('load', () => {
  // Second attempt just in case, though DOMContentLoaded is preferred
  if (!matrixInterval) startMatrix();
});

window.addEventListener('resize', () => {
  if (introScreen.classList.contains('active')) {
    initMatrix();
  }
});

