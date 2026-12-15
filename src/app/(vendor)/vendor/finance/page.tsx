"use client";

import * as React from "react";
import { FileText, IndianRupee, Plus, Wallet } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { InvoiceModal, type InvoiceData } from "@/components/shared/InvoiceModal";

export default function VendorFinancePage() {
  const vendors = useAppStore((s) => s.vendors);
  const activeVendorId = useAppStore((s) => s.activeVendorId);
  const bookings = useAppStore((s) => s.bookings);
  const orders = useAppStore((s) => s.orders);
  const settlements = useAppStore((s) => s.settlements);
  const expenses = useAppStore((s) => s.expenses);
  const addVendorExpense = useAppStore((s) => s.addVendorExpense);
  const pushToast = useAppStore((s) => s.pushToast);

  const vendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];
  const vendorBookings = bookings.filter((b) => b.vendorId === vendor.id);
  const vendorOrders = orders.filter((o) => o.vendorId === vendor.id);
  const vendorSettlements = settlements.filter((s) => s.vendorId === vendor.id);
  const vendorExpenses = expenses.filter((e) => e.vendorId === vendor.id);

  const grossServices = vendorBookings.reduce((a, b) => a + b.total, 0);
  const grossOrders = vendorOrders.reduce((a, o) => a + o.total, 0);
  const grossTotal = grossServices + grossOrders;
  const totalCommission =
    vendorBookings.reduce((a, b) => a + b.commissionAmount, 0) +
    vendorOrders.reduce((a, o) => a + o.commissionAmount, 0);
  const totalExpenses = vendorExpenses.reduce((a, e) => a + e.amount, 0);
  const netEstimatedProfit = grossTotal - totalCommission - totalExpenses;

  const [expenseOpen, setExpenseOpen] = React.useState(false);
  const [expTitle, setExpTitle] = React.useState("");
  const [expCategory, setExpCategory] = React.useState<
    "Supplies" | "Staff" | "Rent & Utilities" | "Marketing"
  >("Supplies");
  const [expAmount, setExpAmount] = React.useState("1500");

  const [invoice, setInvoice] = React.useState<InvoiceData | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#262324]">
              Partner Finance &amp; Invoices
            </h1>
            <Badge variant="orange">Practical finance, not statutory accounting</Badge>
          </div>
          <p className="mt-1 text-xs text-stone-600">
            Track gross revenue, MyMrSam platform commissions, daily expenses, and printable invoices
          </p>
        </div>

        <Button onClick={() => setExpenseOpen(true)}>
          <Plus className="h-4 w-4" /> Log Expense
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-stone-500">Gross Revenue</p>
          <p className="mt-1 text-2xl font-extrabold text-[#262324]">
            {formatINR(grossTotal)}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            Services + Shop Orders
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Platform Commission</p>
          <p className="mt-1 text-2xl font-extrabold text-[#C25E00]">
            -{formatINR(totalCommission)}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            Rate: {vendor.commissionPct}% default
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Logged Expenses</p>
          <p className="mt-1 text-2xl font-extrabold text-stone-700">
            -{formatINR(totalExpenses)}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            {vendorExpenses.length} expense entries
          </p>
        </Card>
        <Card className="p-4 bg-[#F1F9E4]/50 border-[#93C849]/50">
          <p className="text-xs text-[#3F6B0B] font-semibold">Net Practical Earnings</p>
          <p className="mt-1 text-2xl font-extrabold text-[#262324]">
            {formatINR(netEstimatedProfit)}
          </p>
          <p className="mt-1 text-[11px] text-[#3F6B0B]">
            Bank: •••• {vendor.bankDetails.accountLast4} ({vendor.bankDetails.upiId})
          </p>
        </Card>
      </div>

      {/* Settlements Ledger */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-2">
            <Wallet className="h-4 w-4 text-[#007A9E]" /> Settlements from MyMrSam
          </h2>
          <span className="text-xs text-stone-500">
            Updates live when Super Admin settles payouts
          </span>
        </div>

        <div className="space-y-2">
          {vendorSettlements.length === 0 ? (
            <p className="text-xs text-stone-500">
              Pending payouts appear automatically once customers complete bookings or orders.
            </p>
          ) : (
            vendorSettlements.map((st) => (
              <div
                key={st.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8E2D9] p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#262324]">{st.periodLabel}</p>
                  <p className="text-stone-500">
                    Gross {formatINR(st.grossAmount)} • Commission -{formatINR(st.commissionAmount)}
                    {st.referenceUtr ? ` • UTR: ${st.referenceUtr}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-[#007A9E]">
                    {formatINR(st.netPayout)}
                  </span>
                  <StatusBadge status={st.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Printable Invoices */}
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#007A9E]" /> Recent Transactions &amp; Printable Invoices
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {vendorBookings.slice(0, 6).map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-2.5 text-xs"
              >
                <div>
                  <p className="font-bold">
                    {b.bookingCode} • {b.customerName}
                  </p>
                  <p className="text-stone-500">
                    {b.packageName} • {formatINR(b.total)} ({b.paymentMethod})
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setInvoice({
                      invoiceNumber: `INV-${b.bookingCode}`,
                      date: b.date,
                      vendorName: vendor.name,
                      vendorLocality: vendor.locality,
                      customerName: b.customerName,
                      customerAddress: b.addressText,
                      lineItems: [
                        { label: `${b.packageName} (${b.petName})`, qty: 1, amount: b.subtotal },
                      ],
                      subtotal: b.subtotal,
                      discount: b.discount,
                      total: b.total,
                      commissionAmount: b.commissionAmount,
                      netVendorAmount: b.netVendorAmount,
                      paymentMethod: b.paymentMethod,
                      paymentStatus: b.paymentStatus,
                    })
                  }
                >
                  Invoice
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Expenses List */}
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-[#C25E00]" /> Operational Expenses
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {vendorExpenses.length === 0 ? (
              <p className="text-xs text-stone-500">No expenses logged for this vendor yet.</p>
            ) : (
              vendorExpenses.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#262324]">{e.title}</p>
                    <p className="text-stone-500">
                      {e.category} • {e.date}
                    </p>
                  </div>
                  <span className="font-bold text-rose-700">-{formatINR(e.amount)}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Modal
        open={expenseOpen}
        onClose={() => setExpenseOpen(false)}
        title="Log Business Expense"
        subtitle="Practical cash-flow tracking"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!expTitle.trim()) return;
            addVendorExpense({
              vendorId: vendor.id,
              title: expTitle.trim(),
              category: expCategory,
              amount: Number(expAmount) || 1000,
              date: "2026-12-15",
            });
            setExpTitle("");
            setExpenseOpen(false);
            pushToast({ title: "Expense recorded", tone: "success" });
          }}
          className="space-y-3"
        >
          <Input
            placeholder="Expense description (e.g. Oatmeal Shampoo Case)"
            value={expTitle}
            onChange={(e) => setExpTitle(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as typeof expCategory)}
            >
              <option value="Supplies">Supplies</option>
              <option value="Staff">Staff</option>
              <option value="Rent & Utilities">Rent &amp; Utilities</option>
              <option value="Marketing">Marketing</option>
            </Select>
            <Input
              type="number"
              placeholder="Amount ₹"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Save Expense
          </Button>
        </form>
      </Modal>

      <InvoiceModal
        open={Boolean(invoice)}
        onClose={() => setInvoice(null)}
        invoice={invoice}
      />
    </div>
  );
}

