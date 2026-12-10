import mongoose from "mongoose";

const conn = async () => {
  mongoose
    .connect(process.env.MONGO_URL)
    .then(() => console.log("Database Connected "))
    .catch((err) => console.log(err))
    .finally(() => console.log("DB Process completed"));
};

export default conn;
