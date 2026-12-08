import multer from 'multer'
import path from 'path'

const uploaddirectory = path.join(process.cwd(), 'src', 'public', 'images')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploaddirectory)
    },
    filename: function (req, file, cb) {
        const imagename = Date.now() + file.originalname
        cb(null, imagename)
    }
})

const upload = multer({ storage: storage })

export default upload