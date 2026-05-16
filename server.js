
const fs = require('fs');
const express = require("express");
const app = express();
const path = require('path');
app.get("/movie_list", (req, res) => {
    fs.readdir(path.join(__dirname, 'movies'), (err, files) => {
        if (err)
            res.send(err);
        else {
            console.log("\Filenames with the .mp4 extension:");
            let listMovies = [];
            files.forEach(file => {
                if (path.extname(file) == ".mp4")
                    listMovies.push(file);
            })
            res.send(listMovies);
        }
    })
});

app.get("/", function (req, res) {
    res.sendFile(__dirname + "/home.html");
});

app.get("/movies/:movieName", function (req, res) {
    const range = req.headers.range;
    if (!range) {
        res.status(400).send("Requires Range header");
    }
    const movieName = req.params.movieName;
    const videoPath = path.join(__dirname, 'movies', movieName);
    try {
        const videoSize = fs.statSync("video.mp4").size;
        const CHUNG_SIZE = 10 ** 6;
        const start = Number(range.replace(/\D/g, ""));
        const end = Math.min(start + CHUNG_SIZE, videoSize - 1);
        const contentLength = end - start + 1;
        const headers = {
            "Constent-Range": `bytes ${start}-${end}/${videoSize}`,
            "Accept-Ranges": "bytes",
            "Constent-Length": contentLength,
            "Content-Type": "video/mp4",
        };
        res.writeHead(206, headers);
        const videoStream = fs.createReadStream(videoPath, { start, end });
        videoStream.pipe(res);
    }
    catch (err) {
        res.status(404).send("Movie not found");
    }

});

app.listen(process.env.PORT || 3000, () =>
    console.log("sa deschis pe portul http://localhost:3000")
)

fetchData();

async function fetchData() {
    try {
        const response = await fetch("http://localhost:3000/movie_list");
        if (!response.ok) {
            throw new Error("Could not fetch resource");
        }
        const data = await response.json();
        console.log(data);

    }
    catch (error) {
        console.error(error);
    }
}