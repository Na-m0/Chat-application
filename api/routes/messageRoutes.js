const express = require('express');

const MessageController = require('../controllers/MessageController');

const router = express.Router();

// http://localhost:3000/chat
router.post('/', MessageController.apiAddMessage); // aller dans app.js pour mettre en commentaire les tokens pour que ca marche
// {
//   "user": "test",
//   "message": "test"
// }

// http://localhost:3000/chat/users
router.get('/users', MessageController.apiGetUsers); // il faut qu il y post un message pour etre afficher

// http://localhost:3000/chat/afterDate?date=2024-03-20
router.get('/afterDate', MessageController.apiGetMessagesByDate);

// http://localhost:3000/chat/byContent?content=test
router.get('/byContent', MessageController.apiGetMessagesByContent);

// http://localhost:3000/chat/test
router.delete('/:user', MessageController.apiDeleteHistory);  // aller dans app.js pour mettre en commentaire les tokens pour que ca marche

// http://localhost:3000/chat/betweenDates?userId=test&startDate=2024-03-20&endDate=2024-03-25
router.get('/betweenDates', MessageController.apiGetMessagesBetweenDates);

// http://localhost:3000/chat
router.get('/', MessageController.apiGetAllMessages);

module.exports = router;
