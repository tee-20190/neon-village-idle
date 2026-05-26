import {
  formatWtaBalanceProofReport,
  runWtaBalanceProof
} from "../src/reimagined/sim/balanceProof";

const report = runWtaBalanceProof();
console.log(formatWtaBalanceProofReport(report));

if (!report.passed) {
  process.exitCode = 1;
}
