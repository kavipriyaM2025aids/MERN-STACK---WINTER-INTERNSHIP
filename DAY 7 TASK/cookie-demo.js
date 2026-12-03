
import express from "express";
import cookieParser from "cookie-parser";

const app = express();

app.use(cookieParser());

app.get("/set-cookie", (req, res) => {
    res.cookie("username", "kavi", {
        httpOnly: true,
        maxAge: 60*60*1000
    });
    res.send("Cookie stored successfully!");
});
app.get("/get-cookie", (req, res) => {
    const cookieValue = req.cookies.username;
    res.send(`Cookie value: ${cookieValue}`);
});

app.get("/delete-cookie", (req, res) => {
    res.clearCookie("username");
    res.send("Cookie deleted successfully!");
});

app.listen(5000, () => {
    console.log("Server is running on port 5000");
});