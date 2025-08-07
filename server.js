import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 5000;

app.use(express.urlencoded({ extended: true }));


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


app.use(express.static(path.join(__dirname, "public")));

let feedbacks = [];


try {
  const data = fs.readFileSync("feedback.json", "utf-8");
  feedbacks = data ? JSON.parse(data) : [];
} catch (err) {
  feedbacks = [];
  console.error("Could not read feedback.json, starting with empty array");
}


app.get("/", (req, res) => {
    
  res.render("index");  
});


app.post("/submit", (req, res) => {
  const isanonymous = req.body.anonymous === "on";
  const name = req.body.name.trim();
  const email = req.body.email.trim();
  const rating = req.body.rating;
  const message = req.body.message.trim();
  const date = new Date().toISOString();

  
  if (!isanonymous && (!name || !email)) {
    return res.render("index", { error: "Name and email are required unless submitting anonymously." });
  }

  const feedback = {
    name: isanonymous ? "anonymous" : name,
    email: isanonymous ? "hidden" : email,
    rating,
    message,
    date,
  };

  feedbacks.push(feedback);

  try {
    fs.writeFileSync("feedback.json", JSON.stringify(feedbacks, null, 2));
  } catch (err) {
    console.error("Failed to save feedback:", err);
    return res.render("index", { error: "Failed to save feedback, please try again." });
  }

 
  res.render("thankyou", { name: feedback.name });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
