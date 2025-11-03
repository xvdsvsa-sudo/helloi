import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";
import { useLocation } from 'wouter';

export default function SubscriptionCancel() {
  const [, setLocation] = useLocation();

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <XCircle className="h-16 w-16 text-orange-500" />
            </div>
            <CardTitle className="text-2xl">Subscription Cancelled</CardTitle>
            <CardDescription>
              Your subscription purchase was cancelled
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-muted-foreground">
              No charges were made. You can try again anytime.
            </p>
            <div className="space-y-2">
              <Button 
                className="w-full" 
                onClick={() => setLocation('/subscription')}
              >
                Back to Subscription Plans
              </Button>
              <Button 
                variant="outline"
                className="w-full" 
                onClick={() => setLocation('/')}
              >
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
