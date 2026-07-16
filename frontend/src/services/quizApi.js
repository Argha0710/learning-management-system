import API from './api.js';

export const sendChatMessage = async (message, context) => {
    const res = await API.post('/quiz/chat', { message, context });
    return res.data;
};

export const generateQuiz = async (moduleId, content) => {
    const res = await API.post('/quiz/generateQuiz', { moduleId, content });
    return res.data;
};

export const checkQuiz = async (moduleId) => {
    const res = await API.get(`/quiz/checkQuiz/${moduleId}`);
    return res.data;
};

export const getQuiz = async (quizId) => {
    const res = await API.get(`/quiz/getQuiz/${quizId}`);
    return res.data;
};
