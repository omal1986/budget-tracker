import { eq, and, desc, asc, sum, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  categories, InsertCategory,
  incomes, InsertIncome,
  expenses, InsertExpense,
  debts, InsertDebt,
  payments, InsertPayment,
  repaymentStrategies, InsertRepaymentStrategy,
  monthlySnapshots, InsertMonthlySnapshot
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Categories
export async function getUserCategories(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).where(eq(categories.userId, userId));
}

export async function createCategory(category: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(categories).values(category);
  return result;
}

export async function deleteCategory(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(categories).where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

// Incomes
export async function getUserIncomes(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const results = await db
    .select({
      id: incomes.id,
      userId: incomes.userId,
      categoryId: incomes.categoryId,
      name: incomes.name,
      amount: incomes.amount,
      frequency: incomes.frequency,
      monthsPerYear: incomes.monthsPerYear,
      isFixed: incomes.isFixed,
      startDate: incomes.startDate,
      endDate: incomes.endDate,
      notes: incomes.notes,
      createdAt: incomes.createdAt,
      updatedAt: incomes.updatedAt,
      category: categories,
    })
    .from(incomes)
    .leftJoin(categories, eq(incomes.categoryId, categories.id))
    .where(eq(incomes.userId, userId))
    .orderBy(desc(incomes.createdAt));
  return results;
}

export async function createIncome(income: InsertIncome) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(incomes).values(income);
  return result;
}

export async function updateIncome(id: number, userId: number, data: Partial<InsertIncome>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(incomes).set(data).where(and(eq(incomes.id, id), eq(incomes.userId, userId)));
}

export async function deleteIncome(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(incomes).where(and(eq(incomes.id, id), eq(incomes.userId, userId)));
}

// Expenses
export async function getUserExpenses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const results = await db
    .select({
      id: expenses.id,
      userId: expenses.userId,
      categoryId: expenses.categoryId,
      name: expenses.name,
      amount: expenses.amount,
      targetAmount: expenses.targetAmount,
      frequency: expenses.frequency,
      isFixed: expenses.isFixed,
      startDate: expenses.startDate,
      endDate: expenses.endDate,
      notes: expenses.notes,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt,
      category: categories,
    })
    .from(expenses)
    .leftJoin(categories, eq(expenses.categoryId, categories.id))
    .where(eq(expenses.userId, userId))
    .orderBy(desc(expenses.createdAt));
  return results;
}

export async function createExpense(expense: InsertExpense) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(expenses).values(expense);
  return result;
}

export async function updateExpense(id: number, userId: number, data: Partial<InsertExpense>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(expenses).set(data).where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
}

export async function deleteExpense(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(expenses).where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
}

// Debts
export async function getUserDebts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(debts).where(eq(debts.userId, userId)).orderBy(desc(debts.createdAt));
}

export async function getDebtById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(debts).where(and(eq(debts.id, id), eq(debts.userId, userId))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createDebt(debt: InsertDebt) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(debts).values(debt);
  return result;
}

export async function updateDebt(id: number, userId: number, data: Partial<InsertDebt>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(debts).set(data).where(and(eq(debts.id, id), eq(debts.userId, userId)));
}

export async function deleteDebt(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(debts).where(and(eq(debts.id, id), eq(debts.userId, userId)));
}

// Payments
export async function getDebtPayments(debtId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).where(and(eq(payments.debtId, debtId), eq(payments.userId, userId))).orderBy(desc(payments.paymentDate));
}

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(payments).values(payment);
  return result;
}

export async function deletePayment(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(payments).where(and(eq(payments.id, id), eq(payments.userId, userId)));
}

// Repayment Strategies
export async function getUserStrategies(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(repaymentStrategies).where(eq(repaymentStrategies.userId, userId)).orderBy(desc(repaymentStrategies.createdAt));
}

export async function createStrategy(strategy: InsertRepaymentStrategy) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(repaymentStrategies).values(strategy);
  return result;
}

export async function updateStrategy(id: number, userId: number, data: Partial<InsertRepaymentStrategy>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(repaymentStrategies).set(data).where(and(eq(repaymentStrategies.id, id), eq(repaymentStrategies.userId, userId)));
}

export async function deleteStrategy(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(repaymentStrategies).where(and(eq(repaymentStrategies.id, id), eq(repaymentStrategies.userId, userId)));
}

// Monthly Snapshots
export async function getUserSnapshots(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(monthlySnapshots).where(eq(monthlySnapshots.userId, userId)).orderBy(desc(monthlySnapshots.year), desc(monthlySnapshots.month));
}

export async function createSnapshot(snapshot: InsertMonthlySnapshot) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(monthlySnapshots).values(snapshot);
  return result;
}
