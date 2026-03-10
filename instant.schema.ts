import { i } from '@instantdb/react';

const schema = i.schema({
  entities: {
    userProfiles: i.entity({
      email: i.string().indexed(),
      userId: i.string().indexed(),
      phone: i.string(),
      salt: i.string(),
      passwordHash: i.string(),
      createdAt: i.date().indexed(),
    }),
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
    savedGroceryLists: i.entity({
      name: i.string(),
      savedAt: i.date().indexed(),
      userId: i.string().indexed(),
    }),
    savedGroceryListItems: i.entity({
      listId: i.string().indexed(),
      userId: i.string().indexed(),
      name: i.string(),
      quantity: i.string(),
      expirationDate: i.date().optional(),
    }),
  },
});

export default schema;
