"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Activity, ArrowRight, ArrowUpRight, Bell, Bookmark, Check, Leaf,
  CheckCheck, CheckCircle2, ChefHat, Clock3, Filter, Heart, Lightbulb, MapPin,
  Package, Pencil, Plus, Search, ShoppingBag, ShoppingBasket, Sparkles, Trash2,
  TrendingDown, Users, Utensils, X, Settings2,
} from "lucide-react";
import { useDemoStore } from "@/components/DemoStore";
import { Button, EmptyState, FoodImage, Modal, PageHeader, Panel, SelectField, StatCard, Tag, TextField } from "@/components/ui";
import type { PantryItem, PantryStatus, UserProfile } from "@/lib/types";
import { useAuth, roleLabel } from "@/components/AuthContext";
import { useLanguage } from "@/components/LanguageProvider";
import { apiRequest, ApiError } from "@/lib/api";

const foodPhotos = {
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85",
  tomatoes: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=1000&q=85",
  bowl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85",
  breakfast: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1000&q=85",
};

function ProgressBar({ value, color = "green" }: { value: number; color?: "green" | "orange" }) {
  return <div className={`progress-track ${color}`}><motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value))}%` }} transition={{ duration: 0.8, ease: "easeOut" }}/></div>;
}

function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="section-link">{children}<ArrowUpRight size={15}/></Link>;
}

function MiniIngredient({ name, amount }: { name: string; amount: string }) {
  return <div className="mini-ingredient"><span>{name}</span><b>{amount}</b></div>;
}

export function DashboardPage() {
  const { pantry, meals, grocery, notifications, profile } = useDemoStore();
  const lowStock = pantry.filter((item) => item.status === "Low stock" || item.status === "Out of stock").length;
  const pending = grocery.filter((item) => !item.checked).length;
  const unread = notifications.filter((item) => !item.read).length;
  const featured = meals[0];
  const firstName = profile.name.split(" ")[0] || "there";
  return (
    <div className="page-stack">
      <motion.section className="welcome-banner" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <div className="welcome-copy"><p className="eyebrow light-eyebrow">SUNDAY, DECEMBER 6 · YOUR WEEKLY RESET</p><h1>A fresh week,<br/><em>a happy kitchen.</em></h1><p>Good to see you, {firstName}. Here's what's happening in your kitchen today.</p><div className="welcome-actions"><Link href="/ai-suggestions" className="btn btn-light"><Sparkles size={16}/> Find something delicious</Link><Link href="/pantry" className="banner-text-link">Open my pantry <ArrowRight size={15}/></Link></div></div>
        <div className="welcome-art"><div className="welcome-orbit orbit-one"/><div className="welcome-orbit orbit-two"/><div className="food-sticker sticker-tomato">🍅</div><div className="food-sticker sticker-leaf">🌿</div><div className="food-sticker sticker-lemon">🍋</div><div className="welcome-food-photo"><FoodImage src={foodPhotos.salad} alt="Fresh colorful salad bowl"/></div><div className="floating-note"><span>✦</span><div><b>Made from what you have</b><small>Less waste, more wonder</small></div></div></div>
      </motion.section>

      <div className="stats-grid">
        <StatCard label="Pantry items" value={pantry.length} note={`${lowStock} need a little love`} icon={<Package size={19}/>} tone="sage"/>
        <StatCard label="Saved meals" value={meals.filter((meal) => meal.favorite).length} note="Recipes you love" icon={<Heart size={19}/>} tone="peach"/>
        <StatCard label="To pick up" value={pending} note="Items on your list" icon={<ShoppingBasket size={19}/>} tone="gold"/>
        <StatCard label="New updates" value={unread} note="Things to check in on" icon={<Bell size={19}/>} tone="blue"/>
      </div>

      <div className="dashboard-grid">
        <Panel title="Your pantry at a glance" subtitle="A little snapshot of what's on hand." action={<SectionLink href="/pantry">View pantry</SectionLink>}>
          <div className="pantry-glance-list">
            <MiniIngredient name="Vegetables" amount={`${pantry.filter((item) => item.category === "Vegetables").length} items`}/>
            <MiniIngredient name="Dairy & eggs" amount={`${pantry.filter((item) => item.category === "Dairy & Eggs").length} items`}/>
            <MiniIngredient name="Grains & pasta" amount={`${pantry.filter((item) => item.category === "Grains").length} items`}/>
            <MiniIngredient name="Canned goods" amount={`${pantry.filter((item) => item.category === "Canned goods").length} items`}/>
          </div>
          <div className="pantry-health"><div><span className="health-dot"/> Pantry health</div><b>{pantry.length ? Math.round((pantry.filter((item) => item.status === "In stock").length / pantry.length) * 100) : 0}% stocked</b></div>
          <ProgressBar value={pantry.length ? (pantry.filter((item) => item.status === "In stock").length / pantry.length) * 100 : 0}/>
          {lowStock > 0 && <div className="soft-alert"><Lightbulb size={16}/><span><b>{lowStock} items need attention.</b> Take a look before your next shop.</span><Link href="/pantry">Review</Link></div>}
        </Panel>
        <Panel title="A meal worth making" subtitle="A little inspiration from your kitchen." action={<SectionLink href="/ai-suggestions">More ideas</SectionLink>}>
          <div className="featured-meal">
            <FoodImage src={featured?.image ?? foodPhotos.bowl} alt={featured?.title ?? "Fresh meal"}/>
            <div className="featured-meal-info"><Tag tone="peach">PANTRY MATCH</Tag><h3>{featured?.title ?? "A seasonal bowl"}</h3><p>{featured?.description ?? "Make something lovely with what's on hand."}</p><div className="meal-meta"><span><Clock3 size={14}/>{featured?.duration ?? 20} min</span><span><Utensils size={14}/>{featured?.servings ?? 2} servings</span></div><Link href="/ai-suggestions" className="text-arrow">Explore meal ideas <ArrowRight size={15}/></Link></div>
          </div>
        </Panel>
      </div>

      <div className="dashboard-grid lower-grid">
        <Panel title="Shopping, made simple" subtitle="Your current list is ready when you are." action={<SectionLink href="/grocery">Open list</SectionLink>}>
          <div className="shopping-progress"><div><strong>{grocery.filter((item) => item.checked).length}<span> / {grocery.length}</span></strong><small>items picked up</small></div><div className="shopping-ring" style={{ "--progress": `${grocery.length ? (grocery.filter((item) => item.checked).length / grocery.length) * 100 : 0}%` } as React.CSSProperties}><span>{grocery.length ? Math.round((grocery.filter((item) => item.checked).length / grocery.length) * 100) : 0}%</span></div></div>
          <div className="next-shop-list">{grocery.slice(0, 3).map((item) => <div key={item.id} className="next-shop-item"><span className={`fake-check ${item.checked ? "checked" : ""}`}>{item.checked && <Check size={12}/>}</span><span className={item.checked ? "is-done" : ""}>{item.name}</span><small>{item.quantity}</small></div>)}</div>
        </Panel>
        <Panel title="A few recent updates" subtitle="Stay in the loop with your kitchen." action={<SectionLink href="/notifications">See all</SectionLink>}>
          <div className="activity-list">{notifications.slice(0, 3).map((item) => <div className="activity-row" key={item.id}><span className={`activity-icon ${item.kind}`}>{item.kind === "pantry" ? <Package size={16}/> : item.kind === "grocery" ? <ShoppingBag size={16}/> : item.kind === "meal" ? <ChefHat size={16}/> : <Activity size={16}/>}</span><div><b>{item.title}</b><p>{item.description}</p><small>{item.time}</small></div>{!item.read && <i className="unread-dot"/>}</div>)}</div>
        </Panel>
      </div>
    </div>
  );
}

function PantryForm({ initial, onSave, onClose }: { initial?: PantryItem; onSave: (item: Omit<PantryItem, "id"> | PantryItem) => void; onClose: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Vegetables");
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [unit, setUnit] = useState(initial?.unit ?? "pcs");
  const [status, setStatus] = useState<PantryStatus>(initial?.status ?? "In stock");
  const [location, setLocation] = useState(initial?.location ?? "Pantry");
  const [expiry, setExpiry] = useState(initial?.expiry ?? "");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const item = { name: name.trim(), category, quantity: Number(quantity), unit, status, location, expiry: expiry || undefined };
    onSave(initial ? { ...item, id: initial.id } : item);
    onClose();
  };
  return <form className="form-stack" onSubmit={submit}>
    <TextField label="Ingredient name" value={name} onChange={setName} placeholder="e.g. Avocados" required/>
    <div className="form-row"><SelectField label="Category" value={category} onChange={setCategory} options={["Vegetables", "Fruit", "Dairy & Eggs", "Grains", "Canned goods", "Condiments", "Meat & fish", "Other"]}/><SelectField label="Storage" value={location} onChange={setLocation} options={["Pantry", "Fridge", "Freezer"]}/></div>
    <div className="form-row"><TextField label="Quantity" type="number" value={quantity} onChange={setQuantity} placeholder="1"/><SelectField label="Unit" value={unit} onChange={setUnit} options={["pcs", "g", "kg", "ml", "L", "cans", "packs"]}/></div>
    <div className="form-row"><SelectField label="Stock status" value={status} onChange={(value) => setStatus(value as PantryStatus)} options={["In stock", "Low stock", "Out of stock"]}/><TextField label="Best before (optional)" type="date" value={expiry} onChange={setExpiry}/></div>
    <div className="modal-actions"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{initial ? "Save changes" : "Add to pantry"}</Button></div>
  </form>;
}

export function PantryPage() {
  const { pantry, addPantry, updatePantry, deletePantry } = useDemoStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All items");
  const [editing, setEditing] = useState<PantryItem | null>(null);
  const [creating, setCreating] = useState(false);
  const filtered = pantry.filter((item) => (item.name.toLowerCase().includes(search.toLowerCase()) || item.category.toLowerCase().includes(search.toLowerCase())) && (filter === "All items" || item.status === filter || item.category === filter));
  const lowCount = pantry.filter((item) => item.status !== "In stock").length;
  const save = (item: Omit<PantryItem, "id"> | PantryItem) => "id" in item ? updatePantry(item) : addPantry(item);
  return <div className="page-stack">
    <PageHeader eyebrow="KNOW WHAT YOU HAVE" title="Your pantry, at a glance." description="Keep your ingredients in check and make every item count." action={<Button onClick={() => setCreating(true)}><Plus size={16}/> Add ingredient</Button>}/>
    <div className="pantry-summary-row"><div className="summary-chip"><Package size={17}/><span><b>{pantry.length}</b> ingredients tracked</span></div><div className="summary-chip warning"><TrendingDown size={17}/><span><b>{lowCount}</b> need a restock</span></div><div className="summary-chip"><MapPin size={17}/><span><b>3</b> storage spots</span></div></div>
    <Panel className="table-panel">
      <div className="table-toolbar"><div className="table-search"><Search size={16}/><input placeholder="Search ingredients..." value={search} onChange={(event) => setSearch(event.target.value)}/></div><div className="table-filters"><Filter size={15}/><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All items</option><option>In stock</option><option>Low stock</option><option>Out of stock</option><option>Vegetables</option><option>Dairy & Eggs</option><option>Grains</option></select></div></div>
      <div className="responsive-table"><table><thead><tr><th>INGREDIENT</th><th>CATEGORY</th><th>QUANTITY</th><th>STORAGE</th><th>STATUS</th><th>BEST BEFORE</th><th/></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><div className="ingredient-cell"><span className="ingredient-emoji">{item.category === "Vegetables" ? "🥬" : item.category === "Dairy & Eggs" ? "🥚" : item.category === "Grains" ? "🌾" : item.category === "Canned goods" ? "🥫" : "🫒"}</span><b>{item.name}</b></div></td><td><span className="table-muted">{item.category}</span></td><td><b>{item.quantity} {item.unit}</b></td><td><span className="storage-label"><MapPin size={12}/>{item.location}</span></td><td><Tag tone={item.status === "In stock" ? "green" : item.status === "Low stock" ? "gold" : "red"}>{item.status}</Tag></td><td><span className="table-muted">{item.expiry ? new Date(`${item.expiry}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "—"}</span></td><td><div className="row-actions"><button className="icon-button small" aria-label={`Edit ${item.name}`} onClick={() => setEditing(item)}><Pencil size={15}/></button><button className="icon-button small danger-hover" aria-label={`Delete ${item.name}`} onClick={() => deletePantry(item.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="Nothing in this corner" description="Try another search or add a new ingredient to your pantry."/>}</div>
      <div className="table-footer"><span>Showing {filtered.length} of {pantry.length} ingredients</span><span>Synced just now <span className="sync-dot"/></span></div>
    </Panel>
    <div className="pantry-bottom-grid"><div className="tip-card"><div className="tip-card-icon"><Lightbulb size={19}/></div><div><b>A tiny tip for less food waste</b><p>Move ingredients with the nearest best-before date to the front of your fridge. Future-you will be grateful.</p></div></div><div className="storage-card"><b>Your storage spots</b><div className="storage-spot"><span>🧺 Pantry</span><b>{pantry.filter((item) => item.location === "Pantry").length} items</b></div><div className="storage-spot"><span>❄️ Fridge</span><b>{pantry.filter((item) => item.location === "Fridge").length} items</b></div><div className="storage-spot"><span>🧊 Freezer</span><b>{pantry.filter((item) => item.location === "Freezer").length} items</b></div></div></div>
    <AnimatePresence>{(creating || editing) && <Modal title={editing ? "Edit ingredient" : "Add an ingredient"} description="A quick update keeps your kitchen running smoothly." onClose={() => { setCreating(false); setEditing(null); }}><PantryForm initial={editing ?? undefined} onSave={save} onClose={() => { setCreating(false); setEditing(null); }}/></Modal>}</AnimatePresence>
  </div>;
}

export function MealsPage() {
  const { meals, toggleFavorite } = useDemoStore();
  const [active, setActive] = useState("All meals");
  const [search, setSearch] = useState("");
  const filtered = meals.filter((meal) => (active === "All meals" || (active === "Favorites" ? meal.favorite : meal.category === active)) && meal.title.toLowerCase().includes(search.toLowerCase()));
  const tabs = ["All meals", "Favorites", "Lunch", "Dinner", "Breakfast"];
  return <div className="page-stack">
    <PageHeader eyebrow="RECIPES TO RETURN TO" title="Meals you'll love again." description="Keep your tried-and-true favorites close, and make everyday cooking feel special." action={<Button variant="secondary" onClick={() => setActive("Favorites")}><Heart size={16}/> See favorites</Button>}/>
    <div className="meal-library-banner"><div><Tag tone="peach">YOUR LITTLE RECIPE BOX</Tag><h2>Good food is meant<br/>to be <em>shared.</em></h2><p>Your saved meals, ready for whenever inspiration strikes.</p></div><div className="banner-food-stack"><div className="food-stack-image stack-back"><FoodImage src={foodPhotos.tomatoes} alt="Fresh tomatoes"/></div><div className="food-stack-image stack-front"><FoodImage src={foodPhotos.breakfast} alt="Toast and breakfast"/></div><span>♡</span></div></div>
    <div className="meal-toolbar"><div className="filter-tabs">{tabs.map((tab) => <button key={tab} className={active === tab ? "selected" : ""} onClick={() => setActive(tab)}>{tab}</button>)}</div><div className="table-search"><Search size={16}/><input placeholder="Find a recipe..." value={search} onChange={(event) => setSearch(event.target.value)}/></div></div>
    <div className="meal-card-grid">{filtered.map((meal, index) => <motion.article key={meal.id} className="meal-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} whileHover={{ y: -5 }}><div className="meal-card-image"><FoodImage src={meal.image} alt={meal.title}/><span className="meal-category">{meal.category}</span><button className={`favorite-button ${meal.favorite ? "favorited" : ""}`} aria-label="Toggle favorite" onClick={() => toggleFavorite(meal.id)}><Heart size={17} fill={meal.favorite ? "currentColor" : "none"}/></button></div><div className="meal-card-body"><div className="meal-card-meta"><span><Clock3 size={14}/>{meal.duration} min</span><span><Utensils size={14}/>{meal.servings} servings</span></div><h3>{meal.title}</h3><p>{meal.description}</p><div className="ingredient-pills">{meal.ingredients.slice(0, 3).map((ingredient) => <span key={ingredient}>{ingredient}</span>)}{meal.ingredients.length > 3 && <span>+{meal.ingredients.length - 3}</span>}</div><button className="meal-open-link" onClick={() => toggleFavorite(meal.id)}>{meal.favorite ? "Saved to favorites" : "Save this meal"}<Bookmark size={15}/></button></div></motion.article>)}</div>
    {filtered.length === 0 && <EmptyState title="No recipes found" description="Try a different filter or save a new favorite meal."/>}
  </div>;
}

const suggestionCards = [
  { id: "s1", title: "Golden chickpea & tomato skillet", subtitle: "A cozy one-pan lunch", image: foodPhotos.tomatoes, time: "20 min", match: 92, available: ["Chickpeas", "Cherry tomatoes", "Red onion", "Olive oil"], missing: ["Fresh parsley", "Lemon"], reason: "Uses your chickpeas and tomatoes before they sit in the pantry." },
  { id: "s2", title: "Green garden rice bowl", subtitle: "Fresh, simple and satisfying", image: foodPhotos.salad, time: "25 min", match: 84, available: ["Basmati rice", "Baby spinach", "Olive oil"], missing: ["Garlic", "Feta"], reason: "A good way to use the spinach while it is still fresh." },
  { id: "s3", title: "Tomato & egg breakfast toast", subtitle: "A slow-morning favorite", image: foodPhotos.breakfast, time: "12 min", match: 78, available: ["Eggs", "Cherry tomatoes", "Olive oil"], missing: ["Sourdough bread", "Basil"], reason: "A quick breakfast with ingredients you already have." },
];

export function SuggestionsPage() {
  const { pantry, addGrocery, addNotification } = useDemoStore();
  const [generated, setGenerated] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const stockNames = pantry.filter((item) => item.quantity > 0).map((item) => item.name.toLowerCase());
  const suggestions = suggestionCards.map((item) => ({ ...item, available: item.available.filter((ingredient) => stockNames.some((stock) => stock.includes(ingredient.toLowerCase()) || ingredient.toLowerCase().includes(stock))) }));
  const sendMissing = (item: typeof suggestionCards[number]) => {
    item.missing.forEach((name) => addGrocery({ name, aisle: name.toLowerCase().includes("lemon") || name.toLowerCase().includes("parsley") || name.toLowerCase().includes("basil") ? "Fruit & vegetables" : "Dairy & chilled", quantity: "1" }));
    addNotification({ title: "Missing ingredients added", description: `${item.missing.join(", ")} added to your grocery list.`, kind: "grocery" });
    setSaved((current) => [...current, item.id]);
  };
  return <div className="page-stack">
    <PageHeader eyebrow="A LITTLE HELP WITH WHAT'S FOR DINNER" title="Let's make something lovely." description="A few thoughtful ideas based on the ingredients you already have." action={<Button onClick={() => setGenerated(true)}><Sparkles size={16}/> Refresh ideas</Button>}/>
    <section className="ai-intro-card"><div className="ai-orbit"><span>🥑</span><span>🍅</span><span>🌿</span><div className="ai-orbit-center"><ChefHat size={28}/></div></div><div className="ai-intro-copy"><Tag tone="peach">PANTRY-FIRST INSPIRATION</Tag><h2>Your pantry has<br/><em>good things</em> in it.</h2><p>We look at the ingredients you have, then suggest meals that make the most of them. No complicated planning required.</p><div className="ai-context"><span><Package size={15}/>{pantry.filter((item) => item.quantity > 0).length} ingredients in stock</span><span><Leaf size={15}/>Waste-conscious ideas</span></div></div><div className="ai-ingredient-preview"><small>YOUR PANTRY TODAY</small><div className="ingredient-bubble-list">{pantry.filter((item) => item.quantity > 0).slice(0, 6).map((item) => <span key={item.id}>{item.name}</span>)}</div><Link href="/pantry" className="text-arrow">Edit ingredients <ArrowRight size={14}/></Link></div></section>
    <div className="section-heading-inline"><div><p className="eyebrow">MADE AROUND YOUR INGREDIENTS</p><h2>{generated ? "A fresh batch of ideas" : "Your kitchen, reimagined."}</h2></div><span className="demo-note"><Sparkles size={13}/> Demo recommendations</span></div>
    <div className="suggestion-list">{suggestions.map((item, index) => <motion.article className="suggestion-card" key={`${item.id}-${generated ? "new" : "initial"}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.07 }}><FoodImage src={item.image} alt={item.title}/><div className="suggestion-main"><div className="suggestion-title-row"><div><Tag tone="green">{item.match}% pantry match</Tag><h3>{item.title}</h3><p>{item.subtitle}</p></div><span className="suggestion-time"><Clock3 size={14}/>{item.time}</span></div><div className="suggestion-ingredients"><div><small>YOU HAVE</small><div className="ingredient-tags">{item.available.map((ingredient) => <span className="ingredient-yes" key={ingredient}><Check size={12}/>{ingredient}</span>)}</div></div><div><small>YOU'LL NEED</small><div className="ingredient-tags">{item.missing.map((ingredient) => <span className="ingredient-missing" key={ingredient}><Plus size={12}/>{ingredient}</span>)}</div></div></div><p className="suggestion-reason"><Lightbulb size={14}/>{item.reason}</p><div className="suggestion-actions"><Button size="sm" variant="secondary" onClick={() => setSaved((current) => current.includes(item.id) ? current : [...current, item.id])}><Heart size={14}/>{saved.includes(item.id) ? "Saved" : "Save idea"}</Button><Button size="sm" onClick={() => sendMissing(item)} disabled={saved.includes(item.id)}><ShoppingBasket size={14}/>{saved.includes(item.id) ? "Added to list" : "Add missing items"}</Button></div></div></motion.article>)}</div>
    <div className="ai-disclaimer"><Lightbulb size={17}/><p><b>A helpful starting point, not a strict recipe.</b> These sample suggestions are for the front-end demo. The Flask AI service can replace them when the API is connected.</p></div>
  </div>;
}

export function GroceryPage() {
  const { grocery, toggleGrocery, addGrocery } = useDemoStore();
  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("1");
  const [newAisle, setNewAisle] = useState("Fruit & vegetables");
  const [showAdd, setShowAdd] = useState(false);
  const done = grocery.filter((item) => item.checked).length;
  const grouped = useMemo(() => grocery.reduce<Record<string, typeof grocery>>((acc, item) => { acc[item.aisle] = [...(acc[item.aisle] ?? []), item]; return acc; }, {}), [grocery]);
  const add = (event: FormEvent) => { event.preventDefault(); if (!newName.trim()) return; addGrocery({ name: newName.trim(), aisle: newAisle, quantity: newQty }); setNewName(""); setNewQty("1"); setShowAdd(false); };
  return <div className="page-stack">
    <PageHeader eyebrow="A CALMER KIND OF SHOPPING" title="Your list, in good order." description="Everything you need, sorted by aisle and ready for your next trip." action={<Button onClick={() => setShowAdd((value) => !value)}><Plus size={16}/> Add an item</Button>}/>
    <section className="grocery-hero"><div><Tag tone="peach">YOUR SHOPPING COMPANION</Tag><h2>One less thing<br/>to <em>think about.</em></h2><p>Take your time, tick things off and enjoy the little wins.</p></div><div className="grocery-progress-visual"><div className="grocery-progress-number"><strong>{done}</strong><span>of {grocery.length}</span></div><div className="progress-track light-track"><motion.span initial={{ width: 0 }} animate={{ width: `${grocery.length ? (done / grocery.length) * 100 : 0}%` }}/></div><small>{grocery.length - done} items left to pick up</small><div className="grocery-doodles">🛒　🥕　🥖</div></div></section>
    <AnimatePresence>{showAdd && <motion.form className="inline-add-form" onSubmit={add} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}><div className="add-form-title"><b>Add to your shopping list</b><button type="button" className="icon-button" onClick={() => setShowAdd(false)}><X size={16}/></button></div><div className="form-row"><TextField label="Item" value={newName} onChange={setNewName} placeholder="e.g. Fresh basil" required/><TextField label="Quantity" value={newQty} onChange={setNewQty} placeholder="1 bunch"/><SelectField label="Aisle" value={newAisle} onChange={setNewAisle} options={["Fruit & vegetables", "Dairy & chilled", "Bakery", "Pantry & canned", "Meat & fish", "Household"]}/></div><div className="form-actions"><Button type="submit" size="sm"><Plus size={14}/> Add item</Button></div></motion.form>}</AnimatePresence>
    <div className="grocery-layout"><div className="grocery-groups">{Object.entries(grouped).map(([aisle, items], index) => <motion.section key={aisle} className="grocery-group" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}><div className="grocery-group-heading"><div className="aisle-icon">{aisle.includes("Fruit") ? "🥬" : aisle.includes("Dairy") ? "🥛" : aisle.includes("Bakery") ? "🥖" : aisle.includes("Household") ? "🧼" : aisle.includes("Meat") ? "🥩" : "🫙"}</div><div><h3>{aisle}</h3><small>{items.length} {items.length === 1 ? "item" : "items"}</small></div><span className="aisle-counter">{items.filter((item) => item.checked).length}/{items.length}</span></div><div className="grocery-items">{items.map((item) => <label className={`grocery-item ${item.checked ? "completed" : ""}`} key={item.id}><input type="checkbox" checked={item.checked} onChange={() => toggleGrocery(item.id)}/><span className="custom-checkbox">{item.checked && <Check size={13}/>}</span><span className="grocery-item-name">{item.name}</span><span className="grocery-item-qty">{item.quantity}</span></label>)}</div></motion.section>)}</div>
      <aside className="grocery-side"><Panel title="A little shopping note" subtitle="A few reminders for the trip."><div className="shopping-note"><span>🌱</span><p>Bring your reusable bags and check the fridge before you leave.</p></div><div className="shopping-note"><span>🧾</span><p>Your list is grouped by store aisle to make the trip easier.</p></div><div className="shopping-note"><span>✨</span><p>Tick off items as you go. Your progress is saved in this browser.</p></div></Panel><div className="grocery-completion-card"><CheckCircle2 size={22}/><b>{done === grocery.length && grocery.length > 0 ? "All done — lovely work!" : "You're making progress"}</b><p>{done} of {grocery.length} items checked off.</p><ProgressBar value={grocery.length ? (done / grocery.length) * 100 : 0} color="orange"/></div></aside></div>
  </div>;
}

export function NotificationsPage() {
  const { notifications, markNotificationsRead } = useDemoStore();
  const unread = notifications.filter((item) => !item.read).length;
  return <div className="page-stack"><PageHeader eyebrow="A FEW THINGS TO KNOW" title="Your kitchen updates." description="Helpful little reminders from your pantry, meal ideas and shopping list." action={<Button variant="secondary" onClick={markNotificationsRead}><CheckCheck size={16}/> Mark all as read</Button>}/><div className="notification-summary"><div className="notification-summary-icon"><Bell size={19}/></div><div><b>{unread === 0 ? "You're all caught up." : `${unread} things are waiting for you.`}</b><p>{notifications.length} updates across your kitchen workspace</p></div><Tag tone={unread ? "peach" : "green"}>{unread} unread</Tag></div><Panel title="Recent updates" subtitle="Your latest kitchen activity."><div className="notification-list">{notifications.map((item, index) => <motion.div className={`notification-item ${item.read ? "read" : ""}`} key={item.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}><div className={`notification-kind ${item.kind}`}>{item.kind === "pantry" ? <Package size={18}/> : item.kind === "grocery" ? <ShoppingBag size={18}/> : item.kind === "meal" ? <ChefHat size={18}/> : <Activity size={18}/>}</div><div className="notification-text"><div className="notification-title"><b>{item.title}</b>{!item.read && <span className="new-pill">NEW</span>}</div><p>{item.description}</p><small>{item.time}</small></div></motion.div>)}</div>{notifications.length === 0 && <EmptyState title="Peaceful in here" description="New kitchen updates will show up here."/>}</Panel></div>;
}

export function ProfilePage() {
  const { profile, updateProfile } = useDemoStore();
  const { user } = useAuth();
  const accountRole = user ? roleLabel(user.role) : profile.role;
  const [form, setForm] = useState<UserProfile>(profile);
  const [saved, setSaved] = useState(false);
  const update = (key: keyof UserProfile, value: string) => { setForm((current) => ({ ...current, [key]: value })); setSaved(false); };
  const submit = (event: FormEvent) => { event.preventDefault(); updateProfile({ ...form, name: user?.name ?? form.name, email: user?.email ?? form.email, role: accountRole }); setSaved(true); };
  return <div className="page-stack"><PageHeader eyebrow="YOUR SPACE, YOUR WAY" title="A little about you." description="Keep your details up to date and make RecipeRadar feel like home."/><div className="profile-layout"><div className="profile-side-card"><div className="profile-cover"><span>🌿</span></div><div className="profile-big-avatar">{profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><h2>{profile.name}</h2><p>{profile.role}</p><div className="profile-side-divider"/><div className="profile-side-line"><span>Workspace</span><b>{profile.household}</b></div><div className="profile-side-line"><span>Member since</span><b>December 2026</b></div><div className="profile-side-line"><span>Account status</span><Tag tone="green">Active</Tag></div></div><Panel title="Personal details" subtitle="The basics that help us personalize your kitchen space." className="profile-form-panel"><form className="form-stack" onSubmit={submit}><div className="form-row"><div className="field role-readonly"><span>Full name</span><div className="role-readonly-value">{user?.name ?? form.name}</div></div><div className="field role-readonly"><span>Email address</span><div className="role-readonly-value">{user?.email ?? form.email}</div></div></div><TextField label="Household name" value={form.household} onChange={(value) => update("household", value)} required/><div className="field role-readonly"><span>Your role</span><div className="role-readonly-value">{accountRole}</div><small>Only an Admin can assign account roles.</small></div><div className="profile-preferences"><div><b>Kitchen preferences</b><p>These preferences can be connected to meal suggestions later.</p></div><label className="toggle-row"><span>Prefer quick meals</span><input type="checkbox" defaultChecked/><i/></label><label className="toggle-row"><span>Show low-stock reminders</span><input type="checkbox" defaultChecked/><i/></label></div><div className="profile-save-row">{saved && <span className="saved-message"><CheckCircle2 size={15}/> Changes saved in this demo</span>}<Button type="submit">Save changes <ArrowRight size={15}/></Button></div></form></Panel></div></div>;
}

export function WorkspacePage() {
  const { pantry, meals, grocery, notifications, profile } = useDemoStore();
  const adminView = profile.role === "Admin";
  const members = [{ name: profile.name, role: profile.role, initials: profile.name.split(" ").map((part) => part[0]).slice(0, 2).join(""), color: "sage" }, { name: "Adam El Amrani", role: "Member", initials: "AE", color: "peach" }, { name: "Lina El Amrani", role: "Member", initials: "LE", color: "gold" }];
  return <div className="page-stack"><PageHeader eyebrow="A SHARED KITCHEN, A SHARED PLAN" title="The Green Kitchen." description="A home for the people, ingredients and meals that bring you together." action={adminView ? <Link href="/users" className="btn btn-secondary"><Users size={16}/> Manage members</Link> : undefined}/><section className="workspace-welcome"><div><Tag tone="peach">HOUSEHOLD WORKSPACE</Tag><h2>Better together,<br/><em>one meal at a time.</em></h2><p>Keep everyone in the loop, from what's in the fridge to what's on the shopping list.</p></div><div className="workspace-illustration"><span className="plate plate-back"/><span className="plate plate-front">🥗</span><span className="workspace-sprig">🌿</span></div></section><div className="stats-grid"><StatCard label="Pantry items" value={pantry.length} note="Across your shared kitchen" icon={<Package size={18}/>} /><StatCard label="Favorite meals" value={meals.filter((item) => item.favorite).length} note="Ready to cook again" icon={<Heart size={18}/>} tone="peach"/><StatCard label="Open grocery items" value={grocery.filter((item) => !item.checked).length} note="Still to pick up" icon={<ShoppingBasket size={18}/>} tone="gold"/><StatCard label="Recent updates" value={notifications.length} note="Workspace activity" icon={<Activity size={18}/>} tone="blue"/></div><div className="workspace-grid"><Panel title="Household members" subtitle="People with access to this kitchen." action={adminView ? <SectionLink href="/users">Manage people</SectionLink> : undefined}><div className="member-list">{members.map((member) => <div className="member-row" key={member.name}><span className={`member-avatar ${member.color}`}>{member.initials}</span><div><b>{member.name}</b><small>{member.role}</small></div>{member.name === profile.name && <Tag tone="green">You</Tag>}</div>)}</div></Panel><Panel title="Your household rhythm" subtitle="A quick look at the activity that keeps things moving."><div className="rhythm-stats"><div><span className="rhythm-icon"><ChefHat size={17}/></span><b>{meals.length}</b><small>Meals saved</small></div><div><span className="rhythm-icon"><ShoppingBasket size={17}/></span><b>{grocery.length}</b><small>Shopping items</small></div><div><span className="rhythm-icon"><Package size={17}/></span><b>{pantry.filter((item) => item.status === "Low stock").length}</b><small>Low-stock alerts</small></div></div><div className="workspace-note"><Lightbulb size={17}/><p>Small, regular pantry updates make meal planning much easier for everyone.</p></div></Panel></div></div>;
}

export function CatalogPage() {
  const [categories, setCategories] = useState(["Fruit & vegetables", "Dairy & chilled", "Bakery", "Pantry & canned", "Meat & fish", "Household"]);
  const [aisles, setAisles] = useState(["1. Fruit & vegetables", "2. Bakery", "3. Meat & fish", "4. Dairy & chilled", "5. Pantry & canned", "6. Household"]);
  const [newCategory, setNewCategory] = useState("");
  const [newAisle, setNewAisle] = useState("");
  const addCategory = (event: FormEvent) => { event.preventDefault(); if (newCategory.trim()) setCategories((current) => [...current, newCategory.trim()]); setNewCategory(""); };
  const addAisle = (event: FormEvent) => { event.preventDefault(); if (newAisle.trim()) setAisles((current) => [...current, `${current.length + 1}. ${newAisle.trim()}`]); setNewAisle(""); };
  return <div className="page-stack"><PageHeader eyebrow="KEEP YOUR CATALOG TIDY" title="The little details." description="Manage the categories and store aisles that keep your kitchen organized."/><div className="catalog-grid"><Panel title="Ingredient categories" subtitle="Simple labels for the things you keep at home."><div className="catalog-list">{categories.map((category, index) => <div className="catalog-row" key={category}><span className="catalog-emoji">{["🥬", "🥛", "🥖", "🫙", "🥩", "🧼", "🌾", "🧂"][index % 8]}</span><b>{category}</b><span className="catalog-row-count">{index + 2} ingredients</span><button className="icon-button small" aria-label={`Remove ${category}`} onClick={() => setCategories((current) => current.filter((item) => item !== category))}><Trash2 size={14}/></button></div>)}</div><form className="catalog-add" onSubmit={addCategory}><input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="New category name"/><Button type="submit" size="sm"><Plus size={14}/> Add</Button></form></Panel><Panel title="Store aisle order" subtitle="Arrange categories in the order you usually shop."><div className="aisle-order-list">{aisles.map((aisle, index) => <div className="aisle-order-row" key={aisle}><span className="drag-grip">⠿</span><span className="aisle-order-number">{String(index + 1).padStart(2, "0")}</span><b>{aisle.replace(/^\d+\. /, "")}</b><span className="aisle-order-hint">{index === 0 ? "Start here" : index === aisles.length - 1 ? "Finish here" : "Store section"}</span></div>)}</div><form className="catalog-add" onSubmit={addAisle}><input value={newAisle} onChange={(event) => setNewAisle(event.target.value)} placeholder="Add a store aisle"/><Button type="submit" size="sm"><Plus size={14}/> Add aisle</Button></form><div className="catalog-tip"><Lightbulb size={16}/> Aisle reordering is shown as a demo list; drag-and-drop can be added later.</div></Panel></div></div>;
}

type AdminAccount = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "MANAGER" | "ADMIN";
  is_active: boolean;
  created_at: string;
};

export function UsersPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [users, setUsers] = useState<AdminAccount[]>([]);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminAccount["role"]>("MANAGER");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const copy = language === "fr"
    ? { eyebrow: "ADMINISTRATION DES COMPTES", title: "Utilisateurs et rôles.", description: "Créez les comptes Utilisateur, Gestionnaire et Administrateur. Cette page est réservée aux administrateurs.", create: "Créer un compte", total: "Comptes enregistrés", admin: "Administrateurs", manager: "Gestionnaires", users: "Utilisateurs", search: "Rechercher par nom ou e-mail...", person: "PERSONNE", role: "RÔLE", status: "STATUT", created: "CRÉÉ LE", active: "Actif", inactive: "Désactivé", noUsers: "Aucun compte trouvé", noUsersDesc: "Essayez un autre nom ou e-mail.", modalTitle: "Créer un compte", modalDesc: "Seul un administrateur connecté peut créer un compte Gestionnaire ou Administrateur.", name: "Nom complet", email: "Adresse e-mail", password: "Mot de passe du compte", type: "Rôle du compte", cancel: "Annuler", save: "Créer le compte", success: "Compte créé avec succès.", failed: "Impossible de créer le compte.", loadFailed: "Impossible de charger les comptes. Vérifiez votre connexion.", adminOnly: "Cette page est réservée aux administrateurs.", hint: "L'inscription publique crée uniquement des comptes Utilisateur. Les rôles élevés sont attribués ici par un administrateur." }
    : language === "ar"
      ? { eyebrow: "إدارة الحسابات", title: "المستخدمون والصلاحيات.", description: "أنشئ حسابات المستخدمين والمديرين والمسؤولين. هذه الصفحة مخصصة للمسؤولين فقط.", create: "إنشاء حساب", total: "إجمالي الحسابات", admin: "المسؤولون", manager: "المديرون", users: "المستخدمون", search: "ابحث بالاسم أو البريد الإلكتروني...", person: "الشخص", role: "الدور", status: "الحالة", created: "تاريخ الإنشاء", active: "نشط", inactive: "معطل", noUsers: "لم يتم العثور على حساب", noUsersDesc: "جرّب اسماً أو بريداً آخر.", modalTitle: "إنشاء حساب", modalDesc: "يمكن للمسؤول المتصل فقط إنشاء حساب مدير أو مسؤول.", name: "الاسم الكامل", email: "البريد الإلكتروني", password: "كلمة مرور الحساب", type: "دور الحساب", cancel: "إلغاء", save: "إنشاء الحساب", success: "تم إنشاء الحساب بنجاح.", failed: "تعذر إنشاء الحساب.", loadFailed: "تعذر تحميل الحسابات. تحقق من الاتصال.", adminOnly: "هذه الصفحة مخصصة للمسؤولين فقط.", hint: "التسجيل العام ينشئ حساب مستخدم فقط. يتم إنشاء حسابات المدير والمسؤول هنا بواسطة مسؤول." }
      : { eyebrow: "ACCOUNT ADMINISTRATION", title: "People and roles.", description: "Create User, Manager and Admin accounts. This page is restricted to administrators.", create: "Create account", total: "Registered accounts", admin: "Administrators", manager: "Managers", users: "Users", search: "Search by name or email...", person: "PERSON", role: "ROLE", status: "STATUS", created: "CREATED", active: "Active", inactive: "Disabled", noUsers: "No accounts found", noUsersDesc: "Try another name or email.", modalTitle: "Create an account", modalDesc: "Only a signed-in Admin can create Manager or Admin accounts.", name: "Full name", email: "Email address", password: "Account password", type: "Account role", cancel: "Cancel", save: "Create account", success: "Account created successfully.", failed: "Unable to create the account.", loadFailed: "Unable to load accounts. Check your connection.", adminOnly: "This page is restricted to administrators.", hint: "Public registration creates User accounts only. Elevated roles are created here by an Admin." };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest<{ users: AdminAccount[] }>("/api/admin/users");
      setUsers(result.users);
      setError("");
    } catch {
      setError(copy.loadFailed);
    } finally { setLoading(false); }
  }, [copy.loadFailed]);

  useEffect(() => { if (user?.role === "ADMIN") void loadUsers(); else setLoading(false); }, [user?.role, loadUsers]);

  const filtered = users.filter((account) => `${account.name} ${account.email}`.toLowerCase().includes(search.toLowerCase()));
  const roleName = (value: AdminAccount["role"]) => value === "ADMIN"
    ? (language === "fr" ? "Administrateur" : language === "ar" ? "مسؤول" : "Admin")
    : value === "MANAGER"
      ? (language === "fr" ? "Gestionnaire" : language === "ar" ? "مدير" : "Manager")
      : (language === "fr" ? "Utilisateur" : language === "ar" ? "مستخدم" : "User");

  const createAccount = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await apiRequest<{ user: AdminAccount }>("/api/admin/users", {
        method: "POST", body: JSON.stringify({ name, email, password, role }),
      });
      setNotice(copy.success);
      setName(""); setEmail(""); setPassword(""); setRole("MANAGER"); setShowCreate(false);
      await loadUsers();
    } catch (caught) {
      if (caught instanceof ApiError) {
        const payload = caught.payload as { code?: string } | null;
        if (payload?.code === "EMAIL_EXISTS") setError(language === "fr" ? "Cette adresse e-mail existe déjà." : language === "ar" ? "هذا البريد الإلكتروني مسجل بالفعل." : "This email address already exists.");
        else setError(caught.message || copy.failed);
      } else setError(copy.failed);
    } finally { setBusy(false); }
  };

  if (user?.role !== "ADMIN") return <div className="page-stack"><EmptyState title={copy.adminOnly} description={copy.hint}/></div>;

  return <div className="page-stack">
    <PageHeader eyebrow={copy.eyebrow} title={copy.title} description={copy.description} action={<Button onClick={() => { setError(""); setShowCreate(true); }}><Plus size={16}/>{copy.create}</Button>}/>
    <div className="stats-grid three-stats">
      <StatCard label={copy.total} value={users.length} note={copy.hint} icon={<Users size={18}/>} />
      <StatCard label={copy.admin} value={users.filter((account) => account.role === "ADMIN").length} note={copy.active} icon={<CheckCircle2 size={18}/>} tone="sage"/>
      <StatCard label={copy.manager} value={users.filter((account) => account.role === "MANAGER").length} note={`${users.filter((account) => account.role === "USER").length} ${copy.users.toLowerCase()}`} icon={<Activity size={18}/>} tone="gold"/>
    </div>
    <Panel className="table-panel">
      <div className="table-toolbar"><div className="table-search"><Search size={16}/><input placeholder={copy.search} value={search} onChange={(event) => setSearch(event.target.value)}/></div><Tag tone="green">{copy.create}</Tag></div>
      {error && <div className="auth-feedback error" role="alert">{error}</div>}
      {notice && <div className="auth-feedback success" role="status">{notice}</div>}
      <div className="responsive-table"><table><thead><tr><th>{copy.person}</th><th>{copy.role}</th><th>{copy.status}</th><th>{copy.created}</th></tr></thead><tbody>
        {filtered.map((account) => <tr key={account.id}><td><div className="person-cell"><span className="person-avatar">{account.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><div><b>{account.name}</b><small>{account.email}</small></div></div></td><td><Tag tone={account.role === "ADMIN" ? "green" : account.role === "MANAGER" ? "gold" : "muted"}>{roleName(account.role)}</Tag></td><td><Tag tone={account.is_active ? "green" : "red"}>{account.is_active ? copy.active : copy.inactive}</Tag></td><td>{new Date(account.created_at).toLocaleDateString(language === "fr" ? "fr-FR" : language === "ar" ? "ar-MA" : "en-US")}</td></tr>)}
      </tbody></table>{!loading && filtered.length === 0 && <EmptyState title={copy.noUsers} description={copy.noUsersDesc}/>}</div>
      {loading && <p className="table-footer">Loading accounts…</p>}
      <div className="table-footer"><span>{users.length} {copy.total.toLowerCase()}</span><span>{copy.hint}</span></div>
    </Panel>
    <div className="role-info-grid"><div className="role-info-card"><span className="role-symbol admin"><Settings2 size={17}/></span><b>Admin</b><p>Can create accounts and manage the platform.</p></div><div className="role-info-card"><span className="role-symbol manager"><Users size={17}/></span><b>Household Manager</b><p>Coordinates a household workspace and shared shopping.</p></div><div className="role-info-card"><span className="role-symbol member"><ChefHat size={17}/></span><b>User / Member</b><p>Manages a personal pantry, favorite meals and grocery list.</p></div></div>
    <AnimatePresence>{showCreate && <Modal title={copy.modalTitle} description={copy.modalDesc} onClose={() => setShowCreate(false)}><form className="form-stack" onSubmit={createAccount}><TextField label={copy.name} value={name} onChange={setName} required/><TextField label={copy.email} type="email" value={email} onChange={setEmail} required/><TextField label={copy.password} type="password" value={password} onChange={setPassword} placeholder="At least 8 characters" required/><label className="field"><span>{copy.type}</span><select value={role} onChange={(event) => setRole(event.target.value as AdminAccount["role"])}><option value="USER">{roleName("USER")}</option><option value="MANAGER">{roleName("MANAGER")}</option><option value="ADMIN">{roleName("ADMIN")}</option></select></label><div className="modal-actions"><Button variant="secondary" onClick={() => setShowCreate(false)}>{copy.cancel}</Button><Button type="submit" disabled={busy}>{busy ? "…" : copy.save}</Button></div></form></Modal>}</AnimatePresence>
  </div>;
}
