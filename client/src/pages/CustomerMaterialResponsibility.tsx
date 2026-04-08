import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { MOCK_DATA, getAircraftDisplay } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { Package, ArrowUpDown } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { useContext, useState, useMemo } from "react";
import { DynamicFilters, FilterField } from "@/components/DynamicFilters";
import { AppContext } from "@/App";
import { Button } from "@/components/ui/button";

export default function CustomerMaterialResponsibility() {
  const [match, params] = useRoute("/customer-materials/:status");
  const ctx = useContext(AppContext);

  const statusParam = match ? params.status : null;
  const statusFilter = statusParam === 'awaiting' ? 'Awaiting' : statusParam === 'received' ? 'Received' : null;

  const searchFilter = new URLSearchParams(window.location.search).get('search') || "";

  const [filters, setFilters] = useState({
    aircraftId: "",
    workPackageId: "",
    part: searchFilter,
    partNumber: "",
    qty: "",
    requiredDate: "",
    fulfillmentMethod: "",
    eta: "",
    status: ""
  });

  const filterFields: FilterField[] = [
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: true },
    { key: 'workPackageId', label: 'Work Package', defaultVisible: true },
    { key: 'part', label: 'Part Name', defaultVisible: false },
    { key: 'partNumber', label: 'Part Number', defaultVisible: false },
    { key: 'qty', label: 'Qty', defaultVisible: false },
    { key: 'requiredDate', label: 'Required Date', defaultVisible: false },
    { key: 'fulfillmentMethod', label: 'Fulfillment Method', defaultVisible: false },
    { key: 'eta', label: 'ETA', defaultVisible: false },
    { key: 'status', label: 'Status', defaultVisible: false }
  ];

  const [sortField, setSortField] = useState<string>("aircraftId");
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>("asc");

  let activeWPs = MOCK_DATA.activeWorkPackages;
  if (ctx?.userRole === 'MRO Admin' && ctx.activeCustomer !== 'global_cargo') {
    const customerMap: Record<string, string> = {
      'ana': 'Global Airways',
      'peach': 'Nova Airlines',
      'skymark': 'Horizon Air'
    };
    const cName = customerMap[ctx.activeCustomer || 'ana'];
    activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === cName);
  } else if (ctx?.userRole === 'MRO Admin' && ctx.activeCustomer === 'global_cargo') {
    activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === 'AeroBase Cargo');
  }

  let baseMaterials = MOCK_DATA.customerMaterials.filter(mat =>
    activeWPs.some(wp => wp.id === mat.workPackageId)
  );

  if (statusFilter) {
    baseMaterials = baseMaterials.filter(mat => mat.status?.toLowerCase() === statusFilter.toLowerCase());
  }

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const processedMaterials = useMemo(() => {
    let result = [...baseMaterials];

    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(mat => {
        const aircraftSearch = getAircraftDisplay(mat.aircraftId).searchableText.toLowerCase();
        return (
          (filters.aircraftId === "" || aircraftSearch.includes(filters.aircraftId.toLowerCase())) &&
          (filters.workPackageId === "" || mat.workPackageId.toLowerCase().includes(filters.workPackageId.toLowerCase())) &&
          (filters.part === "" || mat.part.toLowerCase().includes(filters.part.toLowerCase())) &&
          (filters.partNumber === "" || mat.partNumber.toLowerCase().includes(filters.partNumber.toLowerCase())) &&
          (filters.qty === "" || mat.qty.toString().includes(filters.qty)) &&
          (filters.requiredDate === "" || mat.requiredDate.toLowerCase().includes(filters.requiredDate.toLowerCase())) &&
          (filters.fulfillmentMethod === "" || (mat.fulfillmentMethod && mat.fulfillmentMethod.toLowerCase().includes(filters.fulfillmentMethod.toLowerCase()))) &&
          (filters.eta === "" || (mat.eta && mat.eta.toLowerCase().includes(filters.eta.toLowerCase()))) &&
          (filters.status === "" || (mat.status && mat.status.toLowerCase().includes(filters.status.toLowerCase())))
        );
      });
    }

    result.sort((a, b) => {
      const valA: any = a[sortField as keyof typeof a] ?? getAircraftDisplay(a.aircraftId).fullLabel;
      const valB: any = b[sortField as keyof typeof b] ?? getAircraftDisplay(b.aircraftId).fullLabel;

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [baseMaterials, filters, sortField, sortDirection]);

  const isCustomer = ctx?.userRole === 'Customer';

  return (
    <AppShell title="Customer Material Responsibility">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" />
            Customer Material Responsibility {statusFilter ? `(${statusFilter === 'Awaiting' ? 'Awaiting' : 'Received'})` : ''}
          </h1>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="font-mono">
              {processedMaterials.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-export-customer-materials">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>

        <DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('aircraftId')}>Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('workPackageId')}>Work Package <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('part')}>Part Name <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('partNumber')}>Part Number <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('qty')}>Qty <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('requiredDate')}>Required Date <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('fulfillmentMethod')}>Fulfillment Method <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('eta')}>ETA <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('status')}>Status <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {processedMaterials.map((mat, idx) => {
                  const aircraftDisplay = getAircraftDisplay(mat.aircraftId);
                  return (
                    <tr key={idx} className={`border-b border-border/50 last:border-0 hover:bg-muted/10 ${mat.status === 'Awaiting' ? 'bg-warning/5' : ''}`}>
                      <td className="px-4 py-3 font-mono font-medium">{aircraftDisplay.fullLabel}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{mat.workPackageId}</td>
                      <td className="px-4 py-3">{mat.part}</td>
                      <td className="px-4 py-3 font-mono text-xs">{mat.partNumber}</td>
                      <td className="px-4 py-3 text-center">
                        <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">{mat.qty}</Badge>
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs">{mat.requiredDate}</td>
                      <td className="px-4 py-3 text-center">
                        {isCustomer ? (
                          <select className="w-full max-w-[150px] text-xs px-2 py-1 rounded bg-background border border-border" defaultValue={mat.fulfillmentMethod || "On Aircraft"} data-testid={`select-fulfillment-method-material-${idx}`}>
                            <option value="On Aircraft">On Aircraft</option>
                            <option value="Drop Ship">Drop Ship</option>
                            <option value="Send from Customer">Send from Customer</option>
                          </select>
                        ) : (
                          <span className="text-xs">{mat.fulfillmentMethod || "On Aircraft"}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {isCustomer ? (
                          <input type="date" className="w-full max-w-[130px] text-xs px-2 py-1 rounded bg-background border border-border" defaultValue={mat.eta || ""} data-testid={`input-eta-material-${idx}`} />
                        ) : (
                          <span className="text-xs">{mat.eta || "-"}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline" className={`text-[10px] ${mat.status === 'Awaiting' ? 'bg-warning/20 text-warning-foreground border-warning/40' : 'bg-success/10 text-success border-success/30'}`}>
                          {mat.status === 'Awaiting' ? 'Awaiting' : 'Received'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
                {processedMaterials.length === 0 && (
                  <tr><td colSpan={9} className="px-4 py-6 text-center text-muted-foreground">No materials found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
