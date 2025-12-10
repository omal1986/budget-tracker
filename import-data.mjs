import { drizzle } from "drizzle-orm/mysql2";
import { incomes, expenses, debts } from "./drizzle/schema.js";
import dotenv from "dotenv";

dotenv.config();

const db = drizzle(process.env.DATABASE_URL);

// ID utilisateur - à remplacer par l'ID réel après connexion
const USER_ID = 1;

async function importData() {
  console.log("🚀 Début de l'import des données...\n");

  try {
    // ===== ENTRÉES =====
    console.log("📥 Import des entrées...");
    
    const incomesData = [
      {
        userId: USER_ID,
        name: "Salaire",
        amount: 405600, // 4056€ en centimes
        frequency: "monthly",
        monthsPerYear: 12,
        isFixed: true,
        startDate: new Date("2024-10-01"),
      },
      {
        userId: USER_ID,
        name: "Allocations",
        amount: 53400, // 534€
        frequency: "monthly",
        monthsPerYear: 12,
        isFixed: true,
        startDate: new Date("2024-10-01"),
      },
      {
        userId: USER_ID,
        name: "Défraiement Soum",
        amount: 20000, // 200€
        frequency: "monthly",
        monthsPerYear: 8,
        isFixed: true,
        startDate: new Date("2024-10-01"),
      },
      {
        userId: USER_ID,
        name: "Pécule etc Impôt",
        amount: 230000, // 2300€
        frequency: "annual",
        monthsPerYear: 2,
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Défraiement Omar",
        amount: 20000, // 200€
        frequency: "monthly",
        monthsPerYear: 8,
        isFixed: true,
        startDate: new Date("2024-10-01"),
      },
      {
        userId: USER_ID,
        name: "Formation (IA)",
        amount: 560000, // 5600€
        frequency: "annual",
        monthsPerYear: 4,
        isFixed: false,
        startDate: new Date("2024-01-01"),
      },
    ];

    for (const income of incomesData) {
      await db.insert(incomes).values(income);
    }
    console.log(`✅ ${incomesData.length} entrées importées\n`);

    // ===== DÉPENSES FIXES =====
    console.log("💰 Import des dépenses fixes...");
    
    const fixedExpensesData = [
      {
        userId: USER_ID,
        name: "Loyer + Charges",
        amount: 92000, // 920€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Régularisation charges",
        amount: 8000, // 80€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Eau",
        amount: 2500, // 25€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Gaz",
        amount: 8500, // 85€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Assurances maison",
        amount: 2200, // 22€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Téléphone + Internet",
        amount: 15300, // 153€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Voiture (traite)",
        amount: 26600, // 266€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
        endDate: new Date("2025-08-31"),
        notes: "Reste 6 mois",
      },
      {
        userId: USER_ID,
        name: "Assurances Voiture",
        amount: 14700, // 147€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Fond du logement",
        amount: 2000, // 20€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Taxe roulage",
        amount: 30000, // 300€
        frequency: "annual",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Cotisation (COT)",
        amount: 45000, // 450€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "EPI",
        amount: 47000, // 470€
        frequency: "monthly",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "A6 Asmae",
        amount: 55000, // 550€
        frequency: "annual",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Nahl",
        amount: 60000, // 600€
        frequency: "annual",
        isFixed: true,
        startDate: new Date("2024-01-01"),
      },
    ];

    for (const expense of fixedExpensesData) {
      await db.insert(expenses).values(expense);
    }
    console.log(`✅ ${fixedExpensesData.length} dépenses fixes importées\n`);

    // ===== DÉPENSES VARIABLES =====
    console.log("🛒 Import des dépenses variables...");
    
    const variableExpensesData = [
      {
        userId: USER_ID,
        name: "Essence",
        amount: 20000, // 200€
        frequency: "monthly",
        isFixed: false,
        targetAmount: 18600, // Objectif 186€
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Nourriture (Épicerie + Supermarchés)",
        amount: 82000, // 820€
        frequency: "monthly",
        isFixed: false,
        targetAmount: 60000, // Objectif 600€
        startDate: new Date("2024-01-01"),
        notes: "Aldi, Delhaize, Colruyt, Boucherie",
      },
      {
        userId: USER_ID,
        name: "Restaurants",
        amount: 52300, // 523€
        frequency: "monthly",
        isFixed: false,
        targetAmount: 35000, // Objectif 350€
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Parking",
        amount: 8000, // 80€
        frequency: "monthly",
        isFixed: false,
        targetAmount: 4000, // Objectif 40€
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Mobilité (STIB, Dott, Poppy)",
        amount: 25440, // 254.4€
        frequency: "monthly",
        isFixed: false,
        targetAmount: 4000, // Objectif 40€ (garder que Dott)
        startDate: new Date("2024-01-01"),
        notes: "Réduire Poppy, garder uniquement Dott",
      },
    ];

    for (const expense of variableExpensesData) {
      await db.insert(expenses).values(expense);
    }
    console.log(`✅ ${variableExpensesData.length} dépenses variables importées\n`);

    // ===== DETTES ET PLANS DE PAIEMENT =====
    console.log("💳 Import des dettes et plans de paiement...");
    
    const debtsData = [
      {
        userId: USER_ID,
        name: "Hôpital Eurofides Saint Jean (Soum)",
        creditor: "Eurofides",
        initialAmount: 130000, // 1300€
        remainingAmount: 0,
        monthlyPayment: 7500, // 75€
        interestRate: 0,
        status: "closed",
        notes: "Clôturé en avril 2025",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Caillau Vanham Hôpital (Omar)",
        creditor: "Caillau Vanham",
        initialAmount: 223800, // 2238€
        remainingAmount: 58800, // 588€
        monthlyPayment: 7500, // 75€
        interestRate: 0,
        status: "to_verify",
        accountNumber: "Fortis OP",
        notes: "Plus rien payé depuis juin, à rappeler",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "École MASS TCM",
        creditor: "École MASS",
        initialAmount: 47500, // 475€
        remainingAmount: 11000, // 110€
        monthlyPayment: 4000, // 40€
        interestRate: 0,
        status: "closed",
        notes: "Clôturé le 07/05/25",
        startDate: new Date("2024-02-01"),
      },
      {
        userId: USER_ID,
        name: "Leroy Merlin - Plan 1",
        creditor: "Leroy Merlin",
        initialAmount: 32900, // 329€
        remainingAmount: 4928, // 49.28€
        monthlyPayment: 2000, // 20€
        interestRate: 0,
        status: "to_verify",
        notes: "À appeler d'urgence pour vérifier si fini",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Leroy Merlin - Plan 2",
        creditor: "Leroy Merlin",
        initialAmount: 30500, // 305€
        remainingAmount: 6300, // 63€
        monthlyPayment: 2000, // 20€
        interestRate: 0,
        status: "to_verify",
        notes: "À appeler d'urgence pour vérifier",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Leroy Merlin - Plan 3",
        creditor: "Leroy Merlin",
        initialAmount: 55300, // 553€
        remainingAmount: 164000, // 1640€
        monthlyPayment: 5000, // 50€
        interestRate: 0,
        status: "active",
        notes: "Paiement le 22 de chaque mois",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Leroy Saint-Gilles",
        creditor: "Leroy Merlin",
        initialAmount: 33449, // 334.49€
        remainingAmount: 33449,
        monthlyPayment: 11150, // 111.50€
        interestRate: 0,
        status: "active",
        notes: "Premier paiement 07/05",
        startDate: new Date("2025-05-07"),
      },
      {
        userId: USER_ID,
        name: "Massillon Ethias",
        creditor: "Ethias",
        initialAmount: 50000, // Estimation
        remainingAmount: 0,
        monthlyPayment: 5000, // 50€
        interestRate: 0,
        status: "to_verify",
        notes: "Fini, à checker si autres dossiers, trop payé",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Ville de Bruxelles (Bordeaux)",
        creditor: "Ville de Bruxelles",
        initialAmount: 19000, // 190€
        remainingAmount: 8600, // 86€
        monthlyPayment: 8600,
        interestRate: 0,
        status: "to_verify",
        dueDate: new Date("2025-03-03"),
        notes: "Dernier paiement le 03 mars, à contacter pour s'assurer clôture",
        startDate: new Date("2025-02-01"),
      },
      {
        userId: USER_ID,
        name: "Modero - Dossier 1",
        creditor: "Modero",
        initialAmount: 150000, // Estimation
        remainingAmount: 135500, // 1355€
        monthlyPayment: 2500, // 25€
        interestRate: 0,
        status: "to_verify",
        accountNumber: "910/8184/44973",
        notes: "À checker tous les dossiers",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Modero - Dossier 2",
        creditor: "Modero",
        initialAmount: 100000, // Estimation
        remainingAmount: 100000,
        monthlyPayment: 5000, // 50€
        interestRate: 0,
        status: "to_verify",
        accountNumber: "Fortis OP",
        notes: "Nouveau dossier à checker",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Modero - Dossier 3",
        creditor: "Modero",
        initialAmount: 100000, // Estimation
        remainingAmount: 100000,
        monthlyPayment: 5000, // 50€
        interestRate: 0,
        status: "to_verify",
        accountNumber: "Fortis OP",
        notes: "Nouveau dossier à checker",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Legal Recovery 4411",
        creditor: "Legal Recovery",
        initialAmount: 15000, // 150€
        remainingAmount: 7500, // 75€
        monthlyPayment: 7500,
        interestRate: 0,
        status: "active",
        accountNumber: "BE04-0689-3040-5031",
        dueDate: new Date("2025-05-07"),
        notes: "Payé 75€ le 07/05, à contacter",
        startDate: new Date("2025-02-01"),
      },
      {
        userId: USER_ID,
        name: "IRC",
        creditor: "IRC",
        initialAmount: 12000, // Estimation
        remainingAmount: 0,
        monthlyPayment: 1000, // 10€
        interestRate: 0,
        status: "to_verify",
        accountNumber: "1247939-0",
        notes: "Clôturé, à vérifier combien payé",
        startDate: new Date("2024-01-01"),
      },
      {
        userId: USER_ID,
        name: "Amex",
        creditor: "American Express",
        initialAmount: 30000, // 300€
        remainingAmount: 30000,
        monthlyPayment: 3000, // 30€
        interestRate: 0,
        status: "to_verify",
        notes: "En cours, à vérifier reste et mensualité",
        startDate: new Date("2025-01-01"),
      },
      {
        userId: USER_ID,
        name: "Amendes SPF",
        creditor: "SPF",
        initialAmount: 23961, // 239.61€
        remainingAmount: 23961,
        monthlyPayment: 2000, // 20€
        interestRate: 0,
        status: "active",
        startDate: new Date("2025-05-01"),
      },
      {
        userId: USER_ID,
        name: "Amende Belfius 1",
        creditor: "Belfius",
        initialAmount: 24500, // 245€
        remainingAmount: 24500,
        monthlyPayment: 4000, // 40€
        interestRate: 0,
        status: "active",
        notes: "En 6x, premier versement 08/05/25",
        startDate: new Date("2025-05-08"),
      },
      {
        userId: USER_ID,
        name: "Amende Belfius 2",
        creditor: "Belfius",
        initialAmount: 24500, // 245€
        remainingAmount: 24500,
        monthlyPayment: 4000, // 40€
        interestRate: 0,
        status: "active",
        notes: "En 6x, premier versement 08/05/25",
        startDate: new Date("2025-05-08"),
      },
      {
        userId: USER_ID,
        name: "Iuris (Total Energie)",
        creditor: "Iuris",
        initialAmount: 81900, // 819€
        remainingAmount: 81900,
        monthlyPayment: 7300, // 73€
        interestRate: 0,
        status: "to_verify",
        notes: "Contacté le 07/05, attente email, à recontacter urgent",
        startDate: new Date("2025-02-01"),
      },
      {
        userId: USER_ID,
        name: "Modero Parking",
        creditor: "Modero",
        initialAmount: 14568, // 145.68€
        remainingAmount: 14568,
        monthlyPayment: 2428, // 24.28€
        interestRate: 0,
        status: "active",
        accountNumber: "910/8184/44973",
        notes: "6x début décembre 08",
        startDate: new Date("2024-12-01"),
      },
      {
        userId: USER_ID,
        name: "Vivaqua Modero",
        creditor: "Modero",
        initialAmount: 91800, // 918€
        remainingAmount: 91800,
        monthlyPayment: 7652, // 76.52€
        interestRate: 0,
        status: "active",
        accountNumber: "911 6229 33873",
        notes: "12x début décembre 08",
        startDate: new Date("2024-12-01"),
      },
      {
        userId: USER_ID,
        name: "Robert Ronny Taxe Roulage 1",
        creditor: "Robert Ronny",
        initialAmount: 102629, // 1026.29€
        remainingAmount: 102629,
        monthlyPayment: 5000, // 50€
        interestRate: 0,
        status: "to_verify",
        notes: "Ordre permanent Belfius, payé au 02/12 (5x), montant trop élevé à vérifier",
        startDate: new Date("2024-12-02"),
      },
      {
        userId: USER_ID,
        name: "Robert Ronny Taxe Roulage 2",
        creditor: "Robert Ronny",
        initialAmount: 146365, // 1463.65€
        remainingAmount: 146365,
        monthlyPayment: 5000, // 50€
        interestRate: 0,
        status: "to_verify",
        notes: "Ordre permanent Fortis, payé au 04/12 (3x)",
        startDate: new Date("2024-12-04"),
      },
      {
        userId: USER_ID,
        name: "Eurofides Saint Jean",
        creditor: "Eurofides",
        initialAmount: 42745, // 427.45€
        remainingAmount: 42745,
        monthlyPayment: 3000, // 30€
        interestRate: 0,
        status: "to_verify",
        notes: "32€ le 12/11 en ligne à vérifier + 1 ordre permanent au 02/12",
        startDate: new Date("2024-11-12"),
      },
      {
        userId: USER_ID,
        name: "UZ Bruxelles",
        creditor: "UZ Bruxelles",
        initialAmount: 14000, // 140€
        remainingAmount: 14000,
        monthlyPayment: 14000,
        interestRate: 0,
        status: "to_verify",
        contactInfo: "0800 230 69",
        notes: "À contacter",
        startDate: new Date("2025-01-01"),
      },
    ];

    for (const debt of debtsData) {
      await db.insert(debts).values(debt);
    }
    console.log(`✅ ${debtsData.length} dettes/plans de paiement importés\n`);

    console.log("✅ Import terminé avec succès !");
    console.log("\n📊 Résumé :");
    console.log(`   - ${incomesData.length} entrées`);
    console.log(`   - ${fixedExpensesData.length + variableExpensesData.length} dépenses`);
    console.log(`   - ${debtsData.length} dettes/plans de paiement`);
    
  } catch (error) {
    console.error("❌ Erreur lors de l'import :", error);
    throw error;
  }
}

importData()
  .then(() => {
    console.log("\n🎉 Toutes vos données ont été importées dans Budget Tracker !");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Échec de l'import :", error);
    process.exit(1);
  });
