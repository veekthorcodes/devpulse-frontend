import { useState } from "react";
import {
  Card,
  CardAction,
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
import { ActivityHeatmap } from "./activity-heatmap";
import { useCommitActivity, useAzureActivity, useBitbucketActivity } from "./api";
import { useHasGitHubConnection, useHasAzureConnection, useHasBitbucketConnection } from "../connections/api";

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - i);

export function ActivityPage() {
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const hasGitHub = useHasGitHubConnection();
  const hasAzure = useHasAzureConnection();
  const hasBitbucket = useHasBitbucketConnection();
  const githubActivity = useCommitActivity(selectedYear);
  const azureActivity = useAzureActivity(selectedYear);
  const bitbucketActivity = useBitbucketActivity(selectedYear);

  const noConnections = !hasGitHub && !hasAzure && !hasBitbucket;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Activity</h2>
          <p className="text-muted-foreground">
            View commit activity across your connected providers.
          </p>
        </div>

        <Select
          value={String(selectedYear)}
          onValueChange={(v) => setSelectedYear(Number(v))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {YEARS.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {noConnections && (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              No providers connected. Go to Connections to add one.
            </p>
          </CardContent>
        </Card>
      )}

      {hasGitHub && (
        <Card>
          <CardHeader>
            <CardTitle>GitHub Activity</CardTitle>
            <CardDescription>
              Your GitHub contribution heatmap.
            </CardDescription>
            {githubActivity.data && (
              <CardAction>
                <div className="text-right text-sm text-muted-foreground">
                  <p>@{githubActivity.data.githubUsername}</p>
                  <p className="font-medium text-foreground">
                    {Object.values(githubActivity.data.activity).reduce((a, b) => a + b, 0)} contributions
                  </p>
                </div>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {githubActivity.isLoading && (
              <p className="text-sm text-muted-foreground">
                Fetching activity from GitHub...
              </p>
            )}

            {githubActivity.isError && (
              <p className="text-sm text-destructive">
                {githubActivity.error instanceof Error
                  ? githubActivity.error.message
                  : "Failed to load GitHub activity"}
              </p>
            )}

            {githubActivity.data && (
              <ActivityHeatmap activity={githubActivity.data.activity} year={selectedYear} />
            )}
          </CardContent>
        </Card>
      )}

      {hasAzure && (
        <Card>
          <CardHeader>
            <CardTitle>Azure DevOps Activity</CardTitle>
            <CardDescription>
              Your Azure DevOps commit heatmap.
            </CardDescription>
            {azureActivity.data && (
              <CardAction>
                <div className="text-right text-sm text-muted-foreground">
                  <p>
                    {azureActivity.data.email}
                    {azureActivity.data.organization && (
                      <> &middot; {azureActivity.data.organization}</>
                    )}
                    {azureActivity.data.project && (
                      <> / {azureActivity.data.project}</>
                    )}
                  </p>
                  <p className="font-medium text-foreground">
                    {Object.values(azureActivity.data.activity).reduce((a, b) => a + b, 0)} contributions
                  </p>
                </div>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {azureActivity.isLoading && (
              <p className="text-sm text-muted-foreground">
                Fetching activity from Azure DevOps...
              </p>
            )}

            {azureActivity.isError && (
              <p className="text-sm text-destructive">
                {azureActivity.error instanceof Error
                  ? azureActivity.error.message
                  : "Failed to load Azure DevOps activity"}
              </p>
            )}

            {azureActivity.data && (
              <ActivityHeatmap activity={azureActivity.data.activity} year={selectedYear} />
            )}
          </CardContent>
        </Card>
      )}

      {hasBitbucket && (
        <Card>
          <CardHeader>
            <CardTitle>Bitbucket Activity</CardTitle>
            <CardDescription>
              Your Bitbucket commit heatmap.
            </CardDescription>
            {bitbucketActivity.data && (
              <CardAction>
                <div className="text-right text-sm text-muted-foreground">
                  <p>
                    {bitbucketActivity.data.username}
                    {bitbucketActivity.data.workspace && (
                      <> &middot; {bitbucketActivity.data.workspace}</>
                    )}
                  </p>
                  <p className="font-medium text-foreground">
                    {Object.values(bitbucketActivity.data.activity).reduce((a, b) => a + b, 0)} contributions
                  </p>
                </div>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {bitbucketActivity.isLoading && (
              <p className="text-sm text-muted-foreground">
                Fetching activity from Bitbucket...
              </p>
            )}

            {bitbucketActivity.isError && (
              <p className="text-sm text-destructive">
                {bitbucketActivity.error instanceof Error
                  ? bitbucketActivity.error.message
                  : "Failed to load Bitbucket activity"}
              </p>
            )}

            {bitbucketActivity.data && (
              <ActivityHeatmap activity={bitbucketActivity.data.activity} year={selectedYear} />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
