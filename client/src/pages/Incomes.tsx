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
import { Plus, Pencil, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import ViewSwitcher, { ViewMode } from "@/components/ViewSwitcher";
import FilterBar from "@/components/FilterBar";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

export default function Incomes() {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<any>(null);
  const [searchValue, setSearchValue] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  
  const { data: incomes, isLoading } = trpc.incomes.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const utils = trpc.useUtils();
  
  const createMutation = trpc.incomes.create.useMutation({
    onSuccess: () => {
      utils.incomes.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Entrée créée avec succès");
      setIsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const updateMutation = trpc.incomes.update.useMutation({
    onSuccess: () => {
      utils.incomes.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Entrée mise à jour avec succès");
      setIsDialogOpen(false);
      setEditingIncome(null);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const deleteMutation = trpc.incomes.delete.useMutation({
    onSuccess: () => {
      utils.incomes.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Entrée supprimée avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      name: formData.get("name") as string,
      amount: Math.round(parseFloat(formData.get("amount") as string) * 100),
      frequency: formData.get("frequency") as "monthly" | "annual" | "one-time",
      isFixed: formData.get("isFixed") === "on",
      monthsPerYear: parseInt(formData.get("monthsPerYear") as string) || 12,
      startDate: new Date(formData.get("startDate") as string),
      notes: formData.get("notes") as string || undefined,
    };

    if (editingIncome) {
      updateMutation.mutate({ id: editingIncome.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (income: any) => {
    setEditingIncome(income);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette entrée ?")) {
      deleteMutation.mutate({ id });
    }
  };

  // Filtrage des entrées
  const filteredIncomes = incomes?.filter(income => {
    // Filtre par recherche
    if (searchValue && !income.name.toLowerCase().includes(searchValue.toLowerCase())) {
      return false;
    }
    // Filtre par catégorie
    if (categoryFilter !== "all" && income.categoryId?.toString() !== categoryFilter) {
      return false;
    }
    // Filtre par type
    if (typeFilter !== "all") {
      if (typeFilter === "fixed" && !income.isFixed) return false;
      if (typeFilter === "variable" && income.isFixed) return false;
    }
    return true;
  }) || [];

  const totalMonthly = filteredIncomes.reduce((sum, income) => {
    if (income.frequency === "monthly") return sum + income.amount;
    if (income.frequency === "annual") return sum + (income.amount / 12);
    return sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Entrées</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos sources de revenus fixes et variables
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ViewSwitcher currentView={viewMode} onViewChange={setViewMode} />
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingIncome(null);
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Entrée
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingIncome ? "Modifier l'entrée" : "Nouvelle entrée"}</DialogTitle>
              <DialogDescription>
                Ajoutez une source de revenus à votre budget
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={editingIncome?.name}
                  placeholder="Salaire, Allocations, etc."
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="amount">Montant (€)</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  defaultValue={editingIncome ? (editingIncome.amount / 100).toFixed(2) : ""}
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="frequency">Fréquence</Label>
                <Select name="frequency" defaultValue={editingIncome?.frequency || "monthly"}>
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
              
              <div className="space-y-2">
                <Label htmlFor="monthsPerYear">Mois par an</Label>
                <Input
                  id="monthsPerYear"
                  name="monthsPerYear"
                  type="number"
                  min="1"
                  max="12"
                  defaultValue={editingIncome?.monthsPerYear || 12}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="isFixed"
                  name="isFixed"
                  defaultChecked={editingIncome?.isFixed ?? true}
                />
                <Label htmlFor="isFixed">Revenu fixe</Label>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  defaultValue={editingIncome ? new Date(editingIncome.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editingIncome?.notes}
                  placeholder="Informations complémentaires..."
                  rows={3}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingIncome ? "Mettre à jour" : "Créer"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingIncome(null);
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

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            Total Mensuel
          </CardTitle>
          <CardDescription>Revenus mensuels estimés</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-accent">{formatCurrency(totalMonthly)}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Projection annuelle: {formatCurrency(totalMonthly * 12)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {filteredIncomes.length} sur {incomes?.length || 0} entrée(s) affichée(s)
          </p>
        </CardContent>
      </Card>

      {/* Filters */}
      <FilterBar
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        categories={categories?.filter(c => c.type === "income")}
        showTypeFilter={true}
      />

      {/* Incomes Display */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : !filteredIncomes || filteredIncomes.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
            Aucune entrée enregistrée. Commencez par ajouter vos sources de revenus.
          </CardContent>
        </Card>
      ) : (
        <>
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredIncomes.map((income) => (
                <Card key={income.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{income.name}</CardTitle>
                        {income.category && (
                          <Badge 
                            className="mt-2"
                            style={{ 
                              backgroundColor: income.category.color + '20',
                              color: income.category.color,
                              borderColor: income.category.color
                            }}
                          >
                            {income.category.icon} {income.category.name}
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(income)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(income.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Montant</span>
                      <span className="text-lg font-bold text-accent">{formatCurrency(income.amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Fréquence</span>
                      <span className="text-sm font-medium">
                        {income.frequency === "monthly" ? "Mensuel" : income.frequency === "annual" ? "Annuel" : "Ponctuel"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Type</span>
                      <Badge variant={income.isFixed ? "default" : "secondary"}>
                        {income.isFixed ? "Fixe" : "Variable"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {viewMode === "list" && (
            <Card>
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Fréquence</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIncomes.map((income) => (
                  <TableRow key={income.id}>
                    <TableCell className="font-medium">{income.name}</TableCell>
                    <TableCell>
                      {income.category && (
                        <Badge 
                          style={{ 
                            backgroundColor: income.category.color + '20',
                            color: income.category.color,
                            borderColor: income.category.color
                          }}
                          className="border"
                        >
                          {income.category.icon} {income.category.name}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-accent font-semibold">
                      {formatCurrency(income.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {income.frequency === "monthly" ? "Mensuel" : 
                         income.frequency === "annual" ? "Annuel" : "Ponctuel"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={income.isFixed ? "default" : "secondary"}>
                        {income.isFixed ? "Fixe" : "Variable"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(income)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(income.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
