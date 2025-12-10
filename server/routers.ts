import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Categories
  categories: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserCategories(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(100),
        type: z.enum(["income", "expense"]),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        icon: z.string().max(50).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createCategory({
          userId: ctx.user.id,
          ...input,
        });
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteCategory(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Incomes
  incomes: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserIncomes(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        name: z.string().min(1).max(200),
        amount: z.number().int().positive(),
        frequency: z.enum(["monthly", "annual", "one-time"]),
        monthsPerYear: z.number().int().min(1).max(12).optional(),
        isFixed: z.boolean().default(true),
        startDate: z.date(),
        endDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createIncome({
          userId: ctx.user.id,
          ...input,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        name: z.string().min(1).max(200).optional(),
        amount: z.number().int().positive().optional(),
        frequency: z.enum(["monthly", "annual", "one-time"]).optional(),
        monthsPerYear: z.number().int().min(1).max(12).optional(),
        isFixed: z.boolean().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateIncome(id, ctx.user.id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteIncome(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Expenses
  expenses: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserExpenses(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        name: z.string().min(1).max(200),
        amount: z.number().int().positive(),
        frequency: z.enum(["monthly", "annual", "one-time"]),
        isFixed: z.boolean().default(false),
        targetAmount: z.number().int().positive().optional(),
        startDate: z.date(),
        endDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createExpense({
          userId: ctx.user.id,
          ...input,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        name: z.string().min(1).max(200).optional(),
        amount: z.number().int().positive().optional(),
        frequency: z.enum(["monthly", "annual", "one-time"]).optional(),
        isFixed: z.boolean().optional(),
        targetAmount: z.number().int().positive().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateExpense(id, ctx.user.id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteExpense(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Debts
  debts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserDebts(ctx.user.id);
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getDebtById(input.id, ctx.user.id);
      }),
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(200),
        creditor: z.string().max(200).optional(),
        initialAmount: z.number().int().positive(),
        remainingAmount: z.number().int().positive(),
        monthlyPayment: z.number().int().positive(),
        interestRate: z.number().int().min(0).default(0),
        dueDate: z.date().optional(),
        status: z.enum(["active", "closed", "to_verify"]).default("active"),
        priority: z.number().int().default(0),
        accountNumber: z.string().max(100).optional(),
        contactInfo: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createDebt({
          userId: ctx.user.id,
          ...input,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).max(200).optional(),
        creditor: z.string().max(200).optional(),
        initialAmount: z.number().int().positive().optional(),
        remainingAmount: z.number().int().positive().optional(),
        monthlyPayment: z.number().int().positive().optional(),
        interestRate: z.number().int().min(0).optional(),
        dueDate: z.date().optional(),
        status: z.enum(["active", "closed", "to_verify"]).optional(),
        priority: z.number().int().optional(),
        accountNumber: z.string().max(100).optional(),
        contactInfo: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateDebt(id, ctx.user.id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteDebt(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Payments
  payments: router({
    listByDebt: protectedProcedure
      .input(z.object({ debtId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getDebtPayments(input.debtId, ctx.user.id);
      }),
    create: protectedProcedure
      .input(z.object({
        debtId: z.number(),
        amount: z.number().int().positive(),
        paymentDate: z.date(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Update debt remaining amount
        const debt = await db.getDebtById(input.debtId, ctx.user.id);
        if (debt) {
          const newRemaining = Math.max(0, debt.remainingAmount - input.amount);
          await db.updateDebt(input.debtId, ctx.user.id, {
            remainingAmount: newRemaining,
            status: newRemaining === 0 ? "closed" : debt.status,
          });
        }
        
        return db.createPayment({
          userId: ctx.user.id,
          ...input,
        });
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deletePayment(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Repayment Strategies
  strategies: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserStrategies(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(100),
        type: z.enum(["avalanche", "snowball", "custom"]),
        monthlyBudget: z.number().int().positive(),
        isActive: z.boolean().default(false),
      }))
      .mutation(async ({ ctx, input }) => {
        // Deactivate other strategies if this one is active
        if (input.isActive) {
          const strategies = await db.getUserStrategies(ctx.user.id);
          for (const strategy of strategies) {
            if (strategy.isActive) {
              await db.updateStrategy(strategy.id, ctx.user.id, { isActive: false });
            }
          }
        }
        
        return db.createStrategy({
          userId: ctx.user.id,
          ...input,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).max(100).optional(),
        type: z.enum(["avalanche", "snowball", "custom"]).optional(),
        monthlyBudget: z.number().int().positive().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        
        // Deactivate other strategies if this one is being activated
        if (data.isActive) {
          const strategies = await db.getUserStrategies(ctx.user.id);
          for (const strategy of strategies) {
            if (strategy.isActive && strategy.id !== id) {
              await db.updateStrategy(strategy.id, ctx.user.id, { isActive: false });
            }
          }
        }
        
        await db.updateStrategy(id, ctx.user.id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteStrategy(input.id, ctx.user.id);
        return { success: true };
      }),
    simulate: protectedProcedure
      .input(z.object({
        type: z.enum(["avalanche", "snowball", "custom"]),
        monthlyBudget: z.number().int().positive(),
        customPriorities: z.record(z.string(), z.number()).optional(), // debtId -> priority
      }))
      .query(async ({ ctx, input }) => {
        const debts = await db.getUserDebts(ctx.user.id);
        const activeDebts = debts.filter(d => d.status === "active");
        
        // Sort debts based on strategy
        let sortedDebts = [...activeDebts];
        if (input.type === "avalanche") {
          // Highest interest rate first
          sortedDebts.sort((a, b) => (b.interestRate || 0) - (a.interestRate || 0));
        } else if (input.type === "snowball") {
          // Smallest balance first
          sortedDebts.sort((a, b) => a.remainingAmount - b.remainingAmount);
        } else if (input.type === "custom" && input.customPriorities) {
          // Custom priority
          sortedDebts.sort((a, b) => {
            const priorityA = (input.customPriorities && input.customPriorities[String(a.id)]) || 0;
            const priorityB = (input.customPriorities && input.customPriorities[String(b.id)]) || 0;
            return priorityB - priorityA;
          });
        }
        
        // Simulate repayment
        const simulation = [];
        let month = 0;
        let remainingDebts = sortedDebts.map(d => ({
          ...d,
          remaining: d.remainingAmount,
        }));
        
        while (remainingDebts.some(d => d.remaining > 0) && month < 360) { // Max 30 years
          month++;
          let budget = input.monthlyBudget;
          
          // Pay minimum on all debts
          for (const debt of remainingDebts) {
            if (debt.remaining > 0) {
              const payment = Math.min(debt.monthlyPayment, debt.remaining);
              debt.remaining -= payment;
              budget -= payment;
            }
          }
          
          // Apply extra budget to first debt with remaining balance
          for (const debt of remainingDebts) {
            if (debt.remaining > 0 && budget > 0) {
              const extraPayment = Math.min(budget, debt.remaining);
              debt.remaining -= extraPayment;
              budget -= extraPayment;
              break;
            }
          }
          
          simulation.push({
            month,
            totalRemaining: remainingDebts.reduce((sum, d) => sum + d.remaining, 0),
            debts: remainingDebts.map(d => ({
              id: d.id,
              name: d.name,
              remaining: d.remaining,
            })),
          });
        }
        
        return {
          monthsToPayoff: month,
          yearsToPayoff: (month / 12).toFixed(1),
          totalPaid: sortedDebts.reduce((sum, d) => sum + d.remainingAmount, 0),
          simulation: simulation.filter((_, i) => i % 3 === 0 || i === simulation.length - 1), // Return every 3rd month
        };
      }),
  }),

  // Dashboard
  dashboard: router({
    summary: protectedProcedure.query(async ({ ctx }) => {
      const incomes = await db.getUserIncomes(ctx.user.id);
      const expenses = await db.getUserExpenses(ctx.user.id);
      const debts = await db.getUserDebts(ctx.user.id);
      
      // Calculate monthly totals
      const monthlyIncome = incomes
        .filter(i => !i.endDate || new Date(i.endDate) > new Date())
        .reduce((sum, i) => {
          if (i.frequency === "monthly") return sum + i.amount;
          if (i.frequency === "annual") return sum + (i.amount / 12);
          return sum;
        }, 0);
      
      const monthlyExpenses = expenses
        .filter(e => !e.endDate || new Date(e.endDate) > new Date())
        .reduce((sum, e) => {
          if (e.frequency === "monthly") return sum + e.amount;
          if (e.frequency === "annual") return sum + (e.amount / 12);
          return sum;
        }, 0);
      
      const totalDebt = debts
        .filter(d => d.status === "active")
        .reduce((sum, d) => sum + d.remainingAmount, 0);
      
      const monthlyDebtPayments = debts
        .filter(d => d.status === "active")
        .reduce((sum, d) => sum + d.monthlyPayment, 0);
      
      const balance = monthlyIncome - monthlyExpenses - monthlyDebtPayments;
      
      return {
        monthlyIncome,
        monthlyExpenses,
        monthlyDebtPayments,
        balance,
        annualIncome: monthlyIncome * 12,
        annualExpenses: monthlyExpenses * 12,
        totalDebt,
        incomeCount: incomes.length,
        expenseCount: expenses.length,
        debtCount: debts.filter(d => d.status === "active").length,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
