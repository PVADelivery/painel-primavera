// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo, useState, useEffect, useRef } from "react";
import { 
  DollarSign, TrendingUp, Package, ArrowUpCircle, ArrowDownCircle, 
  Trash2, Pencil, Calendar, Clock as ClockIcon, AlertCircle, Tag, Plus, X, Settings, Filter, Download, Printer, Search, FileText, Check, CheckCircle2,
  Percent, Coins, History, RotateCcw, AlertTriangle, Eye
} from "lucide-react";
import { StatsCard } from "@/components/admin/StatsCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { StoreCreditsPanel } from "@/components/admin/StoreCreditsPanel";
import { CustomerCreditsPanel } from "@/components/admin/CustomerCreditsPanel";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

export const Route = createFileRoute("/admin/reports")({
  component: ReportsPage,
});

const PIE_COLORS = ["#22c55e", "#ef4444", "#3b82f6", "#eab308"];

function getCfTypeDetails(type: string) {
  const isIncome = type === "income" || type === "entrada" || type === "receita";
  return isIncome
    ? {
        Icon: ArrowUpCircle,
        label: "Entrada",
        sign: "+",
        textColor: "text-emerald-500",
        barColor: "bg-emerald-500",
        badgeBg: "bg-emerald-500/10 text-emerald-500",
      }
    : {
        Icon: ArrowDownCircle,
        label: "Saída",
        sign: "-",
        textColor: "text-rose-500",
        barColor: "bg-rose-500",
        badgeBg: "bg-rose-500/10 text-rose-500",
      };
}

const PAYMENT_LABELS: Record<string, string> = {
  money: "Dinheiro",
  dinheiro: "Dinheiro",
  pix: "Pix",
  cartao: "Cartão (Maquininha)",
  credit_card: "Cartão de Crédito",
  debit_card: "Cartão de Débito",
  convenio: "Convênio",
  voucher: "Vale Refeição",
  online: "Pagamento Online",
  "Não informado": "Não informado"
};

// Helpers puros em escopo de módulo para evitar TDZ ou re-criações
const toLocalDateStr = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const isCompletedDelivery = (status: string) => {
  return status === "completed" || status === "delivered" || status === "finished" || status === "concluded" || status === "entregue" || status === "finalizada";
};

const cleanStr = (s: string) =>
  (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function ReportsPage() {
  const { toast } = useToast();

  // Filtros Avançados
  const [period, setPeriod] = useState("month");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("all");
  const [selectedDriver, setSelectedDriver] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState("all");
  const [valMin, setValMin] = useState("");
  const [valMax, setValMax] = useState("");

  // Dados carregados do Banco
  const [allDeliveries, setAllDeliveries] = useState([]);
  const [loadingDeliveries, setLoadingDeliveries] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [storeCreditTxs, setStoreCreditTxs] = useState<any[]>([]);
  const [storeCredits, setStoreCredits] = useState<any[]>([]);

  // Fluxo de Caixa states
  const [cashFlows, setCashFlows] = useState([]);
  const [isLoadingCF, setIsLoadingCF] = useState(true);
  const [cfForm, setCfForm] = useState({
    description: "",
    category: "",
    amount: "",
    type: "expense",
    date: new Date().toISOString().split("T")[0],
    origin: ""
  });
  const [editingCf, setEditingCf] = useState(null);

  // Filtros avançados do Fluxo de Caixa
  const [cfFilterType, setCfFilterType] = useState<"all" | "income" | "expense" | "receivable" | "payable">("all");
  const [cfSearch, setCfSearch] = useState("");
  const [cfCategoryFilter, setCfCategoryFilter] = useState("all");
  const [cfOriginFilter, setCfOriginFilter] = useState("all");
  const [cfPeriodFilter, setCfPeriodFilter] = useState("all");

  // Modal de Pagamento de Repasse ao Entregador
  const [payDriverDialogData, setPayDriverDialogData] = useState<{ name: string; id: string; user_id?: string | null; due: number; deliveries: number; totalEarned?: number; paidAmount?: number; isFullyPaid?: boolean; payouts?: any[] } | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => toLocalDateStr(new Date()));
  const [payMethod, setPayMethod] = useState("Pix");
  const [payNotes, setPayNotes] = useState("");
  const [submittingPay, setSubmittingPay] = useState(false);
  const [driverSearchTerm, setDriverSearchTerm] = useState("");
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<"pending" | "paid" | "all">("pending");
  const [payoutCalcMode, setPayoutCalcMode] = useState<"all" | "period">("period");
  const [historyModalDriver, setHistoryModalDriver] = useState<{ name: string; id: string; payouts: any[] } | null>(null);
  const isSubmittingPayRef = useRef(false);

  const openPayDriverModal = (drv: { name: string; id: string; user_id?: string | null; due: number; deliveries: number; totalEarned?: number; paidAmount?: number; isFullyPaid?: boolean; payouts?: any[] }) => {
    if (drv.isFullyPaid || drv.due <= 0.05) {
      toast({
        title: "Motoboy Já Pago!",
        description: `O pagamento de ${drv.name} já foi registrado e quitado neste período (${drv.deliveries} entregas). Não há valor pendente.`,
      });
      return;
    }
    setPayDriverDialogData(drv);
    setPayAmount(drv.due > 0 ? drv.due.toFixed(2) : "0.00");
    setPayDate(toLocalDateStr(new Date()));
    setPayMethod("Pix");
    setPayNotes("");
  };

  const handleConfirmPayDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingPayRef.current) return;
    if (!payDriverDialogData || !payAmount || Number(payAmount) <= 0) {
      toast({ title: "Informe um valor de pagamento válido", variant: "destructive" });
      return;
    }

    if (payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05) {
      toast({
        title: "Pagamento Já Efetuado",
        description: `O motoboy ${payDriverDialogData.name} já está quitado neste período. Não é permitido registrar pagamento duplicado.`,
        variant: "destructive"
      });
      setPayDriverDialogData(null);
      return;
    }

    const amountVal = Number(payAmount);
    if (amountVal > (payDriverDialogData.due + 0.10)) {
      toast({
        title: "Valor Maior que o Saldo a Pagar",
        description: `O valor máximo pendente para ${payDriverDialogData.name} é de ${payDriverDialogData.due.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}.`,
        variant: "destructive"
      });
      return;
    }

    const dateStr = payDate || toLocalDateStr(new Date());
    const periodLabel = dateFrom && dateTo ? ` (Ref. ${dateFrom} a ${dateTo})` : "";
    const descriptionStr = `Repasse Entregador: ${payDriverDialogData.name} [ID: ${payDriverDialogData.id || "base"}] (${payDriverDialogData.deliveries} entregas)${periodLabel}${payNotes ? ` - ${payNotes}` : ''}`;

    isSubmittingPayRef.current = true;
    setSubmittingPay(true);
    try {
      // TRAVA AO VIVO NO BANCO: verifica diretamente no Supabase antes de inserir para impedir pagamento duplicado
      const { data: recentPayouts } = await supabase
        .from('platform_cash_flow')
        .select('id, description, category, amount, type, date, origin, created_at')
        .eq('type', 'expense')
        .order('created_at', { ascending: false })
        .limit(500);

      if (Array.isArray(recentPayouts)) {
        const targetNormName = cleanStr(payDriverDialogData.name);
        const targetIds = [payDriverDialogData.id, payDriverDialogData.user_id].filter(Boolean).map(String);
        const nowMs = Date.now();

        const matchingDriverPayouts = recentPayouts.filter((cf: any) => {
          const catLower = (cf.category || "").toLowerCase();
          const descLower = (cf.description || "").toLowerCase();
          const isRepasse = catLower.includes("repasse") || catLower.includes("motoboy") || catLower.includes("entregador") || descLower.includes("repasse") || descLower.includes("motoboy");
          if (!isRepasse) return false;

          const idMatch = cf.description?.match(/\[ID:\s*([^\]]+)\]/i);
          const taggedId = idMatch?.[1]?.trim();
          if (taggedId && taggedId !== "base" && targetIds.includes(taggedId)) return true;

          const descNorm = cleanStr(cf.description);
          return targetNormName.length >= 3 && descNorm.includes(targetNormName);
        });

        // 1. Bloqueio de clique duplo / reenvio recente (mesmo motoboy e mesmo valor nos últimos 10 minutos)
        const recentDuplicate = matchingDriverPayouts.find((cf: any) => {
          const createdMs = cf.created_at ? new Date(cf.created_at).getTime() : 0;
          const isWithin10Min = createdMs > 0 && (nowMs - createdMs) < 10 * 60 * 1000;
          const sameAmount = Math.abs(Number(cf.amount || 0) - amountVal) <= 0.05;
          return isWithin10Min && sameAmount;
        });

        if (recentDuplicate) {
          await fetchCashFlow();
          toast({
            title: "Pagamento Duplicado Bloqueado!",
            description: `Já existe um pagamento de ${Number(recentDuplicate.amount).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} para ${payDriverDialogData.name} registrado há poucos minutos.`,
            variant: "destructive",
          });
          setPayDriverDialogData(null);
          return;
        }

        // 2. Recalcula total já pago no banco para o período selecionado e bloqueia se já estiver quitado ou exceder o saldo real
        const paidInDbForPeriod = matchingDriverPayouts.reduce((sum: number, cf: any) => {
          if (payoutCalcMode === "all") {
            return sum + Number(cf.amount || 0);
          }
          let inPeriod = true;
          if (cf.date) {
            if (dateFrom && cf.date < dateFrom) inPeriod = false;
            if (dateTo && cf.date > dateTo) inPeriod = false;
          }
          if (!inPeriod && dateFrom && dateTo && cf.description?.includes(dateFrom) && cf.description?.includes(dateTo)) {
            inPeriod = true;
          }
          return inPeriod ? sum + Number(cf.amount || 0) : sum;
        }, 0);

        const totalEarnedRef = Number(payDriverDialogData.totalEarned ?? (payDriverDialogData.due + (payDriverDialogData.paidAmount ?? 0)));
        const liveRemainingDue = Math.max(0, totalEarnedRef - paidInDbForPeriod);

        if (liveRemainingDue <= 0.05) {
          await fetchCashFlow();
          toast({
            title: "Motoboy Já Está Quitado!",
            description: `${payDriverDialogData.name} já recebeu ${paidInDbForPeriod.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} neste período. Pagamento duplicado bloqueado.`,
            variant: "destructive",
          });
          setPayDriverDialogData(null);
          return;
        }

        if (amountVal > liveRemainingDue + 0.10) {
          await fetchCashFlow();
          toast({
            title: "Saldo Atualizado — Valor Excede o Pendente",
            description: `Já constam ${paidInDbForPeriod.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} pagos para ${payDriverDialogData.name}. O saldo real restante é ${liveRemainingDue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}.`,
            variant: "destructive",
          });
          setPayAmount(liveRemainingDue.toFixed(2));
          return;
        }
      }

      let insertError: any = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const { error } = await supabase.from('platform_cash_flow').insert({
            description: descriptionStr,
            category: "Repasse Motoboy",
            amount: amountVal,
            type: "expense",
            date: dateStr,
            origin: payMethod || "Pix"
          });
          if (!error) {
            insertError = null;
            break;
          }
          insertError = error;
        } catch (fetchErr: any) {
          insertError = fetchErr;
        }
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
        }
      }

      if (insertError) throw insertError;

      // Optimistic update imediato no fluxo de caixa local para zerar o saldo na mesma hora na interface
      const newEntry = {
        id: "temp-" + Date.now(),
        description: descriptionStr,
        category: "Repasse Motoboy",
        amount: amountVal,
        type: "expense",
        date: dateStr,
        origin: payMethod || "Pix",
        created_at: new Date().toISOString()
      };
      setCashFlows((prev: any[]) => [newEntry, ...(Array.isArray(prev) ? prev : [])]);

      toast({
        title: "Pagamento Registrado com Sucesso!",
        description: `${amountVal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} marcados como pagos para ${payDriverDialogData.name} (${payMethod}).`,
      });

      setPayDriverDialogData(null);
      try {
        await fetchCashFlow();
      } catch (e) {
        console.warn("[reports] Aviso ao atualizar fluxo de caixa pós-repasse:", e);
      }
    } catch (err: any) {
      const msg = err?.message || String(err);
      toast({
        title: "Erro ao registrar pagamento",
        description: msg.includes("Failed to fetch") || msg.includes("NetworkError") || msg.includes("network")
          ? "Oscilação temporária na conexão. Por favor, tente novamente."
          : msg || "Verifique as permissões da tabela platform_cash_flow.",
        variant: "destructive"
      });
    } finally {
      isSubmittingPayRef.current = false;
      setSubmittingPay(false);
    }
  };

  const handleDeletePayout = async (payoutId: string) => {
    if (!confirm("Tem certeza que deseja estornar/excluir esta baixa de repasse? O saldo do entregador será recalculado imediatamente.")) return;
    try {
      const { error } = await supabase.from('platform_cash_flow').delete().eq('id', payoutId);
      if (error) throw error;
      toast({ title: "Baixa estornada com sucesso!" });
      await fetchCashFlow();
      if (historyModalDriver) {
        setHistoryModalDriver((prev) => prev ? {
          ...prev,
          payouts: prev.payouts.filter(p => p.id !== payoutId)
        } : null);
      }
    } catch (err: any) {
      toast({ title: "Erro ao estornar baixa", description: err.message, variant: "destructive" });
    }
  };

  const DEFAULT_CATEGORIES = {
    expense: ["Repasse Motoboy", "Thyelle - pessoal", "Abastecimento", "Oficina - manutenção", "Fixo Mensal - empresa", "Aluguel", "Luz", "Internet - telefone", "Água", "Papelaria - limpeza", "Veículo", "Outras Despesas"],
    income: ["Venda - Créditos Lojista", "Venda - cupom 5,00", "Venda - cupom 6,00", "Açaí primavera", "Outras Receitas"],
    receivable: ["Contas a Receber", "Venda a Prazo", "Empresas Faturadas", "Cheque Pré-datado", "Outros Direitos"],
    payable: ["Contas a Pagar", "Fornecedores", "Impostos a Pagar", "Aluguel Futuro", "Empréstimo / Financiamento", "Outras Obrigações"]
  };
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);
  const [manageCategoryType, setManageCategoryType] = useState('expense');
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cashFlowCategories');
      if (saved) {
        const parsed = JSON.parse(saved);
        setCategories({
          ...DEFAULT_CATEGORIES,
          ...parsed,
          receivable: parsed.receivable || DEFAULT_CATEGORIES.receivable,
          payable: parsed.payable || DEFAULT_CATEGORIES.payable,
        });
      }
    } catch (e) {}
  }, []);

  const saveCategories = (newCats) => {
    setCategories(newCats);
    try { localStorage.setItem('cashFlowCategories', JSON.stringify(newCats)); } catch (e) {}
  };


  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    const newCats = { ...categories };
    if (!newCats[manageCategoryType].includes(newCategoryName.trim())) {
      newCats[manageCategoryType].push(newCategoryName.trim());
      saveCategories(newCats);
    }
    setNewCategoryName('');
  };

  const handleRemoveCategory = (cat) => {
    if (!confirm(`Tem certeza que deseja remover a categoria "${cat}"?`)) return;
    const newCats = { ...categories };
    newCats[manageCategoryType] = newCats[manageCategoryType].filter(c => c !== cat);
    saveCategories(newCats);
  };

  // Carregar dados iniciais
  const fetchData = async () => {
    setLoadingDeliveries(true);

    // 1. Buscar empresas, motoristas, perfis e transações de créditos para preencher filtros e breakdowns
    const [companiesRes, driversRes, profilesRes, creditTxsRes, storeCreditsRes] = await Promise.all([
      supabase.from("companies").select("id, name, commission_percentage"),
      supabase.from("delivery_drivers").select("id, user_id, delivery_fee_tax"),
      supabase.from("profiles").select("user_id, full_name, phone"),
      supabase.from("company_credit_transactions").select("*").order("created_at", { ascending: false }),
      supabase.from("company_credits").select("*"),
    ]);

    if (creditTxsRes.data) setStoreCreditTxs(creditTxsRes.data);
    if (storeCreditsRes.data) setStoreCredits(storeCreditsRes.data);

    const compData = companiesRes.data || [];
    setCompanies(compData);

    const profMap = new Map(profilesRes.data?.map(p => [p.user_id, p]) || []);
    const driverByIdMap = new Map((driversRes.data || []).map(d => [d.id, d]));
    const driverByUserIdMap = new Map((driversRes.data || []).map(d => [d.user_id, d]));

    const drvData = (driversRes.data || []).map(d => ({
      ...d,
      full_name: profMap.get(d.user_id)?.full_name || "Motoboy Base",
      phone: profMap.get(d.user_id)?.phone || ""
    }));
    setDrivers(drvData);

    // 2. Buscar TODAS as entregas do Supabase sem corte de 1.000 linhas via paginação
    let allDeliveriesRaw: any[] = [];
    let page = 0;
    const PAGE_SIZE = 1000;
    let hasMore = true;

    while (hasMore) {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      const { data: pageData, error: pageErr } = await supabase
        .from("deliveries")
        .select(`
          *,
          companies(id, name, commission_percentage),
          delivery_drivers(id, user_id, delivery_fee_tax)
        `)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (pageErr) {
        console.error("Erro ao buscar página de entregas:", pageErr);
        break;
      }
      if (pageData && pageData.length > 0) {
        allDeliveriesRaw.push(...pageData);
        if (pageData.length < PAGE_SIZE) {
          hasMore = false;
        } else {
          page++;
        }
      } else {
        hasMore = false;
      }
    }

    if (allDeliveriesRaw.length > 0) {
      // Normalizar motoristas com nomes reais obtidos do Map de perfis e delivery_drivers
      const normalized = allDeliveriesRaw.map((d: any) => {
        const rawDriver = d.delivery_drivers || driverByIdMap.get(d.driver_id) || driverByUserIdMap.get(d.driver_id);
        let driver_name = "Motoboy Base";
        let delivery_fee_tax = 0.40; // taxa padrão
        if (rawDriver) {
          const prof = profMap.get(rawDriver.user_id);
          driver_name = prof?.full_name || rawDriver.full_name || "Motoboy Base";
          delivery_fee_tax = rawDriver.delivery_fee_tax !== null && rawDriver.delivery_fee_tax !== undefined ? Number(rawDriver.delivery_fee_tax) : 0.40;
        } else if (d.driver_id && profMap.get(d.driver_id)) {
          driver_name = profMap.get(d.driver_id)?.full_name || "Motoboy Base";
        }

        const orderValue = d.order_value !== null && d.order_value !== undefined ? Number(d.order_value) : 0;
        const deliveryFee = Number(
          (d.delivery_fee != null && Number(d.delivery_fee) > 0)
            ? d.delivery_fee
            : (d.value != null && Number(d.value) > 0)
              ? d.value
              : (d.price != null && Number(d.price) > 0)
                ? d.price
                : 0
        );
        const compCommPercent = d.companies?.commission_percentage !== null && d.companies?.commission_percentage !== undefined ? Number(d.companies.commission_percentage) : 0;

        return {
          ...d,
          driver_name,
          delivery_fee_tax,
          order_value: orderValue,
          delivery_fee: deliveryFee,
          company_commission_percent: compCommPercent,
          payment_method: d.payment_method || "Não informado"
        };
      });
      setAllDeliveries(normalized);
    } else {
      setAllDeliveries([]);
    }
    setLoadingDeliveries(false);
  };

  const fetchCashFlow = async () => {
    setIsLoadingCF(true);
    try {
      let allCf: any[] = [];
      let page = 0;
      const PAGE_SIZE = 1000;
      let hasMore = true;

      while (hasMore) {
        const from = page * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;
        const { data: cfPage, error } = await supabase
          .from('platform_cash_flow')
          .select('*')
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .range(from, to);

        if (error) {
          console.error("[reports] Erro ao buscar fluxo de caixa:", error);
          break;
        }
        if (cfPage && cfPage.length > 0) {
          allCf = allCf.concat(cfPage);
          hasMore = cfPage.length === PAGE_SIZE;
          page++;
        } else {
          hasMore = false;
        }
      }

      setCashFlows(allCf);
    } finally {
      setIsLoadingCF(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchCashFlow();
  }, []);

  // Calcular limites de datas baseados no período rápido
  useEffect(() => {
    if (period === "custom") return;
    const now = new Date();
    let start: Date | null = null;
    let end: Date | null = null;

    if (period === "today") {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (period === "yesterday") {
      const y = new Date(now);
      y.setDate(now.getDate() - 1);
      start = new Date(y.getFullYear(), y.getMonth(), y.getDate(), 0, 0, 0, 0);
      end = new Date(y.getFullYear(), y.getMonth(), y.getDate(), 23, 59, 59, 999);
    } else if (period === "7d") {
      start = new Date(now);
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (period === "month") {
      // Mês corrente completo (do dia 1º ao último dia do mês)
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (period === "last_month") {
      // Mês passado completo (do dia 1º ao último dia do mês passado)
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    } else {
      return;
    }

    if (start && end) {
      setDateFrom(toLocalDateStr(start));
      setDateTo(toLocalDateStr(end));
    }
  }, [period]);

  // Aplicar Filtros nos dados locais carregados
  const filteredDeliveries = useMemo(() => {
    return allDeliveries.filter((d) => {
      // 1. Filtro Geral
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const customerMatch = d.customer_name?.toLowerCase().includes(search);
        const addressMatch = d.address?.toLowerCase().includes(search) || d.dropoff_address?.toLowerCase().includes(search);
        const idMatch = d.id?.toLowerCase().includes(search);
        if (!customerMatch && !addressMatch && !idMatch) return false;
      }

      // 2. Filtro de Empresa
      if (selectedCompany !== "all" && d.company_id !== selectedCompany) return false;

      // 3. Filtro de Motorista/Entregador
      if (selectedDriver !== "all" && d.driver_id !== selectedDriver) return false;

      // 4. Filtro de Status
      if (selectedStatus !== "all" && d.status !== selectedStatus) return false;

      // 5. Filtro de Forma de Pagamento
      if (selectedPayment !== "all" && d.payment_method !== selectedPayment) return false;

      // 6. Datas — comparar exatamente a data local (YYYY-MM-DD) da corrida
      if (dateFrom || dateTo) {
        const rawDate = d.created_at || d.completed_at || d.delivered_at;
        if (rawDate) {
          const dDate = new Date(rawDate);
          const dDateStr = toLocalDateStr(dDate);
          if (dateFrom && dDateStr < dateFrom) return false;
          if (dateTo && dDateStr > dateTo) return false;
        }
      }

      // 7. Faixa de Valores
      if (valMin && d.delivery_fee < Number(valMin)) return false;
      if (valMax && d.delivery_fee > Number(valMax)) return false;

      return true;
    });
  }, [allDeliveries, searchTerm, selectedCompany, selectedDriver, selectedStatus, selectedPayment, dateFrom, dateTo, valMin, valMax]);

  // KPIs
  const kpis = useMemo(() => {
    const total = filteredDeliveries.length;
    const finished = filteredDeliveries.filter((d) => isCompletedDelivery(d.status)).length;
    const successRate = total > 0 ? (finished / total) * 100 : 0;

    // Faturamento Total (Bruto das taxas de entrega finalizadas)
    const finishedDeliveries = filteredDeliveries.filter((d) => isCompletedDelivery(d.status));
    const grossRevenue = finishedDeliveries.reduce((s, d) => s + d.delivery_fee, 0);

    // Comissões Estimadas da Central (retidos do entregador)
    // Regra: Motoboy recebe 75% da taxa de entrega, App retém 25% da taxa de entrega
    const estimatedCommissions = finishedDeliveries.reduce((s, d) => s + (d.delivery_fee * 0.25), 0);

    // Ticket Médio
    const averageTicket = finished > 0 ? grossRevenue / finished : 0;

    // ── COMISSÃO DA PLATAFORMA (2% SOBRE OS CRÉDITOS VENDIDOS AOS LOJISTAS) ──
    let relevantCreditTxs = (storeCreditTxs || []).filter(
      (t: any) => t.type === "purchase" || (t.type === "manual_add" && Number(t.amount) > 0) || Number(t.amount) > 0
    );

    if (selectedCompany && selectedCompany !== "all") {
      relevantCreditTxs = relevantCreditTxs.filter((t: any) => t.company_id === selectedCompany);
    }

    if (dateFrom) {
      const [fy, fm, fd] = dateFrom.split("-").map(Number);
      const fromDate = new Date(fy, fm - 1, fd, 0, 0, 0);
      relevantCreditTxs = relevantCreditTxs.filter((t: any) => new Date(t.created_at) >= fromDate);
    }
    if (dateTo) {
      const [ty, tm, td] = dateTo.split("-").map(Number);
      const toDate = new Date(ty, tm - 1, td, 23, 59, 59, 999);
      relevantCreditTxs = relevantCreditTxs.filter((t: any) => new Date(t.created_at) <= toDate);
    }

    let totalCreditsSold = relevantCreditTxs.reduce((s: number, t: any) => s + Number(t.amount || 0), 0);

    // Fallback: se não houver transações detalhadas ou não houver filtro de data/empresa
    if (totalCreditsSold === 0 && !dateFrom && !dateTo && (!selectedCompany || selectedCompany === "all")) {
      totalCreditsSold = (storeCredits || []).reduce((s: number, c: any) => s + Number(c.total_purchased || 0), 0);
    }

    // Comissão da plataforma devida pela cliente (2% dos créditos vendidos)
    const platformCommission = totalCreditsSold * 0.02;

    return {
      total,
      finished,
      successRate,
      grossRevenue,
      estimatedCommissions,
      averageTicket,
      totalCreditsSold,
      platformCommission
    };
  }, [filteredDeliveries, storeCreditTxs, storeCredits, selectedCompany, dateFrom, dateTo]);

  // Gráfico de Tendência (Agrupado por dia)
  const chartData = useMemo(() => {
    const dailyMap = new Map();
    const finished = filteredDeliveries.filter((d) => isCompletedDelivery(d.status));

    finished.forEach((d) => {
      const dateStr = new Date(d.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
      if (!dailyMap.has(dateStr)) {
        dailyMap.set(dateStr, { name: dateStr, Faturamento: 0, Comissão: 0 });
      }
      const dayData = dailyMap.get(dateStr);
      dayData.Faturamento += d.delivery_fee;
      dayData.Comissão += (d.delivery_fee * 0.25);
    });

    return Array.from(dailyMap.values()).reverse();
  }, [filteredDeliveries]);

  // Distribuição de status (Gráfico Pizza)
  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = { Finalizada: 0, Cancelada: 0, Outros: 0 };
    filteredDeliveries.forEach((d) => {
      if (isCompletedDelivery(d.status)) {
        counts.Finalizada += 1;
      } else if (d.status === "cancelled") {
        counts.Cancelada += 1;
      } else {
        counts.Outros += 1;
      }
    });

    return [
      { name: "Finalizada", value: counts.Finalizada },
      { name: "Cancelada", value: counts.Cancelada },
      { name: "Outros", value: counts.Outros },
    ].filter(v => v.value > 0);
  }, [filteredDeliveries]);

  // Relação por Empresa (Top 20)
  const companyBreakdown = useMemo(() => {
    const map: Record<string, { name: string; deliveries: number; revenue: number; due: number }> = {};
    const finished = filteredDeliveries.filter((d) => isCompletedDelivery(d.status));

    finished.forEach((d) => {
      const name = d.companies?.name || "Lojas / Diretas";
      const id = d.company_id || "diretas";
      if (!map[id]) {
        map[id] = { name, deliveries: 0, revenue: 0, due: 0 };
      }
      map[id].deliveries += 1;
      map[id].revenue += d.order_value; // faturamento de vendas da loja
      map[id].due += (d.order_value * (d.company_commission_percent / 100)); // comissão da loja devida à plataforma
    });

    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 20);
  }, [filteredDeliveries]);

  // Mapeamento inteligente de repasses já pagos por entregador via Fluxo de Caixa (platform_cash_flow)
  const { allTimePaymentsMap, periodPaymentsMap, driverPayoutsHistory } = useMemo(() => {
    const allTimeMap: Record<string, number> = {};
    const periodMap: Record<string, number> = {};
    const history: Record<string, any[]> = {};

    cashFlows.forEach((cf: any) => {
      const isExpense = cf.type === "expense" || cf.type === "saida";
      const catLower = (cf.category || "").toLowerCase();
      const descLower = (cf.description || "").toLowerCase();
      const isRepasse =
        isExpense &&
        (catLower.includes("repasse") ||
         catLower.includes("motoboy") ||
         catLower.includes("entregador") ||
         descLower.includes("repasse") ||
         descLower.includes("motoboy"));

      if (!isRepasse) return;

      const amount = Number(cf.amount || 0);
      const descNorm = cleanStr(cf.description);

      // 1. Tenta extrair ID do entregador se presente no formato [ID: xyz]
      const idMatch = cf.description?.match(/\[ID:\s*([^\]]+)\]/i);
      const taggedId = idMatch?.[1]?.trim();

      let matchedDriver: any = null;
      if (taggedId && taggedId !== "base") {
        matchedDriver = drivers.find((d: any) => d.id === taggedId || d.user_id === taggedId);
      }

      // 2. Tenta encontrar por nome de motorista cadastrado
      if (!matchedDriver) {
        for (const d of drivers) {
          const dNorm = cleanStr(d.full_name);
          if (dNorm && dNorm.length >= 3 && descNorm.includes(dNorm)) {
            matchedDriver = d;
            break;
          }
        }
      }

      // 3. Fallback: extrai nome da descrição via regex flexível
      let matchedName = matchedDriver ? cleanStr(matchedDriver.full_name) : null;
      if (!matchedName) {
        const regexMatch = cf.description?.match(/(?:Repasse|Pagamento)\s*(?:de\s+)?(?:Entregador|Motoboy)?\s*[:–-]?\s*([^(\[\n]+)/i);
        if (regexMatch && regexMatch[1]) {
          matchedName = cleanStr(regexMatch[1]);
        }
      }

      const driverId = matchedDriver?.id || (taggedId && taggedId !== "base" ? taggedId : null);
      const driverUserId = matchedDriver?.user_id || null;

      // Lista de chaves unificadas para registrar o pagamento
      const keys = new Set<string>();
      if (matchedName) keys.add(matchedName);
      if (driverId) keys.add(driverId);
      if (driverUserId) keys.add(driverUserId);
      if (keys.size === 0) keys.add("outro");

      // Acumula valor pago no mapa histórico (All Time)
      keys.forEach((k) => {
        allTimeMap[k] = (allTimeMap[k] || 0) + amount;
      });

      // Checa se o lançamento pertence ao período selecionado
      let isInPeriod = true;
      if (cf.date) {
        if (dateFrom && cf.date < dateFrom) isInPeriod = false;
        if (dateTo && cf.date > dateTo) isInPeriod = false;
      }
      if (!isInPeriod && dateFrom && dateTo && cf.description?.includes(dateFrom) && cf.description?.includes(dateTo)) {
        isInPeriod = true;
      }

      if (isInPeriod) {
        keys.forEach((k) => {
          periodMap[k] = (periodMap[k] || 0) + amount;
        });
      }

      // Registra no histórico de repasses deste entregador
      keys.forEach((k) => {
        if (!history[k]) history[k] = [];
        history[k].push(cf);
      });
    });

    return {
      allTimePaymentsMap: allTimeMap,
      periodPaymentsMap: periodMap,
      driverPayoutsHistory: history,
    };
  }, [cashFlows, drivers, dateFrom, dateTo]);

  // Lista unificada com TODOS os entregadores para pagamentos e baixas sem depender de filtros
  const allDriversForPayout = useMemo(() => {
    const map = new Map<string, any>();

    // 1. Inicializar com todos os motoristas cadastrados na plataforma
    drivers.forEach((d: any) => {
      const normName = cleanStr(d.full_name);
      const key = d.id || normName;
      map.set(key, {
        id: d.id,
        user_id: d.user_id,
        name: d.full_name || "Motoboy",
        normName,
        allTimeDeliveries: 0,
        allTimeEarned: 0,
        periodDeliveries: 0,
        periodEarned: 0,
      });
    });

    // Helper robusto para encontrar entregador no mapa
    const findDriverInMap = (driverId: string | null, normName: string) => {
      if (driverId && map.has(driverId)) return map.get(driverId);
      for (const v of map.values()) {
        if (driverId && (v.id === driverId || (v.user_id && v.user_id === driverId))) return v;
        if (v.normName === normName) return v;
      }
      return null;
    };

    // 2. Processar todas as entregas concluídas da base (All Time)
    allDeliveries.forEach((d: any) => {
      if (!isCompletedDelivery(d.status)) return;
      const rawName = (d.driver_name || "Motoboy Base").trim();
      const normName = cleanStr(rawName);
      
      let item = findDriverInMap(d.driver_id, normName);
      if (!item) {
        const key = d.driver_id || normName;
        item = {
          id: d.driver_id || normName,
          user_id: null,
          name: rawName,
          normName,
          allTimeDeliveries: 0,
          allTimeEarned: 0,
          periodDeliveries: 0,
          periodEarned: 0,
        };
        map.set(key, item);
      }

      item.allTimeDeliveries += 1;
      item.allTimeEarned += (Number(d.delivery_fee || 0) * 0.75);
    });

    // 3. Processar entregas do período filtrado
    filteredDeliveries.forEach((d: any) => {
      if (!isCompletedDelivery(d.status)) return;
      const rawName = (d.driver_name || "Motoboy Base").trim();
      const normName = cleanStr(rawName);
      const targetItem = findDriverInMap(d.driver_id, normName);

      if (targetItem) {
        targetItem.periodDeliveries += 1;
        targetItem.periodEarned += (Number(d.delivery_fee || 0) * 0.75);
      }
    });

    // 4. Calcular saldos e quitações para cada entregador
    return Array.from(map.values()).map((drv) => {
      const allTimePaid = allTimePaymentsMap[drv.normName] || allTimePaymentsMap[drv.id] || (drv.user_id ? allTimePaymentsMap[drv.user_id] : 0) || 0;
      const periodPaid = periodPaymentsMap[drv.normName] || periodPaymentsMap[drv.id] || (drv.user_id ? periodPaymentsMap[drv.user_id] : 0) || 0;

      const allTimeDue = Math.max(0, drv.allTimeEarned - allTimePaid);
      const periodDue = Math.max(0, drv.periodEarned - periodPaid);

      const isAllMode = payoutCalcMode === "all";
      const totalEarned = isAllMode ? drv.allTimeEarned : drv.periodEarned;
      const paidAmount = isAllMode ? allTimePaid : periodPaid;
      const due = isAllMode ? allTimeDue : periodDue;
      const deliveries = isAllMode ? drv.allTimeDeliveries : drv.periodDeliveries;
      const isFullyPaid = due <= 0.05 && (totalEarned > 0 || paidAmount > 0);
      const payouts = driverPayoutsHistory[drv.normName] || driverPayoutsHistory[drv.id] || (drv.user_id ? driverPayoutsHistory[drv.user_id] : []) || [];

      return {
        ...drv,
        allTimePaid,
        allTimeDue,
        periodPaid,
        periodDue,
        totalEarned,
        paidAmount,
        due,
        deliveries,
        isFullyPaid,
        payouts,
      };
    }).sort((a, b) => b.due - a.due);
  }, [drivers, allDeliveries, filteredDeliveries, allTimePaymentsMap, periodPaymentsMap, driverPayoutsHistory, payoutCalcMode]);

  // Breakdown para a tabela da tela
  const driverBreakdown = useMemo(() => {
    return allDriversForPayout.filter((d) => {
      if (payoutCalcMode === "period") {
        return d.periodDeliveries > 0 || d.periodPaid > 0;
      }
      return d.allTimeDeliveries > 0 || d.allTimePaid > 0 || d.due > 0;
    });
  }, [allDriversForPayout, payoutCalcMode]);

  // Limpar Filtros
  const handleClearFilters = () => {
    setPeriod("month");
    setSearchTerm("");
    setSelectedCompany("all");
    setSelectedDriver("all");
    setSelectedStatus("all");
    setSelectedPayment("all");
    setValMin("");
    setValMax("");
  };

  // Exportadores e Impressão
  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ["Data", "ID Corrida", "Cliente", "Empresa", "Endereço", "Status", "Forma Pgto", "Valor Corrida", "Comissão Central (25%)"];
    const rows = filteredDeliveries.map(d => [
      new Date(d.created_at).toLocaleString("pt-BR"),
      d.id,
      d.customer_name || "N/A",
      d.companies?.name || "Direta",
      d.address || d.dropoff_address || "",
      d.status,
      PAYMENT_LABELS[d.payment_method] || d.payment_method,
      d.delivery_fee.toFixed(2),
      (d.delivery_fee * 0.25).toFixed(2)
    ]);

    const csvContent = [headers.join(","), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Relatorio_Financeiro_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fluxo de Caixa Operations
  const cfStats = useMemo(() => {
    const income = Array.isArray(cashFlows) ? cashFlows.filter(c => c.type === 'income').reduce((acc, curr) => acc + Number(curr.amount), 0) : 0;
    const expense = Array.isArray(cashFlows) ? cashFlows.filter(c => c.type === 'expense').reduce((acc, curr) => acc + Number(curr.amount), 0) : 0;
    const receivable = Array.isArray(cashFlows) ? cashFlows.filter(c => c.type === 'receivable' || c.type === 'direito').reduce((acc, curr) => acc + Number(curr.amount), 0) : 0;
    const payable = Array.isArray(cashFlows) ? cashFlows.filter(c => c.type === 'payable' || c.type === 'obrigacao').reduce((acc, curr) => acc + Number(curr.amount), 0) : 0;
    return {
      income,
      expense,
      balance: income - expense,
      receivable,
      payable
    };
  }, [cashFlows]);

  const filteredCashFlows = useMemo(() => {
    return cashFlows.filter((item: any) => {
      // 1. Filtro por tipo clicado nos cards de resumo
      if (cfFilterType === "income" && item.type !== "income") return false;
      if (cfFilterType === "expense" && item.type !== "expense") return false;
      if (cfFilterType === "receivable" && item.type !== "receivable" && item.type !== "direito") return false;
      if (cfFilterType === "payable" && item.type !== "payable" && item.type !== "obrigacao") return false;

      // 2. Filtro por busca de texto (descrição, categoria, origem)
      if (cfSearch.trim()) {
        const query = cfSearch.toLowerCase();
        const descMatch = (item.description || "").toLowerCase().includes(query);
        const catMatch = (item.category || "").toLowerCase().includes(query);
        const originMatch = (item.origin || "").toLowerCase().includes(query);
        if (!descMatch && !catMatch && !originMatch) return false;
      }

      // 3. Filtro por categoria
      if (cfCategoryFilter !== "all" && item.category !== cfCategoryFilter) return false;

      // 4. Filtro por forma/origem
      if (cfOriginFilter !== "all" && item.origin !== cfOriginFilter) return false;

      // 5. Filtro por período de data
      if (cfPeriodFilter !== "all" && item.date) {
        const itemDate = new Date(item.date + "T00:00:00");
        const now = new Date();
        if (cfPeriodFilter === "today") {
          const todayStr = now.toISOString().split("T")[0];
          if (item.date !== todayStr) return false;
        } else if (cfPeriodFilter === "yesterday") {
          const yest = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          const yestStr = yest.toISOString().split("T")[0];
          if (item.date !== yestStr) return false;
        } else if (cfPeriodFilter === "7d") {
          const past7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (itemDate < past7) return false;
        } else if (cfPeriodFilter === "month") {
          if (itemDate.getMonth() !== now.getMonth() || itemDate.getFullYear() !== now.getFullYear()) return false;
        } else if (cfPeriodFilter === "last_month") {
          const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
          const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
          if (itemDate.getMonth() !== lastMonth || itemDate.getFullYear() !== lastMonthYear) return false;
        }
      }

      return true;
    });
  }, [cashFlows, cfFilterType, cfSearch, cfCategoryFilter, cfOriginFilter, cfPeriodFilter]);

  const allUniqueCategories = useMemo(() => {
    const set = new Set<string>();
    cashFlows.forEach((c: any) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set).sort();
  }, [cashFlows]);

  const allUniqueOrigins = useMemo(() => {
    const set = new Set<string>();
    cashFlows.forEach((c: any) => {
      if (c.origin) set.add(c.origin);
    });
    return Array.from(set).sort();
  }, [cashFlows]);

  const handleAddCashFlow = async (e) => {
    e.preventDefault();
    if (!cfForm.description || !cfForm.category || !cfForm.amount || !cfForm.date) return;

    const { error } = await supabase.from('platform_cash_flow').insert({
      description: cfForm.description,
      category: cfForm.category,
      amount: Number(cfForm.amount),
      type: cfForm.type,
      date: cfForm.date,
      origin: cfForm.origin || null
    });

    if (error) {
      toast({ title: "Erro ao adicionar lançamento", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lançamento adicionado com sucesso!" });
      setCfForm({ ...cfForm, description: "", amount: "" });
      fetchCashFlow();
    }
  };

  const handleDeleteCashFlow = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este lançamento?")) return;
    const { error } = await supabase.from('platform_cash_flow').delete().eq('id', id);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lançamento excluído" });
      fetchCashFlow();
    }
  };

  const handleUpdateCashFlow = async (e) => {
    e.preventDefault();
    if (!editingCf.description || !editingCf.category || !editingCf.amount || !editingCf.date) return;

    const { error } = await supabase.from('platform_cash_flow').update({
      description: editingCf.description,
      category: editingCf.category,
      amount: Number(editingCf.amount),
      type: editingCf.type,
      date: editingCf.date,
      origin: editingCf.origin || null
    }).eq('id', editingCf.id);

    if (error) {
      toast({ title: "Erro ao atualizar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lançamento atualizado com sucesso!" });
      setEditingCf(null);
      fetchCashFlow();
    }
  };

  // Controle de Abas Sincronizado com a URL (ex: ?tab=motoboys ou ?tab=creditos)
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const t = p.get("tab");
      if (t === "motoboys" || t === "creditos" || t === "customer_credits" || t === "cashflow" || t === "geral") return t;
    }
    return "geral";
  });

  useEffect(() => {
    const handlePopState = () => {
      const p = new URLSearchParams(window.location.search);
      const t = p.get("tab");
      if (t && (t === "motoboys" || t === "creditos" || t === "customer_credits" || t === "cashflow" || t === "geral")) {
        setActiveTab(t);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", val);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const pendingDriversList = useMemo(
    () => driverBreakdown.filter((d) => !d.isFullyPaid && d.due > 0.05),
    [driverBreakdown]
  );
  const paidDriversList = useMemo(
    () => driverBreakdown.filter((d) => d.isFullyPaid || d.due <= 0.05),
    [driverBreakdown]
  );
  const totalDueDrivers = useMemo(
    () => pendingDriversList.reduce((sum, d) => sum + Number(d.due || 0), 0),
    [pendingDriversList]
  );
  const totalPaidDrivers = useMemo(
    () => driverBreakdown.reduce((sum, d) => sum + Number(d.paidAmount || 0), 0),
    [driverBreakdown]
  );
  const totalEarnedDrivers = useMemo(
    () => driverBreakdown.reduce((sum, d) => sum + Number(d.totalEarned || 0), 0),
    [driverBreakdown]
  );
  const visiblePayoutDrivers = useMemo(() => {
    const base =
      payoutStatusFilter === "pending"
        ? pendingDriversList
        : payoutStatusFilter === "paid"
          ? paidDriversList
          : driverBreakdown;
    const term = cleanStr(driverSearchTerm);
    if (!term) return base;
    return base.filter((d) => cleanStr(d.name).includes(term));
  }, [payoutStatusFilter, pendingDriversList, paidDriversList, driverBreakdown, driverSearchTerm]);

  return (
    <AdminLayout>
      <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground">Financeiro / Relatórios</h1>
          <p className="text-sm text-muted-foreground">Análise de dados, repasses de motoboys e fluxo de caixa</p>
        </div>

        <Button
          onClick={() => handleTabChange("motoboys")}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm px-5 py-2.5 rounded-2xl shadow-lg shadow-emerald-600/20 gap-2 shrink-0 border border-emerald-500/30"
        >
          <DollarSign className="h-5 w-5" />
          <span>Pagar Motoboys</span>
          {pendingDriversList.length > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-white/20 px-2 py-0.5 text-xs font-black">
              {pendingDriversList.length}
            </span>
          )}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full min-w-0">
        <div className="-mx-4 mb-6 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <TabsList className="inline-flex h-auto w-max min-w-full flex-nowrap gap-1">
            <TabsTrigger value="geral" className="whitespace-nowrap text-xs sm:text-sm">
              <span className="sm:hidden">Corridas</span>
              <span className="hidden sm:inline">Painel Operacional (Corridas)</span>
            </TabsTrigger>
            <TabsTrigger value="motoboys" className="whitespace-nowrap text-xs sm:text-sm gap-1.5">
              <span>Pagamento Motoboys</span>
              {pendingDriversList.length > 0 && (
                <span className="inline-flex items-center justify-center rounded-full bg-amber-500 text-white px-1.5 py-0.2 text-[10px] font-black leading-4">
                  {pendingDriversList.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="creditos" className="whitespace-nowrap text-xs sm:text-sm">
              <span className="sm:hidden">Lojas</span>
              <span className="hidden sm:inline">Créditos de Lojas</span>
            </TabsTrigger>
            <TabsTrigger value="customer_credits" className="whitespace-nowrap text-xs sm:text-sm">
              <span className="sm:hidden">Clientes</span>
              <span className="hidden sm:inline">Créditos de Clientes (+10%)</span>
            </TabsTrigger>
            <TabsTrigger value="cashflow" className="whitespace-nowrap text-xs sm:text-sm">
              <span className="sm:hidden">Caixa</span>
              <span className="hidden sm:inline">Fluxo de Caixa Operacional</span>
            </TabsTrigger>
          </TabsList>
        </div>


        <TabsContent value="geral">
          {/* Filtros Avançados */}
          <Card className="mb-6 border-border/80 shadow-sm">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Filter className="h-5 w-5 text-primary" />
                  Filtros Avançados
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={handleClearFilters} className="font-bold rounded-xl text-xs h-8">
                  Limpar Filtros
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              {/* Período Rápido — botões em linha */}
              <div>
                <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 block">Período Rápido:</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "today", label: "Hoje" },
                    { value: "yesterday", label: "Ontem" },
                    { value: "7d", label: "Últimos 7 Dias" },
                    { value: "month", label: "Este Mês" },
                    { value: "last_month", label: "Mês Passado" },
                    { value: "custom", label: "Personalizado" },
                  ].map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setPeriod(p.value)}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        period === p.value
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-primary"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Busca Geral */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por cliente, ID ou endereço..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 font-medium"
                />
              </div>

              {/* Filtros em grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Empresa</Label>
                  <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todas as Empresas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as Empresas</SelectItem>
                      {companies.filter((c: any) => c && c.id).map((c: any) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.name || "Empresa"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Entregador</Label>
                  <Select value={selectedDriver} onValueChange={setSelectedDriver}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos os Entregadores" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Entregadores</SelectItem>
                      {drivers.filter((d: any) => d && d.id).map((d: any) => (
                        <SelectItem key={d.id} value={String(d.id)}>{d.full_name || "Entregador"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Data Início</Label>
                  <Input 
                    type="date" 
                    value={dateFrom} 
                    onChange={(e) => {
                      setPeriod("custom");
                      setDateFrom(e.target.value);
                    }} 
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Data Fim</Label>
                  <Input 
                    type="date" 
                    value={dateTo} 
                    onChange={(e) => {
                      setPeriod("custom");
                      setDateTo(e.target.value);
                    }} 
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos os Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Status</SelectItem>
                      <SelectItem value="completed">Concluída</SelectItem>
                      <SelectItem value="delivered">Entregue</SelectItem>
                      <SelectItem value="cancelled">Cancelada</SelectItem>
                      <SelectItem value="in_transit">Em trânsito</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Forma de Pagamento</Label>
                  <Select value={selectedPayment} onValueChange={setSelectedPayment}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todas as Formas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as Formas</SelectItem>
                      <SelectItem value="pix">Pix</SelectItem>
                      <SelectItem value="dinheiro">Dinheiro</SelectItem>
                      <SelectItem value="cartao">Cartão (Maquininha)</SelectItem>
                      <SelectItem value="convenio">Convênio</SelectItem>
                      <SelectItem value="credit_card">Cartão de Crédito</SelectItem>
                      <SelectItem value="debit_card">Cartão de Débito</SelectItem>
                      <SelectItem value="voucher">Vale Refeição</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Valor Mínimo (R$)</Label>
                  <Input type="number" placeholder="0.00" value={valMin} onChange={(e) => setValMin(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <Label>Valor Máximo (R$)</Label>
                  <Input type="number" placeholder="999.00" value={valMax} onChange={(e) => setValMax(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cards KPI */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
            <Card className="rounded-3xl border-border/80 shadow-sm relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total de Corridas</CardTitle>
                <Package className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">{kpis.total}</div>
                <p className="text-xs font-bold text-green-600 mt-1">{kpis.finished} finalizadas ({kpis.successRate.toFixed(1)}% taxa sucesso)</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/80 shadow-sm relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Faturamento Total</CardTitle>
                <DollarSign className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">
                  {kpis.grossRevenue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Receita bruta processada das entregas</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/80 shadow-sm relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Comissões Estimadas</CardTitle>
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">
                  {kpis.estimatedCommissions.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Comissões pagas aos entregadores
                </p>
                {kpis.grossRevenue > 0 && (
                  <p className="text-xs font-bold text-blue-500 mt-0.5">
                    {((kpis.estimatedCommissions / kpis.grossRevenue) * 100).toFixed(1)}% do faturamento
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/80 shadow-sm relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Ticket Médio</CardTitle>
                <DollarSign className="h-5 w-5 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">
                  {kpis.averageTicket.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Valor médio por entrega</p>
              </CardContent>
            </Card>
          </div>

          {/* Gráficos de Tendência & Distribuição Operacional */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <Card className="lg:col-span-2 shadow-sm rounded-3xl border-border/80">
              <CardHeader>
                <CardTitle className="text-base font-bold">Tendência de Faturamento</CardTitle>
                <CardDescription>Volume financeiro diário e comissão</CardDescription>
              </CardHeader>
              <CardContent className="h-[280px]">
                {chartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-muted-foreground">Sem dados para exibir.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorCom" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <ChartTooltip formatter={(value) => `R$ ${Number(value).toFixed(2)}`} />
                      <Area type="monotone" dataKey="Faturamento" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorFat)" strokeWidth={2} />
                      <Area type="monotone" dataKey="Comissão" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCom)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm rounded-3xl border-border/80 flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="text-base font-bold">Status Operacional</CardTitle>
                <CardDescription>Distribuição de corridas</CardDescription>
              </CardHeader>
              <CardContent className="h-[180px] flex items-center justify-center relative">
                {statusChartData.length === 0 ? (
                  <div className="text-muted-foreground text-sm">Sem dados.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-2xl font-black">{kpis.total}</span>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Total</span>
                </div>
              </CardContent>
              <div className="p-6 pt-0 flex flex-wrap justify-center gap-4 text-xs font-bold border-t border-border/40">
                {statusChartData.map((d, i) => (
                  <span key={d.name} className="flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded-md" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </Card>
          </div>

          {/* Breakdown por Empresa e por Entregador */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Card className="rounded-3xl border-border/80 shadow-sm overflow-hidden">
              <CardHeader className="bg-muted/30 border-b pb-4">
                <CardTitle className="text-base font-bold flex items-center justify-between">
                  <span>🏢 Breakdown por Empresa</span>
                  <span className="text-xs text-muted-foreground">Receita e volume por empresa</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-[350px] overflow-y-auto">
                {companyBreakdown.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">Nenhum registro.</div>
                ) : (
                  <div className="divide-y">
                    {companyBreakdown.map((c, i) => (
                      <div key={i} className="flex items-center justify-between p-4 hover:bg-muted/10 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                            {i + 1}
                          </span>
                          <div>
                            <p className="font-bold text-sm text-foreground leading-tight">{c.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">{c.deliveries} entregas</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-sm text-foreground">
                            {c.revenue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/80 shadow-sm overflow-hidden">
              <CardHeader className="bg-muted/30 border-b pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <span>🛵 Breakdown por Motorista & Baixas</span>
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">Visão transparente de produção (75%), baixas pagas e saldo em aberto</p>
                  </div>
                  <div className="flex items-center gap-1.5 self-start sm:self-auto bg-muted/40 p-1 rounded-xl border border-border/50">
                    <Button
                      type="button"
                      size="sm"
                      variant={payoutCalcMode === "all" ? "default" : "ghost"}
                      onClick={() => setPayoutCalcMode("all")}
                      className={`text-xs h-7 px-2.5 rounded-lg font-bold transition-all ${payoutCalcMode === "all" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground"}`}
                      title="Considera todos os repasses já pagos a este entregador"
                    >
                      Saldo Acumulado
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={payoutCalcMode === "period" ? "default" : "ghost"}
                      onClick={() => setPayoutCalcMode("period")}
                      className={`text-xs h-7 px-2.5 rounded-lg font-bold transition-all ${payoutCalcMode === "period" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground"}`}
                      title="Considera apenas baixas lançadas dentro do período filtrado"
                    >
                      Apenas Período
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0 max-h-[420px] overflow-y-auto">
                {driverBreakdown.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">Nenhum registro de entregas concluídas no período.</div>
                ) : (
                  <div className="divide-y">
                    {driverBreakdown.map((drv, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-muted/10 transition-colors gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-xs font-black text-blue-600">
                            {i + 1}
                          </span>
                          <div>
                            <p className="font-bold text-sm text-foreground leading-tight">{drv.name}</p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                              <span><strong>{drv.deliveries}</strong> entregas</span>
                              <span>•</span>
                              <span>Produzido (75%): <strong className="text-foreground">{drv.totalEarned.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></span>
                              <span>•</span>
                              <span>Já Pago: <strong className="text-emerald-600">{drv.paidAmount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <div className="text-left sm:text-right">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                              {drv.isFullyPaid ? "Status" : "Saldo Devido"}
                            </p>
                            <p className={`font-black text-base mt-1 ${drv.isFullyPaid ? "text-emerald-600" : "text-amber-600"}`}>
                              {drv.due.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setHistoryModalDriver({ name: drv.name, id: drv.id, payouts: drv.payouts })}
                              className="text-xs h-8 px-2.5 rounded-xl gap-1 font-semibold hover:bg-muted"
                              title="Ver histórico de baixas pagas"
                            >
                              <History className="h-3.5 w-3.5 text-muted-foreground" />
                              <span>Extrato ({drv.payouts.length})</span>
                            </Button>

                            {drv.isFullyPaid || drv.due <= 0.05 ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 font-extrabold text-xs px-2.5 py-1.5 rounded-xl border border-emerald-500/20">
                                <Check className="h-3.5 w-3.5" /> Quitado
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => openPayDriverModal({ name: drv.name, id: drv.id || "", user_id: drv.user_id, due: drv.due, deliveries: drv.deliveries, totalEarned: drv.totalEarned, paidAmount: drv.paidAmount, isFullyPaid: drv.isFullyPaid, payouts: drv.payouts })}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8 px-3 rounded-xl shadow-sm gap-1"
                              >
                                <DollarSign className="h-3.5 w-3.5" />
                                Dar Baixa
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Cobranças Plataforma & Saldos Devidos — integrado na aba principal */}
          <Card className="mb-6 rounded-3xl border-border/80 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/10 border-b pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                🪙 Cobranças Plataforma & Saldos Devidos
              </CardTitle>
              <CardDescription>Saldos devidos pelos lojistas (% sobre vendas) e entregadores (taxa fixa por entrega)</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x">
                {/* Lojistas */}
                <div>
                  <div className="px-5 py-3 border-b bg-muted/5">
                    <p className="text-sm font-bold">🏢 Cobrança de Lojistas (% sobre Vendas)</p>
                  </div>
                  <div className="divide-y max-h-[400px] overflow-y-auto">
                    {companyBreakdown.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground text-sm">Sem saldos devidos.</div>
                    ) : (
                      companyBreakdown.map((c, i) => (
                        <div key={i} className="flex items-center justify-between p-4 hover:bg-muted/5 transition-colors">
                          <div>
                            <p className="font-bold text-sm text-foreground leading-tight">{c.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Vendas: {c.revenue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} • {c.deliveries} entregas
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Devido</p>
                            <p className="font-black text-base text-primary mt-1.5">
                              {c.due.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                {/* Entregadores — Resumo unificado redirecionando para a aba dedicada */}
                <div className="flex flex-col justify-between">
                  <div className="px-5 py-3 border-b bg-muted/5 flex items-center justify-between">
                    <p className="text-sm font-bold">Resumo de Pagamentos aos Motoboys</p>
                  </div>
                  <div className="p-6 flex flex-col items-center justify-center text-center gap-4 flex-1">
                    <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3">
                        <p className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-400">Falta Pagar</p>
                        <p className="text-lg font-black text-amber-600 mt-1">
                          {totalDueDrivers.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{pendingDriversList.length} motoboy(s)</p>
                      </div>
                      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                        <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">Já Pagos</p>
                        <p className="text-lg font-black text-emerald-600 mt-1">
                          {totalPaidDrivers.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{paidDriversList.length} quitado(s)</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground max-w-sm">
                      Para marcar pagamentos com segurança e evitar pagamentos em duplicidade, use a aba exclusiva de <strong>Pagamento Motoboys</strong>.
                    </p>
                    <Button
                      type="button"
                      onClick={() => handleTabChange("motoboys")}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl px-5 h-10 gap-2 shadow-sm"
                    >
                      <DollarSign className="h-4 w-4" />
                      Abrir Pagamento Motoboys
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabela de Detalhamento Geral */}
          <Card className="shadow-sm border-border/80 rounded-3xl overflow-hidden">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-bold">Detalhamento Financeiro</CardTitle>
                  <CardDescription>{filteredDeliveries.length} registros válidos</CardDescription>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <Button variant="outline" size="sm" onClick={handlePrint} className="font-bold rounded-xl gap-1.5 h-10 text-xs sm:text-sm">
                    <Printer className="h-4 w-4 shrink-0" /> Imprimir
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.print()} className="font-bold rounded-xl gap-1.5 h-10 text-xs sm:text-sm">
                    <FileText className="h-4 w-4 shrink-0" /> PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleExportCSV} className="col-span-2 font-bold rounded-xl gap-1.5 h-10 text-xs sm:col-span-1 sm:text-sm">
                    <Download className="h-4 w-4 shrink-0" /> Exportar CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="-mx-px overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm text-left border-collapse">
                  <thead className="bg-muted/30 text-xs uppercase font-bold text-muted-foreground border-b">
                    <tr>
                      <th className="p-4">Data / ID</th>
                      <th className="p-4">Cliente & Empresa</th>
                      <th className="p-4">Endereço de Entrega</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Valor</th>
                      <th className="p-4 text-right">Comissão (25%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {loadingDeliveries ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-muted-foreground">Carregando relatórios financeiros...</td>
                      </tr>
                    ) : filteredDeliveries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-muted-foreground">Nenhuma entrega encontrada para os filtros aplicados.</td>
                      </tr>
                    ) : (
                      filteredDeliveries.map((d) => (
                        <tr key={d.id} className="hover:bg-muted/10">
                          <td className="p-4">
                            <p className="text-xs text-muted-foreground leading-none">{new Date(d.created_at).toLocaleString("pt-BR")}</p>
                            <p className="text-xs font-bold text-foreground mt-1.5">#{d.id?.slice(0, 8)}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-foreground leading-none">{d.customer_name || "N/A"}</p>
                            <p className="text-xs font-semibold text-primary mt-1.5">{d.companies?.name || "Direta / Lojista"}</p>
                          </td>
                          <td className="p-4 max-w-[200px] truncate">
                            <p className="text-xs leading-tight text-muted-foreground">{d.address || d.dropoff_address}</p>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              d.status === "completed" || d.status === "delivered" 
                                ? "bg-green-100 text-green-700" 
                                : d.status === "cancelled" 
                                ? "bg-red-100 text-red-700" 
                                : "bg-blue-100 text-blue-700"
                            }`}>
                              {d.status === "completed" || d.status === "delivered" ? "Finalizada" : d.status === "cancelled" ? "Cancelada" : d.status}
                            </span>
                          </td>
                          <td className="p-4 text-right font-semibold text-foreground">
                            {d.delivery_fee.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </td>
                          <td className="p-4 text-right font-bold text-green-600">
                            {(d.delivery_fee * 0.25).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA DEDICADA E SIMPLIFICADA: PAGAMENTO DE MOTOBOYS */}
        <TabsContent value="motoboys" className="space-y-6">
          {/* 1. Seleção de Período Simples */}
          <Card className="rounded-3xl border-border/80 shadow-sm">
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-foreground flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-emerald-600" />
                    Pagamento de Motoboys
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Escolha o período, confira quanto cada motoboy produziu (75%) e clique em <strong>Marcar como Pago</strong>. Motoboys já pagos ficam travados para evitar pagamento em duplicidade.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "today", label: "Hoje" },
                    { id: "yesterday", label: "Ontem" },
                    { id: "7d", label: "Últimos 7 dias" },
                    { id: "month", label: "Este Mês" },
                    { id: "last_month", label: "Mês Passado" },
                    { id: "custom", label: "Personalizado" },
                  ].map((opt) => (
                    <Button
                      key={opt.id}
                      type="button"
                      size="sm"
                      variant={period === opt.id ? "default" : "outline"}
                      onClick={() => setPeriod(opt.id)}
                      className="rounded-xl text-xs font-bold h-8 px-3"
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-border/60">
                <div className="space-y-1">
                  <Label className="text-[11px] font-bold uppercase text-muted-foreground">Data Inicial</Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setPeriod("custom");
                      setDateFrom(e.target.value);
                    }}
                    className="h-9 rounded-xl text-xs font-bold w-40"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-bold uppercase text-muted-foreground">Data Final</Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setPeriod("custom");
                      setDateTo(e.target.value);
                    }}
                    className="h-9 rounded-xl text-xs font-bold w-40"
                  />
                </div>
                <div className="ml-auto flex items-center gap-1.5 bg-muted/40 p-1 rounded-xl border border-border/50">
                  <Button
                    type="button"
                    size="sm"
                    variant={payoutCalcMode === "period" ? "default" : "ghost"}
                    onClick={() => setPayoutCalcMode("period")}
                    className="text-xs h-7 px-3 rounded-lg font-bold"
                  >
                    Por Período
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={payoutCalcMode === "all" ? "default" : "ghost"}
                    onClick={() => setPayoutCalcMode("all")}
                    className="text-xs h-7 px-3 rounded-lg font-bold"
                  >
                    Acumulado Geral
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Resumo em 3 Cards Grandes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="rounded-3xl border-amber-500/30 bg-amber-500/5 shadow-sm">
              <CardContent className="p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Falta Pagar
                </p>
                <p className="text-2xl font-black text-amber-600 mt-1">
                  {totalDueDrivers.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  <strong>{pendingDriversList.length}</strong> motoboy(s) pendente(s)
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-emerald-500/30 bg-emerald-500/5 shadow-sm">
              <CardContent className="p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Já Pago no Período
                </p>
                <p className="text-2xl font-black text-emerald-600 mt-1">
                  {totalPaidDrivers.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  <strong>{paidDriversList.length}</strong> motoboy(s) quitado(s)
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/80 shadow-sm">
              <CardContent className="p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Total Produzido (75%)
                </p>
                <p className="text-2xl font-black text-foreground mt-1">
                  {totalEarnedDrivers.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  <strong>{driverBreakdown.length}</strong> motoboy(s) com movimento
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 3. Lista Limpa com Filtro Falta Pagar / Já Pagos / Todos */}
          <Card className="rounded-3xl border-border/80 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/20 border-b pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={payoutStatusFilter === "pending" ? "default" : "outline"}
                    onClick={() => setPayoutStatusFilter("pending")}
                    className={`rounded-xl font-bold text-xs h-9 px-3.5 gap-1.5 ${payoutStatusFilter === "pending" ? "bg-amber-600 hover:bg-amber-700 text-white" : ""}`}
                  >
                    <ClockIcon className="h-3.5 w-3.5" />
                    Falta Pagar ({pendingDriversList.length})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={payoutStatusFilter === "paid" ? "default" : "outline"}
                    onClick={() => setPayoutStatusFilter("paid")}
                    className={`rounded-xl font-bold text-xs h-9 px-3.5 gap-1.5 ${payoutStatusFilter === "paid" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Já Pagos ({paidDriversList.length})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={payoutStatusFilter === "all" ? "default" : "outline"}
                    onClick={() => setPayoutStatusFilter("all")}
                    className="rounded-xl font-bold text-xs h-9 px-3.5"
                  >
                    Todos ({driverBreakdown.length})
                  </Button>
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    placeholder="Buscar motoboy pelo nome..."
                    value={driverSearchTerm}
                    onChange={(e) => setDriverSearchTerm(e.target.value)}
                    className="pl-9 h-9 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {visiblePayoutDrivers.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto opacity-80" />
                  <p className="font-bold text-foreground">
                    {payoutStatusFilter === "pending"
                      ? "Nenhum motoboy pendente de pagamento neste período!"
                      : "Nenhum motoboy encontrado para este filtro."}
                  </p>
                  {payoutStatusFilter === "pending" && paidDriversList.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPayoutStatusFilter("paid")}
                      className="rounded-xl mt-2 text-xs font-bold"
                    >
                      Ver {paidDriversList.length} motoboy(s) já pago(s)
                    </Button>
                  )}
                </div>
              ) : (
                <div className="divide-y">
                  {visiblePayoutDrivers.map((drv) => {
                    const isPaid = drv.isFullyPaid || drv.due <= 0.05;
                    const lastPayout = Array.isArray(drv.payouts) && drv.payouts.length > 0 ? drv.payouts[0] : null;
                    const lastPayoutDate = lastPayout?.date
                      ? lastPayout.date.split("-").reverse().join("/")
                      : null;

                    return (
                      <div
                        key={drv.id || drv.name}
                        className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                          isPaid ? "bg-emerald-500/[0.03]" : "hover:bg-muted/10"
                        }`}
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-black text-base text-foreground">{drv.name}</p>
                            <span className="text-xs font-bold bg-muted px-2 py-0.5 rounded-lg text-muted-foreground">
                              {drv.deliveries} entrega(s)
                            </span>
                            {isPaid ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                                <CheckCircle2 className="h-3.5 w-3.5" /> PAGO / QUITADO
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400 font-extrabold text-xs px-2.5 py-0.5 rounded-full border border-amber-500/30">
                                <ClockIcon className="h-3.5 w-3.5" /> PENDENTE
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span>
                              Produziu (75%): <strong className="text-foreground">{drv.totalEarned.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
                            </span>
                            <span>
                              Já Pago: <strong className="text-emerald-600">{drv.paidAmount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
                            </span>
                            <span>
                              Falta Pagar: <strong className={isPaid ? "text-emerald-600" : "text-amber-600"}>{drv.due.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
                            </span>
                          </div>

                          {lastPayout && (
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0" />
                              Último pagamento registrado: {Number(lastPayout.amount || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                              {lastPayoutDate ? ` em ${lastPayoutDate}` : ""}
                              {lastPayout.origin ? ` (${lastPayout.origin})` : ""}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setHistoryModalDriver({ name: drv.name, id: drv.id, payouts: drv.payouts })}
                            className="rounded-xl h-10 px-3 text-xs font-bold gap-1.5"
                          >
                            <History className="h-4 w-4 text-muted-foreground" />
                            Extrato ({drv.payouts.length})
                          </Button>

                          {isPaid ? (
                            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-black text-xs px-4 h-10 rounded-xl border border-emerald-500/25 select-none">
                              <CheckCircle2 className="h-4 w-4" />
                              Já Pago neste Período
                            </div>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                openPayDriverModal({
                                  name: drv.name,
                                  id: drv.id || "",
                                  user_id: drv.user_id,
                                  due: drv.due,
                                  deliveries: drv.deliveries,
                                  totalEarned: drv.totalEarned,
                                  paidAmount: drv.paidAmount,
                                  isFullyPaid: drv.isFullyPaid,
                                  payouts: drv.payouts,
                                })
                              }
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs h-10 px-4 rounded-xl shadow-md shadow-emerald-600/20 gap-1.5"
                            >
                              <DollarSign className="h-4 w-4" />
                              Marcar como Pago ({drv.due.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })})
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="creditos">
          <StoreCreditsPanel onCreditPurchased={fetchCashFlow} />
        </TabsContent>

        <TabsContent value="customer_credits">
          <CustomerCreditsPanel onCreditRecharged={fetchCashFlow} />
        </TabsContent>

        <TabsContent value="cashflow">
          {/* Top 5 Summary Cards — Botões Interativos de Filtro Rápido */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 mb-6">
            {/* 1. Total de Entradas */}
            <Card
              onClick={() => setCfFilterType(prev => prev === 'income' ? 'all' : 'income')}
              className={`cursor-pointer transition-all duration-200 select-none hover:scale-[1.02] active:scale-[0.98] ${
                cfFilterType === 'income'
                  ? 'border-green-500 bg-green-500/20 ring-2 ring-green-500 shadow-md shadow-green-500/10'
                  : 'border-green-500/30 bg-green-500/5 hover:border-green-500/60'
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-400 flex items-center gap-1.5">
                  <span>Total de Entradas</span>
                  {cfFilterType === 'income' && (
                    <span className="text-[9px] bg-green-500 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase">Filtrando</span>
                  )}
                </CardTitle>
                <ArrowUpCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-xl font-black text-green-600 dark:text-green-400">
                  {cfStats.income.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 font-semibold">Toque para filtrar entradas</p>
              </CardContent>
            </Card>

            {/* 2. Total de Saídas */}
            <Card
              onClick={() => setCfFilterType(prev => prev === 'expense' ? 'all' : 'expense')}
              className={`cursor-pointer transition-all duration-200 select-none hover:scale-[1.02] active:scale-[0.98] ${
                cfFilterType === 'expense'
                  ? 'border-red-500 bg-red-500/20 ring-2 ring-red-500 shadow-md shadow-red-500/10'
                  : 'border-red-500/30 bg-red-500/5 hover:border-red-500/60'
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400 flex items-center gap-1.5">
                  <span>Total de Saídas</span>
                  {cfFilterType === 'expense' && (
                    <span className="text-[9px] bg-red-500 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase">Filtrando</span>
                  )}
                </CardTitle>
                <ArrowDownCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-xl font-black text-red-600 dark:text-red-400">
                  {cfStats.expense.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 font-semibold">Toque para filtrar saídas</p>
              </CardContent>
            </Card>

            {/* 3. Saldo Líquido */}
            <Card
              onClick={() => setCfFilterType('all')}
              className={`cursor-pointer transition-all duration-200 select-none hover:scale-[1.02] active:scale-[0.98] ${
                cfFilterType === 'all'
                  ? 'border-blue-500 bg-blue-500/20 ring-2 ring-blue-500 shadow-md shadow-blue-500/10'
                  : 'border-blue-500/30 bg-blue-500/5 hover:border-blue-500/60'
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                  <span>Saldo Líquido</span>
                  {cfFilterType === 'all' && (
                    <span className="text-[9px] bg-blue-500 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase">Todos</span>
                  )}
                </CardTitle>
                <DollarSign className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className={`text-xl font-black ${cfStats.balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {cfStats.balance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 font-semibold">Toque para exibir todos</p>
              </CardContent>
            </Card>

            {/* 4. Direitos + */}
            <Card
              onClick={() => setCfFilterType(prev => prev === 'receivable' ? 'all' : 'receivable')}
              className={`cursor-pointer transition-all duration-200 select-none hover:scale-[1.02] active:scale-[0.98] ${
                cfFilterType === 'receivable'
                  ? 'border-amber-500 bg-amber-500/20 ring-2 ring-amber-500 shadow-md shadow-amber-500/10'
                  : 'border-amber-500/30 bg-amber-500/5 hover:border-amber-500/60'
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <span>Direitos</span> <span className="text-amber-500 font-black">+</span>
                  {cfFilterType === 'receivable' && (
                    <span className="text-[9px] bg-amber-500 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase">Filtrando</span>
                  )}
                </CardTitle>
                <ClockIcon className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-xl font-black text-amber-600 dark:text-amber-400">
                  {cfStats.receivable.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 font-semibold">A receber no futuro</p>
              </CardContent>
            </Card>

            {/* 5. Obrigações - */}
            <Card
              onClick={() => setCfFilterType(prev => prev === 'payable' ? 'all' : 'payable')}
              className={`cursor-pointer transition-all duration-200 select-none hover:scale-[1.02] active:scale-[0.98] ${
                cfFilterType === 'payable'
                  ? 'border-rose-500 bg-rose-500/20 ring-2 ring-rose-500 shadow-md shadow-rose-500/10'
                  : 'border-rose-500/30 bg-rose-500/5 hover:border-rose-500/60'
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                  <span>Obrigações</span> <span className="text-rose-500 font-black">-</span>
                  {cfFilterType === 'payable' && (
                    <span className="text-[9px] bg-rose-500 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase">Filtrando</span>
                  )}
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-rose-500" />
              </CardHeader>
              <CardContent>
                <div className="text-xl font-black text-rose-600 dark:text-rose-400">
                  {cfStats.payable.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 font-semibold">A pagar no futuro</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Novo Lançamento</CardTitle>
                  <CardDescription>Adicione uma receita, despesa, direito ou obrigação</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddCashFlow} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Tipo de Lançamento</Label>
                      <Select value={cfForm.type} onValueChange={(val) => setCfForm({ ...cfForm, type: val, category: "" })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="income">Entrada (Receita)</SelectItem>
                          <SelectItem value="expense">Saída (Despesa)</SelectItem>
                          <SelectItem value="receivable">Direitos + (A Receber Futuro)</SelectItem>
                          <SelectItem value="payable">Obrigações - (A Pagar Futuro)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Descrição</Label>
                      <Input
                        id="description"
                        placeholder="Ex: Pagamento Motoboy ou Boleto Futuro"
                        value={cfForm.description}
                        onChange={(e) => setCfForm({ ...cfForm, description: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Categoria</Label>
                      <Select value={cfForm.category} onValueChange={(val) => {
                        if (val === 'MANAGE_CATEGORIES') {
                          setManageCategoryType(cfForm.type);
                          setTimeout(() => setIsManageCategoriesOpen(true), 120);
                        } else {
                          setCfForm({ ...cfForm, category: val });
                        }
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories[cfForm.type]?.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                          <SelectItem value="MANAGE_CATEGORIES" className="text-primary font-bold">
                            ⚙️ Gerenciar Categorias...
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="origin">Origem / Forma</Label>
                      <Select value={cfForm.origin} onValueChange={(val) => setCfForm({ ...cfForm, origin: val })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a origem" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                          <SelectItem value="Pix">Pix</SelectItem>
                          <SelectItem value="Cartão crédito">Cartão crédito</SelectItem>
                          <SelectItem value="Débito">Débito</SelectItem>
                          <SelectItem value="A prazo">A prazo</SelectItem>
                          <SelectItem value="Boleto">Boleto</SelectItem>
                          <SelectItem value="Faturado">Faturado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="amount">Valor (R$)</Label>
                        <CurrencyInput
                          id="amount"
                          placeholder="0,00"
                          value={cfForm.amount}
                          onChangeValue={(v) => setCfForm({ ...cfForm, amount: v })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="date">Data</Label>
                        <Input
                          id="date"
                          type="date"
                          value={cfForm.date}
                          onChange={(e) => setCfForm({ ...cfForm, date: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full font-bold">
                      Salvar Lançamento
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-2">
              <Card className="h-full">
                <CardHeader className="border-b pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg font-bold">Histórico de Movimentações</CardTitle>
                        <span className="text-xs bg-primary/15 text-primary font-bold px-2 py-0.5 rounded-full">
                          {filteredCashFlows.length} de {cashFlows.length}
                        </span>
                      </div>
                      <CardDescription className="text-xs mt-0.5">
                        {cfFilterType === 'income' && "Exibindo apenas: Entradas (Receitas)"}
                        {cfFilterType === 'expense' && "Exibindo apenas: Saídas (Despesas)"}
                        {cfFilterType === 'receivable' && "Exibindo apenas: Direitos a Receber (+)"}
                        {cfFilterType === 'payable' && "Exibindo apenas: Obrigações a Pagar (-)"}
                        {cfFilterType === 'all' && "Lançamentos e movimentações da plataforma"}
                      </CardDescription>
                    </div>

                    {(cfFilterType !== 'all' || cfSearch || cfCategoryFilter !== 'all' || cfOriginFilter !== 'all' || cfPeriodFilter !== 'all') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCfFilterType('all');
                          setCfSearch('');
                          setCfCategoryFilter('all');
                          setCfOriginFilter('all');
                          setCfPeriodFilter('all');
                        }}
                        className="h-8 px-3 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 gap-1.5 self-start sm:self-auto"
                      >
                        <X className="h-3.5 w-3.5" /> Limpar Filtros
                      </Button>
                    )}
                  </div>

                  {/* ── BARRA DE FILTROS DO FLUXO DE CAIXA ── */}
                  <div className="mt-4 space-y-3">
                    {/* Campo de Busca Rápida */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar por descrição, motoboy, loja, categoria ou forma..."
                        value={cfSearch}
                        onChange={(e) => setCfSearch(e.target.value)}
                        className="pl-9 h-10 text-xs font-medium rounded-xl"
                      />
                      {cfSearch && (
                        <button
                          onClick={() => setCfSearch('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filtros em Grid (Categoria, Forma de Pagamento, Período) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* Filtro de Categoria */}
                      <div>
                        <Select value={cfCategoryFilter} onValueChange={setCfCategoryFilter}>
                          <SelectTrigger className="h-9 text-xs rounded-xl">
                            <SelectValue placeholder="Todas as Categorias" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todas as Categorias</SelectItem>
                            {allUniqueCategories.map((cat) => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Filtro de Origem / Forma */}
                      <div>
                        <Select value={cfOriginFilter} onValueChange={setCfOriginFilter}>
                          <SelectTrigger className="h-9 text-xs rounded-xl">
                            <SelectValue placeholder="Todas as Formas" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todas as Formas / Origens</SelectItem>
                            {allUniqueOrigins.map((orig) => (
                              <SelectItem key={orig} value={orig}>{orig}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Filtro de Período */}
                      <div>
                        <Select value={cfPeriodFilter} onValueChange={setCfPeriodFilter}>
                          <SelectTrigger className="h-9 text-xs rounded-xl">
                            <SelectValue placeholder="Todo o Período" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todo o Histórico</SelectItem>
                            <SelectItem value="today">Hoje</SelectItem>
                            <SelectItem value="yesterday">Ontem</SelectItem>
                            <SelectItem value="7d">Últimos 7 dias</SelectItem>
                            <SelectItem value="month">Este Mês</SelectItem>
                            <SelectItem value="last_month">Mês Passado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-0 sm:p-6 pt-4">
                  {isLoadingCF ? (
                    <div className="flex justify-center p-8 text-muted-foreground">Carregando fluxo de caixa...</div>
                  ) : filteredCashFlows.length === 0 ? (
                    <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-2xl mx-4 sm:mx-0">
                      <Filter className="h-8 w-8 mx-auto mb-2 opacity-40 text-muted-foreground" />
                      <p className="font-bold text-foreground">Nenhum lançamento encontrado para os filtros aplicados.</p>
                      <p className="text-xs text-muted-foreground mt-1">Tente remover os filtros ou buscar por outro termo.</p>
                      {(cfFilterType !== 'all' || cfSearch || cfCategoryFilter !== 'all' || cfOriginFilter !== 'all' || cfPeriodFilter !== 'all') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setCfFilterType('all');
                            setCfSearch('');
                            setCfCategoryFilter('all');
                            setCfOriginFilter('all');
                            setCfPeriodFilter('all');
                          }}
                          className="mt-4 font-bold rounded-xl text-xs"
                        >
                          Limpar Todos os Filtros
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3 sm:px-0 px-2 max-h-[750px] overflow-y-auto pr-1">
                      {filteredCashFlows.map((item: any) => {
                        const details = getCfTypeDetails(item.type);
                        const IconComp = details.Icon;
                        return (
                          <div key={item.id} className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-2xl hover:border-primary/40 bg-card hover:shadow-card transition-all relative overflow-hidden">
                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${details.barColor}`} />
                            
                            <div className="flex items-center gap-4 pl-2 mb-3 sm:mb-0">
                              <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${details.badgeBg}`}>
                                <IconComp className="h-6 w-6" />
                              </div>
                              <div>
                                <p className="font-bold text-base text-foreground leading-none">{item.description}</p>
                                <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-muted-foreground flex-wrap">
                                  <span className="flex items-center gap-1 bg-secondary/80 text-secondary-foreground px-2.5 py-1 rounded-md">
                                    <Tag className="h-3 w-3" /> {item.category}
                                  </span>
                                  <span className="flex items-center gap-1 bg-primary/10 text-primary px-2.5 py-1 rounded-md font-bold">
                                    {details.label}
                                  </span>
                                  {item.origin && (
                                    <span className="flex items-center gap-1 bg-secondary/60 text-secondary-foreground px-2.5 py-1 rounded-md">
                                      <DollarSign className="h-3 w-3" /> {item.origin}
                                    </span>
                                  )}
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" /> {new Date(item.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-6 pl-2 sm:pl-0 border-t sm:border-none pt-3 sm:pt-0 mt-2 sm:mt-0">
                              <span className={`text-xl font-black tracking-tight ${details.textColor}`}>
                                {details.sign} {Number(item.amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" onClick={() => setEditingCf(item)} className="h-8 px-2.5 rounded-xl text-xs font-bold hover:bg-primary/10 hover:text-primary transition-colors gap-1">
                                  <Pencil className="h-3.5 w-3.5" /> Editar
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteCashFlow(item.id)} className="h-8 px-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 transition-colors gap-1">
                                  <Trash2 className="h-3.5 w-3.5" /> Excluir
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Dialog for Editing Cash Flow */}
        <Dialog open={!!editingCf} onOpenChange={(open) => { if (!open) setEditingCf(null); }}>
          <DialogContent className="sm:max-w-[425px] rounded-3xl">
            <DialogHeader>
              <DialogTitle className="font-black text-2xl">Editar Lançamento</DialogTitle>
              <DialogDescription>
                Atualize as informações de receita ou despesa.
              </DialogDescription>
            </DialogHeader>
            {editingCf && (
              <form onSubmit={handleUpdateCashFlow} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Tipo de Lançamento</Label>
                  <Select value={editingCf.type} onValueChange={(val) => setEditingCf({ ...editingCf, type: val })}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">Entrada (Receita)</SelectItem>
                      <SelectItem value="expense">Saída (Despesa)</SelectItem>
                      <SelectItem value="receivable">Direitos + (A Receber Futuro)</SelectItem>
                      <SelectItem value="payable">Obrigações - (A Pagar Futuro)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Input value={editingCf.description} onChange={(e) => setEditingCf({ ...editingCf, description: e.target.value })} required className="rounded-xl h-11" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Valor (R$)</Label>
                    <CurrencyInput value={editingCf.amount} onChangeValue={(v) => setEditingCf({ ...editingCf, amount: v })} required className="rounded-xl h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label>Data</Label>
                    <Input type="date" value={editingCf.date} onChange={(e) => setEditingCf({ ...editingCf, date: e.target.value })} required className="rounded-xl h-11" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <Select value={editingCf.category} onValueChange={(val) => {
                    if (val === 'MANAGE_CATEGORIES') {
                      setManageCategoryType(editingCf.type);
                      setTimeout(() => setIsManageCategoriesOpen(true), 120);
                    } else {
                      setEditingCf({ ...editingCf, category: val });
                    }
                  }}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories[editingCf.type]?.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                      <SelectItem value="MANAGE_CATEGORIES" className="text-primary font-bold">
                        ⚙️ Gerenciar Categorias...
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Origem</Label>
                  <Select value={editingCf.origin || ""} onValueChange={(val) => setEditingCf({ ...editingCf, origin: val })}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="Selecione a origem" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                      <SelectItem value="Pix">Pix</SelectItem>
                      <SelectItem value="Cartão crédito">Cartão crédito</SelectItem>
                      <SelectItem value="Débito">Débito</SelectItem>
                      <SelectItem value="A prazo">A prazo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <DialogFooter className="mt-6 pt-4 border-t border-border">
                  <Button type="button" variant="ghost" onClick={() => setEditingCf(null)} className="rounded-xl h-11 font-bold">Cancelar</Button>
                  <Button type="submit" className="rounded-xl h-11 font-bold px-6">Salvar Alterações</Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Dialog for Managing Categories */}
        <Dialog open={isManageCategoriesOpen} onOpenChange={setIsManageCategoriesOpen}>
          <DialogContent className="sm:max-w-[425px] rounded-3xl">
            <DialogHeader>
              <DialogTitle className="font-black text-2xl flex items-center gap-2">
                <Settings className="h-6 w-6 text-primary" />
                Gerenciar Categorias
              </DialogTitle>
              <DialogDescription>
                Adicione ou remova categorias de {manageCategoryType === 'expense' ? 'despesas' : 'receitas'}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-2">
              <div className="flex gap-2">
                <Input 
                  placeholder="Nova categoria..." 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  className="rounded-xl"
                />
                <Button onClick={handleAddCategory} className="rounded-xl shrink-0 h-10 w-10 p-0">
                  <Plus className="h-5 w-5" />
                </Button>
              </div>

              <div className="border rounded-2xl overflow-hidden mt-4 bg-muted/30">
                <div className="max-h-[300px] overflow-y-auto p-2 space-y-1">
                  {categories[manageCategoryType]?.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">Nenhuma categoria cadastrada.</div>
                  ) : (
                    categories[manageCategoryType]?.map(cat => (
                      <div key={cat} className="flex items-center justify-between p-2 hover:bg-card border border-transparent hover:border-border rounded-xl group transition-all">
                        <span className="text-sm font-medium">{cat}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleRemoveCategory(cat)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <DialogFooter className="mt-2 pt-4 border-t border-border">
              <Button type="button" onClick={() => setIsManageCategoriesOpen(false)} className="rounded-xl h-11 font-bold w-full">
                Concluído
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal Simplificado de Pagamento ao Motoboy (Travado no Motoboy Selecionado) */}
        <Dialog open={!!payDriverDialogData} onOpenChange={(open) => !open && setPayDriverDialogData(null)}>
          <DialogContent className="w-[94vw] sm:max-w-[500px] rounded-3xl p-6 bg-background border border-border shadow-2xl overflow-hidden">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="flex items-center gap-2 text-xl font-extrabold text-foreground">
                <div className="p-2 rounded-2xl bg-emerald-500/10 text-emerald-600">
                  <DollarSign className="h-6 w-6" />
                </div>
                Confirmar Pagamento do Motoboy
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Confira o valor e confirme. O sistema lançará automaticamente como <strong className="text-rose-500 font-bold">Saída (Repasse Motoboy)</strong> no Fluxo de Caixa e bloqueará pagamentos duplicados.
              </DialogDescription>
            </DialogHeader>

            {payDriverDialogData && (
              <form onSubmit={handleConfirmPayDriver} className="space-y-4 pt-3 w-full overflow-hidden">
                {(payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05) && (
                  <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2.5 text-emerald-600 text-xs font-bold">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    <span>Este motoboy já está totalmente pago neste período. Não é possível pagar novamente.</span>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2.5 w-full overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 uppercase font-extrabold tracking-wider">Motoboy</p>
                    <span className="text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full">
                      {payDriverDialogData.deliveries} entrega(s)
                    </span>
                  </div>
                  <p className="text-xl font-black text-foreground truncate">{payDriverDialogData.name}</p>
                  {dateFrom && dateTo && (
                    <p className="text-xs text-muted-foreground font-semibold">
                      Período de referência: <strong className="text-foreground">{dateFrom.split("-").reverse().join("/")}</strong> até <strong className="text-foreground">{dateTo.split("-").reverse().join("/")}</strong>
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-500/15 text-xs">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Produziu (75%)</p>
                      <p className="font-bold text-foreground mt-0.5">
                        {(payDriverDialogData.totalEarned ?? (payDriverDialogData.due + (payDriverDialogData.paidAmount ?? 0))).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Já Pago</p>
                      <p className="font-bold text-emerald-600 mt-0.5">
                        {(payDriverDialogData.paidAmount ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Falta Pagar</p>
                      <p className={`font-black mt-0.5 ${payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05 ? "text-emerald-600" : "text-amber-600"}`}>
                        {payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05 ? "R$ 0,00 (Pago)" : payDriverDialogData.due.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  <div className="space-y-1.5 w-full">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="payAmount" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Valor da Baixa (R$)</Label>
                      {payDriverDialogData.due > 0 && !payDriverDialogData.isFullyPaid && (
                        <button
                          type="button"
                          onClick={() => setPayAmount(payDriverDialogData.due.toFixed(2))}
                          className="text-[11px] text-emerald-600 font-bold hover:underline"
                        >
                          Quitar total
                        </button>
                      )}
                    </div>
                    <CurrencyInput
                      id="payAmount"
                      value={payAmount}
                      onChangeValue={(v) => setPayAmount(v)}
                      disabled={payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05}
                      className="h-12 w-full rounded-2xl border border-input bg-card px-4 py-2 text-base font-bold shadow-sm disabled:opacity-50"
                      required
                    />
                  </div>

                  <div className="space-y-1.5 w-full">
                    <Label htmlFor="payDate" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Data do Pagamento</Label>
                    <Input
                      id="payDate"
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      disabled={payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05}
                      className="h-12 rounded-2xl border-input bg-card px-4 font-bold disabled:opacity-50"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  <div className="space-y-1.5 w-full">
                    <Label htmlFor="payMethod" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Forma de Pagamento</Label>
                    <Select value={payMethod} onValueChange={setPayMethod} disabled={payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05}>
                      <SelectTrigger className="font-bold rounded-2xl h-12 w-full border-border bg-card disabled:opacity-50">
                        <SelectValue placeholder="Forma de pagamento" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pix" className="font-semibold">Pix</SelectItem>
                        <SelectItem value="Dinheiro" className="font-semibold">Dinheiro</SelectItem>
                        <SelectItem value="Transferência" className="font-semibold">Transferência Bancária</SelectItem>
                        <SelectItem value="Boleto" className="font-semibold">Boleto</SelectItem>
                        <SelectItem value="Outro" className="font-semibold">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5 w-full">
                    <Label htmlFor="payNotes" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Observação (Opcional)</Label>
                    <Input
                      id="payNotes"
                      placeholder="Ex: Quitação semanal de corridas"
                      value={payNotes}
                      onChange={(e) => setPayNotes(e.target.value)}
                      disabled={payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05}
                      className="h-12 rounded-2xl border-input bg-card px-4 font-medium disabled:opacity-50"
                    />
                  </div>
                </div>

                <DialogFooter className="pt-3 border-t border-border flex-row gap-2 justify-end w-full">
                  <Button type="button" variant="outline" onClick={() => setPayDriverDialogData(null)} className="rounded-2xl h-12 px-5 font-bold flex-1 sm:flex-none">
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={submittingPay || !payDriverDialogData || payDriverDialogData.due <= 0.05 || payDriverDialogData.isFullyPaid || !payAmount || Number(payAmount) <= 0} 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl h-12 px-6 gap-2 flex-1 sm:flex-none shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                  >
                    <DollarSign className="h-5 w-5" />
                    {submittingPay ? "Registrando Baixa..." : (payDriverDialogData.isFullyPaid || payDriverDialogData.due <= 0.05) ? "Entregador Já Quitado" : "Confirmar Baixa de Repasse"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Modal de Extrato de Baixas do Entregador */}
        <Dialog open={!!historyModalDriver} onOpenChange={(open) => !open && setHistoryModalDriver(null)}>
          <DialogContent className="w-[94vw] sm:max-w-[620px] max-h-[85vh] flex flex-col rounded-3xl p-6 bg-background border border-border shadow-2xl overflow-hidden">
            <DialogHeader className="space-y-1 text-left shrink-0">
              <DialogTitle className="flex items-center gap-2 text-lg font-extrabold text-foreground">
                <div className="p-2 rounded-2xl bg-blue-500/10 text-blue-600">
                  <History className="h-5 w-5" />
                </div>
                Extrato de Baixas & Pagamentos
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Histórico completo de repasses registrados para <strong className="text-foreground font-bold">{historyModalDriver?.name}</strong> no Fluxo de Caixa.
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2.5">
              {!historyModalDriver?.payouts || historyModalDriver.payouts.length === 0 ? (
                <div className="p-8 text-center bg-muted/20 border border-dashed rounded-2xl text-muted-foreground text-sm">
                  Nenhuma baixa ou repasse registrado para este entregador até o momento.
                </div>
              ) : (
                historyModalDriver.payouts.map((p: any) => (
                  <div key={p.id} className="p-3.5 rounded-2xl border bg-card hover:bg-muted/10 transition-colors flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-emerald-600">
                          {Number(p.amount || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </span>
                        <span className="text-[10px] bg-muted px-2 py-0.5 rounded-md font-semibold text-muted-foreground uppercase">
                          {p.origin || "Pix"}
                        </span>
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {p.date ? new Date(p.date + "T12:00:00").toLocaleDateString("pt-BR") : "Data não informada"}
                        </span>
                      </div>
                      <p className="text-xs text-foreground/80 truncate font-medium">{p.description}</p>
                    </div>

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDeletePayout(p.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl shrink-0"
                      title="Estornar / Excluir este repasse"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>

            <DialogFooter className="mt-4 pt-3 border-t border-border shrink-0 flex items-center justify-between">
              <div className="text-xs text-muted-foreground font-semibold">
                Total baixado: <strong className="text-emerald-600">{((historyModalDriver?.payouts || []).reduce((acc, p) => acc + Number(p.amount || 0), 0)).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
              </div>
              <Button type="button" variant="outline" onClick={() => setHistoryModalDriver(null)} className="rounded-xl h-10 px-4 font-bold">
                Fechar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Tabs>
      </div>
    </AdminLayout>
  );
}