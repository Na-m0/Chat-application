const express = require("express");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20");
const LocalStrategy = require("passport-local").Strategy;
const db = require("../db");
const bcrypt = require("bcrypt");
const flash = require('express-flash');

const saltRounds = 10;


passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "/auth/google/redirect",
            scope: ["profile"],
            state: true,
        },
        function verify(accessToken, refreshToken, profile, cb) {
            db.get(
                `SELECT * FROM federated_credentials WHERE provider = ? AND subject = ? `,
                ["https://google.fr", profile.id],
                (err, row) => {
                    if (err) {
                        return cb(err);
                    }
                    if (!row) {
                        db.run(
                            `INSERT INTO users(name) values (?)`,
                            [profile.displayName],
                            function (err) {
                                console.log("laaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
                                if (err) return cb(err);
                                var id = this.lastID;
                                db.run(
                                    `INSERT INTO federated_credentials(user_id,provider,subject) values (?,?,?)`,
                                    [id, "https://google.fr", profile.id],
                                    (err) => {
                                        if (err) {
                                            return cb(err);
                                        }
                                        let user = {
                                            id: id,
                                            name: profile.displayName,
                                        };
                                        return cb(null, user);
                                    }
                                );
                            }
                        );
                    } else {
                        db.get(
                            `SELECT * FROM users where id = ?`,
                            [row.user_id],
                            (err, row) => {
                                if (err) {
                                    return cb(err);
                                }
                                if (!row) return cb(null, false);
                                return cb(null, row);
                            }
                        );
                    }
                }
            );
        }
    )
);

// pour se login en local :


passport.use(
    "local-signup",
    new LocalStrategy(
        {
            usernameField: "email",
            passwordField: "password",
            passReqToCallback: true,
        },
        function (req, email, password, done) {
            db.get(
                `SELECT * FROM users WHERE email = ? OR username = ?`,
                [email, req.body.username],
                function (err, user) {
                    if (err) return done(err);
                    if (user) {
                        return done(null, false, {
                            message: "Email or username already taken.",
                        });
                    } else {
                        const hashedPassword = bcrypt.hashSync(password, saltRounds);
                        db.run(
                            `INSERT INTO users (username, hashed_password, name, email, email_verified) VALUES (?, ?, ?, ?, ?)`,
                            [req.body.username, hashedPassword, req.body.name, email, 0],
                            function (err) {
                                if (err) return done(err);
                                const newUser = {
                                    id: this.lastID,
                                    username: req.body.username,
                                    name: req.body.name,
                                    email: email,
                                };
                                return done(null, newUser);
                            }
                        );
                    }
                }
            );
        }
    )
);

passport.use(
    "local-login",
    new LocalStrategy(
        {
            usernameField: "email",
            passwordField: "password",
        },
        function (email, password, done) {
            db.get(
                "SELECT * FROM users WHERE email = ? ",
                [email],
                function (err, user) {
                    if (err) return done(err);
                    if (!user) {
                        return done(null, false, { message: "No user found." });
                    }
                    bcrypt.compare(
                        password,
                        user.hashed_password,
                        function (err, isMatch) {
                            if (err) return done(err);
                            if (!isMatch)
                                return done(null, false, { message: "Wrong password." });
                            return done(null, user);
                        }
                    );
                }
            );
        }
    )
);


passport.serializeUser((user, cb) => {
    process.nextTick(() => {
        return cb(null, { id: user.id, username: user.username, name: user.name });
    });
});

passport.deserializeUser((user, cb) => {
    process.nextTick(() => {
        return cb(null, user);
    });
});

var router = express.Router();
router.use(require('express-flash')());

router.get("/login", (req, res, next) => {
    res.render("login");
});

//auth google
router.get(
    "/login/federated/google",
    passport.authenticate("google", {
        scope: ["profile"],
    })
);

// auth redirect
router.get(
    "/auth/google/redirect",
    passport.authenticate("google"),
    (req, res) => {
        res.redirect("/");
    }
);

// auth local
router.get("/signup", (req, res) => {
    console.log("Route /signup atteinte");
    res.render("signup", { hasErrors: false, errors: [] });
});

router.post(
    "/signup",
    passport.authenticate("local-signup", {
        successRedirect: "/",
        failureRedirect: "/signup",
        failureFlash: true,
    })
);

router.post(
    "/login",
    passport.authenticate("local-login", {
        successRedirect: "/",
        failureRedirect: "/login",
        failureFlash: true,
    })
);

router.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: "Email ou mot de passe incorrect.",
    }),
    function (req, res) {
        res.redirect("/");
    }
);

router.post("/logout", (req, res, next) => {
    req.logout();
    res.redirect("/");
})

module.exports = router;