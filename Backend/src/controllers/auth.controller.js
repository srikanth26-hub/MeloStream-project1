const userModels = require("../models/user.models")
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')


async function registerUser(req, res) {
    const { username, email, password, role } = req.body

    const userexist = await userModels.findOne({
        $or: [
            { username },
            { email }
        ]
    })

    if (userexist) {
        return res.status(409).json({
            message: "user already exist"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    const newUser = await userModels.create({
        username,
        email,
        password: hash,
        role
    })
    const token = jwt.sign({
        _id: newUser._id,
        role: newUser.role,
    }, process.env.JWT_SECRET
    )
    res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    })

    res.status(201).json({
        message: "User registered successfully",
        user: {
            _id: newUser._id,
            username: newUser.username,
            email: newUser.email,
            role: newUser.role,
        }
    })
}

async function loginUser(req, res) {
    const { username, email, password } = req.body

    const user = await userModels.findOne({
        $or: [
            { username },
            { email }
        ]
    })
    if (!user) {
        return res.status(401).json({
            message: "user not found"
        })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid password"
        })
    }
    const token = jwt.sign({
        _id: user._id,
        role: user.role,
    }, process.env.JWT_SECRET)

    res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    })

    res.status(200).json({
        message: "User logged in successfully",
        user: {
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        }
    })
}
async function logoutUser(req, res) {
    res.clearCookie("token", {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    })
    res.status(200).json({ message: "User logged out successfully" })
}


module.exports = { registerUser, loginUser, logoutUser }