import express from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { getAnalyticsDataController, getDailyAnalytcController } from '../controllers/analyticController.js';

const analyticRoute = express.Router();

analyticRoute.get('/getAnalytic', authenticate, authorize("admin"), getAnalyticsDataController);
analyticRoute.get('/getDailyData', authenticate, authorize("admin"), getDailyAnalytcController);

export default analyticRoute;
