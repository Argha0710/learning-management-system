import User  from "../models/userModel.js";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import cloudinary from "../config/cloudinary.js";
import {validate} from "../utils/validate.js"



export const register = async(req ,res)=>{
    try {
        const { fullName, firstName, name, email, emailId, password, role } = req.body;
        
        const finalEmail = email || emailId;
        const finalName = fullName || name || firstName;
        const finalRole = role || 'student';

        if(!finalEmail || !password || !finalName){
            return res.status(400).json({
                message: "Please provide all details"
            });
        }

        const user = await User.findOne({ email: finalEmail })
        if(user){
            return res.status(401).json({
                message:"User already exist"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            fullName: finalName,
            email: finalEmail,
            password: hashedPassword,
            role: finalRole
        });

        const token = await jwt.sign({_id:newUser._id, emailId:finalEmail, role:finalRole},process.env.JWT_KEY,{expiresIn: 60*60})

        const reply = {
            fullName: newUser.fullName,
            email: newUser.email,
            _id: newUser._id,
            role: newUser.role,
        }
    
        res.cookie('token', token, { maxAge: 60 * 60 * 1000, httpOnly: true });
        res.status(201).json({
            user:reply,
            message:"LoggedIn Successfully"
        })

    } catch (error) {
        console.log(`error from register backend, ${error}`)
        res.status(500).json({ success: false, message: error.message });
    }
}


export const login = async(req,res)=>{
    try {
        const {email, emailId, password} = req.body;
        const finalEmail = email || emailId;
        if(!finalEmail || !password){
            return res.status(401).json({
                message:"Please provide all the details"
            })
        }

        const user = await User.findOne({email: finalEmail})
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password)

        if(!isPasswordCorrect){
             return res.status(401).json({
                message:"Error in email or password"
            })
        }

        const reply = {
            fullName: user.fullName,
            email: user.email,
            _id: user._id,
            role:user.role,
        }

        const token = await jwt.sign({_id:user._id , emailId:finalEmail, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60})
        res.cookie("token", token, { maxAge: 60 * 60 * 1000, httpOnly: true });
        res.status(201).json({
            user:reply,
            message:"LoggedIn Successfully"
        })

    } catch (error) {
        console.log(`error from Login backend, ${error}`)
        res.status(500).json({ success: false, message: error.message });
    }
}


export const logout=async(req,res)=>{
    try {
        return res.cookie("token","").status(201).json({
            message:"User logged out"
        })
    } catch (error) {
        console.log(error)
    }
}


export const getUser = async(req,res)=>{
    try {
        const userId = req.user._id
        const user = await User.findById(userId)

        if(!user){
            return res.status(401).json({
                message:"User not found"
            })
        }

        return res.status(201).json(user)

    } catch (error) {
        console.log(`error from get User, ${error}`)
    }
}



export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { fullName } = req.body;
        
        const photo = req.file ? req.file.path : null;
        
        if (fullName) {
            updateData.fullName = fullName;
        }
        
        const user = await User.findByIdAndUpdate(
            userId,
            photo.path,
            { new: true, runValidators: true }
        ).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });
        
    } catch (error) {
        console.error('Update Profile Error:', error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}
