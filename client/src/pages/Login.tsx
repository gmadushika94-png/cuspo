import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Login({ onLogin }: { onLogin: (customer: string) => void }) {
  const [email, setEmail] = useState("admin@jal.mro");
  const [password, setPassword] = useState("demo123");
  const [customer, setCustomer] = useState("ANA");
  const [loginType, setLoginType] = useState("admin");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(loginType === "customer" ? customer : "JAL");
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
          <div className="w-20 h-20 mx-auto bg-white rounded-full flex items-center justify-center mb-4 shadow-lg shadow-primary/20 p-2 overflow-hidden">
             <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JAL_logo.svg/200px-JAL_logo.svg.png" alt="Japan Airlines" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight text-foreground">JAL MRO Portal</h1>
          <p className="text-muted-foreground text-lg">Serving Asia Pacific Airlines</p>
          <div className="inline-block mt-2 px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-medium tracking-widest uppercase">
            MRO Japan
          </div>
        </div>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm shadow-xl shadow-black/40">
          <form onSubmit={handleSubmit}>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Sign In</CardTitle>
              <CardDescription>Access maintenance operations</CardDescription>
              <div className="pt-4">
                <Tabs value={loginType} onValueChange={setLoginType} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="admin">MRO Admin</TabsTrigger>
                    <TabsTrigger value="customer">Customer Login</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {loginType === "customer" && (
                <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
                  <label className="text-sm font-medium text-foreground">Customer Organization</label>
                  <Select value={customer} onValueChange={setCustomer}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue placeholder="Select Airline" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ANA">ANA</SelectItem>
                      <SelectItem value="JAL Cargo">JAL Cargo</SelectItem>
                      <SelectItem value="ZIPAIR">ZIPAIR</SelectItem>
                      <SelectItem value="Skymark">Skymark</SelectItem>
                      <SelectItem value="Air Do">Air Do</SelectItem>
                      <SelectItem value="Peach">Peach</SelectItem>
                      <SelectItem value="STARLUX">STARLUX</SelectItem>
                      <SelectItem value="HK Express">HK Express</SelectItem>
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
                Log In
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div className="text-center text-xs text-muted-foreground mt-8 opacity-70">
          <p>JAL Engineering & MRO Japan | Naha Airport Base</p>
        </div>
      </div>
    </div>
  );
}
