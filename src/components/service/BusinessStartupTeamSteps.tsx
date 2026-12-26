import { Plus, Trash2 } from "lucide-react";
import { CURRENCIES, formatMoney } from "../../lib/currency";
import type {
  CurrencyCode,
  EmployeeRole,
  EquipmentAsset,
  MonthlySummaryResult,
  StartupCostItem,
} from "../../types/calculator";
import { Card, FieldLabel, HeroLedger, Input } from "../ui/Primitives";

export function StartupEquipmentStep({
  startingCapital,
  startupCosts,
  equipment,
  summary,
  currency,
  onChangeStartingCapital,
  onChangeStartupCosts,
  onChangeEquipment,
  onRecordUndo,
}: {
  startingCapital: number;
  startupCosts: StartupCostItem[];
  equipment: EquipmentAsset[];
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
  onChangeStartingCapital: (value: number) => void;
  onChangeStartupCosts: (items: StartupCostItem[]) => void;
  onChangeEquipment: (items: EquipmentAsset[]) => void;
  onRecordUndo?: (message: string) => void;
}) {
  const symbol = CURRENCIES[currency].symbol;

  const addStartupCost = () => {
    onChangeStartupCosts([
      ...startupCosts,
      {
        id: `startup-${Date.now()}`,
        name: "",
        category: "",
        amount: 0,
      },
    ]);
  };

  const updateStartupCost = (id: string, patch: Partial<StartupCostItem>) => {
    onChangeStartupCosts(
      startupCosts.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const deleteStartupCost = (id: string) => {
    const target = startupCosts.find((item) => item.id === id);
    onRecordUndo?.(`Deleted "${target?.name.trim() || "startup cost"}"`);
    onChangeStartupCosts(startupCosts.filter((item) => item.id !== id));
  };

  const addEquipment = () => {
    onChangeEquipment([
      ...equipment,
      {
        id: `equip-${Date.now()}`,
        name: "",
        cost: 0,
        usefulLifeYears: 3,
      },
    ]);
  };

  const updateEquipment = (id: string, patch: Partial<EquipmentAsset>) => {
    onChangeEquipment(
      equipment.map((asset) => (asset.id === id ? { ...asset, ...patch } : asset))
    );
  };

  const deleteEquipment = (id: string) => {
    const target = equipment.find((asset) => asset.id === id);
    onRecordUndo?.(`Deleted "${target?.name.trim() || "equipment"}"`);
    onChangeEquipment(equipment.filter((asset) => asset.id !== id));
  };

  const hasFundingGap = summary.fundingGap > 0;
  const reserve = Math.max(0, startingCapital - summary.totalCapitalRequired);

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px] 2xl:grid-cols-[minmax(0,1fr)_360px] 2xl:gap-6">
      <div className="min-w-0 space-y-6">
        {/* Card 1: Starting cash & One-time startup costs */}
        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] p-6">
            <div className="max-w-sm">
              <FieldLabel required hint="available before launch">
                Cash on hand
              </FieldLabel>
              <Input
                type="number"
                required
                min={0}
                prefix={symbol}
                placeholder="0"
                value={startingCapital}
                onChange={(e) =>
                  onChangeStartingCapital(Math.max(0, Number(e.target.value) || 0))
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                One-time startup costs ({startupCosts.length})
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Permits, lease deposits, branding, or initial inventory before opening.
              </p>
            </div>
            <button
              type="button"
              onClick={addStartupCost}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add startup cost
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-muted)]">
                  <th className="px-6 py-3">
                    Item name
                    <span className="ml-0.5 font-semibold text-[var(--negative)]" aria-hidden="true">
                      *
                    </span>
                  </th>
                  <th className="w-48 px-3 py-3">Category</th>
                  <th className="w-40 px-3 py-3">Amount</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {startupCosts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-6 text-center text-xs text-[var(--ink-muted)]"
                    >
                      No one-time startup costs added yet.
                    </td>
                  </tr>
                ) : (
                  startupCosts.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--bg-canvas)]/60">
                      <td className="px-6 py-2.5">
                        <Input
                          required
                          invalid={!item.name.trim()}
                          placeholder="Enter startup cost"
                          value={item.name}
                          onChange={(e) =>
                            updateStartupCost(item.id, { name: e.target.value })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Input
                          placeholder="Permits, deposit, branding"
                          value={item.category}
                          onChange={(e) =>
                            updateStartupCost(item.id, { category: e.target.value })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Input
                          type="number"
                          min={0}
                          prefix={symbol}
                          placeholder="0"
                          value={item.amount}
                          onChange={(e) =>
                            updateStartupCost(item.id, {
                              amount: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => deleteStartupCost(item.id)}
                          aria-label="Delete startup cost"
                          className="rounded-md p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Card 2: Equipment & assets */}
        <Card className="min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Equipment &amp; assets ({equipment.length})
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Tools, machines, or furniture. Monthly depreciation is automatically included in fixed overhead.
              </p>
            </div>
            <button
              type="button"
              onClick={addEquipment}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add equipment
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-muted)]">
                  <th className="px-6 py-3">
                    Equipment name
                    <span className="ml-0.5 font-semibold text-[var(--negative)]" aria-hidden="true">
                      *
                    </span>
                  </th>
                  <th className="w-36 px-3 py-3">Purchase cost</th>
                  <th className="w-32 px-3 py-3">Useful life (yrs)</th>
                  <th className="w-36 px-3 py-3 text-right">Monthly depr.</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {equipment.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-6 text-center text-xs text-[var(--ink-muted)]"
                    >
                      No equipment or assets added yet.
                    </td>
                  </tr>
                ) : (
                  equipment.map((asset) => {
                    const monthlyDepr =
                      Math.max(0, asset.cost) /
                      Math.max(1, Math.max(0, asset.usefulLifeYears) * 12);
                    return (
                      <tr key={asset.id} className="hover:bg-[var(--bg-canvas)]/60">
                        <td className="px-6 py-2.5">
                          <Input
                            required
                            invalid={!asset.name.trim()}
                            placeholder="Enter equipment name"
                            value={asset.name}
                            onChange={(e) =>
                              updateEquipment(asset.id, { name: e.target.value })
                            }
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <Input
                            type="number"
                            min={0}
                            prefix={symbol}
                            placeholder="0"
                            value={asset.cost}
                            onChange={(e) =>
                              updateEquipment(asset.id, {
                                cost: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <Input
                            type="number"
                            min={1}
                            step="any"
                            placeholder="3"
                            value={asset.usefulLifeYears}
                            onChange={(e) =>
                              updateEquipment(asset.id, {
                                usefulLifeYears: Math.max(
                                  0,
                                  Number(e.target.value) || 0
                                ),
                              })
                            }
                          />
                        </td>
                        <td className="font-mono-nums px-3 py-2.5 text-right font-medium text-[var(--ink-secondary)]">
                          {formatMoney(monthlyDepr, currency)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => deleteEquipment(asset.id)}
                            aria-label="Delete equipment"
                            className="rounded-md p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Right sticky HeroLedger */}
      <aside className="min-w-0 xl:sticky xl:top-8">
        <HeroLedger
          label="Total capital required"
          value={formatMoney(summary.totalCapitalRequired, currency)}
          subtext={
            hasFundingGap
              ? `Funding gap: ${formatMoney(summary.fundingGap, currency)}`
              : `Fully funded (reserve: ${formatMoney(reserve, currency)})`
          }
          tone={hasFundingGap ? "negative" : "positive"}
          rows={[
            {
              label: "One-time setup costs",
              value: formatMoney(summary.totalStartupCosts, currency),
            },
            {
              label: "Equipment & assets",
              value: formatMoney(summary.totalEquipmentCost, currency),
            },
            {
              label: "Starting cash on hand",
              value: formatMoney(startingCapital, currency),
            },
            {
              label: "Equipment cost / month",
              value: formatMoney(summary.monthlyDepreciation, currency),
            },
          ]}
        />
      </aside>
    </div>
  );
}

export function TeamPayrollStep({
  employees,
  summary,
  currency,
  onChange,
  onRecordUndo,
}: {
  employees: EmployeeRole[];
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
  onChange: (employees: EmployeeRole[]) => void;
  onRecordUndo?: (message: string) => void;
}) {
  const symbol = CURRENCIES[currency].symbol;

  const addEmployee = () => {
    onChange([
      ...employees,
      {
        id: `emp-${Date.now()}`,
        role: "",
        count: 1,
        monthlyWage: 0,
        burdenPercent: 0,
      },
    ]);
  };

  const updateEmployee = (id: string, patch: Partial<EmployeeRole>) => {
    onChange(employees.map((emp) => (emp.id === id ? { ...emp, ...patch } : emp)));
  };

  const deleteEmployee = (id: string) => {
    const target = employees.find((emp) => emp.id === id);
    onRecordUndo?.(`Deleted "${target?.role.trim() || "employee"}"`);
    onChange(employees.filter((emp) => emp.id !== id));
  };

  const totalHeadcount = employees.reduce(
    (sum, emp) => sum + Math.max(0, Number.isFinite(emp.count) ? emp.count : 0),
    0
  );
  const baseMonthlyWages = employees.reduce(
    (sum, emp) =>
      sum +
      Math.max(0, Number.isFinite(emp.count) ? emp.count : 0) *
        Math.max(0, Number.isFinite(emp.monthlyWage) ? emp.monthlyWage : 0),
    0
  );
  const employerBurden = Math.max(0, summary.monthlyPayroll - baseMonthlyWages);

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px] 2xl:grid-cols-[minmax(0,1fr)_360px] 2xl:gap-6">
      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Salaried &amp; fixed team ({employees.length})
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Fixed monthly payroll is added to overhead. For per-job shift labor, add an hourly or shift rate in Unit Costs.
            </p>
          </div>
          <button
            type="button"
            onClick={addEmployee}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add employee
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-muted)]">
                <th className="px-6 py-3">
                  Role
                  <span className="ml-0.5 font-semibold text-[var(--negative)]" aria-hidden="true">
                    *
                  </span>
                </th>
                <th className="w-24 px-3 py-3">Count</th>
                <th className="w-36 px-3 py-3">Monthly wage</th>
                <th className="w-32 px-3 py-3">Tax / benefits</th>
                <th className="w-36 px-3 py-3 text-right">Monthly subtotal</th>
                <th className="w-12 px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-6 text-center text-xs text-[var(--ink-muted)]"
                  >
                    No salaried employees added yet.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => {
                  const subtotal =
                    Math.max(0, emp.count) *
                    Math.max(0, emp.monthlyWage) *
                    (1 + Math.max(0, emp.burdenPercent) / 100);
                  return (
                    <tr key={emp.id} className="hover:bg-[var(--bg-canvas)]/60">
                      <td className="px-6 py-2.5">
                        <Input
                          required
                          invalid={!emp.role.trim()}
                          placeholder="Enter role or title"
                          value={emp.role}
                          onChange={(e) =>
                            updateEmployee(emp.id, { role: e.target.value })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Input
                          type="number"
                          min={0}
                          placeholder="1"
                          value={emp.count}
                          onChange={(e) =>
                            updateEmployee(emp.id, {
                              count: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Input
                          type="number"
                          min={0}
                          prefix={symbol}
                          placeholder="0"
                          value={emp.monthlyWage}
                          onChange={(e) =>
                            updateEmployee(emp.id, {
                              monthlyWage: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Input
                          type="number"
                          min={0}
                          suffix="%"
                          placeholder="0"
                          value={emp.burdenPercent}
                          onChange={(e) =>
                            updateEmployee(emp.id, {
                              burdenPercent: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="font-mono-nums px-3 py-2.5 text-right font-medium text-[var(--ink-primary)]">
                        {formatMoney(subtotal, currency)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => deleteEmployee(emp.id)}
                          aria-label="Delete employee"
                          className="rounded-md p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <aside className="min-w-0 xl:sticky xl:top-8">
        <HeroLedger
          label="Total monthly payroll"
          value={formatMoney(summary.monthlyPayroll, currency)}
          subtext={`${totalHeadcount} ${totalHeadcount === 1 ? "employee" : "employees"}`}
          tone="accent"
          rows={[
            {
              label: "Base monthly wages",
              value: formatMoney(baseMonthlyWages, currency),
            },
            {
              label: "Benefits & payroll taxes",
              value: formatMoney(employerBurden, currency),
            },
            {
              label: "Total fixed monthly costs",
              value: formatMoney(summary.totalFixedOverhead, currency),
              bold: true,
            },
          ]}
        />
      </aside>
    </div>
  );
}
