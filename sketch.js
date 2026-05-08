let video;

let peer;

let conn;

let myID = "syn_harmony_9988_final";

let isMobile = false;

let connectionStatus = "Disconnected";

let lastColor = "None";

let holdTimer = 0;

let currentColor = "None";

let confirmedColor = { name: "EMPTY", rgb: [100, 100, 100] };

let feedBtn, acceptBtn, declineBtn, endCallBtn, cameraBtn;

let currentAction = "IDLE";

let foodCode = 0;

let actionTimer = 0;

let foodImages = {};

let duckyProfileImg;

let duckyCallIcon;

let bgVideo;

let decorativeGif;

let gifConfig = { x: 1400, y: 300, w: 440, h: 440 };

let isConnected = false;

let isVideoOn = true;

let callingGifs = [];

let transitionGif;

let activeGif;

let currentGifMode = "CALLING"; // CALLING, TRANSITION, or ACTIVE

let transitionTimer = 0;

let happyGif, superHappyGif, annoyedGif, superAngryGif;

// Add this to your global variables at the top

let eatTimer = 0; // Tracks the 3-second eating cooldown

let bgMusic;

let currentFeedMsg = "😋"; // Initial placeholder emoji

let nextRandomSoundTime = 0;

let happinessLevel = 0; // -2: Super Angry, -1: Annoyed, 0: Active, 1: Happy, 2: Super Happy

let lastFeedTime = 0; // To handle the 2s interval

let hearts = []; // To track the floating heart particles

// Add these to your existing global variables

let spawnedFoods = [];

let draggedFood = null;

let hunger = 70;

let socialBattery = 50;

let behaviorMode = "NEUTRAL"; // NEUTRAL, STARVING, JOYFUL

// --- Standard Asset Loading ---

let insanityLevel = 0; // Increases if you ignore him or feed him "Unknown" items

let quirkTimer = 0; // Handles random "crazy" events

let isGlitching = false;

let shakeAmplitude = 0;

let currentCraving = "RED";

let cravingTimer = 0;

let cravingDuration = 300; // ~5 seconds at 60fps

let preferenceMatch = false; // Tracks if user is holding the right food

// --- NEW MEMORY & PREFERENCE SYSTEM ---

let foodPreferences = {}; // Stores: "LIKE", "DISLIKE", or "UNKNOWN"

let timesFedRecently = {}; // Tracks "overfeeding" to cause annoyance

let gameStartTime;

let lastPreferenceUpdate = 0;

let sndHappy, sndDislike, sndAnnoyed, sndCurious;

let isLoveMode = false;

let loveModeTimer = 0;

let emotionalDebt = 0; // Accumulates negative/positive events

let pendingMoodShift = false;

let spawnedPoops = [];
let poopImg; // Load this in preload()

function preload() {
  duckyProfileImg = loadImage("SCENE/DUCKYPROFILE.png");

  duckyCallIcon = loadImage("SCENE/DUCKYPROFILECALL.png");

  foodImages["RED"] = loadImage("SCENE/APPLE1.png");

  foodImages["ORANGE"] = loadImage("SCENE/ORANGE1.png");

  foodImages["PURPLE"] = loadImage("SCENE/EGGPLANT1.png");

  foodImages["YELLOW"] = loadImage("SCENE/YELLOW1.png");

  foodImages["GREEN"] = loadImage("SCENE/GREENPEPPER1.png");

  foodImages["BLUE"] = loadImage("SCENE/BLUEBERRY1.png");

  foodImages["UNKNOWN"] = loadImage("SCENE/UNKNOWN.png");
  
  poopImg = loadImage("SCENE/DUCKPOOP.png");

  bgMusic = loadSound("SCENE/SONG1.mp3");

  // --- LOAD DUCKY SOUNDS ---

  // I REMOVED THE BRACE THAT WAS HERE!

  // --- GIF Sequence Loading (PC Only) ---

  if (windowWidth >= 600) {
    callingGifs[0] = loadImage(
      "https://2ijobuqh4s.ucarecd.net/4b6117ec-c3ba-4e27-b961-7bf307906719/new_NORMALNOPHONE0.gif"
    );

    callingGifs[1] = loadImage(
      "https://2ijobuqh4s.ucarecd.net/2a35ab18-cadb-4da1-99fb-cad8bddaef7e/new_NORMALNOPHONE1.gif"
    );

    transitionGif = loadImage(
      "https://2ijobuqh4s.ucarecd.net/335718f8-8f83-4822-98a9-047e6ba29932/new_CHANGEPHONE.gif"
    );

    activeGif = loadImage(
      "https://2ijobuqh4s.ucarecd.net/dff83d9f-417d-4b3c-8461-18303b9ac418/new_NORMALPHONE0.gif"
    );

    decorativeGif = callingGifs[0];

    happyGif = loadImage(
      "https://2ijobuqh4s.ucarecd.net/cefa8eb7-6511-49d3-8e20-9531135fdc85/new_HAPPYPHONE2.gif"
    );

    superHappyGif = loadImage(
      "https://2ijobuqh4s.ucarecd.net/4bcec5b3-3fb2-4124-a2c0-6f0914d88cde/new_HAPPYPHONE4.gif"
    );

    annoyedGif = loadImage(
      "https://2ijobuqh4s.ucarecd.net/519e02f2-2307-4dd4-ba0d-759c7c6a8cd4/new_STOMPNOPHONE3.gif"
    );

    superAngryGif = loadImage(
      "https://2ijobuqh4s.ucarecd.net/33572af5-574a-48dd-816a-6c80bd661244/new_SUPERANNOYEDNOPHONE_4.gif"
    );
  }
} // This is the only closing brace you need at the end!

function setup() {
  // --- FULL SCREEN UI FIX ---

  // Create the canvas and force it to display as a block to remove scrollbars

  let cnv = createCanvas(windowWidth, windowHeight);

  cnv.style("display", "block");

  // --- 1. MEMORY & GAME STATE INITIALIZATION ---

  gameStartTime = millis();

  // --- NEW RANDOMIZED MEMORY ---

  // Every time you refresh, Ducky will pick 2 random fruits to hate.

  let fruits = ["RED", "ORANGE", "PURPLE", "YELLOW", "GREEN", "BLUE"];

  // Shuffle the array using a random sort

  fruits.sort(() => Math.random() - 0.5);

  fruits.forEach((f, index) => {
    timesFedRecently[f] = 0;

    if (index < 2) {
      foodPreferences[f] = "DISLIKE"; // First two in shuffled list are hated

      console.log("Ducky secret: Hates " + f); // Debugging info
    } else {
      foodPreferences[f] = "LIKE"; // The rest are liked
    }
  });

  isMobile = windowWidth < 600;

  // --- 2. DYNAMIC GIF SCALING & POSITIONING ---

  let scaleFactor = 1.1; // 10% size boost

  gifConfig.w = 440 * scaleFactor;

  gifConfig.h = 440 * scaleFactor;

  if (!isMobile) {
    // Positioning Ducky relative to the current window width

    gifConfig.x = width - 750;

    gifConfig.y = height * 0.35;
  }

  // --- 3. PEERJS CONNECTION ---

  peer = new Peer(isMobile ? null : myID);

  peer.on("open", (id) => {
    console.log("My peer ID is: " + id);

    if (!isMobile) connectionStatus = "Waiting for phone...";
  });

  // --- 4. CSS SHAKE ANIMATION (For UI Feedback) ---

  let style = createElement(
    "style",

    `

    @keyframes shake {

      0% { transform: translateX(0); }

      25% { transform: translateX(-10px); }

      50% { transform: translateX(10px); }

      75% { transform: translateX(-10px); }

      100% { transform: translateX(0); }

    }

    body { margin: 0; overflow: hidden; background: #000; } 

    `
  );

  // --- 5. DEVICE SPECIFIC SETUP ---

  if (isMobile) {
    setupPhone();
  } else {
    // PC Side Background Video

    bgVideo = createVideo([
      "https://res.cloudinary.com/do90abmjt/video/upload/v1776231587/SCENE_VID_n4iqqh.mp4",
    ]);

    bgVideo.loop();

    bgVideo.hide();

    bgVideo.volume(0);

    peer.on("connection", (c) => {
      conn = c;

      connectionStatus = "CONNECTED!";

      setupReceiver();
    });
  }
}

// ADD THIS AT THE VERY BOTTOM OF YOUR CODE

// This ensures that if you enter full screen or resize, the game doesn't break

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  if (!isMobile) {
    gifConfig.x = width - 750;

    gifConfig.y = height * 0.35;
  }
}

function setupPhone() {
  video = createCapture({ video: { facingMode: "environment" }, audio: false });

  video.size(640, 480);

  video.hide();

  // --- Shared Vertical Anchor ---

  let panelH = 140;

  let panelMarginBottom = 20;

  let panelYCenter = height - panelH / 2 - panelMarginBottom;

  // --- 1. Incoming Call Buttons ---

  let callY = height * 0.8;

  declineBtn = createButton("");

  declineBtn.position(width * 0.25 - 55, callY - 55);

  declineBtn.size(110, 110);

  declineBtn.style("background-color", "#ff3232");

  declineBtn.style("border-radius", "50%");

  declineBtn.style("border", "none");

  declineBtn.style("background-image", "url('SCENE/END.png')");

  declineBtn.style("background-size", "60%");

  declineBtn.style("background-repeat", "no-repeat");

  declineBtn.style("background-position", "center");

  acceptBtn = createButton("");

  acceptBtn.position(width * 0.75 - 55, callY - 55);

  acceptBtn.size(110, 110);

  acceptBtn.style("background-color", "#32dc32");

  acceptBtn.style("border-radius", "50%");

  acceptBtn.style("border", "none");

  acceptBtn.style("background-image", "url('SCENE/PICKUP.png')");

  acceptBtn.style("background-size", "60%");

  acceptBtn.style("background-repeat", "no-repeat");

  acceptBtn.style("background-position", "center");

  acceptBtn.mousePressed(handleConnect);

  // --- 2. Active Call Buttons ---

  // End Call Button (Left)

  endCallBtn = createButton("");

  endCallBtn.size(68, 68);

  endCallBtn.position(width * 0.2 - 34, panelYCenter - 34);

  endCallBtn.style("background-color", "transparent");

  endCallBtn.style("border", "3px solid white");

  endCallBtn.style("border-radius", "50%");

  endCallBtn.style("background-image", "url('SCENE/END.png')");

  endCallBtn.style("background-size", "50%");

  endCallBtn.style("background-repeat", "no-repeat");

  endCallBtn.style("background-position", "center");

  endCallBtn.hide();

  endCallBtn.mousePressed(() => location.reload());

  // Feed Button (Center)

  feedBtn = createButton("");

  feedBtn.size(110, 110);

  feedBtn.position(width / 2 - 55, panelYCenter - 55);

  feedBtn.style("border-radius", "50%");

  feedBtn.style("border", "none");

  feedBtn.style("background-image", "url('SCENE/Deliver.png')");

  feedBtn.style("background-color", "white");

  feedBtn.style("background-size", "70%");

  feedBtn.style("background-repeat", "no-repeat");

  feedBtn.style("background-position", "center");

  feedBtn.hide();

  feedBtn.mousePressed(() => {
    let now = millis();

    if (now - lastFeedTime < 500) {
      feedBtn.style("animation", "none");

      feedBtn.elt.offsetHeight;

      feedBtn.style("animation", "shake 0.3s");

      return;
    }

    if (currentColor !== "None" && currentColor !== "UNKNOWN") {
      if (conn && conn.open) {
        lastFeedTime = now;

        conn.send({ type: "SPAWN_FOOD", name: currentColor });

        feedBtn.style("animation", "none");

        feedBtn.elt.offsetHeight;

        feedBtn.style("animation", "shake 0.3s");
      }
    } else {
      if (conn && conn.open) conn.send({ type: "YUCK" });

      feedBtn.style("animation", "none");

      feedBtn.elt.offsetHeight;

      feedBtn.style("animation", "shake 0.3s");
    }
  });

  // Camera Button (Right) - UPDATED WITH ANNOYED SOUND

  cameraBtn = createButton("");

  cameraBtn.size(68, 68);

  cameraBtn.position(width * 0.8 - 34, panelYCenter - 34);

  cameraBtn.style("background-color", "transparent");

  cameraBtn.style("border", "3px solid white");

  cameraBtn.style("border-radius", "50%");

  cameraBtn.style("background-image", "url('SCENE/OFFCAMERA.png')");

  cameraBtn.style("background-size", "50%");

  cameraBtn.style("background-repeat", "no-repeat");

  cameraBtn.style("background-position", "center");

  cameraBtn.hide();

  cameraBtn.mousePressed(() => {
    isVideoOn = !isVideoOn;

    // Play sound if camera is turned off

    if (!isVideoOn) {
      if (sndAnnoyed.isLoaded()) {
        sndAnnoyed.play();
      }
    }
  });
}

function handleConnect() {
  console.log("Phone is attempting to connect to: " + myID);

  // --- 1. AUDIO UNLOCK ---

  // Unlocks the speaker so Ducky can "talk" through the phone

  userStartAudio();

  // --- 2. CONNECTION ATTEMPT ---

  conn = peer.connect(myID);

  conn.on("open", () => {
    console.log("SUCCESS: Connected to PC!");

    // This variable change is what triggers runPhoneLogic to show the camera

    isConnected = true;

    // --- 3. UI SWAP ---

    // Hide the "Call" screen and show the "Feeding" screen

    if (acceptBtn) acceptBtn.hide();

    if (declineBtn) declineBtn.hide();

    if (endCallBtn) endCallBtn.show();

    if (feedBtn) feedBtn.show();

    if (cameraBtn) cameraBtn.show();

    // --- 4. SIGNAL PC ---

    // Tell the PC to start Ducky's animation (Music is skipped on PC side)

    if (conn && conn.open) {
      conn.send({ type: "START_CALL" });
    }

    // --- 5. SOUND COMMAND LISTENER ---

    // This allows the PC to tell the Phone to play sounds

    conn.on("data", (data) => {
      if (data.type === "PLAY_SOUND") {
        if (data.sound === "HAPPY" && sndHappy && sndHappy.isLoaded()) {
          sndHappy.play();
        } else if (
          data.sound === "DISLIKE" &&
          sndDislike &&
          sndDislike.isLoaded()
        ) {
          sndDislike.play();
        }
      }
    });
  });

  // Optional: Error handling to see if the connection is blocked

  conn.on("error", (err) => {
    console.error("Connection failed: ", err);

    alert("Could not find Ducky. Check if the PC is open!");
  });
}

function runPhoneLogic() {
  if (!video || !video.elt || video.elt.readyState < 2) {
    background(0);

    fill(255);

    textAlign(CENTER, CENTER);

    text("Waking up camera...", width / 2, height / 2);

    return;
  }

  if (!isConnected) {
    // --- 1. INCOMING CALL SCREEN ---

    image(video, 0, 0, width, height);

    filter(BLUR, 10);

    if (duckyProfileImg) {
      imageMode(CENTER);

      image(duckyProfileImg, width / 2, height / 3, 140, 140);

      imageMode(CORNER);
    }

    textAlign(CENTER, CENTER);

    fill(255);

    textSize(32);

    text("Your bestfriend DUCKY", width / 2, height / 3 + 100);

    textSize(18);

    fill(255, 180);

    text("incoming video call...", width / 2, height / 3 + 140);

    if (acceptBtn) acceptBtn.show();

    if (declineBtn) declineBtn.show();
  } else {
    // --- 2. ACTIVE FEED SCREEN ---

    if (isVideoOn) {
      image(video, 0, 0, width, height);

      // --- HIGH-PERFORMANCE AREA DETECTION ---

      let sampleSize = 40;

      let totalR = 0,
        totalG = 0,
        totalB = 0;

      let count = 0;

      video.loadPixels();

      let startX = floor(video.width / 2 - sampleSize / 2);

      let startY = floor(video.height / 2 - sampleSize / 2);

      for (let y = startY; y < startY + sampleSize; y++) {
        for (let x = startX; x < startX + sampleSize; x++) {
          let index = (x + y * video.width) * 4;

          totalR += video.pixels[index];

          totalG += video.pixels[index + 1];

          totalB += video.pixels[index + 2];

          count++;
        }
      }

      let avgR = totalR / count;

      let avgG = totalG / count;

      let avgB = totalB / count;

      let hsv = rgbToHsv(avgR, avgG, avgB);

      currentColor = "None";

      if (hsv[1] > 35 && hsv[2] > 30) {
        if (hsv[0] > 345 || hsv[0] < 10) currentColor = "RED";
        else if (hsv[0] >= 15 && hsv[0] < 40) currentColor = "ORANGE";
        else if (hsv[0] >= 45 && hsv[0] < 70) currentColor = "YELLOW";
        else if (hsv[0] >= 75 && hsv[0] < 165) currentColor = "GREEN";
        else if (hsv[0] >= 180 && hsv[0] < 255) currentColor = "BLUE";
        else if (hsv[0] >= 260 && hsv[0] < 320) currentColor = "PURPLE";
        else {
          currentColor = "UNKNOWN";

          if (frameCount % 180 === 0) {
            if (sndCurious && sndCurious.isLoaded()) {
              sndCurious.play();
            }
          }
        }
      }

      // --- RAPID RANDOM CHATTER ENGINE ---

      if (millis() > nextRandomSoundTime) {
        // Don't interrupt "Curious" scanning sound

        if (currentColor !== "UNKNOWN") {
          let phoneSounds = [sndHappy, sndDislike, sndAnnoyed, sndCurious];

          let randomSnd = random(phoneSounds);

          if (randomSnd && randomSnd.isLoaded()) {
            randomSnd.play();
          }
        }

        // Updated Interval: 1 to 3 seconds

        nextRandomSoundTime = millis() + random(500, 2000);
      }

      // --- DUCKY CALL UI & PORTAL ---

      if (duckyCallIcon) {
        push();

        let iconW = 110;

        let aspectRatio = duckyCallIcon.height / duckyCallIcon.width;

        let iconH = iconW * aspectRatio;

        image(duckyCallIcon, width - iconW - 20, 20, iconW, iconH);

        let dotAlpha = map(sin(frameCount * 0.1), -1, 1, 100, 255);

        fill(255, 50, 50, dotAlpha);

        noStroke();

        ellipse(width - iconW - 5, 35, 12, 12);

        pop();
      }

      push();

      translate(width / 2, height / 2 - 50);

      let pulse = sin(frameCount * 0.1) * 22;

      let uiColor =
        currentColor === "None" || currentColor === "UNKNOWN"
          ? color(255, 150)
          : color(avgR, avgG, avgB);

      stroke(255, 100);

      strokeWeight(1);

      noFill();

      rectMode(CENTER);

      rect(0, 0, sampleSize + 10, sampleSize + 10, 5);

      push();

      rotate(frameCount * 0.02);

      stroke(uiColor);

      strokeWeight(3);

      noFill();

      for (let i = 0; i < 4; i++) {
        rotate(PI / 2);

        arc(0, 0, 225 + pulse, 225 + pulse, 0, PI / 4);
      }

      pop();

      strokeWeight(4);

      stroke(uiColor);

      ellipse(0, 0, 120 + pulse, 120 + pulse);

      if (currentColor !== "None" && foodImages[currentColor]) {
        let bob = sin(frameCount * 0.15) * 15;

        imageMode(CENTER);

        image(foodImages[currentColor], 0, bob, 105, 105);
      }

      pop();

      if (feedBtn) {
        if (currentColor === "None") feedBtn.style("background-color", "white");
        else if (currentColor === "UNKNOWN")
          feedBtn.style("background-color", "#555555");
        else
          feedBtn.style("background-color", `rgb(${avgR}, ${avgG}, ${avgB})`);
      }

      if (frameCount % 15 === 0 && conn && conn.open) {
        let codeToSend =
          currentColor === "UNKNOWN" ? 99 : getColorCode(currentColor);

        conn.send({ type: "SCAN", name: currentColor, code: codeToSend });
      }
    } else {
      background(20);

      fill(255);

      textAlign(CENTER, CENTER);

      text("Camera Paused", width / 2, height / 2);
    }

    noStroke();

    fill(0, 180);

    rect(20, height - 160, width - 40, 140, 30);
  }
}

function draw() {
  if (isMobile) {
    background(255);

    runPhoneLogic();
  } else {
    if (bgVideo) {
      image(bgVideo, 0, 0, width, height);
    } else {
      background(20);
    }

    runComputerLogic();

    fill(0, 150);

    noStroke();

    rect(0, height - 40, 400, 40);

    fill(255);

    textSize(16);

    textAlign(LEFT, CENTER);

    text("Status: " + connectionStatus, 20, height - 20);
  }
}

function runPhoneLogic() {
  if (!video || !video.elt || video.elt.readyState < 2) {
    background(0);

    fill(255);

    textAlign(CENTER, CENTER);

    text("Waking up camera...", width / 2, height / 2);

    return;
  }

  if (!isConnected) {
    // --- 1. INCOMING CALL SCREEN ---

    image(video, 0, 0, width, height);

    filter(BLUR, 10);

    if (duckyProfileImg) {
      imageMode(CENTER);

      image(duckyProfileImg, width / 2, height / 3, 140, 140);

      imageMode(CORNER);
    }

    textAlign(CENTER, CENTER);

    fill(255);

    textSize(32);

    text("Your bestfriend DUCKY", width / 2, height / 3 + 100);

    textSize(18);

    fill(255, 180);

    text("incoming video call...", width / 2, height / 3 + 140);

    if (acceptBtn) acceptBtn.show();

    if (declineBtn) declineBtn.show();
  } else {
    // --- 2. ACTIVE FEED SCREEN ---

    if (isVideoOn) {
      image(video, 0, 0, width, height);

      // --- HIGH-PERFORMANCE AREA DETECTION ---

      let sampleSize = 40;

      let totalR = 0,
        totalG = 0,
        totalB = 0;

      let count = 0;

      video.loadPixels();

      let startX = floor(video.width / 2 - sampleSize / 2);

      let startY = floor(video.height / 2 - sampleSize / 2);

      for (let y = startY; y < startY + sampleSize; y++) {
        for (let x = startX; x < startX + sampleSize; x++) {
          let index = (x + y * video.width) * 4;

          totalR += video.pixels[index];

          totalG += video.pixels[index + 1];

          totalB += video.pixels[index + 2];

          count++;
        }
      }

      let avgR = totalR / count;

      let avgG = totalG / count;

      let avgB = totalB / count;

      let hsv = rgbToHsv(avgR, avgG, avgB);

      currentColor = "None";

      if (hsv[1] > 35 && hsv[2] > 30) {
        if (hsv[0] > 345 || hsv[0] < 10) currentColor = "RED";
        else if (hsv[0] >= 15 && hsv[0] < 40) currentColor = "ORANGE";
        else if (hsv[0] >= 45 && hsv[0] < 70) currentColor = "YELLOW";
        else if (hsv[0] >= 75 && hsv[0] < 165) currentColor = "GREEN";
        else if (hsv[0] >= 180 && hsv[0] < 255) currentColor = "BLUE";
        else if (hsv[0] >= 260 && hsv[0] < 320) currentColor = "PURPLE";
        else {
          currentColor = "UNKNOWN";

          // --- CURIOUS SCAN SOUND ---

          if (frameCount % 180 === 0) {
            if (sndCurious && sndCurious.isLoaded()) {
              sndCurious.play();
            }
          }
        }
      }

      // --- RANDOM PHONE SOUND ENGINE ---

      // Plays a random sound every 10-30 seconds if not currently scanning something unknown

      if (millis() > nextRandomSoundTime) {
        if (currentColor !== "UNKNOWN") {
          let phoneSounds = [sndHappy, sndDislike, sndAnnoyed, sndCurious];

          let randomSnd = random(phoneSounds);

          if (randomSnd && randomSnd.isLoaded()) {
            randomSnd.play();
          }
        }

        nextRandomSoundTime = millis() + random(10000, 30000);
      }

      // --- DUCKY CALL UI ---

      if (duckyCallIcon) {
        push();

        let iconW = 110;

        let aspectRatio = duckyCallIcon.height / duckyCallIcon.width;

        let iconH = iconW * aspectRatio;

        image(duckyCallIcon, width - iconW - 20, 20, iconW, iconH);

        let dotAlpha = map(sin(frameCount * 0.1), -1, 1, 100, 255);

        fill(255, 50, 50, dotAlpha);

        noStroke();

        ellipse(width - iconW - 5, 35, 12, 12);

        pop();
      }

      // --- THE "MAGICAL PORTAL" ---

      push();

      translate(width / 2, height / 2 - 50);

      let pulse = sin(frameCount * 0.1) * 22;

      let uiColor =
        currentColor === "None" || currentColor === "UNKNOWN"
          ? color(255, 150)
          : color(avgR, avgG, avgB);

      stroke(255, 100);

      strokeWeight(1);

      noFill();

      rectMode(CENTER);

      rect(0, 0, sampleSize + 10, sampleSize + 10, 5);

      push();

      rotate(frameCount * 0.02);

      stroke(uiColor);

      strokeWeight(3);

      noFill();

      for (let i = 0; i < 4; i++) {
        rotate(PI / 2);

        arc(0, 0, 225 + pulse, 225 + pulse, 0, PI / 4);
      }

      pop();

      strokeWeight(4);

      stroke(uiColor);

      ellipse(0, 0, 120 + pulse, 120 + pulse);

      if (currentColor !== "None" && foodImages[currentColor]) {
        let bob = sin(frameCount * 0.15) * 15;

        imageMode(CENTER);

        image(foodImages[currentColor], 0, bob, 105, 105);
      }

      pop();

      // --- UI & Communication ---

      if (feedBtn) {
        if (currentColor === "None") feedBtn.style("background-color", "white");
        else if (currentColor === "UNKNOWN")
          feedBtn.style("background-color", "#555555");
        else
          feedBtn.style("background-color", `rgb(${avgR}, ${avgG}, ${avgB})`);
      }

      if (frameCount % 15 === 0 && conn && conn.open) {
        let codeToSend =
          currentColor === "UNKNOWN" ? 99 : getColorCode(currentColor);

        conn.send({ type: "SCAN", name: currentColor, code: codeToSend });
      }
    } else {
      background(20);

      fill(255);

      textAlign(CENTER, CENTER);

      text("Camera Paused", width / 2, height / 2);
    }

    // --- BOTTOM UI PANEL ---

    noStroke();

    fill(0, 180);

    rect(20, height - 160, width - 40, 140, 30);
  }
}

function applyPassiveDecay() {
  // 1. Natural Hunger Drain

  hunger -= 0.02;

  // 2. Social Battery Logic

  if (spawnedFoods.length === 0) {
    // He feels lonely if no food is on screen

    socialBattery -= 0.05;
  } else {
    // Having a "pile" of options makes him feel slightly more secure

    socialBattery += 0.01;
  }

  // 3. Corruption Growth (The "Negative Feedback" Loop)

  // If he is both starving and lonely, he starts losing his mind faster

  if (hunger < 20 && socialBattery < 20) {
    insanityLevel += 0.1;
  } else {
    // If he's well-fed or happy, corruption naturally heals slowly

    insanityLevel = max(0, insanityLevel - 0.02);
  }

  // Final Safety Constrain

  hunger = constrain(hunger, 0, 100);

  socialBattery = constrain(socialBattery, 0, 100);

  insanityLevel = constrain(insanityLevel, 0, 100);
}

function processDelayedConsequences() {
  // Slowly bleed the debt into the actual personality

  if (abs(emotionalDebt) > 0) {
    let influence = emotionalDebt * 0.001; // Tiny impact per frame

    insanityLevel -= influence;

    // Slowly return debt to 0 (Ducky is processing his feelings)

    emotionalDebt -= influence;
  }

  // Trigger a mood shift ONLY if debt is high for a long time

  if (abs(emotionalDebt) > 80 && frameCount % 1200 === 0) {
    // Ducky finally "snaps" because of the accumulated baggage

    if (emotionalDebt < 0) {
      behaviorMode = "CRAZY";

      happinessLevel = -2;
    }
  }
}
function runComputerLogic() {
  // --- 0. AGENTIC BRAIN & CENTRALIZED STATE ---
  updateState();
  applyPassiveDecay();
  processDelayedConsequences();

  if (socialBattery >= 100 && insanityLevel < 10 && !isLoveMode) {
    isLoveMode = true;
    loveModeTimer = frameCount;
  }
  if (isLoveMode && frameCount - loveModeTimer > 600) {
    isLoveMode = false;
    socialBattery = 70;
  }

  // --- BOREDOM DECAY ENGINE ---
  if (frameCount % 600 === 0) {
    for (let fName in timesFedRecently) {
      if (timesFedRecently[fName] > 0) timesFedRecently[fName]--;
    }
  }

  // --- 1. AGENTIC CRAVING ENGINE ---
  cravingTimer++;
  if (currentCraving === "None" && cravingTimer > cravingDuration) {
    let potentialCravings = Object.keys(foodPreferences).filter(
      (f) => foodPreferences[f] === "LIKE" && timesFedRecently[f] === 0
    );
    if (potentialCravings.length > 0) {
      currentCraving = random(potentialCravings);
    } else {
      let fruits = ["RED", "ORANGE", "PURPLE", "YELLOW", "GREEN", "BLUE"];
      currentCraving = random(fruits.filter((f) => foodPreferences[f] !== "DISLIKE"));
    }
    if (behaviorMode === "CRAZY" && random(1) > 0.5) currentCraving = "UNKNOWN";
    cravingTimer = 0;
    cravingDuration = random(2400, 4800);
  }

  // --- 2. AGENTIC AWARENESS & MOOD ---
  if (currentColor !== "None" && currentColor !== "UNKNOWN") {
    if (currentColor === currentCraving) {
      socialBattery += 0.1;
    } else {
      let frustrationMultiplier = behaviorMode === "ANNOYED" ? 2 : 1;
      socialBattery -= 0.02 * frustrationMultiplier;
    }
  }

  if (frameCount % floor(random(800, 1200)) === 0) {
    let roll = random(1);
    let moodShiftThreshold = hunger > 70 ? 0.9 : 0.7;
    if (roll > moodShiftThreshold) happinessLevel = constrain(happinessLevel + 1, -2, 2);
    else if (roll < 0.2) happinessLevel = constrain(happinessLevel - 1, -2, 2);
  }

  // --- 3. SHAKE & STATE MANAGEMENT ---
  if (insanityLevel > 70) shakeAmplitude = map(insanityLevel, 70, 100, 0, 10);
  else shakeAmplitude = 0;
  updateAgentAppearance();


  // --- 4a. BACKGROUND & SHAKE ENGINE ---
  push();
  if (shakeAmplitude > 0)
    translate(random(-shakeAmplitude, shakeAmplitude), random(-shakeAmplitude, shakeAmplitude));

  if (isLoveMode) {
    let pulse = map(sin(frameCount * 0.1), -1, 1, 50, 150);
    fill(255, 105, 180, pulse);
    rect(0, 0, width, height);
    if (frameCount % 5 === 0) spawnHearts(2);
  } else if (behaviorMode === "CRAZY") {
    fill(40, 0, 0, 120);
    rect(0, 0, width, height);
  } else if (behaviorMode === "STARVING") {
    fill(255, 0, 0, map(sin(frameCount * 0.1), -1, 1, 5, 40));
    rect(0, 0, width, height);
  } else {
    fill(255, 15);
  }

  if (isLoveMode) {
    textAlign(CENTER);
    textSize(50);
    fill(255);
    text("💖💖💖", width / 2, 100);
  }
  pop();

  // --- 4b. AGENT GLITCH (RENDERED ON TOP) ---
  push();
  if (shakeAmplitude > 0)
    translate(random(-shakeAmplitude * 2, shakeAmplitude * 2), 0);
  if (decorativeGif) {
    if (behaviorMode === "CRAZY") {
      if (frameCount % 8 < 4) tint(255, 50, 50, 200);
      else tint(50, 255, 255, 200);
      image(decorativeGif, gifConfig.x + random(-5, 5), gifConfig.y, gifConfig.w, gifConfig.h);
      noTint();
    } else {
      if (isLoveMode) tint(255, 200, 235);
      image(decorativeGif, gifConfig.x, gifConfig.y, gifConfig.w, gifConfig.h);
      noTint();
    }
  }
  pop();
  
    // --- 4. POOP ENGINE (RENDERED BEHIND AGENT) ---
  push();
  for (let p of spawnedPoops) {
    let floatY = p.y + sin(frameCount * 0.05 + p.offset) * 10;
    image(poopImg, p.x, floatY, p.w, p.h);
  }
  pop();


  // --- 5. PHYSICS & THE UTILITY EVALUATOR ---
  let bestFruitToEat = null;
  let highestUtility = -999;
  for (let i = spawnedFoods.length - 1; i >= 0; i--) {
    let f = spawnedFoods[i];
    if (f.vx) f.x += f.vx;
    if (!f.landed) {
      f.y += f.vy;
      if (f.y >= f.targetY) {
        f.y = f.targetY;
        f.landed = true;
      }
    } else {
      f.y = f.baseY + sin(frameCount * 0.05 + f.offset) * 8;
      if (!f.vx) {
        let utility = getBestActionUtility(f);
        if (utility > highestUtility) {
          highestUtility = utility;
          bestFruitToEat = f;
        }
      }
    }
    push();
    imageMode(CENTER);
    if (behaviorMode === "CRAZY") tint(255, 150, 150);
    image(f.img, f.x, f.y, f.w, f.h);
    pop();
    if (f.x < -200 || f.x > width + 200 || f.y > height + 500) spawnedFoods.splice(i, 1);
  }

  // --- 6. AGENTIC DECISION EXECUTION ---
  if (bestFruitToEat) {
    eatTimer++;
    push();
    noFill();
    let ringCol = isLoveMode ? color(255, 100, 200) : behaviorMode === "CRAZY" ? color(255, 0, 0) : color(255, 220, 0);
    stroke(ringCol, 150 + sin(frameCount * 0.1) * 100);
    strokeWeight(4);
    ellipse(bestFruitToEat.x, bestFruitToEat.y, bestFruitToEat.w + 20);
    pop();

    if (eatTimer >= 100) {
      if (highestUtility < 5 && behaviorMode !== "STARVING" && behaviorMode !== "CRAZY" && !isLoveMode) {
        currentAction = "REJECT";
        actionTimer = 0;
        confirmedColor = { name: bestFruitToEat.name, rgb: [255, 255, 255] };
        currentFeedMsg = getRejectEmoji();
        bestFruitToEat.vx = random(-15, -25);
        bestFruitToEat.vy = random(-15, -10);
        bestFruitToEat.landed = false;
        eatTimer = -60;
      } else {
        currentAction = "FEED";
        actionTimer = 0;
        confirmedColor = { name: bestFruitToEat.name, rgb: [255, 255, 255] };
        timesFedRecently[bestFruitToEat.name] = (timesFedRecently[bestFruitToEat.name] || 0) + 1;
        spawnedFoods.splice(spawnedFoods.indexOf(bestFruitToEat), 1);
        eatTimer = 0;
      }
    }
  } else {
    eatTimer = 0;
  }

  // --- POOP LOGIC ---
  if (hunger >= 95) {
    if (spawnedPoops.length < 5) {
      spawnedPoops.push({
        x: gifConfig.x + 300 + random(0, 40), 
        y: gifConfig.y + gifConfig.h * 0.6 + 120 + random(0, 50),
        w: 60,
        h: 60,
        offset: random(1000)
      });
    }
    hunger = 85; 
  }

  // --- 7. UI & FEEDBACK ---
  if (currentCraving !== "None" || currentAction !== "SCAN") drawCravingUI();
  handleActionFeedback();

  let xPos = width - 250;
  let yPos = 80;
  drawStatusBar(xPos, yPos + 180, hunger, "STOMACH", color(255, 100, 100));
  let mentalHealth = constrain(socialBattery - insanityLevel * 0.5, 0, 100);
  let mentalCol = isLoveMode ? color(255, 105, 180) : behaviorMode === "CRAZY" ? color(255, 0, 0) : color(100, 100, 255);
  let mentalLabel = isLoveMode ? "PURE LOVE" : insanityLevel > 50 ? "STRESS" : "MENTAL";
  if (behaviorMode === "CRAZY") mentalLabel = "CRITICAL";
  drawStatusBar(xPos, yPos + 210, mentalHealth, mentalLabel, mentalCol);
  renderFoodStatusBox(xPos, yPos, 160);
}

function drawCravingUI() {
  // --- 0. SAFETY & VISIBILITY CHECK ---

  // If no craving AND no active reaction, we hide the cloud entirely

  if (currentCraving === "None" && currentAction === "SCAN") return;

  // 1. POSITIONING (Centered on Ducky's head area)

  let headX = gifConfig.x + gifConfig.w * 0.25;

  let headY = gifConfig.y + gifConfig.h * 0.3;

  // The main bubble offset

  let bubbleX = headX - 130;

  let bubbleY = headY - 130;

  push();

  noStroke();

  // 2. VISUAL STYLE (Cloud Appearance)

  if (behaviorMode === "CRAZY") {
    // Pulse the cloud between dark red and bright red (Steady pulse, no screen flicker)

    let cloudPulse = map(sin(frameCount * 0.2), -1, 1, 120, 255);

    fill(cloudPulse, 20, 20, 220);

    translate(random(-3, 3), random(-3, 3)); // Glitchy jitter for the cloud only
  } else {
    fill(255, 245); // Standard soft, fluffy dream white
  }

  // 3. THE THOUGHT TRAIL

  ellipse(headX, headY, 15, 15);

  ellipse(headX - 35, headY - 35, 25, 25);

  ellipse(headX - 75, headY - 75, 45, 45);

  // 4. THE FLUFFY CLOUD MASS

  ellipse(bubbleX, bubbleY, 160, 115);

  ellipse(bubbleX + 50, bubbleY - 15, 95, 85);

  ellipse(bubbleX - 50, bubbleY + 15, 95, 85);

  ellipse(bubbleX, bubbleY - 35, 110, 75);

  // 5. CONTENT PRIORITY LOGIC

  // PRIORITY 1: Reaction Emojis (FEEDING or REJECTING)

  if (currentAction === "FEED" || currentAction === "REJECT") {
    let cloudEmoji =
      currentAction === "FEED" ? currentFeedMsg : getRejectEmoji();

    textSize(85);

    textAlign(CENTER, CENTER);

    // Add a little wobble for life

    let wobble = sin(frameCount * 0.1) * 5;

    // If crazy, make the emoji flicker slightly white/red

    if (behaviorMode === "CRAZY" && frameCount % 2 === 0) fill(255);

    text(cloudEmoji, bubbleX, bubbleY + 10 + wobble);
  }

  // PRIORITY 2: Food Cravings (Only if no reaction is happening)
  else if (currentCraving !== "None" && foodImages[currentCraving]) {
    imageMode(CENTER);

    let pulse = 1.0;

    // Golden "Target" glow if Ducky sees what he wants

    if (currentColor === currentCraving) {
      pulse = 1.2 + sin(frameCount * 0.2) * 0.1;

      fill(255, 220, 0, 180);

      ellipse(bubbleX, bubbleY, 115, 115);
    }

    image(
      foodImages[currentCraving],

      bubbleX,

      bubbleY,

      100 * pulse,

      100 * pulse
    );
  }

  pop();
}

/**



 * Helper to determine which rejection emoji appears in the Thought Cloud.



 * This looks at the reason for rejection (Boredom, Hate, Mood, or Crazy).



 */

function getRejectEmoji() {
  if (behaviorMode === "CRAZY") return "💀";

  // If rejected due to bad mood

  if (behaviorMode === "ANNOYED" && currentFeedMsg === "🤔") return "🤔";

  // If rejected because you are spamming the same fruit

  if (timesFedRecently[confirmedColor.name] >= 3) return "👊";

  // If rejected because it's a "DISLIKE" fruit

  if (foodPreferences[confirmedColor.name] === "DISLIKE") return "🤮";

  // If rejected because he's getting bored (2 times recently)

  if (timesFedRecently[confirmedColor.name] >= 2) return "🫩";

  // Default fallback

  return "😒";
}

// Helper function to visualize the Agent's internal properties

function drawStatusBar(x, y, val, label, col) {
  fill(255);

  textSize(12);

  textAlign(LEFT, CENTER);

  text(label, x - 60, y + 5);

  noFill();

  stroke(255, 100);

  rect(x, y, 160, 10);

  fill(col);

  noStroke();

  rect(x, y, map(val, 0, 100, 0, 160), 10);
}

function setupReceiver() {
  conn.on("data", (data) => {
    // --- 1. CALL MANAGEMENT (Music Removed) ---

    if (data.type === "START_CALL") {
      currentGifMode = "TRANSITION";

      decorativeGif = transitionGif;

      transitionTimer = frameCount;

      connectionStatus = "CONNECTED!";

      // We skip the bgMusic.play() logic here as requested

      console.log("Ducky is answering... (Music skipped)");
    }

    // --- 2. SCANNING LOGIC ---

    // Updates what Ducky "sees" in the thought bubble

    if (data.type === "SCAN") {
      foodCode = data.code;

      if (currentAction !== "FEED" && currentAction !== "REJECT") {
        currentAction = "SCAN";
      }
    }

    // --- 3. FOOD SPAWNING LOGIC ---

    // Handles the physics of fruit falling from the top of the screen

    if (data.type === "SPAWN_FOOD") {
      // Limit to 12 items on screen to prevent lag

      if (spawnedFoods.length >= 12) spawnedFoods.splice(0, 1);

      let zoneX = gifConfig.x - 80;

      let zoneW = 180;

      let targetX = random(zoneX, zoneX + zoneW);

      let targetY = gifConfig.y + gifConfig.h * 0.75;

      spawnedFoods.push({
        name: data.name,

        img: foodImages[data.name],

        x: targetX,

        y: -150, // Starts above the screen

        targetY: targetY,

        baseY: targetY,

        vy: random(12, 18), // Fall speed

        landed: false,

        offset: random(1000),

        w: 110,

        h: 110,
      });

      confirmedColor = { name: data.name, rgb: [255, 255, 255] };
    }

    // --- 4. FEEDBACK / ERROR HANDLING ---

    if (data.type === "YUCK") {
      currentAction = "REJECT";

      actionTimer = 0;
    }
  });
}

// Helpers

function rgbToHsv(r, g, b) {
  r /= 255;

  g /= 255;

  b /= 255;

  let max = Math.max(r, g, b),
    min = Math.min(r, g, b);

  let h,
    s,
    v = max,
    d = max - min;

  s = max === 0 ? 0 : d / max;

  if (max === min) h = 0;
  else {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);

        break;

      case g:
        h = (b - r) / d + 2;

        break;

      case b:
        h = (r - g) / d + 4;

        break;
    }

    h /= 6;
  }

  return [h * 360, s * 100, v * 100];
}

function getColorCode(n) {
  let codes = { RED: 1, GREEN: 2, PURPLE: 3, ORANGE: 4, YELLOW: 5, BLUE: 6 };

  return codes[n] || 0;
}

function updateAgentAppearance() {
  // --- 1. STATS INFLUENCE (Background Decay) ---

  // Every 10 seconds, if stats are low, he naturally slips down the ladder

  if (frameCount % 600 === 0) {
    if (hunger < 30 || socialBattery < 30) {
      happinessLevel = constrain(happinessLevel - 1, -2, 2);
    }
  }

  // --- 2. ACTION OVERRIDE (Feeding/Rejecting) ---

  // This ensures that while the "Action Message" is on screen,

  // the GIF matches the intensity of the reaction.

  if (currentAction === "FEED") {
    // Super Happy if Level 2, otherwise standard Happy

    decorativeGif = happinessLevel >= 2 ? superHappyGif : happyGif;

    return; // Lock appearance during the feed animation
  }

  if (currentAction === "REJECT") {
    // Super Angry if Level -2, otherwise standard Annoyed

    decorativeGif = happinessLevel <= -2 ? superAngryGif : annoyedGif;

    return; // Lock appearance during the reject animation
  }

  // --- 3. MOOD LADDER (The Roller Coaster Idle Loops) ---

  // When no action is happening, he loops the GIF for his current level.

  if (happinessLevel === 2) {
    // LEVEL 2: SUPER HAPPY

    decorativeGif = superHappyGif;
  } else if (happinessLevel === 1) {
    // LEVEL 1: HAPPY

    decorativeGif = happyGif;
  } else if (happinessLevel === -1) {
    // LEVEL -1: ANNOYED/STOMPING

    decorativeGif = annoyedGif;
  } else if (happinessLevel <= -2 || behaviorMode === "CRAZY") {
    // LEVEL -2: SUPER ANGRY / CRAZY

    decorativeGif = superAngryGif;
  } else {
    // LEVEL 0: THE NEUTRAL "ACTIVE" LADDER

    // This handles the Calling, Transition, and Normal Phone loops

    if (currentGifMode === "CALLING") {
      if (frameCount % 180 === 0) {
        let index = (frameCount / 180) % 2;

        decorativeGif = callingGifs[floor(index)];
      }
    } else if (currentGifMode === "TRANSITION") {
      decorativeGif = transitionGif;

      if (frameCount - transitionTimer > 200) {
        currentGifMode = "ACTIVE";
      }
    } else {
      // The standard "Active" state (Holding phone, looking neutral)

      decorativeGif = activeGif;
    }
  }
}

function handleActionFeedback() {
  if (currentAction === "FEED") {
    if (actionTimer === 0) {
      let fruit = confirmedColor.name;

      let isCraving = fruit === currentCraving;

      let isLiked = foodPreferences[fruit] === "LIKE";

      // --- 1. THE "CRAZY" EXCEPTION ---

      if (behaviorMode === "CRAZY" && random(1) > 0.3) {
        currentFeedMsg = "💀";

        currentAction = "REJECT";

        actionTimer = 0;

        if (conn && conn.open)
          conn.send({ type: "PLAY_SOUND", sound: "DISLIKE" });

        return;
      }

      // --- 2. THE GOLDEN RULE: CRAVING SATISFACTION ---

      if (isCraving) {
        currentFeedMsg = "😍";

        if (happinessLevel < 2) happinessLevel++;

        // Massive emotional healing

        addEmotionalDebt(30);

        hunger = constrain(hunger + 40, 0, 100);

        socialBattery = constrain(socialBattery + 40, 0, 100);

        currentCraving = "None";

        spawnHearts(15);

        if (conn && conn.open)
          conn.send({ type: "PLAY_SOUND", sound: "HAPPY" });
      }

      // --- 3. CONTINUOUS FEEDING (LIKED FOODS) ---
      else if (isLiked) {
        currentFeedMsg = "😋";

        timesFedRecently[fruit]++;

        hunger = constrain(hunger + 20, 0, 100);

        socialBattery = constrain(socialBattery + 15, 0, 100);

        addEmotionalDebt(10); // Positive debt payoff

        if (happinessLevel < 2) happinessLevel++;

        spawnHearts(5);

        if (conn && conn.open)
          conn.send({ type: "PLAY_SOUND", sound: "HAPPY" });
      }

      // --- 4. ANNOYED/SPAM/DISLIKE REJECTIONS ---
      else if (
        (behaviorMode === "ANNOYED" && random(1) > 0.5) ||
        timesFedRecently[fruit] >= 3 ||
        foodPreferences[fruit] === "DISLIKE"
      ) {
        if (timesFedRecently[fruit] >= 3) {
          currentFeedMsg = "🤬";

          happinessLevel = -2;

          addEmotionalDebt(-30); // Heavy negative debt
        } else if (foodPreferences[fruit] === "DISLIKE") {
          currentFeedMsg = "🤮";

          addEmotionalDebt(-15); // Negative debt
        } else {
          currentFeedMsg = "😡";
        }

        currentAction = "REJECT";

        actionTimer = 0;

        socialBattery = constrain(socialBattery - 25, 0, 100);

        if (conn && conn.open)
          conn.send({ type: "PLAY_SOUND", sound: "DISLIKE" });

        return;
      }

      // --- 5. STANDARD SUCCESS (Neutral foods) ---
      else {
        if (timesFedRecently[fruit] >= 2) {
          currentFeedMsg = "😰";

          currentAction = "REJECT";

          actionTimer = 0;

          happinessLevel = constrain(happinessLevel - 1, -2, 2);

          if (conn && conn.open)
            conn.send({ type: "PLAY_SOUND", sound: "DISLIKE" });

          return;
        }

        currentFeedMsg = "😁";

        timesFedRecently[fruit]++;

        hunger = constrain(hunger + 20, 0, 100);

        socialBattery = constrain(socialBattery + 10, 0, 100);

        if (happinessLevel < 2) happinessLevel++;

        if (conn && conn.open)
          conn.send({ type: "PLAY_SOUND", sound: "HAPPY" });
      }
    }

    actionTimer++;

    if (actionTimer > 120) {
      currentAction = "SCAN";

      actionTimer = 0;
    }
  }

  // --- REJECT LOGIC ---
  else if (currentAction === "REJECT") {
    actionTimer++;

    if (actionTimer > 100) {
      currentAction = "SCAN";

      actionTimer = 0;

      let decay = behaviorMode === "CRAZY" ? 25 : 15;

      socialBattery = constrain(socialBattery - decay, 0, 100);

      addEmotionalDebt(-5); // Slow accumulation of debt on rejection
    }
  }

  updateHearts();
}

// Ensure you have this helper at the bottom of your code

function spawnHearts(num) {
  for (let i = 0; i < num; i++) {
    hearts.push({
      x: gifConfig.x + gifConfig.w / 2 + random(-50, 50),

      y: gifConfig.y + gifConfig.h / 2,

      vx: random(-4, 4),

      vy: random(-5, -2),

      alpha: 255,
    });
  }
}

// --- EMOJI RENDERER ---

function renderEmojiFeedback(emoji) {
  push();

  textSize(120);

  textAlign(CENTER);

  let wobble = sin(frameCount * 0.15) * 10;

  if (behaviorMode === "CRAZY") {
    translate(random(-8, 8), random(-8, 8));

    fill(255, 0, 0, 150); // Red glitch shadow

    text(emoji, width / 2 + 5, height / 2 - 250 + wobble + 5);
  }

  fill(255);

  text(emoji, width / 2, height / 2 - 250 + wobble);

  pop();
}

// --- NEW HELPER: HEART PARTICLE SYSTEM ---

// Manages the "Perfect Sync" heart animation

function updateHearts() {
  push();

  textSize(40);

  textAlign(CENTER);

  for (let i = hearts.length - 1; i >= 0; i--) {
    let h = hearts[i];

    fill(255, 50, 100, h.alpha);

    text("❤️", h.x, h.y);

    // Physics

    h.x += h.vx;

    h.y += h.vy;

    h.alpha -= 4; // Fade out speed

    // Remove if invisible

    if (h.alpha <= 0) {
      hearts.splice(i, 1);
    }
  }

  pop();
}

// --- HELPER: FOOD VIEW BOX ---

function renderFoodStatusBox(x, y, size) {
  noStroke();

  fill(255);

  textAlign(CENTER, BOTTOM);

  textSize(22);

  text("Food Eaten", x + size / 2, y - 15);

  fill(
    confirmedColor.rgb[0],

    confirmedColor.rgb[1],

    confirmedColor.rgb[2],

    220
  );

  stroke(255);

  strokeWeight(2);

  rect(x, y, size, size, 15);

  if (confirmedColor.name !== "EMPTY" && foodImages[confirmedColor.name]) {
    imageMode(CENTER);

    image(
      foodImages[confirmedColor.name],

      x + size / 2,

      y + size / 2,

      size * 0.8,

      size * 0.8
    );

    imageMode(CORNER);
  }
}

function mousePressed() {
  if (isMobile) return;

  // Check if we clicked on any floating food

  for (let f of spawnedFoods) {
    let d = dist(mouseX, mouseY, f.x, f.y);

    if (d < 50) {
      draggedFood = f;

      break;
    }
  }
}

function mouseReleased() {
  draggedFood = null;
}

function addEmotionalDebt(amount) {
  // Amount can be positive (good) or negative (bad)

  // We don't change the behavior instantly.

  emotionalDebt += amount;

  // Constrain the debt so it doesn't spiral out of control

  emotionalDebt = constrain(emotionalDebt, -100, 100);

  console.log("Current Emotional Debt: " + emotionalDebt);
}

function getBestActionUtility(foodItem) {
  let utility = 0;

  // 1. Survival: Weight increases as hunger becomes critical

  let hungerWeight = hunger < 30 ? 2.5 : 1.0;

  utility += (100 - hunger) * hungerWeight;

  // 2. Craving: High reward for specific "wants"

  if (foodItem.name === currentCraving) utility += 80;

  // 3. Preference: Long-term memory influence

  if (foodPreferences[foodItem.name] === "LIKE") utility += 20;

  if (foodPreferences[foodItem.name] === "DISLIKE") utility -= 100;

  // 4. Saturation Penalty: Memory-based logic

  // The more he has eaten this recently, the more he doesn't want it

  let recentConsumption = timesFedRecently[foodItem.name] || 0;

  utility -= recentConsumption * 30;

  // 5. Emotional/Behavioral Bias

  if (behaviorMode === "CRAZY") {
    utility = random(-100, 100);
  } else if (behaviorMode === "ANNOYED") {
    utility -= 30;
  }

  return utility;
}

function updateState() {
  let nextMode = "NEUTRAL";

  if (insanityLevel > 80) nextMode = "CRAZY";
  else if (hunger < 25) nextMode = "STARVING";
  else if (socialBattery < 35) nextMode = "ANNOYED";
  else if (socialBattery > 85) nextMode = "JOYFUL";

  // Trigger a transition effect only when mode actually changes

  if (nextMode !== behaviorMode) {
    console.log(`Transitioning from ${behaviorMode} to ${nextMode}`);

    // Add "Agentic" flair:

    if (nextMode === "CRAZY") insanityLevel += 10; // Crazy mode feeds itself

    if (nextMode === "JOYFUL") spawnHearts(10); // Reward for good behavior

    behaviorMode = nextMode;
  }
}
