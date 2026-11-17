import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  ShoppingBag,
  Pill,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  TrendingDown,
  Tag,
  Percent,
  X,
  Plus,
  Minus,
  Trash2,
  Upload,
  FileText,
  Building2,
  Truck,
  ExternalLink,
  ChevronRight,
  Eye,
  GitCompare,
  Info,
  Check,
  ArrowRight,
  Heart,
  Share2
} from 'lucide-react';
import { Medicine, PharmacyOffering, CartItem } from '../../types/index.js';
import { Modal } from '../../components/ui/Modal.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';

// Master Demonstration Inventory of Verified Medicines in India
const MOCK_MEDICINES: Medicine[] = [
  {
    id: 'med-001',
    name: 'Augmentin 625 Duo Tablet',
    brand: 'GlaxoSmithKline Pharmaceuticals (GSK)',
    genericName: 'Amoxycillin + Clavulanic Acid',
    activeIngredient: 'Amoxicillin Trihydrate IP (500mg) + Potassium Clavulanate IP (125mg)',
    strength: '625 mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 10 tablets',
    mrp: 204.00,
    sellingPrice: 153.00,
    discountPercent: 25,
    savings: 51.00,
    pharmacyName: 'Apollo Pharmacy (Koramangala)',
    pharmacyId: 'pharma-01',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '2 hours ago',
    rating: 4.8,
    reviewsCount: 1420,
    popularityScore: 98,
    category: 'ANTIBIOTIC',
    manufacturer: 'GlaxoSmithKline Pharmaceuticals Ltd.',
    description: 'Broad-spectrum penicillin-class antibacterial medication used for respiratory, ENT, skin, and urinary tract infections.',
    safetyAdvice: {
      warnings: [
        'Complete the full course prescribed by your physician even if symptoms resolve.',
        'Take immediately with or after meals to prevent gastrointestinal intolerance.',
        'Inform doctor if you have history of penicillin allergy or infectious mononucleosis.'
      ],
      sideEffects: ['Mild diarrhea', 'Nausea', 'Vomiting', 'Skin rash (rare)'],
      dosageInstruction: 'Take 1 tablet twice daily after food for 5 to 7 days as directed by your physician.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 153.00,
        mrp: 204.00,
        discountPercent: 25,
        savings: 51.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      },
      {
        pharmacyId: 'pharma-02',
        pharmacyName: 'MedPlus Health',
        isVerified: true,
        distanceKm: 2.4,
        sellingPrice: 157.00,
        mrp: 204.00,
        discountPercent: 23,
        savings: 47.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Today by 6:00 PM',
      },
      {
        pharmacyId: 'pharma-03',
        pharmacyName: 'PM Jan Aushadhi Kendra (Govt Certified Generic)',
        isVerified: true,
        distanceKm: 3.1,
        sellingPrice: 52.00,
        mrp: 65.00,
        discountPercent: 20,
        savings: 13.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: false,
        deliveryTime: 'In-Store Pickup Only',
        isSponsored: false
      }
    ],
    genericEquivalent: {
      id: 'gen-001',
      name: 'Amoxycillin & Potassium Clavulanate 625mg IP',
      brand: 'Pradhan Mantri Bhartiya Janaushadhi (PMBJP)',
      mrp: 65.00,
      sellingPrice: 52.00,
      discountPercent: 20,
      savings: 13.00,
      pharmacyName: 'Jan Aushadhi Kendra'
    }
  },
  {
    id: 'med-002',
    name: 'Glycomet 500mg SR Tablet',
    brand: 'USV Private Limited',
    genericName: 'Metformin Hydrochloride (Sustained Release)',
    activeIngredient: 'Metformin Hydrochloride IP (500mg)',
    strength: '500 mg SR',
    dosageForm: 'TABLET',
    packSize: 'Strip of 20 tablets',
    mrp: 62.00,
    sellingPrice: 46.50,
    discountPercent: 25,
    savings: 15.50,
    pharmacyName: 'Tata 1mg Verified Partner',
    pharmacyId: 'pharma-04',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '4 hours ago',
    rating: 4.9,
    reviewsCount: 3890,
    popularityScore: 99,
    category: 'DIABETES',
    manufacturer: 'USV Private Limited',
    description: 'First-line oral anti-hyperglycemic biguanide medicine for the management of type 2 diabetes mellitus.',
    safetyAdvice: {
      warnings: [
        'Swallow whole with evening meal; do not crush or chew the sustained-release tablet.',
        'Avoid excessive alcohol consumption during treatment to prevent lactic acidosis.',
        'Monitor periodic serum creatinine and HbA1c levels.'
      ],
      sideEffects: ['Gastrointestinal upset', 'Metallic taste', 'Abdominal bloating'],
      dosageInstruction: 'Take 1 tablet daily with dinner or as advised by your endocrinologist.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-04',
        pharmacyName: 'Tata 1mg Partner',
        isVerified: true,
        distanceKm: 3.5,
        sellingPrice: 46.50,
        mrp: 62.00,
        discountPercent: 25,
        savings: 15.50,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Today by 8:00 PM',
      },
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 49.00,
        mrp: 62.00,
        discountPercent: 21,
        savings: 13.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      },
      {
        pharmacyId: 'pharma-03',
        pharmacyName: 'PM Jan Aushadhi Kendra (Generic Metformin SR 500mg)',
        isVerified: true,
        distanceKm: 3.1,
        sellingPrice: 16.00,
        mrp: 20.00,
        discountPercent: 20,
        savings: 4.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: false,
        deliveryTime: 'Store Pickup Only'
      }
    ],
    genericEquivalent: {
      id: 'gen-002',
      name: 'Metformin Hydrochloride SR 500mg',
      brand: 'PM Jan Aushadhi Generic',
      mrp: 20.00,
      sellingPrice: 16.00,
      discountPercent: 20,
      savings: 4.00,
      pharmacyName: 'Jan Aushadhi Kendra'
    }
  },
  {
    id: 'med-003',
    name: 'Telma 40 Tablet',
    brand: 'Glenmark Pharmaceuticals',
    genericName: 'Telmisartan',
    activeIngredient: 'Telmisartan IP (40mg)',
    strength: '40 mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 30 tablets',
    mrp: 290.00,
    sellingPrice: 203.00,
    discountPercent: 30,
    savings: 87.00,
    pharmacyName: 'MedPlus Health (Bannerghatta)',
    pharmacyId: 'pharma-02',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '1 hour ago',
    rating: 4.9,
    reviewsCount: 2210,
    popularityScore: 97,
    category: 'CARDIOLOGY',
    manufacturer: 'Glenmark Pharmaceuticals Ltd.',
    description: 'Angiotensin II Receptor Blocker (ARB) prescribed for essential hypertension and reduction of cardiovascular morbidity.',
    safetyAdvice: {
      warnings: [
        'Do not discontinue abruptly without consulting your cardiologist.',
        'Not recommended during pregnancy or lactation.',
        'Regular blood pressure tracking is recommended.'
      ],
      sideEffects: ['Dizziness', 'Headache', 'Back pain', 'Sinusitis'],
      dosageInstruction: 'Take 1 tablet once daily in the morning with or without food.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-02',
        pharmacyName: 'MedPlus Health',
        isVerified: true,
        distanceKm: 2.4,
        sellingPrice: 203.00,
        mrp: 290.00,
        discountPercent: 30,
        savings: 87.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Same Day Delivery',
      },
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 217.50,
        mrp: 290.00,
        discountPercent: 25,
        savings: 72.50,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      },
      {
        pharmacyId: 'pharma-03',
        pharmacyName: 'PM Jan Aushadhi Kendra (Generic Telmisartan 40mg)',
        isVerified: true,
        distanceKm: 3.1,
        sellingPrice: 42.00,
        mrp: 55.00,
        discountPercent: 24,
        savings: 13.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: false,
        deliveryTime: 'Store Pickup Only'
      }
    ],
    genericEquivalent: {
      id: 'gen-003',
      name: 'Telmisartan Tablets IP 40mg',
      brand: 'PM Jan Aushadhi Generic',
      mrp: 55.00,
      sellingPrice: 42.00,
      discountPercent: 24,
      savings: 13.00,
      pharmacyName: 'Jan Aushadhi Kendra'
    }
  },
  {
    id: 'med-004',
    name: 'Pan-D Capsule PR',
    brand: 'Alkem Laboratories',
    genericName: 'Pantoprazole + Domperidone',
    activeIngredient: 'Pantoprazole Sodium (40mg) + Domperidone (30mg SR)',
    strength: '40mg + 30mg SR',
    dosageForm: 'CAPSULE',
    packSize: 'Strip of 15 capsules',
    mrp: 220.00,
    sellingPrice: 154.00,
    discountPercent: 30,
    savings: 66.00,
    pharmacyName: 'Netmeds Verified Partner',
    pharmacyId: 'pharma-05',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '30 mins ago',
    rating: 4.8,
    reviewsCount: 1840,
    popularityScore: 96,
    category: 'GASTRO',
    manufacturer: 'Alkem Laboratories Ltd.',
    description: 'Proton Pump Inhibitor and prokinetic combination indicated for gastroesophageal reflux disease (GERD) and peptic ulcers.',
    safetyAdvice: {
      warnings: [
        'Must be consumed 30 to 60 minutes before morning breakfast with plain water.',
        'Do not open, crush, or chew the capsules.',
        'Inform doctor if taking cardiac anti-arrhythmic drugs.'
      ],
      sideEffects: ['Dry mouth', 'Headache', 'Drowsiness', 'Diarrhea'],
      dosageInstruction: 'Take 1 capsule once daily in the morning on an empty stomach.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-05',
        pharmacyName: 'Netmeds Partner',
        isVerified: true,
        distanceKm: 4.2,
        sellingPrice: 154.00,
        mrp: 220.00,
        discountPercent: 30,
        savings: 66.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Tomorrow Morning',
      },
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 165.00,
        mrp: 220.00,
        discountPercent: 25,
        savings: 55.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      }
    ]
  },
  {
    id: 'med-005',
    name: 'Atorva 10 Tablet',
    brand: 'Zydus Cadila Healthcare',
    genericName: 'Atorvastatin Calcium',
    activeIngredient: 'Atorvastatin Calcium IP (10mg)',
    strength: '10 mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 15 tablets',
    mrp: 145.00,
    sellingPrice: 94.25,
    discountPercent: 35,
    savings: 50.75,
    pharmacyName: 'Apollo Pharmacy (Koramangala)',
    pharmacyId: 'pharma-01',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '1 hour ago',
    rating: 4.9,
    reviewsCount: 1650,
    popularityScore: 94,
    category: 'CARDIOLOGY',
    manufacturer: 'Zydus Healthcare Ltd.',
    description: 'HMG-CoA reductase inhibitor (Statin) used to lower LDL cholesterol and triglycerides and reduce the risk of stroke and heart attack.',
    safetyAdvice: {
      warnings: [
        'Preferably taken at bedtime for optimal hepatic cholesterol suppression.',
        'Report unexplained muscle ache, tenderness, or weakness immediately.',
        'Periodic liver enzyme checks are advised.'
      ],
      sideEffects: ['Myalgia', 'Joint pain', 'Constipation', 'Nausea'],
      dosageInstruction: 'Take 1 tablet once daily at night before sleep.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 94.25,
        mrp: 145.00,
        discountPercent: 35,
        savings: 50.75,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      },
      {
        pharmacyId: 'pharma-03',
        pharmacyName: 'PM Jan Aushadhi Kendra (Generic Atorvastatin 10mg)',
        isVerified: true,
        distanceKm: 3.1,
        sellingPrice: 22.00,
        mrp: 30.00,
        discountPercent: 27,
        savings: 8.00,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: false,
        deliveryTime: 'Store Pickup Only'
      }
    ],
    genericEquivalent: {
      id: 'gen-005',
      name: 'Atorvastatin Tablets IP 10mg',
      brand: 'PM Jan Aushadhi Generic',
      mrp: 30.00,
      sellingPrice: 22.00,
      discountPercent: 27,
      savings: 8.00,
      pharmacyName: 'Jan Aushadhi Kendra'
    }
  },
  {
    id: 'med-006',
    name: 'Dolo 650 Tablet',
    brand: 'Micro Labs Limited',
    genericName: 'Paracetamol',
    activeIngredient: 'Paracetamol IP (650mg)',
    strength: '650 mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 15 tablets',
    mrp: 34.00,
    sellingPrice: 27.20,
    discountPercent: 20,
    savings: 6.80,
    pharmacyName: 'MedPlus Health (Bannerghatta)',
    pharmacyId: 'pharma-02',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: false,
    lastPriceUpdate: '15 mins ago',
    rating: 4.9,
    reviewsCount: 9200,
    popularityScore: 100,
    category: 'ANALGESIC',
    manufacturer: 'Micro Labs Ltd.',
    description: 'Analgesic and antipyretic medication used for temporary relief of mild to moderate fever, headaches, body pain, and dental pain.',
    safetyAdvice: {
      warnings: [
        'Do not exceed 4000 mg (4 grams) within 24 hours to prevent hepatotoxicity.',
        'Do not consume alongside other paracetamol-containing cough/cold syrups.',
        'Keep minimum 4 to 6 hours interval between two doses.'
      ],
      sideEffects: ['Mild allergic reaction (rare)', 'Nausea if taken on empty stomach'],
      dosageInstruction: 'Take 1 tablet every 6 to 8 hours as needed after meals. Max 3 to 4 tablets a day.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-02',
        pharmacyName: 'MedPlus Health',
        isVerified: true,
        distanceKm: 2.4,
        sellingPrice: 27.20,
        mrp: 34.00,
        discountPercent: 20,
        savings: 6.80,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Today by 5:00 PM',
      },
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 28.50,
        mrp: 34.00,
        discountPercent: 16,
        savings: 5.50,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      }
    ]
  },
  {
    id: 'med-007',
    name: 'Montair-LC Tablet',
    brand: 'Cipla Limited',
    genericName: 'Levocetirizine + Montelukast',
    activeIngredient: 'Levocetirizine Dihydrochloride (5mg) + Montelukast Sodium (10mg)',
    strength: '5mg + 10mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 10 tablets',
    mrp: 235.00,
    sellingPrice: 164.50,
    discountPercent: 30,
    savings: 70.50,
    pharmacyName: 'Wellness Forever 24x7',
    pharmacyId: 'pharma-06',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '3 hours ago',
    rating: 4.8,
    reviewsCount: 1530,
    popularityScore: 91,
    category: 'RESPIRATORY',
    manufacturer: 'Cipla Ltd.',
    description: 'Dual-action anti-leukotriene and anti-histaminic prescribed for allergic rhinitis, persistent sneezing, runny nose, and asthma symptoms.',
    safetyAdvice: {
      warnings: [
        'Best taken at night as levocetirizine may cause mild drowsiness.',
        'Avoid driving or machinery if feeling drowsy.',
        'Inform doctor if neuropsychiatric mood alterations occur.'
      ],
      sideEffects: ['Drowsiness', 'Dry mouth', 'Headache', 'Fatigue'],
      dosageInstruction: 'Take 1 tablet once daily in the evening after dinner.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-06',
        pharmacyName: 'Wellness Forever 24x7',
        isVerified: true,
        distanceKm: 2.1,
        sellingPrice: 164.50,
        mrp: 235.00,
        discountPercent: 30,
        savings: 70.50,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '24x7 Instant Dispatch',
      },
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 176.25,
        mrp: 235.00,
        discountPercent: 25,
        savings: 58.75,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      }
    ]
  },
  {
    id: 'med-008',
    name: 'Becadexamin Softgel Capsule',
    brand: 'GlaxoSmithKline (GSK)',
    genericName: 'Multivitamins & Multiminerals',
    activeIngredient: 'Vitamin A, B-Complex, C, D3, E, Zinc, Copper, Magnesium',
    strength: 'Nutritional Multivitamin',
    dosageForm: 'CAPSULE',
    packSize: 'Bottle of 30 softgels',
    mrp: 58.00,
    sellingPrice: 40.60,
    discountPercent: 30,
    savings: 17.40,
    pharmacyName: 'Tata 1mg Partner',
    pharmacyId: 'pharma-04',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: false,
    lastPriceUpdate: '5 hours ago',
    rating: 4.9,
    reviewsCount: 4200,
    popularityScore: 95,
    category: 'VITAMINS',
    manufacturer: 'GlaxoSmithKline Pharmaceuticals Ltd.',
    description: 'Comprehensive daily nutritional multi-micronutrient supplement for immune vigor, cellular metabolism, and convalescence.',
    safetyAdvice: {
      warnings: [
        'Nutritional dietary supplement; do not use as replacement for balanced food.',
        'Take with a full glass of water after main meal.'
      ],
      sideEffects: ['Mild gastrointestinal sensation', 'Harmless bright yellow urine (due to Vitamin B2)'],
      dosageInstruction: 'Take 1 softgel capsule daily after breakfast or lunch.'
    },
    pharmacyOfferings: [
      {
        pharmacyId: 'pharma-04',
        pharmacyName: 'Tata 1mg Partner',
        isVerified: true,
        distanceKm: 3.5,
        sellingPrice: 40.60,
        mrp: 58.00,
        discountPercent: 30,
        savings: 17.40,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Today by 8:00 PM',
      },
      {
        pharmacyId: 'pharma-01',
        pharmacyName: 'Apollo Pharmacy',
        isVerified: true,
        distanceKm: 1.8,
        sellingPrice: 46.40,
        mrp: 58.00,
        discountPercent: 20,
        savings: 11.60,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: '2 Hours Superfast',
      }
    ]
  }
];

export const PharmacyMarketplace: React.FC = () => {
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [prescriptionOnly, setPrescriptionOnly] = useState<boolean | null>(null);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<
    'HIGHEST_DISCOUNT' | 'LOWEST_DISCOUNT' | 'HIGHEST_SAVINGS' | 'LOWEST_PRICE' | 'BEST_VALUE' | 'POPULAR'
  >('HIGHEST_DISCOUNT');

  // Modals & Drawers
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [comparisonList, setComparisonList] = useState<Medicine[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Categories
  const categories = [
    { id: 'ALL', label: 'All Categories' },
    { id: 'CARDIOLOGY', label: 'Cardiology (Heart & BP)' },
    { id: 'DIABETES', label: 'Diabetes Care' },
    { id: 'ANTIBIOTIC', label: 'Antibiotics' },
    { id: 'ANALGESIC', label: 'Pain & Fever' },
    { id: 'GASTRO', label: 'Acidity & Digestion' },
    { id: 'RESPIRATORY', label: 'Allergy & Cough' },
    { id: 'VITAMINS', label: 'Vitamins & Minerals' },
  ];

  // Accurate Calculation & Filter Pipeline
  const filteredMedicines = useMemo(() => {
    return MOCK_MEDICINES.filter((med) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        med.name.toLowerCase().includes(q) ||
        med.brand.toLowerCase().includes(q) ||
        med.genericName.toLowerCase().includes(q) ||
        med.activeIngredient.toLowerCase().includes(q) ||
        med.manufacturer.toLowerCase().includes(q);

      const matchesCategory = selectedCategory === 'ALL' || med.category === selectedCategory;
      const matchesDiscount = med.discountPercent >= minDiscount;
      const matchesPrice = med.sellingPrice <= maxPrice;
      const matchesRx = prescriptionOnly === null ? true : med.prescriptionRequired === prescriptionOnly;
      const matchesStock = inStockOnly ? med.stockStatus === 'IN_STOCK' : true;

      return matchesSearch && matchesCategory && matchesDiscount && matchesPrice && matchesRx && matchesStock;
    }).sort((a, b) => {
      if (sortBy === 'HIGHEST_DISCOUNT') return b.discountPercent - a.discountPercent;
      if (sortBy === 'LOWEST_DISCOUNT') return a.discountPercent - b.discountPercent;
      if (sortBy === 'HIGHEST_SAVINGS') return b.savings - a.savings;
      if (sortBy === 'LOWEST_PRICE') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'POPULAR') return b.popularityScore - a.popularityScore;
      if (sortBy === 'BEST_VALUE') {
        const valA = a.savings / (a.sellingPrice || 1);
        const valB = b.savings / (b.sellingPrice || 1);
        return valB - valA;
      }
      return 0;
    });
  }, [searchQuery, selectedCategory, minDiscount, maxPrice, prescriptionOnly, inStockOnly, sortBy]);

  // Curated Section Filters
  const bestDiscounts = useMemo(
    () => [...MOCK_MEDICINES].sort((a, b) => b.discountPercent - a.discountPercent).slice(0, 3),
    []
  );

  const highestSavings = useMemo(
    () => [...MOCK_MEDICINES].sort((a, b) => b.savings - a.savings).slice(0, 3),
    []
  );

  const genericAlternatives = useMemo(
    () => MOCK_MEDICINES.filter((m) => Boolean(m.genericEquivalent)),
    []
  );

  // Cart operations
  const addToCart = (med: Medicine, pharmacy?: PharmacyOffering) => {
    const selectedPharma = pharmacy || med.pharmacyOfferings[0];
    setCart((prev) => {
      const existing = prev.find((item) => item.medicine.id === med.id);
      if (existing) {
        return prev.map((item) =>
          item.medicine.id === med.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { medicine: med, quantity: 1, selectedPharmacy: selectedPharma }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (medId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.medicine.id === medId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const totalMRP = cart.reduce((acc, item) => acc + item.selectedPharmacy.mrp * item.quantity, 0);
  const totalSelling = cart.reduce((acc, item) => acc + item.selectedPharmacy.sellingPrice * item.quantity, 0);
  const totalSavings = totalMRP - totalSelling;
  const requiresRxInCart = cart.some((item) => item.medicine.prescriptionRequired);

  // Compare toggling
  const toggleCompare = (med: Medicine) => {
    if (comparisonList.some((m) => m.id === med.id)) {
      setComparisonList((prev) => prev.filter((m) => m.id !== med.id));
    } else {
      if (comparisonList.length >= 4) {
        alert('You can compare a maximum of 4 medicines simultaneously.');
        return;
      }
      setComparisonList((prev) => [...prev, med]);
    }
  };

  const handleCheckout = () => {
    if (requiresRxInCart && !prescriptionFile) {
      setIsRxModalOpen(true);
      return;
    }
    setOrderSuccess(true);
    setTimeout(() => {
      setOrderSuccess(false);
      setCart([]);
      setIsCartOpen(false);
      setPrescriptionFile(null);
    }, 2500);
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12 text-slate-100">
      {/* 1. Header & Value Proposition Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-navy-700 bg-gradient-to-br from-navy-900 via-navy-850 to-navy-950 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyanAccent-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Pharmacy Marketplace
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                <Percent className="h-3 w-3" />
                Up to 70% Generic Savings
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Compare Medicine Prices, Find{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyanAccent-400 to-brand-400">
                Verified Discounts
              </span>{' '}
              & Save
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Discover genuine medicines from licensed pharmacies (Apollo, MedPlus, Jan Aushadhi, Tata 1mg). Compare identical compositions, identify certified generic equivalents, and order with complete transparency.
            </p>
          </div>

          {/* Quick Cart Indicator Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition hover:scale-105 active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-navy-950">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="mt-6 relative max-w-3xl">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by medicine name, brand, active ingredient (e.g. Paracetamol, Metformin, Telmisartan)..."
              className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-navy-950/90 border border-navy-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyanAccent-400 focus:ring-2 focus:ring-cyanAccent-400/20 text-xs sm:text-sm transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 px-3 py-1.5 bg-navy-800 text-slate-400 hover:text-white rounded-xl text-xs transition"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Popular Searches:</span>
            {['Augmentin 625', 'Glycomet 500', 'Dolo 650', 'Telma 40', 'Pan-D', 'Montair-LC'].map((kw) => (
              <button
                key={kw}
                onClick={() => setSearchQuery(kw)}
                className="px-2.5 py-1 rounded-lg bg-navy-800/80 hover:bg-navy-700 border border-navy-700 text-slate-300 hover:text-cyanAccent-400 transition"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Curated Highlights Grid (Best Discounts, Highest Savings, Generic Alternatives) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Highlight 1: Best Discounts Today */}
        <div className="rounded-3xl border border-navy-700 bg-gradient-to-br from-navy-900 via-navy-850 to-cyan-950/20 p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-navy-800">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-cyanAccent-500/10 text-cyanAccent-400 border border-cyanAccent-500/30">
                <Percent className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-bold text-white text-sm">Best Discounts Today</h3>
                <p className="text-[10px] text-slate-400">Up to 35% off verified retail MRP</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {bestDiscounts.map((med) => (
              <div
                key={med.id}
                onClick={() => setSelectedMedicine(med)}
                className="p-2.5 rounded-xl bg-navy-800/60 hover:bg-navy-800 border border-navy-700/60 flex items-center justify-between cursor-pointer transition"
              >
                <div className="space-y-0.5 truncate pr-2">
                  <p className="text-xs font-bold text-white truncate">{med.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{med.brand}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold">
                    {med.discountPercent}% OFF
                  </span>
                  <p className="text-xs font-mono font-bold text-white mt-0.5">₹{med.sellingPrice}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Highlight 2: Highest Savings (Chronic Therapies) */}
        <div className="rounded-3xl border border-navy-700 bg-gradient-to-br from-navy-900 via-navy-850 to-brand-950/20 p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-navy-800">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/30">
                <TrendingDown className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-bold text-white text-sm">Highest Rupee Savings</h3>
                <p className="text-[10px] text-slate-400">Maximum savings on regular medications</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {highestSavings.map((med) => (
              <div
                key={med.id}
                onClick={() => setSelectedMedicine(med)}
                className="p-2.5 rounded-xl bg-navy-800/60 hover:bg-navy-800 border border-navy-700/60 flex items-center justify-between cursor-pointer transition"
              >
                <div className="space-y-0.5 truncate pr-2">
                  <p className="text-xs font-bold text-white truncate">{med.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{med.packSize}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-black text-brand-400 font-mono">Save ₹{med.savings}</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">MRP: <del>₹{med.mrp}</del></p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Highlight 3: Jan Aushadhi & Generic Equivalents */}
        <div className="rounded-3xl border border-navy-700 bg-gradient-to-br from-navy-900 via-navy-850 to-amber-950/20 p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-navy-800">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-bold text-white text-sm">Generic Equivalents</h3>
                <p className="text-[10px] text-slate-400">Bioequivalent Jan Aushadhi options</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {genericAlternatives.slice(0, 3).map((med) => (
              <div
                key={med.id}
                onClick={() => setSelectedMedicine(med)}
                className="p-2.5 rounded-xl bg-navy-800/60 hover:bg-navy-800 border border-navy-700/60 flex items-center justify-between cursor-pointer transition"
              >
                <div className="space-y-0.5 truncate pr-2">
                  <p className="text-xs font-bold text-white truncate">{med.genericName}</p>
                  <p className="text-[10px] text-amber-300 font-semibold truncate">
                    vs. {med.name}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-black text-emerald-400 font-mono">
                    ₹{med.genericEquivalent?.sellingPrice}
                  </span>
                  <p className="text-[10px] text-slate-400">
                    <del>₹{med.mrp}</del> (Save ₹{med.mrp - (med.genericEquivalent?.sellingPrice || 0)})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Filter & Sort Toolbar */}
      <div className="space-y-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition border ${
                selectedCategory === cat.id
                  ? 'bg-cyanAccent-500/20 border-cyanAccent-400 text-cyanAccent-300 shadow-md'
                  : 'bg-navy-900 border-navy-700 text-slate-400 hover:text-slate-200 hover:border-navy-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Granular Filter Bar */}
        <div className="p-4 rounded-2xl bg-navy-900/90 border border-navy-700 flex flex-wrap items-center justify-between gap-4 text-xs">
          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-cyanAccent-400" />
            <span className="font-semibold text-slate-300">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl bg-navy-800 border border-navy-700 text-white font-medium focus:outline-none focus:border-cyanAccent-400"
            >
              <option value="HIGHEST_DISCOUNT">Highest Discount % First</option>
              <option value="LOWEST_DISCOUNT">Lowest Discount % First</option>
              <option value="HIGHEST_SAVINGS">Highest Rupee Savings (₹)</option>
              <option value="LOWEST_PRICE">Lowest Final Price (₹)</option>
              <option value="BEST_VALUE">Best Value Ratio</option>
              <option value="POPULAR">Most Popular</option>
            </select>
          </div>

          {/* Quick Filter Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                inStockOnly
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-navy-800 border-navy-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              In Stock Only
            </button>

            <button
              onClick={() =>
                setPrescriptionOnly(prescriptionOnly === false ? null : false)
              }
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                prescriptionOnly === false
                  ? 'bg-brand-500/20 border-brand-400 text-brand-300'
                  : 'bg-navy-800 border-navy-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              OTC (No Rx Required)
            </button>

            <button
              onClick={() =>
                setPrescriptionOnly(prescriptionOnly === true ? null : true)
              }
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                prescriptionOnly === true
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-navy-800 border-navy-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              Prescription (Rx Only)
            </button>
          </div>

          {/* Min Discount Slider */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Min Discount:</span>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={minDiscount}
              onChange={(e) => setMinDiscount(Number(e.target.value))}
              className="accent-cyanAccent-400 cursor-pointer w-24"
            />
            <span className="font-mono font-bold text-cyanAccent-400">{minDiscount}%+</span>
          </div>
        </div>
      </div>

      {/* 4. Active Comparison Tray (if any items selected) */}
      {comparisonList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-navy-900/95 border border-cyan-500/50 backdrop-blur-md p-4 rounded-2xl shadow-2xl flex items-center gap-4 max-w-xl w-[92%] animate-fade-in">
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-cyanAccent-400" />
            <div>
              <p className="text-xs font-bold text-white">
                Comparing {comparisonList.length} Medicines
              </p>
              <p className="text-[10px] text-slate-400">Check side-by-side strengths & savings</p>
            </div>
          </div>

          <div className="flex-1 flex items-center gap-1.5 overflow-x-auto">
            {comparisonList.map((m) => (
              <span
                key={m.id}
                className="px-2 py-1 bg-navy-800 border border-navy-700 rounded-lg text-[10px] text-slate-200 flex items-center gap-1 shrink-0"
              >
                <span className="truncate max-w-[90px]">{m.name}</span>
                <X
                  className="h-3 w-3 text-slate-400 hover:text-red-400 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCompare(m);
                  }}
                />
              </span>
            ))}
          </div>

          <button
            onClick={() => setIsCompareModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 font-extrabold rounded-xl text-xs shadow-md shrink-0 transition hover:scale-105"
          >
            Compare Now
          </button>
        </div>
      )}

      {/* 5. Product Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Found {filteredMedicines.length} verified medicines</span>
          <span>Prices verified by licensed pharmacy network</span>
        </div>

        {filteredMedicines.length === 0 ? (
          <div className="rounded-3xl border border-navy-700 bg-navy-900/60 p-12 text-center space-y-3">
            <Pill className="h-12 w-12 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No medicines match your search</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              We couldn't find medicines matching your search criteria. Try clearing filters or searching by active salt.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
                setMinDiscount(0);
                setPrescriptionOnly(null);
                setInStockOnly(false);
              }}
              className="px-4 py-2 rounded-xl bg-navy-800 text-cyanAccent-400 text-xs font-semibold hover:bg-navy-700 transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMedicines.map((med) => {
              const isComparing = comparisonList.some((m) => m.id === med.id);
              return (
                <div
                  key={med.id}
                  className="rounded-3xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition-all duration-200 shadow-xl group relative overflow-hidden"
                >
                  <div className="space-y-3.5">
                    {/* Top Badges */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-extrabold flex items-center gap-1">
                          <Percent className="h-3 w-3" />
                          {med.discountPercent}% OFF
                        </span>
                        {med.prescriptionRequired ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-semibold">
                            Rx Required
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-semibold">
                            OTC
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => toggleCompare(med)}
                        className={`p-1.5 rounded-xl border text-[11px] transition flex items-center gap-1 ${
                          isComparing
                            ? 'bg-cyanAccent-500/20 border-cyanAccent-400 text-cyanAccent-300'
                            : 'bg-navy-800 border-navy-700 text-slate-400 hover:text-white'
                        }`}
                        title="Add to comparison tray"
                      >
                        <GitCompare className="h-3.5 w-3.5" />
                        <span>{isComparing ? 'Comparing' : 'Compare'}</span>
                      </button>
                    </div>

                    {/* Medicine Identity */}
                    <div className="space-y-1">
                      <h3
                        onClick={() => setSelectedMedicine(med)}
                        className="font-bold text-white text-base group-hover:text-cyanAccent-300 transition cursor-pointer"
                      >
                        {med.name}
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">{med.brand}</p>
                      <p className="text-[11px] text-cyanAccent-400 font-mono truncate" title={med.activeIngredient}>
                        Active: {med.activeIngredient}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {med.strength} · {med.dosageForm} · {med.packSize}
                      </p>
                    </div>

                    {/* Pharmacy & Stock Telemetry */}
                    <div className="p-3 rounded-2xl bg-navy-850 border border-navy-800 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="flex items-center gap-1 text-[11px] truncate">
                          <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{med.pharmacyName}</span>
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            med.stockStatus === 'IN_STOCK'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-red-500/10 text-red-400'
                          }`}
                        >
                          {med.stockStatus === 'IN_STOCK' ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                        <span>Updated: {med.lastPriceUpdate}</span>
                        <span>{med.pharmacyOfferings.length} competing pharmacies</span>
                      </div>
                    </div>

                    {/* Price & Savings Display */}
                    <div className="flex items-baseline justify-between pt-1">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-white font-mono">
                            ₹{med.sellingPrice.toFixed(2)}
                          </span>
                          <span className="text-xs text-slate-400 line-through">
                            MRP ₹{med.mrp.toFixed(2)}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-brand-400">
                          You Save: ₹{med.savings.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Generic Alternative Quick Pill */}
                    {med.genericEquivalent && (
                      <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center justify-between">
                        <span>Generic Jan Aushadhi Option:</span>
                        <strong className="text-white font-mono">₹{med.genericEquivalent.sellingPrice}</strong>
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-4 mt-4 border-t border-navy-800 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setSelectedMedicine(med)}
                      className="py-2.5 px-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>
                    <button
                      onClick={() => addToCart(med)}
                      className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 text-xs font-extrabold transition flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. Comparison Modal */}
      {isCompareModalOpen && (
        <Modal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          title="Side-by-Side Clinical Medicine & Price Comparison"
          size="2xl"
        >
          <div className="space-y-4 text-xs">
            {/* Clinical Equivalence Mandatory Notice */}
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Clinical Equivalence & Substitution Advisory</span>
              </div>
              <p className="leading-relaxed text-[11px]">
                Only compare clinically equivalent strengths and dosage forms when reviewing alternatives. Never substitute a prescribed medication without confirming with your treating physician or licensed pharmacist.
              </p>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-navy-700 text-slate-400">
                    <th className="p-3 bg-navy-950 font-bold">Attribute</th>
                    {comparisonList.map((m) => (
                      <th key={m.id} className="p-3 bg-navy-900 font-bold text-white min-w-[180px]">
                        <div className="flex items-center justify-between">
                          <span className="truncate">{m.name}</span>
                          <X
                            className="h-3.5 w-3.5 text-slate-400 hover:text-red-400 cursor-pointer"
                            onClick={() => toggleCompare(m)}
                          />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800 text-slate-300">
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Brand / Mfr</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900">{m.brand}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Active Composition</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900 font-mono text-cyanAccent-300 text-[11px]">
                        {m.activeIngredient}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Strength & Form</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900">{m.strength} ({m.dosageForm})</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Pack Size</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900">{m.packSize}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Original MRP</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900 line-through text-slate-400">
                        ₹{m.mrp.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Selling Price</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900 font-mono font-bold text-white text-base">
                        ₹{m.sellingPrice.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Discount %</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900 font-bold text-emerald-400">
                        {m.discountPercent}% OFF
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Net Rupee Savings</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900 font-bold text-brand-300">
                        Save ₹{m.savings.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Prescription</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900">
                        {m.prescriptionRequired ? (
                          <span className="text-amber-400 font-semibold">Doctor Rx Required</span>
                        ) : (
                          <span className="text-cyanAccent-400 font-semibold">OTC Permitted</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-navy-950 font-semibold text-slate-400">Action</td>
                    {comparisonList.map((m) => (
                      <td key={m.id} className="p-3 bg-navy-900">
                        <button
                          onClick={() => {
                            addToCart(m);
                            setIsCompareModalOpen(false);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 font-bold text-xs"
                        >
                          Select & Add
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-navy-700">
              <Button variant="ghost" size="sm" onClick={() => setIsCompareModalOpen(false)}>
                Close Comparison
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* 7. Medicine Full Details Modal with Pharmacy Comparison */}
      {selectedMedicine && (
        <Modal
          isOpen={Boolean(selectedMedicine)}
          onClose={() => setSelectedMedicine(null)}
          title={selectedMedicine.name}
          size="xl"
        >
          <div className="space-y-6 text-xs text-slate-300">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-navy-850 border border-navy-700">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-cyanAccent-400">
                  {selectedMedicine.category}
                </span>
                <h3 className="text-lg font-bold text-white">{selectedMedicine.name}</h3>
                <p className="text-slate-400">{selectedMedicine.brand} · {selectedMedicine.packSize}</p>
                <p className="text-[11px] font-mono text-cyanAccent-300">
                  Composition: {selectedMedicine.activeIngredient}
                </p>
              </div>

              <div className="text-right sm:border-l sm:border-navy-700 sm:pl-4">
                <div className="text-2xl font-black text-white font-mono">
                  ₹{selectedMedicine.sellingPrice.toFixed(2)}
                </div>
                <div className="text-xs text-slate-400 line-through">
                  MRP ₹{selectedMedicine.mrp.toFixed(2)}
                </div>
                <span className="text-xs font-bold text-emerald-400">
                  {selectedMedicine.discountPercent}% OFF (Save ₹{selectedMedicine.savings.toFixed(2)})
                </span>
              </div>
            </div>

            {/* Competing Pharmacy Network Price Comparison */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-cyanAccent-400" />
                  <span>Verified Pharmacy Prices for This Medicine</span>
                </h4>
                <span className="text-[10px] text-slate-400">Ranked by lowest price</span>
              </div>

              <div className="space-y-2">
                {selectedMedicine.pharmacyOfferings.map((pharma) => (
                  <div
                    key={pharma.pharmacyId}
                    className="p-3.5 rounded-2xl bg-navy-800/80 border border-navy-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs">{pharma.pharmacyName}</span>
                        {pharma.isVerified && (
                          <span className="px-2 py-0.2 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold flex items-center gap-0.5">
                            <ShieldCheck className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                        {pharma.isSponsored && (
                          <span className="px-1.5 py-0.2 rounded bg-navy-700 text-[9px] text-slate-400 font-semibold">
                            Sponsored
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        {pharma.distanceKm && <span>{pharma.distanceKm} km away</span>}
                        <span>·</span>
                        <span className="flex items-center gap-1 text-cyanAccent-300">
                          <Truck className="h-3 w-3" />
                          <span>{pharma.deliveryTime}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end">
                      <div className="text-right">
                        <div className="font-mono font-bold text-white text-sm">
                          ₹{pharma.sellingPrice.toFixed(2)}
                        </div>
                        <span className="text-[10px] text-emerald-400 font-semibold">
                          {pharma.discountPercent}% OFF
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          addToCart(selectedMedicine, pharma);
                          setSelectedMedicine(null);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-cyanAccent-500/20 hover:bg-cyanAccent-500/30 text-cyanAccent-300 border border-cyanAccent-500/40 text-xs font-bold transition"
                      >
                        Order from Here
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Generic Equivalent Callout */}
            {selectedMedicine.genericEquivalent && (
              <div className="p-4 rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-950/20 via-navy-850 to-navy-900 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" />
                    <span>Certified Generic Alternative Available</span>
                  </span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono font-bold">
                    PMBJP Generic
                  </span>
                </div>
                <p className="text-xs text-white">
                  <strong>{selectedMedicine.genericEquivalent.name}</strong> by {selectedMedicine.genericEquivalent.brand}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-400">
                    Generic Price: <strong className="text-emerald-400 font-mono text-sm">₹{selectedMedicine.genericEquivalent.sellingPrice.toFixed(2)}</strong> (vs ₹{selectedMedicine.sellingPrice.toFixed(2)})
                  </span>
                  <span className="text-xs font-bold text-brand-300">
                    Additional ₹{Math.max(0, selectedMedicine.sellingPrice - selectedMedicine.genericEquivalent.sellingPrice).toFixed(2)} Saved!
                  </span>
                </div>
              </div>
            )}

            {/* Clinical & Safety Information */}
            {selectedMedicine.safetyAdvice && (
              <div className="p-4 rounded-2xl bg-navy-850 border border-navy-700 space-y-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-cyanAccent-400" />
                  <span>Clinical Instructions & Safety Advice</span>
                </h4>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <p><strong>Directions:</strong> {selectedMedicine.safetyAdvice.dosageInstruction}</p>
                  <div>
                    <span className="font-semibold text-slate-400">Key Warnings:</span>
                    <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-[11px] text-slate-300">
                      {selectedMedicine.safetyAdvice.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-[10px] text-slate-400 pt-1">
                    Disclaimer: Provided for informational verification only. Always follow your prescribing doctor's instructions.
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t border-navy-700">
              <Button variant="ghost" size="sm" onClick={() => setSelectedMedicine(null)}>
                Close
              </Button>
              <button
                onClick={() => {
                  addToCart(selectedMedicine);
                  setSelectedMedicine(null);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 font-bold text-xs"
              >
                Add to Cart (₹{selectedMedicine.sellingPrice.toFixed(2)})
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* 8. Prescription Upload Modal */}
      {isRxModalOpen && (
        <Modal
          isOpen={isRxModalOpen}
          onClose={() => setIsRxModalOpen(false)}
          title="Upload Doctor's Prescription (Rx Verification)"
          size="md"
        >
          <div className="space-y-4 text-xs text-slate-300">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                According to the Drugs and Cosmetics Act of India, prescription-grade medicines require a valid doctor's prescription before dispensing.
              </span>
            </div>

            {/* Drag and Drop Zone */}
            <div
              onClick={() => setPrescriptionFile('prescription_verified_doc.pdf')}
              className="border-2 border-dashed border-navy-700 hover:border-cyanAccent-400 rounded-2xl p-6 text-center cursor-pointer transition bg-navy-850/50"
            >
              <Upload className="h-8 w-8 text-cyanAccent-400 mx-auto mb-2" />
              {prescriptionFile ? (
                <div className="space-y-1">
                  <p className="text-emerald-400 font-bold flex items-center justify-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{prescriptionFile} attached</span>
                  </p>
                  <p className="text-[10px] text-slate-400">Click to change file</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-slate-200 font-bold">Click to browse or drop doctor prescription here</p>
                  <p className="text-[10px] text-slate-400">Supports PDF, JPG, PNG up to 10 MB</p>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-navy-850 border border-navy-800 text-[11px] text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">Verification Guarantee:</p>
              <p>• Verified by licensed on-duty clinical pharmacist</p>
              <p>• ABDM & DISHA compliant end-to-end encryption</p>
              <p>• No medicine dispensed without pharmacist sign-off</p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-navy-700">
              <Button variant="ghost" size="sm" onClick={() => setIsRxModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!prescriptionFile}
                onClick={() => {
                  setIsRxModalOpen(false);
                  handleCheckout();
                }}
              >
                Confirm & Proceed to Checkout
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* 9. Shopping Cart Drawer / Modal */}
      {isCartOpen && (
        <Modal
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          title={`Medicine Cart (${cart.reduce((a, b) => a + b.quantity, 0)} items)`}
          size="lg"
        >
          <div className="space-y-5 text-xs text-slate-300">
            {orderSuccess ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-white">Medicine Order Placed Successfully!</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Order ID: <strong>MV-MED-{Math.floor(100000 + Math.random() * 900000)}</strong>. The pharmacy has received your order and will confirm delivery via SMS.
                </p>
              </div>
            ) : cart.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <ShoppingBag className="h-10 w-10 text-slate-500 mx-auto" />
                <p className="text-sm font-bold text-white">Your cart is currently empty</p>
                <p className="text-xs text-slate-400">
                  Explore verified medicines and add discount items to your cart.
                </p>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="divide-y divide-navy-800 max-h-72 overflow-y-auto custom-scrollbar">
                  {cart.map((item) => (
                    <div key={item.medicine.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="space-y-0.5 truncate flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-white text-xs truncate">{item.medicine.name}</p>
                          {item.medicine.prescriptionRequired && (
                            <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-semibold">
                              Rx
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">
                          {item.selectedPharmacy.pharmacyName}
                        </p>
                        <div className="flex items-baseline gap-2 pt-0.5">
                          <span className="font-mono font-bold text-white text-xs">
                            ₹{(item.selectedPharmacy.sellingPrice * item.quantity).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 line-through">
                            ₹{(item.selectedPharmacy.mrp * item.quantity).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-semibold">
                            Save ₹{(item.selectedPharmacy.savings * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQuantity(item.medicine.id, -1)}
                          className="p-1 rounded bg-navy-800 hover:bg-navy-700 text-slate-300 border border-navy-700"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono font-bold text-white px-2">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.medicine.id, 1)}
                          className="p-1 rounded bg-navy-800 hover:bg-navy-700 text-slate-300 border border-navy-700"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Prescription Status Banner */}
                {requiresRxInCart && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-4 w-4" />
                      <span>{prescriptionFile ? 'Doctor Prescription Attached' : 'Requires Doctor Prescription'}</span>
                    </span>
                    <button
                      onClick={() => setIsRxModalOpen(true)}
                      className="text-xs font-bold underline hover:text-white"
                    >
                      {prescriptionFile ? 'View/Change' : 'Upload Now'}
                    </button>
                  </div>
                )}

                {/* Bill Summary */}
                <div className="p-4 rounded-2xl bg-navy-850 border border-navy-800 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Total MRP:</span>
                    <span className="font-mono">₹{totalMRP.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Total Discounts & Savings:</span>
                    <span className="font-mono">-₹{totalSavings.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Delivery Charges:</span>
                    <span className="font-mono text-emerald-400">FREE</span>
                  </div>
                  <div className="pt-2 border-t border-navy-700 flex justify-between text-sm font-bold text-white">
                    <span>Net Payable:</span>
                    <span className="font-mono text-cyanAccent-400 text-base">₹{totalSelling.toFixed(2)}</span>
                  </div>
                </div>

                {/* Checkout Trigger */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-navy-700">
                  <Button variant="ghost" size="sm" onClick={() => setIsCartOpen(false)}>
                    Continue Shopping
                  </Button>
                  <button
                    onClick={handleCheckout}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition hover:scale-105"
                  >
                    Place Verified Order (₹{totalSelling.toFixed(2)})
                  </button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
