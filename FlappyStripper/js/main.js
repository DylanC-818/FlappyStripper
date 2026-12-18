//Get game canvas
const canvas = document.getElementById("gameCanvas");

//Get canvas drawing context
const ctx = canvas.getContext("2d");

 //"Game dimensions"
const GAME_WIDTH = 480;
const GAME_HEIGHT = 640;

//Ground
const GROUND_HEIGHT = 60;
const GROUND_Y = GAME_HEIGHT - GROUND_HEIGHT;

//Ground animated
let groundOffset = 0;
const GROUND_SPEED = 2;

//Player
const player = new Player(120, 300);

let gameOver = false;

//Pole settings
const BASE_POLE_SPEED = 2;
const MAX_POLE_SPEED = 8;
const POLE_SPACING = 260;

//Active poles
let poles = [];

//Score
let score =0;
let bestScore = Number(localStorage.getItem("flappyStripBest")) || 0;



const mainMenu = document.getElementById("mainMenu");
const gameOverScreen = document.getElementById("gameOverScreen");

const playButton = document.getElementById("playButton");
const playAgainButton = document.getElementById("playAgainButton");

const suckSound = new Audio("assets/sounds/Suck.m4a");
const trySound = new Audio("assets/sounds/Trying.m4a");
const wompSound = new Audio("assets/sounds/WompWomp.m4a");
const chickenSound = new Audio("assets/sounds/Chicken.m4a");
const stripSound = new Audio("assets/sounds/Strips.m4a");
const noiseSound = new Audio("assets/sounds/Noise.m4a");

let gameStarted = false;

let shakeDuration = 25;
let shakeIntensity = 18;



//Make initial pole
poles.push(new PolePair(GAME_WIDTH, 300));

function updateMenuBestScore(){
    document.getElementById("menuBestScore").textContent = "Best Score: " + bestScore;
}

//Initialize
function init(){
    console.log("Flappy Stripper Initiallized!!!?");
    updateMenuBestScore();
    
gameLoop();

//    ctx.fillStyle = "#84CEEB";
//    ctx.fillRect(0 ,0, GAME_WIDTH, GAME_HEIGHT);
}

const audioContext = new(window.AudioContext)();
    function playSound(frequency, duration, type = "sine", volume = 0.1){
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

        gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    }



//Draw Ground
function drawGround(){
    //Dirt
    ctx.fillStyle = "#C69C6D";
    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GROUND_HEIGHT);

    //Grass
    ctx.fillStyle = "#65B741";
    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 12);

    //Highlights
    ctx.fillStyle = "#4D9634";
    for(let x = -groundOffset; x < GAME_WIDTH; x += 25){
        ctx.fillRect(x, GROUND_Y, 12, 4);
    }

    //Dirt Details
    ctx.fillStyle = "#B58C61";
    for(let x = -groundOffset; x < GAME_WIDTH; x += 27){
        ctx.fillRect(x+8, GROUND_Y +25, 5, 3);
    }
}

//Update Ground
function updateGround(){
    groundOffset += GROUND_SPEED;

    //Reset for scrolling
    if(groundOffset >= 25)
        groundOffset = 0;
}

//Make new Poles
function createPole(){
    //Random gaps
    const minGapY = 180;
    const maxGapY = 400;

    const gapY = Math.random() * (maxGapY - minGapY) + minGapY;

    //Make Poles
    poles.push(new PolePair(GAME_WIDTH, gapY));
}

//Update the Poles
function updatePoles(){
    //Move Existing
    for(let pole of poles){
        pole.update(getPoleSpeed());

        if(!pole.scored && pole.x + pole.width < player.x){
            score++;
            const rand = Math.floor(Math.random() * 10) + 1;
            if(rand == 1){
                playSounds(chickenSound);
            }
            else if(rand == 2){
                playSounds(stripSound);
            }
            else if(rand == 3){
                playSounds(noiseSound);
            }
            else{
                playSound(800, 0.15, "sine", 0.08);
            }

            
            pole.scored = true;
            updateBestScore();
            console.log("Score: ", score);
        }
    }

    poles = poles.filter(pole => !pole.isOffScreen());

    //Make new Pole
    if(poles.length > 0){
        const lastPole = poles[poles.length - 1];
        if(lastPole.x < GAME_WIDTH -POLE_SPACING){
            createPole();
        }
    }
}

//Draw Poles
function drawPoles(){
    for(let pole of poles){
        pole.draw(ctx, GROUND_Y);
    }
}

//Difficulty
function getPoleSpeed(){
    const speedIncrease = Math.floor(score/5) * 0.3;
    return Math.min(BASE_POLE_SPEED + speedIncrease, MAX_POLE_SPEED);
}

function checkCollision(rect1, rect2){
    return(
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y 
    );
}

function checkPoleCollision(){
    const playerRect ={
        x: player.x - player.hitboxWidth/2,
        y: player.y - player.hitboxHeight/2,
        width: player.hitboxWidth,
        height:player.hitboxHeight
    };

    //Check each pole
    for(let pole of poles){
        //top
        const topPole ={
            x: pole.x,
            y: 0,
            width: pole.width,
            height: pole.gapY - pole.gapHeight / 2
        };

        //bottom
        const bottomPole ={
            x: pole.x,
            y: pole.gapY + pole.gapHeight/2,
            width: pole.width,
            height: GROUND_Y - (pole.gapY + pole.gapHeight / 2)
        };

        //check collisions
        if(checkCollision(playerRect, topPole) || checkCollision(playerRect, bottomPole))
            return true;
    }
    return false;
}

function drawScore(){
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font= "bold 36px Arial";
        ctx.fillText(score, GAME_WIDTH/2, 60);

        //Best Score
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "right";

        ctx.fillText("Best: " + bestScore, GAME_WIDTH - 15, 35);

}

function updateBestScore(){
    
        if(score > bestScore){
            bestScore = score;
            localStorage.setItem("flappyStripBest", bestScore);
        }
        updateMenuBestScore();
}

function startGame(){
    restart();

    gameStarted = true;
    gameOver = false;

    mainMenu.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
}

function showGameOver(){
    triggerScreenShake();
    if(score > 20){
        playSounds(trySound);
    }
    else if(score > 10){
        playSounds(suckSound);
    }
    else{
        playSounds(wompSound);
    }

    gameOver = true;
    gameStarted = false;

    document.getElementById("finalScore").textContent = "Score: " + score;
    document.getElementById("gameOverBestScore").textContent = "Best Score: " + bestScore;

    gameOverScreen.classList.remove("hidden");
    
}

function playSounds(sound){
    sound.currentTime = 0;
    sound.play();
}

function triggerScreenShake(){
    shakeDuration = 40;
}

function restart(){
    //Reset player position
    player.x = 120;
    player.y = 300;
    player.velocity = 0;
    player.rotation = 0;

    //reset score
    score = 0;

    gameOver = false;;

    groundOffset = 0;

    poles = [];

    poles.push(new PolePair(GAME_WIDTH, 300));
}




function gameLoop(){

    let shakeX = 0;
    let shakeY = 0;

    if (shakeDuration > 0){
        let strength = shakeIntensity * (shakeDuration/25) * (score / 5);
        shakeX = (Math.random() - 0.5) * strength *2;
        shakeY = (Math.random() - 0.5) * strength *2;

        shakeDuration--;
    }

    ctx.save()
    ctx.translate(shakeX,shakeY);
    //Clear last frame
    ctx.clearRect(-shakeIntensity,-shakeIntensity, GAME_WIDTH + shakeIntensity * 2, GAME_HEIGHT+ shakeIntensity * 2);

    
    if(!gameOver && gameStarted){

        //Update Player Physics
        player.update();
        player.updateAnimation();
        player.updateParticles();

        if(player.y + player.height/2 > GROUND_Y){
            player.y = GROUND_Y - player.height/2;
            player.velocity = 0;
        }

        //Update Ground
        updateGround();

        //Update Poles
        updatePoles();

        if(checkPoleCollision()){
            showGameOver();
        }

        if(!gameOver && player.y + player.height / 2 >= GROUND_Y){
            player.y = GROUND_Y - player.height/2;
            showGameOver();
        }

        if(!gameOver && player.y - player.height / 2 <= 0){
            showGameOver();
        }
    }
    //Draw Poles
    drawPoles();

    //Draw player
    player.draw(ctx);
    

    //Draw ground
    drawGround();

    drawScore();

    player.drawParticle(ctx);

    ctx.restore();
    //Repeat
    requestAnimationFrame(gameLoop);
}

//Controls
document.addEventListener("keydown",function(event){
    if(event.code == "Space"){
        event.preventDefault();

        if(gameOver){
            restart();
        }
        else{
            player.jump();
            playSound(500, 0.1, "square", 0.05);
        }
    }
});

//mouse
canvas.addEventListener("pointerdown", function(event){
    event.preventDefault();

    if (gameOver) {
        restart();
    } 
    else {
        player.jump();
        playSound(500, 0.1, "square", 0.05);
    }
});



playButton.addEventListener("click", startGame);

playAgainButton.addEventListener("click", startGame);

init();