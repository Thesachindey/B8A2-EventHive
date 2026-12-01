import express from "express";
import cors from "cors";

const app = express();

//cors middleware
app.use(cors({origin: "http://localhost:4000"}));
// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send({ message: "Hello sachin!" });
});

export default app;