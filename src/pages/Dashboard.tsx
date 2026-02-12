import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { StatCard, PageHeader, LoadingSpinner } from "@/components/ui-components";
import { Wallet, TrendingUp, Activity, Users, ArrowDownToLine, Copy, Check } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getDashboard()
      .then(setData)
      .catch(() => {
        // Mock data for frontend demo
        setData({
          walletBalance: 5700,
          totalInvested: 10000,
          activeInvestments: 2,
          referralEarnings: 1500,
          withdrawableBalance: 3700,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const copyReferral = () => {
    const link = `${window.location.origin}/register?ref=${user?.referralCode || "REF123"}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Referral link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  const stats = [
    { label: "Wallet Balance", value: `₦${(data?.walletBalance || 0).toLocaleString()}`, icon: <Wallet className="h-5 w-5" /> },
    { label: "Total Invested", value: `₦${(data?.totalInvested || 0).toLocaleString()}`, icon: <TrendingUp className="h-5 w-5" /> },
    { label: "Active Investments", value: String(data?.activeInvestments || 0), icon: <Activity className="h-5 w-5" /> },
    { label: "Referral Earnings", value: `₦${(data?.referralEarnings || 0).toLocaleString()}`, icon: <Users className="h-5 w-5" /> },
    { label: "Withdrawable Balance", value: `₦${(data?.withdrawableBalance || 0).toLocaleString()}`, icon: <ArrowDownToLine className="h-5 w-5" /> },
  ];

  return (
    <DashboardLayout>
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${user?.fullName || "Investor"}!`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((s, i) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} delay={i * 0.08} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="gradient-card border border-border rounded-xl p-6 shadow-card"
      >
        <h3 className="font-display font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <a
            href="/invest"
            className="px-6 py-3 gradient-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Invest Now
          </a>
          <a
            href="/withdraw"
            className="px-6 py-3 border border-border text-foreground rounded-lg font-medium hover:bg-secondary transition-all"
          >
            Withdraw
          </a>
          <button
            onClick={copyReferral}
            className="px-6 py-3 border border-primary/30 text-primary rounded-lg font-medium hover:bg-primary/10 transition-all flex items-center gap-2"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            Copy Referral Link
          </button>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
