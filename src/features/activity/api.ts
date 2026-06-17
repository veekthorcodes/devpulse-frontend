import { useQuery } from "@tanstack/react-query";
import { get } from "@/api/client";

export interface CommitActivityResponse {
  githubUsername: string;
  activity: Record<string, number>;
}

export interface AzureActivityResponse {
  email: string;
  organization: string;
  project: string;
  activity: Record<string, number>;
}

export function useCommitActivity(year: number, enabled = true) {
  return useQuery({
    queryKey: ["commitActivity", year],
    queryFn: () =>
      get<CommitActivityResponse>(`/connections/github/activity?year=${year}`),
    enabled,
  });
}

export function useAzureActivity(year: number, enabled = true) {
  return useQuery({
    queryKey: ["azureActivity", year],
    queryFn: () =>
      get<AzureActivityResponse>(`/connections/azure/activity?year=${year}`),
    enabled,
  });
}

export interface BitbucketActivityResponse {
  username: string;
  workspace: string;
  activity: Record<string, number>;
}

export function useBitbucketActivity(year: number, enabled = true) {
  return useQuery({
    queryKey: ["bitbucketActivity", year],
    queryFn: () =>
      get<BitbucketActivityResponse>(
        `/connections/bitbucket/activity?year=${year}`
      ),
    enabled,
  });
}
