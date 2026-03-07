'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';
import FridgeLogo from '@/components/FridgeLogo';
import { id } from '@instantdb/react';

const EXPIRING_DAYS = 3;

export default function FridgePage() {
  const router = useRouter();
  const { user, isLoading } = db.useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user) router.replace('/login');
  }, [isLoading, user, router]);
  const { data, isLoading: queryLoading, error } = db.useQuery(
    user
      ? {
          fridgeItems: {
            $: {
              where: { userId: user.id, status: 'in_fridge' },
              order: { createdAt: 'desc' },
            },
          },
        }
      : null
  );
  const { data: groceryData, isLoading: groceryLoading, error: groceryQueryError } = db.useQuery(
    user
      ? {
          fridgeItems: {
            $: {
              where: { userId: user.id, status: 'on_grocery_list' },
              order: { createdAt: 'desc' },
            },
          },
        }
      : null
  );
  const { data: recipesData } = db.useQuery(
    user ? { recipes: { $: { where: { userId: user.id }, order: { createdAt: 'desc' } } } } : null
  );
  const { data: ingredientsData } = db.useQuery(
    user ? { recipeIngredients: { $: { where: { userId: user.id } } } } : null
  );
  const { data: savedListsData } = db.useQuery(
    user
      ? {
          savedGroceryLists: {
            $: {
              where: { userId: user.id },
              order: { savedAt: 'desc' },
            },
          },
        }
      : null
  );
  const { data: savedListItemsData } = db.useQuery(
    user
      ? {
          savedGroceryListItems: {
            $: { where: { userId: user.id } },
          },
        }
      : null
  );

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [addError, setAddError] = useState('');
  const [groceryName, setGroceryName] = useState('');
  const [groceryQty, setGroceryQty] = useState('');
  const [groceryExpirationDate, setGroceryExpirationDate] = useState('');
  const [groceryError, setGroceryError] = useState('');
  const [showGroceryModal, setShowGroceryModal] = useState(false);
  const [showFridgeModal, setShowFridgeModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showViewRecipeModal, setShowViewRecipeModal] = useState(false);
  const [showAddIngredientsModal, setShowAddIngredientsModal] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeInstructions, setRecipeInstructions] = useState('');
  const [recipeError, setRecipeError] = useState('');
  const [ingName, setIngName] = useState('');
  const [ingQty, setIngQty] = useState('');
  const [fridgeExpanded, setFridgeExpanded] = useState(true);
  const [groceryExpanded, setGroceryExpanded] = useState(false);
  const [recipesExpanded, setRecipesExpanded] = useState(false);
  const [showSaveListModal, setShowSaveListModal] = useState(false);
  const [saveListName, setSaveListName] = useState('');
  const [showListHistoryModal, setShowListHistoryModal] = useState(false);

  const limitChars = (value: string, maxChars = 50) => {
    if (!value) return '';
    if (value.length <= maxChars) return value;
    return value.slice(0, maxChars);
  };

  const items = data?.fridgeItems ?? [];
  const groceryItems = groceryData?.fridgeItems ?? [];
  const recipes = recipesData?.recipes ?? [];
  const savedLists = savedListsData?.savedGroceryLists ?? [];
  const allSavedListItems = savedListItemsData?.savedGroceryListItems ?? [];
  const savedListIds = useMemo(() => new Set(savedLists.map((l) => l.id)), [savedLists]);
  const savedListItemsByList = useMemo(() => {
    const byList: Record<string, { id: string; name: string; quantity: string; expirationDate?: Date | null }[]> = {};
    allSavedListItems.forEach((item) => {
      if (savedListIds.has(item.listId)) {
        if (!byList[item.listId]) byList[item.listId] = [];
        byList[item.listId].push(item);
      }
    });
    return byList;
  }, [allSavedListItems, savedListIds]);
  const allRecipeIngredients = ingredientsData?.recipeIngredients ?? [];
  const fridgeNames = useMemo(
    () => new Set(items.map((i) => i.name.toLowerCase().trim())),
    [items]
  );
  const recipeSummaries = useMemo(() => {
    return recipes.map((recipe) => {
      const ings = allRecipeIngredients.filter((ri) => ri.recipeId === recipe.id);
      const missing = ings.filter(
        (ri) => !fridgeNames.has(ri.ingredientName.toLowerCase().trim())
      );
      return { recipe, missing, missingCount: missing.length };
    });
  }, [recipes, allRecipeIngredients, fridgeNames]);
  const selectedRecipe = selectedRecipeId
    ? recipes.find((r) => r.id === selectedRecipeId)
    : null;
  const selectedRecipeIngredients = selectedRecipeId
    ? allRecipeIngredients.filter((ri) => ri.recipeId === selectedRecipeId)
    : [];
  const missingIngredients = useMemo(
    () =>
      selectedRecipeIngredients.filter(
        (ri) => !fridgeNames.has(ri.ingredientName.toLowerCase().trim())
      ),
    [selectedRecipeIngredients, fridgeNames]
  );
  const now = new Date();
  const endOfTomorrow = new Date(now);
  endOfTomorrow.setDate(endOfTomorrow.getDate() + 1);
  endOfTomorrow.setHours(23, 59, 59, 999);
  const expiringSoonEnd = new Date(now);
  expiringSoonEnd.setDate(expiringSoonEnd.getDate() + EXPIRING_DAYS);
  const expiringVerySoonItems = items.filter((item) => {
    const exp = item.expirationDate;
    if (!exp) return false;
    const d = exp instanceof Date ? exp : new Date(exp);
    return d >= now && d <= endOfTomorrow;
  });
  const expiringSoonItems = items.filter((item) => {
    const exp = item.expirationDate;
    if (!exp) return false;
    const d = exp instanceof Date ? exp : new Date(exp);
    return d > endOfTomorrow && d <= expiringSoonEnd;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setAddError('');
    try {
      await db.transact(
        db.tx.fridgeItems[id()].update({
          name: name.trim(),
          quantity: quantity.trim() || '1',
          status: 'in_fridge',
          userId: user.id,
          createdAt: new Date(),
          ...(expirationDate ? { expirationDate: new Date(expirationDate) } : {}),
        })
      );
      setName('');
      setQuantity('');
      setExpirationDate('');
      setShowFridgeModal(false);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Failed to add item');
    }
  };

  const handleDelete = async (itemId: string) => {
    try {
      await db.transact(db.tx.fridgeItems[itemId].delete());
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToGrocery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setGroceryError('');
    const name = groceryName.trim();
    const qty = groceryQty.trim() || '1';
    const exp = groceryExpirationDate ? new Date(groceryExpirationDate) : undefined;
    try {
      await db.transact([
        db.tx.fridgeItems[id()].update({
          name,
          quantity: qty,
          status: 'on_grocery_list',
          userId: user.id,
          createdAt: new Date(),
          ...(exp ? { expirationDate: exp } : {}),
        }),
        db.tx.savedGroceryItems[id()].update({
          name,
          quantity: qty,
          userId: user.id,
          createdAt: new Date(),
          ...(exp ? { expirationDate: exp } : {}),
        }),
      ]);
      setGroceryName('');
      setGroceryQty('');
      setGroceryExpirationDate('');
    } catch (err) {
      setGroceryError(err instanceof Error ? err.message : 'Failed to add');
    }
  };

  const handleAddFromFridgeToGrocery = async (
    itemName: string,
    itemQty: string,
    itemExpiration?: Date | null
  ) => {
    if (!user) return;
    const qty = itemQty || '1';
    const exp = itemExpiration instanceof Date ? itemExpiration : undefined;
    try {
      await db.transact([
        db.tx.fridgeItems[id()].update({
          name: itemName,
          quantity: qty,
          status: 'on_grocery_list',
          userId: user.id,
          createdAt: new Date(),
          ...(exp ? { expirationDate: exp } : {}),
        }),
        db.tx.savedGroceryItems[id()].update({
          name: itemName,
          quantity: qty,
          userId: user.id,
          createdAt: new Date(),
          ...(exp ? { expirationDate: exp } : {}),
        }),
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveAllToFridge = async () => {
    if (!user) return;
    try {
      await db.transact(
        groceryItems.map((item) =>
          db.tx.fridgeItems[item.id].update({ status: 'in_fridge' })
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCurrentList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || groceryItems.length === 0) return;
    const name = saveListName.trim() || 'My list';
    try {
      const listId = id();
      await db.transact([
        db.tx.savedGroceryLists[listId].update({
          name: limitChars(name, 50),
          savedAt: new Date(),
          userId: user.id,
        }),
        ...groceryItems.map((item) =>
          db.tx.savedGroceryListItems[id()].update({
            listId,
            userId: user.id,
            name: item.name,
            quantity: item.quantity || '1',
            expirationDate: item.expirationDate ?? undefined,
          })
        ),
      ]);
      setSaveListName('');
      setShowSaveListModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleImportList = async (listId: string) => {
    if (!user) return;
    const listItems = savedListItemsByList[listId] ?? [];
    if (listItems.length === 0) return;
    const currentNames = new Set(
      groceryItems.map((i) => i.name.toLowerCase().trim())
    );
    try {
      const txs = listItems
        .filter((item) => !currentNames.has(item.name.toLowerCase().trim()))
        .map((item) =>
          db.tx.fridgeItems[id()].update({
            name: item.name,
            quantity: item.quantity || '1',
            status: 'on_grocery_list',
            userId: user.id,
            createdAt: new Date(),
            ...(item.expirationDate ? { expirationDate: item.expirationDate } : {}),
          })
        );
      if (txs.length > 0) await db.transact(txs);
      setShowListHistoryModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const openNewRecipeModal = () => {
    setSelectedRecipeId(null);
    setRecipeTitle('');
    setRecipeInstructions('');
    setRecipeError('');
    setIngName('');
    setIngQty('');
    setShowRecipeModal(true);
  };

  const openViewRecipeModal = (recipe: { id: string; title: string; instructions: string }) => {
    setSelectedRecipeId(recipe.id);
    setRecipeTitle(recipe.title);
    setRecipeInstructions(recipe.instructions ?? '');
    setRecipeError('');
    setShowViewRecipeModal(true);
  };

  const openAddIngredientsModal = (recipe: { id: string; title: string }) => {
    setSelectedRecipeId(recipe.id);
    setIngName('');
    setIngQty('');
    setShowAddIngredientsModal(true);
  };

  const closeRecipeModal = () => {
    setShowRecipeModal(false);
    setShowViewRecipeModal(false);
    setShowAddIngredientsModal(false);
    setSelectedRecipeId(null);
  };

  const handleCreateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setRecipeError('');
    try {
      const recipeId = id();
      await db.transact(
        db.tx.recipes[recipeId].update({
          title: recipeTitle.trim(),
          instructions: recipeInstructions.trim(),
          userId: user.id,
          createdAt: new Date(),
        })
      );
      setRecipeTitle('');
      setRecipeInstructions('');
      closeRecipeModal();
    } catch (err) {
      setRecipeError(err instanceof Error ? err.message : 'Failed to create recipe');
    }
  };

  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedRecipeId) return;
    setRecipeError('');
    try {
      await db.transact(
        db.tx.recipes[selectedRecipeId].update({
          title: recipeTitle.trim(),
          instructions: recipeInstructions.trim(),
        })
      );
    } catch (err) {
      setRecipeError(err instanceof Error ? err.message : 'Failed to save');
    }
  };

  const handleAddRecipeIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedRecipeId) return;
    try {
      await db.transact(
        db.tx.recipeIngredients[id()].update({
          recipeId: selectedRecipeId,
          userId: user.id,
          ingredientName: ingName.trim(),
          quantity: ingQty.trim() || '1',
        })
      );
      setIngName('');
      setIngQty('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFromFridgeToRecipe = (itemName: string, itemQty: string) => {
    if (!user || !selectedRecipeId) return;
    db.transact(
      db.tx.recipeIngredients[id()].update({
        recipeId: selectedRecipeId,
        userId: user.id,
        ingredientName: itemName,
        quantity: itemQty || '1',
      })
    ).catch(console.error);
  };

  const handleRemoveRecipeIngredient = (ingId: string) => {
    db.transact(db.tx.recipeIngredients[ingId].delete()).catch(console.error);
  };

  const handleDeleteRecipe = async () => {
    if (!selectedRecipeId) return;
    try {
      const toDelete = selectedRecipeIngredients.map((ri) =>
        db.tx.recipeIngredients[ri.id].delete()
      );
      await db.transact([
        ...toDelete,
        db.tx.recipes[selectedRecipeId].delete(),
      ]);
      closeRecipeModal();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMissingToGrocery = async () => {
    if (!user) return;
    try {
      for (const m of missingIngredients) {
        await db.transact(
          db.tx.fridgeItems[id()].update({
            name: m.ingredientName,
            quantity: m.quantity,
            status: 'on_grocery_list',
            userId: user.id,
            createdAt: new Date(),
          })
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#166534]">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  const handleSignOut = () => {
    db.auth.signOut();
    router.replace('/login');
  };

  return (
    <div className="relative min-h-screen bg-[#166534] p-4">
      <nav className="relative z-10 mb-6 flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-900/60 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-accent/20 text-slate-100">
            <FridgeLogo size={28} />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-100">FridgeMate</h1>
            <p className="text-xs text-slate-400">Fridge · Recipes · Grocery</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/fridge" className="btn-secondary">Fridge</Link>
          <button className="btn-secondary" onClick={handleSignOut}>Sign out</button>
        </div>
      </nav>

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col gap-6 lg:flex-row lg:justify-center">
        <div className="card w-full shrink-0 lg:max-w-sm lg:flex-1">
          <div className="card-header flex items-center justify-between gap-2">
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center gap-2 text-left hover:opacity-90"
              onClick={() => setFridgeExpanded((e) => !e)}
              aria-expanded={fridgeExpanded}
            >
              <span
                className={`inline-block text-slate-400 transition-transform ${fridgeExpanded ? 'rotate-0' : '-rotate-90'}`}
                aria-hidden
              >
                ▼
              </span>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <span className="text-base" aria-hidden>🧊</span>
                In the fridge
              </h2>
            </button>
            <button
              type="button"
              className="btn-secondary text-xs"
              onClick={(e) => { e.stopPropagation(); setShowFridgeModal(true); }}
            >
              Add items
            </button>
          </div>
          {fridgeExpanded && (
            <>
          {queryLoading && <p className="text-xs text-slate-400">Loading...</p>}
          {error && <p className="text-xs text-red-400">Failed to load items.</p>}
          {!queryLoading && !error && items.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-600/60 bg-slate-800/30 py-8 text-center">
              <p className="text-xs text-slate-500">No items yet.</p>
                <p className="mt-1 text-xs text-slate-600">Tap “Add items” to add ingredients</p>
              </div>
            )}
          {!queryLoading && !error && items.length > 0 && (
            <ul className="space-y-1">
              {expiringVerySoonItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-sm text-red-300"
                >
                  <span>
                    {item.name} {item.quantity && `· ${item.quantity}`}
                    {item.expirationDate && (
                      <span className="ml-1 text-red-200/80">
                        ({new Date(item.expirationDate).toLocaleDateString()})
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="text-red-400 hover:text-red-300 text-xs"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Remove"
                  >
                    Remove
                  </button>
                </li>
              ))}
              {expiringSoonItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-sm text-amber-300"
                >
                  <span>
                    {item.name} {item.quantity && `· ${item.quantity}`}
                    {item.expirationDate && (
                      <span className="ml-1 text-amber-200/80">
                        ({new Date(item.expirationDate).toLocaleDateString()})
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="text-amber-400 hover:text-amber-300 text-xs"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Remove"
                  >
                    Remove
                  </button>
                </li>
              ))}
              {items
                .filter(
                  (item) =>
                    !expiringVerySoonItems.some((e) => e.id === item.id) &&
                    !expiringSoonItems.some((e) => e.id === item.id)
                )
                .map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-sm text-slate-200"
                  >
                    <span>
                      {item.name} {item.quantity && `· ${item.quantity}`}
                      {item.expirationDate && (
                        <span className="ml-1 text-slate-400 text-xs">
                          ({new Date(item.expirationDate).toLocaleDateString()})
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      className="text-red-400 hover:text-red-300 text-xs"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Remove"
                    >
                      Remove
                    </button>
                  </li>
                ))}
            </ul>
          )}
            </>
          )}
          {showFridgeModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={() => setShowFridgeModal(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Add to fridge"
            >
              <div
                className="card w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">Add to fridge</h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={() => setShowFridgeModal(false)}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleAdd} className="space-y-2">
                  <input
                    type="text"
                    className="input w-full text-sm"
                    placeholder="Ingredient name"
                    value={name}
                    onChange={(e) => setName(limitChars(e.target.value))}
                    required
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="input w-16 text-sm"
                      placeholder="Qty"
                      value={quantity}
                      onChange={(e) => setQuantity(limitChars(e.target.value))}
                    />
                    <input
                      type="date"
                      className="input flex-1 text-sm"
                      value={expirationDate}
                      onChange={(e) => setExpirationDate(e.target.value)}
                    />
                  </div>
                  {addError && <p className="text-xs text-red-400">{addError}</p>}
                  <button type="submit" className="btn-primary w-full text-sm">Add</button>
                </form>
              </div>
            </div>
          )}
        </div>

        <div className="card w-full shrink-0 lg:w-72 lg:max-w-[18rem] text-white">
          <div className="card-header flex items-center justify-between gap-2">
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center gap-2 text-left hover:opacity-90"
              onClick={() => setGroceryExpanded((e) => !e)}
              aria-expanded={groceryExpanded}
            >
              <span
                className={`inline-block text-slate-400 transition-transform ${groceryExpanded ? 'rotate-0' : '-rotate-90'}`}
                aria-hidden
              >
                ▼
              </span>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <span className="text-base" aria-hidden>🛒</span>
                Grocery list
              </h2>
            </button>
            <div className="flex flex-wrap gap-2">
              {groceryItems.length > 0 && (
                <>
                  <button
                    type="button"
                    className="btn-primary text-xs"
                    onClick={handleMoveAllToFridge}
                  >
                    Move all to fridge
                  </button>
                  <button
                    type="button"
                    className="btn-secondary text-xs"
                    onClick={() => { setSaveListName(''); setShowSaveListModal(true); }}
                  >
                    Save list
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn-secondary text-xs"
                onClick={() => setShowListHistoryModal(true)}
              >
                List history
              </button>
              <button
                type="button"
                className="btn-secondary text-xs"
                onClick={() => setShowGroceryModal(true)}
              >
                Add items
              </button>
            </div>
          </div>
          {groceryExpanded && (
            <>
          {groceryLoading && <p className="text-xs text-white">Loading...</p>}
          {groceryQueryError && <p className="text-xs text-red-400">Failed to load.</p>}
            {!groceryLoading && !groceryQueryError && groceryItems.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-600/60 bg-slate-800/30 py-6 text-center text-white">
                <p className="text-xs">List empty.</p>
                <p className="mt-1 text-xs text-white/80">Use "Add items" to start</p>
              </div>
            )}
          {!groceryLoading && !groceryQueryError && groceryItems.length > 0 && (
            <ul className="space-y-1">
              {groceryItems.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 text-sm text-white">
                  <span>{item.name} {item.quantity && `· ${item.quantity}`}</span>
                  <button
                    type="button"
                    className="text-red-400 hover:text-red-300 text-xs"
                    onClick={() => handleDelete(item.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
            </>
          )}
        </div>


        <div className="card w-full shrink-0 lg:w-72 lg:max-w-[18rem]">
          <div className="card-header flex items-center justify-between gap-2">
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center gap-2 text-left hover:opacity-90"
              onClick={() => setRecipesExpanded((e) => !e)}
              aria-expanded={recipesExpanded}
            >
              <span
                className={`inline-block text-slate-400 transition-transform ${recipesExpanded ? 'rotate-0' : '-rotate-90'}`}
                aria-hidden
              >
                ▼
              </span>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <span className="text-base" aria-hidden>📋</span>
                Recipes
              </h2>
            </button>
            <button
              type="button"
              className="btn-secondary text-xs"
              onClick={(e) => { e.stopPropagation(); openNewRecipeModal(); }}
            >
              New recipe
            </button>
          </div>
          {recipesExpanded && (
            <>
            {recipes.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-600/60 bg-slate-800/30 py-8 text-center">
                <p className="text-xs text-slate-500">No recipes yet.</p>
                <p className="mt-1 text-xs text-slate-600">Tap “New recipe” to create one</p>
              </div>
            )}
          <ul className="space-y-2">
            {recipeSummaries.map(({ recipe, missing, missingCount }) => (
              <li
                key={recipe.id}
                className="rounded-lg border border-slate-700 bg-slate-800/50 px-2 py-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-200">{recipe.title}</span>
                  {missingCount > 0 ? (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-xs text-amber-200">
                      Missing {missingCount}
                    </span>
                  ) : (
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-xs text-emerald-200">
                      Can make
                    </span>
                  )}
                </div>
                <div className="mt-2 flex gap-1">
                  <button
                    type="button"
                    className="btn-secondary flex-1 text-xs"
                    onClick={() => openViewRecipeModal(recipe)}
                  >
                    View recipe
                  </button>
                  <button
                    type="button"
                    className="btn-secondary flex-1 text-xs"
                    onClick={() => openAddIngredientsModal(recipe)}
                  >
                    Add ingredients
                  </button>
                </div>
              </li>
            ))}
          </ul>
            </>
          )}
        </div>

          {showGroceryModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={() => setShowGroceryModal(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Add to grocery list"
            >
              <div
                className="card w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">Add to grocery list</h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={() => setShowGroceryModal(false)}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-medium text-slate-400">Add from fridge</p>
                    <div className="flex flex-wrap gap-1">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className="btn-secondary text-xs py-1 px-2"
                          onClick={() =>
                            handleAddFromFridgeToGrocery(
                              item.name,
                              item.quantity,
                              item.expirationDate
                            )
                          }
                        >
                          {item.name}
                        </button>
                      ))}
                      {items.length === 0 && (
                        <span className="text-xs text-slate-500">No fridge items.</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-slate-400">Add other ingredient</p>
                    <form onSubmit={handleAddToGrocery} className="space-y-2">
                      <input
                        type="text"
                        className="input w-full text-sm"
                        placeholder="Ingredient name"
                        value={groceryName}
                        onChange={(e) => setGroceryName(limitChars(e.target.value))}
                        required
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="input w-16 text-sm"
                          placeholder="Qty"
                          value={groceryQty}
                          onChange={(e) => setGroceryQty(limitChars(e.target.value))}
                        />
                        <input
                          type="date"
                          className="input flex-1 text-sm"
                          value={groceryExpirationDate}
                          onChange={(e) => setGroceryExpirationDate(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn-primary w-full text-sm">
                        Add to list
                      </button>
                    </form>
                    {groceryError && <p className="mt-1 text-xs text-red-400">{groceryError}</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {showSaveListModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={() => setShowSaveListModal(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Save grocery list"
            >
              <div
                className="card w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">Save list</h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={() => setShowSaveListModal(false)}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleSaveCurrentList} className="space-y-2">
                  <input
                    type="text"
                    className="input w-full text-sm"
                    placeholder="List name (e.g. Weekly shop)"
                    value={saveListName}
                    onChange={(e) => setSaveListName(limitChars(e.target.value))}
                    maxLength={50}
                  />
                  <button type="submit" className="btn-primary w-full text-sm">Save</button>
                </form>
              </div>
            </div>
          )}

          {showListHistoryModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={() => setShowListHistoryModal(false)}
              role="dialog"
              aria-modal="true"
              aria-label="List history"
            >
              <div
                className="card max-h-[85vh] w-full max-w-md overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">List history</h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={() => setShowListHistoryModal(false)}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                {savedLists.length === 0 ? (
                  <p className="text-xs text-slate-500">No saved lists yet. Save your current list from the Grocery list card.</p>
                ) : (
                  <ul className="space-y-2">
                    {savedLists.map((list) => {
                      const listItems = savedListItemsByList[list.id] ?? [];
                      return (
                        <li
                          key={list.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-200">{list.name}</p>
                            <p className="text-xs text-slate-500">
                              {new Date(list.savedAt).toLocaleDateString()} · {listItems.length} items
                            </p>
                          </div>
                          <button
                            type="button"
                            className="btn-primary text-xs"
                            onClick={() => handleImportList(list.id)}
                          >
                            Import
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {showRecipeModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={closeRecipeModal}
              role="dialog"
              aria-modal="true"
              aria-label="New recipe"
            >
              <div
                className="card max-h-[90vh] w-full max-w-md overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">New recipe</h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={closeRecipeModal}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleCreateRecipe} className="space-y-3">
                  <input
                    type="text"
                    className="input w-full text-sm"
                    placeholder="Recipe title"
                    value={recipeTitle}
                    onChange={(e) => setRecipeTitle(limitChars(e.target.value))}
                    required
                  />
                  <textarea
                    className="input w-full min-h-[100px] text-sm"
                    placeholder="Instructions..."
                    value={recipeInstructions}
                    onChange={(e) => setRecipeInstructions(limitChars(e.target.value))}
                  />
                  {recipeError && <p className="text-xs text-red-400">{recipeError}</p>}
                  <button type="submit" className="btn-primary w-full text-sm">Create recipe</button>
                </form>
              </div>
            </div>
          )}

          {showViewRecipeModal && selectedRecipe && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={closeRecipeModal}
              role="dialog"
              aria-modal="true"
              aria-label="View recipe"
            >
              <div
                className="card max-h-[90vh] w-full max-w-md overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">View recipe</h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={closeRecipeModal}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleSaveRecipe} className="space-y-2">
                  <input
                    type="text"
                    className="input w-full text-sm"
                    placeholder="Recipe title"
                    value={recipeTitle}
                    onChange={(e) => setRecipeTitle(limitChars(e.target.value))}
                    required
                  />
                  <textarea
                    className="input w-full min-h-[80px] text-sm"
                    placeholder="Instructions..."
                    value={recipeInstructions}
                    onChange={(e) => setRecipeInstructions(limitChars(e.target.value))}
                  />
                  {recipeError && <p className="text-xs text-red-400">{recipeError}</p>}
                  <button type="submit" className="btn-primary w-full text-sm">Save recipe</button>
                </form>
                <button
                  type="button"
                  className="mt-2 w-full rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20"
                  onClick={handleDeleteRecipe}
                >
                  Delete recipe
                </button>
                <div className="mt-4 border-t border-slate-700 pt-3">
                  <h4 className="mb-2 text-xs font-medium text-slate-400">Ingredients</h4>
                  <ul className="space-y-1">
                    {selectedRecipeIngredients.map((ri) => (
                      <li key={ri.id} className="text-sm text-slate-200">
                        {ri.ingredientName} {ri.quantity && `· ${ri.quantity}`}
                      </li>
                    ))}
                    {selectedRecipeIngredients.length === 0 && (
                      <p className="text-xs text-slate-500">No ingredients yet.</p>
                    )}
                  </ul>
                </div>
                {missingIngredients.length > 0 && (
                  <div className="mt-3 rounded border border-amber-500/30 bg-amber-500/10 p-2">
                    <p className="mb-1 text-xs font-medium text-amber-200">
                      Missing {missingIngredients.length} ingredient{missingIngredients.length !== 1 ? 's' : ''}
                    </p>
                    <button
                      type="button"
                      className="btn-primary w-full text-xs"
                      onClick={handleAddMissingToGrocery}
                    >
                      Add missing to grocery list
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {showAddIngredientsModal && selectedRecipe && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={closeRecipeModal}
              role="dialog"
              aria-modal="true"
              aria-label="Add ingredients"
            >
              <div
                className="card max-h-[90vh] w-full max-w-md overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">
                    Add ingredients — {selectedRecipe.title}
                  </h3>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none"
                    onClick={closeRecipeModal}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <div className="space-y-3">
                  <form onSubmit={handleAddRecipeIngredient} className="space-y-2">
                    <input
                      type="text"
                      className="input w-full text-sm"
                      placeholder="Ingredient name"
                      value={ingName}
                      onChange={(e) => setIngName(limitChars(e.target.value))}
                      required
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="input w-16 text-sm"
                        placeholder="Qty"
                        value={ingQty}
                        onChange={(e) => setIngQty(limitChars(e.target.value))}
                      />
                      <button type="submit" className="btn-primary text-sm">Add</button>
                    </div>
                  </form>
                  <p className="text-xs text-slate-400">Add from fridge:</p>
                  <div className="flex flex-wrap gap-1">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="btn-secondary text-xs py-1 px-2"
                        onClick={() => handleAddFromFridgeToRecipe(item.name, item.quantity)}
                      >
                        {item.name}
                      </button>
                    ))}
                    {items.length === 0 && (
                      <span className="text-xs text-slate-500">No fridge items.</span>
                    )}
                  </div>
                  <div className="border-t border-slate-700 pt-3">
                    <h4 className="mb-2 text-xs font-medium text-slate-400">Current ingredients</h4>
                    <ul className="space-y-1">
                      {selectedRecipeIngredients.map((ri) => (
                        <li
                          key={ri.id}
                          className="flex items-center justify-between gap-2 text-sm text-slate-200"
                        >
                          <span>{ri.ingredientName} {ri.quantity && `· ${ri.quantity}`}</span>
                          <button
                            type="button"
                            className="text-red-400 hover:text-red-300 text-xs"
                            onClick={() => handleRemoveRecipeIngredient(ri.id)}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                    {selectedRecipeIngredients.length === 0 && (
                      <p className="text-xs text-slate-500">No ingredients yet.</p>
                    )}
                  </div>
                  {missingIngredients.length > 0 && (
                    <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2">
                      <p className="mb-1 text-xs font-medium text-amber-200">
                        Missing {missingIngredients.length} ingredient{missingIngredients.length !== 1 ? 's' : ''}
                      </p>
                      <button
                        type="button"
                        className="btn-primary w-full text-xs"
                        onClick={handleAddMissingToGrocery}
                      >
                        Add missing to grocery list
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
      </div>

      <footer className="relative z-0 mt-12 border-t border-slate-800/80 pt-6 text-center">
        <p className="text-xs text-white">
          FridgeMate — keep your fridge and lists in sync
        </p>
      </footer>
    </div>
  );
}
