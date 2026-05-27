const User = require("../models/user");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async(req, res) => {
    console.log("[Signup] POST /signup received. Body:", {
        username: req.body.username,
        email: req.body.email,
        passwordLength: req.body.password ? req.body.password.length : 0,
        terms: req.body.terms,
    });
    try {
        let { username, email, password } = req.body;

        if (!username || !email || !password) {
            console.log("[Signup] Missing required fields");
            req.flash("error", "All fields are required.");
            return res.redirect("/signup");
        }

        const newUser = new User({ email, username });
        console.log("[Signup] Calling User.register for:", username);
        const registeredUser = await User.register(newUser, password);
        console.log("[Signup] User registered successfully:", registeredUser._id);

        req.login(registeredUser, (err) => {
            if (err) {
                console.log("[Signup] req.login error:", err);
                req.flash("error", err.message || "Could not log you in.");
                return res.redirect("/signup");
            }
            console.log("[Signup] Login successful, redirecting to /listings");
            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");
        });
    } catch(e) {
        console.log("[Signup] ERROR:", e.message);
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
        req.flash("success", "Welcome back to Wanderlust!");
        let redirectUrl = res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl); 
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if(err) {
            return next(err);
        }
        req.flash("success", "you are logged out!");
        res.redirect("/listings");
    });
};

module.exports.toggleSave = async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
    }
    try {
        const { listingId } = req.params;
        const user = req.user;
        const saved = user.savedListings.some(
            (id) => id.toString() === listingId
        );
        if (saved) {
            await user.updateOne({ $pull: { savedListings: listingId } });
            return res.json({ saved: false });
        } else {
            await user.updateOne({ $addToSet: { savedListings: listingId } });
            return res.json({ saved: true });
        }
    } catch (e) {
        return res.status(500).json({ error: e.message });
    }
};