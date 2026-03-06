import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Building, Users, Check } from "lucide-react";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("guest@jal.mro");
  const [password, setPassword] = useState("demo123");
  const [loginType, setLoginType] = useState<"admin" | "customer">("customer");
  const [customer, setCustomer] = useState("ANA");

  const CUSTOMERS = ["ANA", "JAL Cargo", "ZIPAIR", "Skymark", "Air Do", "Peach", "STARLUX", "HK Express"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginType === 'customer') {
      localStorage.setItem('selectedCustomer', customer);
    }
    onLogin();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[100px] rounded-full"></div>
      </div>

      <div className="z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto bg-primary rounded-full flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            {/* JAL Crane representation */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 text-white">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 4-4 4-2.5-.5c-.3 0-.6.2-.7.5L1.5 17l4 1 1 4 .8-.3c.3-.1.5-.4.5-.7L7 19l4-4 4 6 1.8-.8c.4-.2.7-.6.6-1.1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight text-foreground">JAL MRO Portal</h1>
          <p className="text-muted-foreground text-lg font-medium">MRO Japan</p>
        </div>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm shadow-xl shadow-black/40">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle className="text-xl">Sign In</CardTitle>
              <CardDescription>Select your login type to continue</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Login Type Selector */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLoginType('admin')}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all ${
                    loginType === 'admin' 
                      ? 'border-primary bg-primary/10 text-primary' 
                      : 'border-border bg-background hover:bg-muted/50 text-muted-foreground'
                  }`}
                >
                  <Building className="w-6 h-6 mb-2" />
                  <span className="text-sm font-semibold">MRO Admin</span>
                  {loginType === 'admin' && <Check className="w-4 h-4 absolute top-2 right-2" />}
                </button>
                <button
                  type="button"
                  onClick={() => setLoginType('customer')}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all relative ${
                    loginType === 'customer' 
                      ? 'border-primary bg-primary/10 text-primary' 
                      : 'border-border bg-background hover:bg-muted/50 text-muted-foreground'
                  }`}
                >
                  <Users className="w-6 h-6 mb-2" />
                  <span className="text-sm font-semibold">Customer Login</span>
                  {loginType === 'customer' && <Check className="w-4 h-4 absolute top-2 right-2" />}
                </button>
              </div>

              {loginType === 'customer' && (
                <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
                  <label className="text-sm font-medium text-foreground">Select Customer Airline</label>
                  <Select value={customer} onValueChange={setCustomer}>
                    <SelectTrigger className="bg-background/50 border-primary/30">
                      <SelectValue placeholder="Select Airline" />
                    </SelectTrigger>
                    <SelectContent>
                      {CUSTOMERS.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Email</label>
                <Input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  className="bg-background/50 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Password</label>
                <Input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  className="bg-background/50 focus-visible:ring-primary"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full text-white font-medium hover:shadow-[0_0_15px_rgba(200,16,46,0.5)] transition-all duration-300">
                Access Portal
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div className="text-center text-xs text-muted-foreground">
          <p>JAL Engineering & MRO Japan | Naha Airport Base</p>
        </div>
      </div>
    </div>
  );
}
