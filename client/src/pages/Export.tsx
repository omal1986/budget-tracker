import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, FileText, Table as TableIcon } from "lucide-react";
import { toast } from "sonner";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('fr-FR');
}

export default function Export() {
  const [includeIncomes, setIncludeIncomes] = useState(true);
  const [includeExpenses, setIncludeExpenses] = useState(true);
  const [includeDebts, setIncludeDebts] = useState(true);
  const [includeSummary, setIncludeSummary] = useState(true);

  const { data: incomes } = trpc.incomes.list.useQuery();
  const { data: expenses } = trpc.expenses.list.useQuery();
  const { data: debts } = trpc.debts.list.useQuery();
  const { data: summary } = trpc.dashboard.summary.useQuery();

  const exportToCSV = () => {
    let csvContent = "";

    if (includeSummary && summary) {
      csvContent += "=== RÉSUMÉ FINANCIER ===\n";
      csvContent += "Type,Montant\n";
      csvContent += `Revenus Mensuels,${(summary.monthlyIncome / 100).toFixed(2)}\n`;
      csvContent += `Dépenses Mensuelles,${(summary.monthlyExpenses / 100).toFixed(2)}\n`;
      csvContent += `Paiements Dettes Mensuels,${(summary.monthlyDebtPayments / 100).toFixed(2)}\n`;
      csvContent += `Solde Mensuel,${(summary.balance / 100).toFixed(2)}\n`;
      csvContent += `Total Dettes,${(summary.totalDebt / 100).toFixed(2)}\n\n`;
    }

    if (includeIncomes && incomes) {
      csvContent += "=== ENTRÉES ===\n";
      csvContent += "Nom,Montant,Fréquence,Type,Date de début\n";
      incomes.forEach(income => {
        csvContent += `"${income.name}",${(income.amount / 100).toFixed(2)},${income.frequency},${income.isFixed ? 'Fixe' : 'Variable'},${formatDate(income.startDate)}\n`;
      });
      csvContent += "\n";
    }

    if (includeExpenses && expenses) {
      csvContent += "=== DÉPENSES ===\n";
      csvContent += "Nom,Montant,Objectif,Fréquence,Type,Date de début\n";
      expenses.forEach(expense => {
        csvContent += `"${expense.name}",${(expense.amount / 100).toFixed(2)},${expense.targetAmount ? (expense.targetAmount / 100).toFixed(2) : '-'},${expense.frequency},${expense.isFixed ? 'Fixe' : 'Variable'},${formatDate(expense.startDate)}\n`;
      });
      csvContent += "\n";
    }

    if (includeDebts && debts) {
      csvContent += "=== DETTES ===\n";
      csvContent += "Nom,Créancier,Montant Initial,Reste à Payer,Mensualité,Taux,Statut,Échéance\n";
      debts.forEach(debt => {
        csvContent += `"${debt.name}","${debt.creditor || '-'}",${(debt.initialAmount / 100).toFixed(2)},${(debt.remainingAmount / 100).toFixed(2)},${(debt.monthlyPayment / 100).toFixed(2)},${debt.interestRate ? (debt.interestRate / 100).toFixed(2) + '%' : '-'},${debt.status},${debt.dueDate ? formatDate(debt.dueDate) : '-'}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `budget_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Export CSV réussi");
  };

  const exportToPDF = () => {
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Export Budget</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            color: #333;
          }
          h1 {
            color: #2563eb;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 10px;
          }
          h2 {
            color: #059669;
            margin-top: 30px;
            border-bottom: 2px solid #059669;
            padding-bottom: 5px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }
          th {
            background-color: #f3f4f6;
            font-weight: bold;
          }
          .summary {
            background-color: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .summary-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .summary-item:last-child {
            border-bottom: none;
          }
          .amount-positive {
            color: #059669;
            font-weight: bold;
          }
          .amount-negative {
            color: #dc2626;
            font-weight: bold;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <h1>Rapport Financier</h1>
        <p>Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
    `;

    if (includeSummary && summary) {
      htmlContent += `
        <h2>Résumé Financier</h2>
        <div class="summary">
          <div class="summary-item">
            <span>Revenus Mensuels:</span>
            <span class="amount-positive">${formatCurrency(summary.monthlyIncome)}</span>
          </div>
          <div class="summary-item">
            <span>Dépenses Mensuelles:</span>
            <span class="amount-negative">${formatCurrency(summary.monthlyExpenses)}</span>
          </div>
          <div class="summary-item">
            <span>Paiements Dettes Mensuels:</span>
            <span class="amount-negative">${formatCurrency(summary.monthlyDebtPayments)}</span>
          </div>
          <div class="summary-item">
            <span>Solde Mensuel:</span>
            <span class="${summary.balance > 0 ? 'amount-positive' : 'amount-negative'}">${formatCurrency(summary.balance)}</span>
          </div>
          <div class="summary-item">
            <span>Total Dettes:</span>
            <span class="amount-negative">${formatCurrency(summary.totalDebt)}</span>
          </div>
        </div>
      `;
    }

    if (includeIncomes && incomes && incomes.length > 0) {
      htmlContent += `
        <h2>Entrées (${incomes.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Montant</th>
              <th>Fréquence</th>
              <th>Type</th>
              <th>Date de début</th>
            </tr>
          </thead>
          <tbody>
      `;
      incomes.forEach(income => {
        htmlContent += `
          <tr>
            <td>${income.name}</td>
            <td class="amount-positive">${formatCurrency(income.amount)}</td>
            <td>${income.frequency === 'monthly' ? 'Mensuel' : income.frequency === 'annual' ? 'Annuel' : 'Ponctuel'}</td>
            <td>${income.isFixed ? 'Fixe' : 'Variable'}</td>
            <td>${formatDate(income.startDate)}</td>
          </tr>
        `;
      });
      htmlContent += `
          </tbody>
        </table>
      `;
    }

    if (includeExpenses && expenses && expenses.length > 0) {
      htmlContent += `
        <h2>Dépenses (${expenses.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Montant</th>
              <th>Objectif</th>
              <th>Fréquence</th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
      `;
      expenses.forEach(expense => {
        htmlContent += `
          <tr>
            <td>${expense.name}</td>
            <td class="amount-negative">${formatCurrency(expense.amount)}</td>
            <td>${expense.targetAmount ? formatCurrency(expense.targetAmount) : '-'}</td>
            <td>${expense.frequency === 'monthly' ? 'Mensuel' : expense.frequency === 'annual' ? 'Annuel' : 'Ponctuel'}</td>
            <td>${expense.isFixed ? 'Fixe' : 'Variable'}</td>
          </tr>
        `;
      });
      htmlContent += `
          </tbody>
        </table>
      `;
    }

    if (includeDebts && debts && debts.length > 0) {
      htmlContent += `
        <h2>Dettes (${debts.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Créancier</th>
              <th>Initial</th>
              <th>Reste</th>
              <th>Mensualité</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
      `;
      debts.forEach(debt => {
        htmlContent += `
          <tr>
            <td>${debt.name}</td>
            <td>${debt.creditor || '-'}</td>
            <td>${formatCurrency(debt.initialAmount)}</td>
            <td class="amount-negative">${formatCurrency(debt.remainingAmount)}</td>
            <td>${formatCurrency(debt.monthlyPayment)}</td>
            <td>${debt.status === 'active' ? 'En cours' : debt.status === 'closed' ? 'Clôturé' : 'À vérifier'}</td>
          </tr>
        `;
      });
      htmlContent += `
          </tbody>
        </table>
      `;
    }

    htmlContent += `
        <div class="footer">
          <p>Budget Tracker - Rapport généré automatiquement</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `budget_export_${new Date().toISOString().split('T')[0]}.html`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Export HTML réussi (ouvrez le fichier dans un navigateur et imprimez en PDF)");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Export de Données</h1>
        <p className="text-muted-foreground mt-1">
          Exportez vos données financières pour analyse externe
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle>Options d'Export</CardTitle>
            <CardDescription>
              Sélectionnez les données à inclure dans l'export
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="summary"
                checked={includeSummary}
                onCheckedChange={(checked) => setIncludeSummary(checked as boolean)}
              />
              <Label htmlFor="summary" className="cursor-pointer">
                Résumé financier
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="incomes"
                checked={includeIncomes}
                onCheckedChange={(checked) => setIncludeIncomes(checked as boolean)}
              />
              <Label htmlFor="incomes" className="cursor-pointer">
                Entrées ({incomes?.length || 0})
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="expenses"
                checked={includeExpenses}
                onCheckedChange={(checked) => setIncludeExpenses(checked as boolean)}
              />
              <Label htmlFor="expenses" className="cursor-pointer">
                Dépenses ({expenses?.length || 0})
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="debts"
                checked={includeDebts}
                onCheckedChange={(checked) => setIncludeDebts(checked as boolean)}
              />
              <Label htmlFor="debts" className="cursor-pointer">
                Dettes ({debts?.length || 0})
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Export Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TableIcon className="w-5 h-5" />
                Export CSV
              </CardTitle>
              <CardDescription>
                Format tableur compatible Excel, Google Sheets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={exportToCSV} className="w-full" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Télécharger CSV
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Export PDF
              </CardTitle>
              <CardDescription>
                Rapport formaté pour impression et archivage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={exportToPDF} className="w-full" size="lg" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Télécharger HTML/PDF
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Le fichier HTML peut être ouvert dans un navigateur et imprimé en PDF
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>À propos de l'export</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>CSV:</strong> Format universel pour tableurs. Idéal pour analyse de données, 
            création de graphiques personnalisés ou import dans d'autres applications.
          </p>
          <p>
            <strong>HTML/PDF:</strong> Rapport formaté et lisible. Ouvrez le fichier HTML dans 
            votre navigateur, puis utilisez "Imprimer" et sélectionnez "Enregistrer en PDF" 
            pour obtenir un document PDF professionnel.
          </p>
          <p>
            Les exports incluent toutes les données sélectionnées avec leurs détails complets. 
            Aucune donnée sensible n'est envoyée à des serveurs externes - tout est généré 
            localement dans votre navigateur.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
