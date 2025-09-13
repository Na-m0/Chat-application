const MessagesDAO = require("../../dao/MessagesDAO");
class MessageController {
    static async apiAddMessage(req, res) {
        try {
            const { user, message } = req.body;
            const messageResponse = await MessagesDAO.addMessage(
                user,
                message
            );
            res.json({ status: "success", messageResponse });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    static async apiGetAllMessages(req, res) {
        try {
            const messages = await MessagesDAO.getAllMessages();
            res.json(messages);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    static async apiGetUsers(req, res) {
        try {
            const users = await MessagesDAO.getUsers();
            res.json(users);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    static async apiGetMessagesByDate(req, res) {
        try {
            const { date, before } = req.query;
            const messages = await MessagesDAO.getMessagesByDate(
                date,
                before === "true"
            );
            res.json(messages);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    static async apiGetMessagesByContent(req, res) {
        try {
            const { content } = req.query;
            const messages = await MessagesDAO.getMessagesByContent(content);
            res.json(messages);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }
    static async apiDeleteHistory(req, res) {
        try {
            const { user } = req.params;
            const response = await MessagesDAO.deleteHistory(user);
            res.json({ status: "success", deletedCount: response.deletedCount });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    static async apiGetMessagesBetweenDates(req, res) {
        try {
            const { userId,startDate,endDate } = req.query;
            const messages = await MessagesDAO.getMessagesBetweenDates(
                userId,
                startDate,
                endDate
            );
            res.json(messages);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }
}

module.exports = MessageController;
