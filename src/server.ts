import app from "./app";

const port = 5000;

const server = async () => {
  try {

    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  } catch (err) {
    console.error(err);
  }
};

server();
