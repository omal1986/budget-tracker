import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Target, 
  Calendar,
  Phone,
  Lightbulb
} from "lucide-react";
import { Link } from "wouter";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('fr-FR');
}

export default function Recommendations() {
  const { data: debts } = trpc.debts.list.useQuery();
  const { data: expenses } = trpc.expenses.list.useQuery();
  const { data: strategies } = trpc.strategies.list.useQuery();
  const { data: summary } = trpc.dashboard.summary.useQuery();

  const recommendations: Array<{
    type: "urgent" | "warning" | "info" | "success";
    icon: any;
    title: string;
    description: string;
    action?: { label: string; href: string };
  }> = [];

  // Vérifier les dettes à vérifier
  const debtsToVerify = debts?.filter(d => d.status === "to_verify") || [];
  if (debtsToVerify.length > 0) {
    recommendations.push({
      type: "urgent",
      icon: Phone,
      title: `${debtsToVerify.length} dette(s) à vérifier`,
      description: `Contactez ${debtsToVerify.slice(0, 3).map(d => d.creditor || d.name).join(", ")} pour confirmer les soldes et éviter les pénalités.`,
      action: { label: "Voir les dettes", href: "/debts" },
    });
  }

  // Vérifier les échéances proches (7 jours)
  const upcomingDebts = debts?.filter(d => {
    if (!d.dueDate || d.status === "closed") return false;
    const daysUntilDue = Math.ceil((new Date(d.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntilDue > 0 && daysUntilDue <= 7;
  }) || [];

  if (upcomingDebts.length > 0) {
    recommendations.push({
      type: "warning",
      icon: Calendar,
      title: `${upcomingDebts.length} échéance(s) cette semaine`,
      description: `Paiements à effectuer : ${upcomingDebts.map(d => `${d.name} (${formatDate(d.dueDate!)})`).join(", ")}`,
      action: { label: "Voir les dettes", href: "/debts" },
    });
  }

  // Vérifier si une stratégie est active
  const hasActiveStrategy = strategies?.some(s => s.isActive);
  if (!hasActiveStrategy && debts && debts.filter(d => d.status === "active").length > 0) {
    recommendations.push({
      type: "info",
      icon: Target,
      title: "Aucune stratégie de remboursement active",
      description: "Activez une stratégie pour optimiser vos remboursements et vous libérer plus rapidement de vos dettes.",
      action: { label: "Voir les stratégies", href: "/strategies" },
    });
  }

  // Vérifier les objectifs d'économies
  const expensesOverTarget = expenses?.filter(e => 
    e.targetAmount && e.amount > e.targetAmount
  ) || [];

  if (expensesOverTarget.length > 0) {
    const totalOverspend = expensesOverTarget.reduce((sum, e) => 
      sum + (e.amount - (e.targetAmount || 0)), 0
    );
    recommendations.push({
      type: "warning",
      icon: TrendingUp,
      title: `${expensesOverTarget.length} objectif(s) d'économie dépassé(s)`,
      description: `Vous dépensez ${formatCurrency(totalOverspend)} de plus que vos objectifs. Catégories concernées : ${expensesOverTarget.map(e => e.name).join(", ")}`,
      action: { label: "Voir les dépenses", href: "/expenses" },
    });
  }

  // Vérifier le solde mensuel
  if (summary && summary.balance < 0) {
    recommendations.push({
      type: "urgent",
      icon: AlertTriangle,
      title: "Solde mensuel négatif",
      description: `Vos dépenses dépassent vos revenus de ${formatCurrency(Math.abs(summary.balance))}. Réduisez vos dépenses variables ou augmentez vos revenus.`,
      action: { label: "Voir le tableau de bord", href: "/" },
    });
  } else if (summary && summary.balance > 0 && summary.balance < 50000) {
    recommendations.push({
      type: "warning",
      icon: Lightbulb,
      title: "Marge financière faible",
      description: `Votre solde mensuel est de seulement ${formatCurrency(summary.balance)}. Augmentez vos économies pour plus de sécurité.`,
      action: { label: "Voir les dépenses", href: "/expenses" },
    });
  } else if (summary && summary.balance >= 50000) {
    recommendations.push({
      type: "success",
      icon: CheckCircle2,
      title: "Excellente gestion !",
      description: `Vous économisez ${formatCurrency(summary.balance)} par mois. Continuez ainsi et envisagez d'augmenter vos remboursements de dettes.`,
      action: { label: "Voir les stratégies", href: "/strategies" },
    });
  }

  // Recommandations spécifiques basées sur les données
  if (summary && summary.totalDebt > 0 && summary.balance > 20000) {
    const extraPayment = Math.min(summary.balance - 20000, summary.totalDebt);
    if (extraPayment > 0) {
      recommendations.push({
        type: "info",
        icon: Lightbulb,
        title: "Accélérez vos remboursements",
        description: `Vous pouvez allouer ${formatCurrency(extraPayment)} supplémentaires au remboursement de vos dettes chaque mois.`,
        action: { label: "Simuler", href: "/strategies" },
      });
    }
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            Aucune action requise
          </CardTitle>
          <CardDescription>
            Votre situation financière est bien gérée. Continuez ainsi !
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const getVariant = (type: string) => {
    switch (type) {
      case "urgent": return "destructive";
      case "warning": return "default";
      case "success": return "default";
      default: return "default";
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case "urgent": return "text-destructive";
      case "warning": return "text-orange-600";
      case "success": return "text-green-600";
      default: return "text-blue-600";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          Recommandations & Alertes
        </CardTitle>
        <CardDescription>
          Actions prioritaires pour améliorer votre situation financière
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((rec, index) => {
          const Icon = rec.icon;
          return (
            <Alert key={index} variant={getVariant(rec.type)}>
              <Icon className={`h-4 w-4 ${getIconColor(rec.type)}`} />
              <AlertTitle className="flex items-center gap-2">
                {rec.title}
                {rec.type === "urgent" && <Badge variant="destructive">Urgent</Badge>}
                {rec.type === "warning" && <Badge variant="outline">Important</Badge>}
              </AlertTitle>
              <AlertDescription className="mt-2">
                {rec.description}
                {rec.action && (
                  <Link href={rec.action.href}>
                    <Button variant="link" className="p-0 h-auto mt-2">
                      {rec.action.label} →
                    </Button>
                  </Link>
                )}
              </AlertDescription>
            </Alert>
          );
        })}
      </CardContent>
    </Card>
  );
}
