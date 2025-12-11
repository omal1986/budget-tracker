import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, CheckCircle2, AlertCircle, Download } from "lucide-react";
import { toast } from "sonner";
import Papa from "papaparse";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

interface CSVRow {
  date: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  suggestedCategory?: string;
  categoryId?: number;
}

export default function ImportCSV() {
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { data: categories } = trpc.categories.list.useQuery();
  const utils = trpc.useUtils();
  
  const createIncomeMutation = trpc.incomes.create.useMutation();
  const createExpenseMutation = trpc.expenses.create.useMutation();

  // Catégorisation intelligente basée sur les mots-clés
  const categorizTransaction = (description: string, amount: number): { type: "income" | "expense", categoryName: string } => {
    const desc = description.toLowerCase();
    
    // Détection du type (entrée ou dépense)
    const isIncome = amount > 0 || 
      desc.includes("salaire") || 
      desc.includes("virement") || 
      desc.includes("allocation") ||
      desc.includes("remboursement");
    
    if (isIncome) {
      // Catégorisation des entrées
      if (desc.includes("salaire") || desc.includes("paie")) return { type: "income", categoryName: "Salaire" };
      if (desc.includes("allocation") || desc.includes("caf")) return { type: "income", categoryName: "Allocations" };
      if (desc.includes("formation") || desc.includes("cours")) return { type: "income", categoryName: "Formation" };
      return { type: "income", categoryName: "Autres revenus" };
    } else {
      // Catégorisation des dépenses
      if (desc.includes("loyer") || desc.includes("immobilier")) return { type: "expense", categoryName: "Logement" };
      if (desc.includes("assurance")) return { type: "expense", categoryName: "Assurances" };
      if (desc.includes("carrefour") || desc.includes("delhaize") || desc.includes("colruyt") || desc.includes("supermarché")) return { type: "expense", categoryName: "Alimentation" };
      if (desc.includes("restaurant") || desc.includes("resto") || desc.includes("pizza")) return { type: "expense", categoryName: "Restaurants" };
      if (desc.includes("essence") || desc.includes("parking") || desc.includes("stib") || desc.includes("transport")) return { type: "expense", categoryName: "Transport" };
      if (desc.includes("téléphone") || desc.includes("internet") || desc.includes("proximus") || desc.includes("orange")) return { type: "expense", categoryName: "Communication" };
      if (desc.includes("école") || desc.includes("crèche") || desc.includes("enfant")) return { type: "expense", categoryName: "Enfants" };
      if (desc.includes("taxe") || desc.includes("impôt")) return { type: "expense", categoryName: "Taxes" };
      return { type: "expense", categoryName: "Alimentation" };
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed: CSVRow[] = results.data.map((row: any) => {
          // Détection automatique des colonnes (formats courants des banques)
          const date = row.Date || row.date || row.DATE || row["Date de valeur"] || "";
          const description = row.Description || row.description || row.Libellé || row.libelle || row["Libellé"] || "";
          const amountStr = row.Amount || row.amount || row.Montant || row.montant || "0";
          
          // Nettoyage du montant (enlever les espaces, remplacer virgule par point)
          const cleanAmount = amountStr.toString().replace(/\s/g, "").replace(",", ".");
          const amount = parseFloat(cleanAmount) || 0;
          
          const { type, categoryName } = categorizTransaction(description, amount);
          
          // Trouver l'ID de la catégorie suggérée
          const category = categories?.find(c => 
            c.name.toLowerCase() === categoryName.toLowerCase() && 
            c.type === type
          );
          
          return {
            date,
            description,
            amount: Math.abs(amount),
            type,
            suggestedCategory: categoryName,
            categoryId: category?.id
          };
        });
        
        setCsvData(parsed);
        setIsProcessing(false);
        toast.success(`${parsed.length} transactions détectées`);
      },
      error: (error) => {
        console.error("Erreur de parsing CSV:", error);
        toast.error("Erreur lors de la lecture du fichier CSV");
        setIsProcessing(false);
      }
    });
  };

  const handleCategoryChange = (index: number, categoryId: string) => {
    const newData = [...csvData];
    newData[index].categoryId = parseInt(categoryId);
    setCsvData(newData);
  };

  const handleImport = async () => {
    setIsProcessing(true);
    let successCount = 0;
    let errorCount = 0;

    for (const row of csvData) {
      try {
        if (row.type === "income") {
          await createIncomeMutation.mutateAsync({
            name: row.description,
            amount: Math.round(row.amount * 100),
            frequency: "one-time",
            isFixed: false,
            categoryId: row.categoryId,
            startDate: row.date ? new Date(row.date) : new Date()
          });
        } else {
          await createExpenseMutation.mutateAsync({
            name: row.description,
            amount: Math.round(row.amount * 100),
            frequency: "one-time",
            isFixed: false,
            categoryId: row.categoryId,
            startDate: row.date ? new Date(row.date) : new Date()
          });
        }
        successCount++;
      } catch (error) {
        console.error("Erreur d'import:", error);
        errorCount++;
      }
    }

    setIsProcessing(false);
    
    if (successCount > 0) {
      toast.success(`${successCount} transactions importées avec succès`);
      utils.incomes.list.invalidate();
      utils.expenses.list.invalidate();
      utils.dashboard.summary.invalidate();
      setCsvData([]);
    }
    
    if (errorCount > 0) {
      toast.error(`${errorCount} transactions ont échoué`);
    }
  };

  const downloadTemplate = () => {
    const template = "Date,Description,Amount\n2024-01-15,Salaire,4056.00\n2024-01-16,Carrefour,-85.50\n2024-01-17,Restaurant,-45.00";
    const blob = new Blob([template], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_import.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Import CSV Bancaire</h1>
        <p className="text-muted-foreground mt-1">
          Importez vos relevés bancaires et catégorisez automatiquement vos transactions
        </p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Télécharger un fichier CSV
          </CardTitle>
          <CardDescription>
            Formats acceptés : CSV avec colonnes Date, Description, Amount (ou Montant)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csvFile">Fichier CSV</Label>
            <Input
              id="csvFile"
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={isProcessing}
            />
          </div>
          
          <Button
            variant="outline"
            onClick={downloadTemplate}
            className="w-full"
          >
            <Download className="w-4 h-4 mr-2" />
            Télécharger un modèle CSV
          </Button>
        </CardContent>
      </Card>

      {/* Preview Section */}
      {csvData.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Prévisualisation ({csvData.length} transactions)
                </CardTitle>
                <CardDescription>
                  Vérifiez et ajustez les catégories avant d'importer
                </CardDescription>
              </div>
              <Button onClick={handleImport} disabled={isProcessing}>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Importer toutes les transactions
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Catégorie</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-sm">{row.date}</TableCell>
                      <TableCell className="font-medium">{row.description}</TableCell>
                      <TableCell className={row.type === "income" ? "text-accent font-semibold" : "text-destructive font-semibold"}>
                        {row.type === "income" ? "+" : "-"}{formatCurrency(Math.round(row.amount * 100))}
                      </TableCell>
                      <TableCell>
                        <Badge variant={row.type === "income" ? "default" : "destructive"}>
                          {row.type === "income" ? "Entrée" : "Dépense"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={row.categoryId?.toString() || ""}
                          onValueChange={(value) => handleCategoryChange(index, value)}
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder={row.suggestedCategory || "Choisir..."} />
                          </SelectTrigger>
                          <SelectContent>
                            {categories
                              ?.filter(c => c.type === row.type)
                              .map(category => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  {category.icon} {category.name}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertCircle className="w-5 h-5 text-primary" />
            Comment ça marche ?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. <strong>Exportez</strong> vos transactions depuis votre banque en ligne (format CSV)</p>
          <p>2. <strong>Téléchargez</strong> le fichier CSV ci-dessus</p>
          <p>3. <strong>Vérifiez</strong> les catégories suggérées automatiquement</p>
          <p>4. <strong>Ajustez</strong> les catégories si nécessaire</p>
          <p>5. <strong>Importez</strong> toutes les transactions en un clic</p>
          <p className="pt-2 text-xs">💡 <strong>Astuce :</strong> L'application détecte automatiquement les catégories basées sur les mots-clés (Carrefour → Alimentation, Restaurant → Restaurants, etc.)</p>
        </CardContent>
      </Card>
    </div>
  );
}
