import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Shield } from "lucide-react";

interface AdminLoginFormProps {
  onSuccess: () => void;
}

export const AdminLoginForm = ({ onSuccess }: AdminLoginFormProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('verify-admin', {
        body: { username, password }
      });

      if (error) throw error;
      
      if (data.success && data.session) {
        await supabase.auth.setSession(data.session);
        toast.success("Admin access granted");
        onSuccess();
      } else {
        toast.error("Invalid admin credentials");
      }
    } catch (error: any) {
      console.error('Admin login error:', error);
      toast.error("Failed to authenticate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-primary/30 bg-card/95 backdrop-blur">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold text-foreground">
          Admin Access
        </CardTitle>
        <CardDescription>
          Secure administrator portal
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="bg-background"
              autoComplete="username"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-background"
              autoComplete="current-password"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full font-semibold bg-primary hover:bg-primary/90" 
            disabled={loading}
          >
            {loading ? "Verifying..." : "Access Dashboard"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};