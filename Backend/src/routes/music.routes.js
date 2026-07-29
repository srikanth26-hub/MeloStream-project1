const express = require('express')
const musicController = require('../controllers/music.controller')
const multer = require('multer')
const { authArtist } = require('../middlewares/auth.middleware')
const upload = multer({
    storage: multer.memoryStorage()
})

const router = express.Router()

router.post('/upload', upload.single('music'), musicController.addMusic)
router.get('/', musicController.getAllMusic)
router.post('/create-album', authArtist, musicController.createAlbum)
router.get('/get-albums', musicController.getAllAlbums)
router.get('/get-album/:albumId', musicController.getAlbumById)

module.exports = router