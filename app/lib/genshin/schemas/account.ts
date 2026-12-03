import { z } from "zod";

export const genshinAccountSchema = z.object({
  game_role_id: z.string(),
  region: z.string(),
  region_name: z.string(),
  nickname: z.string(),
  level: z.number(),
});

export const genshinStatsSchema = z.object({
  active_day_number: z.number(),
  achievement_number: z.number(),
  avatar_number: z.number(),
  full_fetter_avatar_num: z.number(),

  spiral_abyss: z.string(),

  role_combat: z.object({
    is_unlock: z.boolean(),
    max_round_id: z.number(),
    has_data: z.boolean(),
    tarot_finished_cnt: z.number(),
    difficulty_id: z.number(),
  }),

  hard_challenge: z.object({
    difficulty: z.number(),
    name: z.string(),
    has_data: z.boolean(),
    is_unlock: z.boolean(),
  }),

  way_point_number: z.number(),
  domain_number: z.number(),

  anemoculus_number: z.number(),
  geoculus_number: z.number(),
  electroculus_number: z.number(),
  dendroculus_number: z.number(),
  hydroculus_number: z.number(),
  pyroculus_number: z.number(),
  iceculus_number: z.number(),
  moonoculus_number: z.number(),

  luxurious_chest_number: z.number(),
  precious_chest_number: z.number(),
  exquisite_chest_number: z.number(),
  common_chest_number: z.number(),
  magic_chest_number: z.number(),
});

export const explorationOfferingSchema = z.object({
  name: z.string(),
  level: z.number(),
  open_state: z.string(),
  icon: z.string(),
});

export const areaExplorationSchema = z.object({
  name: z.string(),
  exploration_percentage: z.number(),
});

export const explorationBossSchema = z.object({
  name: z.string(),
  kill_num: z.number(),
});

export const tribalReputationSchema = z.object({
  id: z.number(),
  name: z.string(),
  level: z.number(),
  icon: z.string(),
  image: z.string(),
});

export const worldExplorationSchema = z.object({
  id: z.number(),
  parent_id: z.number(),
  name: z.string(),
  type: z.string(),
  world_type: z.number(),

  level: z.number(),
  exploration_percentage: z.number(),
  seven_statue_level: z.number(),

  icon: z.string(),
  cover: z.string(),
  background_image: z.string(),
  inner_icon: z.string(),

  offerings: z.array(explorationOfferingSchema),
  area_exploration_list: z.array(areaExplorationSchema),
  boss_list: z.array(explorationBossSchema),

  natan_reputation: z
    .object({
      tribal_list: z.array(tribalReputationSchema),
    })
    .nullable(),
});

export const worldExplorationDisplaySchema = z.object({
  exploration_id: z.number(),
  group: z.object({
    items: z.array(
      z.object({
        area_ids: z.array(z.number()),
        exploration_percentage: z.number(),
      }),
    ),
  }),
});

export const genshinHomeSchema = z.object({
  level: z.number(),
  visit_num: z.number(),
  comfort_num: z.number(),
  item_num: z.number(),

  name: z.string(),
  icon: z.string(),
  comfort_level_name: z.string(),
  comfort_level_icon: z.string(),
});

export const genshinOverviewSchema = z.object({
  role: z.object({
    game_head_icon: z.string(),
  }),

  stats: genshinStatsSchema,

  world_explorations: z.array(worldExplorationSchema),
  world_exploration_display: z.array(worldExplorationDisplaySchema),

  homes: z.array(genshinHomeSchema),
});

export type GenshinAccount = z.infer<typeof genshinAccountSchema>;

export type GenshinOverview = z.infer<typeof genshinOverviewSchema>;
