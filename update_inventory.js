const fs = require('fs');

const content = `import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DATA } from "@/lib/mockData";
import { AppContext } from "@/App";
import { useContext, useState } from "react";
import { Package, MapPin, Plane, Settings, Clock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";

export default function Inventory() {
  const ctx = useContext(AppContext);
  
  const inventory = MOCK_DATA.customerInventory.filter(item => {
    if (ctx?.userRole === 'Customer') return true; 
    if (ctx?.activeCustomer === 'ana') return item.customer === 'ANA Group';
    if (ctx?.activeCustomer === 'peach') return item.customer === 'Peach Aviation';
    if (ctx?.activeCustomer === 'skymark') return item.customer === 'Skymark Airlines';
    return false;
  });

  const [requiredParts, setRequiredParts] = useState([
    { id: 'RP-1', wp: 'WP-045', part: 'Flap Actuator', partNum: 'FA-102', status: 'Pending', eta: '2026-03-28' },
    { id: 'RP-2', wp: 'WP-053', part: 'Landing Gear Pin', partNum: 'LGP-09', status: 'In Transit', eta: '2026-03-24' },
    { id: 'RP-3', wp: 'WP-046', part: 'O-Ring Kit', partNum: 'ORK-55', status: 'Fulfilled', eta: '2026-03-20' },
  ]);

  const updateEta = (id: string, newEta: string) => {
    setRequiredParts(prev => prev.map(p => p.id === id ? { ...p, eta: newEta } : p));
  };

  const updateStatus = (id: string, newStatus: string) => {
    setRequiredParts(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  const shelfLifeAlerts = [
    { part: 'Adhesive Sealant', partNum: 'AS-992', expiry: '2026-04-05', location: 'Naha OKA', daysLeft: 12 },
    { part: 'Fire Extinguisher Squib', partNum: 'FES-11', expiry: '2026-03-30', location: 'Haneda HND', daysLeft: 6 },
  ];

  return (
    <AppShell title="Customer Material Responsibility">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Package className="w-6 h-6 text-primary" /> 
              Materials & Parts Center
            </h1>
            <p className="text-muted-foreground mt-1">Manage required parts, stock levels, and shelf life</p>
          </div>
        </div>

        <Tabs defaultValue="required" className="w-full">
          <TabsList className="grid w-full md:w-auto grid-cols-3 md:inline-flex mb-4">
            <TabsTrigger value="required">Required Parts</TabsTrigger>
            <TabsTrigger value="stock">Customer Stock</TabsTrigger>
            <TabsTrigger value="shelflife">Shelf Life Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="required" className="space-y-4">
            <Card className="card-technical border-t-4 border-t-primary">
              <CardHeader><CardTitle>Required Parts for Active Work Packages</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 border-b">
                      <tr>
                        <th className="px-6 py-4">Work Package</th>
                        <th className="px-6 py-4">Part / Number</th>
                        <th className="px-6 py-4">Fulfillment Status</th>
                        <th className="px-6 py-4">ETA (Editable)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requiredParts.map(rp => (
                        <tr key={rp.id} className="border-b hover:bg-muted/5">
                          <td className="px-6 py-4 font-mono font-bold text-primary">{rp.wp}</td>
                          <td className="px-6 py-4">
                            <div className="font-medium">{rp.part}</div>
                            <div className="text-xs text-muted-foreground">{rp.partNum}</div>
                          </td>
                          <td className="px-6 py-4">
                            <select 
                              className="bg-background border rounded p-1.5 text-sm w-full max-w-[150px]"
                              value={rp.status}
                              onChange={(e) => updateStatus(rp.id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Transit">In Transit</option>
                              <option value="Fulfilled">Fulfilled</option>
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <Input 
                              type="date" 
                              value={rp.eta} 
                              onChange={(e) => updateEta(rp.id, e.target.value)}
                              className="w-40 h-9 text-sm"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stock" className="space-y-4">
            <Card className="card-technical border-t-4 border-t-primary">
              <CardHeader><CardTitle>Current Stock & Low Stock Detection</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 border-b">
                      <tr>
                        <th className="px-6 py-4">Warehouse</th>
                        <th className="px-6 py-4">Part Details</th>
                        <th className="px-6 py-4 text-center">Quantity</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventory.map((item, i) => (
                        <tr key={i} className="border-b hover:bg-muted/5">
                          <td className="px-6 py-4"><div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" />{item.warehouse}</div></td>
                          <td className="px-6 py-4">
                            <div className="font-medium">{item.part}</div>
                            <div className="text-xs text-muted-foreground font-mono">{item.partNumber}</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={\`font-bold text-lg \${item.qty < 3 ? 'text-destructive' : ''}\`}>{item.qty}</span>
                          </td>
                          <td className="px-6 py-4">
                            {item.qty < 3 ? (
                              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20"><AlertTriangle className="w-3 h-3 mr-1"/> Low Stock</Badge>
                            ) : (
                              <Badge variant="outline" className="bg-success/10 text-success border-success/20"><CheckCircle2 className="w-3 h-3 mr-1"/> Healthy</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shelflife" className="space-y-4">
            <Card className="card-technical border-l-4 border-l-warning">
              <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5 text-warning" /> Shelf Life Alerts</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 border-b">
                      <tr>
                        <th className="px-6 py-4">Part / Number</th>
                        <th className="px-6 py-4">Location</th>
                        <th className="px-6 py-4">Expiry Date</th>
                        <th className="px-6 py-4">Time Remaining</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shelfLifeAlerts.map((alert, i) => (
                        <tr key={i} className="border-b hover:bg-muted/5">
                          <td className="px-6 py-4">
                            <div className="font-medium">{alert.part}</div>
                            <div className="text-xs text-muted-foreground font-mono">{alert.partNum}</div>
                          </td>
                          <td className="px-6 py-4"><div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" />{alert.location}</div></td>
                          <td className="px-6 py-4 text-destructive font-medium">{alert.expiry}</td>
                          <td className="px-6 py-4">
                            <Badge variant="destructive" className="bg-destructive hover:bg-destructive">Expires in {alert.daysLeft} days</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
\`;

fs.writeFileSync('client/src/pages/Inventory.tsx', content);
