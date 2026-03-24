import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Truck, Package, Clock, AlertTriangle, Plus, CheckCircle2 } from "lucide-react";
import { useState, useContext } from "react";
import { AppContext } from "@/App";
import { MOCK_DATA } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

interface Shipment {
  id: string;
  waybill: string;
  type: string;
  status: string;
  origin: string;
  destination: string;
  eta: string;
  linkedWP?: string;
  linkedNR?: string;
  items: { partNumber: string; description: string; qty: number }[];
}

const mockShipments: Shipment[] = [
  {
    id: "SHP-2026-001",
    waybill: "AWB-10928374",
    type: "Inbound Material",
    status: "In Transit",
    origin: "Tokyo HND",
    destination: "Naha OKA",
    eta: "2026-03-25",
    linkedWP: "WP-045",
    items: [{ partNumber: "HP-44721", description: "Hydraulic Pump", qty: 1 }]
  },
  {
    id: "SHP-2026-002",
    waybill: "AWB-88372615",
    type: "AOG Part",
    status: "Delivered",
    origin: "Osaka KIX",
    destination: "Narita NRT",
    eta: "2026-03-23",
    linkedWP: "WP-053",
    linkedNR: "NR-WP-053-1",
    items: [{ partNumber: "WH-221", description: "Wiring Harness", qty: 2 }]
  },
  {
    id: "SHP-2026-003",
    waybill: "AWB-55463728",
    type: "Component Return",
    status: "Pending Dispatch",
    origin: "Naha OKA",
    destination: "Tokyo HND",
    eta: "2026-03-28",
    items: [{ partNumber: "SN-55210", description: "Brake Assembly (Removed)", qty: 1 }]
  }
];

export default function Shipments() {
  const ctx = useContext(AppContext);
  const { toast } = useToast();
  const [shipments, setShipments] = useState<Shipment[]>(mockShipments);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newShipment, setNewShipment] = useState({
    waybill: "",
    type: "Inbound Material",
    origin: "",
    destination: "",
    eta: "",
    linkedWP: "",
    partNumber: "",
    description: "",
    qty: 1
  });

  const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
    if (ctx?.userRole === 'Customer') return wp.aircraft.operator === 'ANA Group'; // simplify for mockup
    return true;
  });

  const handleCreateShipment = () => {
    const shipment: Shipment = {
      id: `SHP-2026-00${shipments.length + 1}`,
      waybill: newShipment.waybill,
      type: newShipment.type,
      status: "Pending Dispatch",
      origin: newShipment.origin,
      destination: newShipment.destination,
      eta: newShipment.eta,
      linkedWP: newShipment.linkedWP || undefined,
      items: [
        {
          partNumber: newShipment.partNumber,
          description: newShipment.description,
          qty: newShipment.qty
        }
      ]
    };
    
    setShipments([shipment, ...shipments]);
    setIsModalOpen(false);
    toast({ title: "Shipment Created", description: `Shipment ${shipment.id} created successfully.` });
    
    // Reset form
    setNewShipment({
      waybill: "", type: "Inbound Material", origin: "", destination: "", eta: "", linkedWP: "", partNumber: "", description: "", qty: 1
    });
  };

  const updateStatus = (id: string, newStatus: string) => {
    setShipments(shipments.map(s => s.id === id ? { ...s, status: newStatus } : s));
    toast({ title: "Status Updated", description: `Shipment ${id} marked as ${newStatus}.` });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered": return "bg-success/10 text-success border-success/30";
      case "In Transit": return "bg-blue-500/10 text-blue-500 border-blue-500/30";
      case "Pending Dispatch": return "bg-warning/10 text-warning-foreground border-warning/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <AppShell title="Shipment Tracking">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Truck className="w-6 h-6 text-primary" /> 
              Shipments & Logistics
            </h1>
            <p className="text-muted-foreground mt-1">Track inbound materials and component returns.</p>
          </div>
          {ctx?.userPermission !== 'Read-only' && (
            <Button onClick={() => setIsModalOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" /> Create Shipment
            </Button>
          )}
        </div>

        <div className="grid gap-4">
          {shipments.map(shipment => (
            <Card key={shipment.id} className="card-technical">
              <CardContent className="p-0">
                <div className="p-4 border-b border-border/50 bg-muted/10 flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mt-1">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-heading font-bold text-lg">{shipment.id}</span>
                        <Badge variant="outline" className={getStatusColor(shipment.status)}>
                          {shipment.status}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {shipment.type}
                        </Badge>
                      </div>
                      <div className="text-sm font-mono text-muted-foreground">Waybill: {shipment.waybill || 'N/A'}</div>
                    </div>
                  </div>
                  <div className="text-left md:text-right">
                    <div className="text-sm font-medium">ETA: {shipment.eta}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center md:justify-end gap-1">
                      {shipment.origin} <Clock className="w-3 h-3 mx-1" /> {shipment.destination}
                    </div>
                  </div>
                </div>
                
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 tracking-wider">Contents</h4>
                    <div className="space-y-2">
                      {shipment.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm border border-border/50 p-2 rounded bg-background">
                          <div>
                            <span className="font-medium">{item.description}</span>
                            <span className="text-muted-foreground font-mono ml-2 text-xs">({item.partNumber})</span>
                          </div>
                          <Badge variant="outline">Qty: {item.qty}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col justify-between">
                    <div>
                       <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 tracking-wider">Related Entities</h4>
                       <div className="flex gap-2">
                         {shipment.linkedWP && <Badge variant="secondary" className="font-mono">{shipment.linkedWP}</Badge>}
                         {shipment.linkedNR && <Badge variant="secondary" className="font-mono bg-warning/10 text-warning-foreground">{shipment.linkedNR}</Badge>}
                         {!shipment.linkedWP && !shipment.linkedNR && <span className="text-sm text-muted-foreground">General Stock Replenishment</span>}
                       </div>
                    </div>
                    {ctx?.userPermission !== 'Read-only' && shipment.status !== 'Delivered' && (
                      <div className="mt-4 flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => updateStatus(shipment.id, "In Transit")}>
                          Mark In Transit
                        </Button>
                        <Button size="sm" className="bg-success text-success-foreground hover:bg-success/90 gap-1" onClick={() => updateStatus(shipment.id, "Delivered")}>
                          <CheckCircle2 className="w-4 h-4" /> Receive
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {shipments.length === 0 && (
            <div className="p-8 text-center text-muted-foreground border rounded-lg border-dashed">
              No shipments found.
            </div>
          )}
        </div>

        {/* Create Shipment Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Shipment</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Waybill / Tracking Number</Label>
                  <Input value={newShipment.waybill} onChange={e => setNewShipment({...newShipment, waybill: e.target.value})} placeholder="e.g. AWB-12345678" />
                </div>
                <div className="space-y-2">
                  <Label>Shipment Type</Label>
                  <Select value={newShipment.type} onValueChange={v => setNewShipment({...newShipment, type: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Inbound Material">Inbound Material</SelectItem>
                      <SelectItem value="AOG Part">AOG Part</SelectItem>
                      <SelectItem value="Component Return">Component Return</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Origin</Label>
                  <Input value={newShipment.origin} onChange={e => setNewShipment({...newShipment, origin: e.target.value})} placeholder="e.g. Tokyo HND" />
                </div>
                <div className="space-y-2">
                  <Label>Destination</Label>
                  <Input value={newShipment.destination} onChange={e => setNewShipment({...newShipment, destination: e.target.value})} placeholder="e.g. Naha OKA" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>ETA</Label>
                  <Input type="date" value={newShipment.eta} onChange={e => setNewShipment({...newShipment, eta: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Linked Work Package (Optional)</Label>
                  <Select value={newShipment.linkedWP} onValueChange={v => setNewShipment({...newShipment, linkedWP: v})}>
                    <SelectTrigger><SelectValue placeholder="Select WP..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {activeWPs.map(wp => (
                        <SelectItem key={wp.id} value={wp.id}>{wp.id} ({wp.aircraft.id})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2 border-t pt-4 mt-2">
                <Label className="font-semibold mb-2 block">Item Details</Label>
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-4">
                    <Input placeholder="Part Number" value={newShipment.partNumber} onChange={e => setNewShipment({...newShipment, partNumber: e.target.value})} />
                  </div>
                  <div className="col-span-6">
                    <Input placeholder="Description" value={newShipment.description} onChange={e => setNewShipment({...newShipment, description: e.target.value})} />
                  </div>
                  <div className="col-span-2">
                    <Input type="number" min="1" value={newShipment.qty} onChange={e => setNewShipment({...newShipment, qty: parseInt(e.target.value) || 1})} />
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleCreateShipment} disabled={!newShipment.partNumber || !newShipment.origin}>Create Shipment</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}