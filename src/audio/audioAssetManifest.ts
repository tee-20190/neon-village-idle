export type AudioCategory = "music" | "ambient" | "sfx";

export interface AudioAssetDefinition {
  readonly id: string;
  readonly category: AudioCategory;
  readonly path: string;
  readonly loop: boolean;
  readonly baseVolumeDb: number;
  readonly duckMusicDb?: number;
}

export const AUDIO_ASSET_MANIFEST: Readonly<Record<string, AudioAssetDefinition>> = {
  ambient_loop_beacon_slow_sweep: {
    id: "ambient_loop_beacon_slow_sweep",
    category: "ambient",
    path: "/audio/loops/ambient_loop_beacon_slow_sweep.ogg",
    loop: true,
    baseVolumeDb: -10
  },
  ambient_loop_major_expedition_homecoming_flags: {
    id: "ambient_loop_major_expedition_homecoming_flags",
    category: "ambient",
    path: "/audio/loops/ambient_loop_major_expedition_homecoming_flags.ogg",
    loop: true,
    baseVolumeDb: -10
  },
  ambient_loop_gate_route_ready_flicker: {
    id: "ambient_loop_gate_route_ready_flicker",
    category: "ambient",
    path: "/audio/loops/ambient_loop_gate_route_ready_flicker.ogg",
    loop: true,
    baseVolumeDb: -8
  },
  music_hub_rainline_base: {
    id: "music_hub_rainline_base",
    category: "music",
    path: "/audio/music/music_hub_rainline_base.ogg",
    loop: true,
    baseVolumeDb: -8
  },
  music_gate_route_planning: {
    id: "music_gate_route_planning",
    category: "music",
    path: "/audio/music/music_gate_route_planning.ogg",
    loop: true,
    baseVolumeDb: -8
  },
  music_watershed_atlas_reveal: {
    id: "music_watershed_atlas_reveal",
    category: "music",
    path: "/audio/music/music_watershed_atlas_reveal.ogg",
    loop: false,
    baseVolumeDb: -6
  },
  sfx_project_complete: {
    id: "sfx_project_complete",
    category: "sfx",
    path: "/audio/stings/sfx_project_complete.ogg",
    loop: false,
    baseVolumeDb: -4,
    duckMusicDb: 3
  },
  sfx_route_unlock: {
    id: "sfx_route_unlock",
    category: "sfx",
    path: "/audio/stings/sfx_route_unlock.ogg",
    loop: false,
    baseVolumeDb: -4,
    duckMusicDb: 3
  },
  sfx_seal_purchase: {
    id: "sfx_seal_purchase",
    category: "sfx",
    path: "/audio/stings/sfx_seal_purchase.ogg",
    loop: false,
    baseVolumeDb: -5,
    duckMusicDb: 2
  },
  sfx_primer_purchase: {
    id: "sfx_primer_purchase",
    category: "sfx",
    path: "/audio/stings/sfx_primer_purchase.ogg",
    loop: false,
    baseVolumeDb: -5,
    duckMusicDb: 2
  },
  sfx_expedition_depart: {
    id: "sfx_expedition_depart",
    category: "sfx",
    path: "/audio/stings/sfx_expedition_depart.ogg",
    loop: false,
    baseVolumeDb: -4,
    duckMusicDb: 4
  },
  sfx_expedition_return: {
    id: "sfx_expedition_return",
    category: "sfx",
    path: "/audio/stings/sfx_expedition_return.ogg",
    loop: false,
    baseVolumeDb: -4,
    duckMusicDb: 4
  },
  sfx_watershed_ceremony: {
    id: "sfx_watershed_ceremony",
    category: "sfx",
    path: "/audio/stings/sfx_watershed_ceremony.ogg",
    loop: false,
    baseVolumeDb: -3,
    duckMusicDb: 6
  },
  sfx_major_expedition_launch: {
    id: "sfx_major_expedition_launch",
    category: "sfx",
    path: "/audio/stings/sfx_major_expedition_launch.ogg",
    loop: false,
    baseVolumeDb: -3,
    duckMusicDb: 6
  }
};
