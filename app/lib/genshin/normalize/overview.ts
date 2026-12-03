import type { GenshinOverview } from "@/lib/genshin/schemas/account";
import {
  EXPLORATION_TYPES,
  OFFERING_OPEN_STATES,
} from "@/lib/genshin/constants/exploration";

function normalizeExplorationType(type: string) {
  return Object.hasOwn(EXPLORATION_TYPES, type)
    ? EXPLORATION_TYPES[type]
    : type;
}

function normalizeOfferingOpenState(state: string) {
  return Object.hasOwn(OFFERING_OPEN_STATES, state)
    ? OFFERING_OPEN_STATES[state]
    : state;
}

function normalizeExplorationPercentage(value: number) {
  return value / 10;
}

function normalizeWorldExploration(
  exploration: GenshinOverview["world_explorations"][number],
) {
  return {
    ...exploration,

    type: normalizeExplorationType(exploration.type),

    exploration_percentage: normalizeExplorationPercentage(
      exploration.exploration_percentage,
    ),

    offerings: exploration.offerings.map((offering) => ({
      ...offering,
      open_state: normalizeOfferingOpenState(offering.open_state),
    })),

    area_exploration_list: exploration.area_exploration_list.map((area) => ({
      ...area,
      exploration_percentage: normalizeExplorationPercentage(
        area.exploration_percentage,
      ),
    })),
  };
}

function normalizeWorldExplorationDisplay(
  display: GenshinOverview["world_exploration_display"][number],
) {
  return {
    ...display,

    group: {
      ...display.group,

      items: display.group.items.map((item) => ({
        ...item,
        exploration_percentage: normalizeExplorationPercentage(
          item.exploration_percentage,
        ),
      })),
    },
  };
}

export function normalizeOverview(overview: GenshinOverview) {
  return {
    ...overview,

    world_explorations: overview.world_explorations.map(
      normalizeWorldExploration,
    ),

    world_exploration_display: overview.world_exploration_display.map(
      normalizeWorldExplorationDisplay,
    ),
  };
}

export type NormalizedOverview = ReturnType<typeof normalizeOverview>;
