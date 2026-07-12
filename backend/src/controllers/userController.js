import { User } from "../models/user.model.js";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import cloudinary from "../config/cloudinary.js";
import validate from "../utils/validator.js"



export const register = async(req ,res)=>{
    try {
        validate(req.body); 

        const user = await User.findOne({email})
        if(user){
            return res.status(401).json({
                message:"User already exist"
            })
        }

        const {firstName, emailId, password}  = req.body;
        req.body.password = await bcrypt.hash(password, 10);
        req.body.role = 'user'

        const newUser = await User.create(req.body)

        const token = await jwt.sign({userId:newUser._id, emailId:emailId, role:'user'},process.env.JWT_KEY,{expiresIn: 60*60})

        const reply = {
        firstName: user.firstName,
        emailId: user.emailId,
        _id: user._id,
        role:user.role,
        }
    
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).json({
        user:reply,
        message:"Loggin Successfully"
    })


    } catch (error) {
        console.log(`error from register backend, ${error}`)
    }
}


export const login = async(req,res)=>{
    try {
        const {email, password} = req.body;
        if(!email || !password){
            return res.status(401).json({
                messsage:"Please provide all the details"
            })
        }

        const user = await User.findOne({email})
        const isPasswordCorrect = await bcrypt.compare(password, user.password)

        if(!isPasswordCorrect){
             return res.status(401).json({
                message:"Erorr in email or password"
            })
        }

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role:user.role,
        }

        const token = await jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60})
        res.cookie("token",token,{maxAge:60*60*1000,httpOnly:true,secure:true,sameSite:"none"
        })
        res.status(201).json({
            user:reply,
            message:"Loggin Successfully"
        })


    } catch (error) {
        console.log(`error from Login backend, ${error}`)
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
