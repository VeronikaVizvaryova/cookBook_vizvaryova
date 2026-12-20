const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ingredientFolderPath = path.join(__dirname, "storage", "ingredientList");

function get(ingredientId) {
  try {
    const filePath = path.join(ingredientFolderPath, `${ingredientId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadIngredient", message: error.message };
  }
}

function create(ingredient) {
  try {
    ingredient.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(ingredientFolderPath, `${ingredient.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(ingredient), "utf8");
    return ingredient;
  } catch (error) {
    throw { code: "failedToCreateIngredient", message: error.message };
  }
}

function update(ingredient) {
  try {
    const currentIngredient = get(ingredient.id);
    if (!currentIngredient) return null;
    const newIngredient = { ...currentIngredient, ...ingredient };
    const filePath = path.join(ingredientFolderPath, `${ingredient.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(newIngredient), "utf8");
    return newIngredient;
  } catch (error) {
    throw { code: "failedToUpdateIngredient", message: error.message };
  }
}

function remove(ingredientId) {
  try {
    const filePath = path.join(ingredientFolderPath, `${ingredientId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveIngredient", message: error.message };
  }
}

function list(filter = {}) {
  try {
    const files = fs
      .readdirSync(ingredientFolderPath)
      .filter((file) => file.endsWith(".json"));
    let ingredientList = files.map((file) =>
      JSON.parse(fs.readFileSync(path.join(ingredientFolderPath, file), "utf8"))
    );
    if (filter.name) {
      ingredientList = ingredientList.filter((item) =>
        item.name.toLowerCase().includes(filter.name.toLowerCase())
      );
    }
    ingredientList.sort((a, b) => a.name.localeCompare(b.name));
    return ingredientList;
  } catch (error) {
    throw { code: "failedToListIngredients", message: error.message };
  }
}

function findByName(name) {
  const ingredientList = list();
  return ingredientList.find(
    (item) => item.name.toLowerCase() === name.toLowerCase()
  );
}

function getIngredientMap() {
  const ingredientMap = {};
  list().forEach((ingredient) => {
    ingredientMap[ingredient.id] = ingredient;
  });
  return ingredientMap;
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
  findByName,
  getIngredientMap,
};
