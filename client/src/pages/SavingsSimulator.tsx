import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, Target, TrendingUp, Calendar } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

interface SavingsProject {
  id: string;
  name: string;
  targetAmount: number; // en centimes
  currentAmount: number; // en centimes
  targetDate: string;
  monthlyContribution: number; // en centimes
}

export default function SavingsSimulator() {
  const [projects, setProjects] = useState<SavingsProject[]>([]);
  const [newProject, setNewProject] = useState({
    name: "",
    targetAmount: "",
    targetDate: "",
  });

  const { data: summary } = trpc.dashboard.summary.useQuery();

  const availableBalance = summary 
    ? (summary.balance - summary.monthlyDebtPayments) 
    : 0;

  const addProject = () => {
    if (!newProject.name || !newProject.targetAmount || !newProject.targetDate) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    const targetAmountCents = Math.round(parseFloat(newProject.targetAmount) * 100);
    const targetDate = new Date(newProject.targetDate);
    const today = new Date();
    const monthsRemaining = Math.max(1, Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    const monthlyContribution = Math.ceil(targetAmountCents / monthsRemaining);

    const project: SavingsProject = {
      id: Date.now().toString(),
      name: newProject.name,
      targetAmount: targetAmountCents,
      currentAmount: 0,
      targetDate: newProject.targetDate,
      monthlyContribution,
    };

    setProjects([...projects, project]);
    setNewProject({ name: "", targetAmount: "", targetDate: "" });
    toast.success("Projet d'épargne ajouté !");
  };

  const removeProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
    toast.success("Projet supprimé");
  };

  const totalMonthlyNeeded = projects.reduce((sum, p) => sum + p.monthlyContribution, 0);
  const canAfford = availableBalance >= totalMonthlyNeeded;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Simulateur d'Épargne</h1>
        <p className="text-muted-foreground mt-1">
          Planifiez vos projets et calculez l'épargne mensuelle nécessaire
        </p>
      </div>

      {/* Available Balance Card */}
      <Card className="border-accent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            Solde Disponible pour Épargne
          </CardTitle>
          <CardDescription>
            Après entrées, dépenses et remboursements de dettes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-accent">{formatCurrency(availableBalance)}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Par mois
          </p>
        </CardContent>
      </Card>

      {/* Add New Project */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Nouveau Projet d'Épargne
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="projectName">Nom du projet</Label>
              <Input
                id="projectName"
                placeholder="Ex: Vacances, Voiture..."
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="targetAmount">Montant cible (€)</Label>
              <Input
                id="targetAmount"
                type="number"
                placeholder="5000"
                value={newProject.targetAmount}
                onChange={(e) => setNewProject({ ...newProject, targetAmount: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="targetDate">Date objectif</Label>
              <Input
                id="targetDate"
                type="date"
                value={newProject.targetDate}
                onChange={(e) => setNewProject({ ...newProject, targetDate: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addProject} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects List */}
      <div className="space-y-4">
        {projects.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12 text-muted-foreground">
              Aucun projet d'épargne. Commencez par en ajouter un ci-dessus.
            </CardContent>
          </Card>
        ) : (
          <>
            {projects.map((project) => {
              const progress = (project.currentAmount / project.targetAmount) * 100;
              const targetDate = new Date(project.targetDate);
              const monthsRemaining = Math.ceil((targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30));

              return (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="w-5 h-5 text-accent" />
                          {project.name}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          Objectif: {formatCurrency(project.targetAmount)} d'ici {new Date(project.targetDate).toLocaleDateString('fr-FR')}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeProject(project.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progression</span>
                        <span className="font-medium">{progress.toFixed(0)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatCurrency(project.currentAmount)} / {formatCurrency(project.targetAmount)}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm text-muted-foreground">Épargne mensuelle nécessaire</p>
                        <p className="text-2xl font-bold text-accent">{formatCurrency(project.monthlyContribution)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Mois restants</p>
                        <p className="text-2xl font-bold flex items-center gap-2">
                          <Calendar className="w-5 h-5" />
                          {monthsRemaining}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Montant restant</p>
                        <p className="text-2xl font-bold">{formatCurrency(project.targetAmount - project.currentAmount)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Summary */}
            <Card className={canAfford ? "border-accent" : "border-destructive"}>
              <CardHeader>
                <CardTitle>Résumé de l'Allocation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total épargne mensuelle nécessaire</span>
                  <span className="text-2xl font-bold">{formatCurrency(totalMonthlyNeeded)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Solde disponible</span>
                  <span className="text-2xl font-bold text-accent">{formatCurrency(availableBalance)}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t">
                  <span className="font-medium">Reste après épargne</span>
                  <span className={`text-2xl font-bold ${canAfford ? "text-accent" : "text-destructive"}`}>
                    {formatCurrency(availableBalance - totalMonthlyNeeded)}
                  </span>
                </div>

                {!canAfford && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mt-4">
                    <p className="text-sm text-destructive font-medium">
                      ⚠️ Attention : Votre solde disponible est insuffisant pour tous ces projets.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Réduisez vos objectifs, allongez les délais ou augmentez vos revenus.
                    </p>
                  </div>
                )}

                {canAfford && availableBalance - totalMonthlyNeeded > 0 && (
                  <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mt-4">
                    <p className="text-sm text-accent font-medium">
                      ✅ Excellent ! Vous pouvez épargner pour tous vos projets.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Il vous restera {formatCurrency(availableBalance - totalMonthlyNeeded)} par mois pour d'autres projets ou pour accélérer le remboursement de vos dettes.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
