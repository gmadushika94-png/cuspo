import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, HelpCircle, LayoutDashboard, Users, FileText, DollarSign, Activity, Settings as SettingsIcon } from "lucide-react";
import { useState } from "react";

const HELP_TOPICS = [
  {
    title: "🟢 Dashboard Widgets",
    icon: <LayoutDashboard className="w-5 h-5 text-primary" />,
    content: (
      <div className="space-y-4 text-sm text-muted-foreground">
        <p><strong>Critical Alerts (🔴)</strong>: AOG, compliance issues, and NR approvals needing immediate action.</p>
        <p><strong>WP Status (✅⏳🚫)</strong>: Overview of On Track, In Work, and Delayed work packages.</p>
        <p><strong>Contract Cap Usage</strong>: Progress bars indicating labor and material cap consumption based on the contract rules.</p>
        <p><strong>Recent Activity</strong>: A log of the latest events (e.g., NR approvals, cap updates).</p>
      </div>
    )
  },
  {
    title: "👥 All Customers Overview",
    icon: <Users className="w-5 h-5 text-primary" />,
    content: (
      <div className="space-y-4 text-sm text-muted-foreground">
        <p>The All Customers view provides a high-level summary across multiple airlines (e.g., ANA, Peach, Skymark, AeroBase Cargo).</p>
        <p><strong>Summary Grid</strong>: Shows total work packages, AOG count, overall contract value, and pending invoices.</p>
        <p><strong>Fleet Cards</strong>: Individual cards per airline detailing each aircraft's current location, check type, and maintenance progress.</p>
      </div>
    )
  },
  {
    title: "💰 Invoicing Guide",
    icon: <DollarSign className="w-5 h-5 text-primary" />,
    content: (
      <div className="space-y-4 text-sm text-muted-foreground">
        <p><strong>Invoicing Widget</strong>: Located on the Dashboard, highlights total pending review amounts and overdue payments.</p>
        <p><strong>Invoice Review</strong>: Clicking "View All Invoices" opens a modal showing itemized costs (Labor, Materials, Non-Routine).</p>
        <p><strong>Actions</strong>: You can directly Approve or Reject invoices, or download them as PDFs.</p>
      </div>
    )
  },
  {
    title: "🎨 Status Colors & Badges",
    icon: <Activity className="w-5 h-5 text-primary" />,
    content: (
      <div className="space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-3"><span className="px-2 py-1 rounded bg-[#28a745] text-white text-xs font-bold">ON TRACK</span> Normal progression.</div>
        <div className="flex items-center gap-3"><span className="px-2 py-1 rounded bg-[#007bff] text-white text-xs font-bold">IN WORK</span> Active maintenance.</div>
        <div className="flex items-center gap-3"><span className="px-2 py-1 rounded bg-[#ffc107] text-black text-xs font-bold animate-pulse">DELAYED</span> Falling behind schedule.</div>
        <div className="flex items-center gap-3"><span className="px-2 py-1 rounded bg-[#dc3545] text-white text-xs font-bold">CRITICAL</span> Requires immediate attention.</div>
        <div className="flex items-center gap-3"><span className="px-2 py-1 rounded bg-[#721c24] text-[#ff4757] font-bold text-xs border border-[#721c24] animate-pulse">AOG</span> Aircraft On Ground (Pulsing).</div>
      </div>
    )
  },
  {
    title: "🎛️ Accessibility Settings",
    icon: <SettingsIcon className="w-5 h-5 text-primary" />,
    content: (
      <div className="space-y-4 text-sm text-muted-foreground">
        <p>Click the gear icon in the top right corner to customize your portal experience:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Theme:</strong> Toggle between Light and Dark mode.</li>
          <li><strong>Font Size:</strong> Choose Normal, Large, or Extra Large text.</li>
          <li><strong>Contrast:</strong> Switch to High Contrast for better readability.</li>
          <li><strong>Motion:</strong> Enable "Reduced" to disable UI animations like pulsing badges.</li>
        </ul>
        <p>Settings are saved automatically for your next visit.</p>
      </div>
    )
  }
];

export default function Help() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTopics = HELP_TOPICS.filter(topic => 
    topic.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (topic.content && topic.content.props.children.toString().toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <AppShell title="Help & Training Guide">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-3xl font-heading font-bold">AeroBase MRO Portal Documentation</h1>
          <p className="text-muted-foreground">Search to learn more about widgets, statuses, and invoicing workflows.</p>
          
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input 
              type="text"
              placeholder="Search help topics... (WP status, invoicing, AOG...)"
              className="pl-10 h-12 text-base bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredTopics.map((topic, idx) => (
            <details key={idx} className="group border border-border bg-card rounded-lg overflow-hidden [&_summary::-webkit-details-marker]:hidden" open={searchTerm.length > 0}>
              <summary className="flex items-center gap-3 p-4 font-semibold cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors">
                {topic.icon}
                <span className="flex-1 text-lg font-heading">{topic.title}</span>
                <span className="text-muted-foreground transition-transform group-open:rotate-180">▼</span>
              </summary>
              <div className="p-4 border-t border-border bg-background">
                {topic.content}
              </div>
            </details>
          ))}
          
          {filteredTopics.length === 0 && (
            <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg">
              No help topics found for "{searchTerm}". Please try a different search term.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}