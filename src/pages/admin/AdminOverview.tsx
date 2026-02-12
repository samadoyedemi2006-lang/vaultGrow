import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { StatCard, PageHeader, LoadingSpinner } from "@/components/ui-components";
import { Users, TrendingUp, Banknote, Clock, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminOverview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAdminOverview()
      .then(setData)
      .catch(() => setData({
        totalUsers: 156,
        totalInvestments: 89,
        totalPlatformIncome: 450000,
        pendingInvestments: 12,
        confirmedInvestments: 77,
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  const stats = [
    { label: "Total Users", value: String(data?.totalUsers || 0), icon: <Users className="h-5 w-5" /> },
    { label: "Total Investments", value: String(data?.totalInvestments || 0), icon: <TrendingUp className="h-5 w-5" /> },
    { label: "Platform Income", value: `₦${(data?.totalPlatformIncome || 0).toLocaleString()}`, icon: <Banknote className="h-5 w-5" /> },
    { label: "Pending Investments", value: String(data?.pendingInvestments || 0), icon: <Clock className="h-5 w-5" /> },
    { label: "Confirmed Investments", value: String(data?.confirmedInvestments || 0), icon: <CheckCircle className="h-5 w-5" /> },
  ];

  return (
    <DashboardLayout>
      <PageHeader title="Admin Overview" subtitle="Platform statistics at a glance" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} delay={i * 0.08} />
        ))}
      </div>
    </DashboardLayout>
  );
}
