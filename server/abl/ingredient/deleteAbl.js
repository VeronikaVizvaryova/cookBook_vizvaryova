const Ajv = require("ajv");
const ajv = new Ajv();

const ingredientDao = require("../../dao/ingredient-dao.js");
const recipeDao = require("../../dao/recipe-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string" },
  },
  required: ["id"],
  additionalProperties: false,
};

async function DeleteAbl(req, res) {
  try {
    const reqParams = req.body;

    const valid = ajv.validate(schema, reqParams);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    const recipeList = recipeDao.listByIngredientId(reqParams.id);
    if (recipeList.length) {
      res.status(400).json({
        code: "ingredientIsUsedInRecipe",
        message: "ingredient is used in recipes and cannot be deleted",
      });
      return;
    }

    ingredientDao.remove(reqParams.id);
    res.json({});
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = DeleteAbl;
