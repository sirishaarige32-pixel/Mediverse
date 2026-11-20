import { Router, Request, Response } from 'express';

export const pharmacyRouter = Router();

const MOCK_MEDICINES = [
  {
    id: 'med-1',
    name: 'Telmisartan 40mg',
    brand: 'Telma 40',
    genericName: 'Telmisartan',
    activeIngredient: 'Telmisartan',
    strength: '40mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 15 tablets',
    mrp: 145.0,
    sellingPrice: 108.75,
    discountPercent: 25,
    savings: 36.25,
    pharmacyName: 'MedPlus Pharmacy, Jubilee Hills',
    pharmacyId: 'ph-1',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '2026-11-18',
    rating: 4.8,
    reviewsCount: 142,
    popularityScore: 95,
    category: 'CARDIOLOGY',
    manufacturer: 'Glenmark Pharmaceuticals',
    description: 'Angiotensin II receptor blocker used for management of hypertension.',
    pharmacyOfferings: [
      {
        pharmacyId: 'ph-1',
        pharmacyName: 'MedPlus Pharmacy, Jubilee Hills',
        isVerified: true,
        distanceKm: 1.2,
        sellingPrice: 108.75,
        mrp: 145.0,
        discountPercent: 25,
        savings: 36.25,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Within 2 hours',
      },
      {
        pharmacyId: 'ph-2',
        pharmacyName: 'Apollo Pharmacy, Film Nagar',
        isVerified: true,
        distanceKm: 2.1,
        sellingPrice: 116.0,
        mrp: 145.0,
        discountPercent: 20,
        savings: 29.0,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
        deliveryTime: 'Within 45 mins',
      },
    ],
  },
  {
    id: 'med-2',
    name: 'Metformin 500mg SR',
    brand: 'Glycomet 500 SR',
    genericName: 'Metformin Hydrochloride',
    activeIngredient: 'Metformin',
    strength: '500mg',
    dosageForm: 'TABLET',
    packSize: 'Strip of 20 tablets',
    mrp: 82.0,
    sellingPrice: 61.5,
    discountPercent: 25,
    savings: 20.5,
    pharmacyName: 'MedPlus Pharmacy, Jubilee Hills',
    pharmacyId: 'ph-1',
    stockStatus: 'IN_STOCK',
    prescriptionRequired: true,
    lastPriceUpdate: '2026-11-18',
    rating: 4.9,
    reviewsCount: 310,
    popularityScore: 98,
    category: 'DIABETES',
    manufacturer: 'USV Private Limited',
    description: 'Biguanide antihyperglycemic agent for Type 2 Diabetes.',
    pharmacyOfferings: [
      {
        pharmacyId: 'ph-1',
        pharmacyName: 'MedPlus Pharmacy, Jubilee Hills',
        isVerified: true,
        distanceKm: 1.2,
        sellingPrice: 61.5,
        mrp: 82.0,
        discountPercent: 25,
        savings: 20.5,
        stockStatus: 'IN_STOCK',
        deliveryAvailable: true,
      },
    ],
  },
];

// GET /api/v1/pharmacy/medicines
pharmacyRouter.get('/medicines', (req: Request, res: Response) => {
  const { query, category } = req.query;
  let result = MOCK_MEDICINES;

  if (query) {
    const q = (query as string).toLowerCase();
    result = result.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.activeIngredient.toLowerCase().includes(q)
    );
  }
  if (category && category !== 'ALL') {
    result = result.filter((m) => m.category === category);
  }

  return res.json({ success: true, medicines: result });
});

// GET /api/v1/pharmacy/medicines/:id
pharmacyRouter.get('/medicines/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const med = MOCK_MEDICINES.find((m) => m.id === id) || MOCK_MEDICINES[0];
  return res.json({ success: true, medicine: med });
});
