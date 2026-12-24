import type {
  ListingCondition,
  ListingStatus,
} from "@/components/marketplace/status-badges"

export type MockCategory = {
  slug: string
  name: string
  description: string
  count: number
  image: string
}

export type MockSeller = {
  id: string
  name: string
  location: string
  rating: number
  reviewsCount: number
  verified: boolean
  memberSince: string
  responseTime: string
  completedSales: number
}

export type MockListing = {
  id: string
  slug: string
  title: string
  description: string
  price: number
  originalPrice?: number
  currency: "BDT"
  categorySlug: string
  categoryName: string
  condition: ListingCondition
  status: ListingStatus
  location: string
  neighborhood: string
  images: string[]
  featured?: boolean
  postedLabel: string
  views: number
  specs: { label: string; value: string }[]
  seller: MockSeller
}

export type MockTestimonial = {
  id: string
  name: string
  role: string
  location: string
  rating: number
  quote: string
}

export const MOCK_CATEGORIES: MockCategory[] = [
  {
    slug: "laptops",
    name: "Laptops & Tech",
    description: "MacBooks, ThinkPads, monitors, and desk accessories.",
    count: 142,
    image:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "phones",
    name: "Phones & Tablets",
    description: "Unlocked smartphones, iPads, and smartwatches.",
    count: 218,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "cameras",
    name: "Cameras & Optics",
    description: "Mirrorless bodies, vintage lenses, and tripods.",
    count: 64,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "audio",
    name: "Audio & Sound",
    description: "Noise-canceling headphones, speakers, and mics.",
    count: 91,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "furniture",
    name: "Home & Furniture",
    description: "Solid wood chairs, study desks, lamps, and decor.",
    count: 117,
    image:
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "fashion",
    name: "Bags & Fashion",
    description: "Leather totes, watches, jackets, and curated finds.",
    count: 184,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "bikes",
    name: "Bikes & Mobility",
    description: "City commuters, mountain bikes, and cycling gear.",
    count: 53,
    image:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "gaming",
    name: "Gaming & Consoles",
    description: "Handhelds, consoles, controllers, and PC gear.",
    count: 79,
    image:
      "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80",
  },
]

export const MOCK_LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
]

export const MOCK_LISTINGS: MockListing[] = [
  {
    id: "lst-1",
    slug: "macbook-air-13-m2-16gb-silver",
    title: "MacBook Air 13\" M2 (16GB / 512GB) — Silver",
    description:
      "Single-owner silver MacBook Air bought for design studies last year. Battery health sits at 96% with 74 cycles. Includes original MagSafe 3 cable, 35W dual USB-C adapter, and box. Screen is spotless with zero dead pixels.",
    price: 92000,
    originalPrice: 138000,
    currency: "BDT",
    categorySlug: "laptops",
    categoryName: "Laptops & Tech",
    condition: "like-new",
    status: "active",
    location: "Dhaka",
    neighborhood: "Dhanmondi 27",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    postedLabel: "2h ago",
    views: 642,
    specs: [
      { label: "Chip", value: "Apple M2 (8-core CPU)" },
      { label: "Memory", value: "16 GB Unified" },
      { label: "Storage", value: "512 GB SSD" },
      { label: "Battery Health", value: "96% · 74 cycles" },
    ],
    seller: {
      id: "sel-farhan",
      name: "Farhan Rahman",
      location: "Dhanmondi, Dhaka",
      rating: 4.9,
      reviewsCount: 38,
      verified: true,
      memberSince: "2023",
      responseTime: "~12 mins",
      completedSales: 29,
    },
  },
  {
    id: "lst-2",
    slug: "fujifilm-xt30-ii-35mm-lens",
    title: "Fujifilm X-T30 II Mirrorless + 35mm f/2 Lens",
    description:
      "Classic silver-and-black APS-C mirrorless kit ideal for street and travel photography. Shutter count is only 4,200. Comes with two original batteries, wrist strap, hood, and protective UV filter mounted from day one.",
    price: 78500,
    originalPrice: 120000,
    currency: "BDT",
    categorySlug: "cameras",
    categoryName: "Cameras & Optics",
    condition: "refurbished",
    status: "active",
    location: "Dhaka",
    neighborhood: "Banani Road 11",
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    postedLabel: "5h ago",
    views: 518,
    specs: [
      { label: "Sensor", value: "26.1 MP X-Trans CMOS 4" },
      { label: "Lens", value: "35mm f/2 WR included" },
      { label: "Shutter Count", value: "4,200" },
      { label: "Extras", value: "2 batteries, strap, hood" },
    ],
    seller: {
      id: "sel-nadia",
      name: "Nadia Karim",
      location: "Banani, Dhaka",
      rating: 5.0,
      reviewsCount: 24,
      verified: true,
      memberSince: "2022",
      responseTime: "~18 mins",
      completedSales: 19,
    },
  },
  {
    id: "lst-3",
    slug: "iphone-15-pro-titanium-256gb",
    title: "iPhone 15 Pro (256GB) — Natural Titanium",
    description:
      "Factory unlocked Natural Titanium unit with 91% battery health. Always protected with a slim case and tempered glass. Zero repairs; Face ID, speakers, and triple cameras perform like new.",
    price: 76000,
    originalPrice: 118000,
    currency: "BDT",
    categorySlug: "phones",
    categoryName: "Phones & Tablets",
    condition: "like-new",
    status: "active",
    location: "Dhaka",
    neighborhood: "Gulshan 1",
    images: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    postedLabel: "1d ago",
    views: 1120,
    specs: [
      { label: "Storage", value: "256 GB" },
      { label: "Battery Health", value: "91%" },
      { label: "Carrier", value: "Factory Unlocked" },
      { label: "Accessories", value: "Box + USB-C cable" },
    ],
    seller: {
      id: "sel-sadia",
      name: "Sadia Islam",
      location: "Gulshan, Dhaka",
      rating: 4.9,
      reviewsCount: 41,
      verified: true,
      memberSince: "2022",
      responseTime: "~10 mins",
      completedSales: 35,
    },
  },
  {
    id: "lst-4",
    slug: "sony-wh-1000xm5-wireless-headphones",
    title: "Sony WH-1000XM5 Wireless ANC Headphones",
    description:
      "Lightly used for flights and remote work calls. Ear cushions are freshly cleaned with zero wear. Outstanding adaptive noise canceling and 30-hour battery life. Includes original carrying case and cables.",
    price: 24500,
    originalPrice: 42000,
    currency: "BDT",
    categorySlug: "audio",
    categoryName: "Audio & Sound",
    condition: "used",
    status: "active",
    location: "Chattogram",
    neighborhood: "GEC Circle",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    postedLabel: "1d ago",
    views: 406,
    specs: [
      { label: "Noise Canceling", value: "Dual-chip Adaptive ANC" },
      { label: "Battery Life", value: "Up to 30 hours" },
      { label: "Bluetooth", value: "5.2 Multipoint" },
      { label: "Includes", value: "Hard case + 3.5mm cable" },
    ],
    seller: {
      id: "sel-tanvir",
      name: "Tanvir Ahmed",
      location: "GEC, Chattogram",
      rating: 4.8,
      reviewsCount: 16,
      verified: true,
      memberSince: "2024",
      responseTime: "~25 mins",
      completedSales: 14,
    },
  },
  {
    id: "lst-5",
    slug: "mid-century-walnut-accent-chair",
    title: "Mid-Century Solid Walnut Accent Chair",
    description:
      "Warm solid walnut frame paired with removable oatmeal linen cushions. Kept in a smoke-free reading corner. Joints are rock solid and wood grain has a smooth satin finish. Pickup preferred from ground floor.",
    price: 18500,
    originalPrice: 32000,
    currency: "BDT",
    categorySlug: "furniture",
    categoryName: "Home & Furniture",
    condition: "used",
    status: "active",
    location: "Dhaka",
    neighborhood: "Uttara Sector 7",
    images: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80",
    ],
    postedLabel: "2d ago",
    views: 289,
    specs: [
      { label: "Frame", value: "Solid walnut wood" },
      { label: "Cushion", value: "Removable oatmeal linen" },
      { label: "Dimensions", value: "74 × 78 × 81 cm" },
      { label: "Delivery", value: "Pickup or local van" },
    ],
    seller: {
      id: "sel-maya",
      name: "Maya Chowdhury",
      location: "Uttara, Dhaka",
      rating: 4.9,
      reviewsCount: 22,
      verified: true,
      memberSince: "2023",
      responseTime: "~20 mins",
      completedSales: 17,
    },
  },
  {
    id: "lst-6",
    slug: "cognac-leather-weekender-tote",
    title: "Full-Grain Cognac Leather Weekender Tote",
    description:
      "Hand-stitched vegetable-tanned leather crossbody tote fitting up to a 15-inch laptop, notebook, and daily essentials. Brushed brass zippers and clean cotton canvas interior developing a rich patina.",
    price: 8900,
    originalPrice: 16500,
    currency: "BDT",
    categorySlug: "fashion",
    categoryName: "Bags & Fashion",
    condition: "like-new",
    status: "active",
    location: "Sylhet",
    neighborhood: "Zindabazar",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=80",
    ],
    postedLabel: "3d ago",
    views: 215,
    specs: [
      { label: "Material", value: "Full-grain leather" },
      { label: "Fits", value: "Up to 15\" laptop" },
      { label: "Hardware", value: "Brushed brass" },
      { label: "Strap", value: "Detachable crossbody" },
    ],
    seller: {
      id: "sel-anika",
      name: "Anika Tasnim",
      location: "Zindabazar, Sylhet",
      rating: 4.8,
      reviewsCount: 19,
      verified: true,
      memberSince: "2024",
      responseTime: "~30 mins",
      completedSales: 16,
    },
  },
  {
    id: "lst-7",
    slug: "7-speed-urban-commuter-bicycle",
    title: "7-Speed Urban Commuter Bicycle (54cm Frame)",
    description:
      "Lightweight city commuter with Shimano 7-speed gears, full fenders, and comfortable saddle. Freshly tuned up with new brake pads and puncture-resistant tires — ideal for university or office rides.",
    price: 22500,
    originalPrice: 39000,
    currency: "BDT",
    categorySlug: "bikes",
    categoryName: "Bikes & Mobility",
    condition: "used",
    status: "active",
    location: "Rajshahi",
    neighborhood: "Shaheb Bazar",
    images: [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=80",
    ],
    postedLabel: "4d ago",
    views: 334,
    specs: [
      { label: "Frame Size", value: "54 cm (5'6\" – 5'11\")" },
      { label: "Drivetrain", value: "Shimano 7-speed" },
      { label: "Tires", value: "700×35c puncture guard" },
      { label: "Last Service", value: "Dec 2026" },
    ],
    seller: {
      id: "sel-rafi",
      name: "Rafiul Hasan",
      location: "Shaheb Bazar, Rajshahi",
      rating: 4.9,
      reviewsCount: 14,
      verified: true,
      memberSince: "2023",
      responseTime: "~15 mins",
      completedSales: 11,
    },
  },
  {
    id: "lst-8",
    slug: "playstation-5-disc-edition-bundle",
    title: "PlayStation 5 Disc Edition + 2 DualSense Controllers",
    description:
      "Clean, quiet PS5 Disc Edition used occasionally on weekends. Includes two DualSense controllers (zero stick drift), HDMI 2.1 cable, power cord, vertical stand, and original retail box.",
    price: 54000,
    originalPrice: 78000,
    currency: "BDT",
    categorySlug: "gaming",
    categoryName: "Gaming & Consoles",
    condition: "new",
    status: "active",
    location: "Khulna",
    neighborhood: "Sonadanga",
    images: [
      "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1200&q=80",
    ],
    postedLabel: "4d ago",
    views: 726,
    specs: [
      { label: "Edition", value: "Disc (825 GB SSD)" },
      { label: "Controllers", value: "2× DualSense (tested)" },
      { label: "Output", value: "4K 120Hz HDMI 2.1" },
      { label: "Condition", value: "Like-new in box" },
    ],
    seller: {
      id: "sel-zayed",
      name: "Zayed Hossain",
      location: "Sonadanga, Khulna",
      rating: 4.9,
      reviewsCount: 28,
      verified: true,
      memberSince: "2022",
      responseTime: "~8 mins",
      completedSales: 23,
    },
  },
]

export const MOCK_TESTIMONIALS: MockTestimonial[] = [
  {
    id: "t-1",
    name: "Arifur Rahman",
    role: "Verified Buyer",
    location: "Dhanmondi, Dhaka",
    rating: 5,
    quote:
      "Picked up a near-mint M2 MacBook Air for ৳46,000 less than retail. Every detail matched the photos and the seller approval badge gave me real peace of mind.",
  },
  {
    id: "t-2",
    name: "Nadia Karim",
    role: "Approved Seller",
    location: "Banani, Dhaka",
    rating: 5,
    quote:
      "Listing my old mirrorless kit took under two minutes. The review system and clear buyer communication helped me sell faster than any Facebook group.",
  },
  {
    id: "t-3",
    name: "Tanvir Hossain",
    role: "Community Member",
    location: "GEC, Chattogram",
    rating: 5,
    quote:
      "Clean design, zero spammy ads, and honest pricing. AmerBazar genuinely feels like the trustworthy local marketplace Bangladesh has been waiting for.",
  },
]

export function formatBdt(amount: number) {
  return `৳${Math.round(amount).toLocaleString("en-US")}`
}
