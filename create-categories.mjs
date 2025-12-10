import { drizzle } from "drizzle-orm/mysql2";
import { categories, incomes, expenses } from "./drizzle/schema.js";
import { eq } from "drizzle-orm";
import dotenv from "dotenv";

dotenv.config();

const db = drizzle(process.env.DATABASE_URL);
const USER_ID = 1;

async function createCategories() {
  console.log("🎨 Création des catégories personnalisées...\n");

  try {
    // Définir les catégories basées sur les données
    const categoryData = [
      // Catégories pour les ENTRÉES
      {
        userId: USER_ID,
        name: "Salaire",
        type: "income",
        color: "#10b981", // Vert
        icon: "💼",
        description: "Revenus du travail principal",
      },
      {
        userId: USER_ID,
        name: "Allocations",
        type: "income",
        color: "#3b82f6", // Bleu
        icon: "👨‍👩‍👧‍👦",
        description: "Allocations familiales et sociales",
      },
      {
        userId: USER_ID,
        name: "Défraiements",
        type: "income",
        color: "#8b5cf6", // Violet
        icon: "🚗",
        description: "Remboursements de frais professionnels",
      },
      {
        userId: USER_ID,
        name: "Formation",
        type: "income",
        color: "#f59e0b", // Orange
        icon: "📚",
        description: "Revenus de formations et enseignement",
      },
      {
        userId: USER_ID,
        name: "Autres revenus",
        type: "income",
        color: "#6366f1", // Indigo
        icon: "💰",
        description: "Pécules, primes et autres",
      },

      // Catégories pour les DÉPENSES
      {
        userId: USER_ID,
        name: "Logement",
        type: "expense",
        color: "#ef4444", // Rouge
        icon: "🏠",
        description: "Loyer, charges, eau, gaz",
      },
      {
        userId: USER_ID,
        name: "Assurances",
        type: "expense",
        color: "#ec4899", // Rose
        icon: "🛡️",
        description: "Assurances maison et voiture",
      },
      {
        userId: USER_ID,
        name: "Communication",
        type: "expense",
        color: "#14b8a6", // Turquoise
        icon: "📱",
        description: "Téléphone, internet",
      },
      {
        userId: USER_ID,
        name: "Transport",
        type: "expense",
        color: "#f97316", // Orange foncé
        icon: "🚙",
        description: "Voiture, essence, parking, mobilité",
      },
      {
        userId: USER_ID,
        name: "Alimentation",
        type: "expense",
        color: "#84cc16", // Vert citron
        icon: "🛒",
        description: "Courses, supermarchés, épicerie",
      },
      {
        userId: USER_ID,
        name: "Restaurants",
        type: "expense",
        color: "#f43f5e", // Rouge rose
        icon: "🍽️",
        description: "Repas au restaurant",
      },
      {
        userId: USER_ID,
        name: "Cotisations",
        type: "expense",
        color: "#a855f7", // Violet foncé
        icon: "📋",
        description: "Cotisations sociales et professionnelles",
      },
      {
        userId: USER_ID,
        name: "Enfants",
        type: "expense",
        color: "#06b6d4", // Cyan
        icon: "👶",
        description: "Dépenses liées aux enfants",
      },
      {
        userId: USER_ID,
        name: "Taxes",
        type: "expense",
        color: "#64748b", // Gris bleu
        icon: "🏛️",
        description: "Taxes et impôts divers",
      },
    ];

    // Créer les catégories
    const createdCategories = {};
    for (const cat of categoryData) {
      const [result] = await db.insert(categories).values(cat);
      createdCategories[cat.name] = result.insertId;
      console.log(`✅ Catégorie créée: ${cat.icon} ${cat.name} (${cat.type})`);
    }

    console.log(`\n📊 ${categoryData.length} catégories créées\n`);

    // Assigner les catégories aux ENTRÉES existantes
    console.log("🔗 Attribution des catégories aux entrées...\n");

    const incomeMapping = {
      "Salaire": "Salaire",
      "Allocations": "Allocations",
      "Défraiement Soum": "Défraiements",
      "Défraiement Omar": "Défraiements",
      "Formation (IA)": "Formation",
      "Pécule etc Impôt": "Autres revenus",
    };

    const allIncomes = await db.select().from(incomes).where(eq(incomes.userId, USER_ID));
    
    for (const income of allIncomes) {
      const categoryName = incomeMapping[income.name];
      if (categoryName && createdCategories[categoryName]) {
        await db.update(incomes)
          .set({ categoryId: createdCategories[categoryName] })
          .where(eq(incomes.id, income.id));
        console.log(`  ✓ ${income.name} → ${categoryName}`);
      }
    }

    // Assigner les catégories aux DÉPENSES existantes
    console.log("\n🔗 Attribution des catégories aux dépenses...\n");

    const expenseMapping = {
      "Loyer + Charges": "Logement",
      "Régularisation charges": "Logement",
      "Eau": "Logement",
      "Gaz": "Logement",
      "Fond du logement": "Logement",
      "Assurances maison": "Assurances",
      "Assurances Voiture": "Assurances",
      "Téléphone + Internet": "Communication",
      "Voiture (traite)": "Transport",
      "Essence": "Transport",
      "Parking": "Transport",
      "Mobilité (STIB, Dott, Poppy)": "Transport",
      "Taxe roulage": "Taxes",
      "Nourriture (Épicerie + Supermarchés)": "Alimentation",
      "Restaurants": "Restaurants",
      "Cotisation (COT)": "Cotisations",
      "EPI": "Cotisations",
      "A6 Asmae": "Enfants",
      "Nahl": "Enfants",
    };

    const allExpenses = await db.select().from(expenses).where(eq(expenses.userId, USER_ID));
    
    for (const expense of allExpenses) {
      const categoryName = expenseMapping[expense.name];
      if (categoryName && createdCategories[categoryName]) {
        await db.update(expenses)
          .set({ categoryId: createdCategories[categoryName] })
          .where(eq(expenses.id, expense.id));
        console.log(`  ✓ ${expense.name} → ${categoryName}`);
      }
    }

    console.log("\n✅ Attribution des catégories terminée !");
    console.log("\n📊 Résumé des catégories :");
    console.log(`   - ${categoryData.filter(c => c.type === "income").length} catégories d'entrées`);
    console.log(`   - ${categoryData.filter(c => c.type === "expense").length} catégories de dépenses`);
    console.log(`   - ${allIncomes.length} entrées catégorisées`);
    console.log(`   - ${allExpenses.length} dépenses catégorisées`);

  } catch (error) {
    console.error("❌ Erreur lors de la création des catégories :", error);
    throw error;
  }
}

createCategories()
  .then(() => {
    console.log("\n🎉 Catégories créées et assignées avec succès !");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Échec de la création des catégories :", error);
    process.exit(1);
  });
