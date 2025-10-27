import express from "express";
import { connection } from "./dbConfig.js";
import cors from "cors";
import { ObjectId } from "mongodb";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const app = express();

//middleware===
app.use(
  cors({
    //for token credentials
    origin: "https://lemoz-mern-todo.netlify.app/",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Post/Add todo data
app.post("/todoTask", verifyJWTToken, async (req, res) => {
  const db = await connection(); // imported connection function from dbConfig.js
  const collection = db.collection("todo");
  const result = await collection.insertOne(req.body);
  if (!result) {
    res.send({ message: "New Task Data not added", success: false });
  }
  res.send({ message: "New Task Data added", success: true, result });
});

// API get todo data list
app.get("/getTask", verifyJWTToken, async (req, res) => {
  const db = await connection(); // imported connection function from dbConfig.js
  const collection = db.collection("todo");
  const result = await collection.find().toArray();
  //console.log("cookies", req.cookies.token);
  if (!result) {
    res.send({ message: "Task Data not found", success: false, result: null });
  }
  res.send({
    message: "Task Data fetched successfully",
    success: true,
    result,
  });
});

// API delete todo data
app.delete("/deleteTask/:id", verifyJWTToken, async (req, res) => {
  const db = await connection(); // imported connection function from dbConfig.js
  const collection = db.collection("todo");
  const id = req.params.id;
  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  if (!result) {
    res.send({ message: "Task Data not deleted", success: false });
  }
  res.send({
    message: "Task Data deleted successfully",
    success: true,
    result,
  });
});
// API delete selected todo data
app.delete("/deleteSelectedTask/", verifyJWTToken, async (req, res) => {
  const db = await connection(); // imported connection function from dbConfig.js
  const collection = db.collection("todo");
  const ids = await req.body;
  const selectedIds = ids.map((id) => new ObjectId(id));
  const result = await collection.deleteMany({ _id: { $in: selectedIds } });
  if (!result) {
    res.send({ message: "Selected Task Data not deleted", success: false });
  }
  res.send({
    message: "Selected Task Data deleted successfully",
    success: true,
    result,
  });
});

// API get todo data for edit form
app.get("/editTask/:id", verifyJWTToken, async (req, res) => {
  const db = await connection(); // imported connection function from dbConfig.js
  const collection = db.collection("todo");
  const id = req.params.id;
  const result = await collection.findOne({ _id: new ObjectId(id) });
  if (!result) {
    res.send({
      message: "Edit Task Data not found",
      success: false,
      result: null,
    });
  }
  res.send({
    message: "Edit Task Data fetched successfully",
    success: true,
    result,
  });
});

// API put todo data update
app.put("/updateTask/", verifyJWTToken, async (req, res) => {
  const db = await connection(); // imported connection function from dbConfig.js
  const collection = db.collection("todo");

  const { _id, title, description } = req.body;

  // Update the task in MongoDB
  const result = await collection.updateOne(
    { _id: new ObjectId(_id) },
    { $set: { title, description } }
  );

  if (!result) {
    res.send({
      message: "Task Data not updated",
      success: false,
      result: null,
    });
  }
  res.send({
    message: "Task Data updated successfully",
    success: true,
    result,
  });
});

// API Post signup
app.post("/signup", async (req, res) => {
  const userData = req.body;
  //console.log(userData);
  if (userData.email && userData.password) {
    const db = await connection(); // imported connection function from dbConfig.js
    const collection = db.collection("users");
    const result = await collection.insertOne(userData);
    if (result) {
      jwt.sign(userData, "secretkey123", { expiresIn: "5d" }, (err, token) => {
        //console.log(token);
        res.send({
          success: true,
          message: "You have successfully signed up",
          token,
        });
      });
    }
  } else {
    res.send({
      success: false,
      message: "Incomplete details! Try again ",
    });
  }
});

// API login
app.post("/login", async (req, res) => {
  const userData = req.body;
  //console.log(userData);
  if (userData.email && userData.password) {
    const db = await connection(); // imported connection function from dbConfig.js
    const collection = db.collection("users");
    const result = await collection.findOne({
      email: userData.email,
      password: userData.password,
    });
    if (result) {
      // this is the data fetched on loginForm===
      jwt.sign(userData, "secretkey123", { expiresIn: "5d" }, (err, token) => {
        //console.log("token:", token);
        res.send({
          success: true,
          message: "You have successfully logged in",
          token,
        });
      });
    } else {
      res.send({
        success: false,
        message: "Email & Password do not match",
      });
    }
  } else {
    res.send({
      success: false,
      message: "Incomplete details! Try again ",
    });
  }
});
//This is a middleware function
function verifyJWTToken(req, res, next) {
  const token = req.cookies.token;
  jwt.verify(token, "secretkey123", (err, decode) => {
    if (err) {
      res.send({
        success: false,
        message: "Invalid Token",
      });
    }
    //console.log("decode:", decode);
    next();
  });
}
app.listen(5000, () => {
  console.log("Running on server 5000..........");
});
