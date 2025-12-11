import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, CreditCard, DollarSign, Calendar, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ViewSwitcher, { ViewMode } from "@/components/ViewSwitcher";
import KanbanView from "@/components/KanbanView";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

function formatDate(date: Date | string | null): string {
  if (!date) return "-";
  return new Date(date).toLocaleDateString('fr-FR');
}

export default function Debts() {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isDebtDialogOpen, setIsDebtDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<any>(null);
  const [selectedDebtForPayment, setSelectedDebtForPayment] = useState<any>(null);
  
  const { data: debts, isLoading } = trpc.debts.list.useQuery();
  const utils = trpc.useUtils();
  
  const createDebtMutation = trpc.debts.create.useMutation({
    onSuccess: () => {
      utils.debts.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Dette créée avec succès");
      setIsDebtDialogOpen(false);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const updateDebtMutation = trpc.debts.update.useMutation({
    onSuccess: () => {
      utils.debts.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Dette mise à jour avec succès");
      setIsDebtDialogOpen(false);
      setEditingDebt(null);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
  
  const deleteDebtMutation = trpc.debts.delete.useMutation({
    onSuccess: () => {
      utils.debts.list.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Dette supprimée avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const createPaymentMutation = trpc.payments.create.useMutation({
    onSuccess: () => {
      utils.debts.list.invalidate();
      utils.payments.listByDebt.invalidate();
      utils.dashboard.summary.invalidate();
      toast.success("Paiement enregistré avec succès");
      setIsPaymentDialogOpen(false);
      setSelectedDebtForPayment(null);
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const handleDebtSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const dueDateStr = formData.get("dueDate") as string;
    const data = {
      name: formData.get("name") as string,
      creditor: formData.get("creditor") as string || undefined,
      initialAmount: Math.round(parseFloat(formData.get("initialAmount") as string) * 100),
      remainingAmount: Math.round(parseFloat(formData.get("remainingAmount") as string) * 100),
      monthlyPayment: Math.round(parseFloat(formData.get("monthlyPayment") as string) * 100),
      interestRate: Math.round(parseFloat(formData.get("interestRate") as string || "0") * 100),
      dueDate: dueDateStr ? new Date(dueDateStr) : undefined,
      status: formData.get("status") as "active" | "closed" | "to_verify",
      accountNumber: formData.get("accountNumber") as string || undefined,
      contactInfo: formData.get("contactInfo") as string || undefined,
      notes: formData.get("notes") as string || undefined,
    };

    if (editingDebt) {
      updateDebtMutation.mutate({ id: editingDebt.id, ...data });
    } else {
      createDebtMutation.mutate(data);
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedDebtForPayment) return;
    
    const formData = new FormData(e.currentTarget);
    
    createPaymentMutation.mutate({
      debtId: selectedDebtForPayment.id,
      amount: Math.round(parseFloat(formData.get("amount") as string) * 100),
      paymentDate: new Date(formData.get("paymentDate") as string),
      notes: formData.get("notes") as string || undefined,
    });
  };

  const handleEditDebt = (debt: any) => {
    setEditingDebt(debt);
    setIsDebtDialogOpen(true);
  };

  const handleDeleteDebt = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette dette ?")) {
      deleteDebtMutation.mutate({ id });
    }
  };

  const handleAddPayment = (debt: any) => {
    setSelectedDebtForPayment(debt);
    setIsPaymentDialogOpen(true);
  };

  const activeDebts = debts?.filter(d => d.status === "active") || [];
  const closedDebts = debts?.filter(d => d.status === "closed") || [];
  const toVerifyDebts = debts?.filter(d => d.status === "to_verify") || [];

  const totalDebt = activeDebts.reduce((sum, d) => sum + d.remainingAmount, 0);
  const totalMonthlyPayments = activeDebts.reduce((sum, d) => sum + d.monthlyPayment, 0);

  const DebtCard = ({ debt }: { debt: any }) => {
    const progress = ((debt.initialAmount - debt.remainingAmount) / debt.initialAmount) * 100;
    const monthsRemaining = Math.ceil(debt.remainingAmount / debt.monthlyPayment);

    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                {debt.name}
                <Badge variant={
                  debt.status === "active" ? "default" :
                  debt.status === "closed" ? "secondary" :
                  "destructive"
                }>
                  {debt.status === "active" ? "En cours" :
                   debt.status === "closed" ? "Clôturé" :
                   "À vérifier"}
                </Badge>
              </CardTitle>
              {debt.creditor && (
                <CardDescription>{debt.creditor}</CardDescription>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => handleEditDebt(debt)}>
                <Pencil className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDeleteDebt(debt.id)}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Montant initial</p>
              <p className="text-lg font-semibold">{formatCurrency(debt.initialAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Reste à payer</p>
              <p className="text-lg font-semibold text-destructive">{formatCurrency(debt.remainingAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Mensualité</p>
              <p className="text-lg font-semibold">{formatCurrency(debt.monthlyPayment)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Échéance</p>
              <p className="text-lg font-semibold">{formatDate(debt.dueDate)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progression</span>
              <span className="font-medium">{progress.toFixed(1)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Environ {monthsRemaining} mois restants
            </p>
          </div>

          {debt.status === "active" && (
            <Button 
              onClick={() => handleAddPayment(debt)} 
              className="w-full"
              variant="outline"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Enregistrer un paiement
            </Button>
          )}

          {debt.notes && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground">{debt.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dettes</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos dettes et plans de paiement
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ViewSwitcher currentView={viewMode} onViewChange={setViewMode} />
          <Dialog open={isDebtDialogOpen} onOpenChange={(open) => {
          setIsDebtDialogOpen(open);
          if (!open) setEditingDebt(null);
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Dette
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingDebt ? "Modifier la dette" : "Nouvelle dette"}</DialogTitle>
              <DialogDescription>
                Ajoutez un plan de paiement ou une dette à suivre
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleDebtSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de la dette</Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={editingDebt?.name}
                    placeholder="Hôpital, Leroy, etc."
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="creditor">Créancier</Label>
                  <Input
                    id="creditor"
                    name="creditor"
                    defaultValue={editingDebt?.creditor}
                    placeholder="Nom du créancier"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="initialAmount">Montant Initial (€)</Label>
                  <Input
                    id="initialAmount"
                    name="initialAmount"
                    type="number"
                    step="0.01"
                    defaultValue={editingDebt ? (editingDebt.initialAmount / 100).toFixed(2) : ""}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="remainingAmount">Reste à Payer (€)</Label>
                  <Input
                    id="remainingAmount"
                    name="remainingAmount"
                    type="number"
                    step="0.01"
                    defaultValue={editingDebt ? (editingDebt.remainingAmount / 100).toFixed(2) : ""}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="monthlyPayment">Mensualité (€)</Label>
                  <Input
                    id="monthlyPayment"
                    name="monthlyPayment"
                    type="number"
                    step="0.01"
                    defaultValue={editingDebt ? (editingDebt.monthlyPayment / 100).toFixed(2) : ""}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="interestRate">Taux d'intérêt (%)</Label>
                  <Input
                    id="interestRate"
                    name="interestRate"
                    type="number"
                    step="0.01"
                    defaultValue={editingDebt ? (editingDebt.interestRate / 100).toFixed(2) : "0"}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Date d'échéance</Label>
                  <Input
                    id="dueDate"
                    name="dueDate"
                    type="date"
                    defaultValue={editingDebt?.dueDate ? new Date(editingDebt.dueDate).toISOString().split('T')[0] : ""}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Statut</Label>
                <Select name="status" defaultValue={editingDebt?.status || "active"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">En cours</SelectItem>
                    <SelectItem value="closed">Clôturé</SelectItem>
                    <SelectItem value="to_verify">À vérifier</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountNumber">Numéro de compte / Référence</Label>
                <Input
                  id="accountNumber"
                  name="accountNumber"
                  defaultValue={editingDebt?.accountNumber}
                  placeholder="BE12 3456 7890 1234"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactInfo">Coordonnées</Label>
                <Textarea
                  id="contactInfo"
                  name="contactInfo"
                  defaultValue={editingDebt?.contactInfo}
                  placeholder="Téléphone, email, adresse..."
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editingDebt?.notes}
                  placeholder="Informations complémentaires..."
                  rows={3}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingDebt ? "Mettre à jour" : "Créer"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDebtDialogOpen(false);
                    setEditingDebt(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>

        {/* Payment Dialog */}
        <Dialog open={isPaymentDialogOpen} onOpenChange={(open) => {
          setIsPaymentDialogOpen(open);
          if (!open) setSelectedDebtForPayment(null);
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enregistrer un paiement</DialogTitle>
              <DialogDescription>
                {selectedDebtForPayment?.name}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Montant (€)</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  defaultValue={selectedDebtForPayment ? (selectedDebtForPayment.monthlyPayment / 100).toFixed(2) : ""}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="paymentDate">Date du paiement</Label>
                <Input
                  id="paymentDate"
                  name="paymentDate"
                  type="date"
                  defaultValue={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  placeholder="Informations complémentaires..."
                  rows={2}
                />
              </div>
              
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  Enregistrer
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsPaymentDialogOpen(false);
                    setSelectedDebtForPayment(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-destructive" />
              Total des Dettes
            </CardTitle>
            <CardDescription>Montant total restant</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-destructive">{formatCurrency(totalDebt)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Paiements Mensuels
            </CardTitle>
            <CardDescription>Total des mensualités</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-primary">{formatCurrency(totalMonthlyPayments)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-accent" />
              Dettes Actives
            </CardTitle>
            <CardDescription>Nombre de dettes en cours</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-accent">{activeDebts.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Debts List */}
      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">
            En cours ({activeDebts.length})
          </TabsTrigger>
          <TabsTrigger value="to_verify">
            À vérifier ({toVerifyDebts.length})
          </TabsTrigger>
          <TabsTrigger value="closed">
            Clôturées ({closedDebts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => <Skeleton key={i} className="h-64" />)}
            </div>
          ) : activeDebts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                Aucune dette active. Félicitations !
              </CardContent>
            </Card>
          ) : (
            <>
              {viewMode === "grid" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDebts.map((debt) => (
                    <DebtCard key={debt.id} debt={debt} />
                  ))}
                </div>
              )}
              {viewMode === "list" && (
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Dette</TableHead>
                        <TableHead>Créancier</TableHead>
                        <TableHead>Montant Initial</TableHead>
                        <TableHead>Restant</TableHead>
                        <TableHead>Mensualité</TableHead>
                        <TableHead>Échéance</TableHead>
                        <TableHead>Progression</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {activeDebts.map((debt) => {
                        const progress = ((debt.initialAmount - debt.remainingAmount) / debt.initialAmount) * 100;
                        return (
                          <TableRow key={debt.id}>
                            <TableCell className="font-medium">{debt.name}</TableCell>
                            <TableCell>{debt.creditor || "-"}</TableCell>
                            <TableCell>{formatCurrency(debt.initialAmount)}</TableCell>
                            <TableCell className="text-destructive font-semibold">{formatCurrency(debt.remainingAmount)}</TableCell>
                            <TableCell>{formatCurrency(debt.monthlyPayment)}</TableCell>
                            <TableCell>{formatDate(debt.dueDate)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Progress value={progress} className="h-2 w-20" />
                                <span className="text-xs text-muted-foreground">{progress.toFixed(0)}%</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </Card>
              )}
              {viewMode === "kanban" && (
                <KanbanView
                  columns={[
                    {
                      id: "active",
                      title: "💸 À Payer",
                      items: activeDebts.filter(d => d.status === "active"),
                      color: "#ef4444"
                    },
                    {
                      id: "to_verify",
                      title: "❓ À Vérifier",
                      items: toVerifyDebts,
                      color: "#f59e0b"
                    },
                    {
                      id: "closed",
                      title: "✅ Payé",
                      items: closedDebts,
                      color: "#10b981"
                    }
                  ]}
                  onItemMove={(itemId, newStatus) => {
                    updateDebtMutation.mutate({
                      id: itemId,
                      status: newStatus as any
                    });
                  }}
                  renderCard={(debt) => (
                    <Card className="cursor-move hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">{debt.name}</CardTitle>
                        <CardDescription className="text-xs">{debt.creditor}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Restant</span>
                          <span className="font-semibold text-destructive">{formatCurrency(debt.remainingAmount)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Mensualité</span>
                          <span className="font-semibold">{formatCurrency(debt.monthlyPayment)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                />
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="to_verify" className="space-y-4">
          {toVerifyDebts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                Aucune dette à vérifier
              </CardContent>
            </Card>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {toVerifyDebts.map((debt) => (
                <DebtCard key={debt.id} debt={debt} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                Utilisez la vue Kanban pour gérer toutes les dettes ensemble
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="closed" className="space-y-4">
          {closedDebts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                Aucune dette clôturée
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {closedDebts.map((debt) => (
                <DebtCard key={debt.id} debt={debt} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
