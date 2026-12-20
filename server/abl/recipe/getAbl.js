const Ajv = require("ajv");
const ajv = new Ajv();

const recipeDao = require("../../dao/recipe-dao.js");
const ingredientDao = require("../../dao/ingredient-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string" },
  },
  required: ["id"],
  additionalProperties: false,
};

async function GetAbl(req, res) {
  try {
    const reqParams = req.query?.id ? req.query : req.body;

    const valid = ajv.validate(schema, reqParams);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    const recipe = recipeDao.get(reqParams.id);
    if (!recipe) {
      res.status(404).json({
        code: "recipeNotFound",
        message: `recipe with id ${reqParams.id} not found`,
      });
      return;
    }

    const ingredientMap = ingredientDao.getIngredientMap();
    recipe.ingredientList.forEach((item) => {
      item.name = ingredientMap[item.ingredientId]?.name;
    });

    res.json(recipe);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = GetAbl;
