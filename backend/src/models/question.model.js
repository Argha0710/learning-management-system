import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    quizId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Quiz",
        required:true
    },
    content:{
        type:String,
        required:true
    },

    options:[
        {
            type:String,

        }
    ],

    correctOptionIndex:{
        type: Number,
        min: 0,
        max: 3
    },

    explanation:{
        type:String
    }

},{timestamps:true})


export const Questions = mongoose.model("Questions", questionSchema)