let buttonStartTimer = document.getElementById("buttonStartTimer");
let buttonStopTimer = document.getElementById("buttonStopTimer");
let buttonCancelTimer = document.getElementById("buttonCancelTimer");

function getCalculatedTimeInSeconds(hours, minutes, seconds){
    return Number(seconds) + (Number(minutes) * 60) + (Number(hours) * 60 * 60);
}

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

function renderEndTimer(timerEnd, isPaused = false){
    let timerEndOutput = document.getElementById("timerEndOutput");

    if(!timerEnd || timerEnd <= Date.now()){
        if(timerEndOutput){
            timerEndOutput.remove();
        }
        return;
    }
    
    if(!timerEndOutput){
        timerEndOutput = document.createElement("p");
        timerEndOutput.id = "timerEndOutput";
        document.body.append(timerEndOutput);
    }
    
    let timeObject = new Date(timerEnd);
    let timerHourOutput = timeObject.getHours();
    let timerMinuteOutput = timeObject.getMinutes();
    let timerSecondOutput = timeObject.getSeconds();

    let hourOutput = timerHourOutput < 10 ? "0" + timerHourOutput : timerHourOutput;
    let minuteOutput = timerMinuteOutput < 10 ? "0" + timerMinuteOutput : timerMinuteOutput;
    let secondOutput = timerSecondOutput < 10 ? "0" + timerSecondOutput : timerSecondOutput;

    timerEndOutput.style.color = isPaused ? "rgb(173, 173, 173)" : "rgb(0, 0, 0)";

    timerEndOutput.textContent = "Таймер завершится в: "
    timerEndOutput.textContent += `${hourOutput}:${minuteOutput}:${secondOutput}`;   
}

function setTimer(){
    if (!chrome.runtime?.id) return;    
    
    chrome.storage.local.get(["remainingTimeTimer"], (result) => {
        let timeDuration = 0;

        if(result.remainingTimeTimer && result.remainingTimeTimer > 0){
            timeDuration = result.remainingTimeTimer;
        }else {
            let timerHourInput = document.getElementById("timerHourInput").value;
            let timerMinuteInput = document.getElementById("timerMinuteInput").value;
            let timerSecondInput = document.getElementById("timerSecondInput").value;
            timeDuration = getCalculatedTimeInSeconds(timerHourInput, timerMinuteInput, timerSecondInput) * 1000;
        }

        if(timeDuration <= 0){
            return;
        }

        let timerEnd = Date.now() + timeDuration;

        renderEndTimer(timerEnd);

        chrome.storage.local.set({ 
            timerEnd: timerEnd,
            remainingTimeTimer: null
        }, () => {})
    })
}

if (chrome.runtime?.id) {
    chrome.storage.local.get(["timerEnd", "remainingTimeTimer"], (result) => {
        let timerEndToRender = null;
        let isPaused = false;

        if (result.timerEnd && result.timerEnd > Date.now()) {
            timerEndToRender = result.timerEnd;
            isPaused = false;
        } else if (result.remainingTimeTimer && result.remainingTimeTimer > 0) {
            timerEndToRender = Date.now() + result.remainingTimeTimer;
            isPaused = true;
        }

        renderEndTimer(timerEndToRender, isPaused);
    });
}

buttonStartTimer.addEventListener("click", () => {
    setTimer()
});

["timerHourInput", "timerMinuteInput", "timerSecondInput"].forEach((item) => {
    document.getElementById(item).addEventListener("keydown", (event) => {
        if(event.code == "Enter"){
           setTimer();
        }
    })
})

buttonStopTimer.addEventListener("click", () => {
    if (chrome.runtime?.id) {
        chrome.storage.local.get(["timerEnd"], (result) => {
            if(result.timerEnd && result.timerEnd > Date.now()){
                let remainingTimeTimer = result.timerEnd - Date.now();
                chrome.storage.local.set({ 
                    remainingTimeTimer: remainingTimeTimer,
                    timerEnd: null
                }, () => {
                    renderEndTimer(Date.now() + remainingTimeTimer, true);
                })
            }
        });
    }
});

buttonCancelTimer.addEventListener("click", () => {
    if (!chrome.runtime?.id) return;

    chrome.storage.local.set({
        timerEnd: null,
        remainingTimeTimer: null
    }, () => {            
            renderEndTimer(null);
            chrome.storage.local.remove(["remainingTimeTimer", "timerEnd"], () => {
                window.close();
            });        
    });
});