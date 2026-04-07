import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useState, useEffect } from "react";

export default function Login({ onLogin }: { onLogin: (role: string, email: string, customer?: string) => void }) {
  const [role, setRole] = useState("MRO Admin");
  const [email, setEmail] = useState("admin@aerobasemro.com");
  const [password, setPassword] = useState("demo123");

  useEffect(() => {
    if (role === 'MRO Admin') {
      setEmail("admin@aerobasemro.com");
    } else {
      setEmail("customer@airline.com");
    }
  }, [role]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(role, email, role === 'Customer' ? 'ana' : undefined);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[100px] rounded-full"></div>
      </div>

      <div className="z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto bg-primary rounded-full flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-white">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 4-4 4-2.5-.5c-.3 0-.6.2-.7.5L1.5 17l4 1 1 4 .8-.3c.3-.1.5-.4.5-.7L7 19l4-4 4 6 1.8-.8c.4-.2.7-.6.6-1.1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight text-foreground">AeroBase MRO</h1>
        </div>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm shadow-xl shadow-black/40">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle className="text-xl">Login</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Login As:</label>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    type="button" 
                    variant={role === 'MRO Admin' ? 'default' : 'outline'} 
                    onClick={() => setRole('MRO Admin')}
                    data-testid="button-login-role-mro-admin"
                  >
                    MRO Admin
                  </Button>
                  <Button 
                    type="button" 
                    variant={role === 'Customer' ? 'default' : 'outline'} 
                    onClick={() => setRole('Customer')}
                    data-testid="button-login-role-customer"
                  >
                    Customer
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Email</label>
                <Input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  className="bg-background/50 focus-visible:ring-primary"
                  required
                  placeholder={role === 'MRO Admin' ? "admin@aerobasemro.com" : "customer@airline.com"}
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Password</label>
                <Input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  className="bg-background/50 focus-visible:ring-primary"
                  required
                  placeholder="••••••••"
                  data-testid="input-password"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full text-white font-medium hover:shadow-[0_0_15px_rgba(200,16,46,0.5)] transition-all duration-300" data-testid="button-login-submit">
                Log In
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
