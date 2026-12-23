import type { ServicePricingState } from "../types/calculator";
import { SAMPLE_SERVICE_STATE } from "./sampleServiceData";

export interface IndustryTemplate {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  state: ServicePricingState;
}

export const INDUSTRY_TEMPLATES: IndustryTemplate[] = [
  {
    id: "coffee-cart",
    name: "RND Coffee Cart",
    tagline: "Mobile espresso bar & event packages",
    badge: "Events & F&B",
    state: SAMPLE_SERVICE_STATE,
  },
  {
    id: "web-studio",
    name: "Freelance Web Studio",
    tagline: "Landing pages, web apps & monthly retainers",
    badge: "Tech & Design",
    state: {
      profile: {
        businessName: "Studio Pixel & Code",
        ownerMonthlyPay: 65000,
        defaultProfitPercent: 30,
        taxOrBufferPercent: 10,
        workingDaysPerMonth: 20,
      },
      costLibrary: [
        { id: "w-dev", name: "Senior dev hours", category: "Labor", unitLabel: "hour", unitCost: 900 },
        { id: "w-design", name: "UI/UX design hours", category: "Labor", unitLabel: "hour", unitCost: 750 },
        { id: "w-assets", name: "Fonts, icons & stock assets", category: "Assets", unitLabel: "project", unitCost: 1500 },
        { id: "w-qa", name: "QA & deployment setup", category: "Ops", unitLabel: "project", unitCost: 2000 },
      ],
      services: [
        {
          id: "svc-landing",
          name: "High-converting Landing Page",
          category: "Websites",
          chargedPer: "project",
          bookingsPerMonth: 3,
          maxBookingsPerDay: 1,
          bookAsGroup: false,
          pricedPerDay: false,
          pricingMode: "custom",
          targetProfitPercent: 35,
          customPrice: 38000,
          costLines: [
            { id: "wl-1", costItemId: "w-design", qty: 8, multiplier: 1 },
            { id: "wl-2", costItemId: "w-dev", qty: 14, multiplier: 1 },
            { id: "wl-3", costItemId: "w-assets", qty: 1, multiplier: 1 },
          ],
        },
        {
          id: "svc-webapp",
          name: "Full-Stack MVP Web App",
          category: "Web Apps",
          chargedPer: "project",
          bookingsPerMonth: 1,
          maxBookingsPerDay: 1,
          bookAsGroup: false,
          pricedPerDay: false,
          pricingMode: "break_even_plus",
          targetProfitPercent: 35,
          customPrice: 120000,
          costLines: [
            { id: "wa-1", costItemId: "w-design", qty: 18, multiplier: 1 },
            { id: "wa-2", costItemId: "w-dev", qty: 50, multiplier: 1 },
            { id: "wa-3", costItemId: "w-qa", qty: 1, multiplier: 1 },
          ],
        },
      ],
      monthlyBills: [
        { id: "wb-1", name: "Figma, GitHub & cloud tools", category: "Software", amount: 3200 },
        { id: "wb-2", name: "Fiber internet & workspace", category: "Utilities", amount: 4500 },
        { id: "wb-3", name: "Laptop & gear amortization", category: "Equipment", amount: 3500 },
      ],
    },
  },
  {
    id: "photo-studio",
    name: "Lens & Light Photo",
    tagline: "Portraits, brand shoots & wedding coverage",
    badge: "Creative",
    state: {
      profile: {
        businessName: "Lens & Light Studio",
        ownerMonthlyPay: 45000,
        defaultProfitPercent: 30,
        taxOrBufferPercent: 5,
        workingDaysPerMonth: 18,
      },
      costLibrary: [
        { id: "p-2nd", name: "Second shooter / assistant", category: "Labor", unitLabel: "hour", unitCost: 450 },
        { id: "p-edit", name: "Photo retouching & culling", category: "Post", unitLabel: "hour", unitCost: 350 },
        { id: "p-print", name: "Archival album & USB box", category: "Prints", unitLabel: "set", unitCost: 3200 },
        { id: "p-travel", name: "Location transport & parking", category: "Logistics", unitLabel: "event", unitCost: 1200 },
      ],
      services: [
        {
          id: "svc-portrait",
          name: "Brand & Portrait Session (2 hrs)",
          category: "Sessions",
          chargedPer: "session",
          bookingsPerMonth: 6,
          maxBookingsPerDay: 2,
          bookAsGroup: false,
          pricedPerDay: false,
          pricingMode: "custom",
          targetProfitPercent: 25,
          customPrice: 12500,
          costLines: [
            { id: "pl-1", costItemId: "p-edit", qty: 4, multiplier: 1 },
            { id: "pl-2", costItemId: "p-travel", qty: 1, multiplier: 1 },
          ],
        },
        {
          id: "svc-wedding",
          name: "Full-Day Wedding Coverage (10 hrs)",
          category: "Weddings",
          chargedPer: "event",
          bookingsPerMonth: 2,
          maxBookingsPerDay: 1,
          bookAsGroup: true,
          pricedPerDay: true,
          pricingMode: "custom",
          targetProfitPercent: 35,
          customPrice: 55000,
          costLines: [
            { id: "pw-1", costItemId: "p-2nd", qty: 1, multiplier: 10 },
            { id: "pw-2", costItemId: "p-edit", qty: 16, multiplier: 1 },
            { id: "pw-3", costItemId: "p-print", qty: 1, multiplier: 1 },
            { id: "pw-4", costItemId: "p-travel", qty: 1, multiplier: 1 },
          ],
        },
      ],
      monthlyBills: [
        { id: "pb-1", name: "Adobe Creative Cloud & gallery hosting", category: "Software", amount: 2400 },
        { id: "pb-2", name: "Camera gear insurance & maintenance", category: "Equipment", amount: 3000 },
        { id: "pb-3", name: "Instagram & portfolio ads", category: "Marketing", amount: 4000 },
      ],
    },
  },
  {
    id: "home-bakery",
    name: "Butter & Crumb Bakery",
    tagline: "Custom cakes & event dessert tables",
    badge: "Food & Catering",
    state: {
      profile: {
        businessName: "Butter & Crumb Bakery",
        ownerMonthlyPay: 28000,
        defaultProfitPercent: 30,
        taxOrBufferPercent: 0,
        workingDaysPerMonth: 22,
      },
      costLibrary: [
        { id: "b-ing", name: "Butter, flour, eggs & chocolate", category: "Ingredients", unitLabel: "batch", unitCost: 480 },
        { id: "b-box", name: "Cake board, box & ribbon", category: "Packaging", unitLabel: "set", unitCost: 140 },
        { id: "b-decor", name: "Fondant, toppers & fresh fruit", category: "Decor", unitLabel: "set", unitCost: 350 },
        { id: "b-helper", name: "Kitchen assistant", category: "Labor", unitLabel: "hour", unitCost: 180 },
      ],
      services: [
        {
          id: "svc-cake",
          name: "2-Tier Custom Celebration Cake",
          category: "Cakes",
          chargedPer: "unit",
          bookingsPerMonth: 12,
          maxBookingsPerDay: 2,
          bookAsGroup: false,
          pricedPerDay: false,
          pricingMode: "custom",
          targetProfitPercent: 30,
          customPrice: 4800,
          costLines: [
            { id: "bl-1", costItemId: "b-ing", qty: 2, multiplier: 1 },
            { id: "bl-2", costItemId: "b-box", qty: 1, multiplier: 1 },
            { id: "bl-3", costItemId: "b-decor", qty: 1, multiplier: 1 },
            { id: "bl-4", costItemId: "b-helper", qty: 2, multiplier: 1 },
          ],
        },
        {
          id: "svc-dessert",
          name: "Event Dessert Table (60 guests)",
          category: "Events",
          chargedPer: "event",
          bookingsPerMonth: 4,
          maxBookingsPerDay: 1,
          bookAsGroup: true,
          pricedPerDay: false,
          pricingMode: "break_even_plus",
          targetProfitPercent: 35,
          customPrice: 18000,
          costLines: [
            { id: "bd-1", costItemId: "b-ing", qty: 6, multiplier: 1 },
            { id: "bd-2", costItemId: "b-box", qty: 4, multiplier: 1 },
            { id: "bd-3", costItemId: "b-decor", qty: 3, multiplier: 1 },
            { id: "bd-4", costItemId: "b-helper", qty: 1, multiplier: 6 },
          ],
        },
      ],
      monthlyBills: [
        { id: "bb-1", name: "Electricity & oven gas", category: "Utilities", amount: 5200 },
        { id: "bb-2", name: "Mixer & oven upkeep", category: "Equipment", amount: 1500 },
        { id: "bb-3", name: "Delivery & promos", category: "Marketing", amount: 2500 },
      ],
    },
  },
];
