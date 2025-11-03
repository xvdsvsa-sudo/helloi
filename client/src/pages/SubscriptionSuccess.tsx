import { useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useLocation } from 'wouter';

export default function SubscriptionSuccess() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocation('/subscription');
    }, 5000);

    return () => clearTimeout(timer);
  }, [setLocation]);

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl">Subscription Successful!</CardTitle>
            <CardDescription>
              Your subscription has been activated successfully
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-muted-foreground">
              Thank you for subscribing! You now have access to all premium features.
            </p>
            <Button 
              className="w-full" 
              onClick={() => setLocation('/subscription')}
            >
              View Subscription Details
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Redirecting in 5 seconds...
            </p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
