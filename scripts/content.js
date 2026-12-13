let isDraged = false;

let offSetX = 0;
let offSetY = 0;

let lastClockX = 20;
let lastClockY = 20;

const widgetDiv = document.createElement("div");
widgetDiv.classList.add("widget_extension"); 

const clockDiv = document.createElement("div");
clockDiv.classList.add("clock_extension"); 

const timerDiv = document.createElement("div");
timerDiv.classList.add("timer_extension"); 

widgetDiv.appendChild(clockDiv);
widgetDiv.appendChild(timerDiv);
document.body.append(widgetDiv);

setInterval(updateClock, 1000);
updateClock();

if (chrome.runtime?.id) {
    chrome.storage.local.get(["isClockVisible"], (result) => {
        if (result.isClockVisible === false) {
            widgetDiv.classList.add("hidden");
        }
    });
}

function updateClock() {
    const date = new Date();
    clockDiv.textContent = new Intl.DateTimeFormat('ru-RU', {
        hour: "numeric",
        minute: "numeric",
        second: "numeric"
    }).format(date);
}

let timerInterval = null;

function getCalculatedTime(timeInSeconds){
    let hourCalculated = parseInt(timeInSeconds / 3600);
    let minuteCalculated = parseInt((timeInSeconds % 3600) / 60);
    let secondCalculated = parseInt(timeInSeconds % 60);

    return {
        hours: hourCalculated,
        minutes: minuteCalculated,
        seconds: secondCalculated
    }
}

alarmSound = new Audio(chrome.runtime.getURL("alarm.mp3"));
alarmSound.loop = true;
alarmSound.volume = 1.0;

function stopAlarm() {
    alarmSound.pause();
    alarmSound.currentTime = 0;
}

function unlockAudio() {
    alarmSound.play().then(() => {
        alarmSound.pause();
        alarmSound.currentTime = 0;
        document.removeEventListener("click", unlockAudio);
        document.removeEventListener("keydown", unlockAudio);
    }).catch(() => {});
}

function pauseAllVideos() {
    const videos = document.querySelectorAll("video");
    videos.forEach(video => {
        if (!video.paused) {
            video.pause();
        }
    });
}

document.addEventListener("click", unlockAudio);
document.addEventListener("keydown", unlockAudio);

function startTimer(timerEnd) { 
    if (timerInterval) {
        clearInterval(timerInterval);
        stopAlarm();
    }
    
    if(timerEnd === undefined || timerEnd === null) {
        if(timerDiv.textContent === "Нету таймера"){
            if(!chrome.runtime?.id){
                timerDiv.style.display = "none";
                stopAlarm();
                return;
            }
        }

        if (chrome.runtime?.id) {
        chrome.storage.local.get(["remainingTimeTimer"], (result) => {
            if(result.remainingTimeTimer && result.remainingTimeTimer > 0){
                let currentSeconds = Math.ceil((result.remainingTimeTimer / 1000));
                const time = getCalculatedTime(currentSeconds);

                let hourCalculated = time.hours;
                let minuteCalculated = time.minutes;
                let secondCalculated = time.seconds;

                let minuteOutput = minuteCalculated < 10 ? "0" + minuteCalculated : minuteCalculated;
                let secondOutput = secondCalculated < 10 ? "0" + secondCalculated : secondCalculated;
                timerDiv.textContent = hourCalculated === 0 ? `${minuteOutput}:${secondOutput}` : `${hourCalculated}:${minuteOutput}:${secondOutput}`;
            }else {
                timerDiv.style.display = "none";
                timerDiv.textContent = "Нету таймера";
                stopAlarm();
            }
        });
    }
        return;
    }else if(timerEnd <= Date.now()){
        timerDiv.style.backgroundColor = "red";
        timerDiv.textContent = "00:00";
        pauseAllVideos();
        alarmSound.play().catch(e => console.log("Ошибка воспроизведения:", e));
        return;
    }

    function updateTimer(){    
        let currentSeconds = Math.ceil((timerEnd - Date.now()) / 1000);

        if(currentSeconds <= 0){
            timerDiv.style.backgroundColor = "red";
            timerDiv.textContent = "00:00";
            pauseAllVideos();
            alarmSound.play().catch(e => console.log("Ошибка воспроизведения:", e));
            clearInterval(timerInterval);
            return;
        }

        const time = getCalculatedTime(currentSeconds);

        let hourCalculated = time.hours;
        let minuteCalculated = time.minutes;
        let secondCalculated = time.seconds;

        let minuteOutput = minuteCalculated < 10 ? "0" + minuteCalculated : minuteCalculated;
        let secondOutput = secondCalculated < 10 ? "0" + secondCalculated : secondCalculated;
        timerDiv.textContent = hourCalculated === 0 ? `${minuteOutput}:${secondOutput}` : `${hourCalculated}:${minuteOutput}:${secondOutput}`;
    }    

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);

    timerDiv.style.backgroundColor = "rgb(0, 109, 177)";
    timerDiv.style.display = "flex";
    timerDiv.style.height = "60px";
    timerDiv.style.width = "auto";
    widgetDiv.style.width = "100px";
}

if (chrome.runtime?.id) {
    chrome.storage.local.get(["timerEnd"], (result) => {
        startTimer(result.timerEnd);
    });
}

chrome.storage.onChanged.addListener(function (changes, namespace) {
    if ("timerEnd" in changes || "remainingTimeTimer" in changes) {
        if (chrome.runtime?.id) {
            chrome.storage.local.get(["timerEnd"], (result) => {
                startTimer(result.timerEnd);
            });
        }
    }

    if (changes.isClockVisible) {
        if (changes.isClockVisible.newValue) {
            widgetDiv.classList.remove("hidden");
        } else {
            widgetDiv.classList.add("hidden");
        }
    }

    if (changes.ClockCoordinateX?.newValue !== undefined) {
        const newX = changes.ClockCoordinateX.newValue;
        widgetDiv.style.left = newX;
    }

    if (changes.ClockCoordinateY?.newValue !== undefined) {
        const newY = changes.ClockCoordinateY.newValue;
        widgetDiv.style.top = newY;
    }
});

if (chrome.runtime?.id) {
    chrome.storage.local.get(["ClockCoordinateX", "ClockCoordinateY"], (result) => {
        if(result.ClockCoordinateX){
            widgetDiv.style.left = result.ClockCoordinateX;
        }

        if(result.ClockCoordinateY){
            widgetDiv.style.top = result.ClockCoordinateY;
        }
    });
}

document.addEventListener("keydown", (event) => {
    if (event.code === "Numpad9") {
        console.log("yes")
        const isCurrentlyHidden = widgetDiv.classList.contains("hidden");
        chrome.storage.local.set({ isClockVisible: isCurrentlyHidden });
    }

    if (event.code === "Numpad8") {
        widgetDiv.style.top = "20px";
        widgetDiv.style.left = "20px";

        chrome.storage.local.set({ 
            ClockCoordinateX: widgetDiv.style.left,
            ClockCoordinateY: widgetDiv.style.top
        });
    }

    if (event.code === "KeyZ" && event.ctrlKey) {
        widgetDiv.style.top = `${lastClockY}`;
        widgetDiv.style.left = `${lastClockX}`;

        chrome.storage.local.set({ 
            ClockCoordinateX: widgetDiv.style.left,
            ClockCoordinateY: widgetDiv.style.top
        });
    }
});

widgetDiv.addEventListener("mousedown", (event) => {
    isDraged = true;
    offSetX = event.clientX - widgetDiv.getBoundingClientRect().left; 
    offSetY = event.clientY - widgetDiv.getBoundingClientRect().top; 

    lastClockY = widgetDiv.style.top;
    lastClockX = widgetDiv.style.left;

    event.preventDefault();
});

document.addEventListener("mouseup", () => {
    if(isDraged){
        if (chrome.runtime?.id) {
            chrome.storage.local.set({ 
                ClockCoordinateX: widgetDiv.style.left,
                ClockCoordinateY: widgetDiv.style.top
            });
        }
    }
    
    isDraged = false;
});

document.addEventListener("mousemove", (event) => {
    if(isDraged){
        let rect = widgetDiv.getBoundingClientRect();

        let newX = event.clientX - offSetX;
        let newY = event.clientY - offSetY;

        let windowWidth = window.innerWidth - 15;
        let windowHeight = window.innerHeight;

        let maxX = windowWidth - rect.width;
        newX = Math.max(0, Math.min(newX, maxX));

        let maxY = windowHeight - rect.height;
        newY = Math.max(0, Math.min(newY, maxY));
        
        widgetDiv.style.top = `${newY}px`;
        widgetDiv.style.left = `${newX}px`;
    }
});