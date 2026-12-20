const Ajv = require("ajv");
const ajv = new Ajv();

const ingredientDao = require("../../dao/ingredient-dao.js");

const schema = {
  type: "object",
  properties: {
    name: { type: "string", pattern: "\\S", maxLength: 100 },
  },
  required: ["name"],
  additionalProperties: false,
};

async function CreateAbl(req, res) {
  try {
    let ingredient = req.body;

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
    if (ingredientDao.findByName(ingredient.name)) {
      res.status(400).json({
        code: "ingredientAlreadyExists",
        message: `ingredient with name ${ingredient.name} already exists`,
      });
      return;
    }

    ingredient = ingredientDao.create(ingredient);
    res.json(ingredient);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = CreateAbl;
