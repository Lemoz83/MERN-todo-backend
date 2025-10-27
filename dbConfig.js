import { MongoClient } from "mongodb";

// connection with MongoDB Atlas
const url =
  "mongodb+srv://getlemo280683:Lemo%40123@cluster0.xsbpfjn.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const dbName = "todo-project";
const client = new MongoClient(url);

export const connection = async () => {
  const connect = await client.connect();
  return connect.db(dbName);
};
