import mongoose from "mongoose";

const userSchema  = new mongoose.Schema({
    fullName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },

    password:{
        type:String,
        required:true,
        select: false
    },
    role: {
        type: String,
        enum: ["student", "instructor", "admin"],
        default: "student"
    },
    isBanned: {
        type: Boolean,
        default: false
    },
    profilePhoto:{type:String}
    
},{timestamps:true})


export default mongoose.model("User", userSchema)