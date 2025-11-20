const asciiChars = " .:-=+*#%@";
const asciiOutput = document.getElementById("ascii");
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let selectedFile = null;

/* When user selects video */
document.getElementById("upload").addEventListener("change", function (e) {
    selectedFile = e.target.files[0];
    document.getElementById("convertBtn").style.display = "inline-block";
});

/* Convert button → load video & show Play button */
document.getElementById("convertBtn").addEventListener("click", function () {
    let temp = document.createElement("video");
    temp.src = URL.createObjectURL(selectedFile);

    temp.onloadedmetadata = function () {
        if (temp.duration > 30) {
            document.getElementById("errorBox").textContent =
                "❌ Only videos 30 seconds or shorter allowed!";
            return;
        }

        video.src = URL.createObjectURL(selectedFile);
        video.load();

        document.getElementById("playPauseBtn").style.display = "inline-block";
    };
});

/* Play/Pause control */
document.getElementById("playPauseBtn").addEventListener("click", function () {
    if (this.textContent === "Play") {
        this.textContent = "Pause";
        video.play();
        startFastConversion();
    } else {
        this.textContent = "Play";
        video.pause();
    }
});

/* FAST ASCII conversion */
function startFastConversion() {
    document.getElementById("progressContainer").style.display = "block";

    video.addEventListener("play", function () {
        let width = (window.innerWidth < 600) ? 50 : 90;
        let duration = video.duration;

        /* NEW: Make video same width as ASCII */
        video.style.width = (width * 6) + "px";

        let skip = false;

        function drawFast() {
            if (video.paused || video.ended) return;

            let p = (video.currentTime / duration) * 100;
            document.getElementById("progressBar").style.width = p + "%";

            skip = !skip;
            if (skip) { requestAnimationFrame(drawFast); return; }

            let h = Math.floor((video.videoHeight / video.videoWidth) * width / 2);
            canvas.width = width;
            canvas.height = h;

            ctx.drawImage(video, 0, 0, width, h);
            let frame = ctx.getImageData(0, 0, width, h).data;

            let ascii = "";
            for (let i = 0; i < frame.length; i += 4) {
                let brightness = (frame[i] + frame[i + 1] + frame[i + 2]) / 3;
                ascii += asciiChars[(brightness * 9 / 255) | 0];
                if (((i / 4) + 1) % width === 0) ascii += "\n";
            }

            asciiOutput.textContent = ascii;
            requestAnimationFrame(drawFast);
        }

        drawFast();
    });
}