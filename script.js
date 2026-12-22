const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

document.addEventListener("DOMContentLoaded", () => {
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 256; // scary fast fourier transform, the math that lets this happen
        analyzer.smoothingTimeConstant = 0.45;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }
})

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

audio.onplay = () => { // upon playing the song
    audioCtx.resume();
};


function draw() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = (canvas.width / 2) / data.length; // define a bar width

    let prevHeight = 1;

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const height = (data[data.length - i] / 255) * canvas.height / 2 || 1;
        const nextHeight = (data[data.length - i - 1] / 255) * canvas.height / 2 || 1;


        const brightness = (height / prevHeight) * 50
        const clampedBrightness = Math.min(Math.max(40, brightness), 60);
        console.log(clampedBrightness);
        prevHeight = height;

        ctx.fillStyle = `hsl(${i / data.length * 360 + 5}, 80%, ${clampedBrightness}%)`;
        ctx.strokeStyle = `hsl(${i / data.length * 360 + 5}, 80%, ${clampedBrightness}%)`;
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        ctx.moveTo((i * barWidth) + 1, (canvas.height / 2) - height);
        ctx.lineTo(((i + 1) * barWidth) + 1, (canvas.height / 2) - nextHeight);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo((i * barWidth) + 1, (canvas.height / 2) + height);
        ctx.lineTo(((i + 1) * barWidth) + 1, (canvas.height / 2) + nextHeight);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(canvas.width - (i * barWidth) - 1, (canvas.height / 2) - height);
        ctx.lineTo(canvas.width - ((i + 1) * barWidth) - 1, (canvas.height / 2) - nextHeight);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(canvas.width - (i * barWidth) - 1, (canvas.height / 2) + height);
        ctx.lineTo(canvas.width - ((i + 1) * barWidth) - 1, (canvas.height / 2) + nextHeight);
        ctx.stroke();

        //Left side
        ctx.fillRect(
            (i * barWidth) + 1,
            canvas.height / 2 - height + 1,
            barWidth - 1,
            height
        ); // create one bar!
        ctx.fillRect(
            (i * barWidth) + 1,
            canvas.height / 2 + height,
            barWidth - 1,
            -height
        ); // create two bar!

        //Right side
        ctx.fillRect(
            canvas.width - ((i + 1) * barWidth) - 1,
            canvas.height / 2 - height + 1,
            barWidth - 1,
            height
        ); // create one bar!
        ctx.fillRect(
            canvas.width - ((i + 1) * barWidth) - 1,
            canvas.height / 2 + height,
            barWidth - 1,
            -height
        ); // create two bar!
    }


    requestAnimationFrame(draw);
}