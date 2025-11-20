import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Monitor } from "lucide-react";

interface ConnectionSetupProps {
  onConnect: (config: { host: string; port: string; password: string }) => void;
}

export default function ConnectionSetup({ onConnect }: ConnectionSetupProps) {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("5000");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect({ host, port, password });
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-muted/20 p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Monitor className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-xl">Connect to Windows PC</CardTitle>
          <CardDescription>
            Enter the connection details for your Windows 11 desktop on your local network
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="host">Windows PC IP Address</Label>
              <Input
                id="host"
                type="text"
                placeholder="192.168.1.100"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                required
                data-testid="input-host"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="text"
                placeholder="8080"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                required
                data-testid="input-port"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password (Optional)</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-password"
              />
            </div>
            <div className="pt-2">
              <Button
                type="submit"
                className="w-full"
                data-testid="button-connect"
              >
                Connect to Desktop
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center pt-2">
              Make sure the remote desktop server is running on your Windows PC and both devices are connected to the same network
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
