function isAuth(req, res, next) {
    console.log("hello session",req.session);
    console.log("hello session user",req.session.user);
    if(!req.session.user){
        res.redirect("/");
    } else {
        next();
    }
}

module.exports = isAuth;