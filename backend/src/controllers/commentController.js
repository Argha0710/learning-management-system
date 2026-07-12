import { Comment } from "../models/comment.model.js";
import { Lesson } from "../models/lessonModel.js";



export const createComment = async(req, res)=>{
    try {
        const LessonId = req.params.id;
        const{comment} = req.body;
        const userId = req.user._id


        if(!LessonId){
            return res.status(401).json({
                message:"Lesson Id not found"
            })
        }

        if(!comment){
            return res.status(401).json({
                message:"comment is required"
            })
        }

        const lesson = await Lesson.findById(LessonId)

        if(!lesson){
            return res.status(401).json({
                message:"Lesson not found"
            })
        }

        const newComment = await Comment.create({
            userId,
            lessonId: LessonId,
            comment
        })

        await Lesson.findByIdAndUpdate(
            LessonId,
            {$push:{comments:newComment._id}},
            {new:true}
        )

        const populatedComment = await Comment.findById(newComment._id).populate('userId', "fullName email")

        return res.status(201).json({
            message:"comment added",
            populatedComment
        })
    } catch (error) {
        console.log(error)
    }
}