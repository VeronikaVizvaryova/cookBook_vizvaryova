const Ajv = require("ajv");
const ajv = new Ajv();

const ingredientDao = require("../../dao/ingredient-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string", pattern: "\\S", maxLength: 100 },
  },
  required: ["id", "name"],
  additionalProperties: false,
};

async function UpdateAbl(req, res) {
  try {
    const ingredient = req.body;

    const valid = ajv.validate(schema, ingredient);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    ingredient.name = ingredient.name.trim();
    const sameName = ingredientDao.findByName(ingredient.name);
    if (sameName && sameName.id !== ingredient.id) {
      res.status(400).json({
        code: "ingredientAlreadyExists",
        message: `ingredient with name ${ingredient.name} already exists`,
      });
      return;
    }

    const updatedIngredient = ingredientDao.update(ingredient);
    if (!updatedIngredient) {
      res.status(404).json({
        code: "ingredientNotFound",
        message: `ingredient with id ${ingredient.id} not found`,
      });
      return;
    }

    res.json(updatedIngredient);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = UpdateAbl;
