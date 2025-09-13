class MessagesDAO {
    static Messages;
    static async connectDB(conn) {
        if (this.Messages) {
            return;
        }
        try {
            this.Messages = await conn.db("local").collection("Messages");
        } catch (e) {
            console.error(`Unable to establish collection handles in userDAO: ${e}`);
        }
    }

    static async getAllMessages() {
        try {
            return await this.Messages.find().toArray();
        } catch (e) {
            console.error(`Error finding all messages: ${e}`);
            return { error: e };
        }
    }

    static async addMessage(userInfo,messageContent) {
        try {
            return await this.Messages.insertOne({
                userInfo,
                messageContent,
                date: new Date().toISOString(),
            });
        } catch (e) {
            console.error(`Error adding new message: ${e}`);
            return { error: e };
        }
    }

    static async getUsers() {
        try {
            return await this.Messages.distinct("userInfo");
        } catch (e) {
            console.error(`Error finding distinct users: ${e}`);
            return { error: e };
        }
    }


    static async getMessagesByDate(date, before = true) {
        try {
            console.log(date);
            return await this.Messages
                .find({
                    date: before ? { $lt: date } : { $gt: date },
                })
                .toArray();
        } catch (e) {
            console.error(`Error finding messages by date: ${e}`);
            return { error: e };
        }
    }

    static async getMessagesByContent(content) {
        try {
            return await this.Messages
                .find({
                    messageContent: { $regex: content, $options: "i" },
                })
                .toArray();
        } catch (e) {
            console.error(`Error finding messages containing text: ${e}`);
            return { error: e };
        }
    }


    static async deleteHistory(userId) {
        try {
            return await this.Messages.deleteMany({
                userInfo: userId,
            });
        } catch (e) {
            console.error(`Error deleting chat history for user: ${e}`);
            return { error: e };
        }
    }

    static async getMessagesBetweenDates(userId,startDate, endDate) {
        try {
            return await this.Messages
                .find({
                    userInfo: userId,
                    date: { $gte: startDate, $lte: endDate },
                })
                .toArray();
        } catch (e) {
            console.error(`Error finding conversations between dates for user: ${e}`);
            return { error: e };
        }
    }
}


module.exports = MessagesDAO;
