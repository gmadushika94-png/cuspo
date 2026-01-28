import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Shield, Eye, EyeOff, DollarSign, FileText, Users, Wrench, ClipboardList, Activity } from "lucide-react";
import { useState } from "react";

type Role = "Customer Viewer" | "Customer Approver" | "Finance Viewer" | "Admin";

const ROLES: Role[] = ["Customer Viewer", "Customer Approver", "Finance Viewer", "Admin"];

export default function AdminConfig() {
  const [role, setRole] = useState<Role>("Customer Approver");

  return (
    <AdminLayout title="Data Visibility Configuration">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="card-technical">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" /> Role Profile
            </CardTitle>
            <CardDescription>Choose a role to preview access rules (mock).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r}
                  className={`rounded-md border px-3 py-2 text-left transition-colors hover:bg-muted/30 ${role === r ? "border-primary bg-primary/5" : "border-border/60"}`}
                  onClick={() => setRole(r)}
                  data-testid={`button-role-${r.replaceAll(" ", "-").toLowerCase()}`}
                >
                  <div className="font-medium">{r}</div>
                  <div className="text-xs text-muted-foreground">Access model preview</div>
                </button>
              ))}
            </div>

            <Separator />

            <div className="rounded-md border border-border/60 bg-muted/10 p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Quick notes</div>
              <div className="mt-2 text-sm text-muted-foreground">
                Roles control page-level access and sensitive fields (costs, NR detail, resources, contract clauses).
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-technical lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" /> Visibility Rules
            </CardTitle>
            <CardDescription>Configure what the selected role can see. Changes are visual only.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <RuleToggle
                icon={DollarSign}
                title="Costs"
                description="Cap usage, totals, NR cost impact"
                defaultChecked={role === "Finance Viewer" || role === "Admin"}
                testId="switch-config-costs"
              />
              <RuleToggle
                icon={ClipboardList}
                title="NR details"
                description="Line-item NR detail and findings"
                defaultChecked={role === "Customer Approver" || role === "Admin"}
                testId="switch-config-nr"
              />
              <RuleToggle
                icon={Users}
                title="Resource visibility"
                description="Manpower summary by skill"
                defaultChecked={role === "Admin"}
                testId="switch-config-resources"
              />
              <RuleToggle
                icon={FileText}
                title="Contract clauses"
                description="Show included/excluded scope"
                defaultChecked={role !== "Customer Viewer"}
                testId="switch-config-contract"
              />
            </div>

            <Separator />

            <Tabs defaultValue="audit" className="w-full">
              <TabsList className="grid w-full grid-cols-2 md:w-[300px]">
                <TabsTrigger value="audit" data-testid="tab-audit">Audit</TabsTrigger>
                <TabsTrigger value="activity" data-testid="tab-activity">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="audit" className="mt-6">
                <Card className="border border-border/60">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Activity className="h-4 w-4 text-muted-foreground" /> Audit & Access Logs (Visual)
                    </CardTitle>
                    <CardDescription>Login, approvals, and access events.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { id: "LOG-01", message: "Login: john.doe@skyline.com", time: "10m ago", tag: "Auth" },
                      { id: "LOG-02", message: "Viewed Work Package WP-2024-001", time: "28m ago", tag: "Access" },
                      { id: "LOG-03", message: "Approved ACT-003 (Engine Mount Bolt Replacement)", time: "1d ago", tag: "Approval" },
                    ].map((l) => (
                      <div key={l.id} className="rounded-md border border-border/60 bg-background p-3 flex items-start justify-between">
                        <div>
                          <div className="text-sm" data-testid={`text-audit-${l.id}`}>{l.message}</div>
                          <div className="text-xs text-muted-foreground">{l.time}</div>
                        </div>
                        <Badge variant="outline" className="font-mono">{l.tag}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activity" className="mt-6">
                <Card className="border border-border/60">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-muted-foreground" /> Admin Actions (Visual)
                    </CardTitle>
                    <CardDescription>Recent configuration and customer actions.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { id: "ADM-01", message: "Enabled cost visibility for SkyLine Airways", time: "2h ago" },
                      { id: "ADM-02", message: "Assigned aircraft N9921X to SkyLine Airways", time: "1d ago" },
                      { id: "ADM-03", message: "Deactivated user ops@polarregional.com", time: "3d ago" },
                    ].map((l) => (
                      <div key={l.id} className="rounded-md border border-border/60 bg-background p-3">
                        <div className="text-sm" data-testid={`text-admin-activity-${l.id}`}>{l.message}</div>
                        <div className="text-xs text-muted-foreground">{l.time}</div>
                      </div>
                    ))}

                    <Button variant="outline" className="w-full" data-testid="button-export-audit">Export logs</Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function RuleToggle({
  icon: Icon,
  title,
  description,
  defaultChecked,
  testId,
}: {
  icon: any;
  title: string;
  description: string;
  defaultChecked: boolean;
  testId: string;
}) {
  return (
    <div className="rounded-md border border-border/60 bg-muted/10 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-md bg-background border border-border/60 p-2">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="font-medium">{title}</div>
            <div className="text-sm text-muted-foreground">{description}</div>
          </div>
        </div>
        <Switch defaultChecked={defaultChecked} data-testid={testId} />
      </div>
    </div>
  );
}
