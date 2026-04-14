import { defaultScenarioPair, scenarioPresets } from "@/lib/data/scenario-presets";

export const scenarioRepository = {
  listPresets() {
    return scenarioPresets;
  },
  getDefaultPair() {
    return structuredClone(defaultScenarioPair);
  },
  getPresetById(id: string) {
    const match = scenarioPresets.find((preset) => preset.id === id);
    return match ? structuredClone(match.scenarios) : null;
  }
};
