import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import lab01_basicMessage from "./lab-01/basic-message.ts";
import lab01_conversationHistory from "./lab-01/conversation-history.ts";
import lab01_structuredOutput from "./lab-01/structured-output.ts";
import lab01_streamingOutput from "./lab-01/streaming.ts";
import lab02_toolUse from "./lab-02/tool-use.ts";
import lab03_promptCaching from "./lab-03/prompt-caching.ts";
import lab03_messageBatches from "./lab-03/message-batches.ts";
import lab05_basicAgent from "./lab-05/basic-agent.ts";

type Experiment = {
  id: string;
  title: string;
  run: () => Promise<void>;
};

type Lab = {
  id: number;
  title: string;
  experiments: Experiment[];
};

const labs: Lab[] = [
  {
    id: 1,
    title: "Lab 01",
    experiments: [
      { id: "1", title: "Basic Message", run: lab01_basicMessage },
      {
        id: "2",
        title: "Conversation History",
        run: lab01_conversationHistory,
      },
      {
        id: "3",
        title: "Structured Output A",
        run: lab01_structuredOutput.structuredOutputA,
      },
      {
        id: "4",
        title: "Structured Output B",
        run: lab01_structuredOutput.structuredOutputB,
      },
      {
        id: "5",
        title: "Structured Output C",
        run: lab01_structuredOutput.structuredOutputC,
      },
      { id: "6", title: "Streaming Output", run: lab01_streamingOutput },
    ],
  },
  {
    id: 2,
    title: "Lab 02",
    experiments: [{ id: "1", title: "Tool Use", run: lab02_toolUse }],
  },
  {
    id: 3,
    title: "Lab 03",
    experiments: [
      { id: "1", title: "Prompt Caching", run: lab03_promptCaching },
      { id: "2", title: "Message Batches", run: lab03_messageBatches },
    ],
  },
  {
    id: 5,
    title: "Lab 05",
    experiments: [{ id: "1", title: "Basic Agent", run: lab05_basicAgent }],
  },
];

const promptSelection = async (
  rl: readline.Interface,
  title: string,
  options: { id: string; label: string }[],
) => {
  while (true) {
    const menu = options
      .map((option) => `  ${option.id}. ${option.label}`)
      .join("\n");
    const answer = (
      await rl.question(`${title}\n${menu}\nSelect an option: `)
    ).trim();

    const selected = options.find((option) => option.id === answer);
    if (selected) {
      return selected.id;
    }

    console.log("Invalid option. Try again.\n");
  }
};

const main = async () => {
  const rl = readline.createInterface({ input, output });

  try {
    console.log("Starting the application...\n");

    const selectedLabId = await promptSelection(
      rl,
      "Choose a lab:",
      labs.map((lab) => ({ id: String(lab.id), label: lab.title })),
    );

    const selectedLab = labs.find((lab) => String(lab.id) === selectedLabId);
    if (!selectedLab) {
      throw new Error("Selected lab was not found.");
    }

    if (selectedLab.experiments.length === 0) {
      console.log(`No experiments available for ${selectedLab.title}.`);
      return;
    }

    const selectedExperimentId = await promptSelection(
      rl,
      `\nChoose an experiment from ${selectedLab.title}:`,
      selectedLab.experiments.map((experiment) => ({
        id: experiment.id,
        label: experiment.title,
      })),
    );

    const selectedExperiment = selectedLab.experiments.find(
      (experiment) => experiment.id === selectedExperimentId,
    );

    if (!selectedExperiment) {
      throw new Error("Selected experiment was not found.");
    }

    console.log(
      `\nRunning: ${selectedLab.title} - ${selectedExperiment.title}\n`,
    );
    await selectedExperiment.run();
    console.log("\nExecution completed successfully.");
  } finally {
    rl.close();
  }
};

void main();
