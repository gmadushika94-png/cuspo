const fs = require('fs');

let content = fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8');

// Add state import if missing
if (!content.includes('useState')) {
  content = content.replace('import { Link, useRoute } from "wouter";', 'import { Link, useRoute } from "wouter";\nimport { useState } from "react";');
}
content = content.replace('function WorkPackageDetail({ wp }: { wp: WorkPackage }) {', `function WorkPackageDetail({ wp }: { wp: WorkPackage }) {
  const [isActionsOpen, setIsActionsOpen] = useState(false);`);

content = content.replace('const openNRs = wpNRs.filter(nr => nr.executionStatus === \'Open\' || nr.executionStatus === \'In Work\').length;', `const openNRs = wpNRs.filter(nr => nr.executionStatus === 'Open' || nr.executionStatus === 'In Work').length;
  
  const pendingActions = [
    ...wpNRs.filter(nr => nr.approvalStatus === 'Pending').map(nr => ({ type: 'NR Approval', id: nr.id, desc: nr.description })),
    { type: 'Missing Part', id: 'PRT-882', desc: 'Awaiting Hydraulic Pump delivery' }
  ];

  const stripReport = [
    { removed: 'Hydraulic Pump (SN: 1122A)', installed: 'Hydraulic Pump (SN: 9988B)', date: '2026-03-20', status: 'Completed' },
    { removed: 'Brake Assy (SN: 554)', installed: 'Pending', date: '2026-03-21', status: 'Awaiting Part' }
  ];`);

// Add contract to Header
content = content.replace('<span className="text-sm border-l pl-4 flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {wp.location}</span>', `<span className="text-sm border-l pl-4 border-border/50">Contract: <span className="font-medium text-foreground">Standard Terms</span></span>
              <span className="text-sm border-l pl-4 border-border/50 flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {wp.location}</span>`);

// Insert Action Indicator and Strip Report after KPIs
const actionAndStrip = `
        {/* Action Indicator */}
        <Card className="card-technical border-l-4 border-l-destructive">
          <CardHeader className="pb-3 cursor-pointer hover:bg-muted/5 transition-colors" onClick={() => setIsActionsOpen(!isActionsOpen)}>
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5" /> {pendingActions.length} Actions Required
              </CardTitle>
              <div className="text-sm text-muted-foreground">{isActionsOpen ? 'Hide' : 'Show'} Details</div>
            </div>
          </CardHeader>
          {isActionsOpen && (
            <CardContent className="pt-0 pb-4 border-t border-border/50 mt-3 pt-3">
              <div className="space-y-3">
                {pendingActions.map((act, i) => (
                  <div key={i} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-destructive/5 p-3 rounded-md border border-destructive/20 text-sm">
                    <div>
                      <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 mr-2">{act.type}</Badge>
                      <span className="font-medium">{act.desc}</span>
                    </div>
                    <Button size="sm" variant="outline" className="h-8 text-xs whitespace-nowrap border-destructive/30 text-destructive hover:bg-destructive/10">Review Action</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Strip Report */}
        <Card className="card-technical mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-primary" /> Strip Report (Removed vs Installed)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/30 border-b border-border/50 text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 font-medium">Removed Component</th>
                    <th className="px-6 py-3 font-medium">Installed Component</th>
                    <th className="px-6 py-3 font-medium">Action Date</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stripReport.map((sr, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/5">
                      <td className="px-6 py-4 font-mono text-destructive">{sr.removed}</td>
                      <td className="px-6 py-4 font-mono text-success">{sr.installed}</td>
                      <td className="px-6 py-4">{sr.date}</td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className={sr.status === 'Completed' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'}>
                          {sr.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
`;

content = content.replace('{/* Operational Tabs removed per request */}', actionAndStrip);

fs.writeFileSync('client/src/pages/WorkPackages.tsx', content);
