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
            <h1 className="text-5xl font-bold text-foreground">Public Complaint Management System</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Report public issues, track complaints, and help improve your community
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-8">
            <div className="p-6 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors">
              <Users className="h-12 w-12 text-secondary mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Citizens Portal</h2>
              <p className="text-muted-foreground mb-4">
                Report and track public complaints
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
                Public Complaint Management System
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
              <h3 className="font-semibold">Easy Reporting</h3>
              <p className="text-sm text-muted-foreground">
                Submit complaints with detailed descriptions, photos, and location data
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-secondary">2</span>
              </div>
              <h3 className="font-semibold">Location Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Automatically capture precise location of issues for quick resolution
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-success">3</span>
              </div>
              <h3 className="font-semibold">Admin Management</h3>
              <p className="text-sm text-muted-foreground">
                Efficient dashboard for authorities to review and resolve complaints
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
