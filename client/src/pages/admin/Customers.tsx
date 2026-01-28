import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";
import { Building2, Plane, Plus, User, ShieldCheck, Lock, Unlock } from "lucide-react";

type Customer = {
  id: string;
  name: string;
  status: "Active" | "Inactive";
  aircraft: { registration: string; type: string }[];
  contracts: { id: string; type: "HM" | "CRO" }[];
};

type Role = "Customer Viewer" | "Customer Approver" | "Finance Viewer" | "Admin";

type PortalUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  customerId: string;
  active: boolean;
};

const CUSTOMERS: Customer[] = [
  {
    id: "CUST-001",
    name: "SkyLine Airways",
    status: "Active",
    aircraft: [
      { registration: "N8842Q", type: "B737-800" },
      { registration: "N9921X", type: "A320" },
      { registration: "N7712Z", type: "B787-9" },
    ],
    contracts: [{ id: "HM-CLD-2024-01", type: "HM" }],
  },
  {
    id: "CUST-002",
    name: "Polar Regional",
    status: "Inactive",
    aircraft: [{ registration: "N421PR", type: "E175" }],
    contracts: [{ id: "CRO-PR-2025-02", type: "CRO" }],
  },
];

const USERS: PortalUser[] = [
  { id: "U-01", name: "John Doe", email: "john.doe@skyline.com", role: "Customer Approver", customerId: "CUST-001", active: true },
  { id: "U-02", name: "Maya Chen", email: "maya.chen@skyline.com", role: "Finance Viewer", customerId: "CUST-001", active: true },
  { id: "U-03", name: "Ops Desk", email: "ops@polarregional.com", role: "Customer Viewer", customerId: "CUST-002", active: false },
];

export default function AdminCustomers() {
  const [open, setOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<string>(CUSTOMERS[0].id);

  const customer = useMemo(() => CUSTOMERS.find((c) => c.id === selectedCustomer)!, [selectedCustomer]);
  const users = useMemo(() => USERS.filter((u) => u.customerId === selectedCustomer), [selectedCustomer]);

  return (
    <AdminLayout title="Customer Management">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="card-technical">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" /> Customers
            </CardTitle>
            <CardDescription>Create/edit customers and control portal access.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger data-testid="select-admin-customer">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {CUSTOMERS.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border border-border/60 bg-muted/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Status</div>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge variant="outline" className={customer.status === "Active" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}>
                      {customer.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">Portal access is {customer.status === "Active" ? "enabled" : "disabled"}.</span>
                  </div>
                </div>
                <Switch defaultChecked={customer.status === "Active"} data-testid="switch-customer-active" />
              </div>
            </div>

            <Button className="w-full" onClick={() => setOpen(true)} data-testid="button-create-customer">
              <Plus className="mr-2 h-4 w-4" /> Create customer
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create customer</DialogTitle>
                  <DialogDescription>Mock form for creating a new customer organization.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Customer name</div>
                    <Input placeholder="e.g., NorthStar Air" data-testid="input-customer-name" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Primary contact email</div>
                    <Input placeholder="ops@northstar.com" data-testid="input-customer-email" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)} data-testid="button-cancel-create-customer">Cancel</Button>
                  <Button onClick={() => setOpen(false)} data-testid="button-confirm-create-customer">Create</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card className="card-technical lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-primary" /> Assigned Aircraft & Contracts
            </CardTitle>
            <CardDescription>Visibility scaffolding for aircraft assignment and contract mapping.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-md border border-border/60 bg-background p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Aircraft</div>
              <div className="space-y-2">
                {customer.aircraft.map((a) => (
                  <div key={a.registration} className="flex items-center justify-between rounded-md border border-border/60 bg-muted/10 px-3 py-2">
                    <div className="space-y-0.5">
                      <div className="font-medium" data-testid={`text-aircraft-${a.registration}`}>{a.registration}</div>
                      <div className="text-xs text-muted-foreground font-mono">{a.type}</div>
                    </div>
                    <Button size="sm" variant="outline" data-testid={`button-edit-aircraft-${a.registration}`}>Edit</Button>
                  </div>
                ))}
                <Button variant="outline" className="w-full" data-testid="button-assign-aircraft">
                  <Plus className="mr-2 h-4 w-4" /> Assign aircraft
                </Button>
              </div>
            </div>

            <div className="rounded-md border border-border/60 bg-background p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Contracts</div>
              <div className="space-y-2">
                {customer.contracts.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-md border border-border/60 bg-muted/10 px-3 py-2">
                    <div className="space-y-0.5">
                      <div className="font-medium" data-testid={`text-contract-${c.id}`}>{c.id}</div>
                      <div className="text-xs text-muted-foreground font-mono">{c.type}</div>
                    </div>
                    <Button size="sm" variant="outline" data-testid={`button-edit-contract-${c.id}`}>Edit</Button>
                  </div>
                ))}
                <Button variant="outline" className="w-full" data-testid="button-assign-contract">
                  <Plus className="mr-2 h-4 w-4" /> Assign contract
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card className="card-technical">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" /> Users & Roles
            </CardTitle>
            <CardDescription>Manage customer users and control access via roles (mock).</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <div key={u.id} className="rounded-md border border-border/60 bg-background p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="font-medium" data-testid={`text-user-name-${u.id}`}>{u.name}</div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-user-email-${u.id}`}>{u.email}</div>
                  </div>
                  <Badge variant="outline" className={u.active ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}>
                    {u.active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="mt-3 rounded-md border border-border/60 bg-muted/10 p-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Role</div>
                  <div className="mt-1 flex items-center justify-between">
                    <Badge variant="outline" className="font-mono">{u.role}</Badge>
                    <Button size="sm" variant="outline" data-testid={`button-edit-role-${u.id}`}>Edit</Button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {u.active ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    Access
                  </div>
                  <Switch defaultChecked={u.active} data-testid={`switch-user-active-${u.id}`} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
