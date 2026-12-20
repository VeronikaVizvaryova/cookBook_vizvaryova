const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const recipeFolderPath = path.join(__dirname, "storage", "recipeList");

function get(recipeId) {
  try {
    const filePath = path.join(recipeFolderPath, `${recipeId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadRecipe", message: error.message };
  }
}

function create(recipe) {
  try {
    recipe.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(recipeFolderPath, `${recipe.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(recipe), "utf8");
    return recipe;
  } catch (error) {
    throw { code: "failedToCreateRecipe", message: error.message };
  }
}

function update(recipe) {
  try {
    const currentRecipe = get(recipe.id);
    if (!currentRecipe) return null;
    const newRecipe = { ...currentRecipe, ...recipe };
    const filePath = path.join(recipeFolderPath, `${recipe.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(newRecipe), "utf8");
    return newRecipe;
  } catch (error) {
    throw { code: "failedToUpdateRecipe", message: error.message };
  }
}

function remove(recipeId) {
  try {
    const filePath = path.join(recipeFolderPath, `${recipeId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveRecipe", message: error.message };
  }
}

function list(filter = {}) {
  try {
    const files = fs
      .readdirSync(recipeFolderPath)
      .filter((file) => file.endsWith(".json"));
    let recipeList = files.map((file) =>
      JSON.parse(fs.readFileSync(path.join(recipeFolderPath, file), "utf8"))
    );
    if (filter.name) {
      recipeList = recipeList.filter((item) =>
        item.name.toLowerCase().includes(filter.name.toLowerCase())
      );
    }
    recipeList.sort((a, b) => a.name.localeCompare(b.name));
    return recipeList;
  } catch (error) {
    throw { code: "failedToListRecipes", message: error.message };
  }
}

function listByIngredientId(ingredientId) {
  return list().filter((recipe) =>
    recipe.ingredientList.some((item) => item.ingredientId === ingredientId)
  );
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
  listByIngredientId,
};
