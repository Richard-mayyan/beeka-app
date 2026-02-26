export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  image: string;
  isPopular?: boolean;
  address: string;
  categories: string[];
  isOpen: boolean;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isPopular?: boolean;
}

export interface Livreur {
  id: string;
  name: string;
  rating: number;
  photo: string;
  eta: string;
  phone: string;
  vehicle: string;
  plate: string;
}

export interface Order {
  id: string;
  restaurantName: string;
  restaurantId: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  status: "confirmed" | "preparing" | "delivering" | "delivered" | "pending";
  date: string;
  address: string;
  livreur?: Livreur;
}

export const RESTAURANTS: Restaurant[] = [
  {
    id: "r1",
    name: "Chez Fatou",
    cuisine: "Africaine traditionnelle",
    rating: 4.8,
    reviewCount: 342,
    deliveryTime: "25-35 min",
    deliveryFee: 500,
    minOrder: 2000,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80",
    isPopular: true,
    address: "Secteur 15, Ouagadougou",
    categories: ["Populaires", "Viandes", "Riz", "Boissons"],
    isOpen: true,
  },
  {
    id: "r2",
    name: "Maquis du Coin",
    cuisine: "Grillades & Braisés",
    rating: 4.6,
    reviewCount: 218,
    deliveryTime: "20-30 min",
    deliveryFee: 500,
    minOrder: 1500,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80",
    isPopular: true,
    address: "Gounghin, Ouagadougou",
    categories: ["Populaires", "Viandes", "Boissons"],
    isOpen: true,
  },
  {
    id: "r3",
    name: "Pizza Wend-Kuni",
    cuisine: "Pizza & Fast Food",
    rating: 4.4,
    reviewCount: 156,
    deliveryTime: "30-45 min",
    deliveryFee: 1000,
    minOrder: 3000,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80",
    isPopular: false,
    address: "Zone du Bois, Ouagadougou",
    categories: ["Populaires", "Pizzas", "Desserts", "Boissons"],
    isOpen: true,
  },
  {
    id: "r4",
    name: "La Terrasse Pissy",
    cuisine: "Cuisine du monde",
    rating: 4.7,
    reviewCount: 289,
    deliveryTime: "35-50 min",
    deliveryFee: 750,
    minOrder: 2500,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=80",
    isPopular: true,
    address: "Pissy, Ouagadougou",
    categories: ["Populaires", "Viandes", "Poissons", "Desserts", "Boissons"],
    isOpen: true,
  },
  {
    id: "r5",
    name: "Snack Tampouy",
    cuisine: "Sandwichs & Snacks",
    rating: 4.2,
    reviewCount: 94,
    deliveryTime: "15-25 min",
    deliveryFee: 300,
    minOrder: 1000,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80",
    isPopular: false,
    address: "Tampouy, Ouagadougou",
    categories: ["Populaires", "Sandwichs", "Boissons"],
    isOpen: false,
  },
  {
    id: "r6",
    name: "Chez Aminata",
    cuisine: "Plats locaux",
    rating: 4.9,
    reviewCount: 407,
    deliveryTime: "20-30 min",
    deliveryFee: 500,
    minOrder: 1500,
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80",
    isPopular: true,
    address: "Secteur 30, Ouagadougou",
    categories: ["Populaires", "Riz", "Sauces", "Boissons"],
    isOpen: true,
  },
  {
    id: "r7",
    name: "Boulangerie Aziz",
    cuisine: "Boulangerie & Pâtisserie",
    rating: 4.5,
    reviewCount: 132,
    deliveryTime: "20-30 min",
    deliveryFee: 300,
    minOrder: 1000,
    image: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=400&q=80",
    isPopular: false,
    address: "Koulouba, Ouagadougou",
    categories: ["Populaires", "Pains", "Gâteaux", "Boissons"],
    isOpen: true,
  },
  {
    id: "r8",
    name: "Grillade Zaka",
    cuisine: "Viandes grillées",
    rating: 4.6,
    reviewCount: 201,
    deliveryTime: "25-40 min",
    deliveryFee: 500,
    minOrder: 2000,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80",
    isPopular: true,
    address: "Zaka, Ouagadougou",
    categories: ["Populaires", "Viandes", "Salades", "Boissons"],
    isOpen: true,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "m1",
    restaurantId: "r1",
    name: "Riz sauce arachide",
    description: "Riz blanc avec sauce arachide maison, légumes frais et viande de bœuf",
    price: 2500,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80",
    category: "Riz",
    isPopular: true,
  },
  {
    id: "m2",
    restaurantId: "r1",
    name: "Tô au gombo",
    description: "Plat traditionnel burkinabè à base de farine de maïs, sauce gombo et viande",
    price: 1500,
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&q=80",
    category: "Populaires",
    isPopular: true,
  },
  {
    id: "m3",
    restaurantId: "r1",
    name: "Poulet braisé entier",
    description: "Poulet entier braisé au charbon, mariné aux épices locales, servi avec attiéké",
    price: 6500,
    image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c4?w=300&q=80",
    category: "Viandes",
    isPopular: true,
  },
  {
    id: "m4",
    restaurantId: "r1",
    name: "Jus de tamarin",
    description: "Jus naturel de tamarin frais, légèrement sucré",
    price: 500,
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=300&q=80",
    category: "Boissons",
  },
  {
    id: "m5",
    restaurantId: "r1",
    name: "Soupe de poisson",
    description: "Soupe traditionnelle au poisson frais, tomates et épices du terroir",
    price: 2000,
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=300&q=80",
    category: "Populaires",
  },
  {
    id: "m6",
    restaurantId: "r2",
    name: "Brochettes de bœuf",
    description: "Brochettes de bœuf marinées, grillées au charbon, servies avec oignons",
    price: 3000,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300&q=80",
    category: "Viandes",
    isPopular: true,
  },
  {
    id: "m7",
    restaurantId: "r2",
    name: "Poulet demi braisé",
    description: "Demi poulet braisé, mariné aux épices, avec sauce pimentée",
    price: 4000,
    image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c4?w=300&q=80",
    category: "Populaires",
    isPopular: true,
  },
  {
    id: "m8",
    restaurantId: "r2",
    name: "Bière locale",
    description: "Bière Brakina fraîche 33cl",
    price: 800,
    image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=300&q=80",
    category: "Boissons",
  },
  {
    id: "m9",
    restaurantId: "r3",
    name: "Pizza Margherita",
    description: "Sauce tomate, mozzarella fondante, basilic frais",
    price: 5500,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300&q=80",
    category: "Pizzas",
    isPopular: true,
  },
  {
    id: "m10",
    restaurantId: "r3",
    name: "Pizza Chicken BBQ",
    description: "Poulet grillé, sauce barbecue, oignons caramélisés, fromage",
    price: 6500,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&q=80",
    category: "Populaires",
    isPopular: true,
  },
  {
    id: "m11",
    restaurantId: "r4",
    name: "Attiéké poisson",
    description: "Semoule de manioc avec poisson braisé et sauce tomate",
    price: 3500,
    image: "https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?w=300&q=80",
    category: "Poissons",
    isPopular: true,
  },
  {
    id: "m12",
    restaurantId: "r6",
    name: "Riz sauce tomate",
    description: "Riz parfumé, sauce tomate maison avec légumes et morceaux de viande",
    price: 2000,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&q=80",
    category: "Riz",
    isPopular: true,
  },
  {
    id: "m13",
    restaurantId: "r6",
    name: "Dégué",
    description: "Dessert traditionnel au mil fermenté et lait, très rafraîchissant",
    price: 500,
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=300&q=80",
    category: "Populaires",
  },
  {
    id: "m14",
    restaurantId: "r8",
    name: "Côtelettes d'agneau",
    description: "Côtelettes d'agneau grillées, marinées aux herbes et épices locales",
    price: 7500,
    image: "https://images.unsplash.com/photo-1599921841143-819065a55cc5?w=300&q=80",
    category: "Viandes",
    isPopular: true,
  },
];

export const LIVREURS: Livreur[] = [
  {
    id: "l1",
    name: "Moussa Diallo",
    rating: 4.9,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
    eta: "12 min",
    phone: "+226 70 12 34 56",
    vehicle: "Moto",
    plate: "BF-1234-A",
  },
  {
    id: "l2",
    name: "Abdoul Sawadogo",
    rating: 4.7,
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&q=80",
    eta: "8 min",
    phone: "+226 76 98 76 54",
    vehicle: "Moto",
    plate: "BF-5678-B",
  },
  {
    id: "l3",
    name: "Rasmané Ouédraogo",
    rating: 4.8,
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
    eta: "15 min",
    phone: "+226 65 43 21 09",
    vehicle: "Vélo",
    plate: "BF-9012-C",
  },
  {
    id: "l4",
    name: "Fatimata Kaboré",
    rating: 4.9,
    photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
    eta: "10 min",
    phone: "+226 71 22 33 44",
    vehicle: "Moto",
    plate: "BF-3456-D",
  },
];

export const NEIGHBORHOODS = [
  "Secteur 15",
  "Gounghin",
  "Pissy",
  "Tampouy",
  "Zone du Bois",
  "Secteur 30",
  "Koulouba",
  "Zaka",
  "Bilbalogho",
  "Patte d'Oie",
];

export const MOCK_ORDERS: Order[] = [
  {
    id: "o1",
    restaurantName: "Chez Fatou",
    restaurantId: "r1",
    items: [
      { name: "Riz sauce arachide", quantity: 2, price: 2500 },
      { name: "Jus de tamarin", quantity: 2, price: 500 },
    ],
    total: 7000,
    status: "preparing",
    date: "Aujourd'hui, 14:32",
    address: "Secteur 30, Ouagadougou",
    livreur: LIVREURS[0],
  },
  {
    id: "o2",
    restaurantName: "Maquis du Coin",
    restaurantId: "r2",
    items: [
      { name: "Brochettes de bœuf", quantity: 2, price: 3000 },
      { name: "Bière locale", quantity: 1, price: 800 },
    ],
    total: 7300,
    status: "delivered",
    date: "Hier, 19:15",
    address: "Pissy, Ouagadougou",
  },
  {
    id: "o3",
    restaurantName: "Pizza Wend-Kuni",
    restaurantId: "r3",
    items: [{ name: "Pizza Chicken BBQ", quantity: 1, price: 6500 }],
    total: 7500,
    status: "delivered",
    date: "22 Feb, 20:45",
    address: "Tampouy, Ouagadougou",
  },
];

export const formatFCFA = (amount: number): string => {
  return amount.toLocaleString("fr-FR") + " FCFA";
};

export const getMenuForRestaurant = (restaurantId: string): MenuItem[] => {
  return MENU_ITEMS.filter((item) => item.restaurantId === restaurantId);
};

export const getRestaurantById = (id: string): Restaurant | undefined => {
  return RESTAURANTS.find((r) => r.id === id);
};
