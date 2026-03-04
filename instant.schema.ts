import { i } from '@instantdb/react';

const schema = i.schema({
  entities: {
    fridgeItems: i.entity({
      name: i.string(),
      quantity: i.string(),
      expirationDate: i.date().optional(),
      status: i.string(),
      createdAt: i.date().indexed(),
      userId: i.string(),
    }),
    recipes: i.entity({
      title: i.string(),
      instructions: i.string(),
      createdAt: i.date().indexed(),
      userId: i.string(),
    }),
    recipeIngredients: i.entity({
      ingredientName: i.string(),
      quantity: i.string(),
      recipeId: i.string(),
      userId: i.string(),
    }),
    savedGroceryItems: i.entity({
      name: i.string(),
      quantity: i.string(),
      expirationDate: i.date().optional(),
      userId: i.string(),
      createdAt: i.date().indexed(),
    }),
  },
});

export default schema;
