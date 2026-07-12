const express = require('express')
const app = express();
require('dotenv').config();
const main =  require('./config/db')
const cookieParser =  require('cookie-parser');
const cors = require('cors')
import userRouter from './src/routes/userRouter.js'
import courseRouter from './src/routes/courseRouter.js'
import instructorRouter from './src/routes/instructorRouter.js'
import quizRouter from './src/routes/quiz.route.js'
import commentRouter from './src/routes/comment.route.js'
import paymentRouter from './src/routes/payment.route.js'
import analyticRouter from './src/routes/analytic.route.js'


app.use(cors({
    origin: "http://localhost:5173",
    credentials: true 
}))

app.use(express.json());
app.use(cookieParser());

app.use('/user', userRouter)
app.use('/courses', courseRouter)
app.use('/instructor', instructorRouter)
app.use('/quiz', quizRouter)
app.use('/comment', commentRouter)

app.use('/payment', paymentRouter)
app.use('/analytic', analyticRouter)


const InitalizeConnection = async ()=>{
    try{

        await Promise.all([main(),redisClient.connect()]);
        console.log("DB Connected");
        
        app.listen(process.env.PORT, ()=>{
            console.log("Server listening at port number: "+ process.env.PORT);
        })

    }
    catch(err){
        console.log("Error: "+err);
    }
}


InitalizeConnection();