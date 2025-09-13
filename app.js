require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var session = require('express-session');
var csrf = require('csurf');
var passport = require('passport');
var logger = require('morgan');

// pass the session to the connect sqlite3 module
// allowing it to inherit from session.Store
var SQLiteStore = require('connect-sqlite3')(session);

var indexRouter = require('./routes');
var authRouter = require('./routes/auth');
const MessagesDAO = require("./dao/MessagesDAO");

var app = express();
var server = require("http").createServer(app);
var io = require("socket.io")(server);
const messageRoutes = require("./api/routes/messageRoutes");


io.on("connection", (socket) => {
    socket.on("send message", async (data) => {
        try {
            console.log(data.message);
            var userInfo = data.username;
            await MessagesDAO.addMessage(userInfo, data.message);

            io.emit("new message", {
                user: data.username,
                msg: data.message,
            });
        } catch (e) {
            console.error(`Erreur lors de l'enregistrement du message: ${e}`);
        }
    });
    socket.on("disconnect", function () {
        console.log("User disconnected");
    });
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.locals.pluralize = require('pluralize');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'butinfos4',
    resave: false, // don't save session if unmodified
    saveUninitialized: false, // don't create session until something stored
    store: new SQLiteStore({ db: 'sessions.db', dir: './var/db' })
}));
// supp pour faire les test de add message et de delete
app.use(csrf());

app.use(passport.authenticate('session'));
app.use(function(req, res, next) {
    var msgs = req.session.messages || [];
    res.locals.messages = msgs;
    res.locals.hasMessages = !! msgs.length;
    req.session.messages = [];
    next();
});

// supp pour faire les test de add message et de delete
app.use(function(req, res, next) {
    res.locals.csrfToken = req.csrfToken();
    next();
});
app.use('/', indexRouter);
app.use('/', authRouter);
// route principal
app.use("/chat", messageRoutes);


// catch 404 and forward to error handler
app.use(function(req, res, next) {
    next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // render the error page
    res.status(err.status || 500);
    res.render('error');
});


// connection a la database mongodb
var mongodb = require("mongodb");
var messagesDAO = require("./dao/MessagesDAO");

async function connectToDatabase() {
    const client = new mongodb.MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();
        console.log("Connection success");
        await messagesDAO.connectDB(client);
    } catch (e) {
        console.error("Connection failed", e);
        process.exit(1);
    }
}


module.exports = { app, server,connectToDatabase };


