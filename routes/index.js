var express = require("express");
var MessagesDAO = require("../dao/MessagesDAO");

var router = express.Router();



router.get(
    "/",
    function (req, res, next) {
        if (!req.user) return res.render("home");
        next();
    },
    async (req, res, next) => {
        try {
            const messages = await MessagesDAO.getAllMessages();

            res.render("index", { user: req.user, messages: messages });
        } catch (err) {
            console.error("Erreur lors de la récupération des messages:", err);
            res.render("index", { user: req.user, messages: [] });
        }
    }
);

module.exports = router;
