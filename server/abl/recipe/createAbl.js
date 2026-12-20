const Ajv = require("ajv");
const ajv = new Ajv();

const recipeDao = require("../../dao/recipe-dao.js");
const ingredientDao = require("../../dao/ingredient-dao.js");

const schema = {
  type: "object",
  properties: {
    name: { type: "string", pattern: "\\S", maxLength: 100 },
    description: { type: "string", maxLength: 500 },
    procedure: { type: "string", pattern: "\\S", maxLength: 5000 },
    ingredientList: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          ingredientId: { type: "string" },
          amount: { type: "number", exclusiveMinimum: 0 },
          unit: { type: "string", enum: ["g", "kg", "ml", "l", "ks", "lyzica", "lyzicka", "stipka"] },
        },
        required: ["ingredientId", "amount", "unit"],
        additionalProperties: false,
      },
    },
  },
  required: ["name", "procedure", "ingredientList"],
  additionalProperties: false,
};

async function CreateAbl(req, res) {
  try {
    let recipe = req.body;

    const valid = ajv.validate(schema, recipe);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    const ingredientMap = ingredientDao.getIngredientMap();
    const usedIds = [];
    for (const item of recipe.ingredientList) {
      if (!ingredientMap[item.ingredientId]) {
        res.status(400).json({
          code: "ingredientDoesNotExist",
          message: `ingredient with id ${item.ingredientId} does not exist`,
        });
        return;
      }
      if (usedIds.includes(item.ingredientId)) {
        res.status(400).json({
          code: "ingredientAlreadyAssigned",
          message: `ingredient with id ${item.ingredientId} is already assigned to recipe`,
        });
        return;
      }
      usedIds.push(item.ingredientId);
    }

    if (!recipe.description) recipe.description = "";
    recipe = recipeDao.create(recipe);

    res.json(recipe);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = CreateAbl;
