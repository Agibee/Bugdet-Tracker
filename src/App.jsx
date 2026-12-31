import React, { useEffect, useMemo, useState } from 'react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Plus,
  Download,
  Trash2,
  Pencil,
  Search,
  Target,
  PiggyBank,
  X,
  Moon,
  Sun,
  LogOut,
  SlidersHorizontal,
  CalendarDays,
  Utensils,
  CarFront,
  ShoppingBag,
  Gamepad2,
  Smartphone,
  Zap,
  Home,
  HeartPulse,
  Plane,
  Landmark,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import {
  AuthGate,
  SupabaseDataError,
  SupabaseLoading,
  SupabaseSetup,
} from './AuthGate.jsx';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';

const STORAGE_KEY = 'budgetku_personal_v1';
const THEME_KEY = 'budgetku_theme_v1';
const LEGACY_MIGRATION_KEY = 'budgetku_legacy_migrated_v1';

const INITIAL_ACCOUNTS = [
  { id: 'acc-cash', name: 'Dompet Tunai', type: 'cash', initial_balance: 300000 },
  { id: 'acc-bank', name: 'Rekening Utama', type: 'bank', initial_balance: 2500000 },
  { id: 'acc-ewallet', name: 'E-Wallet', type: 'ewallet', initial_balance: 250000 },
  { id: 'acc-savings', name: 'Dana Darurat', type: 'savings', initial_balance: 5000000 },
];

const INITIAL_CATEGORIES = [
  { id: 'cat-inc-1', name: 'Gaji / Pemasukan Utama', type: 'income', monthly_budget: 0, color: '#10b981' },
  { id: 'cat-inc-2', name: 'Pemasukan Tambahan', type: 'income', monthly_budget: 0, color: '#34d399' },
  { id: 'cat-exp-1', name: 'Makan & Minum', type: 'expense', monthly_budget: 1200000, color: '#ef4444' },
  { id: 'cat-exp-2', name: 'Transportasi & Bensin', type: 'expense', monthly_budget: 400000, color: '#f59e0b' },
  { id: 'cat-exp-3', name: 'Tagihan & Kuota', type: 'expense', monthly_budget: 300000, color: '#6366f1' },
  { id: 'cat-exp-4', name: 'Kebutuhan Harian', type: 'expense', monthly_budget: 400000, color: '#ec4899' },
  { id: 'cat-exp-5', name: 'Hiburan & Nongkrong', type: 'expense', monthly_budget: 300000, color: '#8b5cf6' },
];

const ADDITIONAL_DEFAULT_CATEGORIES = [
  { id: 'cat-inc-3', name: 'Investasi & Bunga', type: 'income', monthly_budget: 0, color: '#14b8a6' },
  { id: 'cat-inc-4', name: 'Lainnya', type: 'income', monthly_budget: 0, color: '#0ea5e9' },
  { id: 'cat-exp-6', name: 'Belanja & Keperluan', type: 'expense', monthly_budget: 0, color: '#f97316' },
  { id: 'cat-exp-7', name: 'Kesehatan & Obat', type: 'expense', monthly_budget: 0, color: '#ec4899' },
  { id: 'cat-exp-8', name: 'Pendidikan', type: 'expense', monthly_budget: 0, color: '#8b5cf6' },
  { id: 'cat-exp-9', name: 'Lainnya', type: 'expense', monthly_budget: 0, color: '#64748b' },
];

const CATEGORY_DEFAULTS_VERSION = 1;

const localDateStr = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const todayStr = () => localDateStr();
const currentMonthStr = () => todayStr().slice(0, 7);

const getDashboardDateLabel = (selectedMonth) => {
  const today = new Date();
  const todayMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const date =
    selectedMonth === todayMonth
      ? today
      : new Date(`${selectedMonth}-01T12:00:00`);

  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi!';
  if (hour < 15) return 'Selamat siang!';
  if (hour < 18) return 'Selamat sore!';
  return 'Selamat malam!';
};

const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    type: 'income',
    amount: 5500000,
    account_id: 'acc-bank',
    to_account_id: null,
    category_id: 'cat-inc-1',
    transaction_date: `${currentMonthStr()}-01`,
    note: 'Gaji bulanan',
  },
  {
    id: 'tx-2',
    type: 'transfer',
    amount: 500000,
    account_id: 'acc-bank',
    to_account_id: 'acc-savings',
    category_id: null,
    transaction_date: `${currentMonthStr()}-02`,
    note: 'Alokasi dana darurat',
  },
  {
    id: 'tx-3',
    type: 'expense',
    amount: 140000,
    account_id: 'acc-ewallet',
    to_account_id: null,
    category_id: 'cat-exp-2',
    transaction_date: `${currentMonthStr()}-05`,
    note: 'Pertalite motor',
  },
  {
    id: 'tx-4',
    type: 'expense',
    amount: 420000,
    account_id: 'acc-cash',
    to_account_id: null,
    category_id: 'cat-exp-1',
    transaction_date: `${currentMonthStr()}-08`,
    note: 'Makan siang & kopi',
  },
];

const INITIAL_GOALS = [
  { id: 'goal-1', name: 'Upgrade Laptop / PC', target_amount: 9000000, current_amount: 2750000 },
  { id: 'goal-2', name: 'Servis & Ban Motor', target_amount: 1200000, current_amount: 600000 },
];

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

const getCategoryIcon = (category) => {
  const name = (category?.name || '').toLowerCase();
  if (name.includes('makan') || name.includes('minum')) return Utensils;
  if (name.includes('transport') || name.includes('bensin') || name.includes('motor')) return CarFront;
  if (name.includes('belanja')) return ShoppingBag;
  if (name.includes('hiburan') || name.includes('nongkrong')) return Gamepad2;
  if (name.includes('pulsa') || name.includes('kuota') || name.includes('tagihan')) return Smartphone;
  if (name.includes('listrik')) return Zap;
  if (name.includes('kost') || name.includes('sewa') || name.includes('rumah')) return Home;
  if (name.includes('kesehatan')) return HeartPulse;
  if (name.includes('liburan') || name.includes('travel')) return Plane;
  if (category?.type === 'income') return Landmark;
  return ShoppingBag;
};

const createInitialState = () => ({
  accounts: INITIAL_ACCOUNTS,
  categories: [...INITIAL_CATEGORIES, ...ADDITIONAL_DEFAULT_CATEGORIES],
  transactions: INITIAL_TRANSACTIONS,
  goals: INITIAL_GOALS,
  categoryDefaultsVersion: CATEGORY_DEFAULTS_VERSION,
});

const isBudgetData = (value) =>
  value &&
  Array.isArray(value.accounts) &&
  Array.isArray(value.categories) &&
  Array.isArray(value.transactions) &&
  Array.isArray(value.goals);

const migrateBudgetCategories = (data) => {
  if ((data.categoryDefaultsVersion || 0) >= CATEGORY_DEFAULTS_VERSION) return data;

  const existingCategoryIds = new Set(data.categories.map((category) => category.id));
  return {
    ...data,
    categories: [
      ...data.categories,
      ...ADDITIONAL_DEFAULT_CATEGORIES.filter((category) => !existingCategoryIds.has(category.id)),
    ],
    categoryDefaultsVersion: CATEGORY_DEFAULTS_VERSION,
  };
};

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  });
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [syncStatus, setSyncStatus] = useState('loading');
  const [cloudLoadAttempt, setCloudLoadAttempt] = useState(0);
  const [cloudSaveAttempt, setCloudSaveAttempt] = useState(0);
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored = JSON.parse(raw);
        return isBudgetData(stored) ? migrateBudgetCategories(stored) : stored;
      }
    } catch (_) {}
    return createInitialState();
  });

  const [tab, setTab] = useState('dashboard'); // dashboard | transactions | budget | goals
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr());
  const [flowRange, setFlowRange] = useState(6);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [quickType, setQuickType] = useState('expense');

  // Modal transaksi
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editingTxId, setEditingTxId] = useState(null);
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    account_id: 'acc-bank',
    to_account_id: 'acc-ewallet',
    category_id: 'cat-exp-1',
    transaction_date: todayStr(),
    note: '',
  });

  // Form tambah akun & kategori
  const [editingAccountId, setEditingAccountId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [newAcc, setNewAcc] = useState({ name: '', type: 'bank', initial_balance: '' });
  const [newCat, setNewCat] = useState({ name: '', type: 'expense', monthly_budget: '', color: '#0ea5e9' });
  const [newGoal, setNewGoal] = useState({ name: '', target_amount: '', current_amount: '' });
  const [goalDepositAmounts, setGoalDepositAmounts] = useState({});

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAuthError(error.message);
        setSession(data.session);
        setAuthLoading(false);
      })
      .catch((sessionError) => {
        if (!active) return;
        setAuthError(sessionError.message || 'Gagal memeriksa sesi akun.');
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) setAuthError('');
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
  }, [theme]);

  useEffect(() => {
    if (!supabase || !session) {
      setCloudLoaded(false);
      return undefined;
    }

    let active = true;
    setCloudLoaded(false);
    setCloudError('');
    setSyncStatus('loading');

    const loadBudgetData = async () => {
      let result;
      try {
        result = await supabase
          .from('budget_data')
          .select('data')
          .eq('user_id', session.user.id)
          .maybeSingle();
      } catch (loadError) {
        if (!active) return;
        setCloudError(loadError.message || 'Koneksi ke database gagal.');
        setSyncStatus('error');
        return;
      }

      const { data, error } = result;

      if (!active) return;
      if (error) {
        setCloudError(error.message);
        setSyncStatus('error');
        return;
      }

      if (data) {
        if (!isBudgetData(data.data)) {
          setCloudError('Format data cloud tidak valid. Data lokal belum ditimpa.');
          setSyncStatus('error');
          return;
        }
        setState(migrateBudgetCategories(data.data));
      } else {
        let legacyDataAlreadyMigrated = false;
        try {
          legacyDataAlreadyMigrated = Boolean(localStorage.getItem(LEGACY_MIGRATION_KEY));
        } catch (storageError) {
          setCloudError(`Tidak bisa memeriksa data lama browser: ${storageError.message}`);
          setSyncStatus('error');
          return;
        }
        if (legacyDataAlreadyMigrated) setState(createInitialState());
      }

      setCloudLoaded(true);
      setSyncStatus('saved');
    };

    loadBudgetData();
    return () => {
      active = false;
    };
  }, [session?.user.id, cloudLoadAttempt]);

  useEffect(() => {
    if (!supabase || !session || !cloudLoaded) return undefined;

    let active = true;
    setSyncStatus('saving');
    const timeoutId = window.setTimeout(async () => {
      let result;
      try {
        result = await supabase.from('budget_data').upsert(
          {
            user_id: session.user.id,
            data: state,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' },
        );
      } catch (saveError) {
        if (!active) return;
        setCloudError(saveError.message || 'Koneksi ke database gagal.');
        setSyncStatus('error');
        return;
      }

      if (!active) return;
      const { error } = result;
      if (error) {
        setCloudError(error.message);
        setSyncStatus('error');
        return;
      }

      try {
        localStorage.setItem(LEGACY_MIGRATION_KEY, session.user.id);
      } catch (storageError) {
        setCloudError(`Data sudah tersimpan di cloud, tetapi penanda migrasi browser gagal disimpan: ${storageError.message}`);
      }
      setSyncStatus('saved');
    }, 500);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [state, session?.user.id, cloudLoaded, cloudSaveAttempt]);

  // Saldo real-time per akun
  const accountBalances = useMemo(() => {
    const map = {};
    state.accounts.forEach((a) => {
      map[a.id] = Number(a.initial_balance) || 0;
    });
    state.transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income' && map[tx.account_id] !== undefined) {
        map[tx.account_id] += amt;
      } else if (tx.type === 'expense' && map[tx.account_id] !== undefined) {
        map[tx.account_id] -= amt;
      } else if (tx.type === 'transfer') {
        if (map[tx.account_id] !== undefined) map[tx.account_id] -= amt;
        if (tx.to_account_id && map[tx.to_account_id] !== undefined) map[tx.to_account_id] += amt;
      }
    });
    return map;
  }, [state.accounts, state.transactions]);

  const totalBalance = useMemo(
    () => Object.values(accountBalances).reduce((total, balance) => total + balance, 0),
    [accountBalances]
  );

  const monthTx = useMemo(
    () => state.transactions.filter((t) => (t.transaction_date || '').startsWith(selectedMonth)),
    [state.transactions, selectedMonth]
  );

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCat = {};
    monthTx.forEach((t) => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') income += amt;
      if (t.type === 'expense') {
        expense += amt;
        if (t.category_id) byCat[t.category_id] = (byCat[t.category_id] || 0) + amt;
      }
    });
    return { income, expense, net: income - expense, byCat };
  }, [monthTx]);

  const monthProgress = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    if (!year || !month) return { day: 0, daysInMonth: 0, percent: 0 };

    const daysInMonth = new Date(year, month, 0).getDate();
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const day =
      selectedMonth < currentMonth
        ? daysInMonth
        : selectedMonth > currentMonth
        ? 0
        : today.getDate();

    return {
      day,
      daysInMonth,
      percent: daysInMonth ? (day / daysInMonth) * 100 : 0,
    };
  }, [selectedMonth]);

  const dailyFlow = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const startDate = new Date(year, month - flowRange, 1);
    const endDate = new Date(year, month, 0);
    const days = [];

    for (const date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      days.push({
        key,
        label: flowRange === 1
          ? String(date.getDate())
          : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        income: 0,
        expense: 0,
      });
    }
    const dayTotals = new Map(days.map((item) => [item.key, item]));

    state.transactions.forEach((transaction) => {
      const transactionDate = (transaction.transaction_date || '').slice(0, 10);
      const totals = dayTotals.get(transactionDate);
      const amount = Number(transaction.amount) || 0;
      if (!totals || amount <= 0) return;
      if (transaction.type === 'income') totals.income += amount;
      if (transaction.type === 'expense') totals.expense += amount;
    });

    return days;
  }, [state.transactions, selectedMonth, flowRange]);

  const expenseCategories = useMemo(
    () => state.categories.filter((c) => c.type === 'expense'),
    [state.categories]
  );
  const incomeCategories = useMemo(
    () => state.categories.filter((c) => c.type === 'income'),
    [state.categories]
  );

  const pieData = useMemo(
    () =>
      expenseCategories
        .map((c) => ({
          name: c.name,
          value: summary.byCat[c.id] || 0,
          color: c.color,
        }))
        .filter((d) => d.value > 0),
    [expenseCategories, summary.byCat]
  );

  const openQuickTransaction = (presetType = 'expense', categoryId = '', amount = '') => {
    setEditingTxId(null);
    setQuickType(presetType);
    setForm({
      type: presetType,
      amount,
      account_id: state.accounts[0]?.id || '',
      to_account_id: state.accounts[1]?.id || state.accounts[0]?.id || '',
      category_id:
        categoryId ||
        (presetType === 'income'
          ? incomeCategories[0]?.id || ''
          : expenseCategories[0]?.id || ''),
      transaction_date: `${selectedMonth}-${String(new Date().getDate()).padStart(2, '0')}`,
      note: '',
    });
    setModalOpen(true);
  };

  const openAddModal = (presetType = 'expense') => {
    setEditingTxId(null);
    setForm({
      type: presetType,
      amount: '',
      account_id: state.accounts[0]?.id || '',
      to_account_id: state.accounts[1]?.id || state.accounts[0]?.id || '',
      category_id:
        presetType === 'income'
          ? incomeCategories[0]?.id || ''
          : expenseCategories[0]?.id || '',
      transaction_date: `${selectedMonth}-${String(new Date().getDate()).padStart(2, '0')}`,
      note: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTxId(tx.id);
    setForm({
      type: tx.type,
      amount: String(tx.amount),
      account_id: tx.account_id || '',
      to_account_id: tx.to_account_id || '',
      category_id: tx.category_id || '',
      transaction_date: tx.transaction_date,
      note: tx.note || '',
    });
    setModalOpen(true);
  };

  const saveTransaction = (e, keepComposerOpen = false) => {
    e.preventDefault();
    const amt = Number(String(form.amount).replace(/\D/g, ''));
    if (!amt || amt <= 0) return;

    const previousTransaction = state.transactions.find((tx) => tx.id === editingTxId);
    const payload = {
      id: editingTxId || `tx-${Date.now()}`,
      type: form.type,
      amount: amt,
      account_id: form.account_id || null,
      account_name:
        state.accounts.find((account) => account.id === form.account_id)?.name ||
        previousTransaction?.account_name ||
        null,
      to_account_id: form.type === 'transfer' ? form.to_account_id || null : null,
      to_account_name:
        form.type === 'transfer'
          ? state.accounts.find((account) => account.id === form.to_account_id)?.name ||
            previousTransaction?.to_account_name ||
            null
          : null,
      category_id: form.type === 'transfer' ? null : form.category_id || null,
      category_name:
        form.type === 'transfer'
          ? null
          : state.categories.find((category) => category.id === form.category_id)?.name ||
            previousTransaction?.category_name ||
            null,
      transaction_date: form.transaction_date,
      note: form.note.trim(),
    };

    setState((prev) => ({
      ...prev,
      transactions: editingTxId
        ? prev.transactions.map((t) => (t.id === editingTxId ? payload : t))
        : [payload, ...prev.transactions],
    }));
    if (keepComposerOpen) {
      setForm((prev) => ({ ...prev, amount: '', note: '' }));
    } else {
      setModalOpen(false);
    }
  };

  const setComposerType = (type) => {
    setQuickType(type);
    setForm((prev) => ({
      ...prev,
      type,
      category_id:
        type === 'income'
          ? incomeCategories[0]?.id || ''
          : type === 'expense'
          ? expenseCategories[0]?.id || ''
          : '',
      to_account_id: prev.to_account_id || state.accounts[1]?.id || state.accounts[0]?.id || '',
    }));
  };

  const deleteTx = (id) => {
    setDeleteConfirm({
      title: 'Hapus transaksi?',
      message: 'Transaksi yang dihapus tidak dapat dikembalikan.',
      action: 'transaction',
      payload: id,
    });
  };

  const updateBudget = (catId, value) => {
    const budget = Math.max(0, Number(String(value).replace(/\D/g, '')) || 0);
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, monthly_budget: budget } : c
      ),
    }));
  };

  const deleteCategory = (category) => {
    const linkedTransactions = state.transactions.filter((tx) => tx.category_id === category.id).length;
    const consequence = linkedTransactions
      ? ` ${linkedTransactions} transaksi lama akan tetap disimpan tanpa kategori.`
      : '';
    setDeleteConfirm({
      title: `Hapus kategori "${category.name}"?`,
      message: consequence || 'Kategori ini akan dihapus dari daftar.',
      action: 'category',
      payload: category,
    });
  };

  const deleteAccount = (account) => {
    const linkedTransactions = state.transactions.filter(
      (tx) => tx.account_id === account.id || tx.to_account_id === account.id
    ).length;
    const consequence = linkedTransactions
      ? ` ${linkedTransactions} transaksi lama akan tetap disimpan dengan nama akun "${account.name}".`
      : '';
    setDeleteConfirm({
      title: `Hapus dompet "${account.name}"?`,
      message: consequence || 'Dompet ini akan dihapus dari daftar.',
      action: 'account',
      payload: account,
    });
  };

  const addAccount = (e) => {
    e.preventDefault();
    if (!newAcc.name.trim()) return;
    const name = newAcc.name.trim();
    const initialBalance = Number(newAcc.initial_balance) || 0;

    if (editingAccountId) {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((account) =>
          account.id === editingAccountId
            ? { ...account, name, type: newAcc.type, initial_balance: initialBalance }
            : account
        ),
        transactions: prev.transactions.map((transaction) => ({
          ...transaction,
          ...(transaction.account_id === editingAccountId ? { account_name: name } : {}),
          ...(transaction.to_account_id === editingAccountId ? { to_account_name: name } : {}),
        })),
      }));
      setEditingAccountId(null);
    } else {
      setState((prev) => ({
        ...prev,
        accounts: [
          ...prev.accounts,
          {
            id: `acc-${Date.now()}`,
            name,
            type: newAcc.type,
            initial_balance: initialBalance,
          },
        ],
      }));
    }

    setNewAcc({ name: '', type: 'bank', initial_balance: '' });
  };

  const addCategory = (e) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    const name = newCat.name.trim();
    const monthlyBudget =
      newCat.type === 'expense'
        ? Math.max(0, Number(newCat.monthly_budget) || 0)
        : 0;

    if (editingCategoryId) {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.map((category) =>
          category.id === editingCategoryId
            ? { ...category, name, monthly_budget: monthlyBudget }
            : category
        ),
        transactions: prev.transactions.map((transaction) =>
          transaction.category_id === editingCategoryId
            ? { ...transaction, category_name: name }
            : transaction
        ),
      }));
      setEditingCategoryId(null);
    } else {
      setState((prev) => ({
        ...prev,
        categories: [
          ...prev.categories,
          {
            id: `cat-${Date.now()}`,
            name,
            type: newCat.type,
            monthly_budget: monthlyBudget,
            color: newCat.color,
          },
        ],
      }));
    }

    setNewCat({ name: '', type: 'expense', monthly_budget: '', color: '#0ea5e9' });
  };

  const cancelAccountEdit = () => {
    setEditingAccountId(null);
    setNewAcc({ name: '', type: 'bank', initial_balance: '' });
  };

  const cancelCategoryEdit = () => {
    setEditingCategoryId(null);
    setNewCat({ name: '', type: 'expense', monthly_budget: '', color: '#0ea5e9' });
  };

  const deleteGoal = (goal) => {
    setDeleteConfirm({
      title: `Hapus target "${goal.name}"?`,
      message: 'Target tabungan yang dihapus tidak dapat dikembalikan.',
      action: 'goal',
      payload: goal,
    });
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;

    const { action, payload } = deleteConfirm;

    if (action === 'transaction') {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((tx) => tx.id !== payload),
      }));
    } else if (action === 'category') {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((item) => item.id !== payload.id),
        transactions: prev.transactions.map((tx) =>
          tx.category_id === payload.id
            ? { ...tx, category_id: null, category_name: payload.name }
            : tx
        ),
      }));
      if (editingCategoryId === payload.id) cancelCategoryEdit();
    } else if (action === 'account') {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.filter((item) => item.id !== payload.id),
        transactions: prev.transactions.map((tx) => ({
          ...tx,
          ...(tx.account_id === payload.id
            ? { account_id: null, account_name: tx.account_name || payload.name }
            : {}),
          ...(tx.to_account_id === payload.id
            ? { to_account_id: null, to_account_name: tx.to_account_name || payload.name }
            : {}),
        })),
      }));
      if (editingAccountId === payload.id) cancelAccountEdit();
    } else if (action === 'goal') {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((item) => item.id !== payload.id),
      }));
    }

    setDeleteConfirm(null);
  };

  const addGoal = (e) => {
    e.preventDefault();
    if (!newGoal.name.trim() || !Number(newGoal.target_amount)) return;
    setState((prev) => ({
      ...prev,
      goals: [
        ...prev.goals,
        {
          id: `goal-${Date.now()}`,
          name: newGoal.name.trim(),
          target_amount: Number(newGoal.target_amount),
          current_amount: Number(newGoal.current_amount) || 0,
        },
      ],
    }));
    setNewGoal({ name: '', target_amount: '', current_amount: '' });
  };

  const depositGoal = (event, goalId) => {
    event.preventDefault();
    const addAmount = Number(goalDepositAmounts[goalId]);
    if (!Number.isFinite(addAmount) || addAmount <= 0) return;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, current_amount: (Number(g.current_amount) || 0) + addAmount }
          : g
      ),
    }));
    setGoalDepositAmounts((prev) => ({ ...prev, [goalId]: '' }));
  };

  const exportCSV = () => {
    const rows = [
      ['Tanggal', 'Tipe', 'Kategori', 'Akun Asal', 'Akun Tujuan', 'Nominal', 'Catatan'],
      ...monthTx.map((t) => {
        const cat = state.categories.find((c) => c.id === t.category_id)?.name || t.category_name || '-';
        const acc = state.accounts.find((a) => a.id === t.account_id)?.name || t.account_name || '-';
        const toAcc = state.accounts.find((a) => a.id === t.to_account_id)?.name || t.to_account_name || '-';
        return [t.transaction_date, t.type, cat, acc, toAcc, t.amount, `"${(t.note || '').replace(/"/g, '""')}"`];
      }),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setAuthError(error.message);
    } catch (signOutError) {
      setAuthError(signOutError.message || 'Gagal keluar dari akun.');
    }
  };

  const filteredTx = useMemo(() => {
    return [...monthTx]
      .filter((t) => (filterType === 'all' ? true : t.type === filterType))
      .filter((t) => {
        if (!search.trim()) return true;
        const catName = state.categories.find((c) => c.id === t.category_id)?.name || t.category_name || '';
        const accName = state.accounts.find((a) => a.id === t.account_id)?.name || t.account_name || '';
        const q = search.toLowerCase();
        return (
          (t.note || '').toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q) ||
          accName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date));
  }, [monthTx, filterType, search, state.categories, state.accounts]);

  const isGoalAchieved = (goal) =>
    Number(goal.target_amount) > 0 &&
    Number(goal.current_amount) >= Number(goal.target_amount);
  const activeGoals = state.goals.filter((goal) => !isGoalAchieved(goal));
  const completedGoals = state.goals.filter(isGoalAchieved);

  if (!isSupabaseConfigured) {
    return (
      <SupabaseSetup
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  if (authLoading) return <SupabaseLoading theme={theme} message="Memeriksa sesi akun..." />;

  if (!session) {
    return (
      <AuthGate
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        authError={authError}
      />
    );
  }

  if (!cloudLoaded && cloudError) {
    return (
      <SupabaseDataError
        theme={theme}
        message={cloudError}
        onRetry={() => setCloudLoadAttempt((attempt) => attempt + 1)}
      />
    );
  }

  if (!cloudLoaded) return <SupabaseLoading theme={theme} />;

  return (
    <div className={`app-shell theme-${theme} min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300`}>
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-lg shadow-blue-600/20">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight tracking-tight">Budget Agib</h1>
              <p className="text-xs font-medium text-slate-500">Keuangan Pribadi</p>
            </div>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-none">
            <button
              type="button"
              onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
              aria-label={`Aktifkan mode ${theme === 'dark' ? 'terang' : 'gelap'}`}
              title={`Mode ${theme === 'dark' ? 'terang' : 'gelap'}`}
              className="rounded-xl border border-slate-300 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="max-w-[150px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:max-w-none sm:flex-none"
            />
            <button
              onClick={() => openAddModal('expense')}
              title="Tambah transaksi"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Transaksi</span>
            </button>
            <button
              onClick={exportCSV}
              title="Ekspor CSV"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium transition hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={signOut}
              title="Keluar dari akun"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 pb-3 sm:flex sm:overflow-x-auto">
          {[
            ['dashboard', 'Dashboard'],
            ['transactions', 'Transaksi'],
            ['budget', 'Budget & Akun'],
            ['goals', 'Target'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-center text-xs font-semibold transition sm:px-4 sm:text-sm ${
                tab === key
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-700/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:py-8">
        {tab === 'dashboard' && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
                  Ringkasan keuangan
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Keuanganmu, lebih terarah.
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pantau arus kas dan kebiasaan belanja bulan ini.
                </p>
              </div>
              <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                {syncStatus === 'saving'
                  ? 'Menyimpan ke cloud...'
                  : syncStatus === 'error'
                  ? 'Gagal menyimpan'
                  : 'Tersimpan di cloud'}
              </span>
            </div>
            {syncStatus === 'error' && (
              <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                <span>{cloudError}</span>
                <button
                  type="button"
                  onClick={() => setCloudSaveAttempt((attempt) => attempt + 1)}
                  className="font-semibold underline"
                >
                  Coba simpan lagi
                </button>
              </div>
            )}

            <div className="dashboard-showcase">
              <div className="dashboard-primary-grid">
                <section className="cash-hero">
                  <div className="cash-hero-orb cash-hero-orb-one" />
                  <div className="cash-hero-orb cash-hero-orb-two" />
                  <div className="cash-hero-top">
                    <div>
                      <p className="cash-greeting">{getGreeting()}</p>
                      <p className="cash-date">{getDashboardDateLabel(selectedMonth)}</p>
                    </div>
                    <div className="cash-health">
                      <span>◔</span>
                      <strong>{monthTx.length}</strong> transaksi tercatat
                    </div>
                  </div>

                  <div className="cash-balance">
                    <p>Total Saldo</p>
                    <h2>{formatIDR(totalBalance)}</h2>
                    <small>Saldo gabungan seluruh akun saat ini</small>
                  </div>

                  <div
                    className="cash-progress"
                    role="progressbar"
                    aria-label={`Progress hari bulan ${selectedMonth}`}
                    aria-valuemin={0}
                    aria-valuemax={monthProgress.daysInMonth}
                    aria-valuenow={monthProgress.day}
                  >
                    <span style={{ width: `${monthProgress.percent}%` }} />
                  </div>
                  <div className="cash-progress-label">
                    <span>Progress bulan</span>
                    <span>
                      {monthProgress.day === 0
                        ? `Belum dimulai · 0 dari ${monthProgress.daysInMonth}`
                        : `Hari ke-${monthProgress.day} dari ${monthProgress.daysInMonth}`}
                    </span>
                  </div>

                  <div className="cash-mini-grid">
                    <div>
                      <span>Pemasukan</span>
                      <strong>{formatIDR(summary.income)}</strong>
                    </div>
                    <div>
                      <span>Pengeluaran</span>
                      <strong>{formatIDR(summary.expense)}</strong>
                    </div>
                    <div className="cashflow-month-card">
                      <span>Cashflow Bulan Ini</span>
                      <strong className={summary.net < 0 ? 'cashflow-negative' : 'cashflow-positive'}>
                        {formatIDR(summary.net)}
                      </strong>
                      <small>Pemasukan − pengeluaran; anggaran tidak dihitung.</small>
                    </div>
                    <div>
                      <span>Ditabung</span>
                      <strong>{formatIDR(state.goals.reduce((total, goal) => total + Number(goal.current_amount || 0), 0))}</strong>
                    </div>
                  </div>
                </section>

                <aside className="quick-entry">
                  <h2>Catat transaksi</h2>
                  <div className="quick-tabs">
                    {[
                      ['expense', 'Pengeluaran'],
                      ['income', 'Pemasukan'],
                    ].map(([type, label]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setComposerType(type)}
                        className={quickType === type ? 'active' : ''}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="quick-amount"
                    onClick={() => openQuickTransaction(quickType)}
                  >
                    <span>Jumlah</span>
                    <strong>Klik untuk isi nominal</strong>
                  </button>

                  <div className="quick-presets">
                    {[10000, 25000, 50000, 100000, 500000].map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => openQuickTransaction(quickType, '', String(amount))}
                      >
                        {amount === 500000 ? '500 rb' : `${amount / 1000} rb`}
                      </button>
                    ))}
                  </div>

                  <p className="quick-category-title">Kategori</p>
                  <div className="quick-category-grid">
                    {(quickType === 'income' ? incomeCategories : expenseCategories).map((category) => {
                      const Icon = getCategoryIcon(category);
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => openQuickTransaction(quickType, category.id)}
                          title={category.name}
                        >
                          <span><Icon className="h-5 w-5" /></span>
                          <strong>{category.name.replace(/ & .*/, '').replace(/Pemasukan /, '')}</strong>
                        </button>
                      );
                    })}
                  </div>
                </aside>
              </div>

              <div className="dashboard-date-row">
                <button
                  type="button"
                  onClick={() => {
                    const [year, month] = selectedMonth.split('-').map(Number);
                    const date = new Date(year, month - 2, 1);
                    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
                  }}
                  aria-label="Bulan sebelumnya"
                >
                  ‹
                </button>
                <strong>
                  {getDashboardDateLabel(selectedMonth)}
                </strong>
                <div className="dashboard-date-control">
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(event) => setSelectedMonth(event.target.value)}
                    aria-label="Pilih bulan"
                  />
                  <CalendarDays className="h-4 w-4" />
                  <button
                    type="button"
                    onClick={() => {
                      const [year, month] = selectedMonth.split('-').map(Number);
                      const date = new Date(year, month, 1);
                      setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
                    }}
                    aria-label="Bulan berikutnya"
                  >
                    ›
                  </button>
                </div>
              </div>

              <div className="dashboard-summary-grid">
                {[
                  {
                    label: 'Pemasukan',
                    value: summary.income,
                    detail: 'uang masuk',
                    icon: ArrowDownRight,
                    tone: 'green',
                  },
                  {
                    label: 'Pengeluaran',
                    value: summary.expense,
                    detail: 'diluar tabungan',
                    icon: ArrowUpRight,
                    tone: 'orange',
                  },
                  {
                    label: 'Ditabung',
                    value: state.goals.reduce((total, goal) => total + Number(goal.current_amount || 0), 0),
                    detail: 'tabungan terkumpul',
                    icon: PiggyBank,
                    tone: 'blue',
                  },
                  {
                    label: 'Cashflow Bulan Ini',
                    value: summary.net,
                    detail: 'pemasukan - pengeluaran',
                    icon: Wallet,
                    tone: 'teal',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <article key={item.label} className={`dashboard-summary-card ${item.tone}`}>
                      <div className="dashboard-summary-label">
                        <span><Icon className="h-4 w-4" /></span>
                        <strong>{item.label}</strong>
                      </div>
                      <p>{formatIDR(item.value)}</p>
                      <small>{item.detail}</small>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="dashboard-legacy">

            {/* Ringkasan */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Pemasukan</span>
                  <span className="rounded-xl bg-emerald-50 p-2">
                    <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-700">
                  {formatIDR(summary.income)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Pengeluaran</span>
                  <span className="rounded-xl bg-rose-50 p-2">
                    <ArrowDownRight className="h-4 w-4 text-rose-600" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-rose-700">
                  {formatIDR(summary.expense)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Saldo</span>
                  <span className="rounded-xl bg-sky-50 p-2">
                    <PiggyBank className="h-4 w-4 text-sky-600" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold tracking-tight">{formatIDR(totalBalance)}</p>
              </div>
            </div>

            {/* Saldo Akun */}
            <section className="dashboard-account-section">
              <div className="dashboard-account-heading">
                <h2 className="mb-3 text-sm font-bold text-slate-700">Saldo Dompet & Akun</h2>
                <p>Total saldo semua akun <strong>{formatIDR(totalBalance)}</strong></p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {state.accounts.map((acc, index) => (
                  <div key={acc.id} className="dashboard-account-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          {{ cash: 'Tunai', bank: 'Bank', ewallet: 'E-Wallet', savings: 'Tabungan' }[acc.type] || acc.type}
                        </p>
                        <p className="mt-1 font-medium text-slate-800">{acc.name}</p>
                      </div>
                      <span className={`dashboard-account-icon tone-${acc.type}`}>
                        {acc.type === 'bank' ? <Landmark className="h-5 w-5" /> :
                          acc.type === 'ewallet' ? <Smartphone className="h-5 w-5" /> :
                            acc.type === 'savings' ? <PiggyBank className="h-5 w-5" /> :
                              <Wallet className="h-5 w-5" />}
                      </span>
                    </div>
                    <p className={`mt-3 text-lg font-extrabold tracking-tight ${index % 2 === 0 ? 'text-emerald-700' : 'text-slate-900'}`}>
                      {formatIDR(accountBalances[acc.id])}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                    Tren keuangan
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold tracking-tight">
                    Pemasukan vs pengeluaran
                  </h2>
                </div>
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <div
                    className="inline-flex rounded-xl bg-slate-100 p-1"
                    role="group"
                    aria-label="Filter rentang grafik"
                  >
                    {[1, 3, 6, 12].map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setFlowRange(range)}
                        aria-pressed={flowRange === range}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          flowRange === range
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {range === 1 ? 'Bulan ini' : `${range} bln`}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      Pemasukan
                    </span>
                    <span className="inline-flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                      Pengeluaran
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {flowRange === 1
                  ? 'Rincian pemasukan dan pengeluaran per tanggal di bulan yang dipilih.'
                  : `Rincian harian selama ${flowRange} bulan hingga bulan yang dipilih.`}
              </p>
              {dailyFlow.some((item) => item.income > 0 || item.expense > 0) ? (
                <div className="mt-5 h-72" role="img" aria-label={`Grafik pemasukan dan pengeluaran per tanggal selama ${flowRange} bulan hingga bulan yang dipilih`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyFlow} barCategoryGap="30%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#34d399" />
                          <stop offset="100%" stopColor="#059669" />
                        </linearGradient>
                        <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#fb7185" />
                          <stop offset="100%" stopColor="#e11d48" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="4 6"
                        stroke={theme === 'dark' ? '#29384f' : '#e8eef0'}
                      />
                      <XAxis
                        dataKey="label"
                        interval={dailyFlow.length > 20 ? Math.ceil(dailyFlow.length / 8) - 1 : 0}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: theme === 'dark' ? '#91a0b4' : '#64748b', fontSize: 12 }}
                        tickMargin={12}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) =>
                          new Intl.NumberFormat('id-ID', {
                            notation: 'compact',
                            maximumFractionDigits: 1,
                          }).format(value)
                        }
                        tick={{ fill: theme === 'dark' ? '#91a0b4' : '#64748b', fontSize: 11 }}
                        width={52}
                      />
                      <Tooltip
                        cursor={{ fill: theme === 'dark' ? 'rgb(148 163 184 / 8%)' : 'rgb(15 23 42 / 4%)' }}
                        formatter={(value, name) => [formatIDR(value), name]}
                        contentStyle={{
                          backgroundColor: theme === 'dark' ? '#111c2e' : '#ffffff',
                          borderColor: theme === 'dark' ? '#34445b' : '#e2e8f0',
                          borderRadius: '12px',
                          boxShadow: '0 12px 30px rgb(15 23 42 / 12%)',
                        }}
                        labelStyle={{ color: theme === 'dark' ? '#e5edf7' : '#0f172a', fontWeight: 700 }}
                      />
                      <Bar dataKey="income" name="Pemasukan" fill="url(#incomeGradient)" radius={[7, 7, 0, 0]} maxBarSize={42} />
                      <Bar dataKey="expense" name="Pengeluaran" fill="url(#expenseGradient)" radius={[7, 7, 0, 0]} maxBarSize={42} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-5 rounded-2xl bg-slate-50 py-12 text-center text-sm text-slate-500">
                  Belum ada transaksi pemasukan atau pengeluaran untuk {flowRange === 1 ? 'bulan ini' : `${flowRange} bulan ini`}.
                </p>
              )}
            </section>

            {/* Chart & Budget Progress */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold">Komposisi Pengeluaran</h2>
                {pieData.length === 0 ? (
                  <p className="py-12 text-center text-sm text-slate-400">
                    Belum ada pengeluaran di bulan ini.
                  </p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                          {pieData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [formatIDR(value), 'Nominal']}
                          contentStyle={{
                            backgroundColor: theme === 'dark' ? '#111c2e' : '#ffffff',
                            borderColor: theme === 'dark' ? '#34445b' : '#e2e8f0',
                            borderRadius: '12px',
                            color: theme === 'dark' ? '#e5edf7' : '#0f172a',
                            boxShadow: '0 12px 30px rgb(15 23 42 / 12%)',
                          }}
                          itemStyle={{
                            color: theme === 'dark' ? '#e5edf7' : '#334155',
                          }}
                          labelStyle={{
                            color: theme === 'dark' ? '#e5edf7' : '#0f172a',
                            fontWeight: 700,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold">Progress Budget Bulanan</h2>
                <div className="space-y-4">
                  {expenseCategories.map((cat) => {
                    const spent = summary.byCat[cat.id] || 0;
                    const budget = Number(cat.monthly_budget) || 0;
                    const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
                    const barColor =
                      budget > 0 && spent >= budget
                        ? 'bg-rose-500'
                        : budget > 0 && spent / budget >= 0.8
                        ? 'bg-amber-500'
                        : 'bg-emerald-500';
                    return (
                      <div key={cat.id}>
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{cat.name}</span>
                          <span className="text-slate-500">
                            {formatIDR(spent)} / {budget ? formatIDR(budget) : 'Tanpa limit'}
                          </span>
                        </div>
                        {budget > 0 && (
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            </div>
          </>
        )}

        {tab === 'transactions' && (
          <div className="transaction-workspace">
            <aside className="transaction-composer-card">
              <div className="transaction-composer-head">
                <div>
                  <p>Catat cepat</p>
                  <h2>Transaksi baru</h2>
                </div>
              </div>

              <div className="transaction-type-tabs">
                {[
                  ['expense', 'Pengeluaran'],
                  ['income', 'Pemasukan'],
                  ['transfer', 'Transfer'],
                ].map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setComposerType(type)}
                    className={quickType === type ? 'active' : ''}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form className="transaction-composer-form" onSubmit={(event) => saveTransaction(event, true)}>
                <label>
                  <span>Jumlah (Rp)</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.amount}
                    onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
                    placeholder="Contoh: 50000"
                  />
                </label>

                <div className="transaction-presets">
                  {[10000, 25000, 50000, 100000, 500000].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, amount: String(amount) }))}
                    >
                      {amount >= 1000000 ? `${amount / 1000000} jt` : `${amount / 1000} rb`}
                    </button>
                  ))}
                </div>

                <label>
                  <span>{quickType === 'transfer' ? 'Dari akun' : 'Akun / Dompet'}</span>
                  <select
                    required
                    value={form.account_id}
                    onChange={(event) => setForm((prev) => ({ ...prev, account_id: event.target.value }))}
                  >
                    {state.accounts.map((account) => (
                      <option key={account.id} value={account.id}>{account.name}</option>
                    ))}
                  </select>
                </label>

                {quickType === 'transfer' ? (
                  <label>
                    <span>Ke akun</span>
                    <select
                      required
                      value={form.to_account_id}
                      onChange={(event) => setForm((prev) => ({ ...prev, to_account_id: event.target.value }))}
                    >
                      {state.accounts.map((account) => (
                        <option key={account.id} value={account.id}>{account.name}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <>
                    <p className="transaction-category-label">Kategori</p>
                    <div className="transaction-category-grid">
                      {(quickType === 'income' ? incomeCategories : expenseCategories).map((category) => {
                        const Icon = getCategoryIcon(category);
                        return (
                          <button
                            key={category.id}
                            type="button"
                            aria-pressed={form.category_id === category.id}
                            className={form.category_id === category.id ? 'active' : ''}
                            onClick={() => setForm((prev) => ({ ...prev, category_id: category.id }))}
                          >
                            <span><Icon className="h-5 w-5" /></span>
                            <strong>{category.name.replace(/ & .*/, '').replace(/Pemasukan /, '')}</strong>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                <label>
                  <span>Tanggal</span>
                  <input
                    type="date"
                    required
                    value={form.transaction_date}
                    onChange={(event) => setForm((prev) => ({ ...prev, transaction_date: event.target.value }))}
                  />
                </label>

                <label>
                  <span>Catatan</span>
                  <input
                    value={form.note}
                    onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
                    placeholder="Opsional..."
                  />
                </label>

                <button type="submit" className="transaction-composer-submit">
                  <Plus className="h-4 w-4" />
                  Simpan transaksi
                </button>
              </form>
            </aside>

          <div className="transaction-list-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari catatan, kategori, atau akun..."
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:flex">
                {['all', 'expense', 'income', 'transfer'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      filterType === t ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {{
                      all: 'Semua',
                      expense: 'Pengeluaran',
                      income: 'Pemasukan',
                      transfer: 'Transfer',
                    }[t]}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredTx.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-400">Tidak ada transaksi.</p>
              )}
              {filteredTx.map((tx) => {
                const cat = state.categories.find((c) => c.id === tx.category_id);
                const acc = state.accounts.find((a) => a.id === tx.account_id);
                const toAcc = state.accounts.find((a) => a.id === tx.to_account_id);
                const accountName = acc?.name || tx.account_name || 'Akun dihapus';
                const toAccountName = toAcc?.name || tx.to_account_name || 'Akun dihapus';
                return (
                  <div key={tx.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {tx.type === 'transfer'
                          ? `Transfer: ${accountName} → ${toAccountName}`
                          : cat?.name || tx.category_name || 'Transaksi'}
                      </p>
                      <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                        {tx.transaction_date} • {accountName}
                        {tx.note ? ` • ${tx.note}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          tx.type === 'income'
                            ? 'text-emerald-600'
                            : tx.type === 'expense'
                            ? 'text-rose-600'
                            : 'text-sky-600'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                        {formatIDR(tx.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(tx)}
                        aria-label="Edit transaksi"
                        title="Edit transaksi"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTx(tx.id)}
                        aria-label="Hapus transaksi"
                        title="Hapus transaksi"
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </div>
        )}

        {tab === 'budget' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Budget & Kategori</h2>
              <div className="space-y-3">
                {state.categories.map((cat) => (
                  <div key={cat.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium">{cat.name}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {cat.type === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                        </span>
                      </div>
                      {cat.type === 'expense' && (
                        <input
                          type="number"
                          min="0"
                          value={cat.monthly_budget || ''}
                          onChange={(event) => updateBudget(cat.id, event.target.value)}
                          disabled={editingCategoryId === cat.id}
                          aria-label={`Budget bulanan ${cat.name}`}
                          placeholder="Budget (Rp)"
                          className="mt-2 w-36 rounded-lg border border-slate-300 px-2.5 py-1.5 text-right text-sm"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(cat.id);
                          setNewCat({
                            name: cat.name,
                            type: cat.type,
                            monthly_budget: String(cat.monthly_budget || ''),
                            color: cat.color || '#0ea5e9',
                          });
                        }}
                        aria-label={`Edit kategori ${cat.name}`}
                        title="Edit kategori"
                        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat)}
                        aria-label={`Hapus kategori ${cat.name}`}
                        title="Hapus kategori"
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {state.categories.length === 0 && (
                  <p className="py-3 text-center text-sm text-slate-400">Belum ada kategori.</p>
                )}
              </div>
              <form onSubmit={addCategory} className="grid gap-2 border-t pt-4 sm:grid-cols-[minmax(0,1fr)_150px]">
                <input
                  required
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  placeholder="Kategori baru..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <select
                  value={newCat.type}
                  onChange={(e) => setNewCat({ ...newCat, type: e.target.value, monthly_budget: '' })}
                  aria-label="Jenis kategori"
                  disabled={editingCategoryId !== null}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="expense">Pengeluaran</option>
                  <option value="income">Pemasukan</option>
                </select>
                {newCat.type === 'expense' && (
                  <input
                    type="number"
                    min="0"
                    value={newCat.monthly_budget}
                    onChange={(e) => setNewCat({ ...newCat, monthly_budget: e.target.value })}
                    placeholder="Budget (Rp)"
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                )}
                <div className="flex gap-2 sm:col-span-2">
                  {editingCategoryId !== null && (
                    <button
                      type="button"
                      onClick={cancelCategoryEdit}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                  )}
                  <button className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    {editingCategoryId !== null ? 'Simpan perubahan' : 'Tambah'}
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Daftar Akun / Dompet</h2>
              <div className="space-y-2">
                {state.accounts.map((acc) => (
                  <div key={acc.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <span className="font-medium">
                        {acc.name}
                        <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {{ cash: 'Tunai', bank: 'Bank', ewallet: 'E-Wallet', savings: 'Tabungan' }[acc.type] || acc.type}
                        </span>
                      </span>
                      <p className="mt-0.5 font-semibold">{formatIDR(accountBalances[acc.id])}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAccountId(acc.id);
                          setNewAcc({
                            name: acc.name,
                            type: acc.type,
                            initial_balance: String(acc.initial_balance ?? ''),
                          });
                        }}
                        aria-label={`Edit akun ${acc.name}`}
                        title="Edit akun"
                        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAccount(acc)}
                        aria-label={`Hapus dompet ${acc.name}`}
                        title="Hapus dompet"
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {state.accounts.length === 0 && (
                  <p className="py-3 text-center text-sm text-slate-400">Belum ada dompet.</p>
                )}
              </div>
              <form onSubmit={addAccount} className="grid gap-2 border-t pt-4 sm:grid-cols-[minmax(0,1fr)_150px]">
                <input
                  required
                  value={newAcc.name}
                  onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })}
                  placeholder="Nama akun..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <select
                  value={newAcc.type}
                  onChange={(e) => setNewAcc({ ...newAcc, type: e.target.value })}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                >
                  <option value="cash">Tunai</option>
                  <option value="bank">Bank</option>
                  <option value="ewallet">E-Wallet</option>
                  <option value="savings">Tabungan</option>
                </select>
                <input
                  type="number"
                  min="0"
                  value={newAcc.initial_balance}
                  onChange={(e) => setNewAcc({ ...newAcc, initial_balance: e.target.value })}
                  placeholder="Saldo awal"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <div className="flex gap-2 sm:col-span-2">
                  {editingAccountId !== null && (
                    <button
                      type="button"
                      onClick={cancelAccountEdit}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                  )}
                  <button className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white">
                    {editingAccountId !== null ? 'Simpan perubahan' : 'Tambah'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {tab === 'goals' && (
          <div className="space-y-6">
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-slate-700">Target berjalan</h2>
              {activeGoals.length === 0 && (
                <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  {completedGoals.length > 0 ? 'Semua target sudah tercapai.' : 'Belum ada target tabungan.'}
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                {activeGoals.map((goal) => {
                  const pct = Number(goal.target_amount) > 0
                    ? Math.min(
                        99,
                        Math.max(0, Math.floor((Number(goal.current_amount) / Number(goal.target_amount)) * 100)),
                      )
                    : 0;
                  return (
                    <div key={goal.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 font-semibold">
                          <Target className="h-4 w-4 shrink-0 text-emerald-600" /> {goal.name}
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteGoal(goal)}
                          aria-label={`Hapus target ${goal.name}`}
                          title="Hapus target"
                          className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">
                        {formatIDR(goal.current_amount)} / {formatIDR(goal.target_amount)} ({pct}%)
                      </p>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                      </div>
                      <form onSubmit={(event) => depositGoal(event, goal.id)} className="mt-4 flex gap-2">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          required
                          value={goalDepositAmounts[goal.id] || ''}
                          onChange={(event) =>
                            setGoalDepositAmounts((prev) => ({
                              ...prev,
                              [goal.id]: event.target.value,
                            }))
                          }
                          aria-label={`Nominal setoran untuk ${goal.name}`}
                          placeholder="Nominal setoran (Rp)"
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        <button className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                          Tambah
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </section>

            <form
              onSubmit={addGoal}
              className="grid gap-2 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              <input
                required
                value={newGoal.name}
                onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                placeholder="Nama target tabungan..."
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min="1"
                value={newGoal.target_amount}
                onChange={(e) => setNewGoal({ ...newGoal, target_amount: e.target.value })}
                placeholder="Target (Rp)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                value={newGoal.current_amount}
                onChange={(e) => setNewGoal({ ...newGoal, current_amount: e.target.value })}
                placeholder="Saldo awal (Rp)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white sm:col-span-2 lg:col-span-4">
                Tambah Target
              </button>
            </form>

            <section className="space-y-3">
              <h2 className="text-sm font-bold text-slate-700">Target selesai</h2>
              {completedGoals.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                  Target yang mencapai 100% akan muncul di sini.
                </p>
              ) : (
                <div className="space-y-2">
                  {completedGoals.map((goal) => (
                    <div key={goal.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                      <div>
                        <p className="font-semibold text-emerald-800">{goal.name}</p>
                        <p className="mt-1 text-sm text-emerald-700">
                          {formatIDR(goal.current_amount)} / {formatIDR(goal.target_amount)} · Target sudah tercapai
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteGoal(goal)}
                        aria-label={`Hapus target selesai ${goal.name}`}
                        title="Hapus target"
                        className="rounded-lg p-2 text-emerald-700 hover:bg-white hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Modal Transaksi */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">
                {editingTxId ? 'Edit Transaksi' : 'Tambah Transaksi'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                title="Tutup"
                className="rounded-lg p-1.5 hover:bg-slate-100"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={saveTransaction} className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                {[
                  ['expense', 'Pengeluaran'],
                  ['income', 'Pemasukan'],
                  ['transfer', 'Transfer'],
                ].map(([val, label]) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        type: val,
                        category_id:
                          val === 'income'
                            ? incomeCategories[0]?.id || ''
                            : expenseCategories[0]?.id || '',
                      }))
                    }
                    className={`rounded-lg py-1.5 text-xs font-medium ${
                      form.type === val ? 'bg-white shadow' : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-xs text-slate-500">Nominal (Rp)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Contoh: 50000"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500">
                    {form.type === 'transfer' ? 'Dari Akun' : 'Akun / Dompet'}
                  </label>
                  <select
                    value={form.account_id}
                    onChange={(e) => setForm({ ...form, account_id: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                  >
                    <option value="">Tanpa akun / akun dihapus</option>
                    {state.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                {form.type === 'transfer' ? (
                  <div>
                    <label className="text-xs text-slate-500">Ke Akun</label>
                    <select
                      value={form.to_account_id}
                      onChange={(e) => setForm({ ...form, to_account_id: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                    >
                      <option value="">Tanpa akun / akun dihapus</option>
                      {state.accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs text-slate-500">Kategori</label>
                    <select
                      value={form.category_id}
                      onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                    >
                      <option value="">Tanpa kategori / kategori dihapus</option>
                      {(form.type === 'income' ? incomeCategories : expenseCategories).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-slate-500">Tanggal</label>
                <input
                  type="date"
                  required
                  value={form.transaction_date}
                  onChange={(e) => setForm({ ...form, transaction_date: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500">Catatan</label>
                <input
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Opsional..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Simpan Transaksi
              </button>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <h3 id="delete-confirm-title" className="text-base font-semibold text-slate-900">
              {deleteConfirm.title}
            </h3>
            <p className="mt-2 text-sm leading-5 text-slate-500">
              {deleteConfirm.message}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}