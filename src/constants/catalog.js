import {
  CookingPot,
  Dumbbell,
  Headphones,
  Laptop,
  Luggage,
  ShoppingBag,
} from 'lucide-react';

export const CATEGORIES = [
  'Desk & Work',
  'Home & Kitchen',
  'Travel & Carry',
  'Tech & Gadgets',
  'Fashion & Accessories',
  'Fitness & Outdoors',
];

export const CATALOG_CATEGORIES = [
  {
    name: 'Desk & Work',
    description: 'Cable kits, laptop sleeves and calmer workspaces.',
    Icon: Laptop,
  },
  {
    name: 'Home & Kitchen',
    description: 'Clever storage and everyday tools that work harder.',
    Icon: CookingPot,
  },
  {
    name: 'Travel & Carry',
    description: 'Bags and organisers built for the actual commute.',
    Icon: Luggage,
  },
  {
    name: 'Tech & Gadgets',
    description: 'Simple accessories with the missing features added.',
    Icon: Headphones,
  },
  {
    name: 'Fashion & Accessories',
    description: 'Classic pieces with practical, hidden upgrades.',
    Icon: ShoppingBag,
  },
  {
    name: 'Fitness & Outdoors',
    description: 'Gear that handles real use, not just the product photo.',
    Icon: Dumbbell,
  },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 49;

export const PRODUCT_STATUS_META = {
  pending: { label: 'In review', badge: 'bg-butter text-ink' },
  approved: { label: 'Live in shop', badge: 'bg-moss text-paper' },
  rejected: { label: 'Needs changes', badge: 'bg-berry/15 text-berry' },
};

export const ORDER_STATUS_META = {
  placed: {
    label: 'Placed',
    badge: 'bg-butter text-ink',
    text: 'Order received. The seller will pack it shortly.',
  },
  packed: {
    label: 'Packed',
    badge: 'bg-mist text-ink',
    text: 'Packed and getting ready to ship.',
  },
  shipped: {
    label: 'Shipped',
    badge: 'bg-moss text-paper',
    text: 'On its way to you.',
  },
  delivered: {
    label: 'Delivered',
    badge: 'bg-ink text-paper',
    text: 'Delivered. Enjoy the upgrade.',
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'bg-berry/15 text-berry',
    text: 'Cancelled. Stock has been returned to the seller.',
  },
};

export const ORDER_FLOW = ['placed', 'packed', 'shipped', 'delivered'];

export const NEXT_ORDER_ACTIONS = {
  placed: [
    { status: 'packed', label: 'Mark packed' },
    { status: 'cancelled', label: 'Cancel order', danger: true },
  ],
  packed: [
    { status: 'shipped', label: 'Mark shipped' },
    { status: 'cancelled', label: 'Cancel order', danger: true },
  ],
  shipped: [{ status: 'delivered', label: 'Mark delivered' }],
  delivered: [],
  cancelled: [],
};
