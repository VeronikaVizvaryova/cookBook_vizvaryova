const express = require("express");
const app = express();
const port = 8888;

const recipeController = require("./controller/recipe");
const ingredientController = require("./controller/ingredient");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/recipe", recipeController);
app.use("/ingredient", ingredientController);

app.listen(port, () => {
  console.log(`CookBook app listening on port ${port}`);
});
