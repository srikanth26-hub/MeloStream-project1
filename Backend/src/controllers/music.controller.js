const musicModel = require('../models/music.models')
const albumModel = require('../models/album.models')
const jwt = require('jsonwebtoken')
const { uploadFile } = require('../services/storage.services')
async function addMusic(req, res) {
    const token = req.cookies.token
    if (!token) {
        return res.status(403).json({
            message: "Forbidden",
            error: "user not logged"
        })
    }
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        if (decode.role !== "artist") {
            return res.status(403).json({
                message: "you dont have access to addMusic"
            })
        }


        const { title } = req.body
        const file = req.file

        const result = await uploadFile(file.buffer.toString('base64'))

        const music = await musicModel.create({
            url: result.url,
            title,
            artist: decode._id
        })
        res.status(201).json({
            message: "music created",
            music: {
                id: music._id,
                url: result.url,
                title: music.title,
                artist: music.artist
            }
        })
    } catch (err) {
        console.error("JWT Verification Error:", err.message)
        return res.status(401).json({
            message: "Unauthorized",
            error: err.message
        })
    }
}

async function getAllMusic(req, res) {
    try {
        const musicList = await musicModel.find().populate('artist', 'username');
        res.status(200).json(musicList);
    } catch (err) {
        console.error("Fetch Music Error:", err.message);
        res.status(500).json({
            message: "Failed to fetch music",
            error: err.message
        });
    }
}
async function createAlbum(req, res) {

    const { title, musics } = req.body;

    const album = await albumModel.create({
        title,
        artist: req.user._id,
        musics: musics,
    })

    res.status(201).json({
        message: "Album created successfully",
        album: {
            id: album._id,
            title: album.title,
            artist: album.artist,
            musics: album.musics,
        }
    })



}
async function getAllAlbums(req, res) {

    const albums = await albumModel.find().select("title artist").populate("artist", "username email")

    res.status(200).json({
        message: "Albums fetched successfully",
        albums: albums,
    })

}

async function getAlbumById(req, res) {

    const albumId = req.params.albumId;

    const album = await albumModel.findById(albumId).populate("artist", "username email").populate("musics")

    return res.status(200).json({
        message: "Album fetched successfully",
        album: album,
    })

}

module.exports = { addMusic, getAllMusic, createAlbum, getAllAlbums, getAlbumById }
