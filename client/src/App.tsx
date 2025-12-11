import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Incomes from "./pages/Incomes";
import Expenses from "./pages/Expenses";
import Debts from "./pages/Debts";
import Strategies from "./pages/Strategies";
import Export from "./pages/Export";
import ImportCSV from "./pages/ImportCSV";
import SavingsSimulator from "./pages/SavingsSimulator";
import DebtAccelerator from "./pages/DebtAccelerator";

function Router() {
  return (
    <Switch>
      <Route path="/">
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      <Route path="/incomes">
        <DashboardLayout>
          <Incomes />
        </DashboardLayout>
      </Route>
      <Route path="/expenses">
        <DashboardLayout>
          <Expenses />
        </DashboardLayout>
      </Route>
      <Route path="/debts">
        <DashboardLayout>
          <Debts />
        </DashboardLayout>
      </Route>
      <Route path="/strategies">
        <DashboardLayout>
          <Strategies />
        </DashboardLayout>
      </Route>
      <Route path="/export">
        <DashboardLayout>
          <Export />
        </DashboardLayout>
      </Route>
      <Route path="/import">
        <DashboardLayout>
          <ImportCSV />
        </DashboardLayout>
      </Route>
      <Route path="/savings">
        <DashboardLayout>
          <SavingsSimulator />
        </DashboardLayout>
      </Route>
      <Route path="/accelerator">
        <DashboardLayout>
          <DebtAccelerator />
        </DashboardLayout>
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
