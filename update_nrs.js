const fs = require('fs');

let content = fs.readFileSync('client/src/pages/NonRoutines.tsx', 'utf8');

// Add state variables
content = content.replace('const [noteText, setNoteText] = useState("");', `const [noteText, setNoteText] = useState("");
  const [hideApproved, setHideApproved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");
  const isMroAdmin = ctx?.userRole === 'MRO Admin';`);

// Update the filtering logic inside the component render
content = content.replace('return (', `  let displayedNrs = nrs.filter(nr => {
    if (hideApproved && nr.approvalStatus === 'Approved') return false;
    if (searchQuery && !nr.id.toLowerCase().includes(searchQuery.toLowerCase()) && !nr.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (sortBy === 'cost_desc') displayedNrs.sort((a,b) => b.estimatedCost - a.estimatedCost);
  if (sortBy === 'cost_asc') displayedNrs.sort((a,b) => a.estimatedCost - b.estimatedCost);

  return (`);

// Update nrs.map to displayedNrs.map
content = content.replace('{nrs.map(nr => (', '{displayedNrs.map(nr => (');

// Add UI controls above the table
const uiControls = `        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div className="flex gap-4 items-center w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Search NRs..." 
              className="bg-background border border-border rounded-md px-3 py-1.5 text-sm w-full md:w-64"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <select 
              className="bg-background border border-border rounded-md px-3 py-1.5 text-sm"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="date_desc">Newest First</option>
              <option value="cost_desc">Highest Cost</option>
              <option value="cost_asc">Lowest Cost</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-muted/20 px-3 py-1.5 rounded-md border border-border/50">
            <input 
              type="checkbox" 
              id="hide-approved" 
              checked={hideApproved} 
              onChange={e => setHideApproved(e.target.checked)} 
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            <label htmlFor="hide-approved" className="text-sm font-medium cursor-pointer">Hide Approved</label>
          </div>
        </div>`;

content = content.replace('<Card className="card-technical">', uiControls + '\n        <Card className="card-technical">');

// Add Sync status column for MRO Admin
content = content.replace('<th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Status</th>', `<th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Status</th>
                  {isMroAdmin && <th scope="col" className="px-4 py-3 font-medium" tabIndex={0}>IFS Sync</th>}`);
                  
content = content.replace('<td className="px-4 py-4">{getExecutionBadge(nr.executionStatus)}</td>', `<td className="px-4 py-4">{getExecutionBadge(nr.executionStatus)}</td>
                    {isMroAdmin && (
                      <td className="px-4 py-4">
                        <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-500 border-blue-500/20 whitespace-nowrap">Synced</Badge>
                      </td>
                    )}`);

fs.writeFileSync('client/src/pages/NonRoutines.tsx', content);
