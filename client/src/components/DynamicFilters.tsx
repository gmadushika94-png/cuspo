import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Filter, PlusCircle, X } from "lucide-react";

export type FilterField = {
  key: string;
  label: string;
  placeholder?: string;
  defaultVisible?: boolean;
};

interface DynamicFiltersProps {
  fields: FilterField[];
  filters: Record<string, string>;
  setFilters: (filters: any) => void;
}

export function DynamicFilters({ fields, filters, setFilters }: DynamicFiltersProps) {
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(
    new Set(fields.filter(f => f.defaultVisible).map(f => f.key))
  );
  
  // Local state to hold filter values before applying
  const [localFilters, setLocalFilters] = useState<Record<string, string>>(filters);

  // Sync localFilters when external filters change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const toggleVisibility = (key: string) => {
    const newKeys = new Set(visibleKeys);
    if (newKeys.has(key)) {
      newKeys.delete(key);
      const newLocalFilters = { ...localFilters, [key]: "" };
      setLocalFilters(newLocalFilters);
      setFilters(newLocalFilters); // immediately clear and apply when hiding
    } else {
      newKeys.add(key);
    }
    setVisibleKeys(newKeys);
  };
  
  const applyFilters = () => {
    setFilters(localFilters);
  };

  const visibleFields = fields.filter(f => visibleKeys.has(f.key));

  return (
    <div className="flex flex-col gap-3 p-4 bg-muted/10 border border-border/50 rounded-lg mb-6 relative">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Filter className="w-4 h-4" /> Filters
      </div>
      <div className="flex flex-nowrap overflow-x-auto pb-2 items-end gap-3 whitespace-nowrap hide-scrollbar">
        {visibleFields.map(field => (
          <div key={field.key} className="space-y-1.5 w-[200px] shrink-0">
            <Label className="text-xs text-muted-foreground uppercase font-semibold flex justify-between items-center">
              {field.label}
              {!field.defaultVisible && (
                <X className="w-3 h-3 cursor-pointer hover:text-foreground opacity-50" onClick={() => toggleVisibility(field.key)} />
              )}
            </Label>
            <Input 
              placeholder={field.placeholder || `Filter ${field.label}...`}
              value={localFilters[field.key] || ""} 
              onChange={e => setLocalFilters({...localFilters, [field.key]: e.target.value})} 
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyFilters();
              }}
              className="h-8 text-xs" 
            />
          </div>
        ))}

        <div className="shrink-0 flex items-center gap-2">
          <Button variant="default" size="sm" className="h-8 text-xs bg-success text-success-foreground hover:bg-success/90" onClick={applyFilters}>
            Apply
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1 border-dashed">
                <PlusCircle className="w-3 h-3" /> More Filters
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              {fields.filter(f => !f.defaultVisible).map(field => (
                <DropdownMenuCheckboxItem
                  key={field.key}
                  checked={visibleKeys.has(field.key)}
                  onCheckedChange={() => toggleVisibility(field.key)}
                >
                  {field.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
