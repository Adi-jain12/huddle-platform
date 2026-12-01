"use client";

import { useCallback } from "react";
import { useApolloClient } from "@apollo/client/react";
import {
  ACTIVITIES,
  type ActivitiesData,
  type ActivitiesVariables,
  type GraphQLActivity,
} from "@/lib/graphql/operations/activities";

export function useActivities() {
  const client = useApolloClient();

  const getActivities = useCallback(
    async (input?: ActivitiesVariables["input"]) => {
      const { data } = await client.query<
        ActivitiesData,
        ActivitiesVariables
      >({
        query: ACTIVITIES,
        variables: input ? { input } : {},
        fetchPolicy: "cache-first",
      });

      if (!data) {
        throw new Error("The server returned no activities response.");
      }

      return data.activities satisfies GraphQLActivity[];
    },
    [client],
  );

  return { getActivities };
}
