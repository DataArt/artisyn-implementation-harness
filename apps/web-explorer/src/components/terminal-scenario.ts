/**
 * The shape of a simulated terminal session that `TerminalScenarios` plays. Plain types only,
 * so data modules that plain Node imports (src/agent/ tests) can use them.
 */

export type ScenarioLine =
  | { kind: 'activity'; text: string }
  | { kind: 'output'; text: string }
  | { kind: 'wait'; text: string }
  | { kind: 'input'; text: string }
  /** A shell command typed at the prompt, and its raw output lines (used by CLI walkthroughs). */
  | { kind: 'command'; text: string }
  | { kind: 'result'; text: string };

export type ScenarioStage = {
  title: string;
  explanation: string;
  lines: ScenarioLine[];
};

export type Scenario<Id extends string = string> = {
  id: Id;
  label: string;
  /** Text on the scenario's selector button; defaults to `/<id>`. */
  tab?: string;
  command: string;
  storyUrl?: string;
  storyLabel?: string;
  stages: ScenarioStage[];
};
