// Stats 1..5, 3 is baseline. Each point above/below baseline = ±20% of the base value.
const scale = (stat, base) => Math.round(base * (1 + (stat - 3) * 0.2));

export function deriveStats({ power, speed, technique }) {
  return {
    punchDamage: scale(power, 10),
    kickDamage: scale(power, 14), // 3rd combo hit + jump kick
    walkSpeed: scale(speed, 260),
    comboWindowMs: scale(technique, 450),
    attackRecoveryMs: scale(6 - technique, 260), // higher technique = faster recovery
  };
}
