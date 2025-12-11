import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, TrendingDown, Target } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import ViewSwitcher, { ViewMode } from "@/components/ViewSwitcher";
import FilterBar from "@/components/FilterBar";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

export default function Expenses() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [searchValue, setSearchValue] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  
  const { data: expenses, isLoading } = trpc.expenses.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const utils = trpc.useUtils();
  
  const createMutation = trpc.expenses.create.useMutation({
    onSuccess: () => {
      utils.expenses.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Dépense créée avec succès");
      setIsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const updateMutation = trpc.expenses.update.useMutation({
    onSuccess: () => {
      utils.expenses.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Dépense mise à jour avec succès");
      setIsDialogOpen(false);
      setEditingExpense(null);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const deleteMutation = trpc.expenses.delete.useMutation({
    onSuccess: () => {
      utils.expenses.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Dépense supprimée avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const targetAmountStr = formData.get("targetAmount") as string;
    const data = {
      name: formData.get("name") as string,
      amount: Math.round(parseFloat(formData.get("amount") as string) * 100),
      frequency: formData.get("frequency") as "monthly" | "annual" | "one-time",
      isFixed: formData.get("isFixed") === "on",
      targetAmount: targetAmountStr ? Math.round(parseFloat(targetAmountStr) * 100) : undefined,
      startDate: new Date(formData.get("startDate") as string),
      notes: formData.get("notes") as string || undefined,
    };

    if (editingExpense) {
      updateMutation.mutate({ id: editingExpense.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (expense: any) => {
    setEditingExpense(expense);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette dépense ?")) {
      deleteMutation.mutate({ id });
    }
  };

  // Filtrage des dépenses
  const filteredExpenses = expenses?.filter(expense => {
    // Filtre par recherche
    if (searchValue && !expense.name.toLowerCase().includes(searchValue.toLowerCase())) {
      return false;
    }
    // Filtre par catégorie
    if (categoryFilter !== "all" && expense.categoryId?.toString() !== categoryFilter) {
      return false;
    }
    // Filtre par type
    if (typeFilter !== "all") {
      if (typeFilter === "fixed" && !expense.isFixed) return false;
      if (typeFilter === "variable" && expense.isFixed) return false;
    }
    return true;
  }) || [];

  const totalMonthly = filteredExpenses.reduce((sum, expense) => {
    if (expense.frequency === "monthly") return sum + expense.amount;
    if (expense.frequency === "annual") return sum + (expense.amount / 12);
    return sum;
  }, 0);

  const totalTarget = filteredExpenses.reduce((sum, expense) => {
    if (expense.targetAmount && expense.frequency === "monthly") return sum + expense.targetAmount;
    if (expense.targetAmount && expense.frequency === "annual") return sum + (expense.targetAmount / 12);
    return sum;
  }, 0);

  const savingsPotential = totalMonthly - totalTarget;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dépenses</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos dépenses fixes et variables
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ViewSwitcher currentView={viewMode} onViewChange={setViewMode} />
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingExpense(null);
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Dépense
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingExpense ? "Modifier la dépense" : "Nouvelle dépense"}</DialogTitle>
              <DialogDescription>
                Ajoutez une dépense à votre budget
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={editingExpense?.name}
                  placeholder="Loyer, Nourriture, etc."
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="amount">Montant Actuel (€)</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  defaultValue={editingExpense ? (editingExpense.amount / 100).toFixed(2) : ""}
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="targetAmount">Objectif de Réduction (€)</Label>
                <Input
                  id="targetAmount"
                  name="targetAmount"
                  type="number"
                  step="0.01"
                  defaultValue={editingExpense?.targetAmount ? (editingExpense.targetAmount / 100).toFixed(2) : ""}
                  placeholder="0.00 (optionnel)"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="frequency">Fréquence</Label>
                <Select name="frequency" defaultValue={editingExpense?.frequency || "monthly"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Mensuel</SelectItem>
                    <SelectItem value="annual">Annuel</SelectItem>
                    <SelectItem value="one-time">Ponctuel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="isFixed"
                  name="isFixed"
                  defaultChecked={editingExpense?.isFixed ?? false}
                />
                <Label htmlFor="isFixed">Dépense fixe</Label>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  defaultValue={editingExpense ? new Date(editingExpense.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editingExpense?.notes}
                  placeholder="Informations complémentaires..."
                  rows={3}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingExpense ? "Mettre à jour" : "Créer"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingExpense(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-destructive" />
              Total Mensuel
            </CardTitle>
            <CardDescription>Dépenses mensuelles actuelles</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-destructive">{formatCurrency(totalMonthly)}</p>
            <p className="text-xs text-muted-foreground mt-2">
              {filteredExpenses.length} sur {expenses?.length || 0} dépense(s) affichée(s)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              Objectif
            </CardTitle>
            <CardDescription>Dépenses cibles mensuelles</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-accent">{formatCurrency(totalTarget || totalMonthly)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Économies Potentielles</CardTitle>
            <CardDescription>Réduction mensuelle possible</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-accent">{formatCurrency(Math.max(0, savingsPotential))}</p>
            {savingsPotential > 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                Annuel: {formatCurrency(savingsPotential * 12)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <FilterBar
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        categories={categories?.filter(c => c.type === "expense")}
        showTypeFilter={true}
      />

      {/* Expenses Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des Dépenses</CardTitle>
          <CardDescription>
            {expenses?.length || 0} poste(s) de dépenses
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}
            </div>
          ) : !expenses || expenses.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              Aucune dépense enregistrée. Commencez par ajouter vos dépenses.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Objectif</TableHead>
                  <TableHead>Progrès</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.map((expense) => {
                  const progress = expense.targetAmount 
                    ? ((expense.amount - expense.targetAmount) / expense.amount) * 100
                    : 0;
                  
                  return (
                    <TableRow key={expense.id}>
                      <TableCell className="font-medium">{expense.name}</TableCell>
                      <TableCell>
                        {expense.category && (
                          <Badge 
                            style={{ 
                              backgroundColor: expense.category.color + '20',
                              color: expense.category.color,
                              borderColor: expense.category.color
                            }}
                            className="border"
                          >
                            {expense.category.icon} {expense.category.name}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-destructive font-semibold">
                        {formatCurrency(expense.amount)}
                      </TableCell>
                      <TableCell>
                        {expense.targetAmount ? (
                          <span className="text-accent">{formatCurrency(expense.targetAmount)}</span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {expense.targetAmount ? (
                          <div className="space-y-1">
                            <Progress value={Math.min(100, progress)} className="h-2" />
                            <span className="text-xs text-muted-foreground">
                              {progress.toFixed(0)}% de réduction
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={expense.isFixed ? "default" : "secondary"}>
                          {expense.isFixed ? "Fixe" : "Variable"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(expense)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(expense.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
