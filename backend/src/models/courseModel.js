import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
{
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    title:{
        type:String,
        required:true
    },

    description:{
        type:String,
        required:true
    },

    thumbnail: {
        url: {
            type: String,
            required: true,
        },
        publicId: {
            type: String,
            required: true,
        },
    },

    amount:{
        type:Number,
        required:true
    },

    instructor:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    category: {
        type: String,
        default: "Development"
    },

    difficulty: {
        type: String,
        enum: ["beginner", "intermediate", "advanced"],
        default: "beginner"
    },

    isPublished: {
        type: Boolean,
        default: false
    },

    modules:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Module"
        }
    ]
},
{
    timestamps:true
});

export default mongoose.model("Course",courseSchema);