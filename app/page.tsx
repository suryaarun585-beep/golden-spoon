"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type DietaryType = "non-veg" | "veg" | "egg";
type MoodGroup = "biryani" | "grill" | "curries" | "tiffin" | "chinese";
type DietaryFilter = "all" | DietaryType;
type MoodFilter = "all" | MoodGroup;
type DiningMode = "dine-in" | "takeaway" | "delivery-call";

interface DishItem {
  id: string;
  name: string;
  dietary: DietaryType;
  variants?: string[];
  signature?: boolean;
  note?: string;
}

interface MenuCategory {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  imagePosition?: string;
  mood: MoodGroup;
  items: DishItem[];
}

interface OrderItem {
  key: string;
  dishId: string;
  name: string;
  categoryName: string;
  variant?: string;
  dietary: DietaryType;
  quantity: number;
}

interface ReservationFormValues {
  guestName: string;
  phone: string;
  guests: string;
  timeSlot: string;
  notes: string;
}

const RESTAURANT_INFO = {
  name: "The Golden Spoon",
  fullName: "The Golden Spoon Family Restaurant",
  tagline: "Good Food | Good Mood",
  phoneNumber: "+916369837628",
  displayPhone: "+91 63698 37628",
  whatsappNumber: "916369837628",
  mapsUrl: "https://maps.app.goo.gl/KBBj6o4D7A9h9yzLA",
  heroImage: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=2400&q=90&crop=entropy",
  addressLines: [
    "124 ST-4, Ward 2, Thevaram Road,",
    "B. Ranganathapuram,",
    "Bodinayakkanur, Tamil Nadu 625582.",
  ],
  hours: "Open Daily · 11:30 AM – 10:30 PM",
};

const IMAGES = {
  // Each menu category has its own dish-matched photo.
  biryaniMandi: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=1400&q=88",
  mandi: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1400&q=88",
  grillTikka: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1400&q=88",
  tikkaKebab: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1400&q=88",
  startersFry: "https://images.unsplash.com/photo-1645371958635-88dd6c8e1be7?auto=format&fit=crop&w=1400&q=88",
  muttonFry: "https://images.unsplash.com/photo-1606843046080-45bf7a23c39f?auto=format&fit=crop&w=1400&q=88",
  fishFry: "https://images.unsplash.com/photo-1767324672444-0c60493de027?auto=format&fit=crop&w=1400&q=88",
  chickenCurry: "https://images.unsplash.com/photo-1772730065344-4cf131b39951?auto=format&fit=crop&w=1400&q=88",
  vegCurry: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1400&q=88",
  eggDishes: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1400&q=88",
  dosa: "https://images.unsplash.com/photo-1743615467204-8fdaa85ff2db?auto=format&fit=crop&w=1400&q=88",
  idly: "https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=1400&q=88",
  breads: "https://images.unsplash.com/photo-1655979284091-eea0e93405ee?auto=format&fit=crop&w=1400&q=88",
  meals: "https://images.unsplash.com/photo-1625398407796-82650a8c135f?auto=format&fit=crop&w=1400&q=88",
  chineseWok: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=1400&q=88",
};

const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "biryani",
    name: "Biryani",
    subtitle: "Slow-steamed seeraga samba & basmati dum",
    image: IMAGES.biryaniMandi,
    imagePosition: "object-[18%_45%]",
    mood: "biryani",
    items: [
      { id: "mutton-biryani", name: "Mutton Biryani", dietary: "non-veg", signature: true, note: "Slow-cooked tender goat & aromatic spices" },
      { id: "chicken-biryani", name: "Chicken Biryani", dietary: "non-veg", signature: true },
      { id: "chicken-65-biryani", name: "Chicken 65 Biryani", dietary: "non-veg" },
      { id: "tandoori-chicken-biryani", name: "Tandoori Chicken Biryani", dietary: "non-veg" },
      { id: "fried-chicken-biryani", name: "Fried Chicken Biryani", dietary: "non-veg" },
      { id: "grill-chicken-biryani", name: "Grill Chicken Biryani", dietary: "non-veg" },
      { id: "egg-biryani", name: "Egg Biryani", dietary: "egg" },
      { id: "plain-biryani", name: "Plain Biryani", dietary: "veg" },
    ],
  },
  {
    id: "mandi",
    name: "Mandi",
    subtitle: "Smoky Arabian rice platters for sharing",
    image: IMAGES.mandi,
    imagePosition: "object-[88%_58%]",
    mood: "biryani",
    items: [
      { id: "solo-mandi", name: "Solo Mandi", dietary: "non-veg" },
      { id: "half-mandi", name: "Half Mandi", dietary: "non-veg", signature: true, note: "Ideal for 2–3 guests" },
      { id: "full-mandi", name: "Full Mandi", dietary: "non-veg", note: "Family share platter" },
    ],
  },
  {
    id: "grill-bbq",
    name: "Grill & BBQ",
    subtitle: "Charcoal-kissed cuts over glowing embers",
    image: IMAGES.grillTikka,
    mood: "grill",
    items: [
      { id: "grill-chicken", name: "Grill Chicken", dietary: "non-veg", variants: ["Quarter", "Half", "Full"], signature: true },
      { id: "tandoori-chicken", name: "Tandoori Chicken", dietary: "non-veg", variants: ["Quarter", "Half", "Full"] },
      { id: "bbq-chicken", name: "BBQ Chicken", dietary: "non-veg" },
      { id: "pepper-bbq", name: "Pepper BBQ", dietary: "non-veg", note: "Crushed Tellicherry pepper glaze" },
      { id: "hariyali-bbq", name: "Hariyali BBQ", dietary: "non-veg" },
    ],
  },
  {
    id: "tikka-kebab",
    name: "Tikka & Kebab",
    subtitle: "Clay-oven skewers with mint chutney",
    image: IMAGES.tikkaKebab,
    mood: "grill",
    items: [
      { id: "tandoori-chicken-kebab", name: "Tandoori Chicken Kebab", dietary: "non-veg" },
      { id: "chicken-tikka", name: "Chicken Tikka", dietary: "non-veg", signature: true },
      { id: "hariyali-tikka", name: "Hariyali Tikka", dietary: "non-veg" },
      { id: "paneer-tikka", name: "Paneer Tikka", dietary: "veg" },
      { id: "masala-paneer-tikka", name: "Masala Paneer Tikka", dietary: "veg", signature: true },
    ],
  },
  {
    id: "chicken-starters",
    name: "Chicken Starters",
    subtitle: "Crisp South Indian & pan-tossed favourites",
    image: IMAGES.startersFry,
    imagePosition: "object-[15%_62%]",
    mood: "grill",
    items: [
      { id: "chicken-65", name: "Chicken 65", dietary: "non-veg", signature: true },
      { id: "chicken-chukka", name: "Chicken Chukka", dietary: "non-veg" },
      { id: "chicken-ghee-roast", name: "Chicken Ghee Roast", dietary: "non-veg", note: "Roasted in pure clarified butter" },
      { id: "chicken-lollipop", name: "Chicken Lollipop", dietary: "non-veg" },
    ],
  },
  {
    id: "mutton-starters",
    name: "Mutton Starters",
    subtitle: "Madurai & Kongu-style slow-roasted specialities",
    image: IMAGES.muttonFry,
    imagePosition: "object-[50%_28%]",
    mood: "grill",
    items: [
      { id: "mutton-pepper-fry", name: "Mutton Pepper Fry", dietary: "non-veg" },
      { id: "mutton-chukka", name: "Mutton Chukka", dietary: "non-veg" },
      { id: "madurai-mutton-varuval", name: "Madurai Mutton Varuval", dietary: "non-veg", signature: true, note: "House-roasted shallots & curry leaf masala" },
    ],
  },
  {
    id: "fish-starters",
    name: "Fish Starters",
    subtitle: "Tawa-seared coastal spices & crisp fillets",
    image: IMAGES.fishFry,
    imagePosition: "object-[88%_68%]",
    mood: "grill",
    items: [
      { id: "fish-fry", name: "Fish Fry", dietary: "non-veg", signature: true },
      { id: "fish-boneless", name: "Fish Boneless", dietary: "non-veg" },
    ],
  },
  {
    id: "chicken-gravy",
    name: "Chicken Gravy",
    subtitle: "Rich Chettinad, Mughlai & wok-fired curries",
    image: IMAGES.chickenCurry,
    imagePosition: "object-[22%_62%]",
    mood: "curries",
    items: [
      { id: "chettinad-chicken", name: "Chettinad Chicken", dietary: "non-veg", signature: true, note: "Stone-ground black pepper & fennel" },
      { id: "pepper-chicken", name: "Pepper Chicken", dietary: "non-veg" },
      { id: "chicken-tikka-masala", name: "Chicken Tikka Masala", dietary: "non-veg" },
      { id: "chicken-chinthamani", name: "Chicken Chinthamani", dietary: "non-veg" },
      { id: "butter-chicken", name: "Butter Chicken", dietary: "non-veg" },
      { id: "kadai-chicken", name: "Kadai Chicken", dietary: "non-veg" },
      { id: "dragon-chicken", name: "Dragon Chicken", dietary: "non-veg" },
    ],
  },
  {
    id: "veg-gravy",
    name: "Veg Gravy",
    subtitle: "Creamy paneer, mushroom & Indo-Asian gravies",
    image: IMAGES.vegCurry,
    imagePosition: "object-[82%_45%]",
    mood: "curries",
    items: [
      { id: "mushroom-gravy", name: "Mushroom Gravy", dietary: "veg" },
      { id: "gobi-manchurian", name: "Gobi Manchurian", dietary: "veg" },
      { id: "paneer-butter-masala", name: "Paneer Butter Masala", dietary: "veg", signature: true },
      { id: "kadai-paneer", name: "Kadai Paneer", dietary: "veg" },
      { id: "chettinad-paneer", name: "Chettinad Paneer", dietary: "veg" },
      { id: "mushroom-pepper-masala", name: "Mushroom Pepper Masala", dietary: "veg" },
    ],
  },
  {
    id: "egg-dishes",
    name: "Egg Dishes",
    subtitle: "Savory spiced classics & sides",
    image: IMAGES.eggDishes,
    mood: "curries",
    items: [
      { id: "egg-masala", name: "Egg Masala", dietary: "egg" },
      { id: "omelette", name: "Omelette", dietary: "egg" },
      { id: "boiled-egg", name: "Boiled Egg", dietary: "egg" },
    ],
  },
  {
    id: "dosa-varieties",
    name: "Dosa Varieties",
    subtitle: "Crisp golden tawa crepes & Madurai curry dosas",
    image: IMAGES.dosa,
    imagePosition: "object-[16%_24%]",
    mood: "tiffin",
    items: [
      { id: "mutton-curry-dosa", name: "Mutton Curry Dosa", dietary: "non-veg", signature: true, note: "Crisp dosa layered with spiced mutton gravy" },
      { id: "chicken-curry-dosa", name: "Chicken Curry Dosa", dietary: "non-veg" },
      { id: "egg-curry-dosa", name: "Egg Curry Dosa", dietary: "egg" },
      { id: "garlic-dosa", name: "Garlic Dosa", dietary: "veg" },
      { id: "podi-dosa", name: "Podi Dosa", dietary: "veg" },
      { id: "ghee-dosa", name: "Ghee Dosa", dietary: "veg" },
      { id: "ghee-podi-dosa", name: "Ghee Podi Dosa", dietary: "veg", signature: true },
      { id: "butter-dosa", name: "Butter Dosa", dietary: "veg" },
      { id: "mushroom-dosa", name: "Mushroom Dosa", dietary: "veg" },
    ],
  },
  {
    id: "idly",
    name: "Idly",
    subtitle: "Steamed fluffy rice cakes with chutney & sambar",
    image: IMAGES.idly,
    imagePosition: "object-[12%_86%]",
    mood: "tiffin",
    items: [
      { id: "normal-idly", name: "Normal Idly", dietary: "veg" },
      { id: "podi-idly", name: "Podi Idly", dietary: "veg" },
      { id: "ghee-idly", name: "Ghee Idly", dietary: "veg" },
    ],
  },
  {
    id: "tandoori-roti-naan",
    name: "Tandoori Roti & Naan",
    subtitle: "Blistered clay-oven flatbreads brushed with ghee",
    image: IMAGES.breads,
    imagePosition: "object-[14%_20%]",
    mood: "curries",
    items: [
      { id: "tandoori-roti", name: "Tandoori Roti", dietary: "veg" },
      { id: "butter-roti", name: "Butter Roti", dietary: "veg" },
      { id: "ghee-roti", name: "Ghee Roti", dietary: "veg" },
      { id: "plain-naan", name: "Plain Naan", dietary: "veg" },
      { id: "butter-naan", name: "Butter Naan", dietary: "veg" },
      { id: "garlic-butter-naan", name: "Garlic Butter Naan", dietary: "veg", signature: true },
      { id: "chapathi", name: "Chapathi", dietary: "veg" },
    ],
  },
  {
    id: "meals",
    name: "Meals",
    subtitle: "Complete traditional South Indian family meals",
    image: IMAGES.meals,
    imagePosition: "object-[78%_56%]",
    mood: "tiffin",
    items: [
      { id: "veg-meals", name: "Veg Meals", dietary: "veg" },
      { id: "chicken-meals", name: "Chicken Meals", dietary: "non-veg" },
      { id: "fish-meals", name: "Fish Meals", dietary: "non-veg" },
      { id: "mutton-meals", name: "Mutton Meals", dietary: "non-veg", signature: true },
    ],
  },
  {
    id: "chinese",
    name: "Chinese",
    subtitle: "High-flame wok fried rice & hakka noodles",
    image: IMAGES.chineseWok,
    mood: "chinese",
    items: [
      { id: "veg-chinese", name: "Veg", dietary: "veg", variants: ["Fried Rice", "Noodles"] },
      { id: "paneer-chinese", name: "Paneer", dietary: "veg", variants: ["Fried Rice", "Noodles"] },
      { id: "mix-veg-chinese", name: "Mix Veg", dietary: "veg", variants: ["Fried Rice", "Noodles"] },
      { id: "egg-chinese", name: "Egg", dietary: "egg", variants: ["Fried Rice", "Noodles"] },
      { id: "chicken-chinese", name: "Chicken", dietary: "non-veg", variants: ["Fried Rice", "Noodles"], signature: true },
      { id: "schezwan-addon", name: "Schezwan (Add on)", dietary: "veg" },
    ],
  },
];

const HOUSE_SIGNATURES = [
  {
    id: "mutton-biryani",
    category: "Biryani",
    name: "Mutton Biryani",
    dietary: "non-veg" as DietaryType,
    description: "Long-aged spices, saffron steam, and tender slow-braised mutton served hot with brinjal gravy and raita.",
    image: IMAGES.biryaniMandi,
    tag: "House Signature · Slow Dum",
  },
  {
    id: "madurai-mutton-varuval",
    category: "Mutton Starters",
    name: "Madurai Mutton Varuval",
    dietary: "non-veg" as DietaryType,
    description: "Dry-roasted in a seasoned iron kadai with shallots, crushed black pepper, and crisp curry leaves.",
    image: IMAGES.muttonFry,
    tag: "Regional Classic · Iron Kadai",
  },
  {
    id: "mutton-curry-dosa",
    category: "Dosa Varieties",
    name: "Mutton Curry Dosa",
    dietary: "non-veg" as DietaryType,
    description: "Golden fermented batter crisped on cast iron and finished with spiced South Indian mutton salna.",
    image: IMAGES.dosa,
    tag: "Evening Favourite · Tawa Special",
  },
];

const MOOD_FILTERS: { id: MoodFilter; label: string }[] = [
  { id: "all", label: "All Cravings" },
  { id: "biryani", label: "Biryani & Mandi" },
  { id: "grill", label: "Grill & Starters" },
  { id: "curries", label: "Curries & Naan" },
  { id: "tiffin", label: "Dosa, Idly & Meals" },
  { id: "chinese", label: "Indo-Chinese" },
];

const TIME_SLOTS = ["12:30 PM", "1:30 PM", "2:30 PM", "7:00 PM", "7:30 PM", "8:30 PM", "9:30 PM"];

function makeOrderKey(dishId: string, variant?: string) {
  return variant ? `${dishId}::${variant}` : dishId;
}

function getDishDisplayName(dish: Pick<DishItem, "name" | "variants">, variant?: string) {
  if (variant) {
    if (dish.variants?.includes("Fried Rice") && dish.variants?.includes("Noodles")) {
      return `${dish.name} ${variant}`;
    }
    return `${dish.name} (${variant})`;
  }
  if (dish.variants && dish.variants.length > 0) {
    return `${dish.name} (${dish.variants.join(" / ")})`;
  }
  return dish.name;
}

function formatOrderSummaryText(tray: OrderItem[], diningMode: DiningMode, notes: string) {
  const modeLabel =
    diningMode === "dine-in"
      ? "Dine-In Table Order"
      : diningMode === "takeaway"
      ? "Takeaway Pickup"
      : "Phone Call Order";

  const lines = [
    "Hello The Golden Spoon Family Restaurant,",
    `Order Type: ${modeLabel}`,
    "",
    "Dishes:",
    ...tray.map((item, idx) => {
      const label = item.variant
        ? item.variant === "Fried Rice" || item.variant === "Noodles"
          ? `${item.name} ${item.variant}`
          : `${item.name} (${item.variant})`
        : item.name;
      return `${idx + 1}. ${label} × ${item.quantity}`;
    }),
  ];

  if (notes.trim()) {
    lines.push("", `Special Note: ${notes.trim()}`);
  }

  return lines.join("\n");
}

function suggestMealCombo(
  categories: MenuCategory[],
  preference: "non-veg" | "veg" | "mixed",
  seedIndex: number
) {
  const isAllowed = (dish: DishItem) => {
    if (preference === "veg") return dish.dietary === "veg";
    if (preference === "non-veg") return dish.dietary === "non-veg";
    return true;
  };

  const starterIds =
    preference === "veg"
      ? ["tikka-kebab", "veg-gravy"]
      : ["chicken-starters", "mutton-starters", "fish-starters", "grill-bbq"];
  const mainIds =
    preference === "veg"
      ? ["veg-gravy", "dosa-varieties", "meals", "chinese"]
      : ["biryani", "mandi", "chicken-gravy", "meals"];
  const sideIds =
    preference === "veg"
      ? ["tandoori-roti-naan", "idly", "dosa-varieties"]
      : ["tandoori-roti-naan", "dosa-varieties", "egg-dishes"];

  const collect = (catIds: string[], used: Set<string>) => {
    const pool: { dish: DishItem; categoryName: string }[] = [];
    for (const cat of categories) {
      if (!catIds.includes(cat.id)) continue;
      for (const dish of cat.items) {
        if (isAllowed(dish) && !used.has(dish.id) && dish.id !== "schezwan-addon") {
          pool.push({ dish, categoryName: cat.name });
        }
      }
    }
    return pool;
  };

  const pickAt = <T,>(arr: T[], offset: number) =>
    arr.length > 0 ? arr[Math.abs(offset) % arr.length] : undefined;

  const used = new Set<string>();
  const result: { dish: DishItem; categoryName: string; role: string; variant?: string }[] = [];

  const starter = pickAt(collect(starterIds, used), seedIndex);
  if (starter) {
    used.add(starter.dish.id);
    result.push({ dish: starter.dish, categoryName: starter.categoryName, role: "Starter", variant: starter.dish.variants?.[0] });
  }
  const main = pickAt(collect(mainIds, used), seedIndex + 2);
  if (main) {
    used.add(main.dish.id);
    result.push({ dish: main.dish, categoryName: main.categoryName, role: "Main Course", variant: main.dish.variants?.[0] });
  }
  const side = pickAt(collect(sideIds, used), seedIndex + 5);
  if (side) {
    used.add(side.dish.id);
    result.push({ dish: side.dish, categoryName: side.categoryName, role: "Side / Bread", variant: side.dish.variants?.[0] });
  }
  return result;
}

function DietaryMark({ type, showLabel = false }: { type: DietaryType; showLabel?: boolean }) {
  const cfg =
    type === "veg"
      ? { label: "Vegetarian", short: "Veg", border: "border-emerald-500/80", fill: "bg-emerald-500", text: "text-emerald-400" }
      : type === "egg"
      ? { label: "Contains Egg", short: "Egg", border: "border-amber-400/80", fill: "bg-amber-400", text: "text-amber-300" }
      : { label: "Non-Vegetarian", short: "Non-Veg", border: "border-rose-500/80", fill: "bg-rose-500", text: "text-rose-400" };

  return (
    <span className="inline-flex items-center gap-1.5 shrink-0" title={cfg.label}>
      <span
        aria-label={cfg.label}
        role="img"
        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${cfg.border}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.fill}`} />
      </span>
      {showLabel && <span className={`text-[11px] font-medium ${cfg.text}`}>{cfg.short}</span>}
    </span>
  );
}

function ResilientImage({
  src,
  alt,
  className = "",
  fallbackTitle,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}) {
  const [useFallback, setUseFallback] = useState(false);
  const [hasError, setHasError] = useState(false);
  const fallbackImage = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80";

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1d1912] via-[#13110c] to-[#0b0a08] p-6 text-center"
      >
        <p className="font-serif text-lg font-semibold text-[#d7ae61]">{fallbackTitle || alt}</p>
      </div>
    );
  }

  return (
    <img
      src={useFallback ? fallbackImage : src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (!useFallback) setUseFallback(true);
        else setHasError(true);
      }}
      className={className}
    />
  );
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>("all");
  const [moodFilter, setMoodFilter] = useState<MoodFilter>("all");
  const [viewMode, setViewMode] = useState<"cards" | "sheet">("cards");
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const [tray, setTray] = useState<OrderItem[]>([]);
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [diningMode, setDiningMode] = useState<DiningMode>("dine-in");
  const [orderNotes, setOrderNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const [showDecider, setShowDecider] = useState(false);
  const [deciderPref, setDeciderPref] = useState<"non-veg" | "veg" | "mixed">("non-veg");
  const [deciderSeed, setDeciderSeed] = useState(0);
  const [comboAdded, setComboAdded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [form, setForm] = useState<ReservationFormValues>({
    guestName: "",
    phone: "",
    guests: "4",
    timeSlot: "7:30 PM",
    notes: "",
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ReservationFormValues, string>>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<ReservationFormValues | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolledPastHero(window.scrollY > 260);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredCategories = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return MENU_CATEGORIES.filter((category) => {
      const matchCat = selectedCategory === "All" || category.name === selectedCategory;
      const matchMood = moodFilter === "all" || category.mood === moodFilter;
      return matchCat && matchMood;
    })
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => {
          const matchDiet = dietaryFilter === "all" || item.dietary === dietaryFilter;
          const haystack = [item.name, category.name, ...(item.variants ?? []), item.note ?? ""].join(" ").toLowerCase();
          return matchDiet && (query.length === 0 || haystack.includes(query));
        }),
      }))
      .filter((category) => category.items.length > 0);
  }, [searchTerm, selectedCategory, dietaryFilter, moodFilter]);

  const totalCatalogDishes = useMemo(
    () => MENU_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0),
    []
  );
  const totalFilteredDishes = useMemo(
    () => filteredCategories.reduce((sum, c) => sum + c.items.length, 0),
    [filteredCategories]
  );
  const totalTrayCount = useMemo(
    () => tray.reduce((sum, item) => sum + item.quantity, 0),
    [tray]
  );
  const trayQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of tray) map.set(item.key, item.quantity);
    return map;
  }, [tray]);

  const suggestedCombo = useMemo(
    () => suggestMealCombo(MENU_CATEGORIES, deciderPref, deciderSeed),
    [deciderPref, deciderSeed]
  );

  const addDish = (dish: DishItem, categoryName: string, variant?: string) => {
    const key = makeOrderKey(dish.id, variant);
    setTray((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) => (e.key === key ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { key, dishId: dish.id, name: dish.name, categoryName, variant, dietary: dish.dietary, quantity: 1 }];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setTray((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formatOrderSummaryText(tray, diningMode, orderNotes));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleReservationSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<keyof ReservationFormValues, string>> = {};
    if (form.guestName.trim().length < 2) errs.guestName = "Please enter your name (at least 2 characters).";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) errs.phone = "Enter a valid 10-digit mobile number.";
    const count = Number(form.guests);
    if (!Number.isInteger(count) || count < 1 || count > 30) errs.guests = "Choose between 1 and 30 guests.";
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setConfirmedBooking({ ...form });
  };

  const whatsappOrderUrl = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
    formatOrderSummaryText(tray, diningMode, orderNotes)
  )}`;

  const whatsappBookingUrl = confirmedBooking
    ? `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
        `Hello The Golden Spoon Family Restaurant,\nTable Request:\nName: ${confirmedBooking.guestName}\nPhone: ${confirmedBooking.phone}\nGuests: ${confirmedBooking.guests}\nPreferred Time: ${confirmedBooking.timeSlot}${
          confirmedBooking.notes.trim() ? `\nNote: ${confirmedBooking.notes.trim()}` : ""
        }`
      )}`
    : "#";

  const renderDishRow = (dish: DishItem, category: MenuCategory) => {
    const activeVariant = dish.variants?.length ? selectedVariants[dish.id] ?? dish.variants[0] : undefined;
    const key = makeOrderKey(dish.id, activeVariant);
    const qty = trayQtyMap.get(key) ?? 0;

    return (
      <li key={dish.id} className="flex flex-col gap-2.5 border-b border-[#f5f0e6]/10 py-3 last:border-b-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <DietaryMark type={dish.dietary} />
              <span className="text-sm font-medium text-[#f5f0e6]">{dish.name}</span>
              {dish.signature && <span className="text-[11px] font-medium text-[#d7ae61]">· Signature</span>}
            </div>
            {dish.note && <p className="mt-1 pl-5 text-xs text-[#f5f0e6]/55">{dish.note}</p>}
          </div>

          <div className="shrink-0">
            {qty === 0 ? (
              <button
                type="button"
                onClick={() => addDish(dish, category.name, activeVariant)}
                aria-label={`Add ${getDishDisplayName(dish, activeVariant)} to order`}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#d7ae61]/40 bg-[#d7ae61]/10 px-2.5 py-1 text-xs font-semibold text-[#e5c681] whitespace-nowrap transition-colors hover:bg-[#d7ae61] hover:text-[#0b0a08]"
              >
                + Add
              </button>
            ) : (
              <div className="inline-flex items-center rounded-md border border-[#d7ae61] bg-[#d7ae61] text-[#0b0a08]">
                <button type="button" onClick={() => updateQty(key, -1)} aria-label={`Decrease ${dish.name}`} className="h-[32px] w-7 font-bold hover:bg-black/10">
                  −
                </button>
                <span className="min-w-[22px] text-center text-xs font-bold tabular-nums">{qty}</span>
                <button type="button" onClick={() => updateQty(key, 1)} aria-label={`Increase ${dish.name}`} className="h-[32px] w-7 font-bold hover:bg-black/10">
                  +
                </button>
              </div>
            )}
          </div>
        </div>

        {dish.variants && dish.variants.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pl-5">
            {dish.variants.map((variant) => {
              const selected = activeVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariants((prev) => ({ ...prev, [dish.id]: variant }))}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    selected
                      ? "bg-[#d7ae61]/25 text-[#f1d28c] ring-1 ring-[#d7ae61]/60"
                      : "bg-[#1f1c16] text-[#f5f0e6]/65 hover:text-[#f5f0e6]"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-[#0b0a08] text-[#f5f0e6]">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-[#d7ae61]/15 bg-[#0b0a08]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-5 py-3.5 sm:px-6">
          <a href="#home" className="font-serif text-2xl font-bold tracking-tight text-[#d7ae61] whitespace-nowrap shrink-0">
            {RESTAURANT_INFO.name}
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#f5f0e6]/80 md:flex">
            <a href="#home" className="hover:text-[#d7ae61]">Home</a>
            <a href="#specialties" className="hover:text-[#d7ae61]">Specialties</a>
            <a href="#menu" className="hover:text-[#d7ae61]">Menu</a>
            <a href="#visit" className="hover:text-[#d7ae61]">Visit</a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:${RESTAURANT_INFO.phoneNumber}`}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#d7ae61] px-4 py-2 text-xs font-semibold text-[#0b0a08] whitespace-nowrap hover:bg-[#e8c682] sm:text-sm"
            >
              ☎ Call Now
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#d7ae61]/25 text-[#f5f0e6] md:hidden"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-[#d7ae61]/15 bg-[#12100c] px-5 py-3 md:hidden">
            <div className="flex flex-col gap-2 text-sm">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#d7ae61]">Home</a>
              <a href="#specialties" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#d7ae61]">Specialties</a>
              <a href="#menu" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#d7ae61]">Menu</a>
              <a href="#visit" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#d7ae61]">Visit</a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* HERO */}
        <section id="home" className="relative flex min-h-[620px] items-center overflow-hidden border-b border-[#d7ae61]/15 lg:min-h-[700px]">
          <div className="absolute inset-0">
            <ResilientImage
              src={RESTAURANT_INFO.heroImage}
              alt="Royal South Indian and Mughlai family feast at The Golden Spoon"
              fallbackTitle="The Golden Spoon Feast"
              priority
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a08] via-[#0b0a08]/88 to-[#0b0a08]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08] via-transparent to-[#0b0a08]/45" />
          </div>

          <div className="relative mx-auto w-full max-w-7xl px-5 py-20 sm:px-6 sm:py-28">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#d7ae61]">
                Family Restaurant · Bodinayakkanur
              </p>
              <h1 className="mt-5 font-serif text-5xl font-bold leading-[1.06] tracking-tight text-[#f5f0e6] sm:text-6xl lg:text-7xl">
                A World of <span className="italic text-[#d7ae61]">Delicious</span> Flavours.
              </h1>
              <div className="mt-6 flex items-center gap-4">
                <span className="h-px w-10 bg-[#d7ae61]/70" />
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#e5c681]">
                  {RESTAURANT_INFO.tagline}
                </p>
              </div>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#f5f0e6]/80 sm:text-lg">
                Discover freshly steamed biryanis, charcoal-kissed tandoori grills, Madurai mutton specials, and crisp ghee podi dosas crafted for unhurried family dining.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a href="#menu" className="inline-flex min-h-[48px] items-center rounded-lg bg-[#d7ae61] px-7 py-3.5 text-sm font-semibold text-[#0b0a08] hover:bg-[#e8c682]">
                  Explore Our Menu →
                </a>
                <a href="#visit" className="inline-flex min-h-[48px] items-center rounded-lg border border-[#d7ae61]/55 bg-[#0b0a08]/55 px-6 py-3.5 text-sm font-semibold text-[#f5f0e6] hover:border-[#d7ae61] hover:text-[#d7ae61]">
                  Reserve a Table
                </a>
              </div>
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-[#f5f0e6]/15 pt-7 text-sm">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tabular-nums text-[#d7ae61]">{MENU_CATEGORIES.length}</span>
                <span className="text-xs uppercase tracking-[0.18em] text-[#f5f0e6]/70">Menu Categories</span>
              </div>
              <span className="hidden h-5 w-px bg-[#f5f0e6]/15 sm:inline-block" />
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tabular-nums text-[#d7ae61]">{totalCatalogDishes}</span>
                <span className="text-xs uppercase tracking-[0.18em] text-[#f5f0e6]/70">Prepared Dishes</span>
              </div>
              <span className="hidden h-5 w-px bg-[#f5f0e6]/15 sm:inline-block" />
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2.5">
                <span className="font-serif text-2xl font-semibold text-[#f5f0e6] whitespace-nowrap">Dine-In · Takeaway</span>
                <span className="text-xs uppercase tracking-[0.18em] text-[#f5f0e6]/70 whitespace-nowrap">Daily 11:30 AM – 10:30 PM</span>
              </div>
            </div>
          </div>
        </section>

        {/* HOUSE SIGNATURES */}
        <section id="specialties" className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#d7ae61]">A Taste to Remember</p>
              <h2 className="mt-3 font-serif text-4xl font-bold leading-tight text-[#f5f0e6] sm:text-5xl">
                Crafted for the Whole Family Table
              </h2>
            </div>
            <p className="text-sm leading-7 text-[#f5f0e6]/75 sm:text-base lg:col-span-6">
              At The Golden Spoon Family Restaurant, every meal brings together South Indian heritage and multi-cuisine favourites—from slow-dum biryanis and smoky charcoal grills to fresh tawa dosas and hand-tossed Indo-Chinese classics.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {HOUSE_SIGNATURES.map((dish) => (
              <article key={dish.id} className="group flex flex-col overflow-hidden rounded-xl border border-[#d7ae61]/20 bg-[#14120e] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#d7ae61]/45">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#1a1711]">
                  <ResilientImage src={dish.image} alt={dish.name} fallbackTitle={dish.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#14120e] via-transparent to-transparent opacity-80" />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium tracking-wide text-[#d7ae61]">{dish.tag}</span>
                      <DietaryMark type={dish.dietary} />
                    </div>
                    <h3 className="mt-2.5 font-serif text-2xl font-bold text-[#f5f0e6]">{dish.name}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#f5f0e6]/70">{dish.description}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#f5f0e6]/10 pt-4">
                    <span className="text-xs text-[#f5f0e6]/55">{dish.category}</span>
                    <button
                      type="button"
                      onClick={() => {
                        addDish({ id: dish.id, name: dish.name, dietary: dish.dietary }, dish.category);
                        setIsTrayOpen(true);
                      }}
                      className="inline-flex min-h-[40px] items-center rounded-lg border border-[#d7ae61]/45 bg-[#d7ae61]/10 px-3.5 py-2 text-xs font-semibold text-[#e5c681] hover:bg-[#d7ae61] hover:text-[#0b0a08]"
                    >
                      + Add to Order
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* FULL MENU */}
        <section id="menu" className="border-y border-[#d7ae61]/15 bg-[#100f0c] px-5 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 border-b border-[#f5f0e6]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#d7ae61]">Discover Our Dishes</p>
                <h2 className="mt-3 font-serif text-4xl font-bold text-[#f5f0e6] sm:text-5xl">Our Full Menu</h2>
                <p className="mt-2 text-sm text-[#f5f0e6]/65">
                  Tap <span className="font-semibold text-[#e5c681]">+ Add</span> on any dish to assemble a takeaway or family dine-in order list.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowDecider((p) => !p)}
                  className={`min-h-[42px] rounded-lg border px-4 py-2 text-xs font-semibold sm:text-sm ${
                    showDecider ? "border-[#d7ae61] bg-[#d7ae61]/15 text-[#e5c681]" : "border-[#d7ae61]/35 bg-[#16140f] text-[#f5f0e6]/90"
                  }`}
                >
                  ✦ Suggest a Meal
                </button>
                <button
                  type="button"
                  onClick={() => setIsTrayOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#d7ae61] px-4 py-2 text-xs font-semibold text-[#0b0a08] hover:bg-[#e8c682] sm:text-sm"
                >
                  <span>Order Tray</span>
                  <span className="rounded bg-[#0b0a08]/15 px-1.5 py-0.5 text-xs font-bold tabular-nums">{totalTrayCount}</span>
                </button>
              </div>
            </div>

            {showDecider && (
              <div className="mt-8 rounded-xl border border-[#d7ae61]/35 bg-[#17140f] p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d7ae61]">Golden Spoon Meal Picker</p>
                    <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#f5f0e6]">Three-Course Family Suggestion</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: "non-veg", label: "Non-Veg Feast" },
                        { id: "veg", label: "Pure Veg Feast" },
                        { id: "mixed", label: "Chef's Mix" },
                      ] as const
                    ).map((pref) => (
                      <button
                        key={pref.id}
                        type="button"
                        onClick={() => {
                          setDeciderPref(pref.id);
                          setDeciderSeed((s) => s + 1);
                        }}
                        className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                          deciderPref === pref.id ? "bg-[#d7ae61] text-[#0b0a08]" : "border border-[#f5f0e6]/15 bg-[#100f0c] text-[#f5f0e6]/75"
                        }`}
                      >
                        {pref.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setDeciderSeed((s) => s + 1)}
                      className="min-h-[38px] rounded-lg border border-[#d7ae61]/40 px-3.5 py-1.5 text-xs font-semibold text-[#e5c681]"
                    >
                      ↻ Try Another
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  {suggestedCombo.map((item) => (
                    <div key={`${item.role}-${item.dish.id}`} className="rounded-lg border border-[#f5f0e6]/10 bg-[#100f0c] p-4">
                      <div className="flex items-center justify-between text-xs text-[#d7ae61]">
                        <span className="font-semibold uppercase tracking-wider">{item.role}</span>
                        <DietaryMark type={item.dish.dietary} showLabel />
                      </div>
                      <p className="mt-2 text-base font-semibold text-[#f5f0e6]">{getDishDisplayName(item.dish, item.variant)}</p>
                      <p className="mt-1 text-xs text-[#f5f0e6]/55">From {item.categoryName}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f5f0e6]/10 pt-4">
                  <p className="text-xs text-[#f5f0e6]/60">Balanced pairing picked fresh from our kitchen sections.</p>
                  <button
                    type="button"
                    onClick={() => {
                      for (const entry of suggestedCombo) addDish(entry.dish, entry.categoryName, entry.variant);
                      setComboAdded(true);
                      window.setTimeout(() => setComboAdded(false), 1800);
                    }}
                    className="min-h-[40px] rounded-lg bg-[#d7ae61] px-4 py-2 text-xs font-semibold text-[#0b0a08] hover:bg-[#e8c682]"
                  >
                    {comboAdded ? "Combo Added to Tray" : "+ Add All 3 to Tray"}
                  </button>
                </div>
              </div>
            )}

            {/* SEARCH & FILTER BAR */}
            <div className="mt-8 grid gap-4 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="flex min-h-[46px] items-center gap-3 rounded-lg border border-[#d7ae61]/30 bg-[#171510] px-4 focus-within:border-[#d7ae61]">
                  <span className="text-[#d7ae61]">⌕</span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search biryani, dosa, tikka, naan..."
                    aria-label="Search your favourite food"
                    className="w-full bg-transparent text-sm text-[#f5f0e6] outline-none placeholder:text-[#f5f0e6]/45"
                  />
                  {searchTerm && (
                    <button type="button" onClick={() => setSearchTerm("")} aria-label="Clear search" className="text-[#d7ae61]">
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-7 lg:justify-end">
                <div className="inline-flex items-center gap-1 rounded-lg border border-[#f5f0e6]/10 bg-[#171510] p-1">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "non-veg", label: "Non-Veg" },
                      { id: "veg", label: "Veg" },
                      { id: "egg", label: "Egg" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDietaryFilter(opt.id)}
                      className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        dietaryFilter === opt.id ? "bg-[#d7ae61] text-[#0b0a08]" : "text-[#f5f0e6]/70 hover:text-[#f5f0e6]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center gap-1 rounded-lg border border-[#f5f0e6]/10 bg-[#171510] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("cards")}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      viewMode === "cards" ? "bg-[#252118] text-[#e5c681]" : "text-[#f5f0e6]/65"
                    }`}
                  >
                    Photo Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("sheet")}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      viewMode === "sheet" ? "bg-[#252118] text-[#e5c681]" : "text-[#f5f0e6]/65"
                    }`}
                  >
                    Menu Sheet
                  </button>
                </div>
              </div>
            </div>

            {/* CRAVING FILTERS */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-[#f5f0e6]/10 pb-5">
              <span className="mr-1 text-xs font-medium text-[#f5f0e6]/50">Craving:</span>
              {MOOD_FILTERS.map((mood) => (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => {
                    setMoodFilter(mood.id);
                    setSelectedCategory("All");
                  }}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                    moodFilter === mood.id ? "bg-[#d7ae61]/20 text-[#e5c681] ring-1 ring-[#d7ae61]/50" : "text-[#f5f0e6]/65 hover:bg-[#191712]"
                  }`}
                >
                  {mood.label}
                </button>
              ))}
            </div>

            {/* CATEGORY TABS */}
            <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={`min-h-[38px] rounded-lg border px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  selectedCategory === "All" ? "border-[#d7ae61] bg-[#d7ae61] text-[#0b0a08]" : "border-[#d7ae61]/25 bg-[#15130f] text-[#f5f0e6]/75"
                }`}
              >
                All Categories
              </button>
              {MENU_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category.name);
                    setMoodFilter("all");
                  }}
                  className={`min-h-[38px] rounded-lg border px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    selectedCategory === category.name ? "border-[#d7ae61] bg-[#d7ae61] text-[#0b0a08]" : "border-[#d7ae61]/25 bg-[#15130f] text-[#f5f0e6]/75"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#f5f0e6]/55">
              <p className="tabular-nums">
                Showing {totalFilteredDishes} dishes across {filteredCategories.length} categories
              </p>
              {(searchTerm || selectedCategory !== "All" || dietaryFilter !== "all" || moodFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("All");
                    setDietaryFilter("all");
                    setMoodFilter("all");
                  }}
                  className="font-semibold text-[#d7ae61] hover:underline"
                >
                  Reset all filters
                </button>
              )}
            </div>

            {filteredCategories.length > 0 && viewMode === "cards" && (
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((category) => (
                  <article key={category.id} className="group flex flex-col overflow-hidden rounded-xl border border-[#d7ae61]/20 bg-[#15130f] hover:border-[#d7ae61]/45">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#1e1a14]">
                      <ResilientImage
                        src={category.image}
                        alt={`${category.name} dishes`}
                        fallbackTitle={category.name}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${category.imagePosition ?? "object-center"}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#15130f] via-[#15130f]/25 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#d7ae61]">
                          {category.items.length} {category.items.length === 1 ? "Selection" : "Selections"}
                        </p>
                        <h3 className="mt-1 font-serif text-2xl font-bold text-[#f5f0e6]">{category.name}</h3>
                        <p className="mt-0.5 text-xs text-[#f5f0e6]/70">{category.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex-1 px-5 pb-5 pt-2">
                      <ul>{category.items.map((dish) => renderDishRow(dish, category))}</ul>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {filteredCategories.length > 0 && viewMode === "sheet" && (
              <div className="mt-6 grid gap-8 md:grid-cols-2">
                {filteredCategories.map((category) => (
                  <section key={category.id} className="rounded-xl border border-[#d7ae61]/20 bg-[#15130f] p-6">
                    <div className="flex items-baseline justify-between gap-4 border-b border-[#d7ae61]/25 pb-3">
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#d7ae61]">{category.name}</h3>
                        <p className="mt-0.5 text-xs text-[#f5f0e6]/60">{category.subtitle}</p>
                      </div>
                      <span className="text-xs tabular-nums text-[#f5f0e6]/50">{category.items.length} items</span>
                    </div>
                    <ul className="mt-2">{category.items.map((dish) => renderDishRow(dish, category))}</ul>
                  </section>
                ))}
              </div>
            )}

            {filteredCategories.length === 0 && (
              <div className="mt-10 rounded-xl border border-[#d7ae61]/20 bg-[#15130f] px-6 py-16 text-center">
                <h3 className="font-serif text-3xl font-bold text-[#d7ae61]">No matching dishes found</h3>
                <p className="mt-2 text-sm text-[#f5f0e6]/65">Try clearing your search or switching dietary filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("All");
                    setDietaryFilter("all");
                    setMoodFilter("all");
                  }}
                  className="mt-6 rounded-lg bg-[#d7ae61] px-6 py-2.5 text-sm font-semibold text-[#0b0a08]"
                >
                  View Full Menu
                </button>
              </div>
            )}
          </div>
        </section>

        {/* VISIT & TABLE RESERVATION */}
        <section id="visit" className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl border border-[#d7ae61]/20 bg-[#14120e] p-7 sm:p-9 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#d7ae61]">Visit Us in Bodinayakkanur</p>
                <h2 className="mt-3 font-serif text-3xl font-bold text-[#f5f0e6] sm:text-4xl">Your Family Table Awaits</h2>
                <div className="mt-8 space-y-5 border-t border-[#f5f0e6]/10 pt-6 text-sm">
                  <div>
                    <p className="font-semibold text-[#f5f0e6]">Address</p>
                    <p className="mt-1 leading-relaxed text-[#f5f0e6]/80">
                      {RESTAURANT_INFO.addressLines.map((line) => (
                        <span key={line} className="block">{line}</span>
                      ))}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#f5f0e6]">Dining Hours</p>
                    <p className="mt-1 text-[#f5f0e6]/80">{RESTAURANT_INFO.hours}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#f5f0e6]">Direct Order Desk</p>
                    <a href={`tel:${RESTAURANT_INFO.phoneNumber}`} className="mt-1 inline-block font-semibold tabular-nums text-[#d7ae61] hover:underline">
                      {RESTAURANT_INFO.displayPhone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#f5f0e6]/10 pt-6">
                <a
                  href={RESTAURANT_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[#d7ae61]/60 px-5 py-2.5 text-sm font-semibold text-[#e5c681] hover:bg-[#d7ae61] hover:text-[#0b0a08]"
                >
                  Get Directions →
                </a>
                <a
                  href={`tel:${RESTAURANT_INFO.phoneNumber}`}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[#d7ae61] px-5 py-2.5 text-sm font-semibold text-[#0b0a08] hover:bg-[#e8c682]"
                >
                  ☎ Call Now
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-[#d7ae61]/20 bg-[#14120e] p-7 sm:p-9 lg:col-span-7">
              {confirmedBooking ? (
                <div className="space-y-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-400">Request Ready</p>
                  <h3 className="font-serif text-3xl font-bold text-[#f5f0e6]">
                    Table Request for {confirmedBooking.guestName}
                  </h3>
                  <dl className="grid gap-4 rounded-lg border border-[#f5f0e6]/10 bg-[#0e0c09] p-5 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-[#f5f0e6]/50">Party Size</dt>
                      <dd className="mt-1 font-semibold tabular-nums">{confirmedBooking.guests} Guests</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#f5f0e6]/50">Preferred Time</dt>
                      <dd className="mt-1 font-semibold text-[#d7ae61]">{confirmedBooking.timeSlot}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#f5f0e6]/50">Contact</dt>
                      <dd className="mt-1 font-semibold tabular-nums">{confirmedBooking.phone}</dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={whatsappBookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-lg bg-[#d7ae61] px-5 py-2.5 text-sm font-semibold text-[#0b0a08] hover:bg-[#e8c682]"
                    >
                      Confirm via WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#f5f0e6]/20 px-5 py-2.5 text-sm font-semibold text-[#f5f0e6]/80"
                    >
                      Edit Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReservationSubmit} noValidate className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#d7ae61]">Plan Ahead</p>
                    <h3 className="mt-2 font-serif text-3xl font-bold text-[#f5f0e6]">Reserve a Family Table</h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="guest-name" className="block text-xs font-semibold text-[#f5f0e6]/80">Your Name</label>
                      <input
                        id="guest-name"
                        type="text"
                        value={form.guestName}
                        onChange={(e) => setForm((p) => ({ ...p, guestName: e.target.value }))}
                        placeholder="e.g. Karthik Sundaram"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#f5f0e6]/15 bg-[#0e0c09] px-3.5 text-sm text-[#f5f0e6] outline-none focus:border-[#d7ae61]"
                      />
                      {formErrors.guestName && <p className="mt-1 text-xs text-rose-400">{formErrors.guestName}</p>}
                    </div>
                    <div>
                      <label htmlFor="guest-phone" className="block text-xs font-semibold text-[#f5f0e6]/80">Mobile Number</label>
                      <input
                        id="guest-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="e.g. 98765 43210"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#f5f0e6]/15 bg-[#0e0c09] px-3.5 text-sm text-[#f5f0e6] outline-none focus:border-[#d7ae61]"
                      />
                      {formErrors.phone && <p className="mt-1 text-xs text-rose-400">{formErrors.phone}</p>}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="guest-count" className="block text-xs font-semibold text-[#f5f0e6]/80">Number of Guests</label>
                      <input
                        id="guest-count"
                        type="number"
                        min={1}
                        max={30}
                        value={form.guests}
                        onChange={(e) => setForm((p) => ({ ...p, guests: e.target.value }))}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#f5f0e6]/15 bg-[#0e0c09] px-3.5 text-sm text-[#f5f0e6] outline-none focus:border-[#d7ae61]"
                      />
                      {formErrors.guests && <p className="mt-1 text-xs text-rose-400">{formErrors.guests}</p>}
                    </div>
                    <div>
                      <label htmlFor="guest-time" className="block text-xs font-semibold text-[#f5f0e6]/80">Preferred Time</label>
                      <select
                        id="guest-time"
                        value={form.timeSlot}
                        onChange={(e) => setForm((p) => ({ ...p, timeSlot: e.target.value }))}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#f5f0e6]/15 bg-[#0e0c09] px-3.5 text-sm text-[#f5f0e6] outline-none focus:border-[#d7ae61]"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="guest-notes" className="block text-xs font-semibold text-[#f5f0e6]/80">Occasion or Seating Preference (Optional)</label>
                    <input
                      id="guest-notes"
                      type="text"
                      value={form.notes}
                      onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                      placeholder="E.g. Birthday dinner, high chair needed..."
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#f5f0e6]/15 bg-[#0e0c09] px-3.5 text-sm text-[#f5f0e6] outline-none focus:border-[#d7ae61]"
                    />
                  </div>

                  <button type="submit" className="min-h-[46px] rounded-lg bg-[#d7ae61] px-6 py-3 text-sm font-semibold text-[#0b0a08] hover:bg-[#e8c682]">
                    Prepare Table Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#d7ae61]/20 bg-[#080705] px-5 py-12 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <p className="font-serif text-2xl font-bold text-[#d7ae61]">{RESTAURANT_INFO.name}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.24em] text-[#f5f0e6]/45">Multi-Cuisine Family Restaurant</p>
            <p className="mt-4 text-sm text-[#f5f0e6]/70">{RESTAURANT_INFO.tagline}</p>
            <p className="mt-1 text-sm text-[#f5f0e6]/55">Delicious moments shared with family.</p>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#d7ae61]">Contact</h3>
            <p className="mt-3 text-sm leading-7 text-[#f5f0e6]/65">
              {RESTAURANT_INFO.addressLines.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </p>
            <a href={`tel:${RESTAURANT_INFO.phoneNumber}`} className="mt-3 inline-block text-sm font-semibold text-[#d7ae61]">
              {RESTAURANT_INFO.displayPhone}
            </a>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#d7ae61]">Navigation</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#f5f0e6]/65">
              <li><a href="#home" className="hover:text-[#d7ae61]">Home</a></li>
              <li><a href="#specialties" className="hover:text-[#d7ae61]">House Specialties</a></li>
              <li><a href="#menu" className="hover:text-[#d7ae61]">Full Menu</a></li>
              <li><a href={RESTAURANT_INFO.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#d7ae61]">Google Maps Directions →</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-[#f5f0e6]/10 pt-6 text-center text-xs text-[#f5f0e6]/40">
          © 2026 {RESTAURANT_INFO.fullName}. All rights reserved.
        </div>
      </footer>

      {/* FLOATING TRAY BUTTON */}
      {totalTrayCount > 0 && scrolledPastHero && !isTrayOpen && (
        <div className="fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6">
          <button
            type="button"
            onClick={() => setIsTrayOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border border-[#f5f0e6]/15 bg-[#d7ae61] px-4 py-2 text-sm font-semibold text-[#0b0a08] shadow-xl hover:bg-[#e8c682]"
          >
            <span>View Order Tray</span>
            <span className="rounded bg-[#0b0a08]/15 px-2 py-0.5 text-xs font-bold tabular-nums">{totalTrayCount}</span>
          </button>
        </div>
      )}

      {/* ORDER TRAY DRAWER */}
      {isTrayOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#d7ae61]/25 bg-[#12100c] text-[#f5f0e6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#f5f0e6]/10 px-6 py-4">
              <h2 className="font-serif text-2xl font-bold">
                Your Order Tray <span className="text-sm text-[#d7ae61]">({totalTrayCount})</span>
              </h2>
              <button
                type="button"
                onClick={() => setIsTrayOpen(false)}
                aria-label="Close order tray"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#f5f0e6]/15"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tray.length === 0 ? (
                <div className="py-16 text-center">
                  <h3 className="font-serif text-2xl font-bold">Your order tray is empty</h3>
                  <p className="mt-2 text-sm text-[#f5f0e6]/60">Add dishes from the menu to send via WhatsApp or call the restaurant.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "dine-in", label: "Dine-In" },
                        { id: "takeaway", label: "Takeaway" },
                        { id: "delivery-call", label: "Call Order" },
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setDiningMode(mode.id)}
                        className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
                          diningMode === mode.id ? "border-[#d7ae61] bg-[#d7ae61] text-[#0b0a08]" : "border-[#f5f0e6]/15 bg-[#181510] text-[#f5f0e6]/75"
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <ul className="divide-y divide-[#f5f0e6]/10 rounded-xl border border-[#f5f0e6]/10 bg-[#181510] px-4">
                    {tray.map((item) => {
                      const label = item.variant
                        ? item.variant === "Fried Rice" || item.variant === "Noodles"
                          ? `${item.name} ${item.variant}`
                          : `${item.name} (${item.variant})`
                        : item.name;
                      return (
                        <li key={item.key} className="flex items-center justify-between gap-3 py-3.5">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <DietaryMark type={item.dietary} />
                              <p className="truncate text-sm font-medium">{label}</p>
                            </div>
                            <p className="mt-0.5 pl-5 text-xs text-[#f5f0e6]/50">{item.categoryName}</p>
                          </div>
                          <div className="inline-flex items-center rounded-md border border-[#d7ae61]/45 bg-[#12100c]">
                            <button type="button" onClick={() => updateQty(item.key, -1)} className="h-8 w-8 font-bold">−</button>
                            <span className="min-w-[26px] text-center text-xs font-bold tabular-nums text-[#d7ae61]">{item.quantity}</span>
                            <button type="button" onClick={() => updateQty(item.key, 1)} className="h-8 w-8 font-bold">+</button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div>
                    <label htmlFor="order-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#d7ae61]">
                      Kitchen & Spice Notes (Optional)
                    </label>
                    <textarea
                      id="order-notes"
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="E.g. Medium spice, extra raita, less oil..."
                      className="mt-2 w-full rounded-lg border border-[#f5f0e6]/15 bg-[#181510] px-3.5 py-2.5 text-sm text-[#f5f0e6] outline-none focus:border-[#d7ae61]"
                    />
                  </div>
                </div>
              )}
            </div>

            {tray.length > 0 && (
              <div className="space-y-2.5 border-t border-[#f5f0e6]/10 bg-[#0e0c09] px-6 py-4">
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#d7ae61] px-4 py-2.5 text-sm font-semibold text-[#0b0a08] hover:bg-[#e8c682]"
                >
                  Send Order on WhatsApp
                </a>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="min-h-[42px] rounded-lg border border-[#d7ae61]/40 bg-[#181510] px-3 py-2 text-xs font-semibold text-[#e5c681]"
                  >
                    {copied ? "✓ Copied" : "Copy Order List"}
                  </button>
                  <a
                    href={`tel:${RESTAURANT_INFO.phoneNumber}`}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#f5f0e6]/20 bg-[#181510] px-3 py-2 text-xs font-semibold text-[#f5f0e6]"
                  >
                    ☎ Call Restaurant
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}