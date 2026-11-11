let status = "ready";
let mode = "work";
let currentSession = 1;
let minutes = 30;
let seconds = 0;
let timer = null;

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

let animationEnabled = !prefersReducedMotion;


const finalStretchAndFoldSession = 4;
const finalRest = 5;
const timerSound = new Audio("sounds/ding.mp3");

/**DOM ELEMENTS */
const timeDisplay = document.getElementById("timeDisplay");
const intervalDisplay = document.getElementById("intervalDisplay");
const startPauseButton = document.getElementById("startPauseButton");
const resetButton = document.getElementById("resetButton");
const recipeDisplay = document.getElementById("recipeDisplay");
const focacciaAnimation = document.getElementById("focacciaAnimation");
const animationButton = document.getElementById("animationButton");


/** SESSION SET UP*/
function setWorkSession() {
    mode = "work"
    minutes = 30
    seconds = 0
    startPauseButton.textContent = "Start";
    
}

function setBreakSession(){
    mode = "break"
    minutes = 5
    seconds = 0
    startPauseButton.textContent = "Start";
    
}

function stopTimer() {
    if (timer !== null) {
        clearInterval(timer); 
        timer = null;
    }
}

function countdown(){
    if (minutes === 0 && seconds === 0) {
        stopTimer()
        playTimerSound();

        if (finalSession() === false) {
        switchMode();
        }
    return;

    }

    if (seconds === 0) {
        seconds = 59;
        minutes = minutes - 1;
    } else {
        seconds = seconds - 1;
    }

    showTime();
}

function syncAnimation() {
    if (status === "running" && animationEnabled) {
        focacciaAnimation.play();
    } else {
        focacciaAnimation.pause();
    }
}


/**STATE TRANSITIONS */
function switchMode(){
    status = "ready";
    syncAnimation();
    if (mode === "work") {
       setBreakSession()
        
    } else {
        currentSession = currentSession + 1;
        setWorkSession()
    
    }

    startPauseButton.textContent = "Start";
    updateDisplay();
}

function finalSession() {
    if (mode === "work" && currentSession === 5){
        status = "complete";
        stopTimer()

        resetButton.textContent = "Start over";
        intervalDisplay.textContent = "Finished!";
        recipeDisplay.textContent =  "Time to dimple and bake your dough!";
        startPauseButton.hidden = true;
        animationButton.hidden = true;

        focacciaAnimation.src = "images/Dough-is-done.mp4";
        focacciaAnimation.loop = false;
        focacciaAnimation.load();
        focacciaAnimation.play();

        return true;
    } else {
        return false;
    }
}

function startOver(){
    status = "ready"
    currentSession = 1
    mode = "work"

    resetButton.textContent = "Reset";
    startPauseButton.hidden = false;
    animationButton.hidden = false;
    animationButton.textContent = "Pause animation"
    startPauseButton.textContent = "Start";
    setWorkSession()
    updateDisplay();
}

function resetTimer(){
    stopTimer();
    if (status === "complete") {
        startOver();
        return;
        }

    status = "ready";
    syncAnimation();

    if (mode === "work") {
        setWorkSession()
        
    } else {
        setBreakSession()
        
    }
    
    updateDisplay();

}


/** DISPLAY*/
function showTime() {

    let displayMinutes = String(minutes).padStart(2, "0");
    let displaySeconds = String(seconds).padStart(2, "0");

    timeDisplay.textContent = displayMinutes + ":" + displaySeconds;
}

function showInterval(){
    if (mode === "work") {
        intervalDisplay.textContent = "Work session " + currentSession + " of 5";
        
    } else {
        intervalDisplay.textContent = "Break " + currentSession + " of 4";
        
    }
}

function changeAnimation(videoFile) {
    focacciaAnimation.src = videoFile;

    focacciaAnimation.loop = true;

    focacciaAnimation.load();
    syncAnimation();
}

function showCurrentStep(){
    /**If on X session, show */
    if (mode === "work" && currentSession === finalRest){
        recipeDisplay.textContent =
            "Let the dough rest. Use this time however you'd like.";
        
         changeAnimation(
            "images/Dough-resting-in-pan.mp4",
            
        );

    } else if (mode === "work") {
        recipeDisplay.textContent =
            "Let the dough rest. Use this time however you'd like.";

        changeAnimation(
            "images/Dough-resting.mp4",
            
        );
    } else if (currentSession === finalStretchAndFoldSession) {
        recipeDisplay.textContent =
            "Transfer the dough to a pan.";
        
         changeAnimation(
            "images/Dough-transfer.mp4",
            
        );
    } else {
        recipeDisplay.textContent =
            "Stretch and fold the dough.";

        changeAnimation(
            "images/Dough-stretching.mp4",
            
        );
    }
}

function updateAnimationButton() {
    if (animationEnabled) {
        animationButton.textContent = "Pause animation";
        animationButton.setAttribute("aria-pressed", "true");
    } else {
        animationButton.textContent = "Play animation";
        animationButton.setAttribute("aria-pressed", "false");
    }
}


function updateDisplay(){
    showInterval();
    showTime();
    showCurrentStep();
    updateAnimationButton();
    syncAnimation();
}


/**EVENT LISTENERS */
startPauseButton.addEventListener("click", function() {

    if (status === "ready" && timer === null) {
        status = "running";

        startPauseButton.textContent = "Pause";

        syncAnimation();
        timer = setInterval(countdown, 1000);

    } else if (status === "running" && timer !== null) {
        status = "paused";

        startPauseButton.textContent = "Start";

        syncAnimation();
        stopTimer();

    } else if (status === "paused") {
        status = "running";

        startPauseButton.textContent = "Pause";

        syncAnimation();
        timer = setInterval(countdown, 1000);
    }
});

resetButton.addEventListener("click", function() {
    resetTimer();
});

animationButton.addEventListener("click", function () {
    animationEnabled = !animationEnabled;

    updateAnimationButton();
    syncAnimation();
});

/**SOUNDS */
function playTimerSound(){
    timerSound.play();
}

updateDisplay()