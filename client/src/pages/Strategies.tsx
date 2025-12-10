import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, TrendingDown, Zap, LineChart as LineChartIcon } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

export default function Strategies() {
  const [simulationType, setSimulationType] = useState<"avalanche" | "snowball" | "custom">("avalanche");
  const [monthlyBudget, setMonthlyBudget] = useState<string>("1000");
  
  const { data: debts } = trpc.debts.list.useQuery();
  const { data: strategies } = trpc.strategies.list.useQuery();
  const utils = trpc.useUtils();
  
  const createStrategyMutation = trpc.strategies.create.useMutation({
    onSuccess: () => {
      utils.strategies.list.invalidate();
      toast.success("Stratégie créée avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateStrategyMutation = trpc.strategies.update.useMutation({
    onSuccess: () => {
      utils.strategies.list.invalidate();
      toast.success("Stratégie mise à jour avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const { data: simulation, isLoading: isSimulating } = trpc.strategies.simulate.useQuery({
    type: simulationType,
    monthlyBudget: Math.round(parseFloat(monthlyBudget || "0") * 100),
  }, {
    enabled: parseFloat(monthlyBudget || "0") > 0,
  });

  const activeDebts = debts?.filter(d => d.status === "active") || [];
  const activeStrategy = strategies?.find(s => s.isActive);

  const handleCreateStrategy = () => {
    const budget = Math.round(parseFloat(monthlyBudget) * 100);
    if (budget <= 0) {
      toast.error("Le budget mensuel doit être supérieur à 0");
      return;
    }

    const strategyName = 
      simulationType === "avalanche" ? "Stratégie Avalanche" :
      simulationType === "snowball" ? "Stratégie Boule de Neige" :
      "Stratégie Personnalisée";

    createStrategyMutation.mutate({
      name: strategyName,
      type: simulationType,
      monthlyBudget: budget,
      isActive: true,
    });
  };

  const handleActivateStrategy = (id: number) => {
    updateStrategyMutation.mutate({
      id,
      isActive: true,
    });
  };

  const chartData = useMemo(() => {
    if (!simulation?.simulation) return [];
    
    return simulation.simulation.map((point) => ({
      mois: point.month,
      total: point.totalRemaining / 100,
    }));
  }, [simulation]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Stratégies de Remboursement</h1>
        <p className="text-muted-foreground mt-1">
          Simulez et optimisez votre plan de remboursement
        </p>
      </div>

      {/* Active Strategy */}
      {activeStrategy && (
        <Card className="border-2 border-primary bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-primary" />
                  Stratégie Active
                </CardTitle>
                <CardDescription className="text-base mt-1">{activeStrategy.name}</CardDescription>
              </div>
              <Badge className="bg-primary text-primary-foreground px-3 py-1 text-sm">Activée</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card p-4 rounded-lg border">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Type de Stratégie</p>
                <p className="text-lg font-semibold mt-1">
                  {activeStrategy.type === "avalanche" ? "📉 Avalanche" :
                   activeStrategy.type === "snowball" ? "⚽ Boule de Neige" :
                   "🎯 Personnalisée"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeStrategy.type === "avalanche" ? "Taux d'intérêt élevé en premier" :
                   activeStrategy.type === "snowball" ? "Petit montant en premier" :
                   "Priorités personnalisées"}
                </p>
              </div>
              <div className="bg-card p-4 rounded-lg border">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Budget Mensuel</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {formatCurrency(activeStrategy.monthlyBudget)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Alloué au remboursement
                </p>
              </div>
              <div className="bg-card p-4 rounded-lg border">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Statut</p>
                <p className="text-lg font-semibold text-accent mt-1">
                  ✅ En cours
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Suivez votre progression ci-dessous
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Simulation */}
      <Tabs value={simulationType} onValueChange={(v) => setSimulationType(v as any)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="avalanche">
            <TrendingDown className="w-4 h-4 mr-2" />
            Avalanche
          </TabsTrigger>
          <TabsTrigger value="snowball">
            <Target className="w-4 h-4 mr-2" />
            Boule de Neige
          </TabsTrigger>
          <TabsTrigger value="custom">
            <LineChartIcon className="w-4 h-4 mr-2" />
            Personnalisée
          </TabsTrigger>
        </TabsList>

        <Card>
          <CardHeader>
            <CardTitle>Paramètres de Simulation</CardTitle>
            <CardDescription>
              {simulationType === "avalanche" && "Rembourse d'abord les dettes avec le taux d'intérêt le plus élevé"}
              {simulationType === "snowball" && "Rembourse d'abord les dettes avec le plus petit montant restant"}
              {simulationType === "custom" && "Définissez vos propres priorités de remboursement"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="monthlyBudget">Budget Mensuel pour Remboursement (€)</Label>
              <Input
                id="monthlyBudget"
                type="number"
                step="0.01"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                placeholder="1000.00"
              />
              <p className="text-xs text-muted-foreground">
                Montant total que vous pouvez consacrer au remboursement des dettes chaque mois
              </p>
            </div>

            <Button onClick={handleCreateStrategy} className="w-full">
              Activer cette Stratégie
            </Button>
          </CardContent>
        </Card>

        {/* Simulation Results */}
        {isSimulating ? (
          <Card>
            <CardContent className="py-12">
              <div className="flex items-center justify-center">
                <Skeleton className="h-64 w-full" />
              </div>
            </CardContent>
          </Card>
        ) : simulation ? (
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Durée de Remboursement</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">
                    {simulation.yearsToPayoff} ans
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {simulation.monthsToPayoff} mois
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Total à Rembourser</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-destructive">
                    {formatCurrency(simulation.totalPaid)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Dettes Actives</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-accent">
                    {activeDebts.length}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Projection de Remboursement</CardTitle>
                <CardDescription>
                  Évolution du solde total des dettes au fil du temps
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="mois" 
                      label={{ value: 'Mois', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis 
                      label={{ value: 'Montant (€)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${value.toFixed(2)} €`, 'Dette restante']}
                      labelFormatter={(label) => `Mois ${label}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="total" 
                      stroke="hsl(var(--chart-1))" 
                      strokeWidth={3}
                      name="Dette Totale"
                      dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Debt Order */}
            <Card>
              <CardHeader>
                <CardTitle>Ordre de Remboursement</CardTitle>
                <CardDescription>
                  Selon la stratégie {
                    simulationType === "avalanche" ? "Avalanche" :
                    simulationType === "snowball" ? "Boule de Neige" :
                    "Personnalisée"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeDebts
                    .sort((a, b) => {
                      if (simulationType === "avalanche") {
                        return (b.interestRate || 0) - (a.interestRate || 0);
                      } else if (simulationType === "snowball") {
                        return a.remainingAmount - b.remainingAmount;
                      }
                      return 0;
                    })
                    .map((debt, index) => (
                      <div 
                        key={debt.id} 
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold">{debt.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {debt.creditor || "Sans créancier"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-destructive">
                            {formatCurrency(debt.remainingAmount)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {debt.interestRate ? `${(debt.interestRate / 100).toFixed(2)}% intérêt` : "Sans intérêt"}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12 text-muted-foreground">
              Entrez un budget mensuel pour voir la simulation
            </CardContent>
          </Card>
        )}
      </Tabs>

      {/* Strategy Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Comparaison des Stratégies</CardTitle>
          <CardDescription>
            Quelle stratégie choisir ?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-primary mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Stratégie Avalanche</h4>
                  <p className="text-sm text-muted-foreground">
                    Rembourse d'abord les dettes avec le taux d'intérêt le plus élevé. 
                    Mathématiquement optimale, elle minimise le coût total des intérêts.
                  </p>
                  <Badge variant="outline" className="mt-2">Recommandée pour économiser</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Target className="w-5 h-5 text-accent mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Stratégie Boule de Neige</h4>
                  <p className="text-sm text-muted-foreground">
                    Rembourse d'abord les plus petites dettes. Procure des victoires rapides 
                    et maintient la motivation grâce aux dettes clôturées rapidement.
                  </p>
                  <Badge variant="outline" className="mt-2">Recommandée pour la motivation</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <LineChartIcon className="w-5 h-5 text-muted-foreground mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Stratégie Personnalisée</h4>
                  <p className="text-sm text-muted-foreground">
                    Définissez vos propres priorités en fonction de vos contraintes personnelles 
                    (dates d'échéance, relations avec créanciers, etc.).
                  </p>
                  <Badge variant="outline" className="mt-2">Recommandée pour situations complexes</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
