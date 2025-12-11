import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Recommendations from "@/components/Recommendations";
import { TrendingUp, TrendingDown, Wallet, CreditCard, PiggyBank, AlertCircle } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  description 
}: { 
  title: string; 
  value: string; 
  icon: any; 
  trend?: "up" | "down" | "neutral";
  description?: string;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="stat-label text-xs">{title}</p>
          <div className="flex items-baseline gap-2 mt-3">
            <p className={`stat-value ${
              trend === "up" ? "amount-positive" : 
              trend === "down" ? "amount-negative" : 
              "text-foreground"
            }`}>
              {value}
            </p>
            {trend === "up" && <TrendingUp className="w-4 h-4 text-accent" />}
            {trend === "down" && <TrendingDown className="w-4 h-4 text-destructive" />}
          </div>
          {description && (
            <p className="text-xs text-muted-foreground mt-2">{description}</p>
          )}
        </div>
        <div className="p-2.5 bg-primary/8 rounded-xl">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading } = trpc.dashboard.summary.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Aucune donnée disponible</p>
        </div>
      </div>
    );
  }

  const balance = summary.balance;
  const balanceTrend = balance > 0 ? "up" : balance < 0 ? "down" : "neutral";

  // Data for charts avec couleurs distinctes FORCÉES
  const COLORS = {
    green: "#10b981",  // Vert pour entrées
    red: "#ef4444",    // Rouge pour dépenses
    orange: "#f59e0b", // Orange pour dettes
    blue: "#3b82f6",   // Bleu pour projections
  };
  
  const monthlyData = [
    { name: "Entrées", value: summary.monthlyIncome, fill: COLORS.green },
    { name: "Dépenses", value: summary.monthlyExpenses, fill: COLORS.red },
    { name: "Dettes", value: summary.monthlyDebtPayments, fill: COLORS.orange },
  ];

  const comparisonData = [
    {
      category: "Mensuel",
      entrées: summary.monthlyIncome / 100,
      sorties: (summary.monthlyExpenses + summary.monthlyDebtPayments) / 100,
    },
    {
      category: "Annuel",
      entrées: summary.annualIncome / 100,
      sorties: (summary.annualExpenses + (summary.monthlyDebtPayments * 12)) / 100,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tableau de Bord</h1>
        <p className="text-muted-foreground mt-1">
          Vue d'ensemble de votre situation financière
        </p>
      </div>

      {/* Stats Cards - Vue Claire des Flux */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Entrées Mensuelles"
          value={formatCurrency(summary.monthlyIncome)}
          icon={TrendingUp}
          trend="up"
          description={`${summary.incomeCount} source(s) de revenus`}
        />
        <StatCard
          title="Dépenses Mensuelles"
          value={formatCurrency(summary.monthlyExpenses)}
          icon={TrendingDown}
          trend="down"
          description={`${summary.expenseCount} poste(s) de dépenses`}
        />
        <StatCard
          title="Remboursements Dettes"
          value={formatCurrency(summary.monthlyDebtPayments)}
          icon={CreditCard}
          trend="down"
          description={`${summary.debtCount} dette(s) active(s)`}
        />
        <StatCard
          title="Solde Disponible Réel"
          value={formatCurrency(balance - summary.monthlyDebtPayments)}
          icon={Wallet}
          trend={balance - summary.monthlyDebtPayments > 0 ? "up" : "down"}
          description="Après tout (entrées - dépenses - dettes)"
        />
        <StatCard
          title="Dettes Totales Restantes"
          value={formatCurrency(summary.totalDebt)}
          icon={PiggyBank}
          description={`${summary.debtCount} dette(s) active(s)`}
        />
      </div>

      {/* Recommendations */}
      <Recommendations />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Monthly Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Répartition Mensuelle</CardTitle>
            <CardDescription>
              Distribution de vos flux financiers mensuels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={monthlyData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                  outerRadius={80}
                  dataKey="value"
                >
                  {monthlyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bar Chart - Income vs Expenses */}
        <Card>
          <CardHeader>
            <CardTitle>Entrées vs Sorties</CardTitle>
            <CardDescription>
              Comparaison mensuelle et annuelle
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(2)} €`} />
                <Legend />
                <Bar dataKey="entrées" fill={COLORS.green} name="Entrées" />
                <Bar dataKey="sorties" fill={COLORS.red} name="Sorties" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Annual Projection */}
      <Card>
        <CardHeader>
          <CardTitle>Projection Annuelle</CardTitle>
          <CardDescription>
            Estimation de votre situation financière sur 12 mois
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground font-medium mb-2">Revenus Annuels</p>
              <p className="text-2xl font-bold text-accent">{formatCurrency(summary.annualIncome)}</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground font-medium mb-2">Dépenses Annuelles</p>
              <p className="text-2xl font-bold text-destructive">
                {formatCurrency(summary.annualExpenses + (summary.monthlyDebtPayments * 12))}
              </p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground font-medium mb-2">Solde Annuel</p>
              <p className={`text-2xl font-bold ${balance * 12 > 0 ? 'text-accent' : 'text-destructive'}`}>
                {formatCurrency(balance * 12)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
