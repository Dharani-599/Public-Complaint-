import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Shield, Users } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center ring-4 ring-primary/10">
                <AlertTriangle className="h-10 w-10 text-primary" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-foreground">Rapid Assist Hub</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real-time emergency reporting and response system connecting citizens with emergency services
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-8">
            <div className="p-6 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors">
              <Users className="h-12 w-12 text-secondary mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">For Citizens</h2>
              <p className="text-muted-foreground mb-4">
                Submit emergency reports with precise locations and real-time updates
              </p>
              <Button 
                onClick={() => navigate("/auth")}
                className="w-full font-semibold"
              >
                Get Started
              </Button>
            </div>

            <div className="p-6 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors">
              <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">For Administrators</h2>
              <p className="text-muted-foreground mb-4">
                Monitor and manage emergency reports with live map visualization
              </p>
              <Button 
                onClick={() => navigate("/admin-auth")}
                variant="outline"
                className="w-full font-semibold"
              >
                Admin Access
              </Button>
            </div>
          </div>

          <div className="pt-8 grid md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold">Report Emergency</h3>
              <p className="text-sm text-muted-foreground">
                Submit detailed emergency reports with location data
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-secondary">2</span>
              </div>
              <h3 className="font-semibold">Live Monitoring</h3>
              <p className="text-sm text-muted-foreground">
                Real-time updates and tracking on interactive maps
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-success">3</span>
              </div>
              <h3 className="font-semibold">Swift Response</h3>
              <p className="text-sm text-muted-foreground">
                Faster emergency response with precise information
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
