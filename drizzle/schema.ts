import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Categories for income and expenses
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  type: mysqlEnum("type", ["income", "expense"]).notNull(),
  color: varchar("color", { length: 7 }).notNull(), // Hex color code
  icon: varchar("icon", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Income entries (both fixed and variable)
 */
export const incomes = mysqlTable("incomes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId"),
  name: varchar("name", { length: 200 }).notNull(),
  amount: int("amount").notNull(), // Amount in cents to avoid decimal issues
  frequency: mysqlEnum("frequency", ["monthly", "annual", "one-time"]).notNull(),
  monthsPerYear: int("monthsPerYear").default(12), // For partial year incomes
  isFixed: boolean("isFixed").default(true).notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Income = typeof incomes.$inferSelect;
export type InsertIncome = typeof incomes.$inferInsert;

/**
 * Expense entries (both fixed and variable)
 */
export const expenses = mysqlTable("expenses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId"),
  name: varchar("name", { length: 200 }).notNull(),
  amount: int("amount").notNull(), // Amount in cents
  frequency: mysqlEnum("frequency", ["monthly", "annual", "one-time"]).notNull(),
  isFixed: boolean("isFixed").default(false).notNull(),
  targetAmount: int("targetAmount"), // For reduction goals
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = typeof expenses.$inferInsert;

/**
 * Debts and payment plans
 */
export const debts = mysqlTable("debts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  creditor: varchar("creditor", { length: 200 }),
  initialAmount: int("initialAmount").notNull(), // Amount in cents
  remainingAmount: int("remainingAmount").notNull(), // Amount in cents
  monthlyPayment: int("monthlyPayment").notNull(), // Amount in cents
  interestRate: int("interestRate").default(0), // Interest rate in basis points (e.g., 500 = 5%)
  dueDate: timestamp("dueDate"),
  status: mysqlEnum("status", ["active", "closed", "to_verify"]).default("active").notNull(),
  priority: int("priority").default(0), // For custom repayment strategies
  accountNumber: varchar("accountNumber", { length: 100 }),
  contactInfo: text("contactInfo"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Debt = typeof debts.$inferSelect;
export type InsertDebt = typeof debts.$inferInsert;

/**
 * Payment history for debts
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  debtId: int("debtId").notNull(),
  userId: int("userId").notNull(),
  amount: int("amount").notNull(), // Amount in cents
  paymentDate: timestamp("paymentDate").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Repayment strategies
 */
export const repaymentStrategies = mysqlTable("repaymentStrategies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  type: mysqlEnum("type", ["avalanche", "snowball", "custom"]).notNull(),
  monthlyBudget: int("monthlyBudget").notNull(), // Amount in cents
  isActive: boolean("isActive").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RepaymentStrategy = typeof repaymentStrategies.$inferSelect;
export type InsertRepaymentStrategy = typeof repaymentStrategies.$inferInsert;

/**
 * Monthly budget snapshots for tracking
 */
export const monthlySnapshots = mysqlTable("monthlySnapshots", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  month: int("month").notNull(), // 1-12
  year: int("year").notNull(),
  totalIncome: int("totalIncome").notNull(), // Amount in cents
  totalExpenses: int("totalExpenses").notNull(), // Amount in cents
  totalDebtPayments: int("totalDebtPayments").notNull(), // Amount in cents
  balance: int("balance").notNull(), // Amount in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MonthlySnapshot = typeof monthlySnapshots.$inferSelect;
export type InsertMonthlySnapshot = typeof monthlySnapshots.$inferInsert;
