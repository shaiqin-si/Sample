/** The 11 missions of Class 8 AI Chapter 1 (AI Project Lifecycle), in the order of the sample. Text comes from the sample;
 *  "Bit" is now BRIX. On the Lifecycle Ring map each mission sits on its lifecycle stage (`stage`: 0 = basics, 1-6 = the six stages, 7 = exam). */
import { Brain, Database, Eraser, Gauge, RefreshCcw, Rocket, ScatterChart, Target, Trophy, WashingMachine, Wrench } from "lucide-react";
import { M1_STEPS } from "./m1/steps";
import { M2_STEPS } from "./m2/steps";
import { M3_STEPS } from "./m3/steps";
import { M4_STEPS } from "./m4/steps";
import { M5_STEPS } from "./m5/steps";
import { M6_STEPS } from "./m6/steps";
import { M7_STEPS } from "./m7/steps";
import { M8_STEPS } from "./m8/steps";
import { M9_STEPS } from "./m9/steps";
import { M10_STEPS } from "./m10/steps";
import { M11_STEPS } from "./m11/steps";
import type { Mission } from "./types";

/** The six stages of the lifecycle (from the sample's Mission 2), plus the basics before them and the exam after. */
export const STAGES = [
  { k: 0, short: "AI basics", name: "AI basics", color: "#64748b" },
  { k: 1, short: "Define", name: "Define the Problem", color: "#e8870e" },
  { k: 2, short: "Data", name: "Data Collection & Preparation", color: "#22a06b" },
  { k: 3, short: "Train", name: "Model Development & Training", color: "#3b6fd8" },
  { k: 4, short: "Test & refine", name: "Model Evaluation & Refinement", color: "#7c5cdb" },
  { k: 5, short: "Deploy", name: "Model Deployment", color: "#e0525e" },
  { k: 6, short: "Monitor", name: "Monitoring & Maintenance", color: "#0f9f9f" },
  { k: 7, short: "Exam", name: "Exam Challenge", color: "#c98a06" },
] as const;

export const MISSIONS: (Mission & { stage: number })[] = [
  {
    id: "m1", num: 1, stage: 0, title: "What AI Does", sub: "What AI is, how it thinks, where we see it", Icon: Brain, color: STAGES[0].color,
    done: "AI is human-made intelligence: it <b>analyses data</b>, <b>finds patterns</b>, <b>learns</b> and <b>predicts</b>, and it is only as smart as its <b>data</b>.",
    notes: [
      "<b>Artificial Intelligence (AI)</b> is human-made intelligence. It lets machines do work that normally needs human intelligence: analysing data, finding patterns, predicting trends, solving problems and making decisions.",
      "AI copies how humans think. It can <b>analyse data</b> (study huge data quickly), <b>recognise patterns</b> (trends, similarities, repeated behaviour), <b>learn from experience</b> (improve with new data, like practice) and <b>make predictions or decisions</b> (from past data and probabilities).",
      "AI systems <b>learn, adapt and improve</b> over time. The more they learn, the better they perform.",
      "<b>AI at work:</b> Healthcare (reading scans and reports), At home (smart speakers, thermostats that learn the temperature you like), Getting around (self-driving cars, navigation apps), Smartphones (voice assistants, photo apps that group the same person), Personalised apps (suggested videos and products).",
      "<b>How does AI learn?</b> From <b>data</b>. AI models analyse huge datasets and find patterns. Voice assistants, translators and recommendation systems seem to know everything because they learn from massive data and keep training.",
      "AI works correctly only when its data is <b>accurate and reliable</b>. Too little, wrong or unrelated data makes AI give wrong answers.",
    ],
    steps: M1_STEPS,
  },
  {
    id: "m2", num: 2, stage: 0, title: "The AI Project", sub: "What an AI project is and its six-stage lifecycle", Icon: RefreshCcw, color: STAGES[0].color,
    done: "An <b>AI project</b> solves a real problem by learning from past data, step by step, through a <b>six-stage lifecycle</b> that repeats.",
    notes: [
      "An <b>AI project</b> is a step-by-step process of developing a smart system that solves a <b>real-world problem</b> by <b>learning from past data</b>. Creating AI is not magic: it is a defined process.",
      "Like a science fair project, an AI project has a <b>clear, specific goal</b>, for example: recommend songs or products, or <b>identify spam emails</b>.",
      "The AI system is first <b>trained on past data</b>, then it <b>finds patterns</b>, and then it <b>makes predictions or decisions</b>.",
      "The whole process of building, testing and improving the system step by step is called the <b>AI project lifecycle</b>.",
      "The 6 stages: <b>1 Define the problem</b> (identify goals), <b>2 Data collection and preparation</b> (collect and clean data), <b>3 Model development and training</b> (build and train), <b>4 Model evaluation and refinement</b> (test and assess), <b>5 Model deployment</b> (deploy in the real world), <b>6 Monitoring and maintenance</b> (track performance).",
      "The lifecycle is <b>iterative</b>: it goes round again and again, so the AI keeps getting better.",
    ],
    steps: M2_STEPS,
  },
  {
    id: "m3", num: 3, stage: 1, title: "AI or Automation", sub: "Stage 1: define the problem. Is AI really needed?", Icon: WashingMachine, color: STAGES[1].color,
    done: "<b>Define the problem first</b>: if fixed rules are enough, use <b>automation</b>; use <b>AI</b> only when the system must learn, adapt and decide.",
    notes: [
      "Stage 1, <b>Define the problem</b>, is the first and most important stage: decide the goal, how the system should work, and whether <b>AI is really needed</b>. Sometimes simple automation is enough.",
      "<b>Automation</b> follows fixed rules set up ahead of time. It does not learn, adapt or decide. An automatic car wash runs the same steps for every car: car enters the bay, a sensor finds its position, the conveyor moves it, water sprays for a fixed time, soap for a fixed time, brushes turn at a set speed, rinse, dryer, stop.",
      "An <b>AI-based car wash</b> uses cameras to <b>detect</b> car size, dirt level and type of dirt, then <b>decides</b> the water spray time, soap and brush speed for each car.",
      "<b>Traffic signals:</b> changing every 30 seconds no matter how many cars = automation. Adjusting green time to traffic density = AI.",
      "<b>Irrigation:</b> a timer that waters plants at 7 AM every day, whatever the weather = automation. Watering based on soil moisture and weather, using predictive analytics = AI.",
      "Identifying a problem or goal that <b>really needs AI</b> is an essential task when developing an AI project.",
    ],
    steps: M3_STEPS,
  },
  {
    id: "m4", num: 4, stage: 2, title: "Collect Data", sub: "Stage 2: where data comes from and what to collect", Icon: Database, color: STAGES[2].color,
    done: "<b>Data collection</b> means gathering <b>relevant</b> data from sensors, surveys, websites and records, including the <b>answer</b> we want to predict.",
    notes: [
      "Stage 2 is <b>Data collection and preparation</b>. AI models mainly learn from <b>past data</b>, so the quality of data is a crucial factor in how well they work.",
      "<b>Sensors</b> are devices that measure physical changes in the environment and turn them into a measurable <b>electrical signal</b>. A temperature sensor measures heat; a light sensor measures light intensity.",
      "Other sources of data: <b>Surveys</b> (asking people questions and collecting their answers), <b>Websites</b> (articles, social media, online pages) and <b>Historical records</b> (past data in files, reports and registers).",
      "To predict whether a student will score above 75%, we collect from past students: <b>attendance</b> (do regular attendees score better?), <b>study hours</b> (does studying more help?), <b>previous test marks</b>, <b>participation in class</b> (Yes/No) and the <b>final result</b> (Above or Below 75%), which is the answer we want to predict.",
      "Collect only <b>relevant</b> data. A favourite colour or shoe size does not help predict exam marks.",
      "Gathering the right data from the right sources is called <b>data collection</b>.",
    ],
    steps: M4_STEPS,
  },
  {
    id: "m5", num: 5, stage: 2, title: "Clean the Data", sub: "Stage 2: data preparation and labelling", Icon: Eraser, color: STAGES[2].color,
    done: "<b>Clean, format and label</b> data before training, because <b>garbage in gives garbage out</b>.",
    notes: [
      "The data we collect is usually <b>raw and unorganised</b>. We must clean and organise it before using it to train an AI model. AI needs a <b>large amount</b> of good data.",
      "Problems in raw data: <b>Missing values</b> (not recorded, empty or unavailable), <b>Duplicate entries</b> (repeated more than once), <b>Incorrect information</b> (wrong or impossible values) and <b>Irrelevant data</b> (not related or useful to the problem).",
      "<b>Data cleaning:</b> remove errors or irrelevant data, fill missing values, remove duplicate data.",
      "<b>Data formatting:</b> convert text into numbers (if required) and arrange the data neatly in a spreadsheet.",
      "<b>Data labelling:</b> assign each row its correct category, for example Spam / Not Spam, Pass / Fail, or Above 75% / Below 75%.",
      "<b>Garbage In, Garbage Out:</b> if the data is bad, the AI will be bad, just like a cake made with the wrong ingredients or a recipe full of mistakes.",
    ],
    steps: M5_STEPS,
  },
  {
    id: "m6", num: 6, stage: 3, title: "Train the Model", sub: "Stage 3: model development and training", Icon: ScatterChart, color: STAGES[3].color,
    done: "<b>Training</b> means the model studies past data and finds the <b>pattern</b> that links the clues to the answer.",
    notes: [
      "Stage 3 is <b>Model development and training</b>. Model development means creating an AI model that solves the problem defined in Stage 1.",
      "An <b>AI model</b> works like the <b>brain</b> of the system. It learns from data and uses that learning to make <b>predictions</b>.",
      "Think of a classroom: <b>you</b> are the teacher, the <b>AI model</b> is your student and the <b>data</b> is the textbook. You teach by showing examples; over time the model learns the patterns and answers new questions on its own.",
      "This learning process is called <b>model training</b>. Our model learned from past students' attendance, study hours, test marks and participation in class.",
      "Training finds relationships, like <b>connecting the dots</b>: students with <b>80% or more attendance</b> who studied <b>2 hours or more</b> scored above 75%. Students who studied less than 2 hours did not cross 75%.",
    ],
    steps: M6_STEPS,
  },
  {
    id: "m7", num: 7, stage: 4, title: "Test the Model", sub: "Stage 4: testing on new data and accuracy", Icon: Target, color: STAGES[4].color,
    done: "Test the model on <b>new, unseen data</b> and measure its <b>accuracy</b>: correct predictions ÷ total × 100.",
    notes: [
      "Stage 4 is <b>Model evaluation and refinement</b>. After training, the model is <b>tested</b> with new data to check how well it works.",
      "A <b>test dataset</b> is data that was <b>not used during training</b>. It shows how the model performs on new, unseen data. Testing on the training data is not fair: the model has already seen those answers.",
      "<b>Accuracy</b> shows how many predictions are correct. <b>Accuracy = correct predictions ÷ total predictions × 100.</b>",
      "Examples: a friend learns birds from a book of 10 pictures, then gets 4 of 5 new pictures right = <b>80%</b>. New students A and B (the book's Students 4 and 5) both predicted right (2 of 2) = <b>100%</b>. 7 of 10 right = <b>70%</b>. 8 of 10 spam emails right = <b>80%</b>.",
      "If a model gets only 2 of 10 right, its accuracy is <b>20%</b>, and <b>model refinement</b> is required.",
      "The accuracy of predictions depends a lot on the <b>quality of the data</b> used to train the model.",
    ],
    steps: M7_STEPS,
  },
  {
    id: "m8", num: 8, stage: 4, title: "Refine the Model", sub: "Stage 4: improve the model until it performs well", Icon: Wrench, color: STAGES[4].color,
    done: "<b>Refinement</b> improves a weak model by <b>adding data</b>, <b>removing wrong data</b>, <b>changing settings</b> and <b>training again</b>, until it performs well.",
    notes: [
      "<b>Model refinement</b> means improving the model when it does not give satisfactory results, for example when its accuracy is too low.",
      "Ways to refine a model: <b>adding more data</b>, <b>removing incorrect data</b>, <b>changing model settings</b> and <b>training the model again</b>.",
      "This process <b>continues until the model performs well</b>: change something, train again, test again, and repeat.",
      "Model v1 (70%) learned from only 10 students and used only 2 clues. We added the 2023–24 records, removed 2 impossible rows, switched on all 4 clues and trained again. Model v2 scored <b>90%</b>.",
      "Model v2's rule: <b>attendance 80% or more</b>, <b>study 2 hours or more</b>, <b>test marks 70 or more</b> and <b>takes part in class</b> = Above 75%. Otherwise = Below 75%.",
      "An AI model improves because <b>new data is added</b> and it is trained again, not because it has feelings or thinks like a human.",
    ],
    steps: M8_STEPS,
  },
  {
    id: "m9", num: 9, stage: 5, title: "Deploy the Model", sub: "Stage 5: put the model to work in the real world", Icon: Rocket, color: STAGES[5].color,
    done: "<b>Deployment</b> puts a tested model to work: real <b>input</b> goes in, a <b>prediction</b> comes out, and it <b>helps people</b>.",
    notes: [
      "Stage 5 is <b>Model deployment</b>. After the model is trained, tested and refined, it is put into <b>real-world use</b>. It is like graduation day for the AI: it has learned, passed its tests, and now it gets a job!",
      "A deployed model <b>takes input data</b> (for example images, signals or voice), <b>makes a prediction</b>, and <b>helps users</b> in the real situation.",
      "Our score predictor was added to the <b>school software</b>. A teacher enters a student's details (attendance, study hours, test marks, participation) and the system predicts who will score above 75%, so teachers can help early.",
      "Real-life deployments: <b>spam detection</b> in email apps, <b>recommendation systems</b> in shopping apps, <b>voice assistants</b>, and <b>face unlock</b> in smartphones.",
      "Spam emails often contain <b>suspicious links</b> and words. A spam detector checks the words and links in every new email.",
    ],
    steps: M9_STEPS,
  },
  {
    id: "m10", num: 10, stage: 6, title: "Watch and Update", sub: "Stage 6: monitoring and maintenance", Icon: Gauge, color: STAGES[6].color,
    done: "<b>Monitoring</b> keeps checking a deployed model; <b>maintenance</b> updates it with new data and retraining so it stays accurate and efficient.",
    notes: [
      "Stage 6 is <b>Monitoring and maintenance</b>. It starts after the model is deployed and in use in the real world.",
      "<b>Monitoring</b> is the continuous checking of a deployed model's performance. It asks: <b>Is the system working correctly? Is the model giving correct predictions? Has the accuracy stayed the same or decreased?</b>",
      "<b>Maintenance</b> means updating the model to keep it accurate and efficient over time.",
      "After months or years, accuracy can drop because the <b>study pattern</b> changes, the <b>exam pattern</b> changes, or <b>new types of questions</b> are introduced. Our model fell from 90% to 55%.",
      "A model can be updated by <b>adding new data</b>, <b>retraining the model</b>, <b>fixing the errors</b> and <b>improving performance</b>. After the update, ours was back to 90%.",
      "Monitoring never stops. The lifecycle goes round again and again: it is <b>iterative</b>.",
    ],
    steps: M10_STEPS,
  },
  {
    id: "m11", num: 11, stage: 7, title: "Exam Challenge", sub: "Do every exercise of the chapter", Icon: Trophy, color: STAGES[7].color,
    done: "You did <b>every exercise</b> of the chapter! You can plan, build, test, improve and look after an <b>AI project</b>.",
    notes: [
      "<b>A.</b> (1) AI learns from <b>data</b>. (2) In spam detection, the AI problem is to <b>identify spam emails</b>. (3) The first stage of a project cycle is <b>defining the problem</b>. (4) 8 of 10 spam emails correct = <b>80%</b> accuracy. (5) An AI model improves because <b>new data is added</b>.",
      "<b>B.</b> (1) AI learns by finding <b>patterns</b> in data. (2) An AI project follows a step-by-step <b>lifecycle</b>. (3) Spam emails often contain suspicious <b>links</b>. (4) After testing, we <b>improve</b> (refine) the system. (5) AI cannot work without <b>data</b>.",
      "<b>C1. How does AI learn?</b> From data: it studies large amounts of data, finds patterns, and keeps improving as it gets new data, like learning from experience.",
      "<b>C2. Why define the problem?</b> It gives the project a clear goal and shows whether AI is really needed, or whether simple automation (fixed rules) is enough.",
      "<b>C3. Testing stage:</b> the trained model is checked on a test dataset, new data it has never seen. We count how many predictions are correct to find its accuracy.",
      "<b>C4. Accuracy</b> shows how many of the model's predictions are correct: correct ÷ total × 100. Example: 8 of 10 correct = 80%.",
      "<b>C5. Real-life AI projects:</b> spam detection in email apps, face unlock, recommendation systems, voice assistants, predicting exam scores, an AI car wash, smart traffic lights.",
      "<b>D1. Fake news detector:</b> Define the problem = check if a news post is real or fake. Collect data = many posts already marked real or fake, from trusted websites. Test AI tools = check it on new posts and find its accuracy. Reflect and improve = if accuracy is low, add more data, remove wrong data, train again.",
      "<b>D2. Delivery:</b> on time only if distance is 10 km or less, weather is clear, traffic is low and the partner is experienced. Order 05 (8 km, Clear, Low, Experienced) = <b>On Time</b>. Order 06 (18 km, Rainy, High, New) = <b>Late</b>.",
    ],
    steps: M11_STEPS,
  },
];

export const missionById = (id: string) => MISSIONS.find((m) => m.id === id);
export const TOTAL_STEPS = MISSIONS.reduce((n, m) => n + m.steps.length, 0);
export const TOTAL_STARS = MISSIONS.length * 3;
