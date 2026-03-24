const fs = require('fs');

let content = fs.readFileSync('client/src/pages/NonRoutineDetail.tsx', 'utf8');

// Add context and states
content = content.replace('const [note, setNote] = useState("");', `const [note, setNote] = useState("");
  const ctx = React.useContext(AppContext);
  const isMroAdmin = ctx?.userRole === 'MRO Admin';
  const [syncStatus, setSyncStatus] = useState('Synced with IFS Cloud');
  const [visibility, setVisibility] = useState('Visible to Customer');`);

content = content.replace('import { useState } from "react";', 'import React, { useState, useContext } from "react";\nimport { AppContext } from "@/App";\nimport { Camera } from "lucide-react";');

// Update header with contract ref and sync status
content = content.replace(/<div className="flex items-center gap-3 text-muted-foreground">[\s\S]*?<\/div>/, `<div className="flex items-center gap-3 text-muted-foreground mt-2 flex-wrap">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">WP: {nr.workPackageId}</span>
              <span className="text-sm border-l pl-3 border-border">Contract: {appliedRule ? appliedRule.lineName : 'Standard Terms'}</span>
              <span className="text-sm border-l pl-3 border-border">Raised: {nr.raisedDate}</span>
              <span className="text-sm border-l pl-3 border-border">AC: {nr.aircraftId}</span>
            </div>`);

content = content.replace(/<div className="flex flex-col items-end gap-2">[\s\S]*?\{getApprovalBadge/, `<div className="flex flex-col items-end gap-2">
            {isMroAdmin && (
              <div className="flex gap-2 mb-1">
                <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">{syncStatus}</Badge>
                <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">{visibility}</Badge>
              </div>
            )}
            <div className="flex gap-2">
              {getApprovalBadge`);

// Add Cost Summary and Images
content = content.replace(/<Card className="card-technical">[\s\S]*?<CardTitle className="text-lg flex items-center gap-2">[\s\S]*?<Activity className="w-5 h-5 text-warning" \/> Commercial & Schedule Impact/, `<Card className="card-technical md:col-span-2">
            <CardHeader className="pb-3 border-b border-border/50 mb-4 bg-muted/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" /> Cost Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="overflow-x-auto border rounded-md">
                 <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 border-b border-border/50">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold text-right">Amount (JPY)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border/50">
                        <td className="px-4 py-3 font-medium">Parts & Materials</td>
                        <td className="px-4 py-3 text-right font-mono">¥{(nr.estimatedCost * 0.6).toLocaleString()}</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="px-4 py-3 font-medium">Labour ({nr.estimatedLaborImpact} Hours)</td>
                        <td className="px-4 py-3 text-right font-mono">¥{(nr.estimatedCost * 0.4).toLocaleString()}</td>
                      </tr>
                      <tr className="border-b border-border/50 text-success bg-success/5">
                        <td className="px-4 py-3 font-medium">Warranty Coverage</td>
                        <td className="px-4 py-3 text-right font-mono">- ¥0</td>
                      </tr>
                      <tr className="bg-muted/20 font-bold text-base">
                        <td className="px-4 py-4">Total Estimated Cost</td>
                        <td className="px-4 py-4 text-right font-mono text-primary">¥{nr.estimatedCost.toLocaleString()}</td>
                      </tr>
                    </tbody>
                 </table>
               </div>
            </CardContent>
          </Card>
          
          <Card className="card-technical">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" /> Parts Provisioning
              </CardTitle>
            </CardHeader>
            <CardContent>
               {nr.partDetails ? (
                 <div className="space-y-3">
                   <div className="flex justify-between items-center border-b pb-2"><span className="text-muted-foreground text-sm">Required Part:</span> <span className="font-medium">{nr.partDetails.name} <span className="text-muted-foreground font-mono text-xs ml-1">({nr.partDetails.number})</span></span></div>
                   <div className="flex justify-between items-center border-b pb-2"><span className="text-muted-foreground text-sm">Quantity:</span> <span className="font-mono">{nr.partDetails.qty}</span></div>
                   <div className="flex justify-between items-center"><span className="text-muted-foreground text-sm">Fulfillment:</span> <Badge className="bg-warning/10 text-warning border-warning/20">Pending Delivery</Badge></div>
                 </div>
               ) : (
                 <p className="text-sm text-muted-foreground italic">No specific parts provisioned for this NR.</p>
               )}
            </CardContent>
          </Card>
          
          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" /> Inspection Images
              </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="grid grid-cols-2 gap-3">
                 <div className="bg-muted/30 aspect-video rounded-md flex items-center justify-center border border-dashed border-border/50 text-xs text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer">Damage Photo 1</div>
                 <div className="bg-muted/30 aspect-video rounded-md flex items-center justify-center border border-dashed border-border/50 text-xs text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer">Measurement Photo</div>
               </div>
            </CardContent>
          </Card>
          
          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-warning" /> Commercial & Schedule Impact`);

fs.writeFileSync('client/src/pages/NonRoutineDetail.tsx', content);
