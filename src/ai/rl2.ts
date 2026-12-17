import type { AiTopic } from './types';

export const RL2: AiTopic[] = [
  {
    slug: 'rl-in-practice',
    title: 'RL in practice',
    mono: 'Dbg',
    hue: 120,
    track: 'rl',
    short: 'Reward design, debugging, hyperparameters, exploration and evaluating RL results honestly.',
    why: 'RL engineer interviews spend as much time on why training fails as on the algorithms. Expect “your agent is not learning, what do you check?”',
    ideas: [
      {
        h: 'Reward design decides what you get',
        body: 'The agent optimises exactly the reward you write, not what you meant. Sparse rewards (only at success) are honest but hard to learn from; dense shaped rewards guide learning but invite loopholes.',
        points: ['Potential-based shaping, F = γΦ(s′) − Φ(s), adds guidance without changing which policy is optimal.', 'Penalise energy, jerk and unsafe states explicitly, or the agent will happily use them.', 'Watch rollouts, not just the return curve: reward hacking is usually obvious on video.'],
      },
      {
        h: 'Observation and action spaces',
        body: 'Normalise observations with running mean and standard deviation, include what the agent needs to act (velocities, the previous action, goal), and scale continuous actions to [−1, 1]. Controlling targets (desired joint positions handled by a low-level PD loop) is often easier to learn than raw torques.',
      },
      {
        h: 'A debugging ladder',
        body: 'Work from simple to complex so each failure has few possible causes.',
        points: ['Run the code on a trivial environment where the answer is known (a bandit, CartPole).', 'Overfit a single fixed episode or a tiny task.', 'Check advantage, value loss, entropy, KL between updates and the clip fraction, not just the return.', 'Look for bugs in done flags, time-limit handling, reward scaling and observation normalisation, which cause most failures.', 'Only then tune hyperparameters.'],
      },
      {
        h: 'Exploration',
        body: 'An agent cannot learn from rewards it never sees. Entropy bonuses and noise help locally. For hard exploration, use curricula (start easy), demonstrations, intrinsic rewards for novelty or curiosity, goal relabelling (hindsight experience replay) or reset to interesting states.',
      },
      {
        h: 'Evaluating fairly',
        body: 'RL results vary a lot between random seeds. Use several seeds (at least five), report the mean with confidence intervals or interquartile mean, evaluate with a deterministic policy on held-out conditions, and compare methods with the same compute and environment steps.',
      },
    ],
    formulas: [
      { name: 'Potential-based shaping', expr: 'r′ = r + γ Φ(s′) − Φ(s)' },
      { name: 'Running normalisation', expr: 'ô = (o − μ_run) / (σ_run + ε)' },
      { name: 'Approximate KL between updates', expr: 'KL ≈ E[(ratio − 1) − log ratio]' },
    ],
    pitfalls: [
      'Treating a time-limit cut-off as a real terminal state, so the value target ignores what would have come next.',
      'Reporting the best of many seeds as the result.',
      'Changing the reward and the algorithm at the same time, so you cannot tell which helped.',
      'Not normalising observations or rewards, so one large feature dominates.',
    ],
    qa: [
      { kind: 'core', q: 'Your PPO agent’s return stays flat. What do you check?', a: 'First confirm the pipeline on a simple known task. Then check the basics: are rewards non-zero and reaching the agent, are done flags and time limits handled correctly, are observations normalised and actions in range. Look at training diagnostics: if entropy collapses quickly the policy stopped exploring; if KL and clip fraction are near zero the updates are too small; if the value loss is huge, scale rewards or normalise advantages. Watch videos of the policy. Only then tune learning rate, batch size and the number of epochs.' },
      { kind: 'core', q: 'What is reward shaping, and how can it go wrong?', a: 'Shaping adds extra reward to guide learning, such as rewarding a robot arm for getting closer to the object instead of only for picking it up. It speeds learning but can change what is optimal: the agent may hover near the object collecting closeness reward forever. Potential-based shaping, adding γΦ(s′) − Φ(s) for some potential Φ, is guaranteed not to change the optimal policy, so it is the safe form.' },
      { kind: 'core', q: 'Why should a time-limit truncation be treated differently from a real terminal state?', a: 'At a real terminal state, such as the robot falling, there is no future reward, so the value target is just the last reward. When an episode is cut off only because of a time limit, the state still has a future. Treating it as terminal teaches the value function that those states are worth nothing, which biases learning. The fix is to bootstrap from the value of the next state at truncations, which libraries expose as a separate “truncated” flag.' },
      { kind: 'deep', q: 'What is hindsight experience replay?', a: 'In goal-reaching tasks with sparse reward, most episodes fail and give no signal. HER replays each failed episode as if the goal had been the place the agent actually reached, which turns it into a success for that substituted goal. The agent learns how to reach many goals from the same data, and that skill transfers to the real goal. It works with off-policy algorithms like DDPG, TD3 or SAC.' },
      { kind: 'deep', q: 'How many seeds should you run, and how should you report results?', a: 'RL outcomes depend strongly on the random seed, so a single run can mislead. Use at least five seeds, ideally ten or more for close comparisons. Report the mean or interquartile mean with bootstrapped confidence intervals, plot all curves or a shaded band, and say how the final number was chosen. Compare methods with the same environment steps and tuning budget.' },
      { kind: 'deep', q: 'How does entropy regularisation help, and what is the risk?', a: 'Adding an entropy bonus to the objective rewards the policy for keeping its action distribution spread out, which slows premature convergence and keeps exploring. Too much entropy keeps the policy random and stops it committing to good actions. SAC tunes the entropy weight automatically to hit a target entropy; with PPO it is a coefficient you tune, often decaying it over training.' },
      { kind: 'design', q: 'A robot arm learns to reach in simulation but behaves jerkily. How do you fix it?', a: 'Add penalties on action magnitude, action changes between steps and joint accelerations. Use a lower control frequency or action smoothing, and have the policy output position targets for a PD controller instead of raw torques. Randomise actuator delay and noise so the policy does not rely on unrealistically fast response. Check the policy’s action distribution: a near-deterministic policy flipping between extremes suggests the reward rewards bang-bang control.' },
    ],
    reading: [
      { label: 'OpenAI Spinning Up', url: 'https://spinningup.openai.com' },
      { label: 'Deep RL That Matters', url: 'https://arxiv.org/abs/1709.06560' },
      { label: 'Hindsight Experience Replay', url: 'https://arxiv.org/abs/1707.01495' },
      { label: 'The 37 Implementation Details of PPO', url: 'https://iclr-blog-track.github.io/2022/03/25/ppo-implementation-details/' },
    ],
  },
  {
    slug: 'model-based-rl',
    title: 'Model-based RL and planning',
    mono: 'MB',
    hue: 150,
    track: 'rl',
    short: 'Learning a model of the world and planning with it: Dyna, MPC, world models, Dreamer and MuZero.',
    why: 'Real robots cannot afford millions of trials, so model-based methods that save samples come up often in robotics and physical-AI interviews.',
    ideas: [
      {
        h: 'Why learn a model',
        body: 'Model-free methods need huge amounts of interaction. If you learn how the environment responds, p(s′, r | s, a), you can plan or generate imagined experience, which can be far more sample-efficient.',
      },
      {
        h: 'Dyna: mix real and imagined experience',
        body: 'Every real step updates both the value function and the model. Then the model generates extra simulated transitions that also update the value function. MBPO uses short model rollouts branched from real states, which keeps model errors small.',
      },
      {
        h: 'Model predictive control',
        body: 'At each step, use the model to try many candidate action sequences over a short horizon, pick the one with the best predicted return, execute only its first action, then re-plan with the new observation. Re-planning makes it robust to model errors. Candidates are searched with random shooting or the cross-entropy method, or optimised with gradients.',
      },
      {
        h: 'World models in a latent space',
        body: 'For images, predicting raw pixels is hard and wasteful. Dreamer learns a compact latent state from observations, a dynamics model in that latent space, and reward and value heads, then trains an actor–critic entirely on imagined latent rollouts. MuZero learns a model that only predicts what planning needs (reward, value, policy) and uses Monte Carlo tree search with it.',
      },
      {
        h: 'The catch: compounding model error',
        body: 'Small prediction errors grow over long rollouts, and the policy may exploit places where the model is wrong. Remedies: short horizons, ensembles of models whose disagreement signals uncertainty, penalising uncertain states, and re-planning often.',
      },
    ],
    formulas: [
      { name: 'Learned dynamics', expr: 'ŝₜ₊₁, r̂ₜ = f_θ(sₜ, aₜ)' },
      { name: 'MPC objective', expr: 'max_{aₜ…aₜ₊H} Σ_{k=0}^{H} γᵏ r̂ₜ₊ₖ, execute aₜ only' },
      { name: 'Ensemble uncertainty', expr: 'u(s, a) = variance of predictions across models' },
    ],
    pitfalls: [
      'Rolling out a learned model for long horizons and trusting the imagined returns.',
      'Letting the policy exploit model errors with no uncertainty penalty.',
      'Spending capacity predicting pixels that do not affect reward.',
    ],
    qa: [
      { kind: 'core', q: 'Model-based vs model-free RL: trade-offs?', a: 'Model-free methods learn values or policies directly from experience. They are simpler and reach strong final performance, but need a lot of interaction. Model-based methods learn the environment’s dynamics and plan or imagine with it, so they can be much more sample-efficient and can adapt to new goals by re-planning. Their weakness is model error, which compounds over time and can be exploited by the policy, so asymptotic performance can be lower unless errors are managed.' },
      { kind: 'core', q: 'How does model predictive control work?', a: 'At every control step, start from the current state, use a dynamics model to simulate many candidate action sequences over a short horizon, score each by predicted reward or cost, and execute only the first action of the best sequence. At the next step, observe the real state and repeat. Constantly re-planning from fresh observations corrects for model errors and disturbances. It is standard in robotics, for example for legged locomotion and drones.' },
      { kind: 'deep', q: 'What does Dreamer do?', a: 'It learns a recurrent latent world model from image observations: an encoder to a latent state, a transition model that predicts the next latent state from the current one and the action, and heads that predict reward and episode end. It then trains an actor and critic purely on imagined trajectories in the latent space, many steps ahead, using backprop through the learned dynamics. Real interaction is only used to improve the world model, which makes it very sample-efficient.' },
      { kind: 'deep', q: 'How does MuZero plan without knowing the rules?', a: 'MuZero learns three functions: a representation that encodes observations into a hidden state, a dynamics function that gives the next hidden state and reward from a hidden state and action, and a prediction function that outputs a policy and value. The hidden state is not trained to reconstruct the observation, only to make reward, value and policy predictions accurate. Monte Carlo tree search runs over these learned hidden states to choose actions, and the search results become training targets.' },
      { kind: 'deep', q: 'How do model ensembles help in model-based RL?', a: 'Train several dynamics models on the same data with different initialisations or data subsets. Where data is plentiful they agree; in unfamiliar states they disagree. That disagreement is a cheap estimate of uncertainty, which you can use to stop rollouts early, penalise reward in uncertain regions (as in offline model-based RL), or drive exploration towards them. Sampling a different model per rollout also stops the policy exploiting one model’s particular mistakes.' },
      { kind: 'design', q: 'You can only run 100 real-robot trials. How would you learn a pushing skill?', a: 'Use as much prior knowledge as possible: a simulator for pretraining with domain randomisation, or demonstrations for an initial policy. Collect real data with that policy, fit a dynamics model (an ensemble) of how the object moves in response to pushes, and use MPC with that model to plan pushes towards the goal. Use the remaining trials to gather data where the ensemble is uncertain, refit, and evaluate with a fixed set of start positions.' },
    ],
    reading: [
      { label: 'Mastering Diverse Domains through World Models (DreamerV3)', url: 'https://arxiv.org/abs/2301.04104' },
      { label: 'MuZero', url: 'https://arxiv.org/abs/1911.08265' },
      { label: 'When to Trust Your Model (MBPO)', url: 'https://arxiv.org/abs/1906.08253' },
      { label: 'Sutton and Barto, chapter 8: planning and learning', url: 'http://incompleteideas.net/book/the-book-2nd.html' },
    ],
  },
  {
    slug: 'robotics-foundations',
    title: 'Robotics foundations',
    mono: 'Rb',
    hue: 190,
    track: 'rl',
    short: 'Frames, kinematics, dynamics, PID and MPC control, state estimation and the robot software stack.',
    why: 'Physical-AI roles expect you to speak robotics as well as ML. You will be asked about forward and inverse kinematics, controllers and Kalman filters next to RL questions.',
    ideas: [
      {
        h: 'Frames and transforms',
        body: 'Every sensor and link has its own coordinate frame. A pose is a rotation plus a translation, usually stored as a 4 × 4 homogeneous transform so chaining frames is matrix multiplication. Rotations can be rotation matrices, quaternions (compact, no gimbal lock, good for interpolation) or Euler angles (readable but with singularities).',
      },
      {
        h: 'Kinematics',
        body: 'Forward kinematics computes where the end effector is from the joint angles by chaining each joint’s transform. Inverse kinematics finds joint angles that put the end effector at a desired pose; it can have zero, one or many solutions and is usually solved numerically with the Jacobian.',
        points: ['The Jacobian maps joint velocities to end-effector velocity: ẋ = J(q) q̇.', 'Near a singularity J loses rank and some directions become impossible, so damped least squares is used.', 'Redundant arms (7 joints for a 6-D pose) have extra freedom to avoid obstacles or joint limits.'],
      },
      {
        h: 'Dynamics',
        body: 'Dynamics links forces and torques to motion: M(q) q̈ + C(q, q̇) q̇ + g(q) = τ, with the mass matrix, velocity-dependent terms and gravity. Contacts, friction and impacts make legged robots and manipulation much harder than free motion, and are where simulators most often differ from reality.',
      },
      {
        h: 'Control',
        body: 'A controller turns a desired state into commands at a fixed rate.',
        points: ['PID: proportional to the error, plus its integral (removes steady offset) and derivative (damps oscillation).', 'Low-level PD loops often track joint position targets at hundreds of hertz, while a learned policy sends targets at tens of hertz.', 'LQR gives the optimal linear feedback for linear dynamics and quadratic cost.', 'MPC optimises a short future trajectory at every step and handles constraints like torque and joint limits.'],
      },
      {
        h: 'State estimation and perception',
        body: 'Sensors are noisy and partial, so robots estimate their state by fusing them. A Kalman filter alternates predict (move the estimate with the motion model, grow uncertainty) and update (correct with a measurement, weighting by relative uncertainty). Extended and unscented variants handle non-linear systems. SLAM builds a map while localising in it.',
      },
      {
        h: 'The software stack',
        body: 'Robot software is usually split into perception, state estimation, planning and control running at different rates, connected by message passing such as ROS 2. Timing matters: late messages, clock mismatch and control-loop jitter cause many real-world failures.',
      },
    ],
    formulas: [
      { name: 'Homogeneous transform', expr: 'T = [R p; 0 1],  T_AC = T_AB · T_BC' },
      { name: 'Jacobian', expr: 'ẋ = J(q) q̇' },
      { name: 'Damped least-squares IK step', expr: 'Δq = Jᵀ (J Jᵀ + λ² I)⁻¹ Δx' },
      { name: 'PID', expr: 'u = K_p e + K_i ∫e dt + K_d de/dt' },
      { name: 'Kalman gain', expr: 'K = P Hᵀ (H P Hᵀ + R)⁻¹' },
    ],
    pitfalls: [
      'Mixing up frame conventions (which frame a pose is expressed in) and getting mirrored or rotated motion.',
      'Interpolating Euler angles instead of using quaternion slerp.',
      'Ignoring sensor and actuator latency in the control design.',
      'Integral wind-up in PID when the actuator saturates.',
    ],
    qa: [
      { kind: 'core', q: 'Forward vs inverse kinematics?', a: 'Forward kinematics takes joint angles and computes the end-effector pose by multiplying each joint’s transform in order; it always has exactly one answer. Inverse kinematics goes the other way, from a desired pose to joint angles. It may have no solution (out of reach), a few (elbow up or down), or infinitely many for redundant arms. It is usually solved iteratively with the Jacobian, using damping near singularities and joint limits as constraints.' },
      { kind: 'core', q: 'Explain a PID controller and how you tune it.', a: 'The command is a sum of three terms on the error between target and measurement: proportional (push harder when far away), integral (accumulates past error to remove a steady offset) and derivative (reacts to how fast the error changes, damping overshoot). Tuning usually starts with only P until the response is fast but oscillates slightly, adds D to damp it, then a little I to remove residual error, with anti-windup when the actuator saturates.' },
      { kind: 'core', q: 'How does a Kalman filter work?', a: 'It keeps an estimate of the state and its uncertainty as a Gaussian. Predict: push the estimate through the motion model and add process noise, so uncertainty grows. Update: when a measurement arrives, compare it with what the estimate predicts, and correct the estimate by the Kalman gain times that difference. The gain is large when the prediction is uncertain and the sensor is precise, and small in the opposite case. It is optimal for linear systems with Gaussian noise.' },
      { kind: 'deep', q: 'Why use quaternions for rotations?', a: 'Euler angles are intuitive but have gimbal lock, where two axes align and one degree of freedom disappears, and they interpolate badly. Rotation matrices have nine numbers for three degrees of freedom and drift away from being valid rotations under numerical error. Unit quaternions use four numbers, have no singularities, are cheap to compose and renormalise, and support smooth interpolation (slerp). For learning, a continuous 6-D rotation representation is often easier for networks to output.' },
      { kind: 'deep', q: 'What is the role of the Jacobian in robot control?', a: 'The Jacobian maps small joint motions to small end-effector motions. Its transpose maps end-effector forces back to joint torques, which is how operational-space and impedance controllers command a force at the hand. Its rank shows singularities, where the arm cannot move in some direction. Inverse kinematics and resolved-rate control invert it, usually with damping, to turn a desired hand velocity into joint velocities.' },
      { kind: 'design', q: 'How would you combine a learned policy with classical control on a robot arm?', a: 'Let the learned policy run at a moderate rate, for example 10 to 50 Hz, and output targets such as end-effector poses or joint positions, rather than raw torques. A classical controller (an IK solver plus joint PD control, or an impedance controller for contact) tracks those targets at hundreds of hertz and enforces limits. A safety layer checks workspace bounds, speeds and collisions. This keeps the learned part focused on what to do while proven control handles how to move stably.' },
      { kind: 'design', q: 'Design the perception and estimation stack for a mobile robot in a warehouse.', a: 'Sensors: wheel odometry, an IMU, lidar and cameras. Fuse odometry and IMU with an extended Kalman filter for smooth local pose, and localise against a prebuilt lidar map for global pose, with SLAM to build and update the map. Cameras run object and person detection, fused with lidar for distance. A costmap combines static map and live obstacles for the planner. Time-stamp and synchronise all sensors, monitor for localisation failure, and fall back to a safe stop.' },
    ],
    reading: [
      { label: 'Modern Robotics (free book and course)', url: 'http://hades.mech.northwestern.edu/index.php/Modern_Robotics' },
      { label: 'ROS 2 documentation', url: 'https://docs.ros.org/en/rolling/' },
    ],
  },
  {
    slug: 'robot-foundation-models',
    title: 'Robot foundation models',
    mono: 'VLA',
    hue: 260,
    track: 'rl',
    short: 'Vision-language-action models, action chunking, cross-embodiment data and how large models learn to control robots.',
    why: 'This is the centre of physical AI right now. Interviewers ask how VLAs are built, how actions are represented and how to collect and scale robot data.',
    ideas: [
      {
        h: 'From one task to generalist policies',
        body: 'Classic robot learning trained one policy per task and robot. Foundation-model approaches train one large policy on many tasks, scenes and robots, conditioned on language instructions, hoping for the same broad generalisation LLMs show.',
      },
      {
        h: 'Building a VLA',
        body: 'Start from a pretrained vision-language model, which already knows objects and language, and fine-tune it on robot trajectories: camera images and an instruction in, actions out.',
        points: ['Discrete actions: bin each action dimension and add the bins as tokens, so the LLM predicts actions like words.', 'Continuous action head: a diffusion or flow-matching head attached to the VLM, which handles smooth, high-frequency control better.', 'Proprioception (joint angles, gripper state) is added as extra input tokens.'],
      },
      {
        h: 'Action chunking',
        body: 'Predict a short sequence of future actions at once rather than one step. Chunks give smoother motion, reduce compounding errors and handle pauses in demonstrations. Temporal ensembling or executing part of a chunk before re-planning balances smoothness and reactivity.',
      },
      {
        h: 'Data is the bottleneck',
        body: 'Robot data has no internet-sized source. Teams combine teleoperation (leader–follower arms, VR), large shared cross-robot datasets, simulation, human videos and autonomous data collection. Data quality (consistent, successful, varied demonstrations) often matters more than quantity.',
        points: ['Cross-embodiment training mixes robots with different arms and cameras, using a shared action format or per-robot heads.', 'Co-training on web vision-language data keeps the model’s general knowledge.'],
      },
      {
        h: 'Deploying generalist policies',
        body: 'Large models are slow, so systems often use a slower high-level model for understanding and planning and a faster low-level policy for motor control. Evaluation needs real-world trials over varied objects, positions and instructions, which is expensive, so teams also build simulated benchmarks that correlate with real success.',
      },
    ],
    formulas: [
      { name: 'Action tokenisation', expr: 'token = round((a − a_min) / (a_max − a_min) × (bins − 1))' },
      { name: 'Chunked policy', expr: 'π(aₜ, …, aₜ₊ₖ₋₁ | oₜ, instruction)' },
    ],
    pitfalls: [
      'Measuring success only on the objects and positions seen in training.',
      'Collecting demonstrations from many operators with inconsistent strategies, which confuses the policy.',
      'Ignoring inference latency, so the robot acts on stale observations.',
      'Fine-tuning so hard on robot data that the model forgets its language and visual knowledge.',
    ],
    qa: [
      { kind: 'core', q: 'How would you turn a vision-language model into a robot policy?', a: 'Take a pretrained VLM and add robot inputs and outputs. Inputs: one or more camera images, the language instruction and proprioception. Outputs: either discretised action tokens predicted with the normal language-model head, or a continuous action head such as a diffusion or flow-matching module conditioned on the VLM’s features. Fine-tune on teleoperated demonstrations, often co-training with vision-language data to keep general knowledge, then evaluate on new objects, scenes and instructions on the real robot.' },
      { kind: 'core', q: 'Why predict action chunks instead of single actions?', a: 'Single-step prediction at high frequency makes errors compound and motion jittery, especially when demonstrations contain pauses or several valid ways to move. Predicting a sequence of, say, 20 to 50 future actions commits the policy to a consistent short-term plan, smooths motion and reduces the number of decisions where errors can creep in. Policies then execute part of the chunk, observe again and predict a new chunk, sometimes averaging overlapping predictions.' },
      { kind: 'core', q: 'Discrete action tokens vs a continuous action head?', a: 'Discrete tokens reuse the language model’s head and training unchanged, which is simple and lets the model output text and actions alike. But binning limits precision and predicting many tokens per step is slow for high-frequency control. A continuous head (diffusion or flow matching) outputs smooth, precise, multimodal action chunks in a few steps and suits dexterous control, at the cost of a separate module and loss. Recent models favour continuous heads for fine manipulation.' },
      { kind: 'deep', q: 'What is cross-embodiment training, and what makes it hard?', a: 'It trains one policy on data from many robots: different arms, grippers, cameras and control rates. The benefit is more data and better generalisation. The difficulty is that observations and actions differ: joint counts, action spaces and camera placements vary. Approaches include a shared action format such as end-effector deltas, per-robot input and output layers, padding to a maximum action size, and conditioning on a robot identifier.' },
      { kind: 'deep', q: 'Where does RL fit in with robot foundation models?', a: 'Imitation pretraining gives broad but imperfect skills, capped by demonstration quality. RL can fine-tune for higher success rates, speed and robustness on specific tasks, using rewards from success detectors, learned reward models or human feedback, in simulation or carefully on real robots. It can also train the low-level controllers that a foundation model directs, such as locomotion policies trained in simulation.' },
      { kind: 'design', q: 'Design a data collection programme for a household manipulation robot.', a: 'Define the task families and the variation that matters: objects, layouts, lighting, homes. Build ergonomic teleoperation rigs and a clear protocol so operators demonstrate consistently, with quality checks and automatic rejection of failed episodes. Log synchronised cameras, proprioception, actions and language annotations. Balance the dataset across tasks and conditions, include recovery behaviours, and reserve held-out homes and objects for evaluation. Track how success scales with data per task to decide where to collect next.' },
      { kind: 'design', q: 'How would you evaluate a generalist robot policy?', a: 'Define a fixed evaluation suite: tasks, instructions, object sets and starting positions, split into seen and unseen conditions to measure generalisation. Run enough trials per condition to get confidence intervals, randomising order and resetting consistently. Record success, partial progress, time and safety interventions, and keep videos for failure analysis. Use a simulated suite that correlates with real results for fast iteration, and reserve real trials for milestone checks.' },
    ],
    reading: [
      { label: 'RT-2: Vision-Language-Action Models', url: 'https://arxiv.org/abs/2307.15818' },
      { label: 'OpenVLA', url: 'https://arxiv.org/abs/2406.09246' },
      { label: 'Learning Fine-Grained Bimanual Manipulation (ACT)', url: 'https://arxiv.org/abs/2304.13705' },
      { label: 'Open X-Embodiment', url: 'https://arxiv.org/abs/2310.08864' },
    ],
  },
  {
    slug: 'multi-agent-rl',
    title: 'Multi-agent RL and games',
    mono: 'MA',
    hue: 80,
    track: 'rl',
    short: 'Cooperative and competitive agents, centralised training, self-play and game-tree search.',
    why: 'Fleets of robots, traffic, and game-playing systems all involve many agents. Interviews touch on non-stationarity, centralised critics and self-play.',
    ideas: [
      {
        h: 'Why many agents are harder',
        body: 'From one agent’s view, the others are part of the environment, but they keep learning, so the environment keeps changing. Credit is also hard to assign: when a team scores, which agent’s action helped?',
      },
      {
        h: 'Centralised training, decentralised execution',
        body: 'During training a critic can see every agent’s observations and actions, which makes the learning problem stationary again. At execution time each agent acts only on its own observation. MAPPO and MADDPG follow this pattern. Value-decomposition methods (VDN, QMIX) learn a team value as a combination of per-agent values for cooperative tasks.',
      },
      {
        h: 'Self-play and populations',
        body: 'In competitive games, an agent trains against copies of itself, so its opponent improves with it. Training against a pool of past versions avoids forgetting how to beat older strategies, and league training adds specialised exploiters to find weaknesses.',
      },
      {
        h: 'Search in games',
        body: 'Minimax with alpha–beta pruning searches game trees for two-player zero-sum games. Monte Carlo tree search builds a tree by repeated simulations, balancing exploration and exploitation with an upper-confidence rule. AlphaZero combines MCTS with a network that predicts move probabilities and values, trained only by self-play.',
      },
    ],
    formulas: [
      { name: 'UCT selection', expr: 'a = argmax Q(s, a) + c √(ln N(s) / N(s, a))' },
      { name: 'AlphaZero PUCT', expr: 'a = argmax Q(s, a) + c P(s, a) √N(s) / (1 + N(s, a))' },
      { name: 'Value decomposition (VDN)', expr: 'Q_team = Σᵢ Qᵢ(oᵢ, aᵢ)' },
    ],
    pitfalls: [
      'Training independent learners and expecting stable results in tightly coupled tasks.',
      'Self-play against only the latest version, which leads to cycling strategies.',
      'Using a shared team reward with no way to tell which agent contributed.',
    ],
    qa: [
      { kind: 'core', q: 'Why is multi-agent RL non-stationary?', a: 'Each agent treats the others as part of the environment. As the others update their policies, the transition and reward probabilities seen by any one agent change over time, breaking the assumption of a fixed MDP that single-agent convergence results rely on. Experience in a replay buffer also goes stale quickly. Centralised critics, opponent modelling and training against populations are ways to cope.' },
      { kind: 'core', q: 'What is centralised training with decentralised execution?', a: 'While training, extra information is available: every agent’s observations and actions, or the full state. A centralised critic uses it to estimate values more accurately and stably. Each agent’s policy still takes only its local observation, so at execution time agents act independently without communication. It gives the stability of a single learner during training with the practicality of independent agents in deployment.' },
      { kind: 'core', q: 'How does Monte Carlo tree search work?', a: 'Repeat many simulations from the current state. Selection: walk down the tree choosing children by a rule that balances high value and few visits (UCT). Expansion: add a new child when reaching an unexplored node. Evaluation: estimate its value by a random rollout or, in AlphaZero, a value network. Backup: propagate that value up the path, updating visit counts and average values. Finally play the most-visited move.' },
      { kind: 'deep', q: 'How does AlphaZero learn without human data?', a: 'A single network outputs move probabilities and a position value. In self-play games, MCTS guided by the network chooses moves, and the search’s visit counts form an improved policy. The network is trained to match those visit distributions and to predict the final game result from each position. Better networks make better searches, which make better training targets, so play improves in a loop starting from random.' },
      { kind: 'design', q: 'How would you coordinate a fleet of warehouse robots with RL?', a: 'Model each robot as an agent with local observations of nearby robots and its task. Train in simulation with centralised training (a critic with the full warehouse state) and decentralised execution, using a shared policy with agent-specific inputs to scale to many robots. Reward team throughput with penalties for collisions and deadlocks. Keep a classical layer for safety and traffic rules, and compare against a strong planning baseline before deploying.' },
    ],
    reading: [
      { label: 'The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games (MAPPO)', url: 'https://arxiv.org/abs/2103.01955' },
      { label: 'QMIX', url: 'https://arxiv.org/abs/1803.11485' },
      { label: 'AlphaZero: mastering chess and shogi by self-play', url: 'https://arxiv.org/abs/1712.01815' },
    ],
  },
];
