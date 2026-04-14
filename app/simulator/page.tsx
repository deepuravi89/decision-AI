import { scenarioRepository } from "@/lib/data/scenario-repository";
import { SimulatorShell } from "@/components/simulator-shell";

export default function SimulatorPage() {
  const presets = scenarioRepository.listPresets();
  const defaultPair = scenarioRepository.getDefaultPair();

  return <SimulatorShell presets={presets} defaultPair={defaultPair} />;
}
