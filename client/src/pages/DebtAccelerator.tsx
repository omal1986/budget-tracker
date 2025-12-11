import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { trpc } from "@/lib/trpc";
import { Zap, TrendingDown, Calendar, DollarSign, Target } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

export default function DebtAccelerator() {
  const [extraBudget, setExtraBudget] = useState(0);
  
  const { data: summary } = trpc.dashboard.summary.useQuery();
  const { data: debts } = trpc.debts.list.useQuery();

  const availableBalance = summary 
    ? (summary.balance - summary.monthlyDebtPayments) 
    : 0;

  const activeDebts = debts?.filter(d => d.status === "active") || [];
  const totalDebt = activeDebts.reduce((sum, d) => sum + d.remainingAmount, 0);
  const currentMonthlyPayment = activeDebts.reduce((sum, d) => sum + d.monthlyPayment, 0);

  // Calcul du scénario normal
  const normalScenario = calculateRepaymentScenario(activeDebts, 0);
  
  // Calcul du scénario accéléré
  const acceleratedScenario = calculateRepaymentScenario(activeDebts, extraBudget);

  const monthsSaved = normalScenario.months - acceleratedScenario.months;
  const interestSaved = normalScenario.totalInterest - acceleratedScenario.totalInterest;

  // Données pour le graphique
  const chartData = [];
  const maxMonths = Math.max(normalScenario.months, acceleratedScenario.months);
  for (let i = 0; i <= maxMonths; i++) {
    chartData.push({
      mois: i,
      normal: Math.max(0, totalDebt - (currentMonthlyPayment * i)),
      accéléré: Math.max(0, totalDebt - ((currentMonthlyPayment + extraBudget) * i)),
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Accélérateur de Remboursement</h1>
        <p className="text-muted-foreground mt-1">
          Simulez l'impact d'un budget supplémentaire sur vos dettes
        </p>
      </div>

      {/* Current Situation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Dettes Totales</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-destructive">{formatCurrency(totalDebt)}</p>
            <p className="text-xs text-muted-foreground mt-1">{activeDebts.length} dette(s) active(s)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Remboursement Mensuel Actuel</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(currentMonthlyPayment)}</p>
            <p className="text-xs text-muted-foreground mt-1">Paiements minimums</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Solde Disponible</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-accent">{formatCurrency(availableBalance)}</p>
            <p className="text-xs text-muted-foreground mt-1">Après toutes les dépenses</p>
          </CardContent>
        </Card>
      </div>

      {/* Budget Slider */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Budget Supplémentaire pour Accélérer
          </CardTitle>
          <CardDescription>
            Ajustez le montant mensuel supplémentaire que vous pouvez consacrer au remboursement
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-4">
              <Label>Montant supplémentaire mensuel</Label>
              <Input
                type="number"
                value={extraBudget / 100}
                onChange={(e) => setExtraBudget(Math.round(parseFloat(e.target.value || "0") * 100))}
                className="w-32 text-right"
              />
            </div>
            <Slider
              value={[extraBudget]}
              onValueChange={([value]) => setExtraBudget(value)}
              max={availableBalance}
              step={1000}
              className="mb-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 €</span>
              <span>{formatCurrency(availableBalance)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Remboursement Total Mensuel</p>
              <p className="text-3xl font-bold text-accent">
                {formatCurrency(currentMonthlyPayment + extraBudget)}
              </p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Reste Disponible</p>
              <p className="text-3xl font-bold">
                {formatCurrency(availableBalance - extraBudget)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Normal Scenario */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5" />
              Scénario Normal
            </CardTitle>
            <CardDescription>Sans budget supplémentaire</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Durée de remboursement</p>
              <p className="text-3xl font-bold flex items-center gap-2">
                <Calendar className="w-6 h-6" />
                {normalScenario.months} mois
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {(normalScenario.months / 12).toFixed(1)} années
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Intérêts totaux estimés</p>
              <p className="text-2xl font-bold text-destructive">
                {formatCurrency(normalScenario.totalInterest)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Coût total</p>
              <p className="text-2xl font-bold">
                {formatCurrency(totalDebt + normalScenario.totalInterest)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Accelerated Scenario */}
        <Card className="border-accent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent" />
              Scénario Accéléré
            </CardTitle>
            <CardDescription>Avec {formatCurrency(extraBudget)} supplémentaire</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Durée de remboursement</p>
              <p className="text-3xl font-bold text-accent flex items-center gap-2">
                <Calendar className="w-6 h-6" />
                {acceleratedScenario.months} mois
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {(acceleratedScenario.months / 12).toFixed(1)} années
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Intérêts totaux estimés</p>
              <p className="text-2xl font-bold text-accent">
                {formatCurrency(acceleratedScenario.totalInterest)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Coût total</p>
              <p className="text-2xl font-bold">
                {formatCurrency(totalDebt + acceleratedScenario.totalInterest)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Savings Summary */}
      {extraBudget > 0 && (
        <Card className="border-accent bg-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              Économies Réalisées
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center p-6 bg-background rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Temps Gagné</p>
                <p className="text-4xl font-bold text-accent">{monthsSaved}</p>
                <p className="text-sm text-muted-foreground mt-1">mois ({(monthsSaved / 12).toFixed(1)} années)</p>
              </div>
              <div className="text-center p-6 bg-background rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Intérêts Économisés</p>
                <p className="text-4xl font-bold text-accent">{formatCurrency(interestSaved)}</p>
                <p className="text-sm text-muted-foreground mt-1">sur toute la durée</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution de la Dette</CardTitle>
          <CardDescription>Comparaison des deux scénarios</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mois" label={{ value: "Mois", position: "insideBottom", offset: -5 }} />
              <YAxis 
                tickFormatter={(value) => formatCurrency(value)}
                label={{ value: "Dette Restante", angle: -90, position: "insideLeft" }}
              />
              <Tooltip formatter={(value: any) => formatCurrency(value)} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="normal" 
                stroke="#64748b" 
                strokeWidth={2}
                name="Scénario Normal"
              />
              <Line 
                type="monotone" 
                dataKey="accéléré" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Scénario Accéléré"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

// Helper function to calculate repayment scenario
function calculateRepaymentScenario(debts: any[], extraBudget: number) {
  if (!debts || debts.length === 0) {
    return { months: 0, totalInterest: 0 };
  }

  const totalMonthlyPayment = debts.reduce((sum, d) => sum + d.monthlyPayment, 0) + extraBudget;
  const totalDebt = debts.reduce((sum, d) => sum + d.remainingAmount, 0);
  
  // Estimation simple (sans intérêts composés pour simplifier)
  const months = Math.ceil(totalDebt / totalMonthlyPayment);
  
  // Estimation des intérêts (2% annuel moyen)
  const avgInterestRate = 0.02 / 12; // 2% annuel = 0.166% mensuel
  const totalInterest = Math.round(totalDebt * avgInterestRate * months);

  return {
    months: Math.max(1, months),
    totalInterest: Math.max(0, totalInterest),
  };
}
