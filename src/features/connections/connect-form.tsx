import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useConnectGitHub,
  useConnectAzure,
  useConnectBitbucket,
  useHasGitHubConnection,
  useHasAzureConnection,
  useHasBitbucketConnection,
  type Provider,
} from "./api";
import { toast } from "sonner";

const githubSchema = z.object({
  accessToken: z.string().min(1, "Personal Access Token is required"),
});

const azureSchema = z.object({
  accessToken: z.string().min(1, "Personal Access Token is required"),
  organization: z.string().min(1, "Organization is required"),
  project: z.string().optional(),
  allProjects: z.boolean().optional(),
});

const bitbucketSchema = z.object({
  email: z.string().email("Valid email is required"),
  apiToken: z.string().min(1, "API Token is required"),
  workspace: z.string().min(1, "Workspace is required"),
});

type GitHubFormValues = z.infer<typeof githubSchema>;
type AzureFormValues = z.infer<typeof azureSchema>;
type BitbucketFormValues = z.infer<typeof bitbucketSchema>;

export function ConnectForm() {
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const connectGitHub = useConnectGitHub();
  const connectAzure = useConnectAzure();
  const connectBitbucket = useConnectBitbucket();
  const hasGitHub = useHasGitHubConnection();
  const hasAzure = useHasAzureConnection();
  const hasBitbucket = useHasBitbucketConnection();

  const githubForm = useForm<GitHubFormValues>({
    resolver: zodResolver(githubSchema),
    defaultValues: { accessToken: "" },
  });

  const azureForm = useForm<AzureFormValues>({
    resolver: zodResolver(azureSchema),
    defaultValues: { accessToken: "", organization: "", project: "", allProjects: false },
  });

  const bitbucketForm = useForm<BitbucketFormValues>({
    resolver: zodResolver(bitbucketSchema),
    defaultValues: { email: "", apiToken: "", workspace: "" },
  });

  async function onGitHubSubmit(values: GitHubFormValues) {
    try {
      await connectGitHub.mutateAsync(values);
      toast.success("GitHub connected successfully");
      githubForm.reset();
      setSelectedProvider(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to connect");
    }
  }

  async function onAzureSubmit(values: AzureFormValues) {
    try {
      await connectAzure.mutateAsync({
        accessToken: values.accessToken,
        organization: values.organization,
        project: values.project || undefined,
        allProjects: values.allProjects,
      });
      toast.success("Azure DevOps connected successfully");
      azureForm.reset();
      setSelectedProvider(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to connect");
    }
  }

  async function onBitbucketSubmit(values: BitbucketFormValues) {
    try {
      await connectBitbucket.mutateAsync(values);
      toast.success("Bitbucket connected successfully");
      bitbucketForm.reset();
      setSelectedProvider(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to connect");
    }
  }

  if (hasGitHub && hasAzure && hasBitbucket) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>All Providers Connected</CardTitle>
          <CardDescription>
            Your GitHub, Azure DevOps, and Bitbucket accounts are connected. View your activity in the dashboard.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connect VCS Provider</CardTitle>
        <CardDescription>
          Connect your version control accounts using a Personal Access Token.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <Select
              value={selectedProvider ?? undefined}
              onValueChange={(value) => setSelectedProvider(value as Provider)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                {!hasGitHub && <SelectItem value="GITHUB">GitHub</SelectItem>}
                {!hasAzure && <SelectItem value="AZURE_DEVOPS">Azure DevOps</SelectItem>}
                {!hasBitbucket && <SelectItem value="BITBUCKET">Bitbucket</SelectItem>}
              </SelectContent>
            </Select>
          </div>

          {selectedProvider === "GITHUB" && (
            <form onSubmit={githubForm.handleSubmit(onGitHubSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="github-token">GitHub Personal Access Token</Label>
                <Input
                  id="github-token"
                  type="password"
                  placeholder="ghp_..."
                  {...githubForm.register("accessToken")}
                />
                {githubForm.formState.errors.accessToken && (
                  <p className="text-sm text-destructive">
                    {githubForm.formState.errors.accessToken.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Needs <strong>read:user</strong> and <strong>repo</strong> scopes.
                </p>
              </div>

              <Button type="submit" disabled={connectGitHub.isPending} className="w-full">
                {connectGitHub.isPending ? "Connecting..." : "Connect GitHub"}
              </Button>
            </form>
          )}

          {selectedProvider === "AZURE_DEVOPS" && (
            <form onSubmit={azureForm.handleSubmit(onAzureSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="azure-token">Azure DevOps Personal Access Token</Label>
                <Input
                  id="azure-token"
                  type="password"
                  placeholder="Your PAT..."
                  {...azureForm.register("accessToken")}
                />
                {azureForm.formState.errors.accessToken && (
                  <p className="text-sm text-destructive">
                    {azureForm.formState.errors.accessToken.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="azure-org">Organization</Label>
                <Input
                  id="azure-org"
                  placeholder="my-organization"
                  {...azureForm.register("organization")}
                />
                {azureForm.formState.errors.organization && (
                  <p className="text-sm text-destructive">
                    {azureForm.formState.errors.organization.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="azure-project">Project (optional)</Label>
                <Input
                  id="azure-project"
                  placeholder="my-project"
                  disabled={azureForm.watch("allProjects")}
                  {...azureForm.register("project")}
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty if using all projects.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="azure-all-projects"
                  type="checkbox"
                  className="h-4 w-4 rounded border-border"
                  {...azureForm.register("allProjects")}
                />
                <Label htmlFor="azure-all-projects" className="text-sm font-normal">
                  Include all projects in this organization
                </Label>
              </div>

              <Button type="submit" disabled={connectAzure.isPending} className="w-full">
                {connectAzure.isPending ? "Connecting..." : "Connect Azure DevOps"}
              </Button>
            </form>
          )}

          {selectedProvider === "BITBUCKET" && (
            <form onSubmit={bitbucketForm.handleSubmit(onBitbucketSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bb-email">Atlassian Account Email</Label>
                <Input
                  id="bb-email"
                  type="email"
                  placeholder="you@example.com"
                  {...bitbucketForm.register("email")}
                />
                {bitbucketForm.formState.errors.email && (
                  <p className="text-sm text-destructive">
                    {bitbucketForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bb-api-token">API Token</Label>
                <Input
                  id="bb-api-token"
                  type="password"
                  placeholder="Your API token..."
                  {...bitbucketForm.register("apiToken")}
                />
                {bitbucketForm.formState.errors.apiToken && (
                  <p className="text-sm text-destructive">
                    {bitbucketForm.formState.errors.apiToken.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Create one at Bitbucket Settings &gt; API tokens. Needs <strong>Repositories: Read</strong> and <strong>Account: Read</strong> scopes.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bb-workspace">Workspace</Label>
                <Input
                  id="bb-workspace"
                  placeholder="my-workspace"
                  {...bitbucketForm.register("workspace")}
                />
                {bitbucketForm.formState.errors.workspace && (
                  <p className="text-sm text-destructive">
                    {bitbucketForm.formState.errors.workspace.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={connectBitbucket.isPending} className="w-full">
                {connectBitbucket.isPending ? "Connecting..." : "Connect Bitbucket"}
              </Button>
            </form>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
