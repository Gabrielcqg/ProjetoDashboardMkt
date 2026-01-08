import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ClientManagement from "./pages/ClientManagement";
import Calendar from "./pages/Calendar";
import TrendsAI from "./pages/TrendsAI";
import AIAssistant from "./pages/AIAssistant";
import Settings from "./pages/Settings";
import FunnelPreview from "./pages/FunnelPreview"; // Temporary preview page
import Proposals from "./pages/Proposals";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/clients" element={<ClientManagement />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/tendencias-descobertas" element={<TrendsAI />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/proposals" element={<Proposals />} />
            <Route path="/funnel-preview" element={<FunnelPreview />} /> {/* Temporary: Isolated Organic Funnel preview */}
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
