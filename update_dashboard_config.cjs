const fs = require('fs');

let content = fs.readFileSync('client/src/pages/Dashboard.tsx', 'utf8');

if (!content.includes('visibleWidgets')) {
  // Add state for visible widgets
  content = content.replace('const activeWPs', `const [visibleWidgets, setVisibleWidgets] = React.useState({
    kpis: true,
    mainFeed: true,
    alerts: true
  });
  const [isConfigOpen, setIsConfigOpen] = React.useState(false);
  
  const activeWPs`);

  // Add settings button to the customer context banner
  content = content.replace('<div className="z-10">', `<div className="z-10 flex-1">`);
  content = content.replace('</div>\n      </div>\n\n      {/* Measurable KPIs Snapshot */}', `</div>
        <div className="z-10 ml-auto">
          <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
                <Settings className="w-4 h-4 mr-2" /> Configure Dashboard
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Dashboard Configuration</DialogTitle>
                <DialogDescription>Show or hide specific widgets on your dashboard.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="show-kpis" className="text-sm font-medium">KPIs Summary</label>
                  <input type="checkbox" id="show-kpis" checked={visibleWidgets.kpis} onChange={(e) => setVisibleWidgets(prev => ({...prev, kpis: e.target.checked}))} className="rounded text-primary h-4 w-4" />
                </div>
                <div className="flex items-center justify-between">
                  <label htmlFor="show-mainFeed" className="text-sm font-medium">Aircraft in Maintenance</label>
                  <input type="checkbox" id="show-mainFeed" checked={visibleWidgets.mainFeed} onChange={(e) => setVisibleWidgets(prev => ({...prev, mainFeed: e.target.checked}))} className="rounded text-primary h-4 w-4" />
                </div>
                <div className="flex items-center justify-between">
                  <label htmlFor="show-alerts" className="text-sm font-medium">Operational Alerts</label>
                  <input type="checkbox" id="show-alerts" checked={visibleWidgets.alerts} onChange={(e) => setVisibleWidgets(prev => ({...prev, alerts: e.target.checked}))} className="rounded text-primary h-4 w-4" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsConfigOpen(false)}>Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Measurable KPIs Snapshot */}`);

  // Wrap sections with visibility checks
  content = content.replace('{/* Measurable KPIs Snapshot */}\n      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">', `{/* Measurable KPIs Snapshot */}
      {visibleWidgets.kpis && (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">`);
  
  content = content.replace('</Link>\n      </div>\n\n      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">', '</Link>\n      </div>\n      )}\n\n      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">');

  content = content.replace('{/* Main Feed: Aircraft in Maintenance & Customer Materials */}\n        <div className="lg:col-span-2 space-y-6">', `{/* Main Feed: Aircraft in Maintenance & Customer Materials */}
        {visibleWidgets.mainFeed ? (
        <div className="lg:col-span-2 space-y-6">`);

  content = content.replace('</Card>\n              )}\n            </div>\n          </div>\n\n          {/* Alerts */}', '</Card>\n              )}\n            </div>\n          </div>\n        ) : <div className="lg:col-span-2"></div>}\n\n          {/* Alerts */}');

  content = content.replace('{/* Alerts */}\n          <Card className="card-technical">', `{/* Alerts */}
          {visibleWidgets.alerts && (
          <Card className="card-technical">`);

  content = content.replace('</Card>\n\n        </div>\n      </div>\n    </AppShell>', '</Card>\n          )}\n\n        </div>\n      </div>\n    </AppShell>');

  fs.writeFileSync('client/src/pages/Dashboard.tsx', content);
}
