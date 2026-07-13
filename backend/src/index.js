import express from 'express';
const app = express();
import "dotenv/config";
import main from "./config/database.js";
import cookieParser from 'cookie-parser';
import cors from 'cors';
import userRouter from './routes/userRouter.js'
import courseRouter from './routes/courseRouter.js'
import instructorRouter from './routes/instructorRouter.js'
// import quizRouter from './routes/quiz.route.js'
// import commentRouter from './src/routes/comment.route.js'
// import paymentRouter from './routes/payment.route.js'
// import analyticRouter from './routes/analytic.route.js'


app.use(cors({
    origin: "http://localhost:5173",
    credentials: true 
}))

app.use(express.json());
app.use(cookieParser());


app.use('/user', userRouter)
app.use('/courses', courseRouter)
app.use('/instructor', instructorRouter)
// app.use('/quiz', quizRouter)
// app.use('/comment', commentRouter)

// app.use('/payment', paymentRouter)
// app.use('/analytic', analyticRouter)


const initializeConnection = async () => {
    try {
        await main();
        console.log("DB Connected");

        app.listen(process.env.PORT, () => {
            console.log("Server listening at port number: " + process.env.PORT);
        });

    } catch (err) {
        console.log("Error: " + err);
    }
};

initializeConnection();