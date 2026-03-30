import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ALL_CUSTOMERS, MOCK_DATA } from "@/lib/mockData";
import { Plane, Users, DollarSign, Activity, AlertTriangle, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import React from "react";
import { AppContext } from "@/App";

export default function CustomersOverview() {
  const { setActiveCustomer } = React.useContext(AppContext) || {};
  const [, setLocation] = useLocation();

  const getTotal = (key: 'wp' | 'ac') => ALL_CUSTOMERS.reduce((acc, curr) => acc + curr.stats[key], 0);

  const handleViewPortal = (customerId: string) => {
    if (setActiveCustomer) {
      setActiveCustomer(customerId);
    }
    setLocation('/?from=customers');
  };

  const getStatusBadgeColor = (status: string) => {
    const formattedStatus = status.replace(/\s+/g, '_').toUpperCase();
    if (formattedStatus === 'IN_WORK') return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    if (formattedStatus === 'ON_TRACK') return 'bg-green-500/10 text-green-500 border-green-500/20';
    if (formattedStatus === 'DELAYED') return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    if (formattedStatus === 'CRITICAL') return 'bg-red-500/10 text-red-500 border-red-500/20';
    return `status-${formattedStatus} border-transparent`;
  };

  const getStatusLabel = (status: string) => {
    if (status === 'IN WORK') return 'ON TRACK';
    return status;
  };

  const getMostUrgentWPForCustomer = (customerId: string) => {
    const customerName = ALL_CUSTOMERS.find(c => c.id === customerId)?.name;
    const wps = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === customerName);
    
    if (wps.length === 0) return [];

    let filteredWPs = [...wps];
    
    // Mockup requirement: Show 2 customers with DELAYED most urgent, and 2 with ON TRACK
    // We'll force Peach and Skymark to only consider ON TRACK / IN WORK packages for their most urgent calculation
    if (customerId === 'peach' || customerId === 'skymark') {
      const onTrackWPs = wps.filter(wp => wp.status !== 'DELAYED' && wp.status !== 'CRITICAL');
      if (onTrackWPs.length > 0) {
        filteredWPs = onTrackWPs;
      }
    }

    const sorted = filteredWPs.sort((a, b) => {
      const aDelayed = a.status === 'DELAYED';
      const bDelayed = b.status === 'DELAYED';
      
      // Delayed WPs always bubble up to the top
      if (aDelayed && !bDelayed) return -1;
      if (!aDelayed && bDelayed) return 1;
      
      // If both are delayed, sort by highest delay days
      if (aDelayed && bDelayed) {
        return (b.delayDays || 0) - (a.delayDays || 0);
      }
      
      // Otherwise, sort by closest end date
      const aDays = a.daysRemaining ?? Infinity;
      const bDays = b.daysRemaining ?? Infinity;
      return aDays - bDays;
    });
    
    return [sorted[0]];
  };

  const getCustomerLogo = (id: string) => {
    switch(id) {
      case 'ana':
        return (
          <div className="w-10 h-10 rounded bg-[#1034a6] flex items-center justify-center mr-3 shadow-md">
            <span className="text-white font-bold text-lg font-heading tracking-widest">ANA</span>
          </div>
        );
      case 'peach':
        return (
          <div className="w-10 h-10 rounded bg-[#d81e84] flex items-center justify-center mr-3 shadow-md">
            <span className="text-white font-bold text-sm italic font-heading">Peach</span>
          </div>
        );
      case 'skymark':
        return (
          <div className="w-10 h-10 rounded bg-[#ffe300] flex items-center justify-center mr-3 shadow-md">
            <div className="w-6 h-6 text-[#002f6c] flex items-center justify-center relative">
              {/* Star-like shape representation */}
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
          </div>
        );
      case 'global_cargo':
        return (
          <div className="w-10 h-10 rounded bg-white flex items-center justify-center mr-3 shadow-md border border-gray-200">
            <svg viewBox="0 0 24 24" fill="none" stroke="#c8102e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 4-4 4-2.5-.5c-.3 0-.6.2-.7.5L1.5 17l4 1 1 4 .8-.3c.3-.1.5-.4.5-.7L7 19l4-4 4 6 1.8-.8c.4-.2.7-.6.6-1.1z" />
            </svg>
          </div>
        );
      default:
        return <Users className="w-8 h-8 text-primary mr-3" />;
    }
  };

  return (
    <AppShell title="All Customers Overview">
      <div className="space-y-6">
        
        {/* Summary Grid */}
        <Card className="card-technical border-l-4 border-l-primary bg-primary/5">
          <CardHeader className="pb-2 border-b border-primary/10">
            <CardTitle className="text-lg font-heading flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              MRO Japan - All Customer Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 p-0 overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/20">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Work Packages</th>
                  <th className="px-4 py-3 font-medium">Invoices</th>
                  <th className="px-4 py-3 font-medium">Aircraft</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {ALL_CUSTOMERS.map(cust => (
                  <tr key={cust.id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-4 font-bold text-foreground flex items-center gap-2">
                      <div className="w-6 h-6 flex items-center justify-center shrink-0">
                         {/* small logo version */}
                         {cust.id === 'ana' && <span className="text-[#1034a6] text-xs font-black tracking-widest">ANA</span>}
                         {cust.id === 'peach' && <span className="text-[#d81e84] text-xs italic font-bold">Peach</span>}
                         {cust.id === 'skymark' && <svg viewBox="0 0 24 24" fill="#ffe300" className="w-5 h-5 drop-shadow-sm"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>}
                         {cust.id === 'global_cargo' && <svg viewBox="0 0 24 24" fill="none" stroke="#c8102e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 4-4 4-2.5-.5c-.3 0-.6.2-.7.5L1.5 17l4 1 1 4 .8-.3c.3-.1.5-.4.5-.7L7 19l4-4 4 6 1.8-.8c.4-.2.7-.6.6-1.1z" /></svg>}
                      </div>
                      {cust.name}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base">{cust.stats.wp}</span>
                        {cust.stats.aog > 0 && (
                          <span className="w-2.5 h-2.5 rounded-full bg-destructive animate-pulse" title={`${cust.stats.aog} AOG`} />
                        )}
                        {cust.stats.aog === 0 && (
                          <span className="w-2.5 h-2.5 rounded-full bg-success" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-warning">{cust.stats.invoices}</td>
                    <td className="px-4 py-4 font-mono">{cust.stats.ac}</td>
                  </tr>
                ))}
                <tr className="bg-muted/20 font-bold border-t-2 border-border">
                  <td className="px-4 py-3 pl-12">TOTAL</td>
                  <td className="px-4 py-3 font-mono">{getTotal('wp')}</td>
                  <td className="px-4 py-3 font-mono text-warning">¥300M</td>
                  <td className="px-4 py-3 font-mono">{getTotal('ac')}</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Customer Detail Cards */}
        <h3 className="text-xl font-heading font-semibold mt-8 mb-4">Customer Fleets in Maintenance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ALL_CUSTOMERS.map(cust => (
            <Card key={cust.id} className="card-technical flex flex-col h-full hover:border-primary/30 transition-all duration-300">
              <CardHeader className="bg-muted/10 border-b border-border/50 pb-4 flex flex-row items-center justify-between">
                <div className="flex items-center">
                  {getCustomerLogo(cust.id)}
                  <div>
                    <CardTitle className="text-xl">{cust.name}</CardTitle>
                    <div className="flex gap-4 text-xs text-muted-foreground mt-2 font-mono">
                      <span>Invoices: {cust.stats.invoices}</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors py-1.5 px-3" onClick={() => handleViewPortal(cust.id)}>
                  View Portal <ArrowRight className="w-3 h-3 ml-1" />
                </Badge>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <div className="bg-muted/30 px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/50">
                  Most Urgent Upcoming Release
                </div>
                <div className="divide-y divide-border/50">
                  {getMostUrgentWPForCustomer(cust.id).map((wp, idx) => (
                    <div key={idx} className="p-4 hover:bg-muted/5 flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-bold text-lg">{wp.aircraft.registration}</span>
                          <span className="text-xs font-medium bg-muted px-2 py-0.5 rounded">{wp.aircraft.type}</span>
                        </div>
                        <Badge className={`${getStatusBadgeColor(getStatusLabel(wp.status))} ${wp.aog ? 'aog-pulse' : ''} shadow-none`}>
                          {getStatusLabel(wp.status)}
                        </Badge>
                      </div>
                      
                      <div className="flex flex-col gap-2 mt-2">
                        <div className="flex justify-between text-sm items-center">
                          <div>
                            <span className="font-medium text-foreground">{wp.id}</span>
                            <span className="text-muted-foreground mx-2">•</span>
                            <span className="font-medium">{wp.title}</span>
                            <span className="text-muted-foreground mx-2">•</span>
                            <span className="text-muted-foreground">{wp.location}</span>
                          </div>
                        </div>

                        {wp.status === 'DELAYED' ? (
                          <div className="mt-1 flex flex-col gap-1">
                            <div className="text-lg font-bold text-destructive uppercase tracking-wide">
                              {wp.delayDays} DAYS DELAYED
                            </div>
                            <div className="text-sm font-medium text-destructive/80">
                              Cause: {wp.delayCause}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1">
                            <div className="text-xl font-bold text-success uppercase tracking-wide">
                              {wp.daysRemaining} DAYS REMAINING
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

      </div>
    </AppShell>
  );
}