import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConnectForm } from "./connect-form";
import { useConnections, useDisconnect, type ConnectionResponse, type Provider } from "./api";
import { toast } from "sonner";
import { GithubIcon, Unlink, Loader2, Cloud, GitBranch } from "lucide-react";

function ProviderIcon({ provider }: { provider: Provider }) {
  if (provider === "GITHUB") return <GithubIcon className="h-5 w-5 mt-1" />;
  if (provider === "BITBUCKET") return <GitBranch className="h-5 w-5 mt-1" />;
  return <Cloud className="h-5 w-5 mt-1" />;
}

function providerLabel(provider: Provider): string {
  if (provider === "GITHUB") return "GitHub";
  if (provider === "AZURE_DEVOPS") return "Azure DevOps";
  if (provider === "BITBUCKET") return "Bitbucket";
  return provider;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ConnectionsPage() {
  const { data: connections, isLoading } = useConnections();
  const disconnect = useDisconnect();

  function handleDisconnect(provider: Provider) {
    disconnect.mutate(provider, {
      onSuccess: () => toast.success(`${providerLabel(provider)} disconnected successfully`),
      onError: (err) =>
        toast.error(err instanceof Error ? err.message : "Failed to disconnect"),
    });
  }

  const hasConnections = connections && connections.length > 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Connections</h2>
        <p className="text-muted-foreground">
          Manage your version control system connections.
        </p>
      </div>

      <ConnectForm />

      {hasConnections && (
        <Card>
          <CardHeader>
            <CardTitle>Your Connections</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              connections.map((conn) => (
                <ConnectionRow
                  key={conn.id}
                  connection={conn}
                  onDisconnect={() => handleDisconnect(conn.provider)}
                  isDisconnecting={disconnect.isPending}
                />
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ConnectionRow({
  connection,
  onDisconnect,
  isDisconnecting,
}: {
  connection: ConnectionResponse;
  onDisconnect: () => void;
  isDisconnecting: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-4">
      <div className="flex items-start gap-3">
        <ProviderIcon provider={connection.provider} />
        <div>
          <p className="font-medium">{providerLabel(connection.provider)}</p>
          <p className="text-sm text-muted-foreground">
            {connection.provider === "GITHUB" ? "@" : ""}
            {connection.providerUsername}
          </p>
          <p className="text-xs text-muted-foreground">
            Connected {formatDate(connection.connectedAt)}
          </p>
        </div>
      </div>
      <Button
        variant="destructive"
        size="sm"
        onClick={onDisconnect}
        disabled={isDisconnecting}
      >
        {isDisconnecting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Unlink className="h-4 w-4 mr-2" />
            Disconnect
          </>
        )}
      </Button>
    </div>
  );
}
