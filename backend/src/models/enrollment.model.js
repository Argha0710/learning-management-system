import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    courseId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Course",
        required:true
    },

    stripeSessionId:{
        type:String,
        required:true
    },

    enrolledAt:{
        type:Date,
        default:Date.now
    },

    progress:{
        type:Number,
        default:0
    },

    completed:{
        type:Boolean,
        default:false
    },

    lastLesson:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Lesson"
    }
},{timestamps:true})


export const Enrollment = mongoose.model("Enrollment", enrollmentSchema)