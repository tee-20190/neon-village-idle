import {
  formatBalanceSimulationReport,
  runForcedUpgradeBalanceSimulation,
  runBalanceSimulation
} from "../src/sim/balanceSimulation";

const forceUpgrades = process.argv.includes("--forced-upgrades");
const result = forceUpgrades
  ? runForcedUpgradeBalanceSimulation()
  : runBalanceSimulation();

console.log(formatBalanceSimulationReport(result));
