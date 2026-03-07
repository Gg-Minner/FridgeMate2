import type { InstantRules } from '@instantdb/react';

const rules = {
  $users: {
    allow: {
      view: 'auth.id == data.id',
      create: 'false',
      update: 'false',
      delete: 'false',
    },
  },
  userProfiles: {
    allow: {
      view: 'true',
      create: 'true',
      update: 'true',
      delete: 'false',
    },
  },
  fridgeItems: {
    allow: {
      view: 'auth.id != null && auth.id == data.userId',
      create: 'auth.id != null && auth.id == newData.userId',
      update:
        'auth.id != null && auth.id == data.userId && auth.id == newData.userId',
      delete: 'auth.id != null && auth.id == data.userId',
    },
  },
  recipes: {
    allow: {
      view: 'auth.id != null && auth.id == data.userId',
      create: 'auth.id != null && auth.id == newData.userId',
      update:
        'auth.id != null && auth.id == data.userId && auth.id == newData.userId',
      delete: 'auth.id != null && auth.id == data.userId',
    },
  },
  recipeIngredients: {
    allow: {
      view: 'auth.id != null && auth.id == data.userId',
      create: 'auth.id != null && auth.id == newData.userId',
      update:
        'auth.id != null && auth.id == data.userId && auth.id == newData.userId',
      delete: 'auth.id != null && auth.id == data.userId',
    },
  },
  savedGroceryItems: {
    allow: {
      view: 'auth.id != null && auth.id == data.userId',
      create: 'auth.id != null && auth.id == newData.userId',
      update:
        'auth.id != null && auth.id == data.userId && auth.id == newData.userId',
      delete: 'auth.id != null && auth.id == data.userId',
    },
  },
  savedGroceryLists: {
    allow: {
      view: 'auth.id != null && auth.id == data.userId',
      create: 'auth.id != null && auth.id == newData.userId',
      update:
        'auth.id != null && auth.id == data.userId && auth.id == newData.userId',
      delete: 'auth.id != null && auth.id == data.userId',
    },
  },
  savedGroceryListItems: {
    allow: {
      view: 'auth.id != null && auth.id == data.userId',
      create: 'auth.id != null && auth.id == newData.userId',
      update: 'auth.id != null && auth.id == data.userId',
      delete: 'auth.id != null && auth.id == data.userId',
    },
  },
} satisfies InstantRules;

export default rules;
