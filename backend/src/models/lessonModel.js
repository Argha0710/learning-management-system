import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema({

    title:{
        type:String,
        required:true
    },

    type:{
        type:String,
        enum:["video","pdf"],
        required:true
    },

    order:Number,

    module:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Module",
        required: true
    },

    content: {
        url: {
            type: String,
            required: true,
        },

        publicId: {
            type: String,
            required: true,
        },
    },

    comments:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Comment"
        }
    ]

},{
    timestamps:true
})

export default mongoose.model("Lesson",lessonSchema)